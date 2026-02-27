<?php

namespace App\Http\Controllers\Backend;

use App\Enums\ContractType;
use App\Http\Controllers\Controller;
use App\Models\Contract;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\File;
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

    public function store(Request $request): RedirectResponse
    {
        $request->validate([
            'title' => 'required|string|max:255',
            'type' => 'required|string',
        ]);

        $templatePath = resource_path('views/contracts/' . $request->type . '_template.txt');
        $content = '';
        if (File::exists($templatePath)) {
            $content = File::get($templatePath);
        }

        $photographerData = [];
        if (File::exists(base_path('data.json'))) {
            $photographerData = json_decode(File::get(base_path('data.json')), true);
        }

        $data = [
            'PHOTOGRAPHER_NAME' => $photographerData['name'] ?? '',
            'PHOTOGRAPHER_ADDRESS' => $photographerData['address'] ?? '',
            'PHOTOGRAPHER_PHONE' => $photographerData['phone'] ?? '',
            'PHOTOGRAPHER_EMAIL' => $photographerData['email'] ?? '',
        ];

        $contract = Contract::create([
            'title' => $request->title,
            'type' => $request->type,
            'content' => $content,
            'template' => $request->type . '_template.txt',
            'data' => $data,
        ]);

        return redirect()->route('admin.contracts.edit', $contract->id);
    }

    public function edit(Contract $contract): Response|ResponseFactory
    {
        return inertia('Backend/Contracts/Edit', [
            'contract' => $contract,
            'contractTypes' => ContractType::cases(),
        ]);
    }

    public function update(Request $request, Contract $contract): RedirectResponse
    {
        $request->validate([
            'title' => 'required|string|max:255',
            'content' => 'required|string',
            'data' => 'nullable|array',
        ]);

        $contract->update([
            'title' => $request->title,
            'content' => $request->content,
            'data' => $request->data,
        ]);

        return redirect()->back()->with('success', 'Contract updated successfully');
    }
}
