<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Order extends Model
{
    protected $fillable = [
        'order_number', 'request_key', 'plan_code', 'template_slug', 'customer_name',
        'customer_email', 'customer_phone', 'customer_phone_country_code',
        'guest_phone', 'guest_phone_country_code',
        'contact_preference', 'occasion',
        'payment_method', 'payment_status', 'status', 'amount',
        'urgent_delivery', 'urgent_fee',
        'receipt_path', 'receipt_original_name', 'receipt_mime_type', 'receipt_size',
        'events', 'invitation_details',
    ];

    protected function casts(): array
    {
        return [
            'events' => 'array',
            'invitation_details' => 'array',
            'amount' => 'integer',
            'urgent_delivery' => 'boolean',
            'urgent_fee' => 'integer',
            'receipt_size' => 'integer',
        ];
    }
}
