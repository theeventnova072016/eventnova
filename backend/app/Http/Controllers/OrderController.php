<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\AdminNotification;
use App\Models\Plan;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Http;

class OrderController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'request_key' => ['required', 'string', 'max:100'],
            'plan_code' => ['required', Rule::in(['signature', 'bespoke'])],
            'template_slug' => ['nullable', 'string', 'max:100'],
            'customer_name' => ['required', 'string', 'max:120'],
            'customer_email' => ['required', 'email', 'max:254'],
            'customer_phone' => ['required', 'string', 'max:50'],
            'contact_preference' => ['required', 'string', 'max:50'],
            'occasion' => ['required', 'string', 'max:120'],
            'payment_method' => ['required', Rule::in(['jazzcash', 'easypaisa', 'bank_transfer'])],
            'consent' => ['required', 'accepted'],
            'captcha_token' => ['nullable', 'string', 'max:4096'],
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

        $existing = Order::where('request_key', $data['request_key'])->first();
        if ($existing) return response()->json(['ok' => true, 'orderNumber' => $existing->order_number], 200);

        $plan = Plan::where('code', $data['plan_code'])->where('active', true)->first();
        $amount = $plan?->price ?? ($data['plan_code'] === 'bespoke' ? 15000 : 5000);
        $order = Order::create([
            ...$data,
            'order_number' => 'EN-'.now()->format('ymd').'-'.Str::upper(Str::random(6)),
            'payment_status' => 'pending',
            'status' => 'pending',
            'amount' => $amount,
            'events' => $data['events'] ?? [],
            'invitation_details' => $data['invitation_details'] ?? [],
        ]);

        AdminNotification::create([
            'order_id' => $order->id,
            'title' => 'New order '.$order->order_number,
            'message' => $order->customer_name.' · '.ucfirst($order->plan_code).' · Rs. '.number_format($order->amount),
        ]);

        $subject = 'EventNova order received · '.$order->order_number;
        $customerBody = "Thank you, {$order->customer_name}.\n\nWe received your EventNova order {$order->order_number}.\nPlan: ".ucfirst($order->plan_code)."\nOccasion: {$order->occasion}\nTotal: Rs. ".number_format($order->amount)."\n\nOur team will contact you to confirm payment and begin preparing your invitation.";
        $adminBody = "A new EventNova order was placed.\n\nOrder: {$order->order_number}\nCustomer: {$order->customer_name}\nEmail: {$order->customer_email}\nPhone: {$order->customer_phone}\nPlan: ".ucfirst($order->plan_code)."\nTemplate: ".($order->template_slug ?: 'Bespoke')."\nOccasion: {$order->occasion}\nAmount: Rs. ".number_format($order->amount)."\n\nReview this order in the admin panel.";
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

        return response()->json(['ok' => true, 'orderId' => $order->id, 'orderNumber' => $order->order_number], 201);
    }
}
