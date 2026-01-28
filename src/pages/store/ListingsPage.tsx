import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Edit2, Trash2, Package, Tag, Clock, AlertCircle } from 'lucide-react';
import { Navbar } from '../../components/layout/Navbar';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { useAuth } from '../../contexts/AuthContext';
import { storeService } from '../../services/storeService';
import { foodService } from '../../services/foodService';
import { toast } from 'react-hot-toast';

export const ListingsPage: React.FC = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [items, setItems] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (user) {
            fetchItems();
        }
    }, [user]);

    const fetchItems = async () => {
        if (!user) return;
        try {
            setLoading(true);
            const data = await storeService.getStoreFoodItems(user.id);
            setItems(data);
        } catch (error) {
            console.error('Error fetching items:', error);
            toast.error('Failed to load listings');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!window.confirm('Are you sure you want to delete this listing?')) return;

        try {
            await foodService.deleteFoodItem(id);
            setItems(prev => prev.filter(item => item.id !== id));
            toast.success('Listing deleted');
        } catch (error) {
            toast.error('Failed to delete listing');
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar userType="store" />

            <main className="max-w-7xl mx-auto px-6 py-8">
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-4xl font-black mb-2">My Listings</h1>
                        <p className="text-gray-600">Manage your surplus food items</p>
                    </div>
                    <Link to="/store/listings/new">
                        <Button size="lg">
                            <Plus size={20} />
                            Add New Listing
                        </Button>
                    </Link>
                </div>

                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20">
                        <LoadingSpinner size="lg" />
                        <p className="mt-4 text-gray-500 font-bold">Loading your listings...</p>
                    </div>
                ) : items.length === 0 ? (
                    <Card className="p-16 text-center">
                        <Package size={64} className="mx-auto text-gray-300 mb-6" />
                        <h2 className="text-2xl font-black mb-2">No listings yet</h2>
                        <p className="text-gray-500 mb-8 max-w-sm mx-auto">
                            Start by adding your first surplus food item to help reduce waste and reach more customers.
                        </p>
                        <Link to="/store/listings/new">
                            <Button>Create Your First Listing</Button>
                        </Link>
                    </Card>
                ) : (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {items.map((item) => (
                            <Card key={item.id} className="overflow-hidden group">
                                <div className="aspect-video relative overflow-hidden bg-gray-100">
                                    {item.image_url ? (
                                        <img
                                            src={item.image_url}
                                            alt={item.name}
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-gray-400">
                                            <Package size={48} />
                                        </div>
                                    )}
                                    {item.quantity === 0 && (
                                        <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                                            <span className="bg-white text-black px-4 py-1 rounded-full font-black text-xs uppercase tracking-widest">
                                                Sold Out
                                            </span>
                                        </div>
                                    )}
                                </div>

                                <div className="p-6">
                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <h3 className="text-xl font-black mb-1">{item.name}</h3>
                                            <div className="flex items-center gap-2 text-xs text-gray-500 font-bold">
                                                <Tag size={12} className="text-[#bb2233]" />
                                                {item.category}
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-xl font-black text-[#bb2233]">RM {item.discounted_price.toFixed(2)}</p>
                                            <p className="text-xs text-gray-400 line-through">RM {item.original_price.toFixed(2)}</p>
                                        </div>
                                    </div>

                                    <div className="space-y-3 mb-6">
                                        <div className="flex items-center justify-between text-sm">
                                            <span className="text-gray-600">Stock Availability</span>
                                            <span className={`font-black ${item.quantity < 5 ? 'text-orange-500' : 'text-green-600'}`}>
                                                {item.quantity} units left
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-between text-sm">
                                            <span className="text-gray-600">Pickup Ends</span>
                                            <span className="flex items-center gap-1 font-bold">
                                                <Clock size={14} className="text-gray-400" />
                                                {item.available_until}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex gap-2">
                                        <Button
                                            variant="outline"
                                            className="flex-1"
                                            onClick={() => navigate(`/store/listings/${item.id}/edit`)}
                                        >
                                            <Edit2 size={16} />
                                            Edit
                                        </Button>
                                        <Button
                                            variant="outline"
                                            className="text-gray-400 hover:text-red-600 hover:border-red-600 transition-colors"
                                            onClick={() => handleDelete(item.id)}
                                        >
                                            <Trash2 size={16} />
                                        </Button>
                                    </div>
                                </div>
                            </Card>
                        ))}
                    </div>
                )}

                {/* Info Card */}
                <Card className="mt-12 p-6 bg-blue-50 border-blue-100">
                    <div className="flex gap-4">
                        <AlertCircle className="text-blue-600 flex-shrink-0" size={24} />
                        <div>
                            <h4 className="font-black text-blue-900 mb-1">Stock Management Tip</h4>
                            <p className="text-sm text-blue-800 leading-relaxed">
                                When an order is placed, the stock is automatically reserved.
                                Make sure to update your listings if you sell the items through other channels to avoid cancellations.
                            </p>
                        </div>
                    </div>
                </Card>
            </main>
        </div>
    );
};
