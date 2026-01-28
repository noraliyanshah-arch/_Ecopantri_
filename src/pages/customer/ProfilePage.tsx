import React, { useState, useEffect, useRef } from 'react';
import { User, MapPin, Phone, Mail, Package, Heart, LogOut, Camera, Loader2, Save, Trash2 } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '../../components/layout/Navbar';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { useAuth } from '../../contexts/AuthContext';
import { authService } from '../../services/authService';
import { orderService } from '../../services/orderService';
import { translations } from '../../i18n/translations';

export const ProfilePage: React.FC = () => {
  const { profile, user, signOut, updateProfile, uploadAvatar, refreshProfile, lang } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const t = translations[lang];

  // States for form
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [orderCount, setOrderCount] = useState(0);
  const [addresses, setAddresses] = useState<any[]>([]);

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || '');
      setPhone(profile.phone || '');
      fetchStats();
      fetchAddresses();
    }
  }, [profile]);

  const fetchStats = async () => {
    if (user) {
      try {
        const orders = await orderService.getCustomerOrders(user.id);
        setOrderCount(orders.length);
      } catch (error) {
        console.error('Error fetching orders for stats:', error);
      }
    }
  };

  const fetchAddresses = async () => {
    if (user) {
      try {
        const data = await authService.getUserAddresses(user.id);
        setAddresses(data || []);
      } catch (error: any) {
        console.error('Error fetching addresses:', error);
        // Fallback to empty if table doesn't exist yet
        setAddresses([]);
      }
    }
  };

  const handleSave = async () => {
    if (!user) return;
    setIsSaving(true);
    try {
      await updateProfile({
        full_name: fullName.trim(),
        phone: phone.trim(),
      });
      await refreshProfile();
      toast.success(t.saveChanges + ' ' + 'Success');
    } catch (error: any) {
      console.error('Error updating profile:', error);
      toast.error(error.message || 'Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file.');
      return;
    }

    setIsUploading(true);
    try {
      await uploadAvatar(file);
      await refreshProfile();
      toast.success('Photo updated successfully');
    } catch (error) {
      console.error('Error uploading photo:', error);
      toast.error('Photo upload failed. Ensure the "avatars" bucket is public in Supabase.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleSetPrimary = async (addressId: string) => {
    if (!user) return;
    try {
      await authService.setPrimaryAddress(user.id, addressId);
      await refreshProfile();
      await fetchAddresses();
    } catch (error) {
      console.error('Error setting primary address:', error);
    }
  };

  const handleDeleteAddress = async (addressId: string) => {
    try {
      await authService.deleteAddress(addressId);
      await fetchAddresses();
      await refreshProfile();
    } catch (error) {
      console.error('Error deleting address:', error);
    }
  };

  const handleLogout = async () => {
    await signOut();
    navigate('/');
  };

  if (!profile) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar userType="customer" />

      <main className="max-w-5xl mx-auto px-6 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-black">{t.profile}</h1>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Profile Info */}
          <div className="lg:col-span-2 space-y-6">
            {/* Personal Info */}
            <Card className="p-8 shadow-xl border-0 rounded-3xl">
              <h2 className="text-2xl font-black mb-8 flex items-center gap-3">
                <div className="p-2 bg-[#bb2233]/10 rounded-xl">
                  <User size={24} className="text-[#bb2233]" />
                </div>
                {t.personalInfo}
              </h2>
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-bold text-gray-400 uppercase tracking-widest mb-2">{t.fullName}</label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-5 py-4 rounded-2xl border border-gray-100 bg-gray-50 focus:outline-none focus:ring-4 focus:ring-[#bb2233]/10 focus:bg-white focus:border-[#bb2233] transition-all font-medium text-lg"
                    placeholder="Enter your full name"
                  />
                </div>
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-bold text-gray-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                      <Mail size={16} />
                      {t.email}
                    </label>
                    <input
                      type="email"
                      value={profile.email}
                      disabled
                      className="w-full px-5 py-4 rounded-2xl border border-gray-100 bg-gray-100 text-gray-500 cursor-not-allowed font-medium text-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                      <Phone size={16} />
                      {t.phone}
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-5 py-4 rounded-2xl border border-gray-100 bg-gray-50 focus:outline-none focus:ring-4 focus:ring-[#bb2233]/10 focus:bg-white focus:border-[#bb2233] transition-all font-medium text-lg"
                      placeholder="+60 12-345 6789"
                    />
                  </div>
                </div>
                <div className="pt-4">
                  <Button
                    className="w-full py-5 text-xl bg-[#bb2233] hover:bg-[#991b2a] shadow-2xl shadow-[#bb2233]/30 rounded-2xl"
                    onClick={handleSave}
                    disabled={isSaving}
                  >
                    {isSaving ? <Loader2 className="animate-spin" /> : <Save size={24} />}
                    {t.saveChanges}
                  </Button>
                </div>
              </div>
            </Card>

            {/* Addresses */}
            <Card className="p-8 shadow-xl border-0 rounded-3xl">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-black flex items-center gap-3">
                  <div className="p-2 bg-[#bb2233]/10 rounded-xl">
                    <MapPin size={24} className="text-[#bb2233]" />
                  </div>
                  {t.savedAddresses}
                </h2>
                <button
                  onClick={() => navigate('/customer/location')}
                  className="text-[#bb2233] font-bold hover:underline flex items-center gap-1 bg-[#bb2233]/5 px-4 py-2 rounded-xl transition-all"
                >
                  + {t.addAddress}
                </button>
              </div>
              <div className="space-y-4">
                {addresses.length > 0 ? (
                  addresses.map((addr) => (
                    <div key={addr.id} className={`p-6 rounded-2xl border-2 transition-all relative group ${addr.is_primary ? 'border-[#bb2233] bg-[#bb2233]/5' : 'border-gray-100 hover:border-gray-200 bg-white'}`}>
                      <div className="flex items-start gap-4">
                        <div className={`p-3 rounded-xl shadow-sm ${addr.is_primary ? 'bg-[#bb2233] text-white' : 'bg-gray-100 text-gray-400'}`}>
                          <MapPin size={24} />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <p className="font-black text-lg">{addr.label}</p>
                            {addr.is_primary && (
                              <span className="bg-[#bb2233] text-white text-[10px] font-black uppercase px-2 py-0.5 rounded-md">{t.primary}</span>
                            )}
                          </div>
                          <p className="text-gray-600 leading-relaxed font-medium text-sm">{addr.address}</p>
                          <div className="flex gap-4 mt-4">
                            {!addr.is_primary && (
                              <button
                                onClick={() => handleSetPrimary(addr.id)}
                                className="text-xs font-bold text-[#bb2233] hover:underline"
                              >
                                {t.setPrimary}
                              </button>
                            )}
                            <button
                              onClick={() => handleDeleteAddress(addr.id)}
                              className="text-xs font-bold text-gray-400 hover:text-red-600 flex items-center gap-1"
                            >
                              <Trash2 size={12} />
                              {t.delete}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <button
                    onClick={() => navigate('/customer/location')}
                    className="w-full p-8 rounded-3xl border-2 border-dashed border-gray-200 hover:border-[#bb2233] hover:bg-[#bb2233]/5 transition-all font-bold text-gray-400 group"
                  >
                    <div className="flex flex-col items-center gap-2">
                      <MapPin size={32} className="group-hover:scale-110 transition-transform" />
                      {t.noAddresses}
                    </div>
                  </button>
                )}
              </div>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Profile Picture */}
            <Card className="p-8 text-center shadow-xl border-0 rounded-3xl overflow-hidden relative">
              <div className="relative inline-block mb-6 group">
                <div className="w-32 h-32 rounded-full ring-4 ring-white shadow-2xl overflow-hidden bg-gradient-to-br from-[#bb2233] to-[#e63946] flex items-center justify-center">
                  {profile.avatar_url ? (
                    <img
                      src={profile.avatar_url}
                      alt={profile.full_name || ''}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-white text-5xl font-black">
                      {(profile.full_name || profile.email || 'U')[0].toUpperCase()}
                    </span>
                  )}

                  {isUploading && (
                    <div className="absolute inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center border-0">
                      <Loader2 className="animate-spin text-white" size={32} />
                    </div>
                  )}
                </div>

                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute bottom-0 right-0 p-2.5 bg-white rounded-full shadow-xl text-[#bb2233] hover:scale-110 transition-all border border-gray-100"
                >
                  <Camera size={20} />
                </button>
                <input
                  type="file"
                  ref={fileInputRef}
                  className="hidden"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                />
              </div>

              <h3 className="text-2xl font-black mb-1">{profile.full_name || 'Ecopantri User'}</h3>
              <p className="text-sm text-gray-500 font-bold mb-6">{t.memberSince} {new Date(profile.created_at).toLocaleDateString(lang === 'EN' ? 'en-US' : 'ms-MY', { month: 'short', year: 'numeric' })}</p>

              <Button
                variant="outline"
                size="md"
                className="w-full rounded-2xl border-2 border-gray-100 hover:border-[#bb2233]"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
              >
                {isUploading ? <Loader2 className="animate-spin" size={18} /> : <Camera size={18} />}
                {t.changePhoto}
              </Button>
            </Card>

            {/* Quick Stats */}
            <Card className="p-8 shadow-xl border-0 rounded-3xl bg-white relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-green-50 rounded-full -mr-16 -mt-16 z-0" />
              <h3 className="text-xl font-black mb-6 relative z-10">{t.yourImpact}</h3>
              <div className="space-y-6 relative z-10">
                <div className="flex justify-between items-center group">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-gray-50 rounded-lg group-hover:bg-[#bb2233]/10 transition-colors">
                      <Package size={18} className="text-gray-400 group-hover:text-[#bb2233]" />
                    </div>
                    <span className="text-gray-500 font-bold">{t.orders}</span>
                  </div>
                  <span className="font-black text-2xl">{orderCount}</span>
                </div>
                <div className="flex justify-between items-center group">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-gray-50 rounded-lg group-hover:bg-green-100 transition-colors">
                      <Save size={18} className="text-gray-400 group-hover:text-green-600" />
                    </div>
                    <span className="text-gray-500 font-bold">{t.totalSaved}</span>
                  </div>
                  <span className="font-black text-2xl text-green-600">RM {(orderCount * 21.5).toFixed(0)}</span>
                </div>
                <div className="flex justify-between items-center group">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-gray-50 rounded-lg group-hover:bg-[#2A9D8F]/10 transition-colors">
                      <Trash2 size={18} className="text-gray-400 group-hover:text-[#2A9D8F]" />
                    </div>
                    <span className="text-gray-500 font-bold">{t.foodRescued}</span>
                  </div>
                  <span className="font-black text-2xl text-[#2A9D8F]">{(orderCount * 0.7).toFixed(1)} kg</span>
                </div>
              </div>
            </Card>

            {/* Menu */}
            <Card className="p-4 shadow-xl border-0 rounded-3xl">
              <div className="space-y-2">
                <button
                  onClick={() => navigate('/customer/orders')}
                  className="w-full flex items-center gap-4 p-4 rounded-2xl hover:bg-gray-50 transition-all text-left font-bold text-gray-700 hover:text-[#bb2233]"
                >
                  <div className="p-2 bg-gray-100 rounded-xl group-hover:bg-[#bb2233]/10 transition-colors">
                    <Package size={20} />
                  </div>
                  {t.myOrders}
                </button>
                <button
                  onClick={() => navigate('/customer/favorites')}
                  className="w-full flex items-center gap-4 p-4 rounded-2xl hover:bg-gray-50 transition-all text-left font-bold text-gray-700 hover:text-[#bb2233]"
                >
                  <div className="p-2 bg-gray-100 rounded-xl">
                    <Heart size={20} />
                  </div>
                  {t.favorites}
                </button>
                <div className="mt-4 pt-4 border-t border-gray-100">
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-4 p-4 rounded-2xl hover:bg-red-50 transition-all text-left font-bold text-red-600"
                  >
                    <div className="p-2 bg-red-100 rounded-xl">
                      <LogOut size={20} />
                    </div>
                    {t.logout}
                  </button>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
};
