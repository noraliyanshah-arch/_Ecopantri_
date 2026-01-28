# Supabase Backend Setup Guide

Complete guide to set up Supabase as the backend for EcoPantri.

## Prerequisites

1. A Supabase account (sign up at https://supabase.com)
2. Node.js installed on your system
3. Your Supabase project URL and anon key

## Step 1: Install Dependencies

```bash
npm install @supabase/supabase-js
```

## Step 2: Environment Variables

The `.env` file has been created with your Supabase credentials:

```env
VITE_SUPABASE_URL=https://rpgcrjjilyqcjlmgimdm.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key
```

**Important:**
- Never commit `.env` to git (it's already in `.gitignore`)
- Keep your anon key secure
- For production, use environment variables on your hosting platform

## Step 3: Set Up Database Schema

1. Go to your Supabase dashboard: https://supabase.com/dashboard/project/rpgcrjjilyqcjlmgimdm
2. Navigate to **SQL Editor**
3. Copy and paste the contents of `supabase/schema.sql`
4. Click **Run** to create all tables and policies

This will create:
- `profiles` - User profiles (customers and stores)
- `stores` - Store information
- `food_items` - Surplus food listings
- `orders` - Customer orders
- Row Level Security (RLS) policies for data protection

## Step 4: Set Up Rate Limiting

1. In the Supabase SQL Editor
2. Copy and paste the contents of `supabase/rate-limiting.sql`
3. Click **Run** to set up rate limiting

### Rate Limits Configured:

- **Food items browsing**: 200 requests/hour
- **Orders creation**: 20 requests/hour
- **Profile updates**: 50 requests/hour
- **Search queries**: 100 requests/hour

You can adjust these limits in the SQL file based on your needs.

## Step 5: Configure Authentication

1. Go to **Authentication** > **Providers** in Supabase dashboard
2. Enable **Email** authentication
3. Optional: Enable social providers (Google, Facebook, etc.)
4. Configure email templates under **Authentication** > **Email Templates**

### Recommended Settings:

- **Confirm email**: Enabled (for production)
- **Secure email change**: Enabled
- **Secure password change**: Enabled

## Step 6: Set Up Storage (Optional)

For image uploads:

1. Go to **Storage** in Supabase dashboard
2. Create a new bucket called `food-images`
3. Set bucket to **Public** for food item images
4. Create another bucket called `avatars` for user profile pictures

### Storage Policies:

```sql
-- Allow public read access to food images
CREATE POLICY "Public Access"
ON storage.objects FOR SELECT
USING (bucket_id = 'food-images');

-- Allow authenticated users to upload
CREATE POLICY "Authenticated users can upload"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'food-images' AND auth.role() = 'authenticated');
```

## Step 7: Test the Integration

1. Start the development server:
```bash
npm run dev
```

2. Test the following:
   - Browse food items
   - Create an account
   - Add items to cart
   - Place an order

## Project Structure

```
Ecopantri/
├── src/
│   ├── lib/
│   │   └── supabase.ts           # Supabase client initialization
│   ├── services/
│   │   ├── authService.ts        # Authentication functions
│   │   ├── foodService.ts        # Food items CRUD
│   │   ├── orderService.ts       # Orders management
│   │   └── storeService.ts       # Store management
│   └── types/
│       └── database.types.ts     # TypeScript types for database
├── supabase/
│   ├── schema.sql                # Database schema
│   └── rate-limiting.sql         # Rate limiting configuration
├── .env                          # Environment variables (not in git)
└── SUPABASE_SETUP.md            # This guide
```

## Using the Services

### Example: Fetching Food Items

```typescript
import { foodService } from './services/foodService';

// Get all food items
const items = await foodService.getAllFoodItems();

// Search food items
const results = await foodService.searchFoodItems('pastry');

// Get items by category
const bakery = await foodService.getFoodItemsByCategory('Bakery');
```

### Example: Creating an Order

```typescript
import { orderService } from './services/orderService';

const order = await orderService.createOrder({
  store_id: 'store-uuid',
  total: 40.00,
  pickup_time: '2026-01-26T10:00:00Z',
  payment_method: 'cash',
  items: [
    { id: 'item-1', quantity: 2, price: 15.00 },
    { id: 'item-2', quantity: 1, price: 10.00 }
  ]
});
```

### Example: Authentication

```typescript
import { authService } from './services/authService';

// Sign up
await authService.signUp('user@example.com', 'password', {
  full_name: 'John Doe',
  user_type: 'customer'
});

// Sign in
const { user } = await authService.signIn('user@example.com', 'password');

// Get current user
const user = await authService.getCurrentUser();
```

## Security Best Practices

1. **Row Level Security (RLS)**: Already enabled on all tables
2. **Rate Limiting**: Configured to prevent abuse
3. **Environment Variables**: Keep credentials in `.env` file
4. **HTTPS**: Always use HTTPS in production
5. **Input Validation**: Validate all user inputs on the client side
6. **SQL Injection**: Supabase client handles parameterization automatically

## Monitoring Rate Limits

Check rate limit statistics:

```sql
SELECT * FROM rate_limit_stats
WHERE hour >= NOW() - INTERVAL '24 hours'
ORDER BY hour DESC;
```

## Troubleshooting

### "Invalid API key"
- Verify `VITE_SUPABASE_ANON_KEY` in `.env` matches your Supabase dashboard
- Restart the dev server after changing `.env`

### "Row Level Security policy violation"
- Check that RLS policies are properly set up
- Verify user is authenticated for protected operations

### "Rate limit exceeded"
- Check `api_rate_limits` table
- Adjust limits in `rate-limiting.sql` if needed
- Clear old rate limit records

### CORS errors
- Supabase automatically handles CORS
- If issues persist, check your project's API settings in dashboard

## Production Checklist

- [ ] Set up proper email templates
- [ ] Configure custom domain (optional)
- [ ] Enable database backups
- [ ] Set up monitoring and alerts
- [ ] Review and adjust rate limits
- [ ] Enable 2FA for Supabase account
- [ ] Set up proper error logging
- [ ] Test all authentication flows
- [ ] Verify RLS policies are working correctly
- [ ] Set up staging environment

## Support

For Supabase-specific issues:
- [Supabase Documentation](https://supabase.com/docs)
- [Supabase Discord](https://discord.supabase.com)
- [GitHub Issues](https://github.com/supabase/supabase/issues)

## Next Steps

1. Integrate the services into your React components
2. Add real-time subscriptions for live updates
3. Implement image upload for food items
4. Set up email notifications for orders
5. Add analytics and monitoring
