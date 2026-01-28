import React, { useState, useEffect } from 'react';
import { Package, Clock, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '../../components/layout/Navbar';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { useAuth } from '../../contexts/AuthContext';
import { orderService } from '../../services/orderService';
import { Order } from '../../types';

export const CustomerOrdersPage: React.FC = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (user) {
            fetchOrders();
        }
    }, [user]);

    const fetchOrders = async () => {
        try {
            const data = await orderService.getCustomerOrders(user!.id);
            setOrders(data);
        } catch (error) {
            console.error('Error fetching orders:', error);
        } finally {
            setLoading(false);
        }
    };

    const getStatusColor = (status: Order['status']) => {
        const colors = {
            pending: 'bg-gray-100 text-gray-700',
            confirmed: 'bg-blue-100 text-blue-700',
            preparing: 'bg-yellow-100 text-yellow-700',
            ready: 'bg-green-100 text-green-700',
            completed: 'bg-green-100 text-green-700',
            cancelled: 'bg-red-100 text-red-700',
        };
        return colors[status] || 'bg-gray-100 text-gray-700';
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar userType="customer"  />

            <main className="max-w-4xl mx-auto px-6 py-8">
                <button
                    onClick={() => navigate('/customer/profile')}
                    className="flex items-center gap-2 mb-6 text-gray-600 font-bold hover:text-[#bb2233] transition-colors"
                >
                    <ArrowLeft size={18} />
                    Back to Profile
                </button>

                <h1 className="text-4xl font-black mb-8">My Orders</h1>

                {loading ? (
                    <div className="flex justify-center py-20">
                        <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#bb2233] border-t-transparent"></div>
                    </div>
                ) : orders.length === 0 ? (
                    <Card className="p-16 text-center shadow-xl border-0 rounded-3xl">
                        <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
                            <Package size={40} className="text-gray-300" />
                        </div>
                        <h2 className="text-2xl font-black mb-2">No orders yet</h2>
                        <p className="text-gray-500 mb-8">Ready to save some delicious surplus food?</p>
                        <Button onClick={() => navigate('/customer')}>Browse Delectables</Button>
                    </Card>
                ) : (
                    <div className="space-y-6">
                        {orders.map((order) => (
                            <Card key={order.id} className="p-6 shadow-xl border-0 rounded-3xl hover:translate-y-0 cursor-default">
                                <div className="flex flex-col md:flex-row justify-between gap-6">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-3 mb-4">
                                            <div className={`px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest ${getStatusColor(order.status)}`}>
                                                {order.status}
                                            </div>
                                            <span className="text-sm text-gray-400 font-bold">
                                                {new Date(order.createdAt).toLocaleDateString('en-MY', { day: 'numeric', month: 'short', year: 'numeric' })}
                                            </span>
                                        </div>

                                        <div className="space-y-2 mb-4">
                                            {order.items.map((item: any, idx) => (
                                                <div key={idx} className="flex justify-between items-center bg-gray-50 p-3 rounded-xl">
                                                    <span className="font-bold">{item.name} × {item.quantity}</span>
                                                    <span className="font-black">RM {(item.price * item.quantity).toFixed(2)}</span>
                                                </div>
                                            ))}
                                        </div>

                                        <div className="flex items-center gap-4 text-sm text-gray-500 font-medium">
                                            <div className="flex items-center gap-1.5">
                                                <Clock size={16} />
                                                Pickup: {new Date(order.pickupTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="md:text-right flex flex-col justify-between">
                                        <div>
                                            <p className="text-sm text-gray-400 font-bold mb-1">Total Paid</p>
                                            <p className="text-3xl font-black text-[#bb2233]">RM {order.total.toFixed(2)}</p>
                                        </div>
                                    </div>
                                </div>
                            </Card>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
};
