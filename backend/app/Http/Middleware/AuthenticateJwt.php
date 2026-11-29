<?php

namespace App\Http\Middleware;

use App\Models\AuthToken;
use App\Models\User;
use App\Services\TokenService;
use Closure;
use Firebase\JWT\ExpiredException;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class AuthenticateJwt
{
    public function __construct(private TokenService $tokens) {}

    public function handle(Request $request, Closure $next): Response
    {
        $token = $request->cookie('auth_token') ?? $request->bearerToken();

        if (! $token) {
            return $this->unauthorized('Authentication token missing');
        }

        try {
            $payload = $this->tokens->decode($token);
        } catch (ExpiredException) {
            return $this->unauthorized('Token expired');
        } catch (\Throwable) {
            return $this->unauthorized('Invalid token');
        }

        if (! AuthToken::where('token', $token)->exists()) {
            return $this->unauthorized('Token revoked');
        }

        $user = User::where('email', $payload->email)->first();

        if (! $user) {
            return $this->unauthorized('User not found');
        }

        $request->setUserResolver(fn () => $user);

        $request->attributes->set('jwt', $payload);

        return $next($request);
    }

    private function unauthorized(string $message): Response
    {
        return response()->json(['status' => false, 'message' => $message], 401);
    }
}