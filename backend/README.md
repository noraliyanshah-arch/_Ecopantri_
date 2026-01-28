# EcoPantri Backend Server

Express server for handling Stripe payment intents securely.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file:
```env
STRIPE_SECRET_KEY=sk_test_your_secret_key_here
PORT=3001
```

3. Start server:
```bash
npm start
# or for development:
npm run dev
```

## Endpoints

- `POST /create-payment-intent` - Creates a Stripe payment intent
- `GET /health` - Health check endpoint

## Environment Variables

- `STRIPE_SECRET_KEY` - Your Stripe secret key (required)
- `PORT` - Server port (default: 3001)
