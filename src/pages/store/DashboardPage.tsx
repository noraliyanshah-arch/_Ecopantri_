import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, TrendingUp, Package, DollarSign, Clock, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Navbar } from '../../components/layout/Navbar';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { useAuth } from '../../contexts/AuthContext';
import { storeService } from '../../services/storeService';
import { orderService } from '../../services/orderService';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { toast } from 'react-hot-toast';
import { Order } from '../../types';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState([
    { label: 'Today\'s Revenue', value: 'RM 0', icon: DollarSign, change: '0%', trend: 'neutral' },
    { label: 'Active Listings', value: '0', icon: Package, change: '0', trend: 'neutral' },
    { label: 'Pending Orders', value: '0', icon: Clock, change: '0', trend: 'neutral' },
    { label: 'Food Saved', value: '0 kg', icon: TrendingUp, change: '0%', trend: 'neutral' },
  ]);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [activeListings, setActiveListings] = useState<any[]>([]);
  const [storeName, setStoreName] = useState('Store');

  useEffect(() => {
    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  const fetchDashboardData = async () => {
    if (!user) return;
    try {
      setLoading(true);

      const [store, orders, listings] = await Promise.all([
        storeService.getStoreById(user.id),
        orderService.getStoreOrders(user.id).catch(() => []),
        storeService.getStoreFoodItems(user.id).catch(() => [])
      ]);

      if (store) {
        setStoreName(store.name);
      }
      setRecentOrders(orders.slice(0, 5));
      setActiveListings(listings.filter((item: any) => item.quantity > 0).slice(0, 3));

      // Calculate stats
      const today = new Date().toISOString().split('T')[0];
      const todayOrders = orders.filter(o => o.createdAt.startsWith(today) && o.status === 'completed');
      const todayRevenue = todayOrders.reduce((sum, o) => sum + o.total, 0);

      const pendingOrdersCount = orders.filter(o => ['pending', 'confirmed', 'preparing', 'ready'].includes(o.status)).length;
      const activeListingsCount = listings.filter((item: any) => item.quantity > 0).length;

      setStats([
        { label: 'Today\'s Revenue', value: `RM ${todayRevenue.toFixed(2)}`, icon: DollarSign, change: '+0%', trend: 'neutral' },
        { label: 'Active Listings', value: activeListingsCount.toString(), icon: Package, change: 'total', trend: 'neutral' },
        { label: 'Pending Orders', value: pendingOrdersCount.toString(), icon: Clock, change: `${orders.filter(o => o.status === 'ready').length} ready`, trend: 'neutral' },
        { label: 'Food Saved', value: `${(todayOrders.length * 0.5).toFixed(1)} kg`, icon: TrendingUp, change: '+0%', trend: 'up' },
      ]);

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsCollected = async (orderId: string) => {
    try {
      await orderService.updateOrderStatus(orderId, 'completed');
      setRecentOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: 'completed' } : o));
      toast.success('Order marked as collected!');
    } catch (error) {
      toast.error('Failed to update order status');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar userType="store" />

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-4xl font-black mb-2">Dashboard</h1>
            <p className="text-gray-600">Welcome back, {storeName}</p>
          </div>
          <Link to="/store/listings/new">
            <Button size="lg">
              <Plus size={20} />
              Add New Listing
            </Button>
          </Link>
        </div>

        {loading ? (
          <div className="py-20 flex flex-col items-center">
            <LoadingSpinner size="lg" />
            <p className="mt-4 text-gray-500 font-bold">Loading dashboard...</p>
          </div>
        ) : (
          <>
            {/* Stats Grid */}
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {stats.map((stat, idx) => {
                const Icon = stat.icon;
                return (
                  <Card key={idx} className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-12 h-12 rounded-xl bg-[#bb2233]/10 flex items-center justify-center">
                        <Icon size={24} className="text-[#bb2233]" />
                      </div>
                      <span className={`text-xs font-bold px-2 py-1 rounded-full ${stat.trend === 'up' ? 'text-green-600 bg-green-100' : 'text-gray-600 bg-gray-100'
                        }`}>
                        {stat.change}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mb-1">{stat.label}</p>
                    <p className="text-2xl font-black">{stat.value}</p>
                  </Card>
                );
              })}
            </div>

            <div className="grid lg:grid-cols-3 gap-8">
              {/* Recent Orders */}
              <div className="lg:col-span-2">
                <Card className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-black">Recent Orders</h2>
                    <Link to="/store/orders" className="text-[#bb2233] font-bold text-sm hover:underline">
                      View All
                    </Link>
                  </div>
                  <div className="space-y-4">
                    {recentOrders.length === 0 ? (
                      <p className="text-center py-10 text-gray-500">No orders yet</p>
                    ) : (
                      recentOrders.map((order) => (
                        <div
                          key={order.id}
                          className="p-4 rounded-xl border border-gray-200 hover:border-[#bb2233] transition-colors"
                        >
                          <div className="flex items-start justify-between mb-3">
                            <div>
                              <p className="font-black text-lg">#{order.id.slice(0, 8)}</p>
                              <p className="text-sm text-gray-600">Pickup: {order.pickupTime}</p>
                            </div>
                            <span
                              className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${order.status === 'completed' ? 'bg-green-100 text-green-700' :
                                order.status === 'ready' ? 'bg-orange-100 text-orange-700' :
                                  'bg-blue-100 text-blue-700'
                                }`}
                            >
                              {order.status}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <div className="text-sm text-gray-600">
                              {(order.items as any[]).map(i => `${i.name} × ${i.quantity}`).join(', ')}
                            </div>
                            <p className="font-black text-lg">RM {order.total.toFixed(2)}</p>
                          </div>
                          {order.status === 'ready' && (
                            <Button
                              size="sm"
                              className="w-full mt-3"
                              onClick={() => handleMarkAsCollected(order.id)}
                            >
                              <CheckCircle2 size={16} />
                              Mark as Collected
                            </Button>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </Card>
              </div>

              {/* Active Listings */}
              <div className="lg:col-span-1">
                <Card className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-black">Active Listings</h2>
                    <Link to="/store/listings" className="text-[#bb2233] font-bold text-xs hover:underline">
                      Manage
                    </Link>
                  </div>
                  <div className="space-y-4">
                    {activeListings.length === 0 ? (
                      <p className="text-center py-10 text-gray-500">No active listings</p>
                    ) : (
                      activeListings.map((listing, idx) => (
                        <div key={idx} className="p-4 rounded-xl bg-gray-50">
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex-1">
                              <p className="font-bold text-sm mb-1">{listing.name}</p>
                              <p className="text-xs text-gray-600">
                                {listing.quantity} left • {listing.category}
                              </p>
                            </div>
                            <p className="font-black text-lg text-[#bb2233]">RM {listing.discounted_price.toFixed(2)}</p>
                          </div>
                          <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-200">
                            <span className="text-xs text-gray-500 flex items-center gap-1">
                              <Clock size={12} />
                              {listing.available_until}
                            </span>
                            <Link
                              to={`/store/listings/${listing.id}/edit`}
                              className="text-xs font-bold text-[#bb2233] hover:underline"
                            >
                              Edit
                            </Link>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                  <Link to="/store/listings/new">
                    <Button variant="outline" size="sm" className="w-full mt-4">
                      <Plus size={16} />
                      Add More
                    </Button>
                  </Link>
                </Card>

                {/* Quick Tips */}
                <Card className="p-6 mt-6 bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
                  <div className="flex items-start gap-3">
                    <AlertCircle size={20} className="text-green-600 flex-shrink-0 mt-1" />
                    <div>
                      <p className="font-bold text-green-900 mb-1">Tip of the Day</p>
                      <p className="text-sm text-green-800">
                        List items earlier in the day to maximize visibility and sales!
                      </p>
                    </div>
                  </div>
                </Card>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
};
