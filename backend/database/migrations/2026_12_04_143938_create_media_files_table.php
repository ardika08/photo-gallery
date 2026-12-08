<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('media_files', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('collection_id')->constrained()->cascadeOnDelete();
            $table->string('drive_file_id')->unique();
            $table->string('filename');
            $table->string('mime_type', 100);
            $table->unsignedBigInteger('size_bytes');
            $table->string('thumbnail_url')->nullable();
            $table->timestamp('captured_at')->nullable();
            $table->timestamps();
            $table->index('collection_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('media_files');
    }
};
