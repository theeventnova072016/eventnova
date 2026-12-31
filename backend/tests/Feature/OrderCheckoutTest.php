<?php

namespace Tests\Feature;

use App\Models\AdminNotification;
use App\Models\Order;
use App\Models\Plan;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class OrderCheckoutTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        Mail::fake();
        // Captcha must not interfere with checkout tests.
        config(['services.recaptcha.secret_key' => null]);
        config(['filesystems.receipt_disk' => 'local']);

        Plan::create(['code' => 'signature', 'name' => 'Signature', 'price' => 5000, 'active' => true]);
        Plan::create(['code' => 'bespoke', 'name' => 'Bespoke', 'price' => 15000, 'active' => true]);
    }

    private function payload(array $overrides = []): array
    {
        return array_merge([
            'request_key' => 'test-request-'.bin2hex(random_bytes(6)),
            'plan_code' => 'signature',
            'template_slug' => 'wisteria-engagement',
            'customer_name' => "Ayesha O'Brien-Khan",
            'customer_email' => 'ayesha@example.com',
            'customer_phone' => '03001234567',
            'customer_phone_country_code' => '+92',
            'contact_preference' => 'WhatsApp',
            'occasion' => 'Full wedding',
            'payment_method' => 'jazzcash',
            'consent' => true,
            'urgent_delivery' => false,
            'events' => [
                ['type' => 'Barat', 'date' => '2027-02-14', 'time' => '19:00', 'city' => 'Lahore', 'venue' => 'Grand Hall'],
            ],
            'invitation_details' => ['groom' => 'Ali', 'bride' => 'Ayesha'],
        ], $overrides);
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

    public function test_urgent_signature_order_totals_7000_with_2000_fee(): void
    {
        $response = $this->postJson('/api/orders', $this->payload(['urgent_delivery' => true]));

        $response->assertCreated()
            ->assertJsonPath('ok', true)
            ->assertJsonPath('amount', 7000)
            ->assertJsonPath('urgent_delivery', true)
            ->assertJsonPath('urgent_fee', 2000);
        $this->assertNotEmpty($response->json('orderId'));
        $this->assertNotEmpty($response->json('orderNumber'));

        $order = Order::firstOrFail();
        $this->assertSame(7000, $order->amount);
        $this->assertTrue($order->urgent_delivery);
        $this->assertSame(2000, $order->urgent_fee);

        $notification = AdminNotification::firstOrFail();
        $this->assertStringContainsString('Urgent delivery (+Rs. 2,000)', $notification->message);
        $this->assertStringContainsString('Receipt uploaded: No', $notification->message);
    }

    public function test_urgent_bespoke_order_totals_17000(): void
    {
        $this->postJson('/api/orders', $this->payload([
            'plan_code' => 'bespoke',
            'template_slug' => null,
            'urgent_delivery' => '1',
        ]))->assertCreated()
            ->assertJsonPath('amount', 17000)
            ->assertJsonPath('urgent_fee', 2000);

        $this->assertSame(17000, Order::firstOrFail()->amount);
    }

    public function test_non_urgent_signature_order_totals_5000(): void
    {
        $this->postJson('/api/orders', $this->payload(['urgent_delivery' => '0']))
            ->assertCreated()
            ->assertJsonPath('amount', 5000)
            ->assertJsonPath('urgent_delivery', false)
            ->assertJsonPath('urgent_fee', 0);

        $order = Order::firstOrFail();
        $this->assertFalse($order->urgent_delivery);
        $this->assertSame(0, $order->urgent_fee);
    }

    public function test_client_sent_amount_and_urgent_fee_are_ignored(): void
    {
        $this->postJson('/api/orders', $this->payload([
            'urgent_delivery' => true,
            'amount' => 1,
            'urgent_fee' => 0,
        ]))->assertCreated()
            ->assertJsonPath('amount', 7000)
            ->assertJsonPath('urgent_fee', 2000);

        $this->assertSame(7000, Order::firstOrFail()->amount);
    }

    public function test_name_with_digits_is_rejected(): void
    {
        $this->postJson('/api/orders', $this->payload(['customer_name' => 'Ayesha123']))
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['customer_name']);

        $this->assertSame(0, Order::count());
    }

    public function test_phone_with_letters_is_rejected(): void
    {
        $this->postJson('/api/orders', $this->payload(['customer_phone' => '0300ABC4567']))
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['customer_phone']);

        $this->assertSame(0, Order::count());
    }

    public function test_phone_is_stored_as_full_international_number(): void
    {
        $this->postJson('/api/orders', $this->payload([
            'customer_phone' => '0300 123-4567',
            'customer_phone_country_code' => '+92',
        ]))->assertCreated();

        $order = Order::firstOrFail();
        $this->assertSame('+923001234567', $order->customer_phone);
        $this->assertSame('+92', $order->customer_phone_country_code);
    }

    public function test_invalid_country_code_is_rejected(): void
    {
        $this->postJson('/api/orders', $this->payload(['customer_phone_country_code' => '92']))
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['customer_phone_country_code']);
    }

    public function test_invalid_email_is_rejected(): void
    {
        $this->postJson('/api/orders', $this->payload(['customer_email' => 'not-an-email']))
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['customer_email']);

        $this->assertSame(0, Order::count());
    }

    public function test_event_without_venue_succeeds(): void
    {
        $this->postJson('/api/orders', $this->payload([
            'events' => [['type' => 'Mehndi', 'date' => '2027-02-12', 'city' => 'Karachi']],
        ]))->assertCreated();

        $order = Order::firstOrFail();
        $this->assertSame('Mehndi', $order->events[0]['type']);
        $this->assertArrayNotHasKey('venue', $order->events[0]);
    }

    public function test_guest_phone_is_stored_as_full_international_number(): void
    {
        $this->postJson('/api/orders', $this->payload([
            'guest_phone' => '03219876543',
            'guest_phone_country_code' => '+92',
        ]))->assertCreated();

        $order = Order::firstOrFail();
        $this->assertSame('+923219876543', $order->guest_phone);
        $this->assertSame('+92', $order->guest_phone_country_code);
        $this->assertSame('+923219876543', $order->invitation_details['guestPhone']);
    }

    public function test_guest_phone_without_country_code_is_rejected(): void
    {
        $this->postJson('/api/orders', $this->payload(['guest_phone' => '03219876543']))
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['guest_phone_country_code']);
    }

    public function test_multipart_payload_with_json_strings_and_receipt_image(): void
    {
        Storage::fake('local');

        $payload = $this->payload(['urgent_delivery' => '1']);
        $payload['events'] = json_encode($payload['events']);
        $payload['invitation_details'] = json_encode($payload['invitation_details']);
        $payload['consent'] = '1';
        // No GD in this PHP build, so fake the image upload by mime type.
        $payload['receipt'] = UploadedFile::fake()->create('jazzcash-receipt.jpg', 120, 'image/jpeg');

        $this->post('/api/orders', $payload)
            ->assertCreated()
            ->assertJsonPath('amount', 7000)
            ->assertJsonPath('urgent_fee', 2000);

        $order = Order::firstOrFail();
        $this->assertSame('Barat', $order->events[0]['type']);
        $this->assertSame('Ali', $order->invitation_details['groom']);
        $this->assertNotNull($order->receipt_path);
        $this->assertStringStartsWith('receipts/', $order->receipt_path);
        $this->assertSame('jazzcash-receipt.jpg', $order->receipt_original_name);
        $this->assertSame('image/jpeg', $order->receipt_mime_type);
        $this->assertSame(120 * 1024, $order->receipt_size);
        Storage::disk('local')->assertExists($order->receipt_path);
    }

    public function test_receipt_pdf_upload_is_stored_with_metadata(): void
    {
        Storage::fake('local');

        $payload = $this->payload();
        $payload['events'] = json_encode($payload['events']);
        $payload['invitation_details'] = json_encode($payload['invitation_details']);
        $payload['consent'] = '1';
        $payload['urgent_delivery'] = '0';
        $payload['receipt'] = UploadedFile::fake()->create('bank-receipt.pdf', 200, 'application/pdf');

        $this->post('/api/orders', $payload)->assertCreated();

        $order = Order::firstOrFail();
        $this->assertStringEndsWith('.pdf', $order->receipt_path);
        $this->assertSame('application/pdf', $order->receipt_mime_type);
        Storage::disk('local')->assertExists($order->receipt_path);
    }

    public function test_admin_can_view_and_download_receipt_but_others_cannot(): void
    {
        Storage::fake('local');

        $payload = $this->payload();
        $payload['events'] = json_encode($payload['events']);
        $payload['invitation_details'] = json_encode($payload['invitation_details']);
        $payload['consent'] = '1';
        $payload['urgent_delivery'] = '0';
        $payload['receipt'] = UploadedFile::fake()->create('my receipt.jpg', 50, 'image/jpeg');
        $this->post('/api/orders', $payload)->assertCreated();

        $order = Order::firstOrFail();
        $url = route('admin.orders.receipt', $order);

        // Guests are redirected to the admin login; non-admins are forbidden.
        $this->get($url)->assertRedirect(route('login'));
        $this->actingAs($this->createCustomer())->get($url)->assertForbidden();

        $admin = $this->createAdmin();

        $view = $this->actingAs($admin)->get($url);
        $view->assertOk();
        $this->assertStringContainsString('inline', (string) $view->headers->get('Content-Disposition'));
        $this->assertStringContainsString('image/jpeg', (string) $view->headers->get('Content-Type'));

        $download = $this->actingAs($admin)->get($url.'?download=1');
        $download->assertOk();
        $this->assertStringContainsString('attachment', (string) $download->headers->get('Content-Disposition'));
        $this->assertStringContainsString('my-receipt.jpg', (string) $download->headers->get('Content-Disposition'));
    }

    public function test_admin_receipt_route_404s_without_receipt(): void
    {
        Storage::fake('local');
        $this->postJson('/api/orders', $this->payload())->assertCreated();
        $order = Order::firstOrFail();

        $this->actingAs($this->createAdmin())
            ->get(route('admin.orders.receipt', $order))
            ->assertNotFound();
    }

    public function test_invalid_receipt_types_are_rejected(): void
    {
        Storage::fake('local');

        foreach ([
            UploadedFile::fake()->create('notes.txt', 10, 'text/plain'),
            UploadedFile::fake()->create('evil.exe', 10, 'application/x-msdownload'),
        ] as $file) {
            $payload = $this->payload();
            $payload['events'] = json_encode($payload['events']);
            $payload['invitation_details'] = json_encode($payload['invitation_details']);
            $payload['consent'] = '1';
            $payload['urgent_delivery'] = '0';
            $payload['receipt'] = $file;

            $this->post('/api/orders', $payload)
                ->assertUnprocessable()
                ->assertJsonValidationErrors(['receipt']);
        }

        $this->assertSame(0, Order::count());
        $this->assertSame([], Storage::disk('local')->allFiles());
    }

    public function test_oversize_receipt_is_rejected(): void
    {
        Storage::fake('local');

        $payload = $this->payload();
        $payload['events'] = json_encode($payload['events']);
        $payload['invitation_details'] = json_encode($payload['invitation_details']);
        $payload['consent'] = '1';
        $payload['urgent_delivery'] = '0';
        // 5121 KB is just over the 5 MB (5120 KB) limit.
        $payload['receipt'] = UploadedFile::fake()->create('huge-receipt.jpg', 5121, 'image/jpeg');

        $this->post('/api/orders', $payload)
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['receipt']);

        $this->assertSame(0, Order::count());
    }

    public function test_duplicate_request_key_creates_one_order_and_one_receipt_file(): void
    {
        Storage::fake('local');

        $makePayload = function (): array {
            $payload = $this->payload(['request_key' => 'duplicate-key-1', 'urgent_delivery' => '1']);
            $payload['events'] = json_encode($payload['events']);
            $payload['invitation_details'] = json_encode($payload['invitation_details']);
            $payload['consent'] = '1';
            $payload['receipt'] = UploadedFile::fake()->create('receipt.jpg', 80, 'image/jpeg');

            return $payload;
        };

        $first = $this->post('/api/orders', $makePayload())->assertCreated();
        $second = $this->post('/api/orders', $makePayload())->assertOk();

        $second->assertJsonPath('orderId', $first->json('orderId'))
            ->assertJsonPath('orderNumber', $first->json('orderNumber'))
            ->assertJsonPath('amount', 7000)
            ->assertJsonPath('urgent_delivery', true)
            ->assertJsonPath('urgent_fee', 2000);

        $this->assertSame(1, Order::count());
        $this->assertCount(1, Storage::disk('local')->allFiles());
    }

    public function test_admin_order_pages_show_urgent_badge_breakdown_and_receipt_links(): void
    {
        Storage::fake('local');

        $payload = $this->payload([
            'urgent_delivery' => '1',
            'guest_phone' => '03219876543',
            'guest_phone_country_code' => '+92',
            'events' => [['type' => 'Barat', 'date' => '2027-02-14', 'venue' => '']],
        ]);
        $payload['events'] = json_encode($payload['events']);
        $payload['invitation_details'] = json_encode($payload['invitation_details']);
        $payload['consent'] = '1';
        $payload['receipt'] = UploadedFile::fake()->create('receipt.png', 60, 'image/png');
        $this->post('/api/orders', $payload)->assertCreated();

        $order = Order::firstOrFail();
        $admin = $this->createAdmin();

        $this->actingAs($admin)->get('/admin/orders')
            ->assertOk()
            ->assertSee('Urgent')
            ->assertSee('+923001234567');

        $this->actingAs($admin)->get(route('admin.orders.show', $order))
            ->assertOk()
            ->assertSee('Urgent delivery')
            ->assertSee('Rs. 5,000')
            ->assertSee('Rs. 2,000')
            ->assertSee('Rs. 7,000')
            ->assertSee('+923001234567')
            ->assertSee('Guest phone: +923219876543')
            ->assertSee('receipt.png')
            ->assertSee('View receipt')
            ->assertSee('Download');
    }
}
