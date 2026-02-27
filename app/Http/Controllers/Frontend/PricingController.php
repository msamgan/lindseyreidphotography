<?php

namespace App\Http\Controllers\Frontend;

use App\Enums\PackageType;
use App\Http\Controllers\Controller;
use App\Models\Package;
use Inertia\Inertia;
use Inertia\Response;

class PricingController extends Controller
{
    public function index(): Response
    {
        $primaryPackages = Package::query()->where('type', PackageType::PRIMARY)
            ->with('package_services')->get();


        $secondaryPackages = Package::query()->where('type', PackageType::SECONDARY)
            ->with('package_services')->get();

        return Inertia::render('Frontend/Pricing')
            ->with([
                'primaryPackages' => $primaryPackages,
                'secondaryPackages' => $secondaryPackages,
            ]);
    }
}
