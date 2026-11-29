<?php

namespace App\Services\AI;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\PendingRequest;
use Illuminate\Http\Client\RequestException;
use Illuminate\Support\Facades\Http;
use RuntimeException;

class GeminiService
{
    /**
     * Wait times (ms) between attempts: 3 attempts total.
     */
    private const RETRY_DELAYS = [3000, 8000];

    /**
     * HTTP statuses that are temporary and worth retrying.
     */
    private const RETRYABLE_STATUSES = [429, 500, 502, 503, 504];

    /**
     * Decode Gemini's JSON output. Gemini sometimes puts raw newlines/tabs
     * inside string values (e.g. text extracted from documents), which makes
     * strict json_decode fail with "Control character error".
     */
    public function decodeJson(string $text): array
{
    $text = trim($text);

    // Strip ```json fences
    $text = preg_replace('/^```(?:json)?\s*|\s*```$/i', '', $text);

    // Fall back to the outermost {...} if there's surrounding prose
    if (!str_starts_with($text, '{') && !str_starts_with($text, '[')) {
        $start = strpos($text, '{');
        $end = strrpos($text, '}');
        if ($start !== false && $end !== false && $end > $start) {
            $text = substr($text, $start, $end - $start + 1);
        }
    }

    try {
        return json_decode($text, true, 512, JSON_THROW_ON_ERROR);
    } catch (\JsonException $e) {
        if ($e->getCode() !== JSON_ERROR_CTRL_CHAR) {
            logger()->error('Gemini JSON decode failed', [
                'error' => $e->getMessage(),
                'length' => strlen($text),
                'head' => substr($text, 0, 300),
                'tail' => substr($text, -300),
            ]);
            throw $e;
        }
    }

    return json_decode(
        $this->escapeControlCharsInStrings($text),
        true,
        512,
        JSON_THROW_ON_ERROR
    );
}

    private function escapeControlCharsInStrings(string $json): string
    {
        $out = '';
        $inString = false;
        $escaped = false;
        $length = strlen($json);

        for ($i = 0; $i < $length; $i++) {
            $char = $json[$i];

            if (!$inString) {
                if ($char === '"') {
                    $inString = true;
                }
                $out .= $char;
                continue;
            }

            if ($escaped) {
                $escaped = false;
                $out .= $char;
                continue;
            }

            if ($char === '\\') {
                $escaped = true;
                $out .= $char;
                continue;
            }

            if ($char === '"') {
                $inString = false;
                $out .= $char;
                continue;
            }

            // Raw control character inside a string value: escape it.
            if (ord($char) < 0x20) {
                $out .= sprintf('\\u%04x', ord($char));
                continue;
            }

            $out .= $char;
        }

        return $out;
    }

    /**
     * Http client that retries temporary Gemini errors (e.g. 503 high demand).
     */
    private function http(int $timeout = 120): PendingRequest
    {
        return Http::timeout($timeout)->retry(
            self::RETRY_DELAYS,
            when: function ($exception) {
                if ($exception instanceof ConnectionException) {
                    return true;
                }

                return $exception instanceof RequestException
                    && in_array(
                        $exception->response->status(),
                        self::RETRYABLE_STATUSES,
                        true
                    );
            },
            throw: true
        );
    }

    public function generateContent(
        string $prompt,
        ?string $systemInstruction = null,
        bool $jsonResponse = false
    ): array {

        $apiKey = config('services.gemini.api_key');
        $model = config('services.gemini.model');
        $baseUrl = config('services.gemini.base_url');

        if (!$apiKey) {
            throw new RuntimeException(
                'Gemini API key is not configured.'
            );
        }

        $requestBody = [
            'contents' => [
                [
                    'role' => 'user',
                    'parts' => [
                        ['text' => $prompt]
                    ]
                ]
            ],
            'generationConfig' => [
                'temperature' => 0.3,
                'maxOutputTokens' => 8192,
            ],
        ];

        if ($systemInstruction) {
            $requestBody['systemInstruction'] = [
                'parts' => [
                    ['text' => $systemInstruction]
                ]
            ];
        }

        if ($jsonResponse) {
            $requestBody['generationConfig']['responseMimeType']
                = 'application/json';
        }

        $response = $this->http(120)
            ->withHeaders([
                'x-goog-api-key' => $apiKey,
            ])
            ->post(
                "{$baseUrl}/models/{$model}:generateContent",
                $requestBody
            );

        $data = $response->json();

        $text = data_get(
            $data,
            'candidates.0.content.parts.0.text'
        );

        if (!is_string($text) || trim($text) === '') {
            throw new RuntimeException(
                'Gemini returned an empty response.'
            );
        }

        return [
            'text' => $text,
            'usage' => $data['usageMetadata'] ?? [],
            'raw' => $data,
        ];
    }

    public function uploadFile(
        string $fileUrl,
        string $fileName,
        string $mimeType
    ): array {

        // Download original file from Cloudinary
        $download = Http::timeout(60)
            ->retry(self::RETRY_DELAYS)
            ->get($fileUrl)
            ->throw();

        $fileContents = $download->body();
        $fileSize = strlen($fileContents);

        $apiKey = config('services.gemini.api_key');

        // Start resumable upload
        $startResponse = $this->http(60)->withHeaders([
            'X-Goog-Upload-Protocol' => 'resumable',
            'X-Goog-Upload-Command' => 'start',
            'X-Goog-Upload-Header-Content-Length' => $fileSize,
            'X-Goog-Upload-Header-Content-Type' => $mimeType,
            'Content-Type' => 'application/json',
        ])->post(
            "https://generativelanguage.googleapis.com/upload/v1beta/files?key={$apiKey}",
            [
                'file' => [
                    'display_name' => $fileName,
                ],
            ]
        );

        $uploadUrl = $startResponse->header('X-Goog-Upload-URL');

        if (!$uploadUrl) {
            throw new RuntimeException('Gemini upload URL was not returned.');
        }

        // Upload and finalize
        $uploadResponse = $this->http(120)->withHeaders([
            'X-Goog-Upload-Offset' => '0',
            'X-Goog-Upload-Command' => 'upload, finalize',
        ])->withBody(
            $fileContents,
            $mimeType
        )->post($uploadUrl);

        $file = $uploadResponse->json('file');

        if (empty($file['uri'])) {
            throw new RuntimeException('Gemini file URI was not returned.');
        }

        return $file;
    }

    public function generateContentFromParts(
        array $parts,
        string $systemInstruction,
        array $responseSchema
    ): array {

        $model = config('services.gemini.model');
        $apiKey = config('services.gemini.api_key');
        $baseUrl = config('services.gemini.base_url');

        // Explicit timeout: Laravel's default is only 30s, too short for
        // multi-file extraction.
        $response = $this->http(120)->withHeaders([
            'x-goog-api-key' => $apiKey,
            'Content-Type' => 'application/json',
        ])->post(
            "{$baseUrl}/models/{$model}:generateContent",
            [
                'systemInstruction' => [
                    'parts' => [
                        ['text' => $systemInstruction],
                    ],
                ],

                'contents' => [
                    [
                        'role' => 'user',
                        'parts' => $parts,
                    ],
                ],

                'generationConfig' => [
                    'temperature' => 0.2,
                    'maxOutputTokens' => 8192,
                    'responseMimeType' => 'application/json',
                    'responseSchema' => $responseSchema,
                ],
            ]
        )->json();

        // A cut-off response is invalid JSON, so fail with a clear message.
        $finishReason = data_get($response, 'candidates.0.finishReason');

        if ($finishReason === 'MAX_TOKENS') {
            throw new RuntimeException(
                'Gemini response was cut off (MAX_TOKENS). Increase maxOutputTokens.'
            );
        }

        $text = collect(data_get(
            $response,
            'candidates.0.content.parts',
            []
        ))
            ->pluck('text')
            ->filter()
            ->implode("\n");

        if (!$text) {
            throw new RuntimeException(
                'Gemini returned an empty extraction response.'
            );
        }

        return [
            'text' => $text,
            'usage' => data_get($response, 'usageMetadata', []),
            'raw' => $response,
        ];
    }
}