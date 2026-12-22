<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="robots" content="noindex">
    <title>Simulated payment</title>
    <style>
        body { font-family: system-ui, sans-serif; background: #f6f7f9; color: #16181d; margin: 0; padding: 24px; }
        main { max-width: 420px; margin: 40px auto; background: #fff; border: 1px solid #e4e6ea; border-radius: 16px; padding: 24px; }
        .note { background: #fff3dc; color: #9a5b00; border-radius: 12px; padding: 12px; font-size: 14px; line-height: 1.4; }
        .amount { font-size: 36px; font-weight: 800; margin: 8px 0 24px; }
        button { width: 100%; min-height: 50px; border-radius: 12px; font-size: 16px; font-weight: 700; cursor: pointer; margin-top: 12px; }
        .pay { background: #b3122e; color: #fff; border: 0; }
        .cancel { background: #fff; color: #16181d; border: 1px solid #e4e6ea; }
    </style>
</head>
<body>
<main>
    <p class="note">Simulated payment for local development. No card is charged. Set STRIPE_SECRET to use real Stripe Checkout.</p>
    <p>AAML booking {{ $checkout['reference'] }}</p>
    <p class="amount">${{ number_format($checkout['amount_cents'] / 100, 2) }}</p>
    <form method="post" action="{{ route('fake-checkout.pay', $session) }}">
        @csrf
        <button class="pay" type="submit">Pay</button>
    </form>
    <form method="post" action="{{ route('fake-checkout.cancel', $session) }}">
        @csrf
        <button class="cancel" type="submit">Back to AAML</button>
    </form>
</main>
</body>
</html>
