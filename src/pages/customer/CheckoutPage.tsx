import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MapPin, Clock, CreditCard, CheckCircle2, ArrowLeft } from 'lucide-react';
import { Navbar } from '../../components/layout/Navbar';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { useCart } from '../../contexts/CartContext';

export const CheckoutPage: React.FC = () => {
  const { cartItems, totalItems, subtotal, totalSavings, clearCart } = useCart();
  const navigate = useNavigate();
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card'>('cash');
  const [pickupTime, setPickupTime] = useState('asap');
  const [isOrdered, setIsOrdered] = useState(false);

  const serviceFee = cartItems.length > 0 ? 2.00 : 0;
  const total = subtotal + serviceFee;

  const handlePlaceOrder = () => {
    setIsOrdered(true);
    setTimeout(() => {
      clearCart();
      navigate('/customer/orders');
    }, 2000);
  };

  if (isOrdered) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 text-center">
        <div className="w-24 h-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-8 animate-bounce">
          <CheckCircle2 size={48} />
        </div>
        <h1 className="text-4xl font-black mb-4">Order Placed!</h1>
        <p className="text-xl text-gray-600 max-w-md">
          Your surprise bag has been reserved. Head to the store for pickup!
        </p>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6 text-center">
        <h1 className="text-2xl font-bold mb-4">Your cart is empty</h1>
        <Link to="/customer">
          <Button>Back to Browse</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar userType="customer" cartCount={totalItems} />

      <main className="max-w-5xl mx-auto px-6 py-8">
        <Link to="/customer/cart" className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 font-bold">
          <ArrowLeft size={18} />
          Back to Cart
        </Link>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Checkout Form */}
          <div className="lg:col-span-2 space-y-6">
            <h1 className="text-3xl font-black mb-6">Checkout</h1>

            {/* Pickup Location */}
            <Card className="p-6">
              <h2 className="text-xl font-black mb-4 flex items-center gap-2">
                <MapPin size={20} className="text-[#bb2233]" />
                Pickup Location
              </h2>
              <div className="bg-gray-50 rounded-xl p-4">
                <p className="font-bold mb-1">{cartItems[0]?.store.name}</p>
                <p className="text-sm text-gray-600">Taman U, Skudai, Johor</p>
                <p className="text-xs text-gray-500 mt-2">{cartItems[0]?.store.distance} away • Opens at 9:00 AM</p>
              </div>
            </Card>

            {/* Pickup Time */}
            <Card className="p-6">
              <h2 className="text-xl font-black mb-4 flex items-center gap-2">
                <Clock size={20} className="text-[#bb2233]" />
                Pickup Time
              </h2>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { value: 'asap', label: 'As soon as possible', time: '~30 min' },
                  { value: 'later', label: 'Schedule for later', time: 'Select time' },
                ].map((option) => (
                  <button
                    key={option.value}
                    onClick={() => setPickupTime(option.value)}
                    className={`p-4 rounded-xl border-2 transition-all text-left ${pickupTime === option.value
                        ? 'border-[#bb2233] bg-[#bb2233]/5'
                        : 'border-gray-200 hover:border-gray-300'
                      }`}
                  >
                    <div className="font-bold mb-1">{option.label}</div>
                    <div className="text-sm text-gray-600">{option.time}</div>
                  </button>
                ))}
              </div>
            </Card>

            {/* Payment Method */}
            <Card className="p-6">
              <h2 className="text-xl font-black mb-4 flex items-center gap-2">
                <CreditCard size={20} className="text-[#bb2233]" />
                Payment Method
              </h2>
              <div className="space-y-3">
                {[
                  { value: 'cash', label: 'Cash on Pickup', desc: 'Pay when you collect your order' },
                  { value: 'card', label: 'Credit/Debit Card', desc: 'Pay securely online' },
                ].map((method) => (
                  <button
                    key={method.value}
                    onClick={() => setPaymentMethod(method.value as 'cash' | 'card')}
                    className={`w-full p-4 rounded-xl border-2 transition-all text-left ${paymentMethod === method.value
                        ? 'border-[#bb2233] bg-[#bb2233]/5'
                        : 'border-gray-200 hover:border-gray-300'
                      }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-bold mb-1">{method.label}</div>
                        <div className="text-sm text-gray-600">{method.desc}</div>
                      </div>
                      {paymentMethod === method.value && (
                        <CheckCircle2 size={24} className="text-[#bb2233]" />
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </Card>

            {/* Order Items Summary */}
            <Card className="p-6">
              <h2 className="text-xl font-black mb-4">Order Items</h2>
              <div className="space-y-4">
                {cartItems.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-0">
                    <div>
                      <span className="font-bold">{item.name}</span>
                      <span className="text-gray-600 ml-2">× {item.cartQuantity}</span>
                    </div>
                    <span className="font-bold">RM {(item.discountedPrice * item.cartQuantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Order Summary Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-24">
              <Card className="p-6">
                <h2 className="text-2xl font-black mb-6">Order Summary</h2>

                <div className="space-y-3 mb-6">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal ({totalItems} items)</span>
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

                <Button className="w-full" size="lg" onClick={handlePlaceOrder}>
                  Place Order
                </Button>

                <p className="text-xs text-center text-gray-500 mt-4">
                  By placing this order, you agree to our Terms of Service and Privacy Policy
                </p>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
