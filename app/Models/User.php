<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Str;


class User extends Authenticatable
{
    use HasFactory, Notifiable;
    protected $table = 'user';
  
    public $timestamps = true;

    protected $fillable = [
         'user_id', 'name', 'email', 'phone', 'firm_name',
        'business_type', 'business_details', 'additional_info', 'password', 'status'
    ];

    protected $hidden = ['password'];

    // Relations
    public function categories() {
        return $this->belongsToMany(Category::class);
    }

      public function subCategories() {
        return $this->belongsToMany(SubCategory::class);
    }

    public function documents() {
        return $this->hasMany(Document::class);
    }

}