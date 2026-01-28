import React, { useState, useEffect } from 'react';
import { CheckCircle2, X, Package, Clock } from 'lucide-react';
import { Navbar } from '../../components/layout/Navbar';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { orderService } from '../../services/orderService';
import { useAuth } from '../../contexts/AuthContext';
import { toast } from 'react-hot-toast';
import { Order } from '../../types';

export const OrdersPage: React.FC = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<Order['status'] | 'all'>('all');

  useEffect(() => {
    if (user) {
      fetchOrders();
    }
  }, [user]);

  const fetchOrders = async () => {
    if (!user) return;
    try {
      setIsLoading(true);
      const data = await orderService.getStoreOrders(user.id);
      setOrders(data);
    } catch (error) {
      console.error('Error fetching orders:', error);
      toast.error('Failed to load orders');
    } finally {
      setIsLoading(false);
    }
  };

  const updateOrderStatus = async (orderId: string, newStatus: Order['status']) => {
    try {
      await orderService.updateOrderStatus(orderId, newStatus);
      setOrders(prev =>
        prev.map(order =>
          order.id === orderId ? { ...order, status: newStatus } : order
        )
      );
      toast.success(`Order status updated to ${newStatus}`);
    } catch (error) {
      toast.error('Failed to update order status');
    }
  };

  const filteredOrders = filter === 'all'
    ? orders
    : orders.filter(order => order.status === filter);

  const statusConfig: Record<Order['status'], { label: string; color: string; bgColor: string }> = {
    pending: { label: 'Pending', color: 'text-gray-700', bgColor: 'bg-gray-100' },
    confirmed: { label: 'Confirmed', color: 'text-blue-700', bgColor: 'bg-blue-100' },
    preparing: { label: 'Preparing', color: 'text-yellow-700', bgColor: 'bg-yellow-100' },
    ready: { label: 'Ready', color: 'text-green-700', bgColor: 'bg-green-100' },
    completed: { label: 'Completed', color: 'text-green-700', bgColor: 'bg-green-100' },
    cancelled: { label: 'Cancelled', color: 'text-red-700', bgColor: 'bg-red-100' },
  };

  const statusFilters: Array<Order['status'] | 'all'> = ['all', 'pending', 'preparing', 'ready', 'completed'];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar userType="store" />

      <main className="max-w-7xl mx-auto px-6 py-8">
        <h1 className="text-4xl font-black mb-8">Orders Management</h1>

        {/* Status Filters */}
        <div className="flex gap-3 mb-8 overflow-x-auto pb-4 scrollbar-hide">
          {statusFilters.map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-6 py-3 rounded-full font-bold whitespace-nowrap transition-all ${filter === status
                ? 'bg-[#bb2233] text-white shadow-lg'
                : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
                }`}
            >
              {status === 'all' ? 'All Orders' : statusConfig[status as Order['status']].label}
            </button>
          ))}
        </div>

        {/* Orders List */}
        <div className="space-y-4">
          {isLoading ? (
            <div className="py-20 flex flex-col items-center">
              <LoadingSpinner size="lg" />
              <p className="mt-4 text-gray-500 font-bold">Fetching orders...</p>
            </div>
          ) : filteredOrders.length === 0 ? (
            <Card className="p-12 text-center">
              <Package size={48} className="mx-auto text-gray-400 mb-4" />
              <p className="text-gray-600 font-bold">No orders found</p>
            </Card>
          ) : (
            filteredOrders.map((order) => {
              const config = statusConfig[order.status];
              return (
                <Card key={order.id} className="p-6">
                  <div className="flex flex-col lg:flex-row gap-6">
                    {/* Order Info */}
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h3 className="text-xl font-black mb-1">#{order.id.slice(0, 8)}</h3>
                          <div className="flex items-center gap-4 text-sm text-gray-600">
                            <div className="flex items-center gap-1">
                              <Clock size={14} />
                              Ordered: {new Date(order.createdAt).toLocaleString()}
                            </div>
                            <div className="flex items-center gap-1">
                              <Package size={14} />
                              Pickup Mode: {order.pickupTime}
                            </div>
                          </div>
                        </div>
                        <span className={`px-4 py-2 rounded-full text-sm font-bold ${config.color} ${config.bgColor}`}>
                          {config.label}
                        </span>
                      </div>

                      {/* Items */}
                      <div className="space-y-2 bg-gray-50 rounded-xl p-4">
                        {(order.items as any[]).map((item, idx) => (
                          <div key={idx} className="flex justify-between items-center text-sm">
                            <span className="text-gray-700 font-bold">
                              {item.name} × {item.quantity}
                            </span>
                            <span className="font-black">RM {(item.price * item.quantity).toFixed(2)}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="lg:w-64 flex flex-col justify-between">
                      <div className="text-right mb-4 lg:mb-0">
                        <p className="text-sm text-gray-600 mb-1">Total Amount</p>
                        <p className="text-3xl font-black text-[#bb2233]">RM {order.total.toFixed(2)}</p>
                      </div>

                      <div className="space-y-2">
                        {order.status === 'pending' && (
                          <>
                            <Button
                              onClick={() => updateOrderStatus(order.id, 'confirmed')}
                              className="w-full"
                            >
                              Confirm Order
                            </Button>
                            <Button
                              onClick={() => updateOrderStatus(order.id, 'cancelled')}
                              variant="outline"
                              className="w-full"
                            >
                              <X size={16} />
                              Cancel
                            </Button>
                          </>
                        )}
                        {order.status === 'confirmed' && (
                          <Button
                            onClick={() => updateOrderStatus(order.id, 'preparing')}
                            className="w-full"
                          >
                            Start Preparing
                          </Button>
                        )}
                        {order.status === 'preparing' && (
                          <Button
                            onClick={() => updateOrderStatus(order.id, 'ready')}
                            className="w-full"
                          >
                            <CheckCircle2 size={16} />
                            Mark as Ready
                          </Button>
                        )}
                        {order.status === 'ready' && (
                          <Button
                            onClick={() => updateOrderStatus(order.id, 'completed')}
                            className="w-full"
                            variant="secondary"
                          >
                            <CheckCircle2 size={16} />
                            Mark as Collected
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })
          )}
        </div>
      </main>
    </div>
  );
};
