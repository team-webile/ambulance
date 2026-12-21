<x-master-layout :assets="$assets ?? []">
    <div>
        <?php $id = $id ?? null;?>
        @if(isset($id))
            {!! Form::model($data, ['route' => ['addons.update', $id], 'method' => 'patch' ]) !!}
        @else
            {!! Form::open(['route' => ['addons.store'], 'method' => 'post' ]) !!}
        @endif
        <div class="row">
            <div class="col-lg-12">
                <div class="card">
                    <div class="card-header d-flex justify-content-between">
                        <div class="header-title">
                            <h4 class="card-title">{{ $pageTitle }}</h4>
                        </div>
                    </div>

                    <div class="card-body">
                        <div class="new-user-info">
                            <div class="row">
                               
                                <div class="form-group col-md-6">
                                    {{ Form::label('title', __('message.name').' <span class="text-danger">*</span>',['class' => 'form-control-label'], false ) }}
                                    {{ Form::text('name', old('name'),[ 'placeholder' => __('message.name'),'class' =>'form-control','required']) }}
                                </div>
                                <div class="form-group col-md-6"> 
                                    {{ Form::label('type',__('message.type').' <span class="text-danger">*</span>',['class'=>'form-control-label'],false) }}
                                    {{ Form::select('type',[ 'stairs' => 'Stairs' ,'oxygen' => 'Oxygen' , 'covid' => 'Covid' ,'medics' => 'Medics'], old('type') ,[ 'class' =>'form-control select2js','required']) }}
                                </div>
                                <div class="form-group col-md-6"> 
                                    {{ Form::label('fee', __('message.fee').' <span class="text-danger">*</span>',['class'=>'form-control-label'], false ) }}
                                    {{ Form::number('fee', old('fee'), ['class' => 'form-control', 'min' => 0, 'step' => 'any', 'required', 'placeholder' => __('message.fee') ]) }}
                                </div>
                                <div class="form-group col-md-6">
                                    {{ Form::label('status',__('message.status').' <span class="text-danger">*</span>',['class'=>'form-control-label'],false) }}
                                    {{ Form::select('status',[ '1' => __('message.active'), '0' => __('message.inactive') ], old('status'), [ 'class' =>'form-control select2js','required']) }}
                                </div>
                     
                            </div>
                            <hr>
                            {{ Form::submit( __('message.save'), ['class'=>'btn btn-md btn-primary float-right']) }}
                        </div>
                    </div>
                </div>
            </div>
           
        </div>
        {!! Form::close() !!}
    </div>    
</x-master-layout>
