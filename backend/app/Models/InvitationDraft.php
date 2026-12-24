<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class InvitationDraft extends Model
{
    protected $fillable = ['order_id', 'content', 'public_token', 'template_slug', 'template_snapshot', 'published_at'];

    protected function casts(): array
    {
        return ['content' => 'array', 'template_snapshot' => 'array', 'published_at' => 'datetime'];
    }

    public function order()
    {
        return $this->belongsTo(Order::class);
    }
}
