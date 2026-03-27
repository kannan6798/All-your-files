<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class HostAdminProfile extends Model
{
    protected $fillable = [
        'host_admin_id', 'name', 'mobile', 'profile_image'
    ];

     public function hostAdmin()
    {
        return $this->belongsTo(HostApplication::class, 'host_admin_id');
    }
}