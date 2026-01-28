import React, { useState } from 'react';
import { X, Mail, Lock, User, Phone, Store, ShoppingBag, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Button } from '../ui/Button';
import { useAuth } from '../../contexts/AuthContext';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultUserType?: 'customer' | 'store';
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, defaultUserType = 'customer' }) => {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [userType, setUserType] = useState<'customer' | 'store'>(defaultUserType);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [signUpSuccess, setSignUpSuccess] = useState(false);
  const { signIn, signUp } = useAuth();

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (mode === 'signin') {
        await signIn(email, password);
        onClose();
      } else {
        await signUp(email, password, {
          full_name: fullName,
          phone,
          user_type: userType,
        });
        setSignUpSuccess(true);
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setEmail('');
    setPassword('');
    setFullName('');
    setPhone('');
    setError('');
    setSignUpSuccess(false);
  };

  const switchMode = () => {
    setMode(mode === 'signin' ? 'signup' : 'signin');
    resetForm();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-gray-100 transition-colors z-10"
        >
          <X size={24} />
        </button>

        <div className="p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <h2 className="text-3xl font-black mb-2">
              {mode === 'signin' ? 'Welcome Back!' : 'Join Ecopantri'}
            </h2>
            <p className="text-gray-600">
              {mode === 'signin'
                ? 'Sign in to continue saving food and money'
                : 'Create an account to start your journey'}
            </p>
          </div>

          {/* User Type Selector (only for signup) */}
          {mode === 'signup' && (
            <div className="mb-6">
              <label className="block text-sm font-bold mb-3 text-gray-700">I am a:</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setUserType('customer')}
                  className={`p-4 rounded-xl border-2 transition-all ${userType === 'customer'
                    ? 'border-[#bb2233] bg-[#bb2233]/5'
                    : 'border-gray-200 hover:border-gray-300'
                    }`}
                >
                  <ShoppingBag size={24} className={`mx-auto mb-2 ${userType === 'customer' ? 'text-[#bb2233]' : 'text-gray-400'}`} />
                  <div className="font-bold text-sm">Customer</div>
                </button>
                <button
                  type="button"
                  onClick={() => setUserType('store')}
                  className={`p-4 rounded-xl border-2 transition-all ${userType === 'store'
                    ? 'border-[#bb2233] bg-[#bb2233]/5'
                    : 'border-gray-200 hover:border-gray-300'
                    }`}
                >
                  <Store size={24} className={`mx-auto mb-2 ${userType === 'store' ? 'text-[#bb2233]' : 'text-gray-400'}`} />
                  <div className="font-bold text-sm">Store Owner</div>
                </button>
              </div>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 flex items-start gap-3">
              <AlertCircle size={20} className="text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm font-bold text-red-900">{error}</p>
            </div>
          )}

          {signUpSuccess ? (
            <div className="text-center py-8 animate-in fade-in zoom-in duration-300">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 text-green-600">
                <CheckCircle2 size={40} />
              </div>
              <h2 className="text-2xl font-black mb-4">Check your email!</h2>
              <p className="text-gray-600 mb-8 leading-relaxed">
                We've sent a confirmation link to <span className="font-bold text-gray-900">{email}</span>.
                Please verify your email to start your journey with Ecopantri.
              </p>
              <Button onClick={onClose} className="w-full">
                Got it, thanks!
              </Button>
            </div>
          ) : (
            <>
              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                {mode === 'signup' && (
                  <>
                    <div>
                      <label className="block text-sm font-bold mb-2 text-gray-700">
                        Full Name
                      </label>
                      <div className="relative">
                        <User size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                          type="text"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          className="w-full pl-12 pr-4 py-3 rounded-xl border-2 border-gray-200 focus:border-[#bb2233] focus:outline-none transition-colors"
                          placeholder="John Doe"
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-bold mb-2 text-gray-700">
                        Phone Number
                      </label>
                      <div className="relative">
                        <Phone size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          className="w-full pl-12 pr-4 py-3 rounded-xl border-2 border-gray-200 focus:border-[#bb2233] focus:outline-none transition-colors"
                          placeholder="+60123456789"
                        />
                      </div>
                    </div>
                  </>
                )}

                <div>
                  <label className="block text-sm font-bold mb-2 text-gray-700">
                    Email
                  </label>
                  <div className="relative">
                    <Mail size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-12 pr-4 py-3 rounded-xl border-2 border-gray-200 focus:border-[#bb2233] focus:outline-none transition-colors"
                      placeholder="you@example.com"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold mb-2 text-gray-700">
                    Password
                  </label>
                  <div className="relative">
                    <Lock size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-12 pr-4 py-3 rounded-xl border-2 border-gray-200 focus:border-[#bb2233] focus:outline-none transition-colors"
                      placeholder="••••••••"
                      required
                      minLength={6}
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full"
                  size="lg"
                >
                  {loading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Processing...
                    </>
                  ) : (
                    mode === 'signin' ? 'Sign In' : 'Create Account'
                  )}
                </Button>
              </form>

              {/* Switch Mode */}
              <div className="mt-6 text-center">
                <button
                  onClick={switchMode}
                  className="text-sm font-bold text-gray-600 hover:text-[#bb2233] transition-colors"
                >
                  {mode === 'signin' ? (
                    <>Don't have an account? <span className="text-[#bb2233]">Sign Up</span></>
                  ) : (
                    <>Already have an account? <span className="text-[#bb2233]">Sign In</span></>
                  )}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
