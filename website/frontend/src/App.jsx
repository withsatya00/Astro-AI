import React, { Suspense, lazy } from 'react';
import { useAuth } from './context/AuthContext.jsx';
import { BrowserRouter, Routes, Route, Link, useLocation, useNavigationType } from 'react-router-dom';
import Layout from './layouts/Layout.jsx';
import { Analytics } from './analytics.jsx';
import { CartSync } from './pages/AstroMallPage/CartSync.jsx';
import HomePage from './pages/HomePage/HomePage.jsx';
import DirectoryPage from './pages/DirectoryPage/DirectoryPage.jsx';
import ProfilePage from './pages/ProfilePage/ProfilePage.jsx';
import MandirSevaPage from './pages/MandirSevaPage/MandirSevaPage.jsx';
import TempleDetailPage from './pages/TemplePage/TempleDetailPage.jsx';
import PujaDetailPage from './pages/PujaDetailPage/PujaDetailPage.jsx';
import EventDetailPage from './pages/MandirSevaPage/EventDetailPage.jsx';
import GauSewaPage, { GauSewaReceiptPage } from './pages/GauSewaPage/GauSewaPage.jsx';
import AstroMallPage from './pages/AstroMallPage/AstroMallPage.jsx';
import ProductDetailPage from './pages/ProductPage/ProductDetailPage.jsx';
import CalculatorsPage from './pages/CalculatorsPage/CalculatorsPage.jsx';
import ConsultationRoom from './pages/ConsultationPage/ConsultationRoom.jsx';
import WalletPage from './pages/WalletPage/WalletPage.jsx';
import UserProfilePage from './pages/ProfilePage/UserProfilePage.jsx';
import AuthPage from './pages/AuthPage/AuthPage.jsx';
import RashiphalDedicatedPage from './pages/VedicTools/RashiphalPage.jsx';
import PanchangDedicatedPage from './pages/VedicTools/PanchangPage.jsx';
const BhaktiLayout = lazy(() => import('./pages/BhaktiPage/BhaktiLayout.jsx'));
const BhaktiHome = lazy(() => import('./pages/BhaktiPage/BhaktiHome.jsx'));
const NaamJaap = lazy(() => import('./pages/BhaktiPage/NaamJaap.jsx'));
const MyBhakti = lazy(() => import('./pages/BhaktiPage/MyBhakti.jsx'));
const AartiLibrary = lazy(() => import('./pages/BhaktiPage/AartiLibrary.jsx'));
const AartiDetail = lazy(() => import('./pages/BhaktiPage/AartiDetail.jsx'));
const GitaHome = lazy(() => import('./pages/BhaktiPage/GitaHome.jsx'));
const GitaChapter = lazy(() => import('./pages/BhaktiPage/GitaChapter.jsx'));
const BhajanRadio = lazy(() => import('./pages/BhaktiPage/BhajanRadio.jsx'));
const JanamKundliPage = lazy(() => import('./pages/VedicTools/JanamKundliPage.jsx'));
const KundaliMilanPage = lazy(() => import('./pages/VedicTools/KundaliMilanPage.jsx'));
const PalmistryPage = lazy(() => import('./pages/VedicTools/PalmistryPage.jsx'));
const MandirList = lazy(() => import('./pages/BhaktiPage/MandirList.jsx'));
const MandirDetail = lazy(() => import('./pages/BhaktiPage/MandirDetail.jsx'));
const ShankaracharyaPage = lazy(() => import('./pages/BhaktiPage/ShankaracharyaPage.jsx'));
const VedantaPage = lazy(() => import('./pages/BhaktiPage/VedantaPage.jsx'));
const AdminPage = lazy(() => import('./pages/BhaktiPage/AdminPage.jsx'));
const MyOrdersPage = lazy(() => import('./pages/AstroMallPage/MyOrdersPage.jsx'));
const CheckoutPage = lazy(() => import('./pages/AstroMallPage/CheckoutPage.jsx'));
const GuidePage = lazy(() => import('./pages/BhaktiPage/GuidePage.jsx'));
const PujaList = lazy(() => import('./pages/BhaktiPage/PujaList.jsx'));
const PujaDetail = lazy(() => import('./pages/BhaktiPage/PujaDetail.jsx'));
const Festivals = lazy(() => import('./pages/BhaktiPage/Festivals.jsx'));
const Sadhana = lazy(() => import('./pages/BhaktiPage/Sadhana.jsx'));
const TrustCenterPage = lazy(() => import('./pages/TrustCenterPage/TrustCenterPage.jsx'));
const UnifiedAdminPage = lazy(() => import('./pages/AdminPage/UnifiedAdminPage.jsx'));
const ComingSoon = lazy(() => import('./pages/BhaktiPage/ComingSoon.jsx'));

class GlobalErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, errorInfo) {
    console.error('App Global Error Boundary caught:', error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ minHeight: '80vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '24px', textAlign: 'center', backgroundColor: '#FAF7F2', fontFamily: 'serif' }}>
          <span style={{ fontSize: '48px', marginBottom: '16px' }}>🕉️</span>
          <h2 style={{ fontSize: '24px', color: '#1E1B4B', margin: '0 0 12px' }}>सेवा लोड करने में समस्या आई</h2>
          <p style={{ fontSize: '14px', color: '#64748B', maxWidth: '440px', lineHeight: 1.6, margin: '0 0 24px' }}>
            कृपया पृष्ठ को पुनः लोड करें अथवा कुछ समय पश्चात पुनः प्रयास करें।
          </p>
          <button
            onClick={() => { this.setState({ hasError: false }); window.location.reload(); }}
            style={{ padding: '12px 28px', backgroundColor: '#3E0B18', color: '#FFF9EF', border: 'none', borderRadius: '9999px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', boxShadow: '0 4px 12px rgba(62,11,24,0.15)' }}
          >
            पृष्ठ पुनः लोड करें (Reload)
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

// Every new page opens at the top (footer and menu links used to land at the old scroll position).
// Back / forward keep the browser's own position, and #anchor links still jump to their section.
function ScrollToTop() {
  const { pathname, hash } = useLocation();
  const navType = useNavigationType();
  React.useLayoutEffect(() => {
    if (navType === 'POP' || hash) return;
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

export default function App() {
  return (
    <GlobalErrorBoundary>
      <BrowserRouter>
        <Analytics />
        <ScrollToTop />
        <Layout>
          <CartSync />
          <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/astrologers" element={<DirectoryPage />} />
          <Route path="/astrologers/:slug" element={<ProfilePage />} />
          <Route path="/consultation" element={<ConsultationRoom />} />
          <Route path="/consultation/:slug" element={<ConsultationRoom />} />
          <Route path="/consult/:slug" element={<ConsultationRoom />} />
          <Route path="/mandir-seva" element={<MandirSevaPage />} />
          <Route path="/mandir-seva/puja" element={<MandirSevaPage section="puja" />} />
          <Route path="/mandir-seva/events" element={<MandirSevaPage section="events" />} />
          <Route path="/mandir-seva/event/:id" element={<EventDetailPage />} />
          <Route path="/mandir-seva/chadhava" element={<MandirSevaPage section="chadhava" />} />
          <Route path="/chadhava" element={<MandirSevaPage section="chadhava" />} />
          <Route path="/mandir-seva/puja/:slug" element={<PujaDetailPage />} />
          <Route path="/puja/:slug" element={<PujaDetailPage />} />
          <Route path="/mandir-seva/temple/:slug" element={<TempleDetailPage />} />
          <Route path="/temple/:slug" element={<TempleDetailPage />} />
          <Route path="/chadhava/:slug" element={<TempleDetailPage />} />
          <Route path="/mandir-seva/chadhava/:slug" element={<TempleDetailPage />} />
          <Route path="/gau-sewa" element={<GauSewaPage />} />
          <Route path="/gau-sewa/receipt/:token" element={<GauSewaReceiptPage />} />
          <Route path="/astro-mall" element={<AstroMallPage />} />
          <Route path="/astro-mall/checkout" element={<Suspense fallback={<div style={{ minHeight: '50vh' }} />}><CheckoutPage /></Suspense>} />
          <Route path="/my-orders" element={<Suspense fallback={<div style={{ minHeight: '50vh' }} />}><MyOrdersPage /></Suspense>} />
          <Route path="/mall/checkout" element={<Suspense fallback={<div style={{ minHeight: '50vh' }} />}><CheckoutPage /></Suspense>} />
          <Route path="/mall" element={<AstroMallPage />} />
          <Route path="/astro-mall/product/:id" element={<ProductDetailPage />} />
          <Route path="/mall/product/:id" element={<ProductDetailPage />} />
          <Route path="/calculators" element={<CalculatorsPage />} />
          <Route path="/calculators/janam-kundli" element={<Suspense fallback={<div style={{ minHeight: '60vh' }} />}><JanamKundliPage /></Suspense>} />
          <Route path="/calculators/kundali-milan" element={<Suspense fallback={<div style={{ minHeight: '60vh' }} />}><KundaliMilanPage /></Suspense>} />
          <Route path="/calculators/hast-rekha" element={<Suspense fallback={<div style={{ minHeight: '60vh' }} />}><PalmistryPage /></Suspense>} />
          <Route path="/calculators/:slug" element={<CalculatorsPage />} />
          <Route path="/rashiphal" element={<RashiphalDedicatedPage />} />
          <Route path="/panchang" element={<PanchangDedicatedPage />} />
          <Route path="/bhakti" element={<Suspense fallback={<div style={{ minHeight: '50vh' }} />}><BhaktiLayout /></Suspense>}>
            <Route index element={<BhaktiHome />} />
            <Route path="naam-jaap" element={<NaamJaap />} />
            <Route path="my-bhakti" element={<MyBhakti />} />
            <Route path="guide" element={<GuidePage />} />
            <Route path="admin" element={<AdminPage />} />
            <Route path="aarti-chalisa" element={<AartiLibrary />} />
            <Route path="aarti-chalisa/:slug" element={<AartiDetail />} />
            <Route path="shankaracharya" element={<ShankaracharyaPage />} />
            <Route path="vedanta" element={<VedantaPage />} />
            <Route path="bhagavad-gita" element={<GitaHome />} />
            <Route path="bhagavad-gita/:chapter" element={<GitaChapter />} />
            <Route path="bhajan-radio" element={<BhajanRadio />} />
            <Route path="mandir-darshan" element={<MandirList />} />
            <Route path="mandir-darshan/:slug" element={<MandirDetail />} />
            <Route path="puja-vidhi" element={<PujaList />} />
            <Route path="puja-vidhi/:slug" element={<PujaDetail />} />
            <Route path="festivals" element={<Festivals />} />
            <Route path="sadhana" element={<Sadhana />} />
          </Route>
          <Route path="/wallet" element={<WalletPage />} />
          <Route path="/profile" element={<UserProfilePage />} />
          <Route path="/admin" element={<Suspense fallback={<div style={{ minHeight: '60vh' }} />}><UnifiedAdminPage /></Suspense>} />
          <Route path="/login" element={<AuthPage initialMode="login" />} />
          <Route path="/register" element={<AuthPage initialMode="register" />} />
          <Route path="/signup" element={<AuthPage initialMode="register" />} />
          <Route path="/trust-center" element={<Suspense fallback={<div style={{ minHeight: '50vh' }} />}><TrustCenterPage /></Suspense>} />
          <Route path="*" element={<NotFoundView />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  </GlobalErrorBoundary>
  );
}

/* Route View Placeholders for Step 2 Verification */

function HomeView() {
  return (
    <div className="home-preview max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Hero Welcome banner */}
      <section
        className="rounded-3xl p-6 sm:p-10 shadow-xl border border-[#D9A441]/40 mb-8 relative overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, #3E0B18 0%, #5B1024 50%, #2B050F 100%)',
          color: '#FFF9EF',
        }}
      >
        <div className="relative z-10 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 text-[#F8D882] text-xs font-bold uppercase tracking-wider border border-[#D9A441]/30 mb-3">
            ✨ प्रामाणिक वैदिक ज्योतिष एवं कुण्डली परामर्श
          </span>
          <h1 className="font-serif text-2xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white mb-4 leading-tight">
            Talk to India's Top Vedic Astrologers
          </h1>
          <p className="text-amber-100/90 text-sm sm:text-base leading-relaxed mb-6">
            Get authentic guidance on career, marriage, health, finance, and life's critical crossroads from verified Vedic masters.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/astrologers"
              className="bg-gradient-to-r from-[#D9A441] to-[#B3832B] hover:brightness-110 text-[#1E1B4B] font-bold text-sm px-6 py-3 rounded-full transition-all shadow-md cursor-pointer no-underline"
            >
              Find an Astrologer →
            </Link>
            <Link
              to="/mandir-seva"
              className="bg-white/10 hover:bg-white/20 text-white font-semibold text-sm px-5 py-3 rounded-full transition-all border border-white/20 cursor-pointer no-underline"
            >
              Explore Mandir Seva
            </Link>
          </div>
        </div>
      </section>

      {/* Quick Navigation Cards Grid */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4 mb-10">
        {[
          { label: 'Chat Astrologer', icon: '💬', to: '/astrologers', desc: 'Instant chat' },
          { label: 'Call Astrologer', icon: '📞', to: '/astrologers', desc: 'Direct call' },
          { label: 'Daily Horoscope', icon: '♈', to: '/rashiphal', desc: 'All 12 signs' },
          { label: 'Kundli Milan', icon: '💖', to: '/calculators/kundali-milan', desc: 'Gun matching' },
          { label: 'Calculators', icon: '📐', to: '/calculators', desc: 'Vedic tools' },
          { label: 'Astro Mall', icon: '📿', to: '/astro-mall', desc: 'Siddh items' },
          { label: 'Trust Center', icon: '✓', to: '/trust-center', desc: 'Verify guidance' },
        ].map((card, i) => (
          <Link
            key={i}
            to={card.to}
            className="p-4 rounded-2xl bg-white border border-[#E7E2D8] hover:border-[#4a1b9a] hover:shadow-md transition-all text-center flex flex-col items-center justify-center gap-2 group no-underline"
          >
            <span className="text-2xl group-hover:scale-110 transition-transform">{card.icon}</span>
            <span className="font-bold text-xs sm:text-sm text-[#1E1B4B]">{card.label}</span>
            <span className="text-[12.5px] text-slate-400">{card.desc}</span>
          </Link>
        ))}
      </section>

      {/* Gau Sewa Promo Bar */}
      <section className="p-4 sm:p-5 rounded-2xl bg-[#FFF8EB] border border-[#FCD34D] flex flex-col sm:flex-row items-center justify-between gap-4 mb-10">
        <div className="flex items-center gap-3">
          <span className="text-3xl">🐄</span>
          <div>
            <h4 className="font-serif font-bold text-sm sm:text-base text-[#1E1B4B]">पवित्र गौ सेवा (Shree Krishna Gaushala Seva)</h4>
            <p className="text-xs text-slate-600">Provide green fodder, jaggery, and medical care for revered cows.</p>
          </div>
        </div>
        <Link
          to="/gau-sewa"
          className="bg-[#B45309] hover:bg-[#92400E] text-white font-bold text-xs px-5 py-2.5 rounded-full transition-colors whitespace-nowrap no-underline shrink-0"
        >
          Contribute Gau Sewa →
        </Link>
      </section>
    </div>
  );
}

function AstrologersView() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#1E1B4B] mb-2">Verified Vedic Astrologers</h2>
      <p className="text-slate-600 text-sm mb-6">Connect with certified astrologers specializing in Vedic astrology, Tarot, Numerology &amp; Vastu.</p>
      <div className="p-6 bg-white rounded-2xl border border-[#E7E2D8] text-center text-slate-500 text-sm">
        Astrologers directory &amp; filter system will be hydrated here in Step 4.
      </div>
    </div>
  );
}

function MandirSevaView({ section = 'all' }) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#1E1B4B] mb-2">
        {section === 'puja' ? 'Temple Puja Bookings' : section === 'chadhava' ? 'Daily Chadhava Seva' : 'Mandir Seva'}
      </h2>
      <p className="text-slate-600 text-sm mb-6">Participate in divine rituals at 12 Jyotirlingas and ancient Vedic temples across India.</p>
      <div className="p-6 bg-white rounded-2xl border border-[#E7E2D8] text-center text-slate-500 text-sm">
        Mandir Puja &amp; Chadhava catalogue will be hydrated here in Step 5.
      </div>
    </div>
  );
}

function GauSewaView() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#1E1B4B] mb-2">Gau Sewa (गौ सेवा)</h2>
      <p className="text-slate-600 text-sm mb-6">Direct contribution to Gaushalas with live receipt and sankalp.</p>
      <div className="p-6 bg-white rounded-2xl border border-[#E7E2D8] text-center text-slate-500 text-sm">
        Gau Sewa offerings will be hydrated here in Step 5.
      </div>
    </div>
  );
}

function AstroMallView() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#1E1B4B] mb-2">Vedic Astro Mall</h2>
      <p className="text-slate-600 text-sm mb-6">100% Authentic, Lab-Certified Gemstones, Rudraksha, Yantras &amp; Puja Samagri.</p>
      <div className="p-6 bg-white rounded-2xl border border-[#E7E2D8] text-center text-slate-500 text-sm">
        Mall e-commerce products grid will be hydrated here in Step 5.
      </div>
    </div>
  );
}

function RashiphalView() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#1E1B4B] mb-2">Daily Rashifal (दैनिक राशिफल)</h2>
      <p className="text-slate-600 text-sm mb-6">Detailed astrological predictions for all 12 Rashi / Zodiac signs.</p>
    </div>
  );
}

function PanchangView() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#1E1B4B] mb-2">Aaj Ka Panchang (दैनिक पंचांग)</h2>
      <p className="text-slate-600 text-sm mb-6">Tithi, Nakshatra, Yoga, Karana, Shubh Muhurat &amp; Rahukaal.</p>
    </div>
  );
}

function CalculatorsView() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#1E1B4B] mb-2">Vedic Astrology Calculators</h2>
      <p className="text-slate-600 text-sm mb-6">Kundli Milan, Shani Sade Sati, Mangal Dosha, Gemstone recommendation, and more.</p>
    </div>
  );
}

function ProfileView() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#1E1B4B] mb-2">My Account &amp; Consultations</h2>
      <p className="text-slate-600 text-sm mb-6">View past chats, calls, saved kundlis, and active orders.</p>
      <Link to="/trust-center" className="inline-block bg-[#650F23] text-white font-bold text-sm px-5 py-3 rounded-full no-underline">Open Guidance &amp; Trust Center →</Link>
    </div>
  );
}

function WalletView() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#1E1B4B] mb-2">Wallet &amp; Recharge</h2>
      <p className="text-slate-600 text-sm mb-6">Add balance for instant chat &amp; call consultations.</p>
    </div>
  );
}

function NotFoundView() {
  return (
    <div className="max-w-md mx-auto px-4 py-16 text-center">
      <span className="text-5xl block mb-4">🪐</span>
      <h2 className="font-serif text-2xl font-bold text-[#1E1B4B] mb-2">Page Not Found</h2>
      <p className="text-slate-600 text-sm mb-6">The cosmic coordinates you requested do not exist.</p>
      <Link to="/" className="inline-block bg-[#3E0B18] text-white font-bold text-xs px-5 py-2.5 rounded-full no-underline">
        Return to Home
      </Link>
    </div>
  );
}
