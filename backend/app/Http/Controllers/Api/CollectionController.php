<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Collection;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class CollectionController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        return response()->json($request->user()->collections()->withCount('mediaFiles')->latest()->paginate(30));
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:120'],
            'client_name' => ['nullable', 'string', 'max:120'],
            'pin' => ['nullable', 'string', 'digits_between:4,12'],
        ]);
        $data['slug'] = Str::slug($data['title']).'-'.Str::lower(Str::random(6));
        $data['user_id'] = $request->user()->id;
        $data['pin_hash'] = isset($data['pin']) ? bcrypt($data['pin']) : null;
        unset($data['pin']);

        return response()->json(Collection::query()->create($data), 201);
    }

    public function show(Request $request, Collection $collection): JsonResponse
    {
        abort_unless($collection->user_id === $request->user()->id, 404);

        return response()->json($collection->load('mediaFiles'));
    }

    public function update(Request $request, Collection $collection): JsonResponse
    {
        abort_unless($collection->user_id === $request->user()->id, 404);
        $data = $request->validate(['title' => ['sometimes', 'string', 'max:120'], 'client_name' => ['nullable', 'string', 'max:120'], 'status' => ['sometimes', 'in:draft,published']]);
        $collection->update($data);

        return response()->json($collection->fresh());
    }

    public function destroy(Request $request, Collection $collection): JsonResponse
    {
        abort_unless($collection->user_id === $request->user()->id, 404);
        $collection->delete();

        return response()->json(status: 204);
    }
}
