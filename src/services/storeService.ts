import { supabase } from '../lib/supabase';
import { Store } from '../types';

export const storeService = {
  // Get all stores
  async getAllStores(): Promise<Store[]> {
    const { data, error } = await supabase
      .from('stores')
      .select('*')
      .order('rating', { ascending: false });

    if (error) throw error;

    return data.map((store: any) => ({
      id: store.id,
      name: store.name,
      image: store.image_url || 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5',
      rating: store.rating,
      distance: store.distance || '0 km',
      category: store.category,
      isOpen: store.is_open,
      deliveryTime: store.delivery_time,
      minimumOrder: store.minimum_order,
      address: store.address,
      latitude: store.latitude,
      longitude: store.longitude,
      phone: store.phone,
      email: store.email,
      description: store.description,
      opening_time: store.opening_time,
      closing_time: store.closing_time,
    }));
  },

  // Get store by ID
  async getStoreById(storeId: string) {
    const { data, error } = await supabase
      .from('stores')
      .select('*')
      .eq('id', storeId)
      .maybeSingle();

    if (error) throw error;
    return data;
  },

  // Update store
  async updateStore(storeId: string, updates: any) {
    const { data, error } = await supabase
      .from('stores')
      .upsert({ id: storeId, ...updates })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Get store food items
  async getStoreFoodItems(storeId: string) {
    const { data, error } = await supabase
      .from('food_items')
      .select('*')
      .eq('store_id', storeId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  },

  // Upload store logo
  async uploadStoreLogo(storeId: string, file: File) {
    const fileExt = file.name.split('.').pop();
    const fileName = `${storeId}-logo-${Date.now()}.${fileExt}`;
    const filePath = fileName;

    const { error: uploadError } = await supabase.storage
      .from('avatars')
      .upload(filePath, file, {
        upsert: true,
        cacheControl: '3600'
      });

    if (uploadError) {
      throw new Error(`Store logo upload failed: ${uploadError.message}`);
    }

    const { data: { publicUrl } } = supabase.storage
      .from('avatars')
      .getPublicUrl(filePath);

    // Update store record with new image URL
    await this.updateStore(storeId, { image_url: publicUrl });

    return publicUrl;
  },
};
