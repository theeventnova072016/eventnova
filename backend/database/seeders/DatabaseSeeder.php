<?php

namespace Database\Seeders;

use App\Models\Invitation;
use App\Models\Plan;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $email = env('ADMIN_EMAIL', 'admin@eventnova.local');
        $password = env('ADMIN_PASSWORD');
        if (! $password) throw new \RuntimeException('Set ADMIN_PASSWORD in backend/.env before seeding the admin account.');
        User::updateOrCreate(['email' => $email], ['name' => 'EventNova Administrator', 'password' => $password, 'is_admin' => true]);

        foreach ([
            ['code' => 'signature', 'name' => 'Signature', 'price' => 5000, 'description' => 'Choose a design from the EventNova collection.'],
            ['code' => 'bespoke', 'name' => 'Bespoke', 'price' => 15000, 'description' => 'A custom invitation designed from scratch.'],
        ] as $plan) Plan::updateOrCreate(['code' => $plan['code']], [...$plan, 'active' => true]);

        foreach ([
            ['slug' => 'bloom', 'name' => 'Bloom', 'category' => 'wedding'],
            ['slug' => 'sehar', 'name' => 'Sehar', 'category' => 'wedding'],
            ['slug' => 'ruby', 'name' => 'Ruby', 'category' => 'wedding'],
            ['slug' => 'swan', 'name' => 'Swan', 'category' => 'wedding'],
            ['slug' => 'bahaar', 'name' => 'Bahaar', 'category' => 'wedding'],
            ['slug' => 'zareen', 'name' => 'Zareen', 'category' => 'wedding'],
            ['slug' => 'mithril', 'name' => 'Mithril', 'category' => 'wedding'],
            ['slug' => 'wisteria-engagement', 'name' => 'Wisteria Engagement', 'category' => 'wedding'],
            ['slug' => 'black-velvet-mehndi', 'name' => 'Black Velvet Mehndi', 'category' => 'wedding'],
            ['slug' => 'doors-of-mehr', 'name' => 'Doors of Mehr', 'category' => 'wedding'],
            ['slug' => 'mughal-mehndi-barat', 'name' => 'Mughal Mehndi Barat', 'category' => 'wedding'],
            ['slug' => 'aangan', 'name' => 'Aangan', 'category' => 'wedding'],
            ['slug' => 'neelam', 'name' => 'Neelam', 'category' => 'wedding'],
            ['slug' => 'sunehri', 'name' => 'Sunehri', 'category' => 'wedding'],
            ['slug' => 'jhoomar', 'name' => 'Jhoomar', 'category' => 'wedding'],
            ['slug' => 'roshni', 'name' => 'Roshni', 'category' => 'wedding'],
            ['slug' => 'birthday-celebration', 'name' => 'Golden Hour Birthday', 'category' => 'birthday'],
            ['slug' => 'aarav-birthday', 'name' => 'Aarav’s Garden Birthday', 'category' => 'birthday'],
            ['slug' => 'amara-afterglow', 'name' => 'Amara Afterglow Dinner', 'category' => 'birthday'],
            ['slug' => 'nadia-after-dark', 'name' => 'Nadia After Dark', 'category' => 'birthday'],
            ['slug' => 'first-orbit', 'name' => 'First Orbit', 'category' => 'birthday'],
            ['slug' => 'first-bloom', 'name' => 'First Bloom', 'category' => 'birthday'],
            ['slug' => 'events/lunch-invitation', 'name' => 'The Long Table', 'category' => 'events'],
            ['slug' => 'events/company-annual-meeting', 'name' => 'The Annual Assembly', 'category' => 'events'],
            ['slug' => 'events/university-convocation', 'name' => 'The Next Chapter', 'category' => 'events'],
            ['slug' => 'events/college-annual-party', 'name' => 'Campus After Hours', 'category' => 'events'],
            ['slug' => 'events/dinner-party', 'name' => 'Supper Club', 'category' => 'events'],
            ['slug' => 'events/festival-event', 'name' => 'A Night in Lights', 'category' => 'events'],
        ] as $invitation) Invitation::updateOrCreate(['slug' => $invitation['slug']], [...$invitation, 'active' => true]);

        $payment = [
            'JazzCash' => ['accountTitle' => 'EventNova Demo', 'number' => '0300 000 0000'],
            'Easypaisa' => ['accountTitle' => 'EventNova Demo', 'number' => '0300 000 0001'],
            'Bank transfer' => ['accountTitle' => 'EventNova Demo', 'number' => '0000-0000-000000'],
        ];
        DB::table('site_settings')->updateOrInsert(['key' => 'payment_methods'], ['value' => json_encode($payment), 'created_at' => now(), 'updated_at' => now()]);
        DB::table('site_settings')->updateOrInsert(['key' => 'website'], ['value' => json_encode(['siteName' => 'EventNova', 'contactEmail' => 'hello@eventnova.pk', 'contactRecipientEmail' => 'hello@eventnova.pk', 'headerLogoUrl' => '/eventnova-header-logo.png', 'footerLogoUrl' => '/eventnova-footer-logo.png', 'whatsappNumber' => '']), 'created_at' => now(), 'updated_at' => now()]);
    }
}
