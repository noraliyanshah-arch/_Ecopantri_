import { supabase } from '../lib/supabase';
import { Order } from '../types';

export const orderService = {
  // Create new order
  async createOrder(order: {
    customer_id: string;
    store_id: string;
    total: number;
    pickup_time: string;
    payment_method: string;
    items: any[];
  }) {
    const { data, error } = await supabase
      .from('orders')
      .insert([{
        ...order,
        status: 'pending',
      }])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Get customer orders
  async getCustomerOrders(customerId: string): Promise<Order[]> {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .eq('customer_id', customerId)
      .order('created_at', { ascending: false });

    if (error) throw error;

    return data.map((order: any) => ({
      id: order.id,
      items: order.items,
      total: order.total,
      status: order.status,
      createdAt: order.created_at,
      pickupTime: order.pickup_time,
    }));
  },

  // Get store orders
  async getStoreOrders(storeId: string): Promise<Order[]> {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .eq('store_id', storeId)
      .order('created_at', { ascending: false });

    if (error) throw error;

    return data.map((order: any) => ({
      id: order.id,
      items: order.items,
      total: order.total,
      status: order.status,
      createdAt: order.created_at,
      pickupTime: order.pickup_time,
    }));
  },

  // Update order status
  async updateOrderStatus(orderId: string, status: Order['status']) {
    const { data, error } = await supabase
      .from('orders')
      .update({ status })
      .eq('id', orderId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Get order by ID
  async getOrderById(orderId: string) {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .eq('id', orderId)
      .single();

    if (error) throw error;
    return data;
  },
};
