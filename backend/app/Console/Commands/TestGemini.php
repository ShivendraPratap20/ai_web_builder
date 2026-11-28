<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Services\AI\GeminiService;

class TestGemini extends Command
{
    protected $signature = 'gemini:test';

    protected $description = 'Test Gemini API integration';

    public function handle(GeminiService $gemini): int
    {
        $result = $gemini->generateContent(
            prompt: 'Explain what a website builder is in 3 sentences.',
            systemInstruction: 'You are a professional web development assistant.'
        );

        $this->info($result['text']);

        $this->line('Token usage:');

        $this->line(
            json_encode($result['usage'], JSON_PRETTY_PRINT)
        );

        return self::SUCCESS;
    }
}