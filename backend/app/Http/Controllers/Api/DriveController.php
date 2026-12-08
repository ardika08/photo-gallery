<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\DriveConnection;
use Google\Client as GoogleClient;
use Google\Service\Drive;
use Google\Service\Drive\DriveFile;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Laravel\Socialite\Facades\Socialite;

class DriveController extends Controller
{
    public function redirect(Request $request): RedirectResponse
    {
        $request->session()->put('drive_oauth_state', bin2hex(random_bytes(32)));

        return Socialite::driver('google')->scopes([
            Drive::DRIVE_FILE,
            'openid',
            'profile',
            'email',
        ])->with(['access_type' => 'offline', 'prompt' => 'consent'])->redirect();
    }

    public function callback(Request $request): RedirectResponse
    {
        $googleUser = Socialite::driver('google')->user();
        $token = $googleUser->token;
        $refreshToken = $googleUser->refreshToken;

        abort_unless($refreshToken, 422, 'Google Drive authorization did not return a refresh token. Revoke the app in Google Account permissions, then reconnect.');

        $client = new GoogleClient;
        $client->setAccessToken(['access_token' => $token]);
        $drive = new Drive($client);
        $folder = $drive->files->create(new DriveFile([
            'name' => config('app.name').' Gallery',
            'mimeType' => 'application/vnd.google-apps.folder',
        ]), ['fields' => 'id']);

        DriveConnection::query()->updateOrCreate(
            ['user_id' => $request->user()->id],
            [
                'email' => $googleUser->getEmail(),
                'access_token' => $token,
                'refresh_token' => $refreshToken,
                'token_expires_at' => now()->addSeconds($googleUser->expiresIn ?? 3600),
                'root_folder_id' => $folder->id,
            ]
        );

        return redirect('/dashboard?drive=connected');
    }

    public function status(Request $request): JsonResponse
    {
        $connection = $request->user()->driveConnection;

        return response()->json([
            'connected' => $connection !== null,
            'email' => $connection?->email,
            'root_folder_id' => $connection?->root_folder_id,
        ]);
    }
}
