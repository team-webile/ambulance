<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;
use GuzzleHttp\Client;

class UserResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return array|\Illuminate\Contracts\Support\Arrayable|\JsonSerializable
     */
    public function toArray($request)
    {

        // Ensure $this->latitude and $this->longitude exist
        $latitude = $this->latitude;
        $longitude = $this->longitude;
        
        // Fetch address from coordinates if latitude and longitude are set
        $address = $latitude && $longitude ? $this->getAddressFromCoordinates($latitude, $longitude) : $this->address;

        return [
            'id'                => $this->id,
            'first_name'        => $this->first_name,
            'last_name'         => $this->last_name,
            'display_name'      => $this->display_name,
            'email'             => $this->email,
            'username'          => $this->username,
            'status'            => $this->status,
            'user_type'         => $this->user_type,
            'address'           => $this->address,
            'carrier_code'      => $this->carrier_code,
            'contact_number'    => $this->contact_number,
            'gender'            => $this->gender,       
            'height'            => $this->height,       
            'age'               => $this->age,       
            'illness'           => $this->illness,       
            'personal_doctor'   => $this->personal_doctor,       
            'preffered_medical' => $this->preferred_medical,       
            'profile_image'     => getSingleMedia($this, 'profile_image',null),
            'login_type'        => $this->login_type,
            'latlongaddress'    => $address,
            'latitude'          => $this->latitude,
            'longitude'         => $this->longitude,
            'uid'               => $this->uid,
            'player_id'         => $this->player_id,
            'is_online'         => $this->is_online,
            'is_available'      => $this->is_available,
            'timezone'          => $this->timezone,
            'fcm_token'         => $this->fcm_token,
            'user_detail'       => $this->userDetail,
            'last_notification_seen' => $this->last_notification_seen,
            'created_at'        => $this->created_at,
            'updated_at'        => $this->updated_at,
            'rating'            => count($this->riderRating) > 0 ? (float) number_format(max($this->riderRating->avg('rating'),0), 2) : 0,
            'user_bank_account' => $this->userBankAccount,
        ];
    }

    private function getAddressFromCoordinates($latitude, $longitude)
    {
        $client = new Client();
        $response = $client->get('https://maps.googleapis.com/maps/api/geocode/json', [
            'query' => [
                'latlng' => "$latitude,$longitude",
                'key' => env('GOOGLE_MAP_KEY'),
            ]
        ]);
       
        $data = json_decode($response->getBody(), true);

        $address = '';
        if (isset($data['results'][0]['formatted_address'])) {
            $address = $data['results'][0]['formatted_address'];
        }

        return $address;
    }
}
