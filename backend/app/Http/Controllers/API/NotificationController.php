<?php

namespace App\Http\Controllers\API;

use Illuminate\Http\Request;
use App\Models\Notification;
use App\Http\Controllers\Controller;

use App\Http\Resources\NotificationResource;

class NotificationController extends Controller
{
    public function getList(Request $request)
    {
        $user = auth()->user();
        $user->last_notification_seen = now();
        $user->save();

        $type = isset($request->type) ? $request->type : null;
        //dd($type);
        if($type == "markas_read"){
            if(count($user->unreadNotifications) > 0 ) {
                $user->unreadNotifications->markAsRead();
            }
        }
        //dd($user->unreadNotifications);
        // $page = isset($request->page) ? $request->page : 1;
        // $limit = isset($request->limit) ? $request->limit : config('constant.PER_PAGE_LIMIT');

        // Pagination settings
        $page = $request->page ?? 1;
        $limit = $request->limit ?? 10;  // Default to 10 per page

        // Fetch paginated notifications sorted by the latest first
        $notifications = $user->notifications()
                            ->orderBy('created_at', 'desc')
                            ->paginate($limit, ['*'], 'page', $page); 

        // $limit = config('constant.PER_PAGE_LIMIT');

        //$notifications = $user->Notifications->sortByDesc('created_at')->forPage($page,$limit); 

        $all_unread_count = isset($user->unreadNotifications) ? $user->unreadNotifications->count() : 0;

        $items = NotificationResource::collection($notifications);
        
        $response = [
            'notification_data' => $items,
            'all_unread_count' => $all_unread_count,
            'current_page' => $notifications->currentPage(),
            'last_page' => $notifications->lastPage(),
            'per_page' => $notifications->perPage(),
            'total' => $notifications->total(),
        ];

        return json_custom_response($response);
    }
}
