<?php

namespace App\Http\Controllers;

use App\Models\InvitationDraft;

class PublicInvitationController extends Controller
{
    public function show(string $token)
    {
        abort_unless(preg_match('/^[a-f0-9]{64}$/', $token) === 1, 404);
        $draft = InvitationDraft::where('public_token', $token)->whereNotNull('published_at')->firstOrFail();
        $order = $draft->order()->firstOrFail();
        return response()->json([
            'orderNumber' => $order->order_number,
            'occasion' => $order->occasion,
            'customerName' => $order->customer_name,
            'template' => $draft->template_snapshot,
            'details' => $draft->content['details'] ?? [],
            'events' => $draft->content['events'] ?? [],
        ])->header('Cache-Control', 'no-store');
    }
}
