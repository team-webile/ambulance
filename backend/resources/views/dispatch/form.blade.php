<x-master-layout :assets="$assets ?? []">
    <div>
        <?php $id = $id ?? null;?>
        @if(isset($id))
            {!! Form::model($data, ['route' => ['dispatch.update', $id], 'method' => 'patch', 'data-toggle'=>'validator' ]) !!}
        @else
            {!! Form::open(['route' => ['dispatch.store'], 'method' => 'post', 'data-toggle'=>'validator' ]) !!}
        @endif
        <div class="row">
            <div class="col-lg-4">
                <div class="card">
                    <div class="card-header d-flex justify-content-between">
                        <div class="header-title">
                            <h4 class="card-title">{{ $pageTitle }}</h4>
                        </div>
                        <a id="removeMarkersBtn" class="d-none">remove</a>
                        <?php echo $button; ?>
                    </div>

                    <div class="card-body">
                        <div class="new-user-info">
                            <div class="row">
                                {{ Form::hidden('start_latitude', null, [ 'id' => 'start_latitude'] ) }}
                                {{ Form::hidden('start_longitude', null, [ 'id' => 'start_longitude']) }}
                                {{ Form::hidden('end_latitude', null, [ 'id' => 'end_latitude'] ) }}
                                {{ Form::hidden('end_longitude', null, [ 'id' => 'end_longitude']) }}
                                <!-- <div class="form-group col-md-12">
                                    {{ Form::label('rider_id', __('message.rider').' <span class="text-danger">*</span>', ['class' => 'form-control-label'], false) }}
                                    {{ Form::select('rider_id', isset($id) ? [ optional($data->rider)->id => optional($data->rider)->display_name ] : [] , old('rider_id') , [
                                            'ajaxurl' => route('ajax-list', [ 'type' => 'rider' ]),
                                            'class' =>'form-control select2',
                                            'data-placeholder' => __('message.select_field', [ 'name' => __('message.rider') ]),
                                            'required'
                                        ])
                                    }}
                                </div> -->
                                <div class="form-group col-md-12">
                                    {{ Form::label('rider_id', __('message.rider').' <span class="text-danger">*</span>', ['class' => 'form-control-label'], false) }}
                                    <button type="button" class="btn btn-primary btn-sm float-right" style="margin-top:-7px;" id="addRiderButton" data-toggle="modal" data-target="#riderModal">
                                        Add new rider
                                    </button>
                                    {{ Form::select('rider_id', isset($id) ? [ optional($data->rider)->id => optional($data->rider)->display_name ] : [] , old('rider_id') , [
                                            'ajaxurl' => route('ajax-list', [ 'type' => 'rider' ]),
                                            'class' =>'form-control select2',
                                            'data-placeholder' => __('message.select_field', [ 'name' => __('message.rider') ]),
                                            'required'
                                        ])
                                    }}
                                </div>
                                <div class="form-group col-md-12">
                                    {{ Form::label('start_address', __('message.start_address').' <span class="text-danger">*</span>',['class' => 'form-control-label'], false) }}
                                    {{ Form::text('start_address', old('start_address'),[ 'placeholder' => __('message.start_address'),'class' =>'form-control', 'required']) }}
                                </div>

                                <div class="form-group col-md-12"> 
                                    {{ Form::label('end_address', __('message.end_address').' <span class="text-danger">*</span>',['class' => 'form-control-label'], false) }}

                                    <div class="">
                                    {{ Form::text('end_address', old('end_address'),[ 'placeholder' => __('message.end_address'),'class' =>'form-control', 'required']) }}
                                    </div>
                                    <!-- <select class="form-control select2" required="" id="hospital" name="hospital"></select> -->
                                </div>

                                <!-- <div class="form-group col-md-12">
                                    {{ Form::label('service_id', __('message.service').' <span class="text-danger">*</span>', ['class' => 'form-control-label'], false) }}
                                    <a class="float-right serviceList" href="javascript:void(0)"><i class="ri-refresh-line"></i></a>
                                    {{ Form::select('service_id', isset($id) ? [ optional($data->service)->id => optional($data->service)->display_name ] : [] , old('service_id') , [
                                            'class' => 'select2js form-group service',
                                            'required',
                                            'data-placeholder' => __('message.select_name',[ 'select' => __('message.service') ]),
                                        ])
                                    }}
                                </div> -->

                                <!-- <div class="form-group col-md-12">
                                    {{ Form::label('driver_id', __('message.ambulance'), ['class' => 'form-control-label'], false) }}
                                    <a class="float-right driverList" href="#"><i class="ri-refresh-line"></i></a>
                                    {{ Form::select('driver_id', isset($id) ? [ optional($data->driver)->id => optional($data->driver)->display_name ] : [] , old('driver_id') , [
                                            'class' => 'select2js form-group driver',
                                            'data-placeholder' => __('message.select_name',[ 'select' => __('message.ambulance') ]),
                                        ])
                                    }}
                                </div>  -->
                                <div class="form-group col-md-12">
                                    {{ Form::label('driver_id', __('message.ambulance'), ['class' => 'form-control-label'], false) }}
                                    <a class="float-right driverList" href="#"><i class="ri-refresh-line"></i></a>
                                    
                                    <select name="driver_id" id="driver_id" class="select2js form-group" data-placeholder="{{ __('message.select_name', ['select' => __('message.ambulance')]) }}">
                                        <option value="">{{ __('message.select_name', ['select' => __('message.ambulance')]) }}</option>
                                        @foreach($ambulances as $ambulance)
                                            <option value="{{ $ambulance->id }}" data-serviceid={{$ambulance->service_id}}>{{ $ambulance->first_name . ' ' . $ambulance->last_name }}</option>
                                        @endforeach
                                    </select>
                                </div>
                                <div class="form-group col-md-12">
                                    <label for="start_address" class="form-control-label">Price <span class="text-danger">*</span></label>
                                    <input type="number" name="total_amount" id="total_amount" class="form-control" placeholder="Enter Price" value="" required>
                                </div>
                                <input type="hidden" name="service_id" id="service_id" value="">
                                <div class="form-group col-md-12">
                                    {{ Form::label('addons', __('message.addons'), ['class' => 'form-control-label']) }}
                                    <div class="form-check">
                                        <input class="form-check-input" type="checkbox" name="patient_over_250" value="1" id="patient_over_250">
                                        <label class="form-check-label mb-2 d-flex justify-content-between w-100" for="patient_over_250">
                                            <span>Greater than 250 pounds</span>
                                        </label>
                                    </div>
                                    <div class="form-check">
                                        <input class="form-check-input" type="checkbox" name="requires_oxygen" value="1" id="requires_oxygen">
                                        <label class="form-check-label mb-2 d-flex justify-content-between w-100" for="requires_oxygen"> 
                                            <span>Require oxygen</span>
                                        </label>
                                    </div>
                                    <div class="form-check">
                                        <input class="form-check-input" type="checkbox" name="more_than_10_steps" value="1" id="more_than_10_steps">
                                        <label class="form-check-label mb-2 d-flex justify-content-between w-100" for="more_than_10_steps">
                                            <span>More than ten steps</span>
                                        </label>
                                    </div>
                                    <!-- @foreach($addons as $addon)
                                        <div class="form-check">
                                            <input class="form-check-input" type="checkbox" name="addons[]" value="{{ $addon->id }}" id="addon_{{ $addon->id }}" 
                                                data-addon-type="{{ $addon->type }}" data-price="{{ $addon->fee }}">
                                            <label class="form-check-label mb-2 d-flex justify-content-between w-100" for="addon_{{ $addon->id }}">
                                                <span>{{ $addon->name }}</span>
                                                <span id="total_price_{{ $addon->id }}">${{ $addon->fee }}</span>
                                            </label>
                                        </div>

                                        {{-- Show stairs input when the checkbox is checked --}}
                                        @if($addon->type === 'stairs')
                                        <div class="stairs-input d-none mb-3" id="stairs_input_{{ $addon->id }}">
                                            <label for="stairs_quantity_{{ $addon->id }}" style="font-size:13px;">Number of Stairs</label>
                                            <input type="number" min="1" name="stairs_quantity"  class="form-control stairs-quantity" id="stairs_quantity_{{ $addon->id }}" 
                                                data-per-ticket-price="{{ $addon->fee }}" placeholder="Quantity">
                                        </div>
                                        @endif
                                        @if($addon->type === 'medics')
                                        <div class="medics-input d-none mb-3" id="medics_input_{{ $addon->id }}">
                                            <label for="medics_quantity_{{ $addon->id }}" style="font-size:13px;">Number of medics</label>
                                            <input type="number" min="1" name="medics_quantity"  class="form-control medics-quantity" id="medics_quantity_{{ $addon->id }}" 
                                                data-per-ticket-price="{{ $addon->fee }}" placeholder="Quantity">
                                        </div>
                                        @endif
                                    @endforeach -->
                                </div>
                            </div>

                            <hr>
                            {{ Form::submit( __('message.book_now'), [ 'class'=> 'btn btn-md btn-primary float-right', 'data-form' => 'ajax' ] ) }}
                        </div>
                    </div>
                </div>
            </div>
 
            <div class="col-lg-8">
                <div id="map" style="height: 645px;width: 100%;border: 4px solid #d1d1d1;"></div>
            </div>
        </div>
        
        {!! Form::close() !!}
        <!-- Rider Modal -->
        <div class="modal fade" id="riderModal" tabindex="-1" role="dialog" aria-labelledby="riderModalLabel" aria-hidden="true">
            <div class="modal-dialog modal-lg" role="document"> <!-- Use modal-lg for large or modal-xl for extra large -->
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title" id="riderModalLabel">Add Rider</h5>
                        <button type="button" class="close" data-dismiss="modal" aria-label="Close">
                            <span aria-hidden="true">&times;</span>
                        </button>
                    </div>
                    <div class="modal-body">
                        <div class="alert alert-danger d-none" id="riderErrors">
                            <ul></ul>
                        </div>
                        <form id="riderForm">
                            @csrf
                            <div class="row">
                                <div class="col-md-6">
                                    <div class="form-group">
                                        {{ Form::label('first_name', 'First Name', ['class' => 'form-control-label']) }}
                                        {{ Form::text('first_name', '', ['class' => 'form-control', 'required']) }}
                                    </div>
                                </div>
                                <div class="col-md-6">
                                    <div class="form-group">
                                        {{ Form::label('last_name', 'Last Name', ['class' => 'form-control-label']) }}
                                        {{ Form::text('last_name', '', ['class' => 'form-control', 'required']) }}
                                    </div>
                                </div>
                            </div>
                            <div class="row">
                                <div class="col-md-6">
                                    <div class="form-group">
                                        {{ Form::label('email', 'Email', ['class' => 'form-control-label']) }}
                                        {{ Form::email('email', '', ['class' => 'form-control', 'required']) }}
                                    </div>
                                </div>
                                <div class="col-md-6">
                                    <div class="form-group">
                                        {{ Form::label('contact_number', 'Contact Number', ['class' => 'form-control-label']) }}
                                        {{ Form::text('contact_number', '', ['class' => 'form-control', 'required']) }}
                                    </div>
                                </div>
                            </div>
                            <div class="row">
                                <div class="col-md-6">
                                    <div class="form-group">
                                        {{ Form::label('gender', 'Gender', ['class' => 'form-control-label']) }}
                                        {{ Form::select('gender', ['male' => 'Male', 'female' => 'Female', 'other' => 'Other'], null, ['class' => 'form-control', 'required']) }}
                                    </div>
                                </div>
                                <div class="col-md-6">
                                    <div class="form-group">
                                        {{ Form::label('age', 'Age', ['class' => 'form-control-label']) }}
                                        {{ Form::number('age', '', ['class' => 'form-control', 'required', 'min' => 1]) }}
                                    </div>
                                </div>
                            </div>
                            <div class="row">
                                <div class="col-md-6">
                                    <div class="form-group">
                                        {{ Form::label('height', 'Height (cm)', ['class' => 'form-control-label']) }}
                                        {{ Form::number('height', '', ['class' => 'form-control', 'required']) }}
                                    </div>
                                </div>
                                <div class="col-md-6">
                                    <div class="form-group">
                                        {{ Form::label('illness', 'Illness', ['class' => 'form-control-label']) }}
                                        {{ Form::text('illness', '', ['class' => 'form-control', 'required']) }}
                                    </div>
                                </div>
                            </div>
                            
                        </form>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-dismiss="modal">Close</button>
                        <button type="button" class="btn btn-primary" id="submitRiderForm">Save Rider</button>
                    </div>
                </div>
            </div>
        </div>


        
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
            $(document).ready(function () {
                $('#submitRiderForm').on('click', function (e) {
                    e.preventDefault();

                    // Disable the button and show spinner while processing
                    $(this).prop('disabled', true).text('Processing...');

                    var formData = new FormData($('#riderForm')[0]);

                    $.ajax({
                        url: '{{ route("rider.store.ajax") }}', // Backend route for AJAX
                        type: 'POST',
                        data: formData,
                        processData: false,
                        contentType: false,
                        success: function (response) {
                            // Re-enable the button and remove spinner
                            $('#submitRiderForm').prop('disabled', false).text('Save Rider');

                            // If successful, close modal and add rider to select2 dropdown
                            if (response.success) {
                                $('#riderModal').modal('hide');
                                
                                // Append new rider to the select2 dropdown and select it
                                let newOption = new Option(response.rider.display_name, response.rider.id, true, true);
                                $('#rider_id').append(newOption).trigger('change');
                            } else {
                                // Display error messages
                                $('#riderErrors').removeClass('d-none').find('ul').html('<li>' + response.message + '</li>');
                            }
                        },
                        error: function (xhr) {
                            // Handle validation errors
                            if (xhr.status === 422) {
                                let errors = xhr.responseJSON.errors;
                                let errorList = '';

                                $.each(errors, function (key, value) {
                                    errorList += '<li>' + value + '</li>';
                                });

                                $('#riderErrors').removeClass('d-none').find('ul').html(errorList);
                            } else {
                                $('#riderErrors').removeClass('d-none').find('ul').html('<li>An error occurred. Please try again.</li>');
                            }

                            // Re-enable the button and remove spinner
                            $('#submitRiderForm').prop('disabled', false).text('Save Rider');
                        }
                    });
                });
            });


$(document).ready(function() {
    // When the checkbox is clicked
    $('.form-check-input').on('change', function() {
        let addonType = $(this).data('addon-type');
        let addonId = $(this).val();

        // Handle the visibility of stair or medic inputs based on addon type
        toggleAddonInput(addonType, addonId, $(this).is(':checked'));
    });

    // Function to show/hide addon input fields
    function toggleAddonInput(addonType, addonId, isChecked) {
        let inputContainer = `#${addonType}_input_${addonId}`;
        if (isChecked) {
            $(inputContainer).removeClass('d-none');
        } else {
            $(inputContainer).addClass('d-none');
            resetAddonPrice(addonId); // Reset price if unchecked
            $(`#${addonType}_quantity_${addonId}`).val(''); // Reset quantity input
        }
    }

    // Listen for changes in stair and medic quantities
    $('.stairs-quantity, .medics-quantity').on('input', function() {
        let perTicketPrice = $(this).data('per-ticket-price');
        let quantity = $(this).val();
        let addonId = $(this).attr('id').split('_').pop(); // Extract addon ID

        // Calculate and update the total price
        if (quantity >= 1) {
            let totalPrice = quantity * perTicketPrice;
            updateTotalPrice(addonId, totalPrice);
        }
    });

    // Function to update the total price
    function updateTotalPrice(addonId, totalPrice) {
        $('#total_price_' + addonId).text('$' + totalPrice);
    }

    // Function to reset the price to the default fee
    function resetAddonPrice(addonId) {
        let addonFee = $(`#addon_${addonId}`).data('price');
        $('#total_price_' + addonId).text('$' + addonFee);
    }
});
           $(function() {

               $('#rider_id').select2();
                $.ajaxSetup({
                    headers: {
                        'X-CSRF-TOKEN': $('meta[name="csrf-token"]').attr('content')
                    }
                });
 
                $('#hospital').select2({
                    placeholder: "{{__('message.select_hospital')}}",
                });

           
                $('#driver_id').select2({
                    placeholder: "{{__('message.select_name',[ 'select' => __('message.ambulance')])}}",
                    multiple: false
                });

                 $('#rider_id').select2({
                    ajax: {
                        url: "{{route('ajax-list', [ 'type' => 'rider' ])}}",
                        dataType: 'json',
                        delay: 250,
                        processResults: function(data) {
                            return {
                                results: data.results
                            };
                        },
                        cache: true
                    },
                    minimumInputLength: 1,
                    placeholder: "{{__('message.select_field', [ 'name' => __('message.rider') ])}}",

                });

                $('#rider_id').on('select2:select', function (e) {
                    var data = e.params.data;
                 
                    $.ajax({
                        url: "{{ route('get.user.address') }}",
                        type: 'GET',
                        data: {
                            userId: data.id
                        },
                        success: function(response) {
                            $('#start_address').val(response.address);
                            $('#start_latitude').val(response.latitude);
                            $('#start_longitude').val(response.longitude);   

                            $('#hospital').html('');
                            $('#hospital').html(response.hospitals);
                            $('#hospital').select2('destroy');
                            $('#hospital').select2();

                            $('#service_id').html('');
                            $('#service_id').select2('destroy');
                            $('#service_id').select2();

                            $('#driver_id').html('');
                            $('#driver_id').select2('destroy');
                            $('#driver_id').select2();

                            $('#removeMarkersBtn').click();
                        
                            updateLocations(response.driverLocations,response.latitude,response.longitude);
                        },
                        error: function(xhr, status, error) {
                            console.error('Error:', error);
                        }
                    });
                    
                });

                $('#hospital').on('select2:select', function(e) {
                    var selectedOption = $(e.currentTarget).find(':selected');
                    var latitude = selectedOption.data('lat');
                    var longitude = selectedOption.data('lon');

                    var address = $(e.params.data.element);

                    $('#end_latitude').val(latitude);
                    $('#end_longitude').val(longitude);
                    $('#end_address').val(address.val());    
                    $('a.serviceList').click();
                    // $('#removeMarkersBtn').click();

                });

                $('#driver_id').on('select2:select', function(e) {
                    var selectedDrivers = $(this).val();

                    $.ajax({
                        url: "{{ route('get.driver.latlng') }}",
                        type: 'GET',
                        data: {
                            driverIds: selectedDrivers
                        },
                        success: function(response) {

                        var destinationLat = $('#end_latitude').val();
                        var destinationLng = $('#end_longitude').val();
                  
                        var riderLat = $('#start_latitude').val();
                        var riderLng = $('#start_longitude').val();
                            updateLocationsRoutes(response,riderLat,riderLng,destinationLat,destinationLng);
                        },
                        error: function(xhr, status, error) {
                            console.error('Error:', error);
                        }
                    });

                });
          
                $(document).ready(function() {
                    $('#start_address').val('');
                    $('#end_address').val('');
                });

                if(window.google || window.google.maps) {
                    initialize();
                }
                function initialize() {
                    var start_address_input = document.getElementById('start_address');
                    var start_address = new google.maps.places.Autocomplete(start_address_input);

                    start_address.addListener('place_changed', function () {
                        var place = start_address.getPlace();
                        if (!place.geometry) {
                            alert("{{ __('message.address_autocomplete_error', ['address' => __('message.start_address')]) }}");
                            $('#start_address').focus();
                            return;
                        }
                        start_latitude  = place.geometry['location'].lat();
                        start_longitude = place.geometry['location'].lng();
                        $('#start_latitude').val(start_latitude);
                        $('#start_longitude').val(start_longitude);
                        $('#start_address').val(place.formatted_address);
                        serviceList(start_latitude, start_longitude);                        
                    });

                    var end_address_input = document.getElementById('end_address');
                    var end_address = new google.maps.places.Autocomplete(end_address_input);

                    end_address.addListener('place_changed', function () {
                        var endplace = end_address.getPlace();
                        if (!endplace.geometry) {
                            alert("{{ __('message.address_autocomplete_error', ['address' => __('message.end_address')]) }}");
                            $('#end_address').focus();
                            return;
                        }
                        end_latitude  = endplace.geometry['location'].lat();
                        end_longitude = endplace.geometry['location'].lng();
                        $('#end_latitude').val(end_latitude);
                        $('#end_longitude').val(end_longitude);
                        $('#end_address').val(endplace.formatted_address);                        
                    });                   
                }

                $(document).on('change', '.service', function ()
                {
                    var service_id = $(this).val();
                    $('.driver').empty();
                    if( service_id != null ) {
                        driverList(service_id);
                    }
                })
            });

            $('.serviceList').on('click',function() {
                start_latitude = $('#start_latitude').val();
                start_longitude = $('#start_longitude').val();
                // $('#removeMarkersBtn').click();

                if( start_latitude != '' && start_longitude != '' ) {
                    serviceList(start_latitude,start_longitude);
                } else {
                    $('.service').empty();
                }

            });

            function serviceList(latitude, longitude) {
                var route = "{{ route('ajax-list',[ 'type' => 'service_for_ride']) }}&latitude="+latitude+"&longitude="+longitude;
                route = route.replaceAll('amp;','');
                
                $.ajax({
                    url: route,
                    success: function(result){
                        $('.service').select2({
                            width : '100%',
                            placeholder: "{{ __('message.select_name',[ 'select' => __('message.service') ]) }}",
                            data: result.results
                        });

                        $(".service").val(latitude).trigger('change');
                    }
                })
            }

            $('.driverList').on('click',function() {
                service_id = $('#service_id').val();
                if( service_id != null ) {
                    driverList(service_id);
                } else {
                    $('.driver').empty();
                }
            });
            
            function driverList(service_id)
            {
                latitude = $('#start_latitude').val();
                longitude = $('#start_longitude').val();

                var route = "{{ route('ajax-list',[ 'type' => 'driver_for_ride']) }}&service_id="+service_id+"&latitude="+latitude+"&longitude="+longitude;
                route = route.replaceAll('amp;','');
                
                $.ajax({
                    url: route,
                    success: function(result){
                        $('.driver').select2({
                            width : '100%',
                            placeholder: "{{ __('message.select_name',[ 'select' => __('message.driver') ]) }}",
                            data: result.results
                        });

                        $(".driver").val(service_id).trigger('change');
                    }
                })
            }

            
       function setMapBounds(map, markers) {
            var bounds = new google.maps.LatLngBounds();
            markers.forEach(function(marker) {
                var position = marker.getPosition();
                bounds.extend(position);
            });
            
            // Set padding around the bounds (adjust the value as needed)
            var padding = 100; // in pixels
            map.fitBounds(bounds, padding);
        }
 
    function initMap(driverLocations, riderLocation) {
    var map = new google.maps.Map(document.getElementById('map'), {
        // center: riderLocation,
        zoom: 0,
        maxZoom: 13
    });

    
     
    // Define custom marker icons
    var driverIcon = {
        url: "{{ asset('images/car.png')}}",
        scaledSize: new google.maps.Size(40, 40),
        origin: new google.maps.Point(0, 0),
        anchor: new google.maps.Point(20, 40)
    };

    var riderIcon = {
        url: "{{ asset('images/rider.png')}}",
        scaledSize: new google.maps.Size(40, 40),
        origin: new google.maps.Point(0, 0),
        anchor: new google.maps.Point(20, 40)
    };

    var markers = [];

    if(driverLocations.length > 0){

    // Add markers for drivers and define routes to the rider
    driverLocations.forEach(function(driverLocation, index) {
       
        var driverMarker = new google.maps.Marker({
            position: driverLocation,
            map: map,
            icon: driverIcon,
            title: 'Driver Location ' + (index + 1)
        });
        markers.push(driverMarker);
    });

    }
    // Add marker for rider
    var riderMarker = new google.maps.Marker({
        position: riderLocation,
        map: map,
        icon: riderIcon,
        title: 'Rider Location'
    });
    markers.push(riderMarker);

 
    // Set map bounds to contain all markers
    setMapBounds(map, markers);

    // Remove markers and routes button event
    $('#removeMarkersBtn').on('click', function() {
        markers.forEach(function(marker) {
            marker.setMap(null);
        });
    });
}



 function initMapRoute(driverLocations, riderLocation, destinationLocation) {
    var map = new google.maps.Map(document.getElementById('map'), {
        // center: riderLocation,
        zoom: 0,
        maxZoom: 13
    });

    // Define custom marker icons
    var driverIcon = {
        url: "{{ asset('images/car.png')}}",
        scaledSize: new google.maps.Size(40, 40),
        origin: new google.maps.Point(0, 0),
        anchor: new google.maps.Point(20, 40)
    };

    var riderIcon = {
        url: "{{ asset('images/rider.png')}}",
        scaledSize: new google.maps.Size(40, 40),
        origin: new google.maps.Point(0, 0),
        anchor: new google.maps.Point(20, 40)
    };

    var destinationIcon = {
        url: "{{ asset('images/des.png')}}",
        scaledSize: new google.maps.Size(40, 40),
        origin: new google.maps.Point(0, 0),
        anchor: new google.maps.Point(20, 40)
    };

    var markers = [];
 
    // Add markers for drivers and define routes to the rider
    driverLocations.forEach(function(driverLocation, index) {
       
        var driverMarker = new google.maps.Marker({
            position: driverLocation,
            map: map,
            icon: driverIcon,
            title: 'Driver Location ' + (index + 1)
        });
        markers.push(driverMarker);

        // Define route between driver and rider
        var directionsRenderer = new google.maps.DirectionsRenderer({
            map: map,
            suppressMarkers: true,
            polylineOptions: {
                strokeColor: '#B2D9FF' // Red color for the route
            }
        });

        var request = {
            origin: driverLocation,
            destination: riderLocation,
            travelMode: google.maps.TravelMode.DRIVING
        };

        var directionsService = new google.maps.DirectionsService();
        directionsService.route(request, function(response, status) {
            if (status == google.maps.DirectionsStatus.OK) {
                directionsRenderer.setDirections(response);
            } else {
                window.alert('Directions request failed due to ' + status);
            }
        });
        
    });

    // Add marker for rider
    var riderMarker = new google.maps.Marker({
        position: riderLocation,
        map: map,
        icon: riderIcon,
        title: 'Rider Location'
    });
    markers.push(riderMarker);
  
    // Add marker for destination
    var destinationMarker = new google.maps.Marker({
        position: destinationLocation,
        map: map,
        icon: destinationIcon,
        title: 'Destination Location'
    });
    markers.push(destinationMarker);

    // Define route between rider and destination
    var directionsRenderer = new google.maps.DirectionsRenderer({
        map: map,
        suppressMarkers: true,
        polylineOptions: {
            strokeColor: '#90EE90' // Green color for the route
        }
    });

    var request = {
        origin: riderLocation,
        destination: destinationLocation,
        travelMode: google.maps.TravelMode.DRIVING
    };

    var directionsService = new google.maps.DirectionsService();
    directionsService.route(request, function(response, status) {
        if (status == google.maps.DirectionsStatus.OK) {
            directionsRenderer.setDirections(response);
        } else {
            window.alert('Directions request failed due to ' + status);
        }
    });

    // Set map bounds to contain all markers
    setMapBounds(map, markers);

    // Remove markers and routes button event
    $('#removeMarkersBtn').on('click', function() {
        markers.forEach(function(marker) {
            marker.setMap(null);
        });
    });
}



   function updateLocations(driverLocations, riderLat, riderLng) {
    // Convert string values to numeric values

    var numericRiderLat = parseFloat(riderLat);
    var numericRiderLng = parseFloat(riderLng);

    // Check if the conversion was successful
    if (!isNaN(numericRiderLat) && !isNaN(numericRiderLng)) {
        // If conversion successful, call initMap with numeric values
        var driverLocationsParsed = JSON.parse(driverLocations); // Parse the JSON string
        var driverLocationsArray = driverLocationsParsed.map(function(driver) {
            return { lat: parseFloat(driver.latitude), lng: parseFloat(driver.longitude) };
        });
        var riderLocation = { lat: numericRiderLat, lng: numericRiderLng };
        initMap(driverLocationsArray, riderLocation);
    } else {
        // Handle error if conversion failed
        console.error("Invalid latitude or longitude values");
    }
}


 
function updateLocationsRoutes(driverLocations, riderLat, riderLng, destinationLat, destinationLng) {
    // Convert string values to numeric values
    var numericRiderLat = parseFloat(riderLat);
    var numericRiderLng = parseFloat(riderLng);
    var numericDestinationLat = parseFloat(destinationLat);
    var numericDestinationLng = parseFloat(destinationLng);
   console.log(driverLocations);
    // Check if the conversion was successful
    if (!isNaN(numericRiderLat) && !isNaN(numericRiderLng) &&
        !isNaN(numericDestinationLat) && !isNaN(numericDestinationLng)) {
        // If conversion successful, call initMap with numeric values
        var driverLocationsArray = JSON.parse(driverLocations); // Parse the JSON string

        // Convert the driver locations to the required format
        var driverLocationsFormatted = driverLocationsArray.map(function(driver) {
            return { lat: parseFloat(driver.latitude), lng: parseFloat(driver.longitude) };
        });

        var riderLocation = { lat: numericRiderLat, lng: numericRiderLng };
        var destinationLocation = { lat: numericDestinationLat, lng: numericDestinationLng };

        initMapRoute(driverLocationsFormatted, riderLocation, destinationLocation);
    } else {
        // Handle error if conversion failed
        console.error("Invalid latitude or longitude values");
    }
}

function initMapOnPageLoad() {
    // Center coordinates for Jamaica
    var centerLatLng = new google.maps.LatLng(18.1096, -77.2975);
    var map = new google.maps.Map(document.getElementById('map'), {
        zoom: 10,
        center: centerLatLng,
    });
}
window.onload = function() {
    initMapOnPageLoad();
};
  
        </script>
       
    @endsection
</x-master-layout>
