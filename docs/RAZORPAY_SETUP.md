# Razorpay production setup

## API keys

1. Dashboard → **Settings → API Keys**
2. Copy Key ID → `RAZORPAY_KEY_ID` / `NEXT_PUBLIC_RAZORPAY_KEY_ID`
3. Copy Key Secret → `RAZORPAY_KEY_SECRET` (backend only, never expose to browser)

## Subscription plans

Create 6 plans (monthly, INR). Map IDs to backend `.env`.

## Webhook

1. Dashboard → **Webhooks → Add New Webhook**
2. URL: `https://<api-host>/api/payments/webhook`
3. Secret → `RAZORPAY_WEBHOOK_SECRET`
4. Active events:
   - `payment.captured`
   - `subscription.activated`
   - `subscription.charged`
   - `subscription.cancelled`

## Security

- All payments verified server-side with HMAC SHA256 (`verifyPaymentSignature`)
- Webhook body verified with `RAZORPAY_WEBHOOK_SECRET`
- Amount checked against stored `Payment` record before granting unlocks

## Refunds

Admin-only: `POST /api/payments/refund` with `{ paymentId, amountPaise? }`
