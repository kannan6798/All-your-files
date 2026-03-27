<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Procedure extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'description',
        'order',
        'status',
        'locked',
        'sign_off',
        'host_application_id'
    ];

    protected $casts = [
        'locked' => 'boolean',
        'sign_off' => 'array',
    ];

    // Optional: relationship with sub-procedures
    public function subProcedures()
    {
        return $this->hasMany(SubProcedure::class);
    }
}