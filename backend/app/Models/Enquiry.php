<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

class Enquiry extends Model
{
    public const STATUSES = ['new', 'read', 'replied', 'archived'];

    protected $fillable = [
        'name',
        'email',
        'phone',
        'subject',
        'message',
        'status',
        'source',
        'google_sheet_status',
        'google_sheet_error',
        'google_synced_at',
    ];

    protected function casts(): array
    {
        return [
            'google_synced_at' => 'datetime',
        ];
    }

    public function scopeSearch(Builder $query, ?string $search): Builder
    {
        $search = trim((string) $search);

        return $query->when($search !== '', function (Builder $query) use ($search): void {
            $query->where(function (Builder $query) use ($search): void {
                foreach (['name', 'email', 'subject', 'message'] as $column) {
                    $query->orWhereRaw("lower({$column}) like lower(?)", ['%'.$search.'%']);
                }
            });
        });
    }

    public function scopeStatus(Builder $query, ?string $status): Builder
    {
        return $query->when(
            in_array($status, self::STATUSES, true),
            fn (Builder $query) => $query->where('status', $status),
        );
    }
}
