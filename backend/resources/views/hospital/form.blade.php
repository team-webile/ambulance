<x-master-layout :assets="$assets ?? []">
    <div>
        <?php $id = $id ?? null;?>
        @if(isset($id))
            {!! Form::model($data, ['route' => ['hospital.update', $id], 'method' => 'patch' ]) !!}
        @else
            {!! Form::open(['route' => ['hospital.store'], 'method' => 'post' ]) !!}
        @endif
        <div class="row">
            <div class="col-lg-4">
                <div class="card">
                    <div class="card-header d-flex justify-content-between">
                        <div class="header-title">
                            <h4 class="card-title">{{ $pageTitle }}</h4>
                        </div>
                    </div>

                    <div class="card-body">
                        <div class="new-user-info">
                            <div class="row">
                                {{ Form::hidden('hsp_latitude', null, [ 'id' => 'hsp_latitude'] ) }}
                                {{ Form::hidden('hsp_longitude', null, [ 'id' => 'hsp_longitude']) }}
                                
                                
                                <div class="form-group col-md-12">
                                    {{ Form::label('title', __('message.name').' <span class="text-danger">*</span>',['class' => 'form-control-label'], false ) }}
                                    {{ Form::text('hsp_name', old('hsp_name'),[ 'placeholder' => __('message.name'),'class' =>'form-control','required']) }}
                                </div>

                                <div class="form-group col-md-12">
                                    {{ Form::label('address', __('message.address').' <span class="text-danger">*</span>',['class' => 'form-control-label'], false) }}
                                    {{ Form::text('address', old('address'),[ 'placeholder' => __('message.address'),'class' =>'form-control', 'required']) }}
                                </div>

                                
                            </div>
                            <hr>
                            {{ Form::submit( __('message.save'), ['class'=>'btn btn-md btn-primary float-right']) }}
                        </div>
                    </div>
                </div>
            </div>
            <div class="col-lg-8">
                <div id="map" style="height: 645px;width: 100%;border: 4px solid #d1d1d1;"></div> 
            </div>
        </div>
        {!! Form::close() !!}
    </div>

    @section('bottom_script')
<script>
    var map, marker, hsp_latitude, hsp_longitude;

function initialize() {
    var address_input = document.getElementById('address');
    var autocomplete = new google.maps.places.Autocomplete(address_input);

    autocomplete.addListener('place_changed', function () {
        var place = autocomplete.getPlace();
        if (!place.geometry) {
            alert("{{ __('message.address_autocomplete_error', ['address' => __('message.address')]) }}");
            $('#address').focus();
            return;
        }

        hsp_latitude = place.geometry.location.lat();
        hsp_longitude = place.geometry.location.lng();

        // Set the hidden fields with lat/lng
        $('#hsp_latitude').val(hsp_latitude);
        $('#hsp_longitude').val(hsp_longitude);

        // Update map and marker with the selected location
        updateMapAndMarker(hsp_latitude, hsp_longitude);
    });

    @if(isset($id))
        // On edit, pre-fill the address and initialize the map with a marker
        hsp_latitude = {{ $data->hsp_latitude }};
        hsp_longitude = {{ $data->hsp_longitude }};
        $('#address').val("{{ $data->address }}");
        updateMapAndMarker(hsp_latitude, hsp_longitude);
    @else
        // Initialize the map to a default location
        initMapOnPageLoad(37.7749, -122.4194); // Default to San Francisco for example
    @endif
}

function initMapOnPageLoad(latitude, longitude) {
    var centerLatLng = new google.maps.LatLng(latitude, longitude);

    map = new google.maps.Map(document.getElementById('map'), {
        zoom: 15,
        center: centerLatLng,
    });

    marker = new google.maps.Marker({
        position: centerLatLng,
        map: map,
        draggable: true, // Allow marker to be dragged if needed
    });

    // Update lat/lng when marker is moved
    marker.addListener('dragend', function(event) {
        hsp_latitude = event.latLng.lat();
        hsp_longitude = event.latLng.lng();

        $('#hsp_latitude').val(hsp_latitude);
        $('#hsp_longitude').val(hsp_longitude);
    });
}

function updateMapAndMarker(latitude, longitude) {
    var centerLatLng = new google.maps.LatLng(latitude, longitude);

    if (!map) {
        initMapOnPageLoad(latitude, longitude);
    } else {
        map.setCenter(centerLatLng);
        if (!marker) {
            marker = new google.maps.Marker({
                position: centerLatLng,
                map: map,
                draggable: true,
            });

            marker.addListener('dragend', function(event) {
                hsp_latitude = event.latLng.lat();
                hsp_longitude = event.latLng.lng();

                $('#hsp_latitude').val(hsp_latitude);
                $('#hsp_longitude').val(hsp_longitude);
            });
        } else {
            marker.setPosition(centerLatLng);
        }
    }
}

window.onload = function() {
    initialize();
};
</script>

<!-- Google Maps API script with async and defer -->
@endsection
 
    
</x-master-layout>
