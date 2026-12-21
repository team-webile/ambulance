<!DOCTYPE html>
<html>
<head>
    <title>Booking Request Approved</title>
</head>
<body>
    <p>Dear {{ $customerName }},</p>
    <p>We are pleased to inform you that your booking request has been approved.</p>
    <p>Booking Reference ID: {{ $bookingId }}</p>
    <p>Price: {{ number_format($price , 2) }}</p>
    <p>To view the details of your approved booking, please open the app and navigate to the "Rides List" section to see your approved requests.</p>
    <p>If you have any questions or need further assistance, feel free to reply to this email or contact our support team.</p>
    <p>Best regards,</p>
    <p>Your Company Name</p>
</body>
</html>