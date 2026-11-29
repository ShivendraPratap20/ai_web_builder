<?php

namespace App\Http\Controllers;

use App\Enums\ProjectStatus;
use App\Http\Requests\StoreWebsitePreferenceRequest;
use App\Models\Project;
use Cloudinary\Cloudinary;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Str;
use Throwable;

class WebsitePreferenceController extends Controller
{
    public function __construct(private Cloudinary $cloudinary)
    {
    }
    public function store(StoreWebsitePreferenceRequest $request): JsonResponse
    {
        $d = $request->validated();
        $uuid = (string) Str::uuid();
        $uploadedToCloud = [];  

        $user = $request->user();

        $base = [
            'uuid'                => $uuid,

            'userName'            => $user->userName,
            'userEmail'           => $user->email,

            'business_name'       => data_get($d, 'businessDetails.businessName'),
            'owner_name'          => data_get($d, 'businessDetails.ownerName'),
            'target_audience'     => data_get($d, 'businessDetails.targetAudience'),
            'email'               => data_get($d, 'businessDetails.email'),
            'contact_number'      => data_get($d, 'businessDetails.contactNumber'),
            'whatsapp_number'     => data_get($d, 'businessDetails.whatsappNumber'),
            'same_as_contact'     => (bool) data_get($d, 'businessDetails.sameAsContact', false),
            'address_street'      => data_get($d, 'businessDetails.address.street'),
            'address_city'        => data_get($d, 'businessDetails.address.city'),
            'address_state'       => data_get($d, 'businessDetails.address.state'),
            'address_country'     => data_get($d, 'businessDetails.address.country'),
            'address_postal_code' => data_get($d, 'businessDetails.address.postalCode'),
            'instagram_url'       => data_get($d, 'businessDetails.socialLinks.instagram'),
            'facebook_url'        => data_get($d, 'businessDetails.socialLinks.facebook'),
            'youtube_url'         => data_get($d, 'businessDetails.socialLinks.youtube'),

            'website_type'        => data_get($d, 'projectDetails.websiteType'),
            'custom_website_type' => data_get($d, 'projectDetails.customWebsiteType'),
            'website_description' => data_get($d, 'projectDetails.websiteDescription'),
            'reference_website'   => data_get($d, 'projectDetails.referenceWebsite'),

            'pages'               => data_get($d, 'websiteRequirements.pages', []),
            'files_info'          => data_get($d, 'assetsRequirements.filesInfo'),

            'visual_style'        => data_get($d, 'websiteStylePreferences.design.visualStyle'),
            'design_system'       => data_get($d, 'websiteStylePreferences.design.designSystem'),
            'primary_color'       => data_get($d, 'websiteStylePreferences.design.primaryColor'),
            'secondary_color'     => data_get($d, 'websiteStylePreferences.design.secondaryColor'),
            'font_preference'     => data_get($d, 'websiteStylePreferences.design.fontPreference'),
            'reference_websites'  => data_get($d, 'websiteStylePreferences.design.referenceWebsites', []),
        ];

        try {
            $logoUrl  = null;
            $logoMeta = null;
            if ($logo = $request->file('brandLogo')) {
                $res = $this->uploadToCloudinary($logo, "projects/{$uuid}", $uploadedToCloud);
                $logoUrl  = $res['url'];
                $logoMeta = $res;
            }

            $assets = [];
            $uploaded = $request->file('assets', []);
            foreach (data_get($d, 'assetsRequirements.assets', []) as $item) {
                $file = $uploaded[$item['id']] ?? null;
                if ($file) {
                    $item['file'] = $this->uploadToCloudinary(
                        $file,
                        "projects/{$uuid}/assets",
                        $uploadedToCloud
                    );
                    $item['url'] = $item['file']['url'];
                }
                $assets[] = $item;
            }

            $project = Project::create($base + [
                'brand_logo_url'  => $logoUrl,
                'brand_logo_meta' => $logoMeta,
                'assets'          => $assets,
                'project_status'  => ProjectStatus::DRAFTED,
            ]);
        } catch (Throwable $e) {
            $this->rollbackCloudinary($uploadedToCloud);
            report($e);

            $failedId = null;
            try {
                $failed = Project::create($base + [
                    'assets'         => data_get($d, 'assetsRequirements.assets', []),
                    'project_status' => ProjectStatus::FAILED,
                ]);
                $failedId = $failed->uuid;
            } catch (Throwable $inner) {
                report($inner);
            }

            return response()->json([
                'projectId'     => $failedId,
                'projectStatus' => ProjectStatus::FAILED->value,
                'message'       => 'Could not save website preferences.',
            ], 500);
        }

        return response()->json([
            'projectId'     => $project->uuid,
            'projectStatus' => $project->project_status->value,
            'message'       => 'Website preferences saved successfully.',
        ], 201);
    }

    private function uploadToCloudinary(UploadedFile $file, string $folder, array &$tracker): array
    {
        $res = $this->cloudinary->uploadApi()->upload($file->getRealPath(), [
            'folder'        => $folder,
            'resource_type' => 'auto',
    ]);

        $tracker[] = [
            'public_id'     => $res['public_id'],
            'resource_type' => $res['resource_type'],
        ];

        return [
            'url'           => $res['secure_url'],
            'public_id'     => $res['public_id'],
            'resource_type' => $res['resource_type'],
            'format'        => $res['format'] ?? null,
            'bytes'         => $res['bytes'] ?? $file->getSize(),
            'name'          => $file->getClientOriginalName(),
            'type'          => $file->getMimeType(),
        ];
    }

   private function rollbackCloudinary(array $uploads): void
    {
        foreach ($uploads as $u) {
            try {
                $this->cloudinary->uploadApi()->destroy($u['public_id'], [
                    'resource_type' => $u['resource_type'],
                ]);
            } catch (Throwable $e) {
                report($e);
            }
        }
    }
}