<?php

namespace App\Http\Controllers;

use App\Models\Enquiry;
use App\Services\GoogleSheetsService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class EnquiryController extends Controller
{
    public function store(Request $request, GoogleSheetsService $googleSheets): JsonResponse
    {
        // Honeypot: real visitors never fill the hidden "website" field.
        // Pretend success without storing or sending anything.
        if ($request->filled('website')) {
            return response()->json(['ok' => true], 201);
        }

        foreach (['name', 'email', 'phone', 'subject'] as $field) {
            if (is_string($request->input($field))) {
                $request->merge([$field => trim($request->input($field))]);
            }
        }

        $data = $request->validate([
            // Same name rule as OrderController customer_name.
            'name' => ['required', 'string', 'max:120', 'regex:/^[\p{L}][\p{L}\s\-\'’\.]*$/u'],
            'email' => ['required', 'string', 'email', 'max:254'],
            'phone' => ['nullable', 'string', 'max:30', 'regex:/^[+0-9][0-9\s-]*$/'],
            'subject' => ['required', 'string', 'max:180'],
            'message' => ['required', 'string', 'max:10000'],
            'captcha_token' => ['nullable', 'string', 'max:4096'],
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

        // Store first: mail / Google Sheets failures must never lose an enquiry.
        $enquiry = Enquiry::create([
            'name' => $data['name'],
            'email' => $data['email'],
            'phone' => $data['phone'] ?? null,
            'subject' => $data['subject'],
            'message' => $data['message'],
            'status' => 'new',
            'source' => 'website',
        ]);

        $this->sendNotificationEmails($enquiry);

        try {
            $googleSheets->syncEnquiry($enquiry);
        } catch (\Throwable $error) {
            // syncEnquiry already records failures; this guards the request
            // against unexpected errors (e.g. DB write of the sync status).
            Log::error('Enquiry Google Sheets sync errored', [
                'enquiry_id' => $enquiry->id,
                'error' => $error->getMessage(),
            ]);
        }

        return response()->json([
            'ok' => true,
            'id' => $enquiry->id,
            'message' => 'Thank you. Your enquiry has been received and our team will reply soon.',
        ], 201);
    }

    private function sendNotificationEmails(Enquiry $enquiry): void
    {
        // config/services.php reads ADMIN_EMAIL from the environment.
        $adminEmail = config('services.admin_email');

        $adminBody = "A new enquiry was submitted on the EventNova website.\n\n"
            ."Enquiry #{$enquiry->id}\n"
            ."Name: {$enquiry->name}\n"
            ."Email: {$enquiry->email}\n"
            .($enquiry->phone ? "Phone: {$enquiry->phone}\n" : '')
            ."Subject: {$enquiry->subject}\n\n"
            ."Message:\n{$enquiry->message}\n\n"
            .'Review this enquiry in the admin panel.';

        $customerBody = "Thank you, {$enquiry->name}.\n\n"
            ."We received your enquiry \"{$enquiry->subject}\" and our team will reply soon.\n\n"
            ."Your message:\n{$enquiry->message}\n\n"
            .'EventNova';

        $jobs = [
            ['recipient' => $adminEmail, 'subject' => 'New EventNova enquiry: '.$enquiry->subject, 'body' => $adminBody],
            ['recipient' => $enquiry->email, 'subject' => 'We received your EventNova enquiry', 'body' => $customerBody],
        ];

        foreach ($jobs as $job) {
            if (blank($job['recipient'])) {
                continue;
            }

            try {
                Mail::raw($job['body'], fn ($message) => $message->to($job['recipient'])->subject($job['subject']));
            } catch (\Throwable $error) {
                Log::error('Enquiry email delivery failed', [
                    'enquiry_id' => $enquiry->id,
                    'error' => $error->getMessage(),
                ]);
            }
        }
    }
}
