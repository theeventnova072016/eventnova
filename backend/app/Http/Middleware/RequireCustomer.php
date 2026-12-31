<?php

namespace App\Http\Middleware;

use App\Models\CustomerAccessToken;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class RequireCustomer
{
    public function handle(Request $request, Closure $next): Response
    {
        $plainToken = $request->bearerToken();

        if (! $plainToken) {
            return response()->json(['message' => 'Unauthenticated.'], 401);
        }

        $accessToken = CustomerAccessToken::with('user')
            ->where('token_hash', hash('sha256', $plainToken))
            ->first();

        $user = $accessToken?->user;

        // A single generic response for unknown, expired, and non-customer
        // tokens so callers cannot probe which case they hit.
        if (! $accessToken || $accessToken->isExpired() || ! $user || $user->is_admin) {
            return response()->json(['message' => 'Unauthenticated.'], 401);
        }

        // Record usage at most about once an hour to avoid a write per request.
        if (! $accessToken->last_used_at || $accessToken->last_used_at->lt(now()->subHour())) {
            $accessToken->forceFill(['last_used_at' => now()])->save();
        }

        $request->setUserResolver(fn () => $user);
        $request->attributes->set('customer_access_token', $accessToken);

        return $next($request);
    }
}
