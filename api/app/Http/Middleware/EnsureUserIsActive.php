<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Cuts off a disabled account at once, even on devices that still hold a valid token.
 */
class EnsureUserIsActive
{
    public function handle(Request $request, Closure $next): Response
    {
        if ($request->user() && ! $request->user()->is_active) {
            $request->user()->tokens()->delete();

            return response()->json(['message' => 'This account has been disabled. Please contact AAML.'], Response::HTTP_FORBIDDEN);
        }

        return $next($request);
    }
}
