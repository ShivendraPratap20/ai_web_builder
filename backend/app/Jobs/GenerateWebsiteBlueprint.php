<?php

namespace App\Jobs;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\DB;
use App\Services\AI\GeminiService;

class GenerateWebsiteBlueprint implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public $tries = 3;
    public $timeout = 300;

    protected string $projectUuid;

    public function __construct(string $projectUuid)
    {
        $this->projectUuid = $projectUuid;
    }

    public function handle(GeminiService $geminiService): void
    {
        $consolidatedData = DB::table('consolidated_data')
            ->where('project_uuid', $this->projectUuid)
            ->first();

        if (!$consolidatedData) {
            throw new \Exception(
                "Consolidated data not found for project: {$this->projectUuid}"
            );
        }

        $finalData = json_decode(
            $consolidatedData->final_data,
            true,
            512,
            JSON_THROW_ON_ERROR
        );

        $resolvedConflicts = json_decode(
            $consolidatedData->conflict_resolved ?? '[]',
            true,
            512,
            JSON_THROW_ON_ERROR
        );

        if (empty($resolvedConflicts)) {
            throw new \Exception(
                'No resolved conflicts found for this project.'
            );
        }

        $inputData = [
            'finalData' => $finalData,
            'resolvedConflicts' => $resolvedConflicts
        ];

        $systemInstruction = <<<'PROMPT'
You are an expert website architect, UI/UX designer,
and website content strategist.

Your responsibility is to generate a complete,
structured website blueprint based on the provided
business information and user-resolved conflicts.

IMPORTANT RULES:

1. User-resolved conflict values (finalValue) have
   the highest priority.

2. If a resolved conflict targets a field in finalData,
   use its finalValue instead of the conflicting value.

3. Do not invent business facts, contact details,
   testimonials, certifications, or achievements.

4. Decide appropriate website pages and sections
   based on the business type and requirements.

5. Generate meaningful website content, headings,
   descriptions, buttons, and section layouts.

6. Use only supported component types.

7. Do not generate HTML, CSS, JavaScript, or React code.

8. Return only valid JSON matching the requested
   website blueprint structure.

9. Do not wrap the JSON in Markdown code fences.
PROMPT;

        $prompt = <<<'PROMPT'
Generate a complete website blueprint using the
following project information.

INPUT DATA:
{{PROJECT_DATA}}

EXPECTED JSON STRUCTURE:

{
    "version": "1.0",
    "website": {
        "name": "string",
        "description": "string",
        "websiteType": "string",
        "industry": "string"
    },
    "designSystem": {
        "theme": "string",
        "visualStyle": "string",
        "colors": {
            "primary": "string",
            "secondary": "string",
            "background": "string",
            "surface": "string",
            "text": "string"
        },
        "typography": {
            "headingFont": "string",
            "bodyFont": "string"
        }
    },
    "navigation": {
        "links": [
            {
                "label": "string",
                "page": "string"
            }
        ]
    },
    "pages": [
        {
            "id": "string",
            "name": "string",
            "path": "string",
            "title": "string",
            "sections": [
                {
                    "id": "string",
                    "type": "string",
                    "layout": "string",
                    "content": {}
                }
            ]
        }
    ],
    "seo": {
        "title": "string",
        "description": "string",
        "keywords": []
    }
}

BLUEPRINT REQUIREMENTS:

- Generate all required website pages.
- Give every page a unique ID.
- Give every section a unique ID.
- Create meaningful and business-specific content.
- Select suitable section types and layouts.
- Maintain consistent design across all pages.
- Use the provided business assets when available.
- Use null for unavailable image URLs instead of
  inventing URLs.
- Navigation targets must reference existing page IDs.
- Do not leave important pages empty.
- Make the website structure suitable for rendering
  through a predefined React component library.

Return the complete website blueprint as JSON.
PROMPT;

        $prompt = str_replace(
            '{{PROJECT_DATA}}',
            json_encode(
                $inputData,
                JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES
            ),
            $prompt
        );

        $result = $geminiService->generateContent(
            $prompt,
            $systemInstruction,
            true
        );

        $blueprint = $geminiService->decodeJson($result['text']);


        DB::transaction(function () use ($blueprint) {
            DB::table('website_blueprint')->updateOrInsert(
                [
                    'project_uuid' => $this->projectUuid
                ],
                [
                    'blueprint' => json_encode(
                        $blueprint,
                        JSON_THROW_ON_ERROR | JSON_UNESCAPED_SLASHES
                    ),
                    'updated_at' => now(),
                    'created_at' => now()
                ]
            );

            DB::table('project')
                ->where('uuid', $this->projectUuid)
                ->update([
                    'project_status' => 'SUCCESS'
                ]);
        });

        logger()->info(
            'Website blueprint saved successfully.',
            [
                'project_uuid' => $this->projectUuid
            ]
        );


        echo "\n";
        echo "============================================\n";
        echo " WEBSITE BLUEPRINT GENERATED SUCCESSFULLY \n";
        echo "============================================\n";

        echo json_encode(
            $blueprint,
            JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES
        );

        echo "\n============================================\n";

        logger()->info(
            'Website blueprint generated successfully.',
            [
                'project_uuid' => $this->projectUuid
            ]
        );
    }
     public function failed(\Throwable $exception): void
    {
        DB::table('project')
            ->where('uuid', $this->projectUuid)
            ->update(['project_status' => 'FAILED']);
    }
}
