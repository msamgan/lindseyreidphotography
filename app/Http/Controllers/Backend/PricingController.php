<?php

namespace App\Http\Controllers\Backend;

use App\Http\Controllers\Controller;
use App\Models\Package;
use App\Models\PackageService;
use Exception;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Response;
use Inertia\ResponseFactory;

class PricingController extends Controller
{
    public function index(): Response|ResponseFactory
    {
        return inertia('Backend/Pricing');
    }

    public function packages(): JsonResponse
    {
        $packages = Package::query()->with('package_services')->get();

        return response()->json($packages);
    }

    public function updatePricing(Request $request): JsonResponse
    {
        $packageId = $request->get('id');
        $price = $request->get('data');

        try {
            Package::query()->where('id', $packageId)->update(['price' => $price]);

            return response()->json(['message' => 'Package price updated successfully'], 200);
        } catch (Exception $e) {
            return response()->json(['message' => 'An error occurred while updating package price'], 500);
        }
    }

    public function updateName(Request $request): JsonResponse
    {
        $packageId = $request->get('id');
        $name = $request->get('data');

        try {
            Package::query()->where('id', $packageId)->update(['name' => $name]);

            return response()->json(['message' => 'Package name updated successfully'], 200);
        } catch (Exception $e) {
            return response()->json(['message' => 'An error occurred while updating package name'], 500);
        }
    }

    public function packageCount(): int
    {
        return Package::query()->count();
    }

    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'price' => 'required|numeric|min:0',
            'type' => 'required|string|in:primary,secondary',
        ]);

        try {
            $package = Package::query()->create([
                'name' => $request->get('name'),
                'price' => $request->get('price'),
                'type' => $request->get('type'),
            ]);

            return response()->json([
                'message' => 'Package created successfully',
                'package' => $package->load('package_services')
            ], 201);
        } catch (Exception $e) {
            return response()->json(['message' => 'An error occurred while creating package'], 500);
        }
    }

    public function addService(Request $request): JsonResponse
    {
        $packageId = $request->get('package_id');
        $details = $request->get('details');

        try {
            $service = PackageService::create([
                'package_id' => $packageId,
                'details' => $details,
            ]);

            return response()->json([
                'message' => 'Service added successfully',
                'service' => $service
            ], 201);
        } catch (Exception $e) {
            return response()->json(['message' => 'An error occurred while adding service'], 500);
        }
    }

    public function updateService(Request $request): JsonResponse
    {
        $serviceId = $request->get('id');
        $details = $request->get('data');

        try {
            PackageService::query()->where('id', $serviceId)->update(['details' => $details]);

            return response()->json(['message' => 'Service updated successfully'], 200);
        } catch (Exception $e) {
            return response()->json(['message' => 'An error occurred while updating service'], 500);
        }
    }

    public function deleteService(Request $request): JsonResponse
    {
        $serviceId = $request->get('id');

        try {
            PackageService::query()->where('id', $serviceId)->delete();

            return response()->json(['message' => 'Service deleted successfully'], 200);
        } catch (Exception $e) {
            return response()->json(['message' => 'An error occurred while deleting service'], 500);
        }
    }

    public function delete(Request $request): JsonResponse
    {
        $packageId = $request->get('id');

        try {
            $package = Package::query()->findOrFail($packageId);
            $package->package_services()->delete();
            $package->delete();

            return response()->json(['message' => 'Package deleted successfully'], 200);
        } catch (Exception $e) {
            return response()->json(['message' => 'An error occurred while deleting package'], 500);
        }
    }
}
