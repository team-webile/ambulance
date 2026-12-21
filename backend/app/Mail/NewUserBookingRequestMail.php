<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class NewUserBookingRequestMail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public $bookingDetails;

    /**
     * Create a new message instance.
     *
     * @return void
     */
    public function __construct($bookingDetails)
    {
        //dd($bookingDetails);
        $this->bookingDetails = $bookingDetails;
    }

    /**
     * Build the message.
     *
     * @return $this
     */
    public function build()
    {
        return $this->subject('New Booking Request')
                    ->view('emails.newuser-booking-request')
                    ->with([
                        'customerName' => $this->bookingDetails['name'],
                        'bookingId' => $this->bookingDetails['id'],
                        'customerEmail' => $this->bookingDetails['email'],
                    ]);
    }
}
