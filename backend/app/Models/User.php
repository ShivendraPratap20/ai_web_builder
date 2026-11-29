<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;

class User extends Authenticatable
{
    protected $fillable = [
    'userName',
    'email',
    'phoneNumber',
    'password',
    'authID',
];

    protected $hidden = ['password'];

    protected function casts(): array
    {
        return ['password' => 'hashed'];
         return ['assets' => 'array', 'brand_logo_meta' => 'array', ];
    }
}