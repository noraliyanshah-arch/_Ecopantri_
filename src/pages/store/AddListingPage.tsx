import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Upload, X, Tag } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { Navbar } from '../../components/layout/Navbar';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { foodService } from '../../services/foodService';
import { useAuth } from '../../contexts/AuthContext';
import { sanitizeObject } from '../../utils/sanitization';

interface FormData {
  name: string;
  description: string;
  category: string;
  originalPrice: string;
  discountedPrice: string;
  quantity: string;
  availableUntil: string;
  tags: string[];
  image: File | null;
  existingImageUrl: string | null;
}

export const AddListingPage: React.FC = () => {
  const { id } = useParams();
  const isEditMode = !!id;

  const [formData, setFormData] = useState<FormData>({
    name: '',
    description: '',
    category: '',
    originalPrice: '',
    discountedPrice: '',
    quantity: '',
    availableUntil: '',
    tags: [],
    image: null,
    existingImageUrl: null,
  });

  const [tagInput, setTagInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(isEditMode);
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    if (isEditMode) {
      fetchItem();
    }
  }, [id]);

  const fetchItem = async () => {
    if (!id) return;
    try {
      const item = await foodService.getFoodItemById(id);
      if (item) {
        setFormData({
          name: item.name,
          description: item.description || '',
          category: item.category || '',
          originalPrice: item.original_price.toString(),
          discountedPrice: item.discounted_price.toString(),
          quantity: item.quantity.toString(),
          availableUntil: item.available_until || '',
          tags: item.tags || [],
          image: null,
          existingImageUrl: item.image_url || null,
        });
      }
    } catch (error) {
      console.error('Error fetching item:', error);
      toast.error('Failed to load item details');
      navigate('/store/listings');
    } finally {
      setIsFetching(false);
    }
  };

  const categories = ['Bakery', 'Fresh', 'Japanese', 'Chinese', 'Western', 'Beverages', 'Desserts'];

  const handleAddTag = () => {
    if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, tagInput.trim()],
      }));
      setTagInput('');
    }
  };

  const handleRemoveTag = (tag: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(t => t !== tag),
    }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFormData(prev => ({ ...prev, image: e.target.files![0] }));
    }
  };

  const calculateDiscount = () => {
    const original = parseFloat(formData.originalPrice);
    const discounted = parseFloat(formData.discountedPrice);
    if (original > 0 && discounted > 0) {
      return Math.round(((original - discounted) / original) * 100);
    }
    return 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    if (!formData.name || !formData.description || !formData.category || !formData.originalPrice || !formData.discountedPrice || !formData.quantity) {
      toast.error('Please fill in all required fields');
      return;
    }

    setIsLoading(true);
    try {
      const sanitizedData = sanitizeObject({
        store_id: user.id,
        name: formData.name,
        description: formData.description,
        category: formData.category,
        original_price: parseFloat(formData.originalPrice),
        discounted_price: parseFloat(formData.discountedPrice),
        discount: calculateDiscount(),
        quantity: parseInt(formData.quantity),
        available_until: formData.availableUntil,
        tags: formData.tags,
      });

      if (isEditMode && id) {
        await foodService.updateFoodItem(id, sanitizedData, formData.image || undefined);
        toast.success('Listing updated successfully!');
      } else {
        await foodService.addFoodItem(sanitizedData, formData.image || undefined);
        toast.success('Listing published successfully!');
      }

      navigate('/store/listings');
    } catch (error: any) {
      console.error('Error saving listing:', error);
      toast.error(error.message || 'Failed to save listing');
    } finally {
      setIsLoading(false);
    }
  };

  if (isFetching) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar userType="store" />
        <div className="flex flex-col items-center justify-center py-20">
          <LoadingSpinner size="lg" />
          <p className="mt-4 text-gray-500 font-bold">Loading item details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar userType="store" />

      <main className="max-w-5xl mx-auto px-6 py-8">
        <Link to="/store/listings" className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 font-bold transition-all hover:-translate-x-1">
          <ArrowLeft size={18} />
          Back to Listings
        </Link>

        <h1 className="text-4xl font-black mb-8">{isEditMode ? 'Edit Listing' : 'Add New Listing'}</h1>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Basic Info */}
            <Card className="p-6">
              <h2 className="text-xl font-black mb-6">Basic Information</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    Item Name *
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="e.g., Surplus Pastry Box"
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#bb2233] focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    Description *
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Describe your surplus food item..."
                    rows={4}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#bb2233] focus:border-transparent resize-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    Category *
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#bb2233] focus:border-transparent"
                  >
                    <option value="">Select category</option>
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
              </div>
            </Card>

            {/* Pricing */}
            <Card className="p-6">
              <h2 className="text-xl font-black mb-6">Pricing</h2>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    Original Price (RM) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.originalPrice}
                    onChange={(e) => setFormData(prev => ({ ...prev, originalPrice: e.target.value }))}
                    placeholder="45.00"
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#bb2233] focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    Discounted Price (RM) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.discountedPrice}
                    onChange={(e) => setFormData(prev => ({ ...prev, discountedPrice: e.target.value }))}
                    placeholder="15.00"
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#bb2233] focus:border-transparent"
                  />
                  {calculateDiscount() > 0 && (
                    <p className="text-sm text-green-600 font-bold mt-2">
                      {calculateDiscount()}% discount
                    </p>
                  )}
                </div>
              </div>
            </Card>

            {/* Inventory */}
            <Card className="p-6">
              <h2 className="text-xl font-black mb-6">Inventory & Availability</h2>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    Quantity Available *
                  </label>
                  <input
                    type="number"
                    value={formData.quantity}
                    onChange={(e) => setFormData(prev => ({ ...prev, quantity: e.target.value }))}
                    placeholder="5"
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#bb2233] focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    Available Until *
                  </label>
                  <input
                    type="text"
                    value={formData.availableUntil}
                    onChange={(e) => setFormData(prev => ({ ...prev, availableUntil: e.target.value }))}
                    placeholder="e.g., 2 hours, 5:00 PM"
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#bb2233] focus:border-transparent"
                  />
                </div>
              </div>
            </Card>

            {/* Tags */}
            <Card className="p-6">
              <h2 className="text-xl font-black mb-6">Tags</h2>
              <div className="flex flex-wrap gap-2 mb-4">
                {formData.tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-2 px-3 py-1 bg-[#bb2233]/10 text-[#bb2233] rounded-full text-sm font-bold"
                  >
                    {tag}
                    <button
                      onClick={() => handleRemoveTag(tag)}
                      className="hover:bg-[#bb2233]/20 rounded-full p-0.5"
                    >
                      <X size={14} />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleAddTag()}
                  placeholder="Add tag (e.g., Fresh, Vegetarian)"
                  className="flex-1 px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#bb2233] focus:border-transparent"
                />
                <Button onClick={handleAddTag} size="sm">
                  <Tag size={16} />
                  Add
                </Button>
              </div>
            </Card>

            {/* Image Upload */}
            <Card className="p-6">
              <h2 className="text-xl font-black mb-6">Product Image</h2>
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center">
                {formData.image ? (
                  <div className="space-y-4">
                    <img
                      src={URL.createObjectURL(formData.image)}
                      alt="Preview"
                      className="max-h-64 mx-auto rounded-xl object-cover"
                    />
                    <button
                      onClick={() => setFormData(prev => ({ ...prev, image: null }))}
                      className="text-red-600 font-bold text-sm hover:underline"
                    >
                      Remove New Image
                    </button>
                  </div>
                ) : formData.existingImageUrl ? (
                  <div className="space-y-4">
                    <img
                      src={formData.existingImageUrl}
                      alt="Existing"
                      className="max-h-64 mx-auto rounded-xl object-cover"
                    />
                    <label className="text-blue-600 font-bold text-sm hover:underline cursor-pointer">
                      Replace Image
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="hidden"
                      />
                    </label>
                  </div>
                ) : (
                  <div>
                    <Upload size={48} className="mx-auto text-gray-400 mb-4" />
                    <p className="font-bold mb-2">Upload product image</p>
                    <p className="text-sm text-gray-600 mb-4">PNG, JPG up to 5MB</p>
                    <label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="hidden"
                      />
                      <span className="inline-flex items-center justify-center px-4 py-2 border-2 border-gray-300 bg-white text-gray-900 rounded-xl font-bold hover:bg-gray-50 cursor-pointer transition-all active:scale-95">
                        Choose File
                      </span>
                    </label>
                  </div>
                )}
              </div>
            </Card>
          </div>

          {/* Preview Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-24">
              <Card className="p-6">
                <h2 className="text-xl font-black mb-6">Preview</h2>
                <div className="border border-gray-200 rounded-xl overflow-hidden">
                  <div className="aspect-[4/3] bg-gray-100 flex items-center justify-center">
                    {formData.image ? (
                      <img
                        src={URL.createObjectURL(formData.image)}
                        alt="Preview"
                        className="w-full h-full object-cover"
                      />
                    ) : formData.existingImageUrl ? (
                      <img
                        src={formData.existingImageUrl}
                        alt="Preview"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="text-gray-400 text-center">
                        <Upload size={32} className="mx-auto mb-2" />
                        <p className="text-xs">No image</p>
                      </div>
                    )}
                  </div>
                  <div className="p-4">
                    <h3 className="font-black text-lg mb-2">
                      {formData.name || 'Item Name'}
                    </h3>
                    <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                      {formData.description || 'Item description will appear here...'}
                    </p>
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <span className="text-xl font-black text-[#bb2233]">
                          RM {formData.discountedPrice || '0.00'}
                        </span>
                        {formData.originalPrice && (
                          <span className="text-sm text-gray-400 line-through ml-2">
                            RM {formData.originalPrice}
                          </span>
                        )}
                      </div>
                      {calculateDiscount() > 0 && (
                        <span className="bg-[#bb2233] text-white px-2 py-1 rounded-full text-xs font-bold">
                          -{calculateDiscount()}%
                        </span>
                      )}
                    </div>
                    {formData.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {formData.tags.map((tag) => (
                          <span
                            key={tag}
                            className="px-2 py-1 bg-gray-100 text-gray-600 rounded-lg text-xs font-bold"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <Button
                  className="w-full mt-6"
                  size="lg"
                  onClick={handleSubmit}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <LoadingSpinner size="sm" className="mr-2" />
                      {isEditMode ? 'Updating...' : 'Publishing...'}
                    </>
                  ) : (
                    isEditMode ? 'Update Listing' : 'Publish Listing'
                  )}
                </Button>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
