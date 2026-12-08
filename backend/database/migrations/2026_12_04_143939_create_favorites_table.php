<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('favorites', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('media_file_id')->constrained()->cascadeOnDelete();
            $table->string('visitor_key', 64);
            $table->timestamps();
            $table->unique(['media_file_id', 'visitor_key']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('favorites');
    }
};
