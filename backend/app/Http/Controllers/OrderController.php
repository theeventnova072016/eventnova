<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\AdminNotification;
use App\Models\Plan;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;

class OrderController extends Controller
{
    private const URGENT_FEE = 2000;

    public function store(Request $request): JsonResponse
    {
        $this->normalizeInput($request);

        $data = $request->validate([
            'request_key' => ['required', 'string', 'max:100'],
            'plan_code' => ['required', Rule::in(['signature', 'bespoke'])],
            'template_slug' => ['nullable', 'string', 'max:100'],
            'customer_name' => ['required', 'string', 'max:120', 'regex:/^[\p{L}][\p{L}\s\-\'’\.]*$/u'],
            'customer_email' => ['required', 'email', 'max:254'],
            'customer_phone' => ['required', 'string', 'regex:/^\d{6,15}$/'],
            'customer_phone_country_code' => ['required', 'string', 'regex:/^\+\d{1,4}$/'],
            'guest_phone' => ['nullable', 'string', 'regex:/^\d{6,15}$/'],
            'guest_phone_country_code' => ['nullable', 'required_with:guest_phone', 'string', 'regex:/^\+\d{1,4}$/'],
            'contact_preference' => ['required', 'string', 'max:50'],
            'occasion' => ['required', 'string', 'max:120'],
            'payment_method' => ['required', Rule::in(['jazzcash', 'easypaisa', 'bank_transfer'])],
            'consent' => ['required', 'accepted'],
            'captcha_token' => ['nullable', 'string', 'max:4096'],
            'urgent_delivery' => ['nullable', 'boolean'],
            'receipt' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp,pdf', 'max:5120'],
            'events' => ['nullable', 'array', 'max:20'],
            'events.*.type' => ['nullable', 'string', 'max:100'],
            'events.*.date' => ['nullable', 'string', 'max:30'],
            'events.*.time' => ['nullable', 'string', 'max:30'],
            'events.*.city' => ['nullable', 'string', 'max:100'],
            'events.*.venue' => ['nullable', 'string', 'max:180'],
            'events.*.map' => ['nullable', 'string', 'max:500'],
            'events.*.dress' => ['nullable', 'string', 'max:180'],
            'invitation_details' => ['nullable', 'array'],
        ]);

        // Idempotency: a retry with the same request_key returns the existing
        // order without storing a second receipt file or creating a second
        // order (and without re-verifying a single-use captcha token).
        $existing = Order::where('request_key', $data['request_key'])->first();
        if ($existing) return response()->json($this->orderResponse($existing), 200);

        if (config('services.recaptcha.secret_key')) {
            try {
                $captchaResponse = Http::asForm()->timeout(8)->post('https://www.google.com/recaptcha/api/siteverify', [
                    'secret' => config('services.recaptcha.secret_key'),
                    'response' => $data['captcha_token'] ?? '',
                    'remoteip' => $request->ip(),
                ]);
                if (! $captchaResponse->successful() || $captchaResponse->json('success') !== true) {
                    return response()->json(['message' => 'Please complete the reCAPTCHA check.'], 422);
                }
            } catch (\Throwable) {
                return response()->json(['message' => 'We could not verify reCAPTCHA right now. Please try again.'], 503);
            }
        }

        // Pricing is always calculated server-side; any amount / urgent_fee
        // sent by the client is ignored.
        $urgentDelivery = (bool) ($data['urgent_delivery'] ?? false);
        $urgentFee = $urgentDelivery ? self::URGENT_FEE : 0;
        $plan = Plan::where('code', $data['plan_code'])->where('active', true)->first();
        $planAmount = (int) ($plan?->price ?? ($data['plan_code'] === 'bespoke' ? 15000 : 5000));
        $amount = $planAmount + $urgentFee;

        $customerPhone = $this->fullPhoneNumber($data['customer_phone_country_code'], $data['customer_phone']);
        $guestPhone = ! empty($data['guest_phone'])
            ? $this->fullPhoneNumber($data['guest_phone_country_code'], $data['guest_phone'])
            : null;

        $invitationDetails = $data['invitation_details'] ?? [];
        if ($guestPhone !== null) {
            // Backward compatibility: admin views read guestPhone from here.
            $invitationDetails['guestPhone'] = $guestPhone;
        }

        $receiptDisk = config('filesystems.receipt_disk', 'local');
        $receiptPath = null;
        $receiptAttributes = [
            'receipt_path' => null,
            'receipt_original_name' => null,
            'receipt_mime_type' => null,
            'receipt_size' => null,
        ];

        /** @var UploadedFile|null $receipt */
        $receipt = $request->file('receipt');
        if ($receipt instanceof UploadedFile) {
            $extension = $receipt->extension() ?: 'bin';
            $receiptPath = $receipt->storeAs(
                'receipts',
                Str::random(40).'.'.$extension,
                ['disk' => $receiptDisk],
            );
            if ($receiptPath === false) {
                return response()->json(['message' => 'We could not store your payment receipt. Please try again.'], 503);
            }
            $receiptAttributes = [
                'receipt_path' => $receiptPath,
                'receipt_original_name' => Str::limit($receipt->getClientOriginalName(), 255, ''),
                'receipt_mime_type' => $receipt->getMimeType(),
                'receipt_size' => $receipt->getSize(),
            ];
        }

        try {
            $order = Order::create([
                'request_key' => $data['request_key'],
                'plan_code' => $data['plan_code'],
                'template_slug' => $data['template_slug'] ?? null,
                'customer_name' => $data['customer_name'],
                'customer_email' => $data['customer_email'],
                'customer_phone' => $customerPhone,
                'customer_phone_country_code' => $data['customer_phone_country_code'],
                'guest_phone' => $guestPhone,
                'guest_phone_country_code' => $guestPhone !== null ? $data['guest_phone_country_code'] : null,
                'contact_preference' => $data['contact_preference'],
                'occasion' => $data['occasion'],
                'payment_method' => $data['payment_method'],
                'order_number' => 'EN-'.now()->format('ymd').'-'.Str::upper(Str::random(6)),
                'payment_status' => 'pending',
                'status' => 'pending',
                'amount' => $amount,
                'urgent_delivery' => $urgentDelivery,
                'urgent_fee' => $urgentFee,
                ...$receiptAttributes,
                'events' => $data['events'] ?? [],
                'invitation_details' => $invitationDetails,
            ]);
        } catch (\Throwable $error) {
            if ($receiptPath !== null) {
                Storage::disk($receiptDisk)->delete($receiptPath);
            }
            throw $error;
        }

        $receiptUploaded = $order->receipt_path ? 'Yes' : 'No';
        $urgentLabel = $order->urgent_delivery ? 'Yes' : 'No';

        AdminNotification::create([
            'order_id' => $order->id,
            'title' => 'New order '.$order->order_number,
            'message' => $order->customer_name.' · '.ucfirst($order->plan_code).' · Rs. '.number_format($order->amount)
                .($order->urgent_delivery ? ' · Urgent delivery (+Rs. '.number_format($order->urgent_fee).')' : '')
                .' · Receipt uploaded: '.$receiptUploaded,
        ]);

        $breakdown = 'Plan amount: Rs. '.number_format($planAmount)."\n"
            .'Urgent delivery: '.$urgentLabel.($order->urgent_delivery ? ' (+Rs. '.number_format($order->urgent_fee).')' : '')."\n"
            .'Total: Rs. '.number_format($order->amount)."\n"
            .'Payment receipt uploaded: '.$receiptUploaded;

        $subject = 'EventNova order received · '.$order->order_number;
        $customerBody = "Thank you, {$order->customer_name}.\n\nWe received your EventNova order {$order->order_number}.\nPlan: ".ucfirst($order->plan_code)."\nOccasion: {$order->occasion}\n".$breakdown."\n\nOur team will contact you to confirm payment and begin preparing your invitation.";
        $adminBody = "A new EventNova order was placed.\n\nOrder: {$order->order_number}\nCustomer: {$order->customer_name}\nEmail: {$order->customer_email}\nPhone: {$order->customer_phone}\n"
            .($order->guest_phone ? "Guest phone: {$order->guest_phone}\n" : '')
            ."Plan: ".ucfirst($order->plan_code)."\nTemplate: ".($order->template_slug ?: 'Bespoke')."\nOccasion: {$order->occasion}\n".$breakdown."\n\nReview this order in the admin panel.";
        $emailJobs = [
            ['recipient' => $order->customer_email, 'body' => $customerBody],
            ['recipient' => env('ADMIN_EMAIL'), 'body' => $adminBody],
        ];
        foreach ($emailJobs as $job) {
            $recipient = $job['recipient'];
            if (! $recipient) continue;
            try {
                Mail::raw($job['body'], fn ($message) => $message->to($recipient)->subject($subject));
            } catch (\Throwable $error) {
                Log::error('Order email delivery failed', ['order_id' => $order->id, 'recipient' => $recipient, 'error' => $error->getMessage()]);
            }
        }

        return response()->json($this->orderResponse($order), 201);
    }

    /**
     * Accept both JSON and multipart/form-data payloads: in multipart,
     * events / invitation_details arrive as JSON strings and booleans as
     * '1' / '0' / 'true' / 'false' strings.
     */
    private function normalizeInput(Request $request): void
    {
        $merge = [];

        foreach (['events', 'invitation_details'] as $field) {
            $value = $request->input($field);
            if (is_string($value)) {
                $trimmed = trim($value);
                if ($trimmed === '') {
                    $merge[$field] = null;
                } else {
                    $decoded = json_decode($trimmed, true);
                    // Leave invalid JSON untouched so the array rule rejects it.
                    if (is_array($decoded)) {
                        $merge[$field] = $decoded;
                    }
                }
            }
        }

        $urgent = $request->input('urgent_delivery');
        if (is_string($urgent) && in_array(strtolower(trim($urgent)), ['true', 'false'], true)) {
            $merge['urgent_delivery'] = strtolower(trim($urgent)) === 'true';
        }

        if (is_string($request->input('customer_name'))) {
            $merge['customer_name'] = trim($request->input('customer_name'));
        }

        foreach (['customer_phone', 'guest_phone'] as $field) {
            $value = $request->input($field);
            if (is_int($value)) {
                $value = (string) $value;
            }
            if (is_string($value)) {
                // Strip spaces/hyphens; anything else (letters, '+', etc.)
                // is left in place so validation rejects it.
                $merge[$field] = str_replace([' ', '-', "\t"], '', trim($value));
            }
        }

        foreach (['customer_phone_country_code', 'guest_phone_country_code'] as $field) {
            if (is_string($request->input($field))) {
                $merge[$field] = trim($request->input($field));
            }
        }

        if ($merge !== []) {
            $request->merge($merge);
        }
    }

    private function fullPhoneNumber(string $countryCode, string $nationalDigits): string
    {
        // Strip a single leading trunk zero, e.g. +92 + 03001234567
        // becomes +923001234567.
        return $countryCode.preg_replace('/^0/', '', $nationalDigits);
    }

    private function orderResponse(Order $order): array
    {
        return [
            'ok' => true,
            'orderId' => $order->id,
            'orderNumber' => $order->order_number,
            'amount' => (int) $order->amount,
            'urgent_delivery' => (bool) $order->urgent_delivery,
            'urgent_fee' => (int) $order->urgent_fee,
        ];
    }
}
