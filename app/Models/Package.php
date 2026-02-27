<?php

namespace App\Models;

use App\Enums\PackageType;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Package extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'price',
        'type',
    ];

    protected $casts = [
        'type' => PackageType::class,
    ];

    public function package_services(): HasMany
    {
        return $this->hasMany(PackageService::class);
    }
}
