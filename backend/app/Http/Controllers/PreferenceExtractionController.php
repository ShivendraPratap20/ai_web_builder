<?php

namespace App\Http\Controllers;

use App\Enums\ProjectStatus;
use App\Jobs\ExtractProjectInformation;
use App\Models\Project;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class PreferenceExtractionController extends Controller
{
    public function extract(string $projectID): JsonResponse
    {
        $project = Project::where('uuid', $projectID)->first();

        if (!$project) {
            return response()->json([
                'success' => false,
                'message' => 'Project not found.',
            ], 404);
        }

        if ($project->project_status !== ProjectStatus::DRAFTED) {
            return response()->json([
                'success' => false,
                'message' => 'Project is not in DRAFTED status.',
                'projectStatus' => $project->project_status->value,
            ], 409);
        }

        DB::transaction(function () use ($project) {

            $project->update([
                'project_status' => ProjectStatus::EXTRACTING_INFO,
            ]);

            ExtractProjectInformation::dispatch($project->uuid)
                ->onQueue('project-extraction')
                ->afterCommit();

        });

        return response()->json([
            'success' => true,
            'projectId' => $project->uuid,
            'projectStatus' => ProjectStatus::EXTRACTING_INFO->value,
            'message' => 'Project added to information extraction queue.',
        ], 202);
    }
}
