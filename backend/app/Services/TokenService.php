<?php

namespace App\Services;

use App\Models\AuthToken;
use App\Models\User;
use Firebase\JWT\JWT;
use Firebase\JWT\Key;

class TokenService
{
    public function issue(User $user): string
    {
        $now = time();

        $token = JWT::encode([
            'iat'      => $now,
            'exp'      => $now + config('services.jwt.ttl') * 60,
            'jti'      => bin2hex(random_bytes(8)),
            'userName' => $user->userName,
            'email'    => $user->email,
        ], config('services.jwt.secret'), 'HS256');

        if ($user->authID) {
            AuthToken::where('table_uuid', $user->authID)->delete();
        }

        $auth = AuthToken::create([
            'userName' => $user->userName,
            'token'    => $token,
        ]);

        $user->update(['authID' => $auth->table_uuid]);

        return $token;
    }

    public function decode(string $token): object
    {
        return JWT::decode($token, new Key(config('services.jwt.secret'), 'HS256'));
    }

    public function cookie(string $token)
    {
        return cookie(
            name: 'auth_token',
            value: $token,
            minutes: config('services.jwt.ttl'),
            path: '/',
            domain: null,
            secure: app()->environment('production'),
            httpOnly: true,
            sameSite: 'Lax',
        );
    }
}