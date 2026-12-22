<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Support\AppSettings;
use Illuminate\Http\JsonResponse;

/**
 * Public company details and legal text for the apps (contact links, Terms and Privacy screens).
 * Admins edit these on the Settings page.
 */
class AppInfoController extends Controller
{
    public function __invoke(): JsonResponse
    {
        $settings = AppSettings::all();

        return response()->json([
            'company_name' => $settings['company_name'],
            'contact_email' => $settings['contact_email'],
            'contact_phone' => $settings['contact_phone'],
            'terms' => $settings['terms_text'],
            'privacy' => $settings['privacy_text'],
        ]);
    }
}
