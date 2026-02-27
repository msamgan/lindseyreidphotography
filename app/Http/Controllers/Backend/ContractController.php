<?php

namespace App\Http\Controllers\Backend;

use App\Http\Controllers\Controller;
use App\Models\Contract;
use Illuminate\Http\Request;
use Inertia\Response;
use Inertia\ResponseFactory;

class ContractController extends Controller
{
    public function index(): Response|ResponseFactory
    {
        $contracts = Contract::query()->latest()->get();

        return inertia('Backend/Contracts/Index', [
            'contracts' => $contracts,
        ]);
    }
}
