<?php

namespace Tests\Feature;

use App\Models\Invitation;
use App\Models\InvitationDraft;
use App\Models\Order;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class OrderInvitationTest extends TestCase
{
    use RefreshDatabase;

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

    private function createOrder(array $overrides = []): Order
    {
        return Order::create(array_merge([
            'order_number' => 'EN-TEST-'.strtoupper(bin2hex(random_bytes(3))),
            'request_key' => 'test-'.bin2hex(random_bytes(8)),
            'plan_code' => 'signature',
            'template_slug' => 'bloom',
            'customer_name' => 'Ayesha Khan',
            'customer_email' => 'ayesha@example.com',
            'customer_phone' => '+923001234567',
            'contact_preference' => 'WhatsApp',
            'occasion' => 'Full wedding',
            'payment_method' => 'jazzcash',
            'payment_status' => 'paid',
            'status' => 'confirmed',
            'amount' => 5000,
            'events' => [
                ['type' => 'Nikkah', 'date' => '2026-12-16', 'time' => '19:00', 'city' => 'Lahore', 'venue' => 'Dera Dari', 'map' => 'https://maps.example.com/dera', 'dress' => 'Pastel'],
            ],
            'invitation_details' => ['groom' => 'Ali Khan', 'bride' => 'Fatima Ahmed'],
        ], $overrides));
    }

    private function createTemplate(array $overrides = []): Invitation
    {
        return Invitation::create(array_merge([
            'slug' => 'bloom',
            'name' => 'Bloom',
            'category' => 'wedding',
            'image_path' => '/templates/bloom-cover.jpg',
            'active' => true,
        ], $overrides));
    }

    private function payload(array $overrides = []): array
    {
        return array_merge([
            'occasion' => 'Full wedding',
            'publish' => '1',
            'details' => [
                'groom' => 'Ali Khan',
                'bride' => 'Fatima Ahmed',
                'groomParents' => 'Mr. & Mrs. Tariq Khan',
                'brideParents' => 'Mr. & Mrs. Ahmed Khan',
                'story' => 'Our story began in Lahore.',
            ],
            'events' => [
                ['type' => 'Mehndi', 'date' => '2026-12-15', 'time' => '17:00', 'city' => 'Lahore', 'venue' => 'Water’s Edge', 'map' => 'https://maps.example.com/mehndi', 'dress' => 'Colourful'],
                ['type' => 'Nikkah', 'date' => '2026-12-16', 'time' => '19:00', 'city' => 'Lahore', 'venue' => 'Dera Dari', 'map' => 'https://maps.example.com/dera', 'dress' => 'Pastel'],
                // A blank row (e.g. an added-but-unfilled editor row) is dropped.
                ['type' => '', 'date' => '', 'time' => '', 'city' => '', 'venue' => '', 'map' => '', 'dress' => ''],
            ],
        ], $overrides);
    }

    public function test_admin_creates_published_invitation_from_order_with_token_and_snapshot(): void
    {
        $admin = $this->createAdmin();
        $this->createTemplate();
        $order = $this->createOrder();

        $this->actingAs($admin)
            ->put("/admin/orders/{$order->id}/invitation", $this->payload())
            ->assertRedirect(route('admin.orders.show', $order))
            ->assertSessionHas('success');

        $draft = InvitationDraft::where('order_id', $order->id)->sole();
        $this->assertMatchesRegularExpression('/^[a-f0-9]{64}$/', $draft->public_token);
        $this->assertSame('bloom', $draft->template_slug);
        $this->assertSame('bloom', $draft->template_snapshot['slug']);
        $this->assertSame('Bloom', $draft->template_snapshot['name']);
        $this->assertNotNull($draft->published_at);
        $this->assertSame('Ali Khan', $draft->content['details']['groom']);
        $this->assertCount(2, $draft->content['events']);
    }

    public function test_public_api_returns_details_events_and_template_for_published_invitation(): void
    {
        $admin = $this->createAdmin();
        $this->createTemplate();
        $order = $this->createOrder();
        $this->actingAs($admin)->put("/admin/orders/{$order->id}/invitation", $this->payload());
        $token = InvitationDraft::where('order_id', $order->id)->sole()->public_token;

        $this->getJson("/api/public-invitations/{$token}")
            ->assertOk()
            ->assertJsonPath('orderNumber', $order->order_number)
            ->assertJsonPath('occasion', 'Full wedding')
            ->assertJsonPath('customerName', 'Ayesha Khan')
            ->assertJsonPath('template.slug', 'bloom')
            ->assertJsonPath('template.name', 'Bloom')
            ->assertJsonPath('details.groom', 'Ali Khan')
            ->assertJsonPath('details.bride', 'Fatima Ahmed')
            ->assertJsonPath('events.0.type', 'Mehndi')
            ->assertJsonPath('events.1.venue', 'Dera Dari')
            ->assertJsonCount(2, 'events');
    }

    public function test_saving_with_publish_unchecked_stores_unpublished_and_public_api_404s(): void
    {
        $admin = $this->createAdmin();
        $this->createTemplate();
        $order = $this->createOrder();

        $this->actingAs($admin)
            ->put("/admin/orders/{$order->id}/invitation", $this->payload(['publish' => '0']))
            ->assertRedirect(route('admin.orders.show', $order));

        $draft = InvitationDraft::where('order_id', $order->id)->sole();
        $this->assertNull($draft->published_at);
        $this->assertMatchesRegularExpression('/^[a-f0-9]{64}$/', $draft->public_token);

        $this->getJson("/api/public-invitations/{$draft->public_token}")->assertNotFound();
    }

    public function test_publish_toggle_publishes_and_unpublishes(): void
    {
        $admin = $this->createAdmin();
        $this->createTemplate();
        $order = $this->createOrder();
        $this->actingAs($admin)->put("/admin/orders/{$order->id}/invitation", $this->payload(['publish' => '0']));
        $draft = InvitationDraft::where('order_id', $order->id)->sole();
        $this->getJson("/api/public-invitations/{$draft->public_token}")->assertNotFound();

        // Publish.
        $this->actingAs($admin)
            ->from("/admin/orders/{$order->id}")
            ->post("/admin/orders/{$order->id}/invitation/publish-toggle")
            ->assertRedirect("/admin/orders/{$order->id}")
            ->assertSessionHas('success');
        $this->assertNotNull($draft->refresh()->published_at);
        $this->getJson("/api/public-invitations/{$draft->public_token}")->assertOk();

        // Unpublish again; the token itself is unchanged.
        $token = $draft->public_token;
        $this->actingAs($admin)
            ->from("/admin/orders/{$order->id}")
            ->post("/admin/orders/{$order->id}/invitation/publish-toggle")
            ->assertRedirect("/admin/orders/{$order->id}");
        $draft->refresh();
        $this->assertNull($draft->published_at);
        $this->assertSame($token, $draft->public_token);
        $this->getJson("/api/public-invitations/{$token}")->assertNotFound();
    }

    public function test_guest_and_non_admin_cannot_access_editor_save_or_toggle(): void
    {
        $this->createTemplate();
        $order = $this->createOrder();

        // Guest: sent to the admin login.
        $this->get("/admin/orders/{$order->id}/invitation")->assertRedirect('/admin/login');
        $this->put("/admin/orders/{$order->id}/invitation", $this->payload())->assertRedirect('/admin/login');
        $this->post("/admin/orders/{$order->id}/invitation/publish-toggle")->assertRedirect('/admin/login');

        // Signed-in customer (non-admin): forbidden.
        $customer = $this->createCustomer();
        $this->actingAs($customer)->get("/admin/orders/{$order->id}/invitation")->assertForbidden();
        $this->actingAs($customer)->put("/admin/orders/{$order->id}/invitation", $this->payload())->assertForbidden();
        $this->actingAs($customer)->post("/admin/orders/{$order->id}/invitation/publish-toggle")->assertForbidden();

        $this->assertDatabaseCount('invitation_drafts', 0);
    }

    public function test_admin_updates_names_and_public_payload_reflects_new_values(): void
    {
        $admin = $this->createAdmin();
        $this->createTemplate();
        $order = $this->createOrder();
        $this->actingAs($admin)->put("/admin/orders/{$order->id}/invitation", $this->payload());
        $token = InvitationDraft::where('order_id', $order->id)->sole()->public_token;

        $updated = $this->payload();
        $updated['details']['groom'] = 'Bilal Sheikh';
        $updated['details']['bride'] = 'Hira Noor';
        $updated['events'] = [
            ['type' => 'Walima', 'date' => '2026-12-18', 'time' => '19:30', 'city' => 'Karachi', 'venue' => 'Beach Luxury', 'map' => '', 'dress' => 'Formal'],
        ];
        $this->actingAs($admin)
            ->put("/admin/orders/{$order->id}/invitation", $updated)
            ->assertRedirect(route('admin.orders.show', $order));

        // Same draft/token is updated in place, not duplicated.
        $this->assertDatabaseCount('invitation_drafts', 1);
        $this->assertSame($token, InvitationDraft::sole()->public_token);

        $this->getJson("/api/public-invitations/{$token}")
            ->assertOk()
            ->assertJsonPath('details.groom', 'Bilal Sheikh')
            ->assertJsonPath('details.bride', 'Hira Noor')
            ->assertJsonPath('events.0.type', 'Walima')
            ->assertJsonPath('events.0.city', 'Karachi')
            ->assertJsonCount(1, 'events');
    }

    public function test_bespoke_order_without_template_slug_gets_custom_snapshot_and_still_works(): void
    {
        $admin = $this->createAdmin();
        $order = $this->createOrder([
            'plan_code' => 'bespoke',
            'template_slug' => null,
            'occasion' => 'Birthday',
            'invitation_details' => ['celebrantFullName' => 'Zoya Khan', 'age' => '25'],
        ]);

        $this->actingAs($admin)
            ->put("/admin/orders/{$order->id}/invitation", [
                'occasion' => 'Birthday',
                'publish' => '1',
                'details' => ['celebrantFullName' => 'Zoya Khan', 'age' => '25', 'story' => 'Twenty-five years of joy.'],
                'events' => [
                    ['type' => 'Birthday party', 'date' => '2026-12-21', 'time' => '18:30', 'city' => 'Lahore', 'venue' => 'The Courtyard', 'map' => '', 'dress' => 'Champagne'],
                ],
            ])
            ->assertRedirect(route('admin.orders.show', $order));

        $draft = InvitationDraft::where('order_id', $order->id)->sole();
        $this->assertNull($draft->template_slug);
        $this->assertNull($draft->template_snapshot['slug']);
        $this->assertSame('Bespoke custom design', $draft->template_snapshot['name']);
        $this->assertSame('custom', $draft->template_snapshot['category']);
        $this->assertNotNull($draft->published_at);

        $this->getJson("/api/public-invitations/{$draft->public_token}")
            ->assertOk()
            ->assertJsonPath('occasion', 'Birthday')
            ->assertJsonPath('template.name', 'Bespoke custom design')
            ->assertJsonPath('details.celebrantFullName', 'Zoya Khan')
            ->assertJsonPath('details.age', '25')
            ->assertJsonPath('events.0.venue', 'The Courtyard');
    }

    public function test_invalid_token_format_and_unknown_token_return_404(): void
    {
        $this->getJson('/api/public-invitations/not-a-token')->assertNotFound();
        $this->getJson('/api/public-invitations/'.str_repeat('a', 63))->assertNotFound();
        $this->getJson('/api/public-invitations/'.str_repeat('A', 64))->assertNotFound();
        $this->getJson('/api/public-invitations/'.str_repeat('g', 64))->assertNotFound();
        // Well-formed but unknown.
        $this->getJson('/api/public-invitations/'.str_repeat('a', 64))->assertNotFound();
    }

    public function test_editor_and_order_detail_show_link_status_and_publish_controls(): void
    {
        $admin = $this->createAdmin();
        $this->createTemplate();
        $order = $this->createOrder();

        // New invitation: Publish checkbox is checked by default.
        $this->actingAs($admin)->get("/admin/orders/{$order->id}/invitation")
            ->assertOk()
            ->assertSee('Publish this invitation')
            ->assertSee('Add event')
            ->assertSee('Remove event')
            ->assertDontSee('To add or remove event rows');

        $this->actingAs($admin)->put("/admin/orders/{$order->id}/invitation", $this->payload(['publish' => '0']));
        $draft = InvitationDraft::where('order_id', $order->id)->sole();

        $this->actingAs($admin)->get("/admin/orders/{$order->id}")
            ->assertOk()
            ->assertSee('Unpublished')
            ->assertSee('/i/'.$draft->public_token, false)
            ->assertSee('Copy link')
            ->assertSee('Preview / open link')
            ->assertSee('Publish');

        $this->actingAs($admin)->get("/admin/orders/{$order->id}/invitation")
            ->assertOk()
            ->assertSee('Unpublished')
            ->assertSee('/i/'.$draft->public_token, false);
    }
}
