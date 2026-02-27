<?php

use App\Http\Controllers\Backend\ContractController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'verified'])->prefix('backend/contracts')->group(function () {
    Route::get('/', [ContractController::class, 'index'])->name('admin.contracts');
});
