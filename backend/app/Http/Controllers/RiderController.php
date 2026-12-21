<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\User;
use App\Models\Hospital;
use App\DataTables\RiderDataTable;
use App\Models\Role;
use App\Http\Requests\RiderRequest;
use App\DataTables\RideRequestDataTable;
use GuzzleHttp\Client;


class RiderController extends Controller
{
    /**
     * Display a listing of the resource.
     *
     * @return \Illuminate\Http\Response
     */
    public function index(RiderDataTable $dataTable)
    {
        $pageTitle = __('message.list_form_title',['form' => __('message.rider')] );
        $auth_user = authSession();
        $assets = ['datatable'];
        $button = $auth_user->can('rider add') ? '<a href="'.route('rider.create').'" class="float-right btn btn-sm btn-primary"><i class="fa fa-plus-circle"></i> '.__('message.add_form_title',['form' => __('message.rider')]).'</a>' : '';
        return $dataTable->render('global.datatable', compact('assets','pageTitle','button','auth_user'));
    }

    /**
     * Show the form for creating a new resource.
     *
     * @return \Illuminate\Http\Response
     */
    public function create()
    {
        $pageTitle = __('message.add_form_title',[ 'form' => __('message.rider')]);
        $assets = ['phone','map_place'];
        $hospitals = Hospital::all();
        $hospitals = Hospital::all();
        $ambulances = User::where('user_type','driver')->where('status', 'active')->orderBy('id','desc')->get();

        //dd($hospitals);
        return view('rider.form', compact('pageTitle','assets','hospitals','ambulances')); 
    }
    public function storeAjax(Request $request)
    {
        // Define the validation rules
        $rules = [
            'first_name' => 'required|string|max:255',
            'last_name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'contact_number' => 'required|string|max:20',
            'gender' => 'required|in:male,female,other',
            'height' => 'required|numeric',
            'age' => 'required|integer|min:1',
            'illness' => 'required|string',
        ];

        // Validate the request data
        $validator = \Validator::make($request->all(), $rules);

        // If validation fails, return a JSON response with error messages
        if ($validator->fails()) {
            return response()->json([
                'status' => 'error',
                'errors' => $validator->errors()->all(),
            ], 422); // Unprocessable Entity HTTP status code
        }
        $request['ajaxadded'] = 1;
        // Process the request if validation passes
        $request['password'] = bcrypt($request->password ?? '12345678');
        $request['username'] = $request->username ?? stristr($request->email, "@", true) . rand(100, 1000);
        $request['display_name'] = $request->first_name . ' ' . $request->last_name;
        $request['user_type'] = 'rider';
        $request['uid'] = $this->generateCustomUUID();

        // Create the user
        $user = User::create($request->all());

        // Upload the profile image if provided
        if ($request->hasFile('profile_image')) {
            uploadMediaFile($user, $request->profile_image, 'profile_image');
        }

        // Assign the 'rider' role
        $user->assignRole('rider');

        // Create the user bank account
        //$user->userBankAccount()->create($request->userBankAccount);

        // Return a JSON success response
        return response()->json([
            'success' => true,
            'message' => __('message.save_form', ['form' => __('message.rider')]),
            'rider' => $user, // Optionally return user data
        ], 200); // OK HTTP status code
    }
    

    /**
     * Store a newly created resource in storage.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return \Illuminate\Http\Response
     */
    public function store(RiderRequest $request)
    {
        $request['password'] = bcrypt($request->password);

        $request['username'] = $request->username ?? stristr($request->email, "@", true) . rand(100,1000);
        $request['display_name'] = $request->first_name.' '. $request->last_name;
        $request['user_type'] = 'rider';
        $request['uid'] = $this->generateCustomUUID();
        
        $user = User::create($request->all());

        uploadMediaFile($user,$request->profile_image, 'profile_image');

        $user->assignRole('rider');
        $user->userBankAccount()->create($request->userBankAccount);
        return redirect()->route('rider.index')->withSuccess(__('message.save_form', ['form' => __('message.rider')]));
    }
    function generateCustomUUID($prefix = 'AB') {
        // Generate a random 6-digit number
        $randomNumber = str_pad(mt_rand(1, 999999), 6, '0', STR_PAD_LEFT);

        // Concatenate the prefix and the random number
        $uuid = $prefix . '-' . $randomNumber;

        return $uuid;
    }
    /**
     * Display the specified resource.
     *
     * @param  int  $id
     * @return \Illuminate\Http\Response
     */
    public function show(RideRequestDataTable $dataTable, $id)
    {
        $pageTitle = __('message.view_form_title',[ 'form' => __('message.rider')]);
        $data = User::where('user_type', 'rider')->with('roles','userBankAccount')->findOrFail($id);
        $data->rating = count($data->riderRating) > 0 ? (float) number_format(max($data->riderRating->avg('rating'),0), 2) : 0;

        $profileImage = getSingleMedia($data, 'profile_image');

        return $dataTable->with('rider_id',$id)->render('rider.show', compact('pageTitle', 'data', 'profileImage'));
    }

    /**
     * Show the form for editing the specified resource.
     *
     * @param  int  $id
     * @return \Illuminate\Http\Response
     */
    public function edit($id)
    {
        $pageTitle = __('message.update_form_title',[ 'form' => __('message.rider')]);
        $data = User::where('user_type', 'rider')->with('userBankAccount')->findOrFail($id);

        $profileImage = getSingleMedia($data, 'profile_image');
        //$assets = ['phone'];
        $assets = ['phone','map_place'];
        $hospitals = Hospital::all();
        
        //dd($hospitals); 
        return view('rider.form', compact('data', 'pageTitle', 'id', 'profileImage', 'assets','hospitals'));
    }

    /**
     * Update the specified resource in storage.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  int  $id
     * @return \Illuminate\Http\Response
     */
    public function update(RiderRequest $request, $id)
    {
        $user = User::findOrFail($id);
        //dd($request->all());
        $request['password'] = $request->password != '' ? bcrypt($request->password) : $user->password;

        $request['display_name'] = $request->first_name.' '. $request->last_name;
        // User user data...
        $user->fill($request->all())->update();

        // Save user image...
        if (isset($request->profile_image) && $request->profile_image != null) {
            $user->clearMediaCollection('profile_image');
            $user->addMediaFromRequest('profile_image')->toMediaCollection('profile_image');
        }

        if($user->userBankAccount != null) {
            $user->userBankAccount->fill($request->userBankAccount)->update();
        } else {
            $user->userBankAccount()->create($request->userBankAccount);
        }

        if(auth()->check()){
            return redirect()->route('rider.index')->withSuccess(__('message.update_form',['form' => __('message.rider')]));
        }
        return redirect()->back()->withSuccess(__('message.update_form',['form' => __('message.rider') ] ));
    }

    /**
     * Remove the specified resource from storage.
     *
     * @param  int  $id
     * @return \Illuminate\Http\Response
     */
    public function destroy($id)
    {
        if(env('APP_DEMO')){
            $message = __('message.demo_permission_denied');
            if(request()->ajax()) {
                return response()->json(['status' => true, 'message' => $message ]);
            }
            return redirect()->route('rider.index')->withErrors($message);
        }
        $user = User::findOrFail($id);
        $status = 'errors';
        $message = __('message.not_found_entry', ['name' => __('message.rider')]);

        if($user!='') {
            $user->delete();
            $status = 'success';
            $message = __('message.delete_form', ['form' => __('message.rider')]);
        }

        if(request()->ajax()) {
            return response()->json(['status' => true, 'message' => $message ]);
        }

        return redirect()->back()->with($status,$message);
    }

    
    // public function getDriverLatLng(Request $request)
    // {     
    //     $driver = User::find($request->driverId);
 
    //     $latitude = $driver->latitude;
    //     $longitude = $driver->longitude;
    //     return response()->json(['latitude' => $latitude,'longitude' => $longitude]);
    // }


    public function getDriverLatLng(Request $request)
    {     
        $driverIds = $request->input('driverIds');
        if (is_string($driverIds)) {
            $driverIds = explode(',', $driverIds); // Convert comma-separated string to array
        }
        $driverLocations = [];

        foreach ($driverIds as $driverId) {
            $driver = User::find($driverId);
            if ($driver) {
                $latitude = $driver->latitude;
                $longitude = $driver->longitude;
                $driverLocations[] = ['latitude' => $latitude, 'longitude' => $longitude];
            }
        }
 
        $driverLocationsJSON = json_encode($driverLocations);

        return $driverLocationsJSON;
    }

   

    public function getUserAddress(Request $request)
    {
       
        $user = User::find($request->userId);
        $latitude = $user->latitude;
        $longitude = $user->longitude;
        $address = $this->getAddressFromCoordinates($latitude, $longitude);

        $distance_unit = 'km';
        $unit_value = convertUnitvalue($distance_unit);

        $radius = SettingData('DISTANCE', 'DISTANCE_RADIUS') ?? 50;
        $hospitals = Hospital::selectRaw("id, hsp_name, hsp_latitude, hsp_longitude, ( $unit_value * acos( cos( radians($latitude) ) * cos( radians( hsp_latitude ) ) * cos( radians( hsp_longitude ) - radians($longitude) ) + sin( radians($latitude) ) * sin( radians( hsp_latitude ) ) ) ) AS distance")->whereNotNull('hsp_latitude')->whereNotNull('hsp_longitude')
            ->having('distance', '<=', $radius)
            ->orderBy('distance','asc')
            ->get();
        $hosp = '<option>'.__('message.select_hospital').'</option>';
        if(count($hospitals) > 0 ){
            foreach ($hospitals as $hospital) {
                $hosp .= '<option data-lat="'.$hospital->hsp_latitude.'" data-lon="'.$hospital->hsp_longitude.'" value="'.$hospital->hsp_name.'">'.$hospital->hsp_name.'</option>';
            }
        }

        $drivers = User::selectRaw("id, display_name as text, status, is_online, is_available, last_location_update_at, user_type, latitude, longitude, ( $unit_value * acos( cos( radians($latitude) ) * cos( radians( latitude ) ) * cos( radians( longitude ) - radians($longitude) ) + sin( radians($latitude) ) * sin( radians( latitude ) ) ) ) AS distance")->where('user_type', 'driver')->where('status','active')
            ->whereNotNull('latitude')->whereNotNull('longitude')
            ->having('distance', '<=', $radius)
            ->where('is_online',1)
            ->where('is_available',1)
            ->orderBy('distance','asc')
            ->get();

        $driverLocations = [];
        foreach ($drivers as $driver) {
          
            $latitude_driver = $driver->latitude;
            $longitude_driver = $driver->longitude;
            $driverLocations[] = ['latitude' => $latitude_driver, 'longitude' => $longitude_driver];
        }

        $driverLocationsJSON = json_encode($driverLocations);
           
        return response()->json(['address' => $address,'latitude' => $latitude,'longitude' => $longitude,'hospitals' => $hosp,'driverLocations' => $driverLocationsJSON]);
    }

    // Function to get address from latitude and longitude (replace this with your implementation)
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
