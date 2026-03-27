<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Category extends Model
{
    protected $fillable = [
        'host_application_id',
        'name',
        'description'
    ];

    public function subCategories()
    {
        return $this->hasMany(SubCategory::class);
    }

    public function users()
{
    return $this->belongsToMany(User::class);
}

public function businessTypes() {
        return $this->belongsToMany(BusinessTypeMapping::class, 'business_type_mapping_category');
    }
}
