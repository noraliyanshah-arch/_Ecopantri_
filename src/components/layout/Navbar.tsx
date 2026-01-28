import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ShoppingBag, Store, User, Menu, X, Globe, LogOut } from 'lucide-react';
import { Logo } from './Logo';
import { useAuth } from '../../contexts/AuthContext';
import { useCart } from '../../contexts/CartContext';
import { useTranslation } from '../../hooks/useTranslation';

interface NavbarProps {
  userType?: 'customer' | 'store';
  cartCount?: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  userType = 'customer',
  cartCount: propCartCount,
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const { signOut, profile, setLang } = useAuth();
  const { totalItems } = useCart();
  const { t, lang } = useTranslation();

  const cartCount = propCartCount !== undefined ? propCartCount : totalItems;

  const onLangToggle = () => {
    setLang(lang === 'EN' ? 'MS' : 'EN');
  };

  const handleLogout = async () => {
    await signOut();
    navigate('/');
  };

  const customerLinks = [
    { path: '/customer', label: t('nav.browse'), icon: Store },
    { path: '/customer/cart', label: t('nav.cart'), icon: ShoppingBag },
    { path: '/customer/profile', label: t('nav.profile'), icon: User },
  ];

  const storeLinks = [
    { path: '/store', label: t('nav.dashboard'), icon: Store },
    { path: '/store/listings', label: t('nav.listings'), icon: ShoppingBag },
    { path: '/store/orders', label: t('nav.orders'), icon: ShoppingBag },
    { path: '/store/profile', label: t('nav.profile'), icon: User },
  ];

  const links = userType === 'customer' ? customerLinks : storeLinks;


  return (
    <nav className="sticky top-0 z-50 w-full backdrop-blur-lg border-b bg-white/80 border-gray-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex justify-between items-center">
        <Link to={userType === 'customer' ? '/customer' : '/store'}>
          <Logo />
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-6">
          {links.map((link) => {
            const Icon = link.icon;
            const isActive = location.pathname === link.path;
            return (
              <Link
                key={link.path}
                to={link.path}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold transition-all ${isActive
                  ? 'bg-[#bb2233] text-white'
                  : 'text-gray-700 hover:bg-gray-100'
                  }`}
              >
                <Icon size={18} />
                {link.label}
                {link.path.includes('cart') && cartCount > 0 && (
                  <span className="bg-white text-[#bb2233] rounded-full w-5 h-5 flex items-center justify-center text-xs">
                    {cartCount}
                  </span>
                )}
              </Link>
            );
          })}
        </div>

        <div className="flex gap-2 items-center">
          {profile && (
            <div className="hidden md:flex items-center gap-2 px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs font-bold">
              <User size={14} />
              <span>{profile.full_name || profile.email}</span>
            </div>
          )}

          <button
            onClick={onLangToggle}
            className="flex items-center gap-2 px-3 py-2 rounded-xl border bg-gray-50 border-gray-200 hover:bg-gray-100 text-xs font-bold transition-all"
          >
            <Globe size={14} />
            <span className="hidden sm:inline">{lang === 'EN' ? 'English' : 'Bahasa'}</span>
            <span className="sm:hidden">{lang}</span>
          </button>

          <button
            onClick={handleLogout}
            className="hidden md:flex items-center gap-2 px-3 py-2 rounded-xl border bg-gray-50 border-gray-200 hover:bg-red-50 hover:border-red-200 hover:text-red-600 text-xs font-bold transition-all"
          >
            <LogOut size={14} />
            <span>Logout</span>
          </button>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-xl hover:bg-gray-100"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-gray-200 bg-white">
          <div className="px-4 py-4 space-y-2">
            {profile && (
              <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-sm font-bold mb-2">
                <User size={18} />
                <span>{profile.full_name || profile.email}</span>
              </div>
            )}

            {links.map((link) => {
              const Icon = link.icon;
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all ${isActive
                    ? 'bg-[#bb2233] text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                    }`}
                >
                  <Icon size={20} />
                  {link.label}
                  {link.path.includes('cart') && cartCount > 0 && (
                    <span className="ml-auto bg-[#bb2233] text-white rounded-full w-6 h-6 flex items-center justify-center text-xs">
                      {cartCount}
                    </span>
                  )}
                </Link>
              );
            })}

            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-red-600 hover:bg-red-50 transition-all"
            >
              <LogOut size={20} />
              Logout
            </button>
          </div>
        </div>
      )}
    </nav>
  );
};
