<?php

namespace App\Providers\Filament;

use Filament\Enums\GlobalSearchPosition;
use Filament\Enums\UserMenuPosition;
use Filament\Http\Middleware\Authenticate;
use Filament\Http\Middleware\AuthenticateSession;
use Filament\Http\Middleware\DisableBladeIconComponents;
use Filament\Http\Middleware\DispatchServingFilamentEvent;
use Filament\Pages\Dashboard;
use Filament\Panel;
use Filament\PanelProvider;
use Filament\Support\Colors\Color;
use Filament\View\PanelsRenderHook;
use Filament\Widgets\AccountWidget;
use Illuminate\Cookie\Middleware\AddQueuedCookiesToResponse;
use Illuminate\Cookie\Middleware\EncryptCookies;
use Illuminate\Foundation\Http\Middleware\PreventRequestForgery;
use Illuminate\Routing\Middleware\SubstituteBindings;
use Illuminate\Session\Middleware\StartSession;
use Illuminate\View\Middleware\ShareErrorsFromSession;

class AdminPanelProvider extends PanelProvider
{
    public function panel(Panel $panel): Panel
    {
        return $panel
            ->default()
            ->id('admin')
            ->path('admin')
            ->login()
            ->passwordReset()
            ->brandName('AAML Admin')
            ->brandLogo(fn () => view('filament.brand'))
            ->brandLogoHeight('2rem')
            // Light theme only: warm greys, dark teal for actions, Plus Jakarta Sans.
            // Finer styling (sidebar, tables, tabs) is in public/css/admin-theme.css.
            ->darkMode(false)
            ->font('Plus Jakarta Sans')
            ->colors([
                'primary' => [
                    50 => '#eef4f3', 100 => '#d9e7e6', 200 => '#b5d0ce', 300 => '#86b1ae', 400 => '#4f8a86',
                    500 => '#2a6865', 600 => '#0f4c4a', 700 => '#0c3e3c', 800 => '#0a3331', 900 => '#082927', 950 => '#041716',
                ],
                'gray' => [
                    50 => '#f6f6f4', 100 => '#efefec', 200 => '#e8e8e5', 300 => '#d6d6d2', 400 => '#a3a6a4',
                    500 => '#8a8e8c', 600 => '#6b6f6e', 700 => '#3c403f', 800 => '#2a302f', 900 => '#17201f', 950 => '#0d1312',
                ],
                'success' => Color::Green,
                'danger' => Color::Red,
                'warning' => Color::Amber,
                'info' => Color::Sky,
            ])
            ->topbar(false)
            ->breadcrumbs(false)
            ->sidebarWidth('15.5rem')
            ->globalSearch(position: GlobalSearchPosition::Sidebar)
            ->globalSearchKeyBindings(['command+k', 'ctrl+k'])
            ->userMenu(position: UserMenuPosition::Sidebar)
            ->renderHook(
                PanelsRenderHook::HEAD_END,
                fn (): string => '<link rel="stylesheet" href="'.asset('css/admin-theme.css').'?v='.filemtime(public_path('css/admin-theme.css')).'">'
                    // Live maps: an Alpine component, registered before Alpine starts.
                    .'<script src="'.asset('js/admin-live-map.js').'?v='.filemtime(public_path('js/admin-live-map.js')).'"></script>',
            )
            // Alerts for new requests, payments and cancellations (App\Notifications\Admin\AdminAlert).
            ->databaseNotifications()
            ->databaseNotificationsPolling('30s')
            ->navigationGroups(['Fleet', 'People', 'Booking options'])
            ->discoverResources(in: app_path('Filament/Resources'), for: 'App\Filament\Resources')
            ->discoverPages(in: app_path('Filament/Pages'), for: 'App\Filament\Pages')
            ->pages([
                Dashboard::class,
            ])
            ->discoverWidgets(in: app_path('Filament/Widgets'), for: 'App\Filament\Widgets')
            ->widgets([
                AccountWidget::class,
            ])
            ->middleware([
                DisableBladeIconComponents::class,
                EncryptCookies::class,
                AddQueuedCookiesToResponse::class,
                StartSession::class,
                ShareErrorsFromSession::class,
                PreventRequestForgery::class,
                AuthenticateSession::class,
                SubstituteBindings::class,
                DispatchServingFilamentEvent::class,
            ])
            ->authMiddleware([
                Authenticate::class,
            ]);
    }
}
