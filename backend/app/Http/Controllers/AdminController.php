<?php

namespace App\Http\Controllers;

use App\Models\Invitation;
use App\Models\InvitationDraft;
use App\Models\AdminNotification;
use App\Models\Order;
use App\Models\Plan;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Symfony\Component\HttpFoundation\StreamedResponse;

class AdminController extends Controller
{
    public function editProfile()
    {
        return view('admin.profile');
    }

    public function updateProfile(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:254', Rule::unique('users', 'email')->ignore($request->user()->id)],
        ]);

        $request->user()->update($data);

        return back()->with('success', 'Your profile has been updated.');
    }

    public function administrators()
    {
        return view('admin.administrators', [
            'administrators' => User::where('is_admin', true)->orderBy('name')->get(),
        ]);
    }

    public function customers(Request $request)
    {
        $search = trim((string) $request->query('q', ''));

        $customers = User::query()
            ->where('is_admin', false)
            ->when($search !== '', function ($query) use ($search): void {
                $query->where(function ($query) use ($search): void {
                    $query->whereRaw('lower(name) like lower(?)', ['%'.$search.'%'])
                        ->orWhereRaw('lower(email) like lower(?)', ['%'.$search.'%']);
                });
            })
            ->addSelect(['orders_count' => Order::query()
                ->selectRaw('count(*)')
                ->whereRaw('lower(orders.customer_email) = lower(users.email)'),
            ])
            ->latest('created_at')
            ->paginate(20)
            ->withQueryString();

        return view('admin.customers', compact('customers', 'search'));
    }

    public function createAdministrator(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:254', 'unique:users,email'],
            'password' => ['required', 'string', 'min:12', 'confirmed'],
        ]);
        User::create([...$data, 'is_admin' => true]);

        return back()->with('success', 'Administrator account created.');
    }

    public function updateAdministrator(Request $request, User $user): RedirectResponse
    {
        abort_unless($user->is_admin, 404);
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:254', Rule::unique('users', 'email')->ignore($user->id)],
            'password' => ['nullable', 'string', 'min:12', 'confirmed'],
        ]);
        if (blank($data['password'] ?? null)) unset($data['password']);
        $user->update($data);

        return back()->with('success', 'Administrator account updated.');
    }

    public function deleteAdministrator(Request $request, User $user): RedirectResponse
    {
        abort_unless($user->is_admin, 404);
        if ($user->is($request->user())) {
            return back()->withErrors(['administrator' => 'You cannot remove the account you are currently using.']);
        }
        if (User::where('is_admin', true)->count() <= 1) {
            return back()->withErrors(['administrator' => 'Keep at least one administrator account.']);
        }
        $user->delete();

        return back()->with('success', 'Administrator account removed.');
    }

    public function dashboard()
    {
        return view('admin.dashboard', [
            'orders' => Order::latest()->take(8)->get(),
            'stats' => [
                'orders' => Order::count(), 'pending' => Order::where('status', 'pending')->count(),
                'paid' => Order::where('payment_status', 'paid')->count(), 'revenue' => Order::where('payment_status', 'paid')->sum('amount'),
            ],
        ]);
    }

    public function orders()
    {
        return view('admin.orders', ['orders' => Order::latest()->paginate(20)]);
    }

    public function newOrder()
    {
        return view('admin.order-create', [
            'templates' => Invitation::where('active', true)->orderBy('name')->get(),
            'plans' => Plan::where('active', true)->orderBy('price')->get(),
            'occasions' => ['Full wedding', 'Birthday', 'Engagement', 'Corporate event', 'Dinner party', 'Other celebration'],
        ]);
    }

    public function showOrder(Order $order)
    {
        AdminNotification::where('order_id', $order->id)->whereNull('read_at')->update(['read_at' => now()]);
        return view('admin.order-detail', ['order' => $order, 'invitationDraft' => InvitationDraft::where('order_id', $order->id)->first()]);
    }

    public function orderReceipt(Request $request, Order $order): StreamedResponse
    {
        abort_if(blank($order->receipt_path), 404);

        $disk = Storage::disk(config('filesystems.receipt_disk', 'local'));
        abort_unless($disk->exists($order->receipt_path), 404);

        $filename = $this->safeReceiptFilename($order);
        $mimeType = in_array($order->receipt_mime_type, ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'], true)
            ? $order->receipt_mime_type
            : 'application/octet-stream';
        $headers = ['Content-Type' => $mimeType, 'X-Content-Type-Options' => 'nosniff'];

        if ($request->boolean('download')) {
            return $disk->download($order->receipt_path, $filename, $headers);
        }

        return $disk->response($order->receipt_path, $filename, $headers);
    }

    private function safeReceiptFilename(Order $order): string
    {
        $storedExtension = pathinfo((string) $order->receipt_path, PATHINFO_EXTENSION);
        $original = basename((string) ($order->receipt_original_name ?: ''));
        $safe = trim((string) preg_replace('/[^\p{L}\p{N}._-]+/u', '-', $original), '.-_');

        if ($safe === '') {
            $safe = 'receipt-'.$order->order_number;
        }
        if ($storedExtension !== '' && ! str_ends_with(strtolower($safe), '.'.strtolower($storedExtension))) {
            // Ensure the served filename carries the validated stored extension.
            $safe = pathinfo($safe, PATHINFO_FILENAME).'.'.$storedExtension;
        }

        return $safe;
    }

    public function editOrderInvitation(Order $order)
    {
        $draft = InvitationDraft::where('order_id', $order->id)->first();
        $template = Invitation::where('slug', $order->template_slug)->first();
        $content = $draft?->content ?? ['details' => $order->invitation_details ?? [], 'events' => $order->events ?? []];
        if (is_array($content['details']['sections'] ?? null)) {
            $content['details']['sections'] = implode(', ', array_filter($content['details']['sections'], 'is_string'));
        }
        return view('admin.invitation-editor', compact('order', 'template', 'content', 'draft'));
    }

    public function saveOrderInvitation(Request $request, Order $order): RedirectResponse
    {
        $details = $request->input('details', []);
        if (is_array($details['sections'] ?? null)) {
            $details['sections'] = implode(', ', array_filter($details['sections'], 'is_string'));
            $request->merge(['details' => $details]);
        }
        $data = $request->validate([
            'occasion' => ['required', 'string', 'max:120'],
            'publish' => ['nullable', 'boolean'],
            'details' => ['required', 'array'],
            'details.*' => ['nullable', 'string', 'max:2000'],
            'events' => ['nullable', 'array', 'max:20'],
            'events.*.type' => ['nullable', 'string', 'max:100'],
            'events.*.date' => ['nullable', 'string', 'max:30'],
            'events.*.time' => ['nullable', 'string', 'max:30'],
            'events.*.city' => ['nullable', 'string', 'max:100'],
            'events.*.venue' => ['nullable', 'string', 'max:180'],
            'events.*.map' => ['nullable', 'url', 'max:500'],
            'events.*.dress' => ['nullable', 'string', 'max:180'],
        ]);
        $events = array_values(array_filter($data['events'] ?? [], fn ($event) => collect($event)->filter()->isNotEmpty()));
        $template = Invitation::where('slug', $order->template_slug)->first();
        $draft = InvitationDraft::firstOrNew(['order_id' => $order->id]);
        // The editor sends publish=0 (hidden field) when the Publish checkbox
        // is unchecked and publish=1 when checked. Callers that omit the field
        // entirely keep the previous behaviour of publishing on save.
        $publish = $request->has('publish') ? $request->boolean('publish') : true;
        $draft->fill([
            'content' => ['details' => $data['details'], 'events' => $events],
            'public_token' => $draft->public_token ?: bin2hex(random_bytes(32)),
            'template_slug' => $order->template_slug,
            'template_snapshot' => $template ? $template->only(['slug', 'name', 'category', 'image_path']) : ['slug' => null, 'name' => 'Bespoke custom design', 'category' => 'custom'],
            'published_at' => $publish ? ($draft->published_at ?: now()) : null,
        ])->save();
        $order->update(['occasion' => $data['occasion']]);

        return redirect()->route('admin.orders.show', $order)->with('success', $publish
            ? 'Invitation saved, published and customer link generated.'
            : 'Invitation saved as unpublished. The customer link will not open until you publish it.');
    }

    public function toggleOrderInvitationPublish(Order $order): RedirectResponse
    {
        $draft = InvitationDraft::where('order_id', $order->id)->first();
        if (! $draft) {
            return back()->withErrors(['invitation' => 'Create the invitation before publishing or unpublishing it.']);
        }
        $draft->update(['published_at' => $draft->published_at ? null : now()]);

        return back()->with('success', $draft->published_at
            ? 'Invitation published. The customer link is now live.'
            : 'Invitation unpublished. The customer link will no longer open.');
    }

    public function createOrder(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'customer_name' => ['required', 'string', 'max:120'], 'customer_email' => ['required', 'email', 'max:254'],
            'customer_phone' => ['nullable', 'string', 'max:50'], 'plan_code' => ['required', 'in:signature,bespoke'],
            'contact_preference' => ['required', 'in:WhatsApp,Email,Phone call'],
            'template_slug' => ['nullable', 'required_if:plan_code,signature', 'exists:invitations,slug'], 'occasion' => ['required', 'string', 'max:120'],
        ]);
        $plan = Plan::where('code', $data['plan_code'])->first();
        Order::create([
            ...$data, 'order_number' => 'EN-'.now()->format('ymd').'-'.strtoupper(bin2hex(random_bytes(3))),
            'request_key' => 'admin-'.bin2hex(random_bytes(16)), 'payment_method' => 'jazzcash',
            'contact_preference' => $data['contact_preference'], 'status' => 'pending', 'payment_status' => 'pending',
            'amount' => $plan?->price ?? ($data['plan_code'] === 'bespoke' ? 15000 : 5000), 'events' => [], 'invitation_details' => [],
        ]);
        return redirect()->route('admin.orders')->with('success', 'Order created.');
    }

    public function updateOrder(Request $request, Order $order): RedirectResponse
    {
        $order->update($request->validate([
            'status' => ['required', 'in:pending,confirmed,in_progress,completed,cancelled'],
            'payment_status' => ['required', 'in:pending,paid,refunded'],
        ]));
        return back()->with('success', 'Order updated.');
    }

    public function invitations()
    {
        return view('admin.invitations', [
            'invitations' => Invitation::orderBy('name')->get(),
            'publishedInvitations' => InvitationDraft::with('order')
                ->whereNotNull('published_at')->whereNotNull('public_token')
                ->latest('published_at')->paginate(15, ['*'], 'published_page'),
        ]);
    }

    public function newInvitation()
    {
        return view('admin.invitation-create');
    }

    public function saveInvitation(Request $request): RedirectResponse
    {
        $data = $request->validate(['slug' => ['required', 'regex:/^[a-z0-9-]+(?:\/[a-z0-9-]+)*$/i', 'max:120'], 'name' => ['required', 'string', 'max:120'], 'category' => ['required', 'string', 'max:80'], 'image_path' => ['nullable', 'string', 'max:255']]);
        Invitation::updateOrCreate(['slug' => $data['slug']], [...$data, 'active' => $request->boolean('active')]);
        return redirect()->route('admin.invitations')->with('success', 'Invitation saved.');
    }

    public function deleteInvitation(Invitation $invitation): RedirectResponse
    {
        $invitation->delete();
        return back()->with('success', 'Invitation removed.');
    }

    public function plans()
    {
        return view('admin.plans', ['plans' => Plan::orderBy('price')->get()]);
    }

    public function savePlan(Request $request, Plan $plan): RedirectResponse
    {
        $plan->update($request->validate(['name' => ['required', 'string', 'max:100'], 'price' => ['required', 'integer', 'min:0'], 'description' => ['nullable', 'string', 'max:500']]));
        $plan->update(['active' => $request->boolean('active')]);
        return back()->with('success', 'Plan saved.');
    }

    public function settings()
    {
        $settings = DB::table('site_settings')->pluck('value', 'key');
        $payment = json_decode($settings['payment_methods'] ?? '{}', true) ?: [];
        $website = json_decode($settings['website'] ?? '{}', true) ?: [];
        return view('admin.settings', compact('payment', 'website'));
    }

    public function saveSettings(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'contact_email' => ['required', 'email', 'max:254'], 'whatsapp_number' => ['nullable', 'string', 'max:40'],
            'header_logo_url' => ['nullable', 'string', 'max:255'], 'footer_logo_url' => ['nullable', 'string', 'max:255'],
            'jazzcash_title' => ['required', 'string', 'max:120'], 'jazzcash_number' => ['required', 'string', 'max:80'],
            'easypaisa_title' => ['required', 'string', 'max:120'], 'easypaisa_number' => ['required', 'string', 'max:80'],
            'bank_title' => ['required', 'string', 'max:120'], 'bank_number' => ['required', 'string', 'max:80'],
        ]);
        $website = [
            'siteName' => 'EventNova', 'contactEmail' => $data['contact_email'], 'contactRecipientEmail' => $data['contact_email'],
            'whatsappNumber' => $data['whatsapp_number'] ?? '',
            'headerLogoUrl' => $data['header_logo_url'] ?: '/eventnova-header-logo.png',
            'footerLogoUrl' => $data['footer_logo_url'] ?: '/eventnova-footer-logo.png',
        ];
        $payment = [
            'JazzCash' => ['accountTitle' => $data['jazzcash_title'], 'number' => $data['jazzcash_number']],
            'Easypaisa' => ['accountTitle' => $data['easypaisa_title'], 'number' => $data['easypaisa_number']],
            'Bank transfer' => ['accountTitle' => $data['bank_title'], 'number' => $data['bank_number']],
        ];
        foreach (['website' => $website, 'payment_methods' => $payment] as $key => $value) {
            DB::table('site_settings')->updateOrInsert(['key' => $key], ['value' => json_encode($value), 'updated_at' => now(), 'created_at' => now()]);
        }
        return back()->with('success', 'Website and payment settings saved.');
    }
}
