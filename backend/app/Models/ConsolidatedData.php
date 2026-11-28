<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ConsolidatedData extends Model
{
    protected $table = 'consolidated_data';

    protected $fillable = [
        'project_uuid',
        'final_data',
        'conflicts',
        'token_usage',
    ];

    protected $casts = [
        'final_data' => 'array',
        'conflicts' => 'array',
        'token_usage' => 'array',
    ];

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class, 'project_uuid', 'uuid');
    }
}