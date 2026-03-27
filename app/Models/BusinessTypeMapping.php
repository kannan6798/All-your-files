<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class BusinessTypeMapping extends Model {
    use HasFactory;
    public $timestamps = true;

    protected $fillable = ['host_application_id', 'name', 'description'];

    public function categories() {
        return $this->belongsToMany(Category::class, 'business_type_mapping_category');
    }

     public function subCategories()
    {
        return $this->belongsToMany(SubCategory::class, 'business_type_subcategory');
    }
}