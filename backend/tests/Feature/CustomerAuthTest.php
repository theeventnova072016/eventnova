<?php

namespace Tests\Feature;

use App\Models\CustomerAccessToken;
use App\Models\Order;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Mail\Events\MessageSent;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class CustomerAuthTest extends TestCase
{
    use RefreshDatabase;

    private function createCustomer(array $overrides = []): User
    {
        return User::factory()->create(array_merge([
            'name' => 'Ayesha Khan',
            'email' => 'ayesha@example.com',
            'password' => Hash::make('customer-password'),
            'is_admin' => false,
        ], $overrides));
    }

    private function createAdmin(array $overrides = []): User
    {
        return User::factory()->create(array_merge([
            'name' => 'Site Admin',
            'email' => 'admin@example.com',
            'password' => Hash::make('admin-password'),
            'is_admin' => true,
        ], $overrides));
    }

    private function loginToken(string $email = 'ayesha@example.com', string $password = 'customer-password'): string
    {
        return $this->postJson('/api/customer/login', [
            'email' => $email,
            'password' => $password,
        ])->assertOk()->json('token');
    }

    private function seedResetToken(User $user, string $plainToken, $createdAt = null): void
    {
        DB::table('password_reset_tokens')->updateOrInsert(
            ['email' => $user->email],
            ['token' => hash('sha256', $plainToken), 'created_at' => $createdAt ?? now()],
        );
    }

    public function test_register_creates_customer_and_returns_bearer_token(): void
    {
        $response = $this->postJson('/api/customer/register', [
            'name' => "José O'Brien-Smith",
            'email' => 'Jose@Example.com',
            'password' => 'secret-password',
            'password_confirmation' => 'secret-password',
        ]);

        $response->assertCreated()
            ->assertJsonPath('token_type', 'Bearer')
            ->assertJsonPath('user.name', "José O'Brien-Smith")
            ->assertJsonPath('user.email', 'jose@example.com');

        $plainToken = $response->json('token');
        $this->assertIsString($plainToken);
        $this->assertNotSame('', $plainToken);

        $user = User::where('email', 'jose@example.com')->firstOrFail();
        $this->assertFalse((bool) $user->is_admin);
        $this->assertTrue(Hash::check('secret-password', $user->password));

        // Only the hash is stored, with roughly a 30-day expiry.
        $stored = CustomerAccessToken::where('user_id', $user->id)->firstOrFail();
        $this->assertSame(hash('sha256', $plainToken), $stored->token_hash);
        $this->assertTrue($stored->expires_at->between(now()->addDays(29), now()->addDays(31)));

        $this->withToken($plainToken)->getJson('/api/customer/me')
            ->assertOk()
            ->assertJsonPath('user.id', $user->id)
            ->assertJsonPath('user.email', 'jose@example.com');
    }

    public function test_register_validation_errors(): void
    {
        $this->postJson('/api/customer/register', [
            'name' => 'Ayesha123',
            'email' => 'not-an-email',
            'password' => 'short',
            'password_confirmation' => 'short',
        ])->assertUnprocessable()->assertJsonValidationErrors(['name', 'email', 'password']);

        $this->postJson('/api/customer/register', [
            'name' => 'Ayesha Khan',
            'email' => 'ayesha@example.com',
            'password' => 'secret-password',
            'password_confirmation' => 'different-password',
        ])->assertUnprocessable()->assertJsonValidationErrors(['password']);

        $this->assertSame(0, User::count());
    }

    public function test_register_rejects_duplicate_email_case_insensitively(): void
    {
        $this->createCustomer(['email' => 'Ayesha@Example.com']);

        $this->postJson('/api/customer/register', [
            'name' => 'Another Ayesha',
            'email' => 'AYESHA@example.com',
            'password' => 'secret-password',
            'password_confirmation' => 'secret-password',
        ])->assertUnprocessable()->assertJsonValidationErrors(['email']);

        $this->assertSame(1, User::count());
    }

    public function test_login_returns_token_and_user(): void
    {
        $customer = $this->createCustomer();

        $response = $this->postJson('/api/customer/login', [
            'email' => 'Ayesha@Example.com',
            'password' => 'customer-password',
        ]);

        $response->assertOk()
            ->assertJsonPath('token_type', 'Bearer')
            ->assertJsonPath('user.id', $customer->id)
            ->assertJsonPath('user.email', 'ayesha@example.com');
        $this->assertNotEmpty($response->json('token'));
        $this->assertNotEmpty($response->json('expires_at'));
    }

    public function test_login_rejects_wrong_password_and_unknown_email_generically(): void
    {
        $this->createCustomer();

        $wrongPassword = $this->postJson('/api/customer/login', [
            'email' => 'ayesha@example.com',
            'password' => 'wrong-password',
        ])->assertUnprocessable()->assertJsonValidationErrors(['email']);

        $unknownEmail = $this->postJson('/api/customer/login', [
            'email' => 'nobody@example.com',
            'password' => 'customer-password',
        ])->assertUnprocessable()->assertJsonValidationErrors(['email']);

        $this->assertSame(
            $wrongPassword->json('errors.email.0'),
            $unknownEmail->json('errors.email.0'),
        );
        $this->assertSame(0, CustomerAccessToken::count());
    }

    public function test_login_rejects_admin_accounts(): void
    {
        $this->createAdmin();

        $this->postJson('/api/customer/login', [
            'email' => 'admin@example.com',
            'password' => 'admin-password',
        ])->assertUnprocessable()->assertJsonValidationErrors(['email']);

        $this->assertSame(0, CustomerAccessToken::count());
    }

    public function test_me_requires_a_valid_token(): void
    {
        $this->getJson('/api/customer/me')->assertUnauthorized();
        $this->withToken('not-a-real-token')->getJson('/api/customer/me')->assertUnauthorized();
    }

    public function test_me_rejects_expired_token(): void
    {
        $this->createCustomer();
        $token = $this->loginToken();

        CustomerAccessToken::query()->update(['expires_at' => now()->subMinute()]);

        $this->withToken($token)->getJson('/api/customer/me')->assertUnauthorized();
    }

    public function test_me_rejects_token_belonging_to_admin(): void
    {
        $admin = $this->createAdmin();
        $plainToken = bin2hex(random_bytes(32));
        $admin->customerAccessTokens()->create([
            'name' => 'customer',
            'token_hash' => hash('sha256', $plainToken),
            'expires_at' => now()->addDays(30),
        ]);

        $this->withToken($plainToken)->getJson('/api/customer/me')->assertUnauthorized();
    }

    public function test_logout_revokes_only_the_current_token(): void
    {
        $this->createCustomer();
        $firstToken = $this->loginToken();
        $secondToken = $this->loginToken();

        $this->withToken($firstToken)->postJson('/api/customer/logout')->assertOk();

        $this->withToken($firstToken)->getJson('/api/customer/me')->assertUnauthorized();
        $this->withToken($secondToken)->getJson('/api/customer/me')
            ->assertOk()
            ->assertJsonPath('user.email', 'ayesha@example.com');
    }

    public function test_logout_requires_authentication(): void
    {
        $this->postJson('/api/customer/logout')->assertUnauthorized();
    }

    public function test_forgot_password_is_generic_for_unknown_email(): void
    {
        $this->postJson('/api/customer/forgot-password', ['email' => 'nobody@example.com'])
            ->assertOk()
            ->assertJsonPath('message', 'If an account exists for that email, a password reset link has been sent.');

        $this->assertSame(0, DB::table('password_reset_tokens')->count());
    }

    public function test_forgot_password_does_not_create_token_for_admin(): void
    {
        $this->createAdmin();

        $this->postJson('/api/customer/forgot-password', ['email' => 'admin@example.com'])
            ->assertOk()
            ->assertJsonPath('message', 'If an account exists for that email, a password reset link has been sent.');

        $this->assertSame(0, DB::table('password_reset_tokens')->count());
    }

    public function test_forgot_password_emails_reset_link_and_stores_only_the_hash(): void
    {
        $customer = $this->createCustomer();

        $sentMessage = null;
        Event::listen(MessageSent::class, function (MessageSent $event) use (&$sentMessage): void {
            $sentMessage = $event->message;
        });

        $this->postJson('/api/customer/forgot-password', ['email' => 'ayesha@example.com'])
            ->assertOk()
            ->assertJsonPath('message', 'If an account exists for that email, a password reset link has been sent.');

        $this->assertNotNull($sentMessage, 'Expected a password reset email to be sent.');
        $symfonyMessage = method_exists($sentMessage, 'getSymfonyMessage')
            ? $sentMessage->getSymfonyMessage()
            : $sentMessage;
        $body = (string) $symfonyMessage->getTextBody();

        $this->assertStringContainsString('/reset-password?email='.urlencode('ayesha@example.com').'&token=', $body);
        $this->assertMatchesRegularExpression('/token=([A-Za-z0-9]+)/', $body);
        preg_match('/token=([A-Za-z0-9]+)/', $body, $matches);
        $plainToken = $matches[1];

        $row = DB::table('password_reset_tokens')->where('email', 'ayesha@example.com')->first();
        $this->assertNotNull($row);
        $this->assertSame(hash('sha256', $plainToken), $row->token);
        $this->assertNotSame($plainToken, $row->token);

        // The emailed link token works end to end.
        $this->postJson('/api/customer/reset-password', [
            'email' => 'ayesha@example.com',
            'token' => $plainToken,
            'password' => 'new-password-123',
            'password_confirmation' => 'new-password-123',
        ])->assertOk();

        $this->assertTrue(Hash::check('new-password-123', $customer->fresh()->password));
    }

    public function test_reset_password_revokes_access_tokens_and_token_is_single_use(): void
    {
        $customer = $this->createCustomer();
        $accessToken = $this->loginToken();
        $this->seedResetToken($customer, 'known-reset-token');

        $this->postJson('/api/customer/reset-password', [
            'email' => 'ayesha@example.com',
            'token' => 'known-reset-token',
            'password' => 'new-password-123',
            'password_confirmation' => 'new-password-123',
        ])->assertOk();

        $this->assertTrue(Hash::check('new-password-123', $customer->fresh()->password));
        $this->assertSame(0, DB::table('password_reset_tokens')->count());
        $this->assertSame(0, CustomerAccessToken::count());

        // Previously issued access tokens no longer work.
        $this->withToken($accessToken)->getJson('/api/customer/me')->assertUnauthorized();

        // The reset token cannot be reused.
        $this->postJson('/api/customer/reset-password', [
            'email' => 'ayesha@example.com',
            'token' => 'known-reset-token',
            'password' => 'another-password',
            'password_confirmation' => 'another-password',
        ])->assertUnprocessable()->assertJsonValidationErrors(['email']);

        // Old password fails, new password works.
        $this->postJson('/api/customer/login', [
            'email' => 'ayesha@example.com',
            'password' => 'customer-password',
        ])->assertUnprocessable();
        $this->loginToken('ayesha@example.com', 'new-password-123');
    }

    public function test_reset_password_rejects_expired_token(): void
    {
        $customer = $this->createCustomer();
        $this->seedResetToken($customer, 'expired-reset-token', now()->subMinutes(61));

        $this->postJson('/api/customer/reset-password', [
            'email' => 'ayesha@example.com',
            'token' => 'expired-reset-token',
            'password' => 'new-password-123',
            'password_confirmation' => 'new-password-123',
        ])->assertUnprocessable()->assertJsonValidationErrors(['email']);

        $this->assertTrue(Hash::check('customer-password', $customer->fresh()->password));
    }

    public function test_reset_password_rejects_wrong_token_and_admin_account(): void
    {
        $customer = $this->createCustomer();
        $this->seedResetToken($customer, 'the-real-token');

        $this->postJson('/api/customer/reset-password', [
            'email' => 'ayesha@example.com',
            'token' => 'a-wrong-token',
            'password' => 'new-password-123',
            'password_confirmation' => 'new-password-123',
        ])->assertUnprocessable()->assertJsonValidationErrors(['email']);
        $this->assertTrue(Hash::check('customer-password', $customer->fresh()->password));

        $admin = $this->createAdmin();
        $this->seedResetToken($admin, 'admin-reset-token');

        $this->postJson('/api/customer/reset-password', [
            'email' => 'admin@example.com',
            'token' => 'admin-reset-token',
            'password' => 'new-password-123',
            'password_confirmation' => 'new-password-123',
        ])->assertUnprocessable()->assertJsonValidationErrors(['email']);
        $this->assertTrue(Hash::check('admin-password', $admin->fresh()->password));
    }

    public function test_admin_customers_page_redirects_guests(): void
    {
        $this->get('/admin/customers')->assertRedirect(route('login'));
    }

    public function test_admin_customers_page_denies_non_admin_users(): void
    {
        $customer = $this->createCustomer();

        $this->actingAs($customer)->get('/admin/customers')->assertForbidden();
    }

    public function test_admin_customers_page_lists_customers_with_order_counts_not_admins(): void
    {
        $admin = $this->createAdmin();
        $this->createAdmin(['name' => 'Zebra Adminperson', 'email' => 'zebra-admin@example.com']);
        $customer = $this->createCustomer();
        $this->createCustomer(['name' => 'Bilal Ahmed', 'email' => 'bilal@example.com']);

        Order::create([
            'order_number' => 'EN-TEST-1',
            'request_key' => 'test-request-1',
            'plan_code' => 'signature',
            'customer_name' => 'Ayesha Khan',
            'customer_email' => 'Ayesha@Example.com',
            'payment_method' => 'jazzcash',
            'amount' => 5000,
        ]);

        $this->actingAs($admin)->get('/admin/customers')
            ->assertOk()
            ->assertSee('Ayesha Khan')
            ->assertSee('ayesha@example.com')
            ->assertSee('Bilal Ahmed')
            ->assertSee('<td>1</td>', false)
            ->assertDontSee('Zebra Adminperson')
            ->assertDontSee('zebra-admin@example.com');

        // Search narrows the list.
        $this->actingAs($admin)->get('/admin/customers?q=bilal')
            ->assertOk()
            ->assertSee('Bilal Ahmed')
            ->assertDontSee('ayesha@example.com');

        $this->assertNotNull($customer->created_at);
    }
}
