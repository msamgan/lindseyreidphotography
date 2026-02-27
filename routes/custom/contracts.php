<?php

use App\Http\Controllers\Backend\ContractController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'verified'])->prefix('backend/contracts')->group(function () {
    Route::get('/', [ContractController::class, 'index'])->name('admin.contracts');
    Route::post('/', [ContractController::class, 'store'])->name('admin.contracts.store');
    Route::get('/{contract}/edit', [ContractController::class, 'edit'])->name('admin.contracts.edit');
    Route::post('/{contract}', [ContractController::class, 'update'])->name('admin.contracts.update');
});
