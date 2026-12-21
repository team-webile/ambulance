<?php

namespace App\Jobs;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldBeUnique;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Http;
 

class SendFcmNotification implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    private $FcmTokens;
    private $title;
    private $body;
    private $url;
    private $requestData;

    public function __construct($FcmTokens, $title, $body, $url, $requestData = false)
    {
        $this->FcmTokens = $FcmTokens;
        $this->title = $title;
        $this->body = $body;
        $this->url = $url;
        $this->requestData = $requestData;
    }

    public function handle()
    {

        \Log::info('calling');
        try{  
            
            $serverKey = ''; 
            $data = [
                "registration_ids" => $this->FcmTokens,
                "notification" => [
                    "title" => $this->title,
                    "body" => $this->body,
                ],
                "data" => [
                    "url" => $this->url, // Include the URL in the data payload
                    "request_data" => $this->requestData,
                ]
            ];

            $response = Http::withHeaders([
                'Authorization' => 'key=' . $serverKey,
                'Content-Type' => 'application/json',
            ])->post('https://fcm.googleapis.com/fcm/send', $data);

            $responseBody = $response->json();
 
                
            \Log::info('SendFcmNotification', ['response_body' => $responseBody]);

        
        } catch (\Exception $e) {

            \Log::info($e->getMessage());

        }
    }
}
