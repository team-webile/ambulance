<?php

namespace App\Jobs;

use App\Mail\AdminBookingRequestMail;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Mail;

class SendAdminBookingRequestEmail implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public $bookingDetails;

    /**
     * Create a new job instance.
     *
     * @return void
     */
    public function __construct($bookingDetails)
    {
        
        $this->bookingDetails = $bookingDetails;
    }

    /**
     * Execute the job.
     *
     * @return void
     */
    public function handle()
    {
        Mail::to($this->bookingDetails['email'])->send(new AdminBookingRequestMail($this->bookingDetails));
    }
}
