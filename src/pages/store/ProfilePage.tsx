import React, { useState, useEffect } from 'react';
import { Store, MapPin, Phone, Mail, Clock, Star, Loader2, Save, Camera } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { Navbar } from '../../components/layout/Navbar';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { useAuth } from '../../contexts/AuthContext';
import { storeService } from '../../services/storeService';
import { sanitizeObject } from '../../utils/sanitization';
import { MapComponent } from '../../components/location/MapComponent';

export const StoreProfilePage: React.FC = () => {
  const { user, profile, refreshProfile } = useAuth();
  const [storeData, setStoreData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [showMap, setShowMap] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    address: '',
    phone: '',
    email: '',
    openingTime: '',
    closingTime: '',
    description: '',
    latitude: 3.1390, // Default to KL
    longitude: 101.6869,
  });

  useEffect(() => {
    fetchStore();
  }, [user]);

  const fetchStore = async () => {
    if (!user) return;
    try {
      const data = await storeService.getStoreById(user.id);
      setStoreData(data);
      if (data) {
        setFormData({
          name: data.name || '',
          address: data.address || '',
          phone: data.phone || '',
          email: data.email || '',
          openingTime: data.opening_time || '',
          closingTime: data.closing_time || '',
          description: data.description || '',
          latitude: data.latitude || 3.1390,
          longitude: data.longitude || 101.6869,
        });
      }
    } catch (error) {
      console.error('Error fetching store:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLocationSelect = async (lat: number, lng: number) => {
    setFormData(prev => ({ ...prev, latitude: lat, longitude: lng }));
    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
      const data = await response.json();
      if (data && data.display_name) {
        setFormData(prev => ({ ...prev, address: data.display_name }));
      }
    } catch (error) {
      console.error('Error reverse geocoding:', error);
    }
  };

  const handleSave = async () => {
    if (!user) return;
    setIsSaving(true);
    try {
      const sanitized = sanitizeObject({
        name: formData.name,
        address: formData.address,
        phone: formData.phone,
        email: formData.email,
        opening_time: formData.openingTime,
        closing_time: formData.closingTime,
        description: formData.description,
        latitude: formData.latitude,
        longitude: formData.longitude,
      });

      await storeService.updateStore(user.id, sanitized);
      await refreshProfile();
      toast.success('Store profile updated!');
    } catch (error: any) {
      toast.error(error.message || 'Failed to update store');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar userType="store" />
        <div className="flex items-center justify-center h-[60vh]">
          <Loader2 className="animate-spin text-[#bb2233]" size={48} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar userType="store" />

      <main className="max-w-5xl mx-auto px-6 py-8">
        <h1 className="text-4xl font-black mb-8">Store Profile</h1>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Profile Info */}
          <div className="lg:col-span-2 space-y-6">
            {/* Store Details */}
            <Card className="p-6">
              <h2 className="text-xl font-black mb-6 flex items-center gap-2">
                <Store size={20} className="text-[#bb2233]" />
                Store Information
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-gray-600 mb-2">Store Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#bb2233] focus:border-transparent"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <label className="block text-sm font-bold text-gray-600 flex items-center gap-2">
                      <MapPin size={16} />
                      Address
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowMap(!showMap)}
                      className="text-xs font-bold text-[#bb2233] hover:underline flex items-center gap-1"
                    >
                      {showMap ? 'Close Map' : 'Set Location on Map'}
                    </button>
                  </div>
                  <textarea
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    rows={2}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#bb2233] focus:border-transparent resize-none"
                    placeholder="Enter your full address"
                  />
                  {showMap && (
                    <div className="h-[300px] rounded-2xl overflow-hidden border-2 border-[#bb2233]/20">
                      <MapComponent
                        center={[formData.latitude, formData.longitude]}
                        zoom={15}
                        onLocationSelect={handleLocationSelect}
                      />
                    </div>
                  )}
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-600 mb-2 flex items-center gap-2">
                      <Phone size={16} />
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#bb2233] focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-600 mb-2 flex items-center gap-2">
                      <Mail size={16} />
                      Email
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#bb2233] focus:border-transparent"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-600 mb-2 flex items-center gap-2">
                    <Clock size={16} />
                    Operating Hours
                  </label>
                  <div className="grid md:grid-cols-2 gap-4">
                    <input
                      type="text"
                      value={formData.openingTime}
                      onChange={(e) => setFormData({ ...formData, openingTime: e.target.value })}
                      placeholder="Opening time"
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#bb2233] focus:border-transparent"
                    />
                    <input
                      type="text"
                      value={formData.closingTime}
                      onChange={(e) => setFormData({ ...formData, closingTime: e.target.value })}
                      placeholder="Closing time"
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#bb2233] focus:border-transparent"
                    />
                  </div>
                </div>
              </div>
            </Card>

            {/* Store Description */}
            <Card className="p-6">
              <h2 className="text-xl font-black mb-4">Store Description</h2>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={4}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#bb2233] focus:border-transparent resize-none"
              />
            </Card>

            <Button
              className="w-full py-6 text-lg"
              onClick={handleSave}
              disabled={isSaving}
            >
              {isSaving ? <Loader2 className="animate-spin mr-2" /> : <Save className="mr-2" size={20} />}
              Save Profile Changes
            </Button>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Store Image */}
            <Card className="p-6 text-center">
              <div className="w-32 h-32 rounded-2xl overflow-hidden bg-gradient-to-br from-[#bb2233] to-[#e63946] flex items-center justify-center mx-auto mb-4 text-white">
                {storeData?.image_url ? (
                  <img src={storeData.image_url} alt={storeData.name} className="w-full h-full object-cover" />
                ) : (
                  <Store size={48} />
                )}
              </div>
              <h3 className="text-xl font-black mb-1">{storeData?.name || 'Store Name'}</h3>
              <div className="flex items-center justify-center gap-1 mb-4">
                <Star size={16} className="text-yellow-400 fill-yellow-400" />
                <span className="font-bold">{storeData?.rating || '0.0'}</span>
                <span className="text-gray-600 text-sm">({storeData?.review_count || 0} reviews)</span>
              </div>
              <Button variant="outline" size="sm" className="w-full">
                <Camera size={16} className="mr-2" />
                Change Logo
              </Button>
            </Card>

            {/* Verification Badge */}
            <Card className="p-6 bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-full bg-green-500 flex items-center justify-center">
                  <Star size={20} className="text-white fill-white" />
                </div>
                <div>
                  <p className="font-black text-green-900">Verified Store</p>
                  <p className="text-xs text-green-700">Since {profile?.created_at ? new Date(profile.created_at).getFullYear() : '2025'}</p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
};
