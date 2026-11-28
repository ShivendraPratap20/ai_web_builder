<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ProjectExtractedData extends Model
{
    protected $table = 'project_extracted_data_table';

    protected $fillable = [
        'project_uuid',
        'extracted_data',
        'token_usage',
    ];

    protected $casts = [
        'extracted_data' => 'array',
        'token_usage' => 'array',
    ];

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class, 'project_uuid', 'uuid');
    }
}