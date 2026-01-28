-- Database Schema and RLS Policies for Ecopantri

-- 1. Profiles Table
-- Ensure profiles can only be updated by the owner
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own profile"
ON profiles FOR SELECT
USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
ON profiles FOR UPDATE
USING (auth.uid() = id);

-- 2. Stores Table
ALTER TABLE stores ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view stores"
ON stores FOR SELECT
USING (true);

CREATE POLICY "Store owners can update their own store"
ON stores FOR UPDATE
USING (auth.uid() = owner_id); -- Assuming owner_id column exists and links to auth.users

-- 3. Food Items Table
ALTER TABLE food_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view food items"
ON food_items FOR SELECT
USING (true);

CREATE POLICY "Store owners can manage their own food items"
ON food_items FOR ALL
USING (EXISTS (
    SELECT 1 FROM stores
    WHERE stores.id = food_items.store_id
    AND stores.owner_id = auth.uid()
));

-- 4. Orders Table
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Customers can view their own orders"
ON orders FOR SELECT
USING (auth.uid() = customer_id);

CREATE POLICY "Stores can view orders for their items"
ON orders FOR SELECT
USING (EXISTS (
    SELECT 1 FROM stores
    WHERE stores.id = orders.store_id
    AND stores.owner_id = auth.uid()
));

-- 5. User Addresses
ALTER TABLE user_addresses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own addresses"
ON user_addresses FOR ALL
USING (auth.uid() = user_id);

-- Storage Policies (Avatars and Food Items)
-- Assuming 'avatars' and 'food-items' buckets exist

-- Avatars
CREATE POLICY "Avatar images are publicly accessible"
ON storage.objects FOR SELECT
USING (bucket_id = 'avatars');

CREATE POLICY "Users can upload their own avatar"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);

-- Food Items
CREATE POLICY "Food item images are publicly accessible"
ON storage.objects FOR SELECT
USING (bucket_id = 'food-items');

CREATE POLICY "Store owners can upload food images"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'food-items' AND EXISTS (
    SELECT 1 FROM stores
    WHERE stores.owner_id = auth.uid()
));
