<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TeamMember extends Model
{
    protected $fillable = [
        'name',
        'email',
        'role',
        'user_id',
        'host_application_id'
    ];
}