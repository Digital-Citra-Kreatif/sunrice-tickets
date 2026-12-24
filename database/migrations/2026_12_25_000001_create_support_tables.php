<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * No foreign keys to people or workspaces. One that restricts would stop an
 * owner from deleting a workspace. One that clears the id would be worse: a
 * ticket without a workspace is about the opener's own account, so somebody
 * who was removed from the workspace would see it again.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('support_tickets', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('workspace_id')->nullable(); // Null: about the account of the opener.
            $table->unsignedBigInteger('owner_id')->nullable(); // Of the workspace, when the ticket was opened.
            $table->unsignedBigInteger('opener_id')->index();
            $table->string('locale', 12); // What the customer last wrote in.
            $table->string('subject', 150)->nullable(); // Null once it is removed.
            $table->string('category', 100)->nullable();
            $table->string('state', 10);
            $table->timestamp('turned_at')->nullable(); // Since when it has this state. With "answered": the last answer.
            $table->timestamp('warned_at')->nullable();
            $table->tinyInteger('priority')->default(0);
            $table->unsignedBigInteger('assignee_id')->nullable();
            $table->timestamps();

            $table->index(['state', 'turned_at']);
            $table->index(['assignee_id', 'state', 'turned_at']);
            $table->index(['workspace_id', 'owner_id']);
        });

        Schema::create('support_messages', function (Blueprint $table) {
            $table->id();
            $table->foreignId('ticket_id')->constrained('support_tickets')->restrictOnDelete();
            $table->unsignedBigInteger('author_id');
            $table->string('kind', 10);
            $table->text('body')->nullable(); // Null once it is removed.
            $table->timestamp('created_at')->nullable();

            $table->index(['ticket_id', 'id']);
            $table->index(['author_id', 'kind']); // To remove what somebody wrote.
        });

        Schema::create('support_files', function (Blueprint $table) {
            $table->id();
            $table->foreignId('message_id')->constrained('support_messages')->restrictOnDelete();
            $table->string('path');
            $table->string('kind', 10);
            $table->unsignedInteger('bytes');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('support_files');
        Schema::dropIfExists('support_messages');
        Schema::dropIfExists('support_tickets');
    }
};
