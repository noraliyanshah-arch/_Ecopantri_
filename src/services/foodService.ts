import { supabase } from '../lib/supabase';
import { FoodItem } from '../types';

export const foodService = {
  // Get all food items with store information
  async getAllFoodItems(): Promise<FoodItem[]> {
    const { data, error } = await supabase
      .from('food_items')
      .select(`
        *,
        stores (
          id,
          name,
          image_url,
          rating,
          distance
        )
      `)
      .gt('quantity', 0)
      .order('created_at', { ascending: false });

    if (error) throw error;

    return data.map((item: any) => ({
      id: item.id,
      name: item.name,
      description: item.description,
      image: item.image_url || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c',
      originalPrice: item.original_price,
      discountedPrice: item.discounted_price,
      discount: item.discount,
      store: {
        id: item.stores.id,
        name: item.stores.name,
        image: item.stores.image_url || '',
        rating: item.stores.rating,
        distance: item.stores.distance || '0 km',
      },
      category: item.category,
      availableUntil: item.available_until,
      quantity: item.quantity,
      tags: item.tags || [],
    }));
  },

  // Get food items by category
  async getFoodItemsByCategory(category: string): Promise<FoodItem[]> {
    const { data, error } = await supabase
      .from('food_items')
      .select(`
        *,
        stores (
          id,
          name,
          image_url,
          rating,
          distance
        )
      `)
      .eq('category', category)
      .gt('quantity', 0)
      .order('created_at', { ascending: false });

    if (error) throw error;

    return data.map((item: any) => ({
      id: item.id,
      name: item.name,
      description: item.description,
      image: item.image_url || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c',
      originalPrice: item.original_price,
      discountedPrice: item.discounted_price,
      discount: item.discount,
      store: {
        id: item.stores.id,
        name: item.stores.name,
        image: item.stores.image_url || '',
        rating: item.stores.rating,
        distance: item.stores.distance || '0 km',
      },
      category: item.category,
      availableUntil: item.available_until,
      quantity: item.quantity,
      tags: item.tags || [],
    }));
  },

  // Search food items
  async searchFoodItems(query: string): Promise<FoodItem[]> {
    const { data, error } = await supabase
      .from('food_items')
      .select(`
        *,
        stores (
          id,
          name,
          image_url,
          rating,
          distance
        )
      `)
      .or(`name.ilike.%${query}%,description.ilike.%${query}%`)
      .gt('quantity', 0)
      .order('created_at', { ascending: false });

    if (error) throw error;

    return data.map((item: any) => ({
      id: item.id,
      name: item.name,
      description: item.description,
      image: item.image_url || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c',
      originalPrice: item.original_price,
      discountedPrice: item.discounted_price,
      discount: item.discount,
      store: {
        id: item.stores.id,
        name: item.stores.name,
        image: item.stores.image_url || '',
        rating: item.stores.rating,
        distance: item.stores.distance || '0 km',
      },
      category: item.category,
      availableUntil: item.available_until,
      quantity: item.quantity,
      tags: item.tags || [],
    }));
  },

  // Add new food item (for stores)
  async addFoodItem(item: {
    store_id: string;
    name: string;
    description: string;
    image_url?: string;
    original_price: number;
    discounted_price: number;
    discount: number;
    category: string;
    available_until: string;
    quantity: number;
    tags?: string[];
  }, imageFile?: File) {
    let finalImageUrl = item.image_url;

    if (imageFile) {
      finalImageUrl = await this.uploadFoodImage(item.store_id, imageFile);
    }

    const { data, error } = await supabase
      .from('food_items')
      .insert([{ ...item, image_url: finalImageUrl }])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Upload food item image
  async uploadFoodImage(storeId: string, file: File) {
    const fileExt = file.name.split('.').pop();
    const fileName = `${storeId}-${Date.now()}.${fileExt}`;
    const filePath = fileName;

    const { error: uploadError } = await supabase.storage
      .from('food-items')
      .upload(filePath, file, {
        upsert: true,
        cacheControl: '3600'
      });

    if (uploadError) {
      throw new Error(`Food image upload failed: ${uploadError.message}`);
    }

    const { data: { publicUrl } } = supabase.storage
      .from('food-items')
      .getPublicUrl(filePath);

    return publicUrl;
  },

  // Get food item by ID
  async getFoodItemById(id: string): Promise<any> {
    const { data, error } = await supabase
      .from('food_items')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data;
  },

  // Update food item
  async updateFoodItem(id: string, updates: any, imageFile?: File) {
    let finalImageUrl = updates.image_url;

    if (imageFile) {
      finalImageUrl = await this.uploadFoodImage(updates.store_id || id, imageFile);
    }

    const { data, error } = await supabase
      .from('food_items')
      .update({ ...updates, image_url: finalImageUrl })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Delete food item
  async deleteFoodItem(id: string) {
    const { error } = await supabase
      .from('food_items')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },
};
