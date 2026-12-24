<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Order extends Model
{
    protected $fillable = [
        'order_number', 'request_key', 'plan_code', 'template_slug', 'customer_name',
        'customer_email', 'customer_phone', 'contact_preference', 'occasion',
        'payment_method', 'payment_status', 'status', 'amount', 'events', 'invitation_details',
    ];

    protected function casts(): array
    {
        return ['events' => 'array', 'invitation_details' => 'array', 'amount' => 'integer'];
    }
}
