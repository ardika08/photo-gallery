<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Auth;
use Laravel\Socialite\Facades\Socialite;

class GoogleController extends Controller
{
    public function redirect(): RedirectResponse
    {
        return Socialite::driver('google')->scopes(['openid', 'profile', 'email'])->redirect();
    }

    public function callback(): RedirectResponse
    {
        $googleUser = Socialite::driver('google')->user();
        $user = User::query()->updateOrCreate(
            ['email' => $googleUser->getEmail()],
            ['name' => $googleUser->getName() ?? $googleUser->getNickname() ?? 'Google user', 'google_id' => $googleUser->getId(), 'avatar_url' => $googleUser->getAvatar(), 'password' => null, 'email_verified_at' => now()]
        );
        Auth::login($user, true);

        return redirect()->intended('/dashboard');
    }
}
