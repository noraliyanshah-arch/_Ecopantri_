import React, { useState, useEffect } from 'react';
import { Search, Filter, MapPin, Star, Clock, Plus, Minus, LayoutGrid, Map as MapIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Navbar } from '../../components/layout/Navbar';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { FoodItem, Store } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import { useCart } from '../../contexts/CartContext';
import { foodService } from '../../services/foodService';
import { storeService } from '../../services/storeService';
import { StoreMapComponent } from '../../components/location/StoreMapComponent';
import toast from 'react-hot-toast';
import { useTranslation } from '../../hooks/useTranslation';

export const BrowsePage: React.FC = () => {
  const { profile } = useAuth();
  const { cartItems, addItem, updateQuantity, totalItems } = useCart();
  const { t } = useTranslation();

  const [foodItems, setFoodItems] = useState<FoodItem[]>([]);
  const [stores, setStores] = useState<Store[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid');

  useEffect(() => {
    fetchFoodItems();
  }, []);

  const fetchFoodItems = async () => {
    try {
      setLoading(true);
      const [foodData, storeData] = await Promise.all([
        foodService.getAllFoodItems(),
        storeService.getAllStores()
      ]);
      setFoodItems(foodData);
      setStores(storeData);
    } catch (error: any) {
      console.error('Error fetching data:', error);
      toast.error('Failed to load data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const categories = [
    { label: t('common.all'), value: 'All' },
    { label: t('common.bakery'), value: 'Bakery' },
    { label: t('common.fresh'), value: 'Fresh' },
    { label: t('common.japanese'), value: 'Japanese' },
    { label: t('common.chinese'), value: 'Chinese' },
    { label: t('common.western'), value: 'Western' }
  ];

  const filteredItems = foodItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.store.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar userType="customer" cartCount={totalItems} />

      {/* Hero Search Section */}
      <div className="bg-gradient-to-br from-[#bb2233] to-[#e63946] text-white py-12">
        <div className="max-w-7xl mx-auto px-6">
          <h1 className="text-4xl md:text-5xl font-black mb-4">{t('heroTitle')}</h1>
          <p className="text-xl opacity-90 mb-8">{t('heroDesc')}</p>

          <div className="relative max-w-2xl">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder={t('common.search')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-4 rounded-2xl text-gray-900 text-lg font-medium focus:outline-none focus:ring-4 focus:ring-white/30 transition-all shadow-lg"
            />
          </div>

          <div className="flex items-center gap-2 mt-4 text-sm">
            <MapPin size={16} />
            <span className="font-bold whitespace-nowrap overflow-hidden text-ellipsis max-w-[250px]">
              {t('common.deliveringTo')}: {profile?.address || "Set location..."}
            </span>
            <Link to="/customer/location" className="ml-2 underline opacity-90 hover:opacity-100 transition-opacity">{t('common.change')}</Link>
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Category Filter */}
        <div className="flex gap-3 mb-8 overflow-x-auto pb-4 scrollbar-hide">
          {categories.map((cat) => (
            <button
              key={cat.value}
              onClick={() => setSelectedCategory(cat.value)}
              className={`px-6 py-3 rounded-full font-bold whitespace-nowrap transition-all ${selectedCategory === cat.value
                ? 'bg-[#bb2233] text-white shadow-lg scale-105'
                : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
                }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Results Count and View Toggle */}
        <div className="flex items-center justify-between mb-6">
          <p className="text-gray-600 font-bold">
            {loading ? t('common.findingItems') : `${filteredItems.length} ${t('common.itemsAvailable')}`}
          </p>
          <div className="flex items-center gap-3">
            <div className="flex bg-white rounded-xl border border-gray-200 p-1">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-[#bb2233] text-white shadow-md' : 'text-gray-400 hover:text-gray-600'}`}
              >
                <LayoutGrid size={20} />
              </button>
              <button
                onClick={() => setViewMode('map')}
                className={`p-2 rounded-lg transition-all ${viewMode === 'map' ? 'bg-[#bb2233] text-white shadow-md' : 'text-gray-400 hover:text-gray-600'}`}
              >
                <MapIcon size={20} />
              </button>
            </div>
            <button className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-gray-200 hover:bg-gray-50 font-bold text-sm transition-colors">
              <Filter size={18} />
              {t('common.filters')}
            </button>
          </div>
        </div>

        {loading ? (
          <div className="py-20">
            <LoadingSpinner size="lg" />
            <p className="text-center mt-4 text-gray-500 font-medium">Fetching the best deals for you...</p>
          </div>
        ) : viewMode === 'map' ? (
          <div className="h-[600px] rounded-3xl overflow-hidden shadow-xl border-4 border-white">
            <StoreMapComponent
              stores={stores}
              center={[profile?.latitude || 3.1390, profile?.longitude || 101.6869]}
              zoom={12}
              onStoreClick={(storeName) => {
                setSearchQuery(storeName);
                setViewMode('grid');
              }}
            />
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="py-20 text-center">
            <div className="text-5xl mb-4">🥐</div>
            <h3 className="text-2xl font-black mb-2">{t('common.noItemsFound')}</h3>
            <p className="text-gray-500">{t('common.tryDifferent')}</p>
          </div>
        ) : (
          /* Food Items Grid */
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.map((item) => {
              const cartItem = cartItems.find(i => i.id === item.id);
              const cartQuantity = cartItem ? cartItem.cartQuantity : 0;

              return (
                <Card key={item.id} className="overflow-hidden group hover:shadow-2xl transition-all duration-300">
                  {/* Image */}
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                    />
                    <div className="absolute top-4 left-4">
                      <div className="bg-[#bb2233] text-white px-3 py-1 rounded-full text-xs font-black shadow-lg">
                        -{item.discount}%
                      </div>
                    </div>
                    <div className="absolute top-4 right-4">
                      <div className="bg-black/60 backdrop-blur-md text-white px-2 py-1 rounded-lg text-xs font-bold flex items-center gap-1 shadow-lg">
                        <Clock size={12} />
                        {item.availableUntil}
                      </div>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-5">
                    {/* Store Info */}
                    <div className="flex items-center gap-2 mb-3">
                      <img
                        src={item.store.image || 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=50'}
                        alt={item.store.name}
                        className="w-6 h-6 rounded-full object-cover border border-gray-100"
                      />
                      <span className="text-sm font-bold text-gray-600 truncate">{item.store.name}</span>
                      <div className="flex items-center gap-1 ml-auto">
                        <Star size={14} className="text-yellow-400 fill-yellow-400" />
                        <span className="text-xs font-bold">{item.store.rating}</span>
                      </div>
                    </div>

                    <h3 className="text-xl font-black mb-2 line-clamp-1">{item.name}</h3>
                    <p className="text-sm text-gray-600 mb-4 line-clamp-2 min-h-[40px]">{item.description}</p>

                    {/* Tags */}
                    <div className="flex flex-wrap gap-2 mb-4 h-[24px] overflow-hidden">
                      {item.tags.map((tag) => (
                        <span
                          key={tag}
                          className="px-2 py-1 bg-gray-100 text-gray-600 rounded-lg text-xs font-bold"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    {/* Price and Add to Cart */}
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-2xl font-black text-[#bb2233]">
                            RM {item.discountedPrice.toFixed(2)}
                          </span>
                          <span className="text-sm text-gray-400 line-through">
                            RM {item.originalPrice.toFixed(2)}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 mt-1 font-bold">
                          {item.quantity} left
                        </p>
                      </div>

                      {cartQuantity === 0 ? (
                        <Button
                          onClick={() => addItem(item)}
                          className="rounded-xl shadow-md hover:shadow-lg transition-all"
                          size="sm"
                        >
                          <Plus size={18} />
                          {t('common.add')}
                        </Button>
                      ) : (
                        <div className="flex items-center gap-3 bg-gray-100 rounded-xl px-2 py-1 shadow-inner">
                          <button
                            onClick={() => updateQuantity(item.id, -1)}
                            className="w-8 h-8 rounded-lg bg-white flex items-center justify-center hover:bg-gray-200 transition-colors shadow-sm"
                          >
                            <Minus size={16} />
                          </button>
                          <span className="font-black text-lg w-6 text-center">{cartQuantity}</span>
                          <button
                            onClick={() => updateQuantity(item.id, 1)}
                            disabled={cartQuantity >= item.quantity}
                            className="w-8 h-8 rounded-lg bg-white flex items-center justify-center hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                          >
                            <Plus size={16} />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};
