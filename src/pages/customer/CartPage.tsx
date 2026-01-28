import React from 'react';
import { Link } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, MapPin } from 'lucide-react';
import { Navbar } from '../../components/layout/Navbar';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { useCart } from '../../contexts/CartContext';

export const CartPage: React.FC = () => {
  const { cartItems, updateQuantity, removeItem, totalItems, subtotal, totalSavings, clearCart } = useCart();

  const serviceFee = cartItems.length > 0 ? 2.00 : 0;
  const total = subtotal + serviceFee;

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar userType="customer" cartCount={0} />
        <div className="max-w-4xl mx-auto px-6 py-20 text-center">
          <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-6">
            <ShoppingBag size={40} className="text-gray-400" />
          </div>
          <h2 className="text-3xl font-black mb-4">Your cart is empty</h2>
          <p className="text-gray-600 mb-8">Start adding items to save money and reduce food waste!</p>
          <Link to="/customer">
            <Button size="lg">Browse Food</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar userType="customer" cartCount={totalItems} />

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-3xl font-black">Your Cart</h1>
              <div className="flex items-center gap-4">
                <span className="text-gray-600 font-bold">{totalItems} {totalItems === 1 ? 'item' : 'items'}</span>
                <button
                  onClick={clearCart}
                  className="text-sm text-gray-400 font-bold hover:text-red-600 transition-colors"
                >
                  Clear Cart
                </button>
              </div>
            </div>

            {cartItems.map((item) => (
              <Card key={item.id} className="p-6">
                <div className="flex gap-4">
                  {/* Image */}
                  <div className="w-24 h-24 rounded-xl overflow-hidden flex-shrink-0">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Details */}
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="text-lg font-black mb-1">{item.name}</h3>
                        <p className="text-sm text-gray-600">{item.store.name}</p>
                      </div>
                      <button
                        onClick={() => removeItem(item.id)}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                      >
                        <Trash2 size={18} className="text-gray-400" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between mt-4">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xl font-black text-[#bb2233]">
                            RM {(Number(item.discountedPrice) * Number(item.cartQuantity)).toFixed(2)}
                          </span>
                          <span className="text-sm text-gray-400 line-through">
                            RM {(Number(item.originalPrice) * Number(item.cartQuantity)).toFixed(2)}
                          </span>
                        </div>
                        <p className="text-xs text-green-600 font-bold">
                          Saved RM {((Number(item.originalPrice) - Number(item.discountedPrice)) * Number(item.cartQuantity)).toFixed(2)}
                        </p>
                      </div>

                      {/* Quantity Controls */}
                      <div className="flex items-center gap-3 bg-gray-100 rounded-xl px-3 py-2">
                        <button
                          onClick={() => updateQuantity(item.id, -1)}
                          className="w-8 h-8 rounded-lg bg-white flex items-center justify-center hover:bg-gray-200 transition-colors"
                        >
                          <Minus size={16} />
                        </button>
                        <span className="font-black text-lg w-8 text-center">{item.cartQuantity}</span>
                        <button
                          onClick={() => updateQuantity(item.id, 1)}
                          disabled={item.cartQuantity >= item.quantity}
                          className="w-8 h-8 rounded-lg bg-white flex items-center justify-center hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <Plus size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            ))}

            <Link to="/customer">
              <Button variant="outline" className="w-full">
                Continue Shopping
              </Button>
            </Link>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="sticky top-24">
              <Card className="p-6">
                <h2 className="text-2xl font-black mb-6">Order Summary</h2>

                {/* Pickup Location */}
                <div className="bg-gray-50 rounded-xl p-4 mb-6">
                  <div className="flex items-center gap-2 mb-2">
                    <MapPin size={18} className="text-[#bb2233]" />
                    <span className="font-bold text-sm">Pickup Location</span>
                  </div>
                  <p className="text-sm text-gray-600">{cartItems[0]?.store.name}</p>
                  <p className="text-xs text-gray-500 mt-1">{cartItems[0]?.store.distance} away</p>
                </div>

                {/* Price Breakdown */}
                <div className="space-y-3 mb-6">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal ({totalItems} {totalItems === 1 ? 'item' : 'items'})</span>
                    <span className="font-bold">RM {subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Service Fee</span>
                    <span className="font-bold">RM {serviceFee.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-green-600 pt-3 border-t border-gray-200">
                    <span className="font-bold">Total Savings</span>
                    <span className="font-black">RM {totalSavings.toFixed(2)}</span>
                  </div>
                </div>

                <div className="flex justify-between items-center pt-4 border-t-2 border-gray-900 mb-6">
                  <span className="text-xl font-black">Total</span>
                  <span className="text-2xl font-black text-[#bb2233]">RM {total.toFixed(2)}</span>
                </div>

                <Link to="/customer/checkout">
                  <Button className="w-full" size="lg">
                    Proceed to Checkout
                    <ArrowRight size={20} />
                  </Button>
                </Link>

                <p className="text-xs text-center text-gray-500 mt-4">
                  You're saving {((totalSavings / (subtotal + totalSavings)) * 100).toFixed(0)}% on this order!
                </p>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
