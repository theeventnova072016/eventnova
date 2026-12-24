<?php

namespace App\Http\Controllers;

use Illuminate\Support\Facades\DB;
use App\Models\Plan;

class PublicSettingsController extends Controller
{
    public function show()
    {
        $rows = DB::table('site_settings')->whereIn('key', ['payment_methods', 'website'])->pluck('value', 'key');
        return response()->json([
            'paymentMethods' => json_decode($rows['payment_methods'] ?? '{}', true) ?: [],
            'website' => json_decode($rows['website'] ?? '{}', true) ?: [],
            'plans' => Plan::where('active', true)->get(['code', 'name', 'price']),
        ])->header('Access-Control-Allow-Origin', '*');
    }
}
