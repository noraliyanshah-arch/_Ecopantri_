# Authentication System Guide

Complete guide for the EcoPantri authentication system.

## Overview

The authentication system supports two user types:
- **Customers** - Browse and purchase surplus food
- **Store Owners** - List surplus food items and manage orders

## Features

✅ Email/password authentication via Supabase
✅ User type selection (Customer/Store Owner)
✅ Protected routes based on user type
✅ Automatic redirection to appropriate dashboard
✅ Session persistence
✅ Logout functionality
✅ Beautiful modal-based UI

## How to Use

### For Customers

1. **Sign Up:**
   - Click "Login/Signup" or "Start Saving" button on landing page
   - Select "Customer" user type
   - Fill in your details (name, email, password)
   - Click "Create Account"
   - You'll be automatically redirected to `/customer` (Browse page)

2. **Sign In:**
   - Click "Login/Signup" button
   - Switch to "Sign In" mode
   - Enter your email and password
   - Click "Sign In"
   - You'll be redirected to `/customer`

### For Store Owners

1. **Sign Up:**
   - Click "Become a Partner" button on landing page
   - Or click "Partner with Us" in footer
   - Select "Store Owner" user type
   - Fill in your store details (name, email, password, phone)
   - Click "Create Account"
   - You'll be automatically redirected to `/store` (Dashboard)

2. **Sign In:**
   - Click "Login/Signup" button
   - Switch to "Sign In" mode
   - Enter your email and password
   - Click "Sign In"
   - You'll be redirected to `/store` based on your user type

### Logout

- Click the "Logout" button in the navigation bar (desktop)
- Or open mobile menu and click "Logout" (mobile)
- You'll be redirected to the landing page

## Protected Routes

All routes are now protected and require authentication:

### Customer Routes
- `/customer` - Browse food items
- `/customer/cart` - Shopping cart
- `/customer/checkout` - Checkout process
- `/customer/profile` - User profile

### Store Routes
- `/store` - Dashboard with metrics
- `/store/listings/new` - Add new food listing
- `/store/orders` - Manage orders
- `/store/profile` - Store profile

## User Type Enforcement

The system automatically enforces user types:
- Customers trying to access `/store` routes → Redirected to `/customer`
- Store owners trying to access `/customer` routes → Redirected to `/store`
- Unauthenticated users → Redirected to landing page

## Authentication Flow

```
Landing Page
    ↓
[Click Login/Signup]
    ↓
Auth Modal Opens
    ↓
Select User Type (Customer/Store)
    ↓
Sign Up or Sign In
    ↓
Authentication Success
    ↓
Profile Loaded
    ↓
Redirect to Dashboard
    ↓
[Customer → /customer]
[Store → /store]
```

## Testing the System

### Test as Customer:
1. Go to http://localhost:5173
2. Click "Start Saving"
3. Sign up as Customer
4. Browse food items
5. Test cart and checkout

### Test as Store Owner:
1. Go to http://localhost:5173
2. Click "Become a Partner"
3. Sign up as Store Owner
4. View dashboard
5. Add food listings
6. Manage orders

## Components Created

### 1. AuthContext (`src/contexts/AuthContext.tsx`)
- Manages authentication state globally
- Provides `user`, `profile`, `loading` state
- Exposes `signIn`, `signUp`, `signOut` functions
- Listens to Supabase auth state changes

### 2. AuthModal (`src/components/auth/AuthModal.tsx`)
- Beautiful modal for login/signup
- User type selector
- Form validation
- Error handling
- Loading states

### 3. ProtectedRoute (`src/components/auth/ProtectedRoute.tsx`)
- Wraps routes that require authentication
- Checks user type matches required type
- Shows loading state while checking auth
- Redirects unauthenticated users

## Database Setup Required

Before testing, make sure you've set up the Supabase database:

1. Go to your Supabase dashboard
2. Run `supabase/schema.sql` in SQL Editor
3. This creates the `profiles` table and authentication trigger

## Environment Variables

Make sure `.env` is set up with:
```env
VITE_SUPABASE_URL=https://rpgcrjjilyqcjlmgimdm.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key
```

## Common Issues

### "User not found" error
- Make sure you've run the database schema
- Check that the `profiles` table exists
- Verify the trigger `on_auth_user_created` is active

### Redirect loop
- Clear browser localStorage
- Sign out and sign in again
- Check that user profile has correct `user_type`

### Modal not opening
- Check browser console for errors
- Verify Supabase credentials in `.env`
- Restart dev server after changing `.env`

## Security Features

- ✅ Passwords hashed by Supabase Auth
- ✅ JWT tokens for session management
- ✅ Row Level Security on database
- ✅ Protected routes on frontend
- ✅ User type validation
- ✅ Secure session storage

## Next Steps

After authentication is working:
1. Connect real food items from database
2. Implement real cart functionality with Supabase
3. Add order creation to database
4. Set up email verification (optional)
5. Add password reset functionality
6. Implement profile editing

## Support

If you encounter issues:
1. Check browser console for errors
2. Verify Supabase dashboard for auth logs
3. Check that database schema is properly set up
4. Ensure `.env` variables are correct
