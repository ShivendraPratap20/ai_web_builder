<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Arr;

class StoreWebsitePreferenceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }
    protected function prepareForValidation(): void
    {
        $decoded = json_decode((string) $this->input('data'), true);

        if (!is_array($decoded)) {
            return; 
        }

        $sections = Arr::only($decoded, [
            'businessDetails',
            'projectDetails',
            'websiteRequirements',
            'assetsRequirements',
            'websiteStylePreferences',
        ]);

        $this->merge($this->normalize($sections));
    }

    private function normalize(array $value): array
    {
        foreach ($value as $key => $item) {
            if (is_array($item)) {
                $value[$key] = $this->normalize($item);
            } elseif (is_string($item)) {
                $item = trim($item);
                $value[$key] = $item === '' ? null : $item;
            }
        }

        return $value;
    }

    public function rules(): array
    {
        $hex = 'regex:/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/';
        $phone = 'regex:/^[0-9]{10}$/';

        return [
            'data' => ['required', 'json'],

            'businessDetails'                   => ['required', 'array'],
            'businessDetails.businessName'      => ['required', 'string', 'min:5', 'max:10'],
            'businessDetails.ownerName'         => ['required', 'string', 'min:5', 'max:10'],
            'businessDetails.targetAudience'    => ['nullable', 'string', 'min:10', 'max:30'],
            'businessDetails.email'             => ['required', 'email', 'max:254'],
            'businessDetails.contactNumber'     => ['required', $phone],
            'businessDetails.whatsappNumber'    => ['nullable', $phone],
            'businessDetails.sameAsContact'     => ['nullable', 'boolean'],
            'businessDetails.address'           => ['nullable', 'array'],
            'businessDetails.address.street'    => ['nullable', 'string'],
            'businessDetails.address.city'      => ['nullable', 'string'],
            'businessDetails.address.state'     => ['nullable', 'string'],
            'businessDetails.address.country'   => ['nullable', 'string'],
            'businessDetails.address.postalCode'=> ['nullable', 'string'],
            'businessDetails.socialLinks'           => ['nullable', 'array'],
            'businessDetails.socialLinks.instagram' => ['nullable', 'url'],
            'businessDetails.socialLinks.facebook'  => ['nullable', 'url'],
            'businessDetails.socialLinks.youtube'   => ['nullable', 'url'],

            'projectDetails'                    => ['required', 'array'],
            'projectDetails.websiteType'        => ['required', 'string'],
            'projectDetails.customWebsiteType'  => ['required_if:projectDetails.websiteType,custom', 'nullable', 'string', 'min:10'],
            'projectDetails.websiteDescription' => ['required', 'string', 'min:20'],
            'projectDetails.referenceWebsite'   => ['nullable', 'string'],

            'websiteRequirements'               => ['required', 'array'],
            'websiteRequirements.pages'         => ['required', 'array', 'min:1'],
            'websiteRequirements.pages.*.id'      => ['required', 'string'],
            'websiteRequirements.pages.*.name'    => ['required', 'string'],
            'websiteRequirements.pages.*.purpose' => ['required', 'string'],

            'assetsRequirements'                => ['nullable', 'array'],
            'assetsRequirements.brandLogo'      => ['nullable', 'array'],
            'assetsRequirements.brandLogo.id'   => ['required_with:assetsRequirements.brandLogo', 'string'],
            'assetsRequirements.brandLogo.name' => ['required_with:assetsRequirements.brandLogo', 'string'],
            'assetsRequirements.brandLogo.size' => ['required_with:assetsRequirements.brandLogo', 'numeric'],
            'assetsRequirements.brandLogo.type' => ['required_with:assetsRequirements.brandLogo', 'string'],
            'assetsRequirements.assets'         => ['nullable', 'array'],
            'assetsRequirements.assets.*.id'    => ['required', 'string'],
            'assetsRequirements.assets.*.name'  => ['required', 'string'],
            'assetsRequirements.assets.*.size'  => ['required', 'numeric'],
            'assetsRequirements.assets.*.type'  => ['required', 'string'],
            'assetsRequirements.assets.*.notes' => ['nullable', 'string'],
            'assetsRequirements.filesInfo'      => ['nullable', 'string'],

            // ---- Actual uploaded files ----
            'brandLogo' => ['nullable', 'file', 'mimes:png,jpg,jpeg,webp,gif,svg', 'max:5120'],  
            'assets'    => ['nullable', 'array'],
            'assets.*'  => ['file', 'max:10240'],                                                   

            'websiteStylePreferences'                          => ['required', 'array'],
            'websiteStylePreferences.design'                   => ['required', 'array'],
            'websiteStylePreferences.design.visualStyle'       => ['required', 'in:minimal,professional,modern,creative,luxury,playful,custom'],
            'websiteStylePreferences.design.designSystem'      => ['nullable', 'in:material-ui,neumorphism,claymorphism,none'],
            'websiteStylePreferences.design.primaryColor'      => ['nullable', $hex],
            'websiteStylePreferences.design.secondaryColor'    => ['nullable', $hex],
            'websiteStylePreferences.design.fontPreference'    => ['nullable', 'string'],
            'websiteStylePreferences.design.referenceWebsites' => ['nullable', 'array'],
            'websiteStylePreferences.design.referenceWebsites.*' => ['nullable', 'string'],
        ];
    }
}