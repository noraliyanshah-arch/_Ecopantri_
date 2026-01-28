import React from 'react';
import { Heart, ArrowLeft, Star } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '../../components/layout/Navbar';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';

export const FavoritesPage: React.FC = () => {
    const navigate = useNavigate();

    const favorites: any[] = [];

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar userType="customer" />

            <main className="max-w-5xl mx-auto px-6 py-8">
                <button
                    onClick={() => navigate('/customer/profile')}
                    className="flex items-center gap-2 mb-6 text-gray-600 font-bold hover:text-[#bb2233] transition-colors"
                >
                    <ArrowLeft size={18} />
                    Back to Profile
                </button>

                <h1 className="text-4xl font-black mb-8 flex items-center gap-3">
                    <Heart size={32} className="text-[#bb2233] fill-[#bb2233]" />
                    My Favorites
                </h1>

                {favorites.length === 0 ? (
                    <Card className="p-16 text-center shadow-xl border-0 rounded-3xl">
                        <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
                            <Heart size={40} className="text-gray-200" />
                        </div>
                        <h2 className="text-2xl font-black mb-2">No favorites yet</h2>
                        <p className="text-gray-500 mb-8">Save your favorite stores to find them easily!</p>
                        <Button onClick={() => navigate('/customer')}>Explore Stores</Button>
                    </Card>
                ) : (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {favorites.map((store) => (
                            <Card key={store.id} className="overflow-hidden group shadow-xl border-0 rounded-3xl">
                                <div className="aspect-video relative overflow-hidden">
                                    <img src={store.image} alt={store.name} className="w-full h-full object-cover group-hover:scale-110 transition-duration-500" />
                                    <button className="absolute top-4 right-4 p-2 bg-white rounded-full text-[#bb2233] shadow-lg">
                                        <Heart size={20} className="fill-[#bb2233]" />
                                    </button>
                                </div>
                                <div className="p-6">
                                    <div className="flex items-center justify-between mb-2">
                                        <h3 className="text-xl font-black">{store.name}</h3>
                                        <div className="flex items-center gap-1 text-yellow-500">
                                            <Star size={16} className="fill-yellow-500" />
                                            <span className="font-bold text-sm tracking-tighter">{store.rating}</span>
                                        </div>
                                    </div>
                                    <p className="text-gray-500 text-sm mb-4 line-clamp-2">{store.description}</p>
                                    <Button className="w-full" variant="outline" onClick={() => navigate('/customer')}>
                                        View Items
                                    </Button>
                                </div>
                            </Card>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
};
