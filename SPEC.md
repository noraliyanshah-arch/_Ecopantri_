# Ecopantri Specification

## Architecture Overview
Ecopantri is a surplus food rescue marketplace built with React, Vite, and Supabase. It connects local stores with customers to minimize food waste.

### Tech Stack
- **Frontend**: React (with TypeScript), Vite
- **Styling**: TailwindCSS
- **Backend**: Supabase (Auth, Database, Storage)
- **Icons**: Lucide React
- **Notifications**: React Hot Toast
- **State Management**: React Context API (Auth, Cart)

## Data Model (Supabase Schema)

### `profiles`
User profiles for both customers and stores.
- `id`: uuid (Primary Key, references auth.users)
- `email`: string
- `full_name`: string
- `phone`: string
- `user_type`: 'customer' | 'store'
- `avatar_url`: string (URL to storage)
- `created_at`: timestamp

### `stores`
Store-specific information.
- `id`: uuid (Primary Key, references profiles.id)
- `name`: string
- `address`: string
- `opening_time`: string
- `closing_time`: string
- `description`: text
- `image_url`: string
- `rating`: decimal
- `review_count`: integer
- `owner_id`: uuid (references auth.users)

### `food_items`
Listings of surplus food available for purchase.
- `id`: uuid (Primary Key)
- `store_id`: uuid (references stores.id)
- `name`: string
- `description`: text
- `image_url`: string
- `original_price`: decimal
- `discounted_price`: decimal
- `discount`: integer (%)
- `category`: string
- `available_until`: string
- `quantity`: integer
- `tags`: text[]
- `created_at`: timestamp

### `orders`
Customer orders.
- `id`: uuid (Primary Key)
- `customer_id`: uuid (references profiles.id)
- `store_id`: uuid (references stores.id)
- `total_amount`: decimal
- `status`: 'pending' | 'completed' | 'cancelled'
- `pickup_time`: timestamp
- `created_at`: timestamp

### `user_addresses`
Saved addresses for customers.
- `id`: uuid (Primary Key)
- `user_id`: uuid (references profiles.id)
- `label`: string
- `address`: text
- `latitude`: decimal
- `longitude`: decimal
- `is_primary`: boolean

## Security (Row Level Security)
- **Profiles**: Users can only see and update their own profile.
- **Stores**: Publicly readable. Only owners can update their store details.
- **Food Items**: Publicly readable. Only store owners can create, update, or delete items associated with their store.
- **Orders**: Customers can see their own orders. Stores can see orders for items they listed.
- **Addresses**: Users can only manage their own addresses.

## User Journeys
1. **Onboarding**: Sign up as Customer or Store -> Profile setup.
2. **Store Path**: Dashboard -> Add New Listing (Publish) -> Manage Listings.
3. **Customer Path**: Browse (Search/Filter) -> Cart -> Checkout -> Pickup/Order History.
