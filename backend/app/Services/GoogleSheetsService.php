<?php

namespace App\Services;

use App\Models\Enquiry;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

/**
 * Appends enquiries to a Google Sheet using a service account.
 *
 * Implemented with the Http facade + openssl only (no extra Composer
 * dependency) so it can be exercised with Http::fake in tests.
 *
 * Credentials (private key, access token, signed JWT) are never included
 * in returned errors or log context.
 */
class GoogleSheetsService
{
    private const TOKEN_URL = 'https://oauth2.googleapis.com/token';

    private const SCOPE = 'https://www.googleapis.com/auth/spreadsheets';

    public function isConfigured(): bool
    {
        if (blank(config('services.google_sheets.spreadsheet_id'))) {
            return false;
        }

        if (filled(config('services.google_sheets.service_account_json_base64'))) {
            return true;
        }

        $path = config('services.google_sheets.service_account_json_path');

        return filled($path) && is_readable($path);
    }

    /**
     * @return array{status: string, error?: string}
     */
    public function appendEnquiry(Enquiry $enquiry): array
    {
        if (! $this->isConfigured()) {
            return ['status' => 'not_configured'];
        }

        try {
            $credentials = $this->loadCredentials();
            $accessToken = $this->fetchAccessToken($credentials);

            $spreadsheetId = (string) config('services.google_sheets.spreadsheet_id');
            $sheetName = (string) (config('services.google_sheets.sheet_name') ?: 'Enquiries');
            $range = rawurlencode($sheetName).'!A:H';

            $response = Http::withToken($accessToken)
                ->timeout(10)
                ->acceptJson()
                ->post(
                    "https://sheets.googleapis.com/v4/spreadsheets/{$spreadsheetId}/values/{$range}:append"
                        .'?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS',
                    [
                        'values' => [[
                            $enquiry->id,
                            $enquiry->created_at?->toIso8601String(),
                            $enquiry->name,
                            $enquiry->email,
                            $enquiry->phone,
                            $enquiry->subject,
                            $enquiry->message,
                            $enquiry->status,
                        ]],
                    ],
                );

            if (! $response->successful()) {
                return ['status' => 'failed', 'error' => $this->sanitizeError(
                    'Google Sheets append failed with HTTP '.$response->status().'.'
                )];
            }

            return ['status' => 'synced'];
        } catch (\Throwable $error) {
            return ['status' => 'failed', 'error' => $this->sanitizeError($error->getMessage())];
        }
    }

    /**
     * Append and persist the outcome on the enquiry. Returns the status.
     */
    public function syncEnquiry(Enquiry $enquiry): string
    {
        $result = $this->appendEnquiry($enquiry);
        $status = $result['status'];

        $enquiry->forceFill([
            'google_sheet_status' => $status,
            'google_sheet_error' => $status === 'failed' ? ($result['error'] ?? 'Google Sheets sync failed.') : null,
            'google_synced_at' => $status === 'synced' ? now() : $enquiry->google_synced_at,
        ])->save();

        if ($status === 'failed') {
            Log::error('Enquiry Google Sheets sync failed', [
                'enquiry_id' => $enquiry->id,
                'error' => $enquiry->google_sheet_error,
            ]);
        }

        return $status;
    }

    /**
     * @return array{client_email: string, private_key: string}
     */
    private function loadCredentials(): array
    {
        $json = null;

        $base64 = config('services.google_sheets.service_account_json_base64');
        if (filled($base64)) {
            $decoded = base64_decode((string) $base64, true);
            $json = $decoded === false ? null : $decoded;
        } else {
            $path = config('services.google_sheets.service_account_json_path');
            if (filled($path) && is_readable($path)) {
                $contents = file_get_contents($path);
                $json = $contents === false ? null : $contents;
            }
        }

        $credentials = $json !== null ? json_decode($json, true) : null;

        if (! is_array($credentials)
            || blank($credentials['client_email'] ?? null)
            || blank($credentials['private_key'] ?? null)) {
            throw new \RuntimeException('Google service account credentials are missing or invalid.');
        }

        return [
            'client_email' => (string) $credentials['client_email'],
            'private_key' => (string) $credentials['private_key'],
        ];
    }

    /**
     * @param  array{client_email: string, private_key: string}  $credentials
     */
    private function fetchAccessToken(array $credentials): string
    {
        $jwt = $this->buildSignedJwt($credentials);

        $response = Http::asForm()
            ->timeout(10)
            ->acceptJson()
            ->post(self::TOKEN_URL, [
                'grant_type' => 'urn:ietf:params:oauth:grant-type:jwt-bearer',
                'assertion' => $jwt,
            ]);

        $accessToken = $response->successful() ? $response->json('access_token') : null;

        if (! is_string($accessToken) || $accessToken === '') {
            throw new \RuntimeException(
                'Google OAuth token request failed with HTTP '.$response->status().'.'
            );
        }

        return $accessToken;
    }

    /**
     * @param  array{client_email: string, private_key: string}  $credentials
     */
    private function buildSignedJwt(array $credentials): string
    {
        $now = time();

        $header = $this->base64UrlEncode(json_encode(['alg' => 'RS256', 'typ' => 'JWT'], JSON_THROW_ON_ERROR));
        $claims = $this->base64UrlEncode(json_encode([
            'iss' => $credentials['client_email'],
            'scope' => self::SCOPE,
            'aud' => self::TOKEN_URL,
            'iat' => $now,
            'exp' => $now + 3600,
        ], JSON_THROW_ON_ERROR));

        $signingInput = $header.'.'.$claims;
        $signature = '';

        $signed = openssl_sign($signingInput, $signature, $credentials['private_key'], OPENSSL_ALGO_SHA256);

        if ($signed !== true || $signature === '') {
            throw new \RuntimeException('Could not sign Google service account JWT.');
        }

        return $signingInput.'.'.$this->base64UrlEncode($signature);
    }

    private function base64UrlEncode(string $value): string
    {
        return rtrim(strtr(base64_encode($value), '+/', '-_'), '=');
    }

    /**
     * Keep errors short and free of anything credential-shaped. Our own
     * messages never embed secrets; this is a defensive second layer for
     * transport exception messages.
     */
    private function sanitizeError(string $message): string
    {
        $message = trim(preg_replace('/\s+/', ' ', $message) ?? '');

        // Strip PEM blocks, bearer tokens and long opaque blobs if a
        // transport error ever echoes request material back.
        $message = preg_replace('/-----BEGIN.*?-----END[^-]*-----/s', '[redacted]', $message) ?? $message;
        $message = preg_replace('/Bearer\s+\S+/i', 'Bearer [redacted]', $message) ?? $message;
        $message = preg_replace('/[A-Za-z0-9+\/_-]{80,}={0,2}/', '[redacted]', $message) ?? $message;

        if ($message === '') {
            $message = 'Google Sheets sync failed.';
        }

        return Str::limit($message, 500, '');
    }
}
