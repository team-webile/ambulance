<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\RideRequest;
use App\Models\AppSetting;
use App\DataTables\RideRequestDataTable;
use App\Http\Requests\RideRequestRequest;
use App\Http\Requests\DispatchRequest;
use App\Models\Coupon;
use App\Models\Payment;
use App\Models\Addon;
use App\Models\Service;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use App\Traits\PaymentTrait;
use App\Traits\RideRequestTrait;
use App\Jobs\NotifyViaMqtt;
use App\Http\Resources\RideRequestResource;
use App\Models\Notification;
use App\Models\RideRequestHistory;
use \Carbon\Carbon;
use App\Jobs\SendBookingProcessedEmail;
use App\Jobs\SendAdminBookingRequestEmail;
use App\Jobs\SendBookingConfirmEmail;
use App\Jobs\SendFcmNotification;
use Illuminate\Support\Str;

class RideRequestController extends Controller
{
    use PaymentTrait, RideRequestTrait;
    /**
     * Display a listing of the resource.
     *
     * @return \Illuminate\Http\Response
     */
    public function index(RideRequestDataTable $dataTable)
    {
        $pageTitle = __('message.list_form_title',['form' => __('message.riderequest')] );
        $auth_user = authSession();
        $assets = ['datatable'];
        $button = $auth_user->can('dispatch add') ? '<a href="'.route('dispatch.create').'" class="float-right btn btn-sm btn-primary"><i class="fa fa-plus-circle"></i> '. __('message.new_booking'). '</a>' : '';

        return $dataTable->render('global.datatable', compact('pageTitle','button','auth_user'));
    }

    /**
     * Show the form for creating a new resource.
     *
     * @return \Illuminate\Http\Response
     */
    public function create()
    {
        $pageTitle = __('message.add_form_title',[ 'form' => __('message.riderequest')]);
        
        return view('riderequest.form', compact('pageTitle'));
    }

    /**
     * Store a newly created resource in storage.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return \Illuminate\Http\Response
     */
    public function store(Request $request)
    {
        $data = $request->all();

        // Check if the rider has registred a riderequest already
        $rider_exists_riderequest = RideRequest::whereNotIn('status', ['canceled', 'completed'])->where('rider_id', auth()->user()->id)->where('is_schedule', 0)->exists();
         
        if($rider_exists_riderequest) {
            return json_message_response(__('message.rider_already_in_riderequest'), 400);
        }
        
        $coupon_code = $request->coupon_code;

        if( $coupon_code != null ) {
            $coupon = Coupon::where('code', $coupon_code)->first();
            $status = isset($coupon_code) ? 400 : 200;
        
            if($coupon != null) {
                $status = Coupon::isValidCoupon($coupon);
            }
            if( $status != 200 ) {
                $response = couponVerifyResponse($status);
                return json_custom_response($response,$status);
            } else {
                $data['coupon_code'] = $coupon->id;
                $data['coupon_data'] = $coupon;
            }
        }

    
        $service = Service::with('region')->where('id',$request->service_id)->first();
        $data['distance_unit'] = $service->region->distance_unit ?? 'km';

        $data['status'] = 'new_ride_requested';
        
        $result = RideRequest::create($data);

        $message = __('message.save_form', ['form' => __('message.riderequest')]);

        if( $result->status == 'new_ride_requested' ) {

            $history_data = [
                'ride_request_id'   => $result->id,
                'history_type'      => $result->status,
                'ride_request'      => $result,
            ];
            saveRideHistory($history_data);
            $this->acceptDeclinedRideRequest($result,$request->all());
        } else {
            $history_data = [
                'history_type'      => $result->status,
                'ride_request_id'   => $result->id,
                'ride_request'      => $result,
            ];
    
            saveRideHistory($history_data);
        }
        if($request->is('api/*')) {
            $response = [
                'riderequest_id' => $result->id,
                'message' => $message
            ];
            return json_custom_response($response);
		}
 
        return redirect()->route('riderequest.index')->withSuccess($message);
    }

    public function storeApiRideRequest(Request $request)
    {
        $data = $request->all();
        if ($request->start_date && $request->start_time) {
            $startDate = Carbon::parse($request->start_date);
            $startTime = Carbon::createFromTimeString($request->start_time);
            $startDateTime = $startDate->setTimeFromTimeString($startTime->toTimeString());
            $data['start_datetime'] = $startDateTime->format('Y-m-d H:i:s');
        }
        if ($request->end_date && $request->end_time) {
            $endDate = Carbon::parse($request->end_date);
            $endTime = Carbon::createFromTimeString($request->end_time);
            $endDateTime = $endDate->setTimeFromTimeString($endTime->toTimeString());
            $data['end_datetime'] = $endDateTime->format('Y-m-d H:i:s');
        }
    
        //dd($data);
        // Check if the rider has registred a riderequest already
        $rider_exists_riderequest = RideRequest::whereNotIn('status', ['canceled', 'completed','approved'])->where('rider_id', request('rider_id'))->where('is_schedule', 0)->exists();
        
        if($rider_exists_riderequest) {
            return json_custom_response([
                'msg' => __('message.rider_already_in_riderequest'),
                'status' => false,
                'event' => 'validation',
            ]);
        }

       

        $coupon_code = $request->coupon_code;

        if( $coupon_code != null ) {
            $coupon = Coupon::where('code', $coupon_code)->first();
            $status = isset($coupon_code) ? 400 : 200;
        
            if($coupon != null) {
                $status = Coupon::isValidCoupon($coupon);
            }
            if( $status != 200 ) {
                $response = couponVerifyResponse($status);
                return json_custom_response($response,$status);
            } else {
                $data['coupon_code'] = $coupon->id;
                $data['coupon_data'] = $coupon;
            }
        }

        $startLatitude = $request->start_latitude;
        $startLongitude = $request->start_longitude;
        $radius = 50; // Radius in miles 

        $degreesRadius = $radius / 69; // 1 degree latitude ≈ 69 miles

        $minLatitude = $startLatitude - $degreesRadius;
        $maxLatitude = $startLatitude + $degreesRadius;
        $minLongitude = $startLongitude - $degreesRadius;
        $maxLongitude = $startLongitude + $degreesRadius;


        $timezone = 'UTC';
        $rider = User::where('id', request('rider_id'))->first();
        if( $rider != null ) {
            $rider->timezone = $timezone;
            $rider->save();
        }

        $data['datetime'] = Carbon::parse(date('Y-m-d H:i:s'))->setTimezone($timezone)->toDateTimeString();

        if( request()->has('driver_id') && request('driver_id') != null ) {
            $data['riderequest_in_driver_id'] = $data['driver_id'];
            $data['riderequest_in_datetime'] = $data['datetime'];

            unset($data['driver_id']);
        }

        //$data['distance_unit'] = $service->region->distance_unit ?? 'km';
        $data['distance_unit'] = 'km';
        $data['status'] = 'new_ride_requested';
        //$data['service_id'] = $service->id;
        //$data['payment_type'] = 'cash';

        $place_details = mighty_get_distance_matrix(request('start_latitude'), request('start_longitude'), request('end_latitude'), request('end_longitude'));
        // distance in meter
        $dropoff_distance_in_meters = distance_value_from_distance_matrix($place_details);
        $dropoff_time_in_seconds = duration_value_from_distance_matrix($place_details);
        
        $distance_in_unit = 0;
        
        if ($dropoff_distance_in_meters) {
            // Region->distance_unit == km ( convert meter to km )
            $distance_in_unit = $dropoff_distance_in_meters / 1000;
        }
        //$service_data = $service;
        //$service_data['distance_unit'] = $distance_in_unit;

        // caclulate ride
        //$ridefee = calculateRideFares($distance_in_unit, $dropoff_time_in_seconds, $service_data);
        $data['distance'] = $distance_in_unit;
        //$data['addontotal'] = $addonsTotal;

        //$data['total_amount'] = $ridefee['total_amount'] + $addonsTotal;
        $data['total_amount'] = 0;
        $data['duration'] = $dropoff_time_in_seconds/60;
        $result = RideRequest::create($data);

        $bookingDetails = [
            'id' => $result->id,
            'name' => $rider->first_name.' '.$rider->last_name,
            'email' => $rider->email, 
        ];
        
        $settings = AppSetting::select('contact_email')->first();
        $adminEmail = $settings->contact_email;
        if (!is_null($adminEmail)) {
            $bookingDetailsAdmin = [
                'id' => $result->id,
                'name' => $rider->first_name.' '.$rider->last_name,
                'email' => $adminEmail, 
            ]; 
            SendAdminBookingRequestEmail::dispatch($bookingDetailsAdmin); 
        }
        

        $notificationData = [
            'id' => $result->id,
            'type' => 'ride_requested',
            'amount' => $result->total_amount,
            'ride_id' => $result->id,
            'status' => 'pending',
            'subject' => 'Ride Being processed.',
            'message' => 'Your request is currently being processed.' 
        ];
        $_notification = [
            'id' => (string) Str::uuid(), // Generate a UUID in the format you need
            'type' => 'App\Notifications\RideNotification',
            'notifiable_type' => 'App\Models\User',
            'notifiable_id' => request('rider_id'),
            'data' => json_encode($notificationData)
        ];

        Notification::create($_notification);
        SendBookingProcessedEmail::dispatch($bookingDetails); 
        
    
        $message = __('message.save_form', ['form' => __('message.riderequest')]);

        if($result->is_schedule) {
            $rider_data =  [
                'rider_id'          => $result->rider_id,
                'rider_name'        => optional($result->rider)->display_name ?? '',
            ];

            $history_data = [
                'ride_request_id'   => $result->id,
                'history_type'      => $result->status,
                'history_message'   => __('message.ride.new_ride_requested'),
                'datetime'          => date('Y-m-d H:i:s'),
                'history_data'      => json_encode($rider_data),
            ];

            RideRequestHistory::create($history_data);
        } else {
        if( $result->status == 'new_ride_requested' ) {

            $history_data = [
                'ride_request_id'   => $result->id,
                'history_type'      => $result->status,
                'ride_request'      => $result,
            ];
            saveRideHistory($history_data);
            if( $result->riderequest_in_driver_id != null ) {
                $this->notifyDriverForRide($result);
            } else {
                $this->acceptDeclinedRideRequest($result);
            }
            $notify_data = new \stdClass();
            $notify_data->success = true;
            $notify_data->success_type = $result->status;
            $notify_data->success_message = __('message.ride.new_ride_requested');
            $notify_data->result = new RideRequestResource($result);
            dispatch(new NotifyViaMqtt('new_ride_request_'.$result->rider_id, json_encode($notify_data), $result->rider_id));
        } else {
            $history_data = [
                'history_type'      => $result->status,
                'ride_request_id'   => $result->id,
                'ride_request'      => $result,
            ];

            saveRideHistory($history_data);
        }
        }
        return response()->json(['status' => true, 'msg'=> 'Your request is currently being processed. We will get back to you shortly.','data' => $result]);
        
        // return redirect()->route('riderequest.index')->withSuccess($message);
    }
    public function storeApiRideRequestBackup(Request $request)
    {
        $data = $request->all();

        // Check if the rider has registred a riderequest already
        $rider_exists_riderequest = RideRequest::whereNotIn('status', ['canceled', 'completed'])->where('rider_id', request('rider_id'))->where('is_schedule', 0)->exists();
        
        if($rider_exists_riderequest) {
            return json_custom_response([
                'message' => __('message.rider_already_in_riderequest'),
                'status' => false,
                'event' => 'validation',
            ]);
        }

        // Check if the driver in riderequest already
        if( request('driver_id') != null ) {
            $driver_exists_riderequest = RideRequest::whereNotIn('status', ['canceled', 'completed'])->where('driver_id', request('driver_id'))->where('is_schedule', 0)->exists();
            
            if($driver_exists_riderequest) {
                return json_custom_response([
                    'message' => __('message.driver_already_in_riderequest'),
                    'status' => false,
                    'event' => 'validation',
                ]);
            }
        }

        $selectedAddonIds = $request->input('addons');
        // Check if it's a JSON string and decode it if necessary
        if (is_string($selectedAddonIds)) {
            $selectedAddonIds = json_decode($selectedAddonIds, true);
        }

        // Ensure $selectedAddonIds is an array
        $selectedAddonIds = is_array($selectedAddonIds) ? $selectedAddonIds : [];
       
        $addonsTotal = 0;
        $addons = Addon::whereIn('id', $selectedAddonIds)->get();
        if (count($addons) > 0) {
            $data['addons'] = json_encode($selectedAddonIds);
        }
        //dd($data);
        foreach ($addons as $addon) {
            if ($addon->type === 'stairs') {
               $stairsQuantity = $request->input('stairs_quantity', 0);
               $stairsFee = $addon->fee * $stairsQuantity;
               $addonsTotal += $stairsFee;
               $data['stairs_quantity'] = $stairsQuantity;

            } elseif($addon->type === 'medics'){
                $medicsQuantity = $request->input('medics_quantity', 0);
                $medicsFee = $addon->fee * $medicsQuantity;
                $addonsTotal += $medicsFee;
                $data['medics_quantity'] = $medicsQuantity;
            }else{
                $addonsTotal += $addon->fee;
            }

            if ($addon->type === 'covid') {
                $data['covid_19'] = 1;
            }
        }

        $coupon_code = $request->coupon_code;

        if( $coupon_code != null ) {
            $coupon = Coupon::where('code', $coupon_code)->first();
            $status = isset($coupon_code) ? 400 : 200;
        
            if($coupon != null) {
                $status = Coupon::isValidCoupon($coupon);
            }
            if( $status != 200 ) {
                $response = couponVerifyResponse($status);
                return json_custom_response($response,$status);
            } else {
                $data['coupon_code'] = $coupon->id;
                $data['coupon_data'] = $coupon;
            }
        }

        $startLatitude = $request->start_latitude;
        $startLongitude = $request->start_longitude;
        $radius = 50; // Radius in miles 

        $degreesRadius = $radius / 69; // 1 degree latitude ≈ 69 miles

        $minLatitude = $startLatitude - $degreesRadius;
        $maxLatitude = $startLatitude + $degreesRadius;
        $minLongitude = $startLongitude - $degreesRadius;
        $maxLongitude = $startLongitude + $degreesRadius;

       

        $service = Service::with('region')
        ->whereRaw("MBRContains(ST_GeomFromText('POLYGON(($minLongitude $minLatitude, $maxLongitude $minLatitude, $maxLongitude $maxLatitude, $minLongitude $maxLatitude, $minLongitude $minLatitude))'), (select coordinates from regions where id = services.region_id))")
        ->first();
 
        //dd($service); 
        // $service = Service::with('region')->where('id',$request->service_id)->first();

        $timezone = $service->region->timezone ?? 'UTC';
        $rider = User::where('id', request('rider_id'))->first();
        if( $rider != null ) {
            $rider->timezone = $timezone;
            $rider->save();
        }

        $data['datetime'] = Carbon::parse(date('Y-m-d H:i:s'))->setTimezone($timezone)->toDateTimeString();

        if( request()->has('driver_id') && request('driver_id') != null ) {
            $data['riderequest_in_driver_id'] = $data['driver_id'];
            $data['riderequest_in_datetime'] = $data['datetime'];

            unset($data['driver_id']);
        }

        $data['distance_unit'] = $service->region->distance_unit ?? 'km';
        $data['status'] = 'new_ride_requested';
        $data['service_id'] = $service->id;
        $data['payment_type'] = 'cash';

        $place_details = mighty_get_distance_matrix(request('start_latitude'), request('start_longitude'), request('end_latitude'), request('end_longitude'));
        // distance in meter
        $dropoff_distance_in_meters = distance_value_from_distance_matrix($place_details);
        $dropoff_time_in_seconds = duration_value_from_distance_matrix($place_details);
        
        $distance_in_unit = 0;
        
        if ($dropoff_distance_in_meters) {
            // Region->distance_unit == km ( convert meter to km )
            $distance_in_unit = $dropoff_distance_in_meters / 1000;
        }
        $service_data = $service;
        $service_data['distance_unit'] = $distance_in_unit;

        // caclulate ride
        $ridefee = calculateRideFares($distance_in_unit, $dropoff_time_in_seconds, $service_data);
        $data['distance'] = $distance_in_unit;
        $data['addontotal'] = $addonsTotal;

        $data['total_amount'] = $ridefee['total_amount'] + $addonsTotal;
        $data['duration'] = $dropoff_time_in_seconds/60;
        $result = RideRequest::create($data);

        $message = __('message.save_form', ['form' => __('message.riderequest')]);

        if($result->is_schedule) {
            $rider_data =  [
                'rider_id'          => $result->rider_id,
                'rider_name'        => optional($result->rider)->display_name ?? '',
            ];

            $history_data = [
                'ride_request_id'   => $result->id,
                'history_type'      => $result->status,
                'history_message'   => __('message.ride.new_ride_requested'),
                'datetime'          => date('Y-m-d H:i:s'),
                'history_data'      => json_encode($rider_data),
            ];

            RideRequestHistory::create($history_data);
        } else {
        if( $result->status == 'new_ride_requested' ) {

            $history_data = [
                'ride_request_id'   => $result->id,
                'history_type'      => $result->status,
                'ride_request'      => $result,
            ];
            saveRideHistory($history_data);
            if( $result->riderequest_in_driver_id != null ) {
                $this->notifyDriverForRide($result);
            } else {
                $this->acceptDeclinedRideRequest($result);
            }
            $notify_data = new \stdClass();
            $notify_data->success = true;
            $notify_data->success_type = $result->status;
            $notify_data->success_message = __('message.ride.new_ride_requested');
            $notify_data->result = new RideRequestResource($result);
            dispatch(new NotifyViaMqtt('new_ride_request_'.$result->rider_id, json_encode($notify_data), $result->rider_id));
        } else {
            $history_data = [
                'history_type'      => $result->status,
                'ride_request_id'   => $result->id,
                'ride_request'      => $result,
            ];

            saveRideHistory($history_data);
        }
        }
        return response()->json(['status' => true, 'data' => $result]);
        
        // return redirect()->route('riderequest.index')->withSuccess($message);
    }




    // public function storeApiRideRequest(Request $request)
    // {
    //     $data = $request->all();

    //     // Check if the rider has registred a riderequest already
    //     $rider_exists_riderequest = RideRequest::whereNotIn('status', ['canceled', 'completed'])->where('rider_id', auth()->user()->id)->where('is_schedule', 0)->exists();
         
    //     if($rider_exists_riderequest) {
    //         return json_message_response(__('message.rider_already_in_riderequest'), 400);
    //     }
        
    //     $coupon_code = $request->coupon_code;

    //     if( $coupon_code != null ) {
    //         $coupon = Coupon::where('code', $coupon_code)->first();
    //         $status = isset($coupon_code) ? 400 : 200;
        
    //         if($coupon != null) {
    //             $status = Coupon::isValidCoupon($coupon);
    //         }
    //         if( $status != 200 ) {
    //             $response = couponVerifyResponse($status);
    //             return json_custom_response($response,$status);
    //         } else {
    //             $data['coupon_code'] = $coupon->id;
    //             $data['coupon_data'] = $coupon;
    //         }
    //     }

    //     if($request->has('ride_type')){
    //         $data['ride_type'] = $request->ride_type;
    //     }
    //     if($request->has('start_date')){
    //         $data['start_datatime'] = $request->start_date.' '.$request->start_time;
    //     }
    //     if($request->has('end_date')){
    //         $data['end_datetime'] = $request->end_date.' '.$request->end_time;
    //     }
    //     if($request->has('ambulance_count')){
    //         $data['ambulance_count'] = $request->ambulance_count;
    //     }
    //     if($request->has('event_id')){
    //         $data['event_id'] = $request->event_id;
    //     }
    //     if($request->has('event_name')){
    //         $data['event_name'] = $request->event_name;
    //     }

    //    $startLatitude = $request->start_latitude;
    //     $startLongitude = $request->start_longitude;
    //     $radius = 50; // Radius in miles

    //     $degreesRadius = $radius / 69; // 1 degree latitude ≈ 69 miles

    //     $minLatitude = $startLatitude - $degreesRadius;
    //     $maxLatitude = $startLatitude + $degreesRadius;
    //     $minLongitude = $startLongitude - $degreesRadius;
    //     $maxLongitude = $startLongitude + $degreesRadius;

    //     $service = Service::with('region')
    //     ->whereRaw("MBRContains(ST_GeomFromText('POLYGON(($minLongitude $minLatitude, $maxLongitude $minLatitude, $maxLongitude $maxLatitude, $minLongitude $maxLatitude, $minLongitude $minLatitude))'), (select coordinates from regions where id = services.region_id))")
    //     ->first();


 
    //     // $service = Service::with('region')->where('id',$request->service_id)->first();
        
    //     $data['distance_unit'] = $service->region->distance_unit ?? 'km';
    //     $data['service_id'] = $service->id;
    //     $data['driver_id'] = 3;

    //     $data['status'] = 'new_ride_requested';
    //     $data['rider_id'] = auth()->user()->id;
    //     $data['end_latitude'] = 18.164390414625572;
    //     $data['end_longitude'] = -77.49065537186488;
    //     $data['end_address'] = 'Christiana Health Centre';
    //     $data['hospital'] = 'Christiana Health Centre';
        
    //     $result = RideRequest::create($data);

    //     $message = __('message.save_form', ['form' => __('message.riderequest')]);

    //     if( $result->status == 'new_ride_requested' ) {

    //         $history_data = [
    //             'ride_request_id'   => $result->id,
    //             'history_type'      => $result->status,
    //             'ride_request'      => $result,
    //         ];
    //         saveRideHistory($history_data);
    //         $this->acceptDeclinedRideRequest($result,$request->all());
    //     } else {
    //         $history_data = [
    //             'history_type'      => $result->status,
    //             'ride_request_id'   => $result->id,
    //             'ride_request'      => $result,
    //         ];
    
    //         saveRideHistory($history_data);
    //     }
    //     if($request->is('api/*')) {
    //         $response = [
    //             'riderequest_id' => $result->id,
    //             'message' => $message
    //         ];
    //         return json_custom_response($response);
    //     }
 
    //     return redirect()->route('riderequest.index')->withSuccess($message);
    // }
    public function cancelRideRequest(Request $request)
    {
        $riderequest = RideRequest::find($request->ride_id);

        if($riderequest == null) {
            $message = __('message.not_found_entry', ['name' => __('message.riderequest')]);
            return json_message_response($message);
        }
        $rideDetails = $riderequest->update([
            'status' => 'canceled',                            
            'payment_type' => null,                           
            'cancel_by' => 'rider',                            
        ]);

        $notificationData = [
            'id' => $riderequest->id,
            'type' => 'canceled',
            'amount' => $riderequest->total_amount,
            'ride_id' => $riderequest->id,
            'status' => 'canceled',
            'subject' => 'Ride Request Canceled.',
            'message' => 'Your request is Canceled.',
        ];
        $_notification = [
            'id' => (string) Str::uuid(),
            'type' => 'App\Notifications\RideNotification',
            'notifiable_type' => 'App\Models\User',
            'notifiable_id' => $riderequest->rider_id,
            'data' => json_encode($notificationData)
        ];
        Notification::create($_notification);

        $rider_data =  [
            'rider_id'          => $riderequest->rider_id,
            'rider_name'        => optional($riderequest->rider)->display_name ?? '',
        ];
        $history_data = [
            'ride_request_id'   => $riderequest->id,
            'history_type'      => 'ride_canceled',
            'history_message'   => 'Rider canceled the ride request',
            'datetime'          => date('Y-m-d H:i:s'),
            'history_data'      => json_encode($rider_data),
        ];
        RideRequestHistory::create($history_data);
        Payment::where('ride_request_id',$riderequest->id)->update([
            'payment_status' => 'failed'
        ]);
        return response()->json(['msg' => 'Canceled successfuly', 'success' => true, 'data' => $riderequest], 200);

    }
    
    public function acceptRideRequest(Request $request)
    {
        $riderequest = RideRequest::find($request->id);

        if($riderequest == null) {
            $message = __('message.not_found_entry', ['name' => __('message.riderequest')]);
            return json_message_response($message);
        }

        if( $riderequest->status == 'accepted' ) {
            $message = __('message.not_found_entry', ['name' => __('message.riderequest')]);
            return json_message_response($message,400);
        }
        if( request()->has('is_accept') && request('is_accept') == 1 ) {
            $riderequest->driver_id = request('driver_id');
            $riderequest->status = 'accepted';
            $riderequest->max_time_for_find_driver_for_ride_request = 0;
            $riderequest->otp = rand(1000, 9999);
            $riderequest->riderequest_in_driver_id = null;
            $riderequest->riderequest_in_datetime = null;
            $riderequest->save();
            $result = $riderequest;

            $history_data = [
                'history_type'      => 'accepted',
                'ride_request_id'   => $result->id,
                'ride_request'      => $result,
            ];
    
            saveRideHistory($history_data);
            $riderequest->driver->update(['is_available' => 0]);
        } else {
            $result = $this->acceptDeclinedRideRequest($riderequest, $request->all());
        }

        $message = __('message.updated');
        if( $result->driver_id == null ) {
            $message = __('message.save_form',[ 'form' => __('message.riderequest') ] );
        }
        if($request->is('api/*')) {
            $response = [
                'ride_request_id' => $result->id,
                'message' => $message
            ];
            return json_custom_response($response);
		}
    }

    /**
     * Display the specified resource.
     *
     * @param  int  $id
     * @return \Illuminate\Http\Response
     */
    public function show($id)
    {
        if (!auth()->user()->can('ambulance request show')) {
            abort(403, __('message.action_is_unauthorized'));
        }
        $pageTitle = __('message.add_form_title',[ 'form' => __('message.riderequest')]);
        $data = RideRequest::findOrFail($id);
        //dd($data );
        $addonIds = json_decode($data->addons, true);
        
        $addons = [];
        if ($addonIds) {
            $addons = Addon::whereIn('id', $addonIds)->get();
        }
        
        if( $data != null ) {
            $auth_user = auth()->user();
            if (count($auth_user->unreadNotifications) > 0) {
                $auth_user->unreadNotifications->where('data.type','!=', 'complaintcomment')->where('data.id', $id)->markAsRead();
            }
        }
        return view('riderequest.show', compact('data','addons'));
    }

    /**
     * Show the form for editing the specified resource.
     *
     * @param  int  $id
     * @return \Illuminate\Http\Response
     */
    public function edit($id)
    {
        $assets = ['map_place'];

        $pageTitle = __('message.update_form_title',[ 'form' => __('message.riderequest')]);
        $data = RideRequest::findOrFail($id);
        $auth_user = auth()->user();
        $button = $auth_user->can('ambulance request list') ? '<a href="'.route('riderequest.index').'" class="float-right btn btn-sm btn-primary">'.__('message.list_form_title',['form' => __('message.riderequest')]).'</a>' : '';
        $ambulances = User::where('user_type','driver')->where('status', 'active')->orderBy('id','desc')->get();
        return view('riderequest.form', compact('data', 'pageTitle', 'id','assets','button','ambulances'));
    }

    /**
     * Update the specified resource in storage.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  int  $id
     * @return \Illuminate\Http\Response
     */

    function getAccessToken($service_account_file) {
        $credentials = json_decode(file_get_contents($service_account_file), true);
        
        $jwt_header = base64_encode(json_encode([
            'alg' => 'RS256',
            'typ' => 'JWT'
        ]));
        
        $now = time();
        $jwt_claim = base64_encode(json_encode([
            'iss' => $credentials['client_email'],
            'scope' => 'https://www.googleapis.com/auth/firebase.messaging',
            'aud' => 'https://oauth2.googleapis.com/token',
            'exp' => $now + 3600,
            'iat' => $now
        ]));
        
        $signature = '';
        openssl_sign(
            $jwt_header . '.' . $jwt_claim,
            $signature,
            $credentials['private_key'],
            'SHA256'
        );
        $jwt_signature = base64_encode($signature);
        
        $jwt = $jwt_header . '.' . $jwt_claim . '.' . $jwt_signature;
        
        $ch = curl_init('https://oauth2.googleapis.com/token');
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_POST, true);
        curl_setopt($ch, CURLOPT_POSTFIELDS, http_build_query([
            'grant_type' => 'urn:ietf:params:oauth:grant-type:jwt-bearer',
            'assertion' => $jwt
        ]));
        
        $response = curl_exec($ch);
        curl_close($ch);
        
        $data = json_decode($response, true);
        return $data['access_token'];
    }
    function sendFCMNotification($project_id, $access_token, $device_token, $title, $body, $data = []) {
        $url = "https://fcm.googleapis.com/v1/projects/{$project_id}/messages:send";
        $headers = [
            'Authorization: Bearer ' . $access_token,
            'Content-Type: application/json'
        ];
        
        $message = [
            'message' => [
                'token' => $device_token,
                'notification' => [
                    'title' => $title,
                    'body' => $body
                ]
            ]
        ];
        
        if (!empty($data)) {
            $message['message']['data'] = $data;
        }
        
        $ch = curl_init($url);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_POST, true);
        curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);
        curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($message));
        
        $response = curl_exec($ch);
        curl_close($ch);
        
        return $response;
    }

    public function updateAdminRideRequest(RideRequestRequest $request)
    {

        $service_account_file = public_path('ambulance-73dcc-firebase-adminsdk-zu3q7-cc2728cde7.json');
        $project_id = 'ambulance-73dcc';
        $access_token = $this->getAccessToken($service_account_file);
        
        $id = $request->id;
        $riderequest = RideRequest::findOrFail($id);
        $data = $request->all();
        $data['status'] = 'approved';
        $riderequest->fill($data)->update();
        $reciever = User::find($riderequest->rider_id);
        //dd($riderequest);
        if($reciever){

            $bookingDetails = [
                'id' => $id,
                'name' => $reciever->first_name.' '.$reciever->last_name,
                'email' => $reciever->email, 
                'total_amount' => $riderequest->total_amount, 
            ];   
            
            $notificationData = [
                'id' => $riderequest->id,
                'type' => 'approved',
                'amount' => $riderequest->total_amount,
                'ride_id' => $riderequest->id,
                'status' => 'approved',
                'subject' => 'Ride Request Approved.',
                'message' => 'Your request is approved. The total amount is ' . number_format($riderequest->total_amount, 2) . '.', // Add total amount to the message
            ];
            $_notification = [
                'id' => (string) Str::uuid(),
                'type' => 'App\Notifications\RideNotification',
                'notifiable_type' => 'App\Models\User',
                'notifiable_id' => $reciever->id,
                'data' => json_encode($notificationData)
            ];
            Notification::create($_notification);

            SendBookingConfirmEmail::dispatch($bookingDetails); 

            $title = 'Request Approved';
            $body = 'Hi '.$reciever->first_name.' ' .$reciever->last_name .' , You request is approved';
            $url = 'https://aamlgroup.com';
            
            $data = [
                //'riderequest' => $riderequest,
                'time' => \Carbon\Carbon::now(),
                'amount' => (string)$riderequest->total_amount,
                'ride_id' => (string)$riderequest->id,
                'status' => 'approved'
            ]; 
            $device_token = $reciever->fcm_last_login_device_token;

            if (!empty($device_token)) {
                //$device_token = 'dsfasdfasdfsaf';
                $response = $this->sendFCMNotification($project_id, $access_token, $device_token, $title, $body, $data); 

                if (isset($response['error'])) {
                    \Log::error('FCM Notification Error: ' . $response['error']);
                }
            } else {
                \Log::warning('No valid FCM token for user: ' . $reciever->id);
            }

            $rider_data =  [
                'rider_id'          => $riderequest->rider_id,
                'rider_name'        => optional($riderequest->rider)->display_name ?? '',
            ];
            $history_data = [
                'ride_request_id'   => $riderequest->id,
                'history_type'      => 'ride_approved',
                'history_message'   => 'Admin approved the ride request with amount $'.number_format($riderequest->total_amount, 2).'',
                'datetime'          => date('Y-m-d H:i:s'),
                'history_data'      => json_encode($rider_data),
            ];
            RideRequestHistory::create($history_data);

            $payment_data = [
                'rider_id'          => $riderequest->rider_id,
                'ride_request_id'   => $riderequest->id,
                'datetime'          => date('Y-m-d H:i:s'),
                'payment_status'    => 'pending',
                'total_amount'      => $riderequest->total_amount, // discount
            ];
            Payment::create($payment_data);
        }
        if(auth()->check()){
            return redirect()->route('riderequest.index')->withSuccess(__('message.update_form',['form' => __('message.riderequest')]));
        }
        return redirect()->back()->withSuccess(__('message.update_form',['form' => __('message.riderequest') ] ));
    }


    public function update(RideRequestRequest $request, $id)
    {
        
        $riderequest = RideRequest::findOrFail($id);

        if( $request->has('otp') ) {
            if($riderequest->otp != $request->otp) {
                return json_message_response(__('message.otp_invalid'), 400);
            }
        }
        // RideRequest data...
        $riderequest->fill($request->all())->update();
        $message = __('message.update_form',[ 'form' => __('message.riderequest') ] );
        if($riderequest->status == 'new_ride_requested') {
            if($riderequest->riderequest_in_driver_id == null) {
                $this->acceptDeclinedRideRequest($riderequest, $request->all());
            }
            if($request->is('api/*')) {
                return json_message_response($message);
            }
        }
        $payment = Payment::where('ride_request_id',$id)->first();

        if( $request->has('is_change_payment_type') && request('is_change_payment_type') == 1 )
        {
            $payment->update(['payment_type' => request('payment_type')]);

            $message = __('message.change_payment_type');
            $notify_data = new \stdClass();
            $notify_data->success = true;
            $notify_data->success_type = 'change_payment_type';
            $notify_data->success_message = $message;
            $notify_data->result = new RideRequestResource($riderequest);
            
            dispatch(new NotifyViaMqtt('ride_request_status_'.$riderequest->driver_id, json_encode($notify_data)));

            return json_message_response($message);
        }
        
        $history_data = [
            'history_type'      => request('status'),
            'ride_request_id'   => $id,
            'ride_request'      => $riderequest,
        ];

        saveRideHistory($history_data);

        if($request->is('api/*')) {
            return json_message_response($message);
		}
        
        if(auth()->check()){
            return redirect()->route('riderequest.index')->withSuccess(__('message.update_form',['form' => __('message.riderequest')]));
        }
        
        return redirect()->back()->withSuccess(__('message.update_form',['form' => __('message.riderequest') ] ));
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
            return redirect()->route('riderequest.index')->withErrors($message);
        }
        $riderequest = RideRequest::find($id);
        $status = 'errors';
        $message = __('message.not_found_entry', ['name' => __('message.riderequest')]);

        if($riderequest != '') {
            $search = "id".'":'.$id;
            Notification::where('data','like',"%{$search}%")->delete();
            $riderequest->delete();
            $status = 'success';
            $message = __('message.delete_form', ['form' => __('message.riderequest')]);
        }

        if(request()->is('api/*')){
            return json_message_response( $message );
        }

        if(request()->ajax()) {
            return response()->json(['status' => true, 'message' => $message ]);
        }

        return redirect()->back()->with($status,$message);
    }
}
