<?php

namespace Tests\Feature;

use App\Models\Enquiry;
use App\Models\User;
use App\Services\GoogleSheetsService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use Mockery;
use Tests\TestCase;

class EnquiryTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        Mail::fake();
        config(['services.recaptcha.secret_key' => null]);
        config(['services.admin_email' => null]);
        config(['services.google_sheets' => [
            'spreadsheet_id' => null,
            'sheet_name' => 'Enquiries',
            'service_account_json_base64' => null,
            'service_account_json_path' => null,
        ]]);
    }

    private function payload(array $overrides = []): array
    {
        return array_merge([
            'name' => "Ayesha O'Brien-Khan",
            'email' => 'ayesha@example.com',
            'phone' => '+92 300-1234567',
            'subject' => 'Wedding invitation pricing',
            'message' => 'Assalamualaikum, please share pricing for a wedding invitation.',
        ], $overrides);
    }

    private function createEnquiry(array $overrides = []): Enquiry
    {
        return Enquiry::create(array_merge([
            'name' => 'Bilal Ahmed',
            'email' => 'bilal@example.com',
            'phone' => '+923001234567',
            'subject' => 'Birthday invitation',
            'message' => 'I need a birthday invitation next month.',
            'status' => 'new',
            'source' => 'website',
        ], $overrides));
    }

    private function createAdmin(): User
    {
        return User::factory()->create([
            'name' => 'Site Admin',
            'email' => 'admin@example.com',
            'password' => Hash::make('admin-password'),
            'is_admin' => true,
        ]);
    }

    private function createCustomer(): User
    {
        return User::factory()->create([
            'name' => 'Ayesha Khan',
            'email' => 'customer@example.com',
            'password' => Hash::make('customer-password'),
            'is_admin' => false,
        ]);
    }

    /**
     * MailFake::raw() is a no-op in this Laravel version, so raw mail is
     * captured through a facade mock instead of Mail::fake assertions.
     */
    private function captureRawMail(array &$sent): void
    {
        Mail::shouldReceive('raw')->andReturnUsing(function ($body, $callback) use (&$sent) {
            $record = ['body' => $body, 'to' => null, 'subject' => null];
            $message = Mockery::mock();
            $message->shouldReceive('to')->andReturnUsing(function ($to) use (&$record, $message) {
                $record['to'] = $to;

                return $message;
            });
            $message->shouldReceive('subject')->andReturnUsing(function ($subject) use (&$record, $message) {
                $record['subject'] = $subject;

                return $message;
            });
            $callback($message);
            $sent[] = $record;
        });
    }

    /**
     * Configure Google Sheets with a throwaway RSA service account.
     * Returns the generated private key PEM for leak assertions.
     */
    private function configureGoogleSheets(): string
    {
        $key = openssl_pkey_new([
            'private_key_bits' => 2048,
            'private_key_type' => OPENSSL_KEYTYPE_RSA,
        ]);
        $this->assertNotFalse($key);
        openssl_pkey_export($key, $privateKeyPem);

        config(['services.google_sheets' => [
            'spreadsheet_id' => 'test-spreadsheet-id',
            'sheet_name' => 'Enquiries',
            'service_account_json_base64' => base64_encode(json_encode([
                'type' => 'service_account',
                'client_email' => 'enquiries@test-project.iam.gserviceaccount.com',
                'private_key' => $privateKeyPem,
            ])),
            'service_account_json_path' => null,
        ]]);

        return $privateKeyPem;
    }

    public function test_enquiry_is_stored_and_returns_201(): void
    {
        $response = $this->postJson('/api/enquiries', $this->payload());

        $response->assertCreated()
            ->assertJsonPath('ok', true)
            ->assertJsonStructure(['ok', 'id', 'message']);

        $this->assertDatabaseHas('enquiries', [
            'id' => $response->json('id'),
            'name' => "Ayesha O'Brien-Khan",
            'email' => 'ayesha@example.com',
            'phone' => '+92 300-1234567',
            'subject' => 'Wedding invitation pricing',
            'status' => 'new',
            'source' => 'website',
            'google_sheet_status' => 'not_configured',
        ]);
    }

    public function test_validation_rejects_digit_name_bad_email_missing_message_and_bad_phone(): void
    {
        $this->postJson('/api/enquiries', $this->payload(['name' => 'Ayesha2']))
            ->assertUnprocessable()->assertJsonValidationErrors('name');

        $this->postJson('/api/enquiries', $this->payload(['email' => 'not-an-email']))
            ->assertUnprocessable()->assertJsonValidationErrors('email');

        $payload = $this->payload();
        unset($payload['message']);
        $this->postJson('/api/enquiries', $payload)
            ->assertUnprocessable()->assertJsonValidationErrors('message');

        $this->postJson('/api/enquiries', $this->payload(['phone' => 'call-me-maybe']))
            ->assertUnprocessable()->assertJsonValidationErrors('phone');

        $this->assertDatabaseCount('enquiries', 0);
    }

    public function test_honeypot_returns_201_without_storing_or_mailing(): void
    {
        Mail::shouldReceive('raw')->never();

        $this->postJson('/api/enquiries', $this->payload(['website' => 'https://spam.example']))
            ->assertCreated()
            ->assertJsonPath('ok', true);

        $this->assertDatabaseCount('enquiries', 0);
    }

    public function test_admin_and_customer_emails_are_sent(): void
    {
        config(['services.admin_email' => 'admin@eventnova.example']);
        $sent = [];
        $this->captureRawMail($sent);

        $this->postJson('/api/enquiries', $this->payload())->assertCreated();

        $this->assertCount(2, $sent);
        $this->assertSame('admin@eventnova.example', $sent[0]['to']);
        $this->assertStringContainsString('Wedding invitation pricing', $sent[0]['subject']);
        $this->assertStringContainsString('ayesha@example.com', $sent[0]['body']);
        $this->assertSame('ayesha@example.com', $sent[1]['to']);
        $this->assertStringContainsString('received your', $sent[1]['subject']);
    }

    public function test_admin_email_is_skipped_when_admin_email_not_configured(): void
    {
        config(['services.admin_email' => null]);
        $sent = [];
        $this->captureRawMail($sent);

        $this->postJson('/api/enquiries', $this->payload())->assertCreated();

        $this->assertCount(1, $sent);
        $this->assertSame('ayesha@example.com', $sent[0]['to']);
    }

    public function test_sheet_not_configured_leaves_status_not_configured(): void
    {
        Http::fake();

        $this->postJson('/api/enquiries', $this->payload())->assertCreated();

        $enquiry = Enquiry::sole();
        $this->assertSame('not_configured', $enquiry->google_sheet_status);
        $this->assertNull($enquiry->google_sheet_error);
        $this->assertNull($enquiry->google_synced_at);
        Http::assertNothingSent();
    }

    public function test_sheet_sync_success_marks_synced_and_sets_timestamp(): void
    {
        $this->configureGoogleSheets();

        Http::fake([
            'oauth2.googleapis.com/*' => Http::response(['access_token' => 'fake-access-token', 'expires_in' => 3600]),
            'sheets.googleapis.com/*' => Http::response(['updates' => ['updatedRows' => 1]]),
        ]);

        $this->postJson('/api/enquiries', $this->payload())->assertCreated();

        $enquiry = Enquiry::sole();
        $this->assertSame('synced', $enquiry->google_sheet_status);
        $this->assertNull($enquiry->google_sheet_error);
        $this->assertNotNull($enquiry->google_synced_at);

        // JWT bearer exchange with the expected claims.
        Http::assertSent(function (Request $request) {
            if (! str_contains($request->url(), 'oauth2.googleapis.com/token')) {
                return false;
            }
            $this->assertSame('urn:ietf:params:oauth:grant-type:jwt-bearer', $request['grant_type']);
            $parts = explode('.', (string) $request['assertion']);
            $this->assertCount(3, $parts);
            $claims = json_decode(base64_decode(strtr($parts[1], '-_', '+/')), true);
            $this->assertSame('enquiries@test-project.iam.gserviceaccount.com', $claims['iss']);
            $this->assertSame('https://www.googleapis.com/auth/spreadsheets', $claims['scope']);
            $this->assertSame('https://oauth2.googleapis.com/token', $claims['aud']);

            return true;
        });

        // Append call carries the row and the bearer token.
        Http::assertSent(function (Request $request) use ($enquiry) {
            if (! str_contains($request->url(), 'sheets.googleapis.com')) {
                return false;
            }
            $this->assertStringContainsString(
                '/v4/spreadsheets/test-spreadsheet-id/values/Enquiries!A:H:append',
                $request->url(),
            );
            $this->assertStringContainsString('valueInputOption=USER_ENTERED', $request->url());
            $this->assertStringContainsString('insertDataOption=INSERT_ROWS', $request->url());
            $this->assertSame('Bearer fake-access-token', $request->header('Authorization')[0] ?? null);
            $row = $request['values'][0];
            $this->assertSame($enquiry->id, $row[0]);
            $this->assertSame("Ayesha O'Brien-Khan", $row[2]);
            $this->assertSame('ayesha@example.com', $row[3]);
            $this->assertSame('Wedding invitation pricing', $row[5]);
            $this->assertSame('new', $row[7]);

            return true;
        });
    }

    public function test_sheet_failure_keeps_enquiry_and_stores_sanitized_error(): void
    {
        $privateKeyPem = $this->configureGoogleSheets();

        Http::fake([
            'oauth2.googleapis.com/*' => Http::response(['access_token' => 'fake-access-token']),
            'sheets.googleapis.com/*' => Http::response(['error' => ['message' => 'backend error']], 500),
        ]);

        // The request still succeeds: the enquiry is stored first.
        $this->postJson('/api/enquiries', $this->payload())->assertCreated();

        $enquiry = Enquiry::sole();
        $this->assertSame('failed', $enquiry->google_sheet_status);
        $this->assertNotNull($enquiry->google_sheet_error);
        $this->assertStringContainsString('500', $enquiry->google_sheet_error);
        $this->assertStringNotContainsString('PRIVATE KEY', $enquiry->google_sheet_error);
        $this->assertStringNotContainsString(trim($privateKeyPem), $enquiry->google_sheet_error);
        $this->assertStringNotContainsString('fake-access-token', $enquiry->google_sheet_error);
        $this->assertNull($enquiry->google_synced_at);
    }

    public function test_sheet_transport_exception_error_is_sanitized(): void
    {
        $privateKeyPem = $this->configureGoogleSheets();
        $enquiry = $this->createEnquiry();

        Http::fake([
            'oauth2.googleapis.com/*' => Http::response(['access_token' => 'fake-access-token']),
            'sheets.googleapis.com/*' => function () {
                throw new ConnectionException(
                    'cURL error with Bearer fake-access-token and key '.str_repeat('A', 120)
                );
            },
        ]);

        $status = app(GoogleSheetsService::class)->syncEnquiry($enquiry);

        $this->assertSame('failed', $status);
        $enquiry->refresh();
        $this->assertStringNotContainsString('fake-access-token', (string) $enquiry->google_sheet_error);
        $this->assertStringNotContainsString(str_repeat('A', 120), (string) $enquiry->google_sheet_error);
        $this->assertStringNotContainsString('PRIVATE KEY', (string) $enquiry->google_sheet_error);
        $this->assertStringNotContainsString(trim($privateKeyPem), (string) $enquiry->google_sheet_error);
    }

    public function test_recaptcha_failure_rejects_and_success_allows(): void
    {
        config(['services.recaptcha.secret_key' => 'test-secret']);

        Http::fake([
            'www.google.com/recaptcha/*' => Http::sequence()
                ->push(['success' => false])
                ->push(['success' => true]),
        ]);

        $this->postJson('/api/enquiries', $this->payload(['captcha_token' => 'bad']))
            ->assertUnprocessable();
        $this->assertDatabaseCount('enquiries', 0);

        $this->postJson('/api/enquiries', $this->payload(['captcha_token' => 'good']))
            ->assertCreated();
        $this->assertDatabaseCount('enquiries', 1);
    }

    public function test_admin_enquiry_pages_require_admin(): void
    {
        $enquiry = $this->createEnquiry();

        $this->get('/admin/enquiries')->assertRedirect('/admin/login');
        $this->get("/admin/enquiries/{$enquiry->id}")->assertRedirect('/admin/login');

        $customer = $this->createCustomer();
        $this->actingAs($customer)->get('/admin/enquiries')->assertForbidden();
        $this->actingAs($customer)->get("/admin/enquiries/{$enquiry->id}")->assertForbidden();
        $this->actingAs($customer)->patch("/admin/enquiries/{$enquiry->id}", ['status' => 'read'])->assertForbidden();
        $this->actingAs($customer)->post("/admin/enquiries/{$enquiry->id}/retry-sync")->assertForbidden();

        $this->assertSame('new', $enquiry->refresh()->status);
    }

    public function test_admin_can_list_view_and_update_enquiry_status(): void
    {
        $admin = $this->createAdmin();
        $enquiry = $this->createEnquiry();

        $this->actingAs($admin)->get('/admin/enquiries')
            ->assertOk()
            ->assertSee('Enquiries')
            ->assertSee('Bilal Ahmed')
            ->assertSee('Birthday invitation');

        // Viewing the detail must not auto-change the status.
        $this->actingAs($admin)->get("/admin/enquiries/{$enquiry->id}")
            ->assertOk()
            ->assertSee('I need a birthday invitation next month.');
        $this->assertSame('new', $enquiry->refresh()->status);

        $this->actingAs($admin)
            ->patch("/admin/enquiries/{$enquiry->id}", ['status' => 'replied'])
            ->assertRedirect()
            ->assertSessionHas('success');
        $this->assertSame('replied', $enquiry->refresh()->status);

        $this->actingAs($admin)
            ->patch("/admin/enquiries/{$enquiry->id}", ['status' => 'bogus'])
            ->assertSessionHasErrors('status');
        $this->assertSame('replied', $enquiry->refresh()->status);
    }

    public function test_admin_search_and_status_filter(): void
    {
        $admin = $this->createAdmin();
        $this->createEnquiry(['name' => 'Bilal Ahmed', 'subject' => 'Birthday invitation', 'message' => 'Need a birthday card.', 'status' => 'new']);
        $this->createEnquiry(['name' => 'Fatima Noor', 'email' => 'fatima@example.com', 'subject' => 'Walima design', 'message' => 'Walima invitation please.', 'status' => 'read']);
        $this->createEnquiry(['name' => 'Usman Tariq', 'email' => 'usman@example.com', 'subject' => 'Corporate event', 'message' => 'Company dinner invite.', 'status' => 'archived']);

        // Search matches message text.
        $this->actingAs($admin)->get('/admin/enquiries?q=walima')
            ->assertOk()->assertSee('Fatima Noor')->assertDontSee('Bilal Ahmed');

        // Search matches email.
        $this->actingAs($admin)->get('/admin/enquiries?q=usman@example.com')
            ->assertOk()->assertSee('Usman Tariq')->assertDontSee('Fatima Noor');

        // Status filter.
        $this->actingAs($admin)->get('/admin/enquiries?status=archived')
            ->assertOk()->assertSee('Usman Tariq')->assertDontSee('Bilal Ahmed');

        // Combined search + filter with no match.
        $this->actingAs($admin)->get('/admin/enquiries?q=walima&status=new')
            ->assertOk()->assertDontSee('Fatima Noor');
    }

    public function test_admin_retry_sync_when_not_configured_and_when_configured(): void
    {
        $admin = $this->createAdmin();
        $enquiry = $this->createEnquiry(['google_sheet_status' => 'failed', 'google_sheet_error' => 'earlier failure']);

        $this->actingAs($admin)->post("/admin/enquiries/{$enquiry->id}/retry-sync")
            ->assertRedirect()->assertSessionHas('success');
        $enquiry->refresh();
        $this->assertSame('not_configured', $enquiry->google_sheet_status);
        $this->assertNull($enquiry->google_sheet_error);

        $this->configureGoogleSheets();
        Http::fake([
            'oauth2.googleapis.com/*' => Http::response(['access_token' => 'fake-access-token']),
            'sheets.googleapis.com/*' => Http::response(['updates' => ['updatedRows' => 1]]),
        ]);

        $this->actingAs($admin)->post("/admin/enquiries/{$enquiry->id}/retry-sync")
            ->assertRedirect()->assertSessionHas('success');
        $enquiry->refresh();
        $this->assertSame('synced', $enquiry->google_sheet_status);
        $this->assertNotNull($enquiry->google_synced_at);
    }
}
