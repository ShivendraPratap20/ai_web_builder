<?php

namespace App\Http\Controllers;

use App\Http\Requests\LoginRequest;
use App\Http\Requests\SignupRequest;
use App\Models\User;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Hash;
use App\Services\TokenService;

class AuthController extends Controller
{
    public function __construct(private TokenService $tokens) {}

    public function registerUser(SignupRequest $request): JsonResponse
    {
        $data = $request->validated();

        $exists = User::where('email', $data['email'])
            ->orWhere('phoneNumber', $data['phoneNumber'])
            ->exists();

        if ($exists) {
            return $this->duplicateResponse();
        }

        try {
            $user = User::create([
                'userName'    => $data['userName'],
                'email'       => $data['email'],
                'phoneNumber' => $data['phoneNumber'],
                'password'    => $data['password'],
            ]);

            $token = $this->tokens->issue($user);

        } catch (UniqueConstraintViolationException) {
            return $this->duplicateResponse();
        }

        return response()->json([
            'status'  => true,
            'message' => 'Account created',
            'data'    => $this->userPayload($user->refresh()),
        ], 201)->cookie($this->tokens->cookie($token));
    }

    public function userLogin(LoginRequest $request): JsonResponse
    {
        $data = $request->validated();

        $user = User::where('email', $data['email'])->first();

        if (! $user || ! Hash::check($data['password'], $user->password)) {
            return response()->json([
                'status'  => false,
                'message' => 'Invalid email or password',
            ], 400);
        }

        $token = $this->tokens->issue($user);

        return response()->json([
            'status'  => true,
            'message' => 'Login successful',
            'data'    => $this->userPayload($user->refresh()),
        ], 200)->cookie($this->tokens->cookie($token));
    }

    private function duplicateResponse(): JsonResponse
    {
        return response()->json([
            'status'  => false,
            'message' => 'User with the same email or phone number already exists',
        ], 409);
    }

    private function userPayload(User $user): array
    {
        return [
            'id'          => $user->id,
            'userName'    => $user->userName,
            'email'       => $user->email,
            'phoneNumber' => $user->phoneNumber,
            'authID'      => $user->authID,
            'createdAt'   => $user->created_at,
            'updatedAt'   => $user->updated_at,
        ];
    }
}