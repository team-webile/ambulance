<x-master-layout :assets="$assets ?? []">
    <style>
        .switch {
    position: relative;
    display: inline-block;
    width: 34px;
    height: 20px;
    margin-left: 10px; /* Space between label and switch */
}

/* Hide default HTML checkbox */
.switch input {
    opacity: 0;
    width: 0;
    height: 0;
}

/* The slider */
.slider {
    position: absolute;
    cursor: pointer;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: #ccc;
    transition: .4s;
    border-radius: 20px; /* Rounded corners */
}

/* The slider before the check is activated */
.slider:before {
    position: absolute;
    content: "";
    height: 12px;
    width: 12px;
    left: 4px;
    bottom: 4px;
    background-color: white;
    transition: .4s;
    border-radius: 50%; /* Rounded switch */
}

/* Change background color when checked */
input:checked + .slider {
    background-color: #2196F3;
}

/* Move the slider when checked */
input:checked + .slider:before {
    transform: translateX(14px);
}
    </style>
    <div>
        <?php $id = $id ?? null;?>
        @if(isset($id))
            {!! Form::model($data, ['route' => ['update.ride.request'], 'method' => 'post' ]) !!}
        @else
            {!! Form::open(['route' => ['update.ride.request'], 'method' => 'post', 'data-toggle'=>'validator' ]) !!}
        @endif
        <div class="row">
            <div class="col-lg-5">
                <div class="card">
                    <div class="card-header d-flex justify-content-between">
                        <div class="header-title">
                            <h4 class="card-title">Update Request</h4>
                        </div>
                        <a id="removeMarkersBtn" class="d-none">remove</a>
                        <?php echo $button; ?>
                    </div>

                    <div class="card-body">
                        <div class="new-user-info">
                            <div class="row">
                                <input type="hidden" name="id" id="id" value="{{$id}}">
                                <div class="form-group col-md-12">
                                    <label for="rider_id" class="form-control-label">Rider <span class="text-danger">*</span></label>
                                    <select name="rider_id" class="form-control select2" data-placeholder="Select Rider" required>
                                        <option value="{{ optional($data->rider)->id ?? '' }}">{{ optional($data->rider)->display_name ?? '' }}</option>
                                    </select>
                                </div>

                                <div class="form-group col-md-12">
                                    <label for="start_address" class="form-control-label">Start Address <span class="text-danger">*</span></label>
                                    <input type="text" name="start_address" id="start_address" class="form-control" readonly placeholder="Enter Start Address" value="{{ $data->start_address }}" required>
                                    <input type="hidden" name="start_latitude" id="start_latitude" value="{{$data->start_latitude}}">
                                     <input type="hidden" name="start_longitude" id="start_longitude" value="{{$data->start_longitude}}">
                                </div>


                                <!-- @if($data->ride_type == 'training') -->
                                 <!-- @endif -->
                                <div class="form-group col-md-12">
                                    <label for="start_address" class="form-control-label">End Address <span class="text-danger">*</span></label>
                                    <input type="text" name="end_address" id="end_address" class="form-control" placeholder="Enter Start Address" @if($data->ride_type != 'training') readonly @endif value="{{ $data->end_address }}" required >
                                </div>
                                
                                
                                <input type="hidden" name="end_latitude" id="end_latitude" value="{{$data->end_latitude}}">
                                <input type="hidden" name="end_longitude" id="end_longitude" value="{{$data->end_longitude}}">
                                <div class="form-group col-md-12">
                                    <label for="driver_id" class="form-control-label">Ambulance <span class="text-danger">*</span></label>
                                    <select name="driver_id" id="driver_id"  class="form-control select2js driver" data-placeholder="Select Ambulance" required  @if(!is_null($data->payment_type) && $data->total_amount != 0) disabled @endif> 
                                        <option value=''>Select Ambulance</option>
                                        @foreach($ambulances as $item)
                                            <option {{ (isset($data->driver_id) && $data->driver_id == $item->id) ? 'selected' : '' }} value="{{ $item->id }}" data-serviceid={{$item->service_id}}>{{ $item->first_name.' '. $item->last_name}}</option>
                                        @endforeach
                                    </select>
                                </div>
                                <input type="hidden" name="service_id" id="service_id" value="{{$data->service_id}}">

                                <div class="form-group col-md-12">
                                    <label for="start_address" class="form-control-label">Price <span class="text-danger">*</span></label>
                                    <input type="number" name="total_amount" id="total_amount" class="form-control" placeholder="Enter Price" value="{{$data->total_amount}}" required @if(!is_null($data->payment_type) && $data->total_amount != 0) readonly @endif>
                                </div>

                               
                                @if($data->ride_type === 'patient_pickup')
                                    <div class="form-group col-md-12 mb-1 d-flex justify-content-between align-items-center">
                                        <label class="mb-1">Greater than 250 pounds  
                                        </label>
                                        <label class="switch mb-1">
                                            <input type="checkbox" name="patient_over_250" id="patient_over_250" {{ $data->patient_over_250 ? 'checked' : '' }} disabled>
                                            <span class="slider round"></span>
                                        </label>
                                    </div>
                                    <div class="form-group col-md-12 mb-1 d-flex justify-content-between align-items-center">
                                        <label >Require oxygen 
                                        </label>
                                        <label class="switch mb-1">
                                            <input type="checkbox" name="require_oxygen" id="require_oxygen" {{ $data->requires_oxygen ? 'checked' : '' }} disabled>
                                            <span class="slider round"></span>
                                        </label>
                                    </div>
                                    <div class="form-group col-md-12 mb-1 d-flex justify-content-between align-items-center">
                                        <label class="mb-1">More than ten steps
                                        </label>
                                        <label class="switch mb-1">
                                            <input type="checkbox" name="more_than_10_steps" id="more_than_10_steps" {{ $data->more_than_10_steps ? 'checked' : '' }} disabled>
                                            <span class="slider round"></span>
                                        </label>
                                    </div>
                                @elseif($data->ride_type === 'event')
                                    
                                    <div class="form-group col-md-12 mb-1 d-flex justify-content-between align-items-center">
                                        <label class="mb-1">Public Holiday
                                        </label>
                                        <label class="switch mb-1">
                                            <input type="checkbox" name="public_holiday" id="public_holiday" {{ $data->public_holiday ? 'checked' : '' }} disabled>
                                            <span class="slider round"></span>
                                        </label>
                                    </div>
                                    
                                    <div class="form-group col-md-12 mb-1 d-flex justify-content-between align-items-center">
                                        <label class="mb-1">Ambulance required to trail
                                        </label>
                                        <label class="switch mb-1">
                                            <input type="checkbox" name="ambulance_required_trail" id="ambulance_required_trail" {{ $data->ambulance_trail ? 'checked' : '' }} disabled>
                                            <span class="slider round"></span>
                                        </label>
                                    </div>
                                    <div class="form-group col-md-12 mb-1 d-flex justify-content-between align-items-center"> 
                                        <label class="mb-1">Duration of the event
                                        </label>
                                        <label class="">
                                            <span class="">{{ $data->event_duration }} {{ $data->event_duration == 1 ? 'hour' : 'hours' }}</span>
                                        </label>
                                        
                                    </div>
                                    <div class="form-group col-md-12 mb-1 d-flex justify-content-between align-items-center"> 
                                        <label class="mb-1">Persons Expected
                                        </label>
                                        <label class="">
                                            <span class="">{{$data->expected_persons}}</span>
                                        </label>
                                    </div>
                                @elseif($data->ride_type === 'training')
                                    <div class="form-group col-md-12 mb-1 d-flex justify-content-between align-items-center">
                                        <label class="mb-1">Persons Expected
                                        </label>
                                        <label class="">
                                            <span class="">{{$data->expected_persons}}</span>
                                        </label>
                                    </div>
                                @endif
                            </div>

                            <hr>
                            @if($data->status != 'canceled')
                                @if(is_null($data->payment_type) && $data->total_amount == 0) 
                                    
                                    {{ Form::submit( __('Confirm Request'), [ 'class'=> 'btn btn-md btn-primary float-right' ] ) }} 
                                @endif      
                            @endif
                            
                        </div>
                    </div>
                </div>
            </div>
 
            <div class="col-lg-7">
                <div id="map" style="height: 645px;width: 100%;border: 4px solid #d1d1d1;"></div>
            </div>
        </div>
        {!! Form::close() !!}


        
    </div>

    @section('bottom_script')
    
    
    <script>
        $(document).ready(function() {
            $('#driver_id').change(function() {
                // Get the selected option
                var selectedOption = $(this).find('option:selected');
                
                // Get the data-serviceid from the selected option
                var serviceId = selectedOption.data('serviceid');
                // Update the hidden input field
                $('#service_id').val(serviceId);
            });
        });

        function initMap() {
            const startLatLng = {
                lat: parseFloat(document.getElementById('start_latitude').value),
                lng: parseFloat(document.getElementById('start_longitude').value)
            };

            // Initialize the map with the starting point
            map = new google.maps.Map(document.getElementById('map'), {
                center: startLatLng,
                zoom: 6,
            });

            // Add marker for the start point
            startMarker = new google.maps.Marker({
                position: startLatLng,
                map: map,
                label: 'A',
                title: 'Starting Point'
            });

            directionsService = new google.maps.DirectionsService();
            directionsRenderer = new google.maps.DirectionsRenderer({
                suppressMarkers: true  // Prevents automatic markers
            });
            directionsRenderer.setMap(map);

            // Initialize Places Autocomplete for end_address input
            const endAddressInput = document.getElementById('end_address');
            const autocomplete = new google.maps.places.Autocomplete(endAddressInput);
            autocomplete.setFields(['geometry', 'formatted_address']);

            // When the user selects an address from the autocomplete suggestions
            autocomplete.addListener('place_changed', function () {
                const place = autocomplete.getPlace();

                if (!place.geometry) {
                    alert("No details available for the selected address.");
                    return;
                }

                const endLatLng = {
                    lat: place.geometry.location.lat(),
                    lng: place.geometry.location.lng()
                };

                // Update the hidden fields with latitude and longitude
                document.getElementById('end_latitude').value = endLatLng.lat;
                document.getElementById('end_longitude').value = endLatLng.lng;

                // Add or update the end marker
                if (typeof endMarker === 'undefined') {
                    endMarker = new google.maps.Marker({
                        position: endLatLng,
                        map: map,
                        label: 'B',
                        title: 'End Point'
                    });
                } else {
                    endMarker.setPosition(endLatLng);
                }

                // Center the map on the new location and recalculate route
                map.setCenter(endLatLng);
                calculateAndDisplayRoute(startLatLng, endLatLng);
            });

            // If end_latitude and end_longitude already exist, place the marker and route
            const endLat = document.getElementById('end_latitude').value;
            const endLng = document.getElementById('end_longitude').value;

            if (endLat && endLng) {
                const endLatLng = { lat: parseFloat(endLat), lng: parseFloat(endLng) };
                endMarker = new google.maps.Marker({
                    position: endLatLng,
                    map: map,
                    label: 'B',
                    title: 'End Point'
                });
                calculateAndDisplayRoute(startLatLng, endLatLng);
            }
        }

        // Function to calculate and display the route
        function calculateAndDisplayRoute(startLatLng, endLatLng) {
            directionsService.route({
                origin: startLatLng,
                destination: endLatLng,
                travelMode: google.maps.TravelMode.DRIVING, // You can switch to TRANSIT or other modes here
            }, function (response, status) {
                if (status === 'OK') {
                    directionsRenderer.setDirections(response);
                } else {
                    alert('Could not display route due to: ' + status);
                }
            });
        }

        // Load the map when the window loads
        window.onload = function () {
            initMap();
        };

    </script>



       
    @endsection
</x-master-layout>
