<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Invitation extends Model
{
    protected $fillable = ['slug', 'name', 'category', 'image_path', 'active'];
    protected function casts(): array { return ['active' => 'boolean']; }
}
