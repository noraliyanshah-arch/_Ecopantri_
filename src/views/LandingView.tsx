import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  Store,
  Award,
  MessageCircle,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  MapPin,
  Globe
} from 'lucide-react';
import { Button } from '../components/ui';
import { Logo } from '../components/layout';
import { AuthModal } from '../components/auth/AuthModal';
import { useAuth } from '../contexts/AuthContext';
import { translations } from '../i18n/translations';

export const LandingView: React.FC = () => {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authUserType, setAuthUserType] = useState<'customer' | 'store'>('customer');
  const { user, profile, lang, setLang } = useAuth();
  const navigate = useNavigate();
  const t = (key: string) => (translations[lang] as any)[key] || key;

  const onLangToggle = () => {
    setLang(lang === 'EN' ? 'MS' : 'EN');
  };

  // Redirect authenticated users to their dashboard
  useEffect(() => {
    if (user && profile) {
      const redirectPath = profile.user_type === 'store' ? '/store' : '/customer';
      navigate(redirectPath);
    }
  }, [user, profile, navigate]);

  const handleOpenAuth = (userType: 'customer' | 'store' = 'customer') => {
    setAuthUserType(userType);
    setIsAuthModalOpen(true);
  };

  return (
    <>
      <div className="min-h-screen transition-colors duration-500 font-sans selection:bg-[#bb2233]/30 bg-[#fcfcfd] text-gray-900">

        {/* Dynamic Background Orbs */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full blur-[120px] opacity-20 transition-colors duration-1000 bg-[#ffccd2]" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full blur-[100px] opacity-20 transition-colors duration-1000 bg-emerald-200" />
        </div>

        {/* Navigation */}
        <nav className="sticky top-0 z-50 w-full backdrop-blur-lg border-b transition-all bg-white/80 border-gray-200 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex justify-between items-center">
            <Logo />

            <div className="flex gap-2 sm:gap-3 items-center">
              <button
                onClick={onLangToggle}
                className="flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-1.5 sm:py-2 rounded-xl border text-xs font-bold transition-all bg-gray-50 border-gray-200 hover:bg-gray-100 touch-manipulation"
              >
                <Globe size={14} />
                <span className="hidden sm:inline">{lang === 'EN' ? 'English' : 'Bahasa'}</span>
                <span className="sm:hidden">{lang}</span>
              </button>

              <Button
                onClick={() => handleOpenAuth('customer')}
                className="text-sm sm:text-base px-3 sm:px-4"
              >
                {t('loginSignup')}
              </Button>
            </div>
          </div>
        </nav>

        <main className="relative z-10 max-w-7xl mx-auto px-6">

          {/* Hero Section */}
          <section className="pt-12 pb-20 md:pt-24 md:pb-32 grid lg:grid-cols-2 gap-16 items-center">
            <div className="text-left space-y-8 animate-in fade-in slide-in-from-left-8 duration-700">
              <h1 className="text-6xl md:text-8xl font-black tracking-tight leading-[0.95]">
                {t('heroTitle')} <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#bb2233] to-[#e63946]">
                  {t('heroSubtitle')}
                </span>
              </h1>

              <p className="text-xl leading-relaxed max-w-xl text-gray-600">
                {t('heroDesc')}
              </p>

              <div className="flex flex-wrap gap-4 pt-4">
                <Button
                  onClick={() => handleOpenAuth('customer')}
                  className="h-16 px-10 rounded-2xl text-lg font-black shadow-xl shadow-[#bb2233]/30"
                >
                  <ShoppingBag size={22} />
                  {t('startSaving')}
                </Button>

                <div className="flex -space-x-3 items-center ml-2">
                  {[1, 2, 3, 4].map(i => (
                    <div key={i} className="w-10 h-10 rounded-full border-2 border-white bg-gray-200 overflow-hidden shadow-sm">
                      <img src={`https://i.pravatar.cc/100?img=${i + 10}`} alt="user" />
                    </div>
                  ))}
                  <div className="pl-6 text-sm font-bold opacity-70 italic">+120 joined today</div>
                </div>
              </div>
            </div>

            {/* Visual Side */}
            <div className="relative group">
              <div className={`absolute inset-0 bg-gradient-to-tr from-[#bb2233]/20 to-transparent rounded-[3rem] blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-700`} />
              <div className="relative aspect-[4/5] sm:aspect-square md:aspect-video lg:aspect-[4/5] rounded-[3rem] overflow-hidden border-[12px] border-white bg-white shadow-2xl shadow-gray-200">
                <img
                  src="https://images.unsplash.com/photo-1550989460-0adf9ea622e2?auto=format&fit=crop&q=80&w=1200"
                  alt="Fresh Food"
                  className="w-full h-full object-cover grayscale-[20%] group-hover:grayscale-0 transition-all duration-700 group-hover:scale-105"
                />

                {/* Overlay Content */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent flex flex-col justify-end p-8 text-white">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="bg-green-500 p-1 rounded-full"><CheckCircle2 size={16} /></div>
                    <span className="font-bold text-lg">AEON Mall, Taman U</span>
                  </div>
                  <p className="opacity-80 text-sm">Delicious surplus food available for pickup</p>
                </div>
              </div>

              {/* Floating Stats Card */}
              <div className="absolute -bottom-8 -left-8 p-6 rounded-3xl border backdrop-blur-2xl shadow-2xl animate-bounce-slow hidden md:block bg-white/90 border-gray-200">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-[#2A9D8F] rounded-2xl flex items-center justify-center text-white shadow-lg">
                    <ShieldCheck size={24} />
                  </div>
                  <div>
                    <p className="text-xs font-bold opacity-60 uppercase tracking-wider">Carbon Offset</p>
                    <p className="text-2xl font-black text-[#2A9D8F]">1,420 kg</p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Bento Grid Features */}
          <section className="py-24">
            <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-6">
              <div className="max-w-xl">
                <h2 className="text-4xl md:text-5xl font-black mb-6">Sustainable shopping <br />made simple.</h2>
                <p className="text-lg opacity-70">We bridge the gap between delicious surplus food and conscious consumers.</p>
              </div>
              <Button
                variant="outline"
                className="rounded-full px-8 border-gray-300"
                onClick={() => handleOpenAuth('store')}
              >
                Become a Partner <Store size={18} />
              </Button>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  icon: <Store size={32} />,
                  title: t('storesList'),
                  desc: t('storesListDesc'),
                  color: 'bg-[#bb2233]'
                },
                {
                  icon: <ShoppingBag size={32} />,
                  title: t('customersReserve'),
                  desc: t('customersReserveDesc'),
                  color: 'bg-[#2A9D8F]'
                },
                {
                  icon: <Award size={32} />,
                  title: t('storesGraded'),
                  desc: t('storesGradedDesc'),
                  color: 'bg-[#E9C46A]'
                }
              ].map((feature, idx) => (
                <div
                  key={idx}
                  className="group p-10 rounded-[2.5rem] border transition-all duration-500 hover:-translate-y-2 bg-white border-gray-100 shadow-sm hover:shadow-2xl hover:border-transparent"
                >
                  <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-10 shadow-xl group-hover:rotate-6 transition-transform text-white ${feature.color}`}>
                    {feature.icon}
                  </div>
                  <h3 className="text-2xl font-black mb-4">{feature.title}</h3>
                  <p className="leading-relaxed text-lg text-gray-600">
                    {feature.desc}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Community Callout */}
          <section className="py-24 mb-20">
            <div className="relative overflow-hidden rounded-[3rem] p-8 md:p-20 border transition-all bg-gradient-to-br from-green-50 to-emerald-50 border-green-100">
              <div className="absolute top-0 right-0 w-96 h-96 bg-green-500/10 blur-[100px] rounded-full pointer-events-none" />

              <div className="relative flex flex-col lg:flex-row items-center justify-between gap-16">
                <div className="max-w-2xl text-center lg:text-left">
                  <div className="flex items-center gap-2 justify-center lg:justify-start mb-6 font-bold text-green-600">
                    <MapPin size={20} />
                    <span>Expansion Alert</span>
                  </div>
                  <h2 className="text-5xl md:text-6xl font-black mb-8 leading-tight">
                    Coming to <br />
                    <span className="text-green-600">UTM & Taman U 🌿</span>
                  </h2>
                  <p className="text-xl mb-10 leading-relaxed font-medium text-gray-700">
                    Be part of our exclusive pilot program. Get real-time alerts on surplus bakes, groceries, and meals in your area.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-4 items-center justify-center lg:justify-start">
                    <a
                      href="https://chat.whatsapp.com/IjGqk0edfh5J3vBxiaBTaA"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-10 py-5 rounded-2xl font-black text-xl bg-[#25D366] text-white hover:bg-[#128C7E] shadow-2xl shadow-green-500/30 transition-all hover:-translate-y-1 active:scale-95"
                    >
                      <MessageCircle size={26} />
                      Join Community
                      <ArrowRight size={20} />
                    </a>
                    <span className="text-sm font-bold opacity-50 px-4">Limited slots available</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 w-full lg:w-80 text-gray-800">
                  {[
                    { label: "Surplus Alerts", value: "Daily", icon: <CheckCircle2 className="text-green-500" /> },
                    { label: "Community Discount", value: "20% - 70%", icon: <CheckCircle2 className="text-green-500" /> },
                    { label: "Local Impact", value: "UTM Pilot", icon: <CheckCircle2 className="text-green-500" /> }
                  ].map((item, i) => (
                    <div key={i} className="p-6 rounded-2xl border backdrop-blur-md flex items-center justify-between bg-white/60 border-white shadow-sm">
                      <div className="flex flex-col">
                        <span className="text-xs font-bold opacity-50 uppercase tracking-tighter">{item.label}</span>
                        <span className="text-lg font-black">{item.value}</span>
                      </div>
                      {item.icon}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

        </main>

        {/* Footer */}
        <footer className="py-20 border-t border-gray-100 bg-gray-50">
          <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-4 gap-12">
            <div className="col-span-2">
              <Logo />
              <p className="mt-6 max-w-sm opacity-60 leading-relaxed font-medium">
                We're on a mission to end food waste in Malaysia, one pantry at a time. Join us in making sustainability affordable and accessible.
              </p>
            </div>
            <div>
              <h4 className="font-black mb-6 uppercase tracking-widest text-xs opacity-40">Company</h4>
              <ul className="space-y-4 font-bold opacity-70">
                <li><a href="#" className="hover:text-[#bb2233]">About Us</a></li>
                <li><a href="#" className="hover:text-[#bb2233]">Careers</a></li>
                <li><button onClick={() => handleOpenAuth('store')} className="hover:text-[#bb2233]">Partner with Us</button></li>
              </ul>
            </div>
            <div>
              <h4 className="font-black mb-6 uppercase tracking-widest text-xs opacity-40">Legal</h4>
              <ul className="space-y-4 font-bold opacity-70">
                <li><a href="#" className="hover:text-[#bb2233]">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-[#bb2233]">Terms of Service</a></li>
                <li><a href="#" className="hover:text-[#bb2233]">Cookies</a></li>
              </ul>
            </div>
          </div>
          <div className="max-w-7xl mx-auto px-6 mt-20 pt-8 border-t border-white/5 text-center text-sm font-bold opacity-30">
            &copy; {new Date().getFullYear()} Ecopantri. Proudly made in Malaysia.
          </div>
        </footer>

        <style dangerouslySetInnerHTML={{
          __html: `
      @keyframes bounce-slow {
        0%, 100% { transform: translateY(-5%); }
        50% { transform: translateY(0); }
      }
      .animate-bounce-slow {
        animation: bounce-slow 4s ease-in-out infinite;
      }
    `}} />

        {/* Auth Modal */}
        <AuthModal
          isOpen={isAuthModalOpen}
          onClose={() => setIsAuthModalOpen(false)}
          defaultUserType={authUserType}
        />
      </div>
    </>
  );
};
