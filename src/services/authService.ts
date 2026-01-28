import { supabase } from '../lib/supabase';

export const authService = {
  // Sign up
  async signUp(email: string, password: string, userData: {
    full_name?: string;
    phone?: string;
    user_type: 'customer' | 'store';
  }) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: userData,
      },
    });

    if (error) throw error;
    return data;
  },

  // Sign in
  async signIn(email: string, password: string) {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        // Handle specific 400 errors from Supabase
        if (error.status === 400) {
          throw new Error('Invalid email or password. Please try again.');
        }
        throw error;
      }

      return data;
    } catch (err: any) {
      throw err;
    }
  },

  // Sign out
  async signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  },

  // Get current user
  async getCurrentUser() {
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error) throw error;
    return user;
  },

  // Get user profile
  async getUserProfile(userId: string) {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (error) throw error;
    return data;
  },

  // Update user profile
  async updateProfile(userId: string, updates: any) {
    const { data, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', userId)
      .select()
      .maybeSingle();

    if (error) throw error;
    return data;
  },

  // Upload avatar
  async uploadAvatar(userId: string, file: File) {
    const fileExt = file.name.split('.').pop();
    const fileName = `${userId}-${Date.now()}.${fileExt}`;
    const filePath = `avatars/${fileName}`;

    // Upload image
    const { error: uploadError } = await supabase.storage
      .from('avatars')
      .upload(filePath, file, {
        upsert: true,
        cacheControl: '3600'
      });

    if (uploadError) {
      console.error('Storage upload error:', uploadError);
      throw new Error(`Upload failed: ${uploadError.message}`);
    }

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from('avatars')
      .getPublicUrl(filePath);

    // Update profile with new avatar URL
    await this.updateProfile(userId, { avatar_url: publicUrl });

    return publicUrl;
  },

  // Reset password
  async resetPassword(email: string) {
    const { error } = await supabase.auth.resetPasswordForEmail(email);
    if (error) throw error;
  },

  // Address Management
  async getUserAddresses(userId: string) {
    const { data, error } = await supabase
      .from('user_addresses')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  },

  async addAddress(userId: string, addressData: { label: string; address: string; latitude: number; longitude: number; is_primary: boolean }) {
    if (addressData.is_primary) {
      // Unset other primary addresses
      await supabase
        .from('user_addresses')
        .update({ is_primary: false })
        .eq('user_id', userId);
    }

    const { data, error } = await supabase
      .from('user_addresses')
      .insert([{
        user_id: userId,
        ...addressData
      }])
      .select()
      .single();

    if (error) throw error;

    // Also update main profile if it's primary or the first one
    if (addressData.is_primary) {
      await this.updateProfile(userId, {
        address: addressData.address,
        latitude: addressData.latitude,
        longitude: addressData.longitude
      });
    }

    return data;
  },

  async deleteAddress(addressId: string) {
    const { error } = await supabase
      .from('user_addresses')
      .delete()
      .eq('id', addressId);

    if (error) throw error;
  },

  async setPrimaryAddress(userId: string, addressId: string) {
    // Unset others
    await supabase
      .from('user_addresses')
      .update({ is_primary: false })
      .eq('user_id', userId);

    // Set new primary
    const { data, error } = await supabase
      .from('user_addresses')
      .update({ is_primary: true })
      .eq('id', addressId)
      .select()
      .single();

    if (error) throw error;

    // Update main profile
    await this.updateProfile(userId, {
      address: data.address,
      latitude: data.latitude,
      longitude: data.longitude
    });

    return data;
  }
};
