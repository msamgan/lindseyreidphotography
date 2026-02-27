<?php

namespace App\Models;

use App\Enums\ContractStatus;
use App\Enums\ContractType;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Contract extends Model
{
    use HasFactory;

    protected $fillable = [
        'title',
        'content',
        'status',
        'type',
        'template',
        'data',
    ];

    protected $casts = [
        'status' => ContractStatus::class,
        'type' => ContractType::class,
        'data' => 'array',
    ];
}
