<?php

namespace App\Http\Controllers;

use App\Models\CustomerAccessToken;
use App\Models\User;
use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class CustomerAuthController extends Controller
{
    private const TOKEN_LIFETIME_DAYS = 30;

    private const RESET_TOKEN_LIFETIME_MINUTES = 60;

    /**
     * Valid bcrypt hash checked when no account exists, so login timing does
     * not reveal whether an email is registered. It is not a real credential.
     */
    private const DUMMY_PASSWORD_HASH = '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi';

    public function register(Request $request): JsonResponse
    {
        $this->normalizeEmail($request);

        $data = $request->validate([
            // Unicode letters, spaces, hyphens, and apostrophes only; must
            // start and end with a letter.
            'name' => ['required', 'string', 'max:120', 'regex:/^\p{L}(?:[\p{L} \'\x{2019}-]*\p{L})?$/u'],
            'email' => ['required', 'string', 'email', 'max:254', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8', 'max:255', 'confirmed'],
        ]);

        // The unique rule above is case-sensitive on some databases, so also
        // reject an existing account whose email differs only by case.
        if ($this->findUserByEmail($data['email'])) {
            throw ValidationException::withMessages([
                'email' => ['The email has already been taken.'],
            ]);
        }

        try {
            $user = User::create([
                'name' => trim($data['name']),
                'email' => $data['email'],
                'password' => Hash::make($data['password']),
                'is_admin' => false,
            ]);
        } catch (QueryException) {
            // Lost a race against a concurrent registration with this email.
            throw ValidationException::withMessages([
                'email' => ['The email has already been taken.'],
            ]);
        }

        return $this->tokenResponse($user, 201);
    }

    public function login(Request $request): JsonResponse
    {
        $this->normalizeEmail($request);

        $data = $request->validate([
            'email' => ['required', 'string', 'email', 'max:254'],
            'password' => ['required', 'string', 'max:255'],
        ]);

        $user = $this->findUserByEmail($data['email']);
        $passwordMatches = Hash::check($data['password'], $user?->password ?? self::DUMMY_PASSWORD_HASH);

        // Admin accounts never receive a customer token, and the error is the
        // same generic message as for any other failed sign-in.
        if (! $user || $user->is_admin || ! $passwordMatches) {
            throw ValidationException::withMessages([
                'email' => ['These credentials do not match our records.'],
            ]);
        }

        return $this->tokenResponse($user);
    }

    public function me(Request $request): JsonResponse
    {
        return response()->json(['user' => $this->userPayload($request->user())]);
    }

    public function logout(Request $request): JsonResponse
    {
        $accessToken = $request->attributes->get('customer_access_token');

        if ($accessToken instanceof CustomerAccessToken) {
            $accessToken->delete();
        }

        return response()->json(['message' => 'Logged out.']);
    }

    public function forgotPassword(Request $request): JsonResponse
    {
        $this->normalizeEmail($request);

        $data = $request->validate([
            'email' => ['required', 'string', 'email', 'max:254'],
        ]);

        $user = $this->findUserByEmail($data['email']);

        // Only non-admin customers get a reset token. The response below is
        // identical either way, so this endpoint cannot enumerate accounts.
        if ($user && ! $user->is_admin) {
            $plainToken = Str::random(64);

            DB::table('password_reset_tokens')->updateOrInsert(
                ['email' => $user->email],
                [
                    'token' => hash('sha256', $plainToken),
                    'created_at' => now(),
                ],
            );

            $frontendUrl = rtrim((string) (config('eventnova.frontend_url') ?: 'http://127.0.0.1:3000'), '/');
            $resetUrl = $frontendUrl.'/reset-password?email='.urlencode($user->email).'&token='.urlencode($plainToken);
            $body = "Hello {$user->name},\n\n"
                .'We received a request to reset your EventNova password. '
                .'Use the link below within '.self::RESET_TOKEN_LIFETIME_MINUTES." minutes:\n\n"
                ."{$resetUrl}\n\n"
                .'If you did not request this, you can ignore this email and your password will stay unchanged.';

            try {
                Mail::raw($body, fn ($message) => $message->to($user->email)->subject('Reset your EventNova password'));
            } catch (\Throwable $error) {
                Log::error('Customer password reset email delivery failed', [
                    'user_id' => $user->id,
                    'error' => $error->getMessage(),
                ]);
            }
        }

        return response()->json([
            'message' => 'If an account exists for that email, a password reset link has been sent.',
        ]);
    }

    public function resetPassword(Request $request): JsonResponse
    {
        $this->normalizeEmail($request);

        $data = $request->validate([
            'email' => ['required', 'string', 'email', 'max:254'],
            'token' => ['required', 'string', 'max:255'],
            'password' => ['required', 'string', 'min:8', 'max:255', 'confirmed'],
        ]);

        $user = $this->findUserByEmail($data['email']);
        $resetRow = $user
            ? DB::table('password_reset_tokens')->where('email', $user->email)->first()
            : null;

        $isExpired = $resetRow && (
            ! $resetRow->created_at
            || Carbon::parse($resetRow->created_at)->addMinutes(self::RESET_TOKEN_LIFETIME_MINUTES)->isPast()
        );

        if ($isExpired) {
            DB::table('password_reset_tokens')->where('email', $user->email)->delete();
        }

        $tokenMatches = $resetRow
            && ! $isExpired
            && hash_equals($resetRow->token, hash('sha256', $data['token']));

        if (! $user || $user->is_admin || ! $tokenMatches) {
            throw ValidationException::withMessages([
                'email' => ['This password reset token is invalid or has expired.'],
            ]);
        }

        DB::transaction(function () use ($user, $data): void {
            $user->forceFill([
                'password' => Hash::make($data['password']),
                'remember_token' => Str::random(60),
            ])->save();

            // Single-use reset token, and every existing customer session ends.
            DB::table('password_reset_tokens')->where('email', $user->email)->delete();
            $user->customerAccessTokens()->delete();
        });

        return response()->json(['message' => 'Your password has been reset. Please sign in.']);
    }

    private function tokenResponse(User $user, int $status = 200): JsonResponse
    {
        $plainToken = bin2hex(random_bytes(32));
        $expiresAt = now()->addDays(self::TOKEN_LIFETIME_DAYS);

        $user->customerAccessTokens()->create([
            'name' => 'customer',
            'token_hash' => hash('sha256', $plainToken),
            'expires_at' => $expiresAt,
        ]);

        return response()->json([
            'token' => $plainToken,
            'token_type' => 'Bearer',
            'expires_at' => $expiresAt->toIso8601String(),
            'user' => $this->userPayload($user),
        ], $status);
    }

    /**
     * @return array{id: int, name: string, email: string}
     */
    private function userPayload(User $user): array
    {
        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
        ];
    }

    private function findUserByEmail(string $email): ?User
    {
        // Prefer a customer account if legacy data ever holds the same email
        // in different cases for an admin and a customer.
        return User::whereRaw('lower(email) = ?', [$email])->orderBy('is_admin')->first();
    }

    private function normalizeEmail(Request $request): void
    {
        $email = $request->input('email');

        if (is_string($email)) {
            $request->merge(['email' => Str::lower(trim($email))]);
        }
    }
}
