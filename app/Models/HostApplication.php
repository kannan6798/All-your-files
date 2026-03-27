<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Laravel\Sanctum\HasApiTokens; // needed for token auth
use Illuminate\Notifications\Notifiable;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class HostApplication extends Authenticatable
{
     use HasApiTokens, HasFactory, Notifiable;

    protected $fillable = [
        'name',
        'admin_id',
        'admin_email',
        'plan',
        'application_id',
        'api_key',
    ];
    
    protected $hidden = [
        'api_key',
        'remember_token',
    ];
    public function profile()
    {
        return $this->hasOne(HostAdminProfile::class, 'host_admin_id');
    }

    public function admin()
{
    return $this->belongsTo(Admin::class, 'admin_id');
}


 public function getEmailForPasswordReset()
    {
        return $this->admin_email;
    }
}