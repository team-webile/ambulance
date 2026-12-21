<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\RideRequest;
use App\Models\RideRequestHistory;
use App\Models\User;
use App\Models\RideRequestRating;
use App\Models\Coupon;
use App\Models\EventCategory;
use App\Models\Hospital;
use App\Models\Addon;
use App\Models\Faq;
use App\Http\Resources\RideRequestResource;
use App\Http\Resources\ComplaintResource;
use Carbon\Carbon;
use App\Models\Payment;
use App\Jobs\NotifyViaMqtt;
use Illuminate\Support\Facades\Http;
use Validator;
use Stripe;
use GuzzleHttp\Client;
use Auth;
class RideRequestController extends Controller
{   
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
    public function getAddons(){
        $addons = Addon::where('status',1)->get();
        return response()->json(['addons' => $addons] , 200);

    }
    
    public function getUserAddress(Request $request)
    {
       
        $user = User::find(Auth::user()->id);
        //dd($user);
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
           
        return response()->json(['address' => $address,'latitude' => $latitude,'longitude' => $longitude,'hospitals' => $hospitals,'driverLocations' => $drivers]);
    }
    public function paywithCash(Request $request){
        $validator = Validator::make($request->all(), [
            'ride_id' => 'bail|required|numeric',
        ]);
        if ($validator->fails()) {
             return response()->json(['error' => $validator->errors()], 422);
        }
        $riderequest = RideRequest::where('id',$request->ride_id)->first();
        if (is_null($riderequest)) {
            return response()->json(['msg' => 'Ride Request Not Found', 'success' => false], 400);
        }

        $rideDetails = $riderequest->update([
            'payment_type' => 'cash',                            
        ]); 

        $rider_data =  [
            'rider_id'          => $riderequest->rider_id,
            'rider_name'        => optional($riderequest->rider)->display_name ?? '',
        ];
        $history_data = [
            'ride_request_id'   => $riderequest->id,
            'history_type'      => 'payment_pending',
            'history_message'   => 'Rider has chosen to pay at the location ',
            'datetime'          => date('Y-m-d H:i:s'),
            'history_data'      => json_encode($rider_data),
        ];
        RideRequestHistory::create($history_data);

        Payment::where('ride_request_id',$riderequest->id)->update([
            'payment_type' => 'cash'
        ]);
    
        return response()->json(['msg' => 'Payment successful', 'success' => true, 'data' => $riderequest], 200);
    }
    
    public function paywithCard(Request $request){
        $validator = Validator::make($request->all(), [
            'ride_id' => 'bail|required|numeric',
            'card_number' => 'required',
            'exp_month' => 'required',
            'exp_year' => 'required',
            'cvc' => 'required',
        ]);
        if ($validator->fails()) {
             return response()->json(['error' => $validator->errors()], 422);
        }

        try {
            // $currency = Setting::find(1)->currency;
            // $stripe_secret = PaymentSetting::find(1)->stripeSecretKey;
            $currency = 'USD';
            $riderequest = RideRequest::where('id',$request->ride_id)->first();
            //dd($riderequest);
            if (is_null($riderequest)) {
                return response()->json(['msg' => 'Ride Request Not Found', 'success' => false], 400);
            }
            
            $stripe_payment = $riderequest->total_amount * 100;
            Stripe\Stripe::setApiKey('');
            $cardNumber = $request->card_number;
            $expMonth = $request->exp_month;
            $expYear = $request->exp_year;
            $cvc = $request->cvc;
            // Create a token
            $token = \Stripe\Token::create([
                'card' => [
                    'number'    => $cardNumber,
                    'exp_month' => $expMonth,
                    'exp_year'  => $expYear,
                    'cvc'       => $cvc
                ],
            ]);

            $token = $token->id;
            $stripeDetail = Stripe\Charge::create([
                "amount" => $stripe_payment,
                "currency" => $currency,
                "source" => $token,
            ]);
            //$data['payment_token'] = $stripeDetail->id;
           
            $rideDetails = $riderequest->update([
                            'stripe_url'   => $stripeDetail->receipt_url, 
                            'payment_type' => 'card',                      
                            'payment_status'       => 'paid',                      
                        ]);

            $rider_data =  [
                'rider_id'          => $riderequest->rider_id,
                'rider_name'        => optional($riderequest->rider)->display_name ?? '',
            ];
            $history_data = [
                'ride_request_id'   => $riderequest->id,
                'history_type'      => 'payment_completed_card',
                'history_message'   => 'Rider has successfully paid $'.number_format($riderequest->total_amount , 2).' with a card',
                'datetime'          => date('Y-m-d H:i:s'),
                'history_data'      => json_encode($rider_data),
            ];
            RideRequestHistory::create($history_data);

            Payment::where('ride_request_id',$riderequest->id)->update([
                'payment_type' => 'card',
                'payment_status' => 'paid'
            ]);

            return response()->json(['msg' => 'Payment successful', 'success' => true, 'data' => $riderequest], 200);


        } catch(\Stripe\Exception\CardException $e) {
            return response()->json(['msg' => $e->getMessage(), 'success' => false], 400);
            

        } catch (\Stripe\Exception\RateLimitException $e) {
            return response()->json(['msg' => 'Too many requests made to the API too quickly! Please try again after few minutes', 'success' => false], 400);


        } catch (\Stripe\Exception\InvalidRequestException $e) {
            return response()->json(['msg' => 'Invalid parameters were supplied to API', 'success' => false], 400);


        } catch (\Stripe\Exception\AuthenticationException $e) {
            return response()->json(['msg' => 'IAuthentication with Stripe API failed', 'success' => false], 400);
        } catch (\Stripe\Exception\ApiConnectionException $e) {
            return response()->json(['msg' => 'Network communication with Stripe failed!', 'success' => false], 400);


        } catch (\Stripe\Exception\ApiErrorException $e) {
          // yourself an email
            return response()->json(['msg' => 'Ivery generic error!', 'success' => false], 400);


        } catch (Exception $e) {
            return response()->json(['msg' => 'Something went wrong! Please contact with admin', 'success' => false], 400);

        }
    }
    public function myPayments(Request $request)
    {
        $order = 'desc';
        $per_page = config('constant.PER_PAGE_LIMIT');
        $riderequest = RideRequest::where('payment_status','paid')->where('status','approved')->orderBy('datetime',$order)->paginate($per_page);
        $items = RideRequestResource::collection($riderequest);

        $response = [
            'pagination' => json_pagination_response($items),
            'data' => $items,
        ]; 
        return json_custom_response($response);
    }
    public function getList(Request $request)
    {
        $riderequest = RideRequest::query();

        $riderequest->when(request('service_id'), function ($q) {
            return $q->where('service_id', request('service_id'));
        });

        $riderequest->when(request('is_schedule'), function ($q) {
            return $q->where('is_schedule', request('is_schedule'));
        });

        if ($request->rider_id) {
            $riderequest->when(request('rider_id'), function ($q) {
                return $q->where('rider_id', request('rider_id'));
            });
        } else {
            $riderequest->when(auth()->check(), function ($q) {
                return $q->where('rider_id', auth()->user()->id);
            });
        }
        

        $riderequest->when(request('driver_id'), function ($query) {
            return $query->whereHas('driver',function ($q) {
                $q->where('driver_id',request('driver_id'));
            });
        });
        $order = 'desc';
        $riderequest->when(request('status'), function ($query) {
            if( request('status') == 'upcoming' ) {
                return $query->where('datetime', '>=', Carbon::now()->format('Y-m-d H:i:s'));
            } else if( request('status') == 'canceled' ) {
                return $query->whereIn('status',['canceled']);
            } else {
                return $query->where('status', request('status'));
            }
        });

        if( request('from_date') != null && request('to_date') != null ){
            $riderequest = $riderequest->whereBetween('datetime',[ request('from_date'), request('to_date')]);
        }

        $per_page = config('constant.PER_PAGE_LIMIT');
        if( $request->has('per_page') && !empty($request->per_page)){
            if(is_numeric($request->per_page))
            {
                $per_page = $request->per_page;
            }
            if($request->per_page == -1 ){
                $per_page = $riderequest->count();
            }
        }
        if( request('status') == 'upcoming' ) {
            $order = 'asc';
        }
        $riderequest = $riderequest->orderBy('datetime',$order)->paginate($per_page);
        $items = RideRequestResource::collection($riderequest);

        $response = [
            'pagination' => json_pagination_response($items),
            'data' => $items,
        ];
        
        return json_custom_response($response);
    }

    public function getDetail(Request $request)
    {
        $id = $request->id;
        $riderequest = RideRequest::where('id',$id)->first();
        
        if( $riderequest == null )
        {
            return json_message_response( __('message.not_found_entry',['name' => __('message.riderequest') ]) );
        }
        $ride_detail = new RideRequestResource($riderequest);

        $ride_history = optional($riderequest)->rideRequestHistory;
        $rider_rating = optional($riderequest)->rideRequestRiderRating();
        $driver_rating = optional($riderequest)->rideRequestDriverRating();

        $current_user = auth()->user();
        if(count($current_user->unreadNotifications) > 0 ) {
            $current_user->unreadNotifications->where('data.id',$id)->markAsRead();
        }

        $complaint = null;
        if($current_user->hasRole('driver')) {
            $complaint = optional($riderequest)->rideRequestDriverComplaint();
        }

        if($current_user->hasRole('rider')) {
            $complaint = optional($riderequest)->rideRequestRiderComplaint();
        }

        $response = [
            'data' => $ride_detail,
            'ride_history' => $ride_history,
            'rider_rating' => $rider_rating,
            'driver_rating' => $driver_rating,
            'complaint' => isset($complaint) ? new ComplaintResource($complaint) : null,
            'payment' => optional($ride_detail)->payment,
            // 'region' => optional($ride_detail)->service_data['region'] 
        ];

        return json_custom_response($response);
    }

    public function completeRideRequest(Request $request)
    {
        $id = $request->id;
        $ride_request = RideRequest::where('id',$id)->first();
        // \Log::info('riderequest:'.json_encode($request->all()));
        if( $ride_request == null ) {
            return json_message_response( __('message.not_found_entry',['name' => __('message.riderequest') ]) );
        }

        if( $ride_request->status == 'completed' ) {
            return json_message_response( __('message.ride.completed'));
        }

        $ride_request->update([
            'end_latitude'  => $request->end_latitude,
            'end_longitude' => $request->end_longitude,
            'end_address'   => $request->end_address,
            'extra_charges' => $request->extra_charges,
            'extra_charges_amount'  => $request->extra_charges_amount
        ]);

        $distance_unit = $ride_request->distance_unit ?? 'km';
        $distance = $request->distance;

        if( $distance_unit == 'mile' ) {
            $distance = km_to_mile($distance);
        }
        $service = $ride_request->service;

        $start_datetime = $ride_request->rideRequestHistory()->where('history_type', 'in_progress')->pluck('datetime')->first();
        
        $duration = calculateRideDuration($start_datetime);

        $arrived_datetime = $ride_request->riderequest_history_data('arrived');

        $waiting_time = calculateRideDuration($start_datetime, $arrived_datetime);

        $waiting_time = $waiting_time - ($service->waiting_time_limit ?? 0);
        $waiting_time = $waiting_time < 0 ? 0 : $waiting_time;

        
        $ride_request->update([
            'status' => 'completed',
            'distance' => $distance,
            'duration' => $duration,
            'service_data' => $service,
        ]);

        $history_data = [
            'history_type'      => 'completed',
            'ride_request_id'   => $ride_request->id,
            'ride_request'      => $ride_request,
        ];

        $current_date = Carbon::today()->toDateTimeString();
        $coupon = Coupon::where('id', $ride_request->coupon_code)->where('start_date', '<=',$current_date)->where('end_date', '>=',$current_date)->first();
        $extra_charges_amount = $request->has('extra_charges_amount') ? request('extra_charges_amount') : 0;
        $ridefee = $this->calculateRideFares($service, $distance, $duration, $waiting_time, $extra_charges_amount, $coupon);

        $ridefee['waiting_time_limit'] = $service->waiting_time_limit;
        $ridefee['per_minute_drive'] = $service->per_minute_drive;
        $ridefee['per_minute_waiting'] = $service->per_minute_wait;
        if( $ride_request->is_ride_for_other == 1 ) {
            $ridefee['is_rider_rated'] = true;
        }
        $ride_request->update($ridefee);

        $payment_data = [
            'rider_id'          => $ride_request->rider_id,
            'ride_request_id'   => $ride_request->id,
            'payment_type'      => $ride_request->payment_type ?? 'cash',
            'datetime'          => date('Y-m-d H:i:s'),
            'payment_status'    => 'pending',
            'total_amount'      => $ride_request->subtotal, // discount
        ];

        Payment::create($payment_data);

        saveRideHistory($history_data);
        // update driver is_available
        $ride_request->driver->update(['is_available' => 1]);
        return json_message_response( __('message.ride.completed'));
    }

    public function calculateRideFares($service, $distance, $duration, $waiting_time, $extra_charges_amount, $coupon )
    {
        // distance price
        $per_minute_drive_charge = 0;

        $per_minute_drive_charge = $duration * $service->per_minute_drive;
        if( $distance > $service->minimum_distance ) {
            $distance = $distance - $service->minimum_distance;
        }
        $per_distance_charge = $distance * $service->per_distance;

        $per_minute_waiting_charge = $waiting_time * $service->per_minute_wait;
        
        $base_fare = $service->base_fare;
        $minimum_fare = $service->minimum_fare;

        $total_amount = $base_fare + $per_distance_charge + $per_minute_drive_charge + $per_minute_waiting_charge;

        if( $total_amount < $service->minimum_fare ){
            $total_amount = $service->minimum_fare;
        } else {
            $minimum_fare = 0;
        }
        $total_amount += $extra_charges_amount;
        
        if( $service->commission_type == 'fixed' ) {
            $commission = $service->admin_commission + $service->fleet_commission;
            if( $total_amount <= $commission) {
                $total_amount += $commission;
            }
        }
        $subtotal = $total_amount;

        // Check for coupon data
        $discount_amount = 0;
        if ($coupon) {
            if ($coupon->minimum_amount < $total_amount) {
                
                if( $coupon->discount_type == 'percentage' ) {
                    $discount_amount = $total_amount * ($coupon->discount/100);
                } else {
                    $discount_amount = $coupon->discount;
                }

                if ($coupon->maximum_discount > 0 && $discount_amount > $coupon->maximum_discount) {
                    $discount_amount = $coupon->maximum_discount;
                }
                $subtotal = $total_amount - $discount_amount;
            }
        }

        return [
            'base_fare'                 => $base_fare,
            'minimum_fare'              => $minimum_fare,
            'base_distance'             => $service->minimum_distance,
            'per_distance'              => $service->per_distance,
            'per_distance_charge'       => $per_distance_charge,
            'per_minute_drive_charge'   => $per_minute_drive_charge,
            'waiting_time'              => $waiting_time,
            'per_minute_waiting_charge' => $per_minute_waiting_charge,
            'subtotal'                  => $subtotal,
            'total_amount'              => $total_amount,
            'extra_charges_amount'      => $extra_charges_amount,
            'coupon_discount'           => $discount_amount,
        ];
    }

    public function verifyCoupon(Request $request)
    {
        $coupon_code = $request->coupon_code;

        $coupon = Coupon::where('code', $coupon_code)->first();
        $status = isset($coupon_code) ? 400 : 200;
        
        if($coupon != null) {
            $status = Coupon::isValidCoupon($coupon);
        }
        
        $response = couponVerifyResponse($status);

        return json_custom_response($response,$status);
    }

    public function rideRating(Request $request)
    {
        $ride_request = RideRequest::where('id',request('ride_request_id'))->first();

        $message = __('message.not_found_entry', ['name' => __('message.riderequest')]);

        if($ride_request == '') {
            return json_message_response( $message );
        }
        $data = $request->all();

        $data['rider_id'] = auth()->user()->user_type == 'driver' ? $ride_request->rider_id : null;
        $data['driver_id'] = auth()->user()->user_type == 'rider' ? $ride_request->driver_id : null;

        $data['rating_by'] = auth()->user()->user_type;
        RideRequestRating::updateOrCreate([ 'id' => $request->id ], $data);
        
        if(auth()->user()->hasRole('rider')) {
            $ride_request->update(['is_rider_rated' => true]);
            $msg = __('message.rated_successfully', ['form' => __('message.rider')]);
        }
        if(auth()->user()->hasRole('driver')) {
            $ride_request->update(['is_driver_rated' => true]);
            $msg = __('message.rated_successfully', ['form' => __('message.driver')]);
        }
        if($ride_request->payment->payment_status == 'pending' && $request->has('tips') && request('tips') != null) {
            $ride_request->update(['tips' => request('tips')]);
        }

        $notify_data = new \stdClass();
        $notify_data->success = true;
        $notify_data->success_type = 'rating';
        $notify_data->success_message = $msg;
        $notify_data->result = new RideRequestResource($ride_request);

        if( auth()->user()->hasRole('driver') ) {
            dispatch(new NotifyViaMqtt('ride_request_status_'.$ride_request->rider_id, json_encode($notify_data)));
        }

        if( auth()->user()->hasRole('rider') ) {
            dispatch(new NotifyViaMqtt('ride_request_status_'.$ride_request->driver_id, json_encode($notify_data)));
        }

        $message = __('message.save_form',[ 'form' => __('message.rating') ] );
        
        return json_message_response($message);
    }

    public function placeAutoComplete(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'search_text' => 'required',
            // 'language' => 'required'
        ]);

        if ( $validator->fails() ) {
            $data = [
                'status' => 'false',
                'message' => $validator->errors()->first(),
                'all_message' =>  $validator->errors()
            ];

            return json_custom_response($data,400);
        }
        
        $google_map_api_key = env('GOOGLE_MAP_KEY');
        
        $response = Http::withHeaders([
            // 'Accept-Language' => request('language'),
        ])->get('https://maps.googleapis.com/maps/api/place/autocomplete/json?input='.request('search_text').'&key='.$google_map_api_key);

        return $response->json();
    }

    public function placeDetail(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'placeid' => 'required',
        ]);

        if ( $validator->fails() ) {
            $data = [
                'status' => 'false',
                'message' => $validator->errors()->first(),
                'all_message' =>  $validator->errors()
            ];

            return json_custom_response($data,400);
        }
        
        $google_map_api_key = env('GOOGLE_MAP_KEY');
        $response = Http::get('https://maps.googleapis.com/maps/api/place/details/json?placeid='.$request->placeid.'&key='.$google_map_api_key);

        return $response->json();
    }

        
     public function eventCategories(Request $request)
    {
        $items = EventCategory::where('status',1)->get();

        $response = [
            'data' => $items,
        ];
        
        return json_custom_response($response);
    }       

}
