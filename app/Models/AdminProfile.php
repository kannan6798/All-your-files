<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AdminProfile extends Model
{
    protected $fillable = [
        'admin_id', 'name', 'mobile', 'profile_image'
    ];

    public function admin()
    {
        return $this->belongsTo(Admin::class);
    }
}