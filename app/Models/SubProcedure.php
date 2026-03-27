<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SubProcedure extends Model
{
    use HasFactory;

    protected $fillable = [
        'procedure_id',
        'description',
        'done_by',
        'checked_by',
        'files',
        'host_application_id'
    ];

    protected $casts = [
        'done_by' => 'array',
        'checked_by' => 'array',
        'files' => 'array',
    ];

    public function procedure()
    {
        return $this->belongsTo(Procedure::class);
    }
}