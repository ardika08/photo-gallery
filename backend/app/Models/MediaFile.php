<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class MediaFile extends Model
{
    use HasFactory;

    protected $fillable = ['collection_id', 'drive_file_id', 'filename', 'mime_type', 'size_bytes', 'thumbnail_url', 'captured_at'];

    protected $casts = ['captured_at' => 'datetime'];

    public function collection(): BelongsTo
    {
        return $this->belongsTo(Collection::class);
    }

    public function favorites(): HasMany
    {
        return $this->hasMany(Favorite::class);
    }
}
