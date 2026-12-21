<!DOCTYPE html>
<html>
<head>
    <title>Your Account and Order Have Been Created</title>
</head>
<body>
    <p>Dear {{ $customerName }},</p>

    <p>We are excited to inform you that your AAML Group account has been successfully created, and your order has been placed.</p>

    <p><strong>Your account details are as follows:</strong></p>
    <ul>
        <li>Email: {{ $customerEmail }}</li>
        <li>Password: 12345678</li> <!-- Default password -->
    </ul>

    <p>Please download our app and log in using the credentials provided above. Once logged in, you can review your order details and manage your account. We recommend changing your password for security purposes after logging in.</p>

    <p><strong>Order Details:</strong></p>
    <ul>
        <li>Order ID: {{ $bookingId }}</li>
    </ul>

    <p>If you have any questions or need assistance, feel free to contact our support team.</p>

    <p>We look forward to serving you and thank you for choosing AAML Group!</p>

    <p>Best regards,</p>
    <p>AAML Group</p>
</body>
</html>
