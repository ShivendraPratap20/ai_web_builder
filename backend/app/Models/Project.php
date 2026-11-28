<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Enums\ProjectStatus;


class Project extends Model
{
    protected $table = 'project'; 

    protected $guarded = ['id'];

    protected $casts = [
        'same_as_contact'    => 'boolean',
        'pages'              => 'array',
        'assets'             => 'array',
        'brand_logo_meta'    => 'array',
        'reference_websites' => 'array',
        'project_status'     => ProjectStatus::class,
    ];
}