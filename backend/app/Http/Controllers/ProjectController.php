<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Exception;
use Illuminate\Support\Facades\Validator;
use App\Jobs\GenerateWebsiteBlueprint;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Log;


class ProjectController extends Controller
{
    public function getMyProjects(Request $request): JsonResponse
    {
        try {
            $user = $request->user(); 

            $projects = DB::table('project')
                ->select(
                    'id',
                    'uuid',
                    'business_name',
                    'owner_name',
                    'website_type',
                    'project_status'
                )
                ->where('userName', $user->userName)
                ->where('userEmail', $user->email)
                ->latest()
                ->get();

            return response()->json([
                'status' => true,
                'data'   => $projects,
            ], 200);

        } catch (\Throwable $e) {
            Log::error('getMyProjects failed: ' . $e->getMessage());

            return response()->json([
                'status'  => false,
                'data'    => [],
                'message' => 'Unable to retrieve projects.',
            ], 500);
        }
    }

    public function getProjectConflict($uuid)
    {
        try {
    
            $project = DB::table('project')
                ->select('uuid', 'project_status')
                ->where('uuid', $uuid)
                ->first();
    
            if (!$project) {
                return response()->json([
                    'status' => false,
                    'message' => 'Project not found.'
                ], 404);
            }
    
            if (strtoupper($project->project_status) !== 'CLARIFYING') {
                return response()->json([
                    'status' => true
                ], 200);
            }
    
            $consolidatedData = DB::table('consolidated_data')
                ->where('project_uuid', $uuid)
                ->first();
    
            if (!$consolidatedData) {
                return response()->json([
                    'status' => false,
                    'data' => [
                        'finalData' => new \stdClass(),
                        'conflicts' => []
                    ],
                    'message' => 'Consolidated data not found.'
                ], 404);
            }
    
            $finalData = json_decode($consolidatedData->final_data);
    
            $conflicts = json_decode($consolidatedData->conflicts);
    
            return response()->json([
                'status' => true,
                'data' => [
                    'finalData' => $finalData ?? new \stdClass(),
                    'conflicts' => $conflicts ?? []
                ]
            ], 200);
    
        } catch (\Exception $e) {
    
            return response()->json([
                'status' => false,
                'message' => 'Unable to retrieve project conflicts.'
            ], 500);
        }
    }

    public function resolveConflicts(Request $request, $uuid)
    {
        try {
            $validator = Validator::make($request->all(), [
                'resolvedConflicts' => ['required', 'array', 'min:1'],

                'resolvedConflicts.*.field' => ['required', 'string'],
                'resolvedConflicts.*.userProvidedValue' => ['present'],
                'resolvedConflicts.*.extractedValue' => ['present'],
                'resolvedConflicts.*.source' => ['present', 'nullable', 'string'],
                'resolvedConflicts.*.question' => ['required', 'string'],
                'resolvedConflicts.*.finalValue' => ['present'],
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'status' => false,
                    'message' => 'Invalid request data.',
                    'errors' => $validator->errors()
                ], 422);
            }

            $resolvedConflicts = $validator->validated()['resolvedConflicts'];

            $project = DB::table('project')
                ->where('uuid', $uuid)
                ->first();

            if (!$project) {
                return response()->json([
                    'status' => false,
                    'message' => 'Project not found.'
                ], 404);
            }

            if (strtoupper($project->project_status) !== 'CLARIFYING') {
                return response()->json([
                    'status' => false,
                    'message' => 'Project is not in CLARIFYING status.'
                ], 409);
            }

            $consolidatedData = DB::table('consolidated_data')
                ->where('project_uuid', $uuid)
                ->first();

            if (!$consolidatedData) {
                return response()->json([
                    'status' => false,
                    'message' => 'Consolidated data not found.'
                ], 404);
            }

            DB::transaction(function () use ($uuid, $resolvedConflicts) {
                DB::table('consolidated_data')
                    ->where('project_uuid', $uuid)
                    ->update([
                        'conflict_resolved' => json_encode($resolvedConflicts),
                        'updated_at' => now()
                    ]);

                DB::table('project')
                    ->where('uuid', $uuid)
                    ->update([
                        'project_status' => 'GENERATING'
                    ]);
    
                GenerateWebsiteBlueprint::dispatch($uuid)->afterCommit();
            });

            return response()->json([
                'status' => true,
                'message' => 'Conflicts resolved successfully.'
            ], 200);

        } catch (\Exception $e) {

            return response()->json([
                'status' => false,
                'message' => 'Unable to resolve conflicts.'
            ], 500);
        }
    }
    
    
    public function getBluePrint(string $id)
    {
        try {

            $blueprint = DB::table('website_blueprint')
                ->where('project_uuid', $id)
                ->first();

            if (!$blueprint) {
                return response()->json([
                    'status' => false,
                    'message' => 'Website blueprint not found.',
                    'data' => null
                ], 404);
            }

            return response()->json([
                'status' => true,
                'data' => json_decode(
                    $blueprint->blueprint,
                    true
                )
            ], 200);

        } catch (\Throwable $e) {

            logger()->error(
                'Failed to fetch website blueprint.',
                [
                    'project_uuid' => $id,
                    'error' => $e->getMessage()
                ]
            );

            return response()->json([
                'status' => false,
                'message' => 'Something went wrong while fetching the blueprint.',
                'data' => null
            ], 500);
        }
    }

}   