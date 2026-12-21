@php
    $url = '';

    $MyNavBar = \Menu::make('MenuList', function ($menu) use($url){
         
        //Admin Dashboard
        $menu->add('<span>'.__('message.dashboard').'</span>', ['route' => 'home'])
            ->prepend('<i class="fas fa-home"></i>')            
            ->link->attr(['class' => '']); 
        
        $menu->add('<span>'.__('message.rider').'</span>', ['class' => ''])
            ->prepend('<i class="fas fa-user"></i>')
            ->nickname('rider')
            ->data('permission', 'rider list')
            ->link->attr(['class' => ''])
            ->href('#rider');

            $menu->rider->add('<span>'.__('message.list_form_title',['form' => __('message.rider')]).'</span>', ['class' => 'sidebar-layout' ,'route' => 'rider.index'])
                ->data('permission', 'rider list')
                ->prepend('<i class="fas fa-list"></i>')
                ->link->attr(['class' => '']);

            $menu->rider->add('<span>'.__('message.add_form_title',['form' => __('message.rider')]).'</span>', ['class' => 'sidebar-layout' ,'route' => 'rider.create'])
                ->data('permission', [ 'rider add', 'rider edit'])
                ->prepend('<i class="fas fa-plus-square"></i>')
                ->link->attr(['class' => '']);
        
        $menu->add('<span>'.__('message.region').'</span>', ['class' => ''])
            ->prepend('<i class="fas fa-globe"></i>')
            ->nickname('region')
            ->data('permission', 'region list')
            ->link->attr(['class' => ''])
            ->href('#region');

            $menu->region->add('<span>'.__('message.list_form_title',['form' => __('message.region')]).'</span>', ['class' => 'sidebar-layout' ,'route' => 'region.index'])
                ->data('permission', 'region list')
                ->prepend('<i class="fas fa-list"></i>')
                ->link->attr(['class' => '']);

            $menu->region->add('<span>'.__('message.add_form_title',['form' => __('message.region')]).'</span>', ['class' => 'sidebar-layout' ,'route' => 'region.create'])
                ->data('permission', [ 'region add', 'region edit'])
                ->prepend('<i class="fas fa-plus-square"></i>')
                ->link->attr(['class' => '']);
        
        $menu->add('<span>'.__('message.service').'</span>', [ 'class' => '', 'route' => 'service.index'])
            ->prepend('<i class="fas fa-taxi"></i>')
            ->nickname('service')
            ->data('permission', 'service list')
            ->link->attr(['class' => ''])
            ->href('#service');

            $menu->service->add('<span>'.__('message.list_form_title',['form' => __('message.service')]).'</span>', ['class' => 'sidebar-layout' ,'route' => 'service.index'])
                ->data('permission', 'service list')
                ->prepend('<i class="fas fa-list"></i>')
                ->link->attr(['class' => '']);

            $menu->service->add('<span>'.__('message.add_form_title',['form' => __('message.service')]).'</span>', ['class' => request()->is('service/*/edit') ? 'sidebar-layout active' : 'sidebar-layout','route' => 'service.create'])
                ->data('permission', [ 'service add', 'service edit'])
                ->prepend('<i class="fas fa-plus-square"></i>')
                ->link->attr(['class' => '']);
        
        $menu->add('<span>'.__('message.ambulance').'</span>', ['class' => ''])
            ->prepend('<i class="fas fa-id-card"></i>')
            ->nickname('driver')
            ->data('permission', 'ambulance list')
            ->link->attr(['class' => ''])
            ->href('#driver');
            
            $menu->driver->add('<span>'.__('message.list_form_title',['form' => __('message.ambulance')]).'</span>', ['class' => 'sidebar-layout' ,'route' => 'driver.index'])
                ->data('permission', 'ambulance list')
                ->prepend('<i class="fas fa-list"></i>')
                ->link->attr(['class' => '']);
 
            $menu->driver->add('<span>'.__('message.add_form_title',['form' => __('message.ambulance')]).'</span>', ['class' => request()->is('driver/*/edit') ? 'sidebar-layout active' : 'sidebar-layout', 'route' => 'driver.create'])
                ->data('permission', [ 'ambulance add', 'ambulance edit', 'dispatch add'])
                ->prepend('<i class="fas fa-plus-square"></i>')
                ->link->attr(['class' => '']);
              
        $menu->add('<span>'.__('message.coupon').'</span>', [ 'class' => ''])
            ->prepend('<i class="fas fa-gift"></i>')
            ->nickname('coupon')
            ->data('permission', 'coupon list')
            ->link->attr(['class' => ''])
            ->href('#coupon');
            
            $menu->coupon->add('<span>'.__('message.list_form_title',['form' => __('message.coupon')]).'</span>', ['class' => 'sidebar-layout' ,'route' => 'coupon.index'])
                ->data('permission', 'coupon list')
                ->prepend('<i class="fas fa-list"></i>')
                ->link->attr(['class' => '']);

            $menu->coupon->add('<span>'.__('message.add_form_title',['form' => __('message.coupon')]).'</span>', ['class' => request()->is('coupon/*/edit') ? 'sidebar-layout active' : 'sidebar-layout', 'route' => 'coupon.create'])
                ->data('permission', [ 'coupon add', 'coupon edit'])
                ->prepend('<i class="fas fa-plus-square"></i>')
                ->link->attr(['class' => '']);

        

        $menu->add('<span>'.__('message.hospital').'</span>', [ 'class' => ''])
            ->prepend('<i class="fas fa-hospital"></i>')
            ->nickname('hospital')
            ->data('permission', 'hospital list')
            ->link->attr(['class' => ''])
            ->href('#hospital12');
            
            $menu->hospital->add('<span>'.__('message.list_form_title',['form' => __('message.hospital')]).'</span>', ['class' => 'sidebar-layout' ,'route' => 'hospital.index'])
                ->data('permission', 'hospital list')
                ->prepend('<i class="fas fa-list"></i>')
                ->link->attr(['class' => '']);

            $menu->hospital->add('<span>'.__('message.add_form_title',['form' => __('message.hospital')]).'</span>', ['class' => request()->is('hospital/*/edit') ? 'sidebar-layout active' : 'sidebar-layout', 'route' => 'hospital.create'])
                ->data('permission', [ 'hospital add', 'hospital edit'])
                ->prepend('<i class="fas fa-plus-square"></i>')
                ->link->attr(['class' => '']);

        $menu->add('<span>'.__('message.event_type').'</span>', [ 'class' => ''])
            ->prepend('<i class="fas fa-list-alt"></i>')
            ->nickname('eventtype')
            ->data('permission', 'Event Type list')
            ->link->attr(['class' => ''])
            ->href('#eventtype');
            
            $menu->eventtype->add('<span>'.__('message.list_form_title',['form' => __('message.event_type')]).'</span>', ['class' => 'sidebar-layout' ,'route' => 'event-type.index'])
                ->data('permission', 'hospital list')
                ->prepend('<i class="fas fa-list"></i>')
                ->link->attr(['class' => '']);

            $menu->eventtype->add('<span>'.__('message.add_form_title',['form' => __('message.event_type')]).'</span>', ['class' => request()->is('event-type/*/edit') ? 'sidebar-layout active' : 'sidebar-layout', 'route' => 'event-type.create'])
                ->data('permission', [ 'event-type add', 'event-type edit'])
                ->prepend('<i class="fas fa-plus-square"></i>')
                ->link->attr(['class' => '']);


                

            $menu->add('<span>'. __('message.new_booking') .'</span>', ['route' => 'dispatch.create'])
                ->prepend('<i class="fas fa-plus-square"></i>') 
                ->data('permission', 'dispatch add');

            $menu->add('<span>'.__('message.riderequest').'</span>', ['route' => 'riderequest.index'])
                ->prepend('<i class="fas fa-car-side"></i>')
                ->nickname('riderequest')
                ->data('permission', 'ambulance request list');


        $menu->add('<span>'.__('message.add_ons').'</span>', [ 'class' => ''])
            ->prepend('<i class="fas fa-plus"></i>')
            ->nickname('add_ons')
            ->data('permission', 'addons list')
            ->link->attr(['class' => ''])
            ->href('#addons');
            
            $menu->add_ons->add('<span>'.__('message.list_form_title',['form' => __('message.add_ons')]).'</span>', ['class' => 'sidebar-layout' ,'route' => 'addons.index'])
                ->data('permission', 'Addons list')
                ->prepend('<i class="fas fa-list"></i>')
                ->link->attr(['class' => '']);

            $menu->add_ons->add('<span>'.__('message.add_form_title',['form' => __('message.add_ons')]).'</span>', ['class' => request()->is('addons/*/edit') ? 'sidebar-layout active' : 'sidebar-layout', 'route' => 'addons.create'])
                ->data('permission', [ 'addons add', 'addons edit'])
                ->prepend('<i class="fas fa-plus-square"></i>')
                ->link->attr(['class' => '']);
                
        $menu->add('<span>'.__('message.complaint').'</span>', [ 'class' => '', 'route' => 'complaint.index'])
            ->prepend('<i class="fas fa-file-alt"></i>')
            ->data('permission', 'complaint list')
            ->link->attr(['class' => '']);
   
        $menu->add('<span>'.__('message.account_setting').'</span>', ['class' => ''])
            ->prepend('<i class="fas fa-users-cog"></i>')
            ->nickname('account_setting')
            ->data('permission', ['role list','permission list'])
            ->link->attr(["class" => ""])
            ->href('#account_setting');

            $menu->account_setting->add('<span>'.__('message.list_form_title',['form' => __('message.role')]).'</span>', ['class' => 'sidebar-layout' ,'route' => 'role.index'])
                ->data('permission', 'role list')
                ->prepend('<i class="fas fa-list"></i>')
                ->link->attr(['class' => '']);

            $menu->account_setting->add('<span>'.__('message.list_form_title',['form' => __('message.permission')]).'</span>', ['class' => 'sidebar-layout' ,'route' => 'permission.index'])
                ->data('permission', 'permission list')
                ->prepend('<i class="fas fa-list"></i>')
                ->link->attr(['class' => '']);
        
        $menu->add('<span class="">'.__('message.additionalfees').'</span>', [ 'class' => 'd-none'])
            ->prepend('<i class="fas fa-address-book"></i>')
            ->nickname('additionalfees')
            ->data('permission', 'additionalfees list')
            ->link->attr(['class' => ''])
            ->href('#additionalfees');

            $menu->additionalfees->add('<span>'.__('message.list_form_title',['form' => __('message.additionalfees')]).'</span>', ['class' => 'sidebar-layout' ,'route' => 'additionalfees.index'])
                ->data('permission', 'additionalfees list')
                ->prepend('<i class="fas fa-list"></i>')
                ->link->attr(['class' => '']);

            $menu->additionalfees->add('<span>'.__('message.add_form_title',['form' => __('message.additionalfees')]).'</span>', ['class' => request()->is('additionalfees/*/edit') ? 'sidebar-layout active' : 'sidebar-layout','route' => 'additionalfees.create'])
                ->data('permission', [ 'additionalfees add', 'additionalfees edit'])
                ->prepend('<i class="fas fa-plus-square"></i>')
                ->link->attr(['class' => '']);
        
        $menu->add('<span>'.__('message.sos').'</span>', [ 'class' => ''])
            ->prepend('<i class="fas fa-address-book"></i>')
            ->nickname('sos')
            ->data('permission', 'sos list')
            ->link->attr(['class' => ''])
            ->href('#sos');

            $menu->sos->add('<span>'.__('message.list_form_title',['form' => __('message.sos')]).'</span>', ['class' => 'sidebar-layout' ,'route' => 'sos.index'])
                ->data('permission', 'sos list')
                ->prepend('<i class="fas fa-list"></i>')
                ->link->attr(['class' => '']);

            $menu->sos->add('<span>'.__('message.add_form_title',['form' => __('message.sos')]).'</span>', ['class' => request()->is('sos/*/edit') ? 'sidebar-layout active' : 'sidebar-layout','route' => 'sos.create'])
                ->data('permission', [ 'sos add', 'sos edit'])
                ->prepend('<i class="fas fa-plus-square"></i>')
                ->link->attr(['class' => '']);

        $menu->add('<span>'.__('message.pages').'</span>', ['class' => ''])
                ->prepend('<i class="fas fa-file"></i>')
                ->nickname('pages')
                ->data('permission', 'pages')
                ->link->attr(['class' => ''])
                ->href('#pages');
                $menu->pages->add('<span>'.__('message.terms_condition').'</span>', ['class' => 'sidebar-layout' ,'route' => 'term-condition'])
                    ->data('permission', 'terms condition')
                    ->prepend('<i class="fas fa-file-contract"></i>')
                    ->link->attr(['class' => '']);
                
                $menu->pages->add('<span>'.__('message.privacy_policy').'</span>', ['class' => 'sidebar-layout' ,'route' => 'privacy-policy'])
                    ->data('permission', 'privacy policy')
                    ->prepend('<i class="fas fa-user-shield"></i>')
                    ->link->attr(['class' => '']);       
        
        $menu->add('<span>'.__('message.ambulance_location').'</span>', ['route' => 'map'])
                ->prepend('<i class="fas fa-map"></i>')
                ->nickname('map')
                ->data('permission', 'driver location');
        
        $menu->add('<span>'.__('message.setting').'</span>', ['route' => 'setting.index'])
                ->prepend('<i class="fas fa-cog"></i>')
                ->nickname('setting')
                ->data('permission', 'system setting');
        

        })->filter(function ($item) {
            return checkMenuRoleAndPermission($item);
        });
@endphp

<div class="mm-sidebar sidebar-default">
    <div class="mm-sidebar-logo d-flex align-items-center justify-content-between">
        <a href="{{ route('home') }}" class="header-logo">
            <img src="{{ getSingleMedia(appSettingData('get'),'site_logo',null) }}" class="img-fluid mode light-img rounded-normal light-logo site_logo_preview" alt="logo">
            <img src="{{ getSingleMedia(appSettingData('get'),'site_dark_logo',null) }}" class="img-fluid mode dark-img rounded-normal darkmode-logo site_dark_logo_preview" alt="dark-logo">
        </a>
        <div class="side-menu-bt-sidebar">
            <i class="fas fa-bars wrapper-menu"></i>
        </div>
    </div>

    <div class="data-scrollbar" data-scroll="1">
        <nav class="mm-sidebar-menu">
            <ul id="mm-sidebar-toggle" class="side-menu">
                @include(config('laravel-menu.views.bootstrap-items'), ['items' => $MyNavBar->roots()])       
            </ul>
        </nav>
        <div class="pt-5 pb-2"></div>
    </div>
</div>
