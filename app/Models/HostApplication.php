<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class HostApplication extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'admin_email',
        'plan',
        'application_id',
        'api_key',
    ];
}