<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Coupon;
use App\Models\Hospital;
use App\Models\Addon;
use App\DataTables\AddonDataTable;
use App\Http\Requests\AddonRequest;
use App\Models\Service;
use App\Models\Region;
class AddonController extends Controller
{
    /**
     * Display a listing of the resource.
     *
     * @return \Illuminate\Http\Response
     */ 
    public function index(AddonDataTable $dataTable) 
    {
        $pageTitle = __('message.list_form_title',['form' => __('message.addons')] );
        $auth_user = authSession();
        $assets = ['datatable'];
        //dd($auth_user->can('hospital add') );
        //$button = $auth_user->can('hospital add') ? '<a href="'.route('addons.create').'" class="float-right btn btn-sm btn-primary"><i class="fa fa-plus-circle"></i> '.__('message.add_form_title',['form' => __('message.addons')]).'</a>' : '';
        $button = '<a href="'.route('addons.create').'" class="float-right btn btn-sm btn-primary"><i class="fa fa-plus-circle"></i> '.__('message.add_form_title',['form' => __('message.addons')]).'</a>';
        return $dataTable->render('global.datatable', compact('pageTitle','button','auth_user'));
    }
    /**
     * Show the form for creating a new resource.
     *
     * @return \Illuminate\Http\Response
     */
    public function create()
    {
        $pageTitle = __('message.add_form_title',[ 'form' => __('message.addons')]);
        $assets = ['map_place'];
        $selected_service = $selected_region = [];

        return view('addons.form', compact('pageTitle', 'selected_service', 'selected_region','assets'));
    }

    /**
     * Store a newly created resource in storage.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return \Illuminate\Http\Response
     */
    public function store(AddonRequest $request)
    {
        //dd($request->all());
        $data = $request->all();


        $hospital = Addon::create($request->all());

        return redirect()->route('addons.index')->withSuccess(__('message.save_form', ['form' => __('coupon')]));
    }

    /**
     * Display the specified resource.
     *
     * @param  int  $id
     * @return \Illuminate\Http\Response
     */
    // public function show($id)
    // {
    //     $pageTitle = __('message.add_form_title',[ 'form' => __('message.addons')]);
    //     $data = Coupon::findOrFail($id);

    //     return view('coupon.show', compact('data'));
    // }

    /**
     * Show the form for editing the specified resource.
     *
     * @param  int  $id
     * @return \Illuminate\Http\Response
     */
    public function edit($id)
    {
        $pageTitle = __('message.update_form_title',[ 'form' => __('message.addons')]);
        $data = Addon::findOrFail($id);
        $assets = ['map_place'];
        
        return view('addons.form', compact('data', 'pageTitle', 'id','assets'));
    }

    /**
     * Update the specified resource in storage.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  int  $id
     * @return \Illuminate\Http\Response
     */
    public function update(AddonRequest $request, $id)
    {
        $hospital = Addon::findOrFail($id);
        // Coupon data...
        $data = $request->all();
        
        
        $hospital->fill($data)->update();

        if(auth()->check()){
            return redirect()->route('addons.index')->withSuccess(__('message.update_form',['form' => __('message.addons')]));
        }
        return redirect()->back()->withSuccess(__('message.update_form',['form' => __('message.addons') ] ));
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
            return redirect()->route('addons.index')->withErrors($message);
        }
        $addon = Addon::findOrFail($id);
        $status = 'errors';
        $message = __('message.not_found_entry', ['name' => __('message.addons')]);

        if($addon != '') {
            $addon->delete();
            $status = 'success';
            $message = __('message.delete_form', ['form' => __('message.addons')]);
        }

        if(request()->ajax()) {
            return response()->json(['status' => true, 'message' => $message ]);
        }

        return redirect()->back()->with($status,$message);
    }
}
