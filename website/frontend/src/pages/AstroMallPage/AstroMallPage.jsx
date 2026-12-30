import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { fetchProducts, CATEGORY_LABELS } from './mallApi.js';
import useLang from '../../utils/useLang.js';
import { useCart } from './cartStore.js';
import { openCart } from '../../components/CartDrawer/CartDrawer.jsx';
import Icon from '../../components/ui/Icon.jsx';
import Button from '../../components/ui/Button.jsx';
import ZodiacChakra from '../../components/ui/ZodiacChakra.jsx';
import SectionHeading from '../../components/ui/SectionHeading.jsx';
import PageHero, { TrustStrip } from '../../components/ui/PageHero.jsx';
import { ALL_ASTROLOGERS } from '../DirectoryPage/astrologersData.js';

const container = 'mx-auto w-full max-w-[1320px] px-4 sm:px-6 lg:px-8';
const minConsultFee = Math.round(Math.min(...ALL_ASTROLOGERS.map((a) => Number(a.price_per_minute) || 20)));

const CATEGORY_ICONS = {
  all: 'grid',
  rudraksha: 'gem',
  mala: 'orbit',
  yantra: 'kundli',
  puja_essentials: 'diya',
  gemstone: 'gem',
  idols: 'temple',
};

const CONCERN_LIST = [
  { id: 'all', label: 'All Remedies', icon: 'sparkle' },
  { id: 'wealth', label: 'Wealth & Prosperity', icon: 'coins' },
  { id: 'protection', label: 'Protection & Nazar', icon: 'shield' },
  { id: 'career', label: 'Career & Growth', icon: 'briefcase' },
  { id: 'peace', label: 'Peace & Health', icon: 'heart' },
  { id: 'graha', label: 'Navgrah Dosh Shanti', icon: 'planet' },
];

// "Recommended" keeps the order the shop sends. Rating and popularity sorts were removed: no product has reviews yet.
const SORTS = [
  ['recommended', 'Recommended'],
  ['price_asc', 'Price: Low to High'],
  ['price_desc', 'Price: High to Low'],
];

const TRUST = [
  ['shield', '100% Authentic', 'Certified genuine & pure'],
  ['flame', 'Vedic Energized', 'Prana Pratishtha by priests'],
  ['gift', 'Pan-India Delivery', 'Insured express dispatch'],
];

function ProductCard({ p, wished, onWish, onAdd, index }) {
  const discount = Number(p.discount_percent) > 0 && Number(p.original_price) > Number(p.price);
  return (
    <article
      className="group relative isolate flex flex-col overflow-hidden rounded-[22px] border border-cream-line bg-white shadow-[0_16px_36px_-28px_rgba(24,62,17,0.55)] transition duration-500 ease-out hover:-translate-y-1.5 hover:border-honey-300 hover:shadow-[0_30px_50px_-24px_rgba(24,62,17,0.42),0_14px_36px_-12px_rgba(214,170,70,0.4)] motion-safe:animate-[heroIn_0.7s_cubic-bezier(0.22,1,0.36,1)_both]"
      style={{ animationDelay: `${Math.min(index, 8) * 60}ms` }}
    >
      <div className="relative aspect-square overflow-hidden bg-[linear-gradient(160deg,#FFFDF3,#FBEFC9)]">
        <Link to={`/mall/product/${p.id}`} tabIndex={-1} aria-hidden="true">
          <img src={p.image} alt={p.title} loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
        </Link>
        {p.is_energized && (
          <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-white/95 px-2 py-0.5 text-[11.5px] font-bold text-leaf-800 shadow-sm sm:text-[12px]">
            <Icon name="flame" className="h-3 w-3 text-honey-600" strokeWidth={2} />Energized
          </span>
        )}
        {discount && (
          <span className="absolute bottom-2.5 left-2.5 rounded-full bg-leaf-600 px-2 py-0.5 text-[11.5px] font-bold text-white shadow-sm sm:text-[12px]">{p.discount_percent}% off</span>
        )}
        <button
          type="button"
          onClick={() => onWish(p.id)}
          aria-label={wished ? `Remove ${p.title} from wishlist` : `Add ${p.title} to wishlist`}
          aria-pressed={wished}
          className={`absolute right-2.5 top-2.5 flex h-9 w-9 items-center justify-center rounded-full shadow-sm ring-1 transition duration-300 hover:scale-110 active:scale-95 ${wished ? 'bg-rose-50 text-rose-500 ring-rose-200' : 'bg-white/90 text-stone-500 ring-white hover:text-rose-500'}`}
        >
          <Icon name="heart" className={`h-[17px] w-[17px] ${wished ? 'fill-current' : ''}`} strokeWidth={1.9} />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-[12px] font-bold uppercase tracking-[0.08em] text-honey-700">{p.category}</span>
          {p.ruling_planet && <span className="hidden shrink-0 rounded-full bg-leaf-50 px-2 py-0.5 text-[11.5px] font-semibold text-leaf-700 ring-1 ring-inset ring-leaf-100 sm:inline">{p.ruling_planet.split('(')[0].trim()}</span>}
        </div>
        <h3 className="m-0 mt-1.5 line-clamp-2 min-h-[2.6em] text-[14.5px] font-bold leading-snug text-leaf-900 sm:text-[16px]">
          <Link to={`/mall/product/${p.id}`} className="transition-colors hover:text-leaf-600">{p.title}</Link>
        </h3>
        {p.suitable_for && <p className="m-0 mt-1 hidden truncate text-[13px] text-stone-500 sm:block">{p.suitable_for}</p>}
        <div className="min-h-2 flex-1" />
        <div className="mt-2.5 flex flex-wrap items-baseline gap-x-2">
          <span className="text-[18px] font-extrabold text-leaf-900 sm:text-[20px]">₹{p.price}</span>
          {discount && <span className="text-[13px] text-stone-400 line-through">₹{p.original_price}</span>}
        </div>
        <Button
          size="sm"
          icon={p.in_stock ? 'bag' : undefined}
          onClick={() => onAdd(p)}
          disabled={!p.in_stock}
          variant={p.in_stock ? 'primary' : 'outline'}
          className="mt-3 !h-10 w-full disabled:cursor-not-allowed disabled:opacity-60"
        >
          {!p.in_stock ? 'Out of stock' : p.has_options ? 'Choose options' : 'Add to cart'}
        </Button>
      </div>
    </article>
  );
}

export default function AstroMallPage() {
  const [searchParams] = useSearchParams();
  // ?category= lets other pages (e.g. Bhakti) land on a filtered shelf; unknown values fall back to all products.
  const [activeCategory, setActiveCategory] = useState(() => {
    const c = searchParams.get('category');
    return ['rudraksha', 'mala', 'yantra', 'puja_essentials', 'idols', 'gemstone'].includes(c) ? c : 'all';
  });
  const [filterMode, setFilterMode] = useState('category'); // 'category' | 'concern'
  const [activeConcern, setActiveConcern] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('recommended');
  const [inStockOnly, setInStockOnly] = useState(false);
  const cart = useCart();
  const [wishlist, setWishlist] = useState(() => { try { const v = JSON.parse(localStorage.getItem('astro_mall_wishlist') || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } });
  const navigate = useNavigate();
  const lang = useLang();
  const [products, setProducts] = useState(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const shelfRef = useRef(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    let alive = true;
    setLoadFailed(false);
    fetchProducts(lang)
      .then((list) => { if (alive) setProducts(list); })
      .catch(() => { if (alive) { setProducts([]); setLoadFailed(true); } });
    return () => { alive = false; };
  }, [lang, reloadKey]);

  // Only categories that have products are offered, so no chip leads to an empty shelf.
  const present = new Set((products || []).map((p) => p.category_id));
  const counts = (products || []).reduce((m, p) => ({ ...m, [p.category_id]: (m[p.category_id] || 0) + 1 }), {});
  const categoryChips = [
    { id: 'all', label: 'All Products', icon: CATEGORY_ICONS.all, count: (products || []).length },
    ...Object.keys(CATEGORY_LABELS)
      .filter((id) => present.has(id) || id === activeCategory)
      .map((id) => ({ id, label: CATEGORY_LABELS[id], icon: CATEGORY_ICONS[id] || 'temple', count: counts[id] || 0 })),
  ];

  const filteredProducts = useMemo(() => {
    return (products || []).filter((p) => {
      if (filterMode === 'concern') {
        if (activeConcern !== 'all' && p.concern !== activeConcern) return false;
      } else {
        if (activeCategory !== 'all' && p.category_id !== activeCategory) return false;
      }
      if (inStockOnly && !p.in_stock) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const match =
          p.title.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          (p.tag || '').toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    }).sort((a, b) => {
      if (sortBy === 'price_asc') return a.price - b.price;
      if (sortBy === 'price_desc') return b.price - a.price;
      return 0;
    });
  }, [products, filterMode, activeConcern, activeCategory, searchQuery, sortBy, inStockOnly]);

  const toggleWishlist = (id) => {
    setWishlist((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try { localStorage.setItem('astro_mall_wishlist', JSON.stringify(next)); } catch (e) { /* kept for this visit only */ }
      return next;
    });
  };

  const addToCart = (product) => {
    // Items with sizes, weights or metals need those chosen first, so they go to the product page.
    if (product.has_options) { navigate(`/mall/product/${product.id}`); return; }
    cart.add(product, 1, {});
    openCart();
  };

  const toShelf = () => shelfRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const chips = filterMode === 'category' ? categoryChips : CONCERN_LIST;
  const activeChip = filterMode === 'category' ? activeCategory : activeConcern;
  const setChip = filterMode === 'category' ? setActiveCategory : setActiveConcern;

  return (
    <div className="ui-v2 w-full min-w-0 overflow-x-hidden bg-cream pb-16 sm:pb-20">
      {/* ---------- hero + trust strip, in the style of the home page ---------- */}
      <PageHero
        id="mall-title"
        image="/assets/img/mall-banner.webp"
        imageAlt="Vedic Astro Mall altar"
        caption="Illustrative image"
        kicker="Authentic Vedic items for your spiritual journey"
        lead="Vedic Astro"
        highlight="Mall"
        sub="Discover a curated collection of Vedic and spiritual essentials, handpicked by experts and energized as per traditional rituals to bring positivity and harmony."
      >
        <form
          role="search"
          onSubmit={(e) => { e.preventDefault(); toShelf(); }}
          className="mx-auto mt-7 flex max-w-[560px] items-center gap-2 rounded-full border border-leaf-200 bg-white p-1.5 pl-5 shadow-[0_12px_30px_-18px_rgba(24,62,17,0.4)] transition focus-within:border-leaf-400 focus-within:shadow-[0_14px_34px_-14px_rgba(76,128,8,0.45)] lg:mx-0"
        >
          <Icon name="search" className="h-5 w-5 text-leaf-600" strokeWidth={2} />
          <input
            id="ml-search-input"
            type="search"
            aria-label="Search products"
            placeholder="Search Rudraksha, Yantra, Mala..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            autoComplete="off"
            className="min-w-0 flex-1 border-0 bg-transparent py-2.5 text-[15.5px] text-stone-800 outline-none placeholder:text-stone-500 focus-visible:!outline-none"
          />
          <Button type="submit" size="md" icon="search" className="shrink-0 !px-4 sm:!px-6"><span className="hidden min-[380px]:inline">Search</span></Button>
        </form>
        <div className="mt-6 flex flex-col items-stretch gap-3 sm:flex-row sm:flex-wrap sm:justify-center lg:justify-start">
          <Button size="lg" icon="bag" arrow onClick={toShelf} className="w-full sm:w-auto sm:!px-5">Explore products</Button>
          <Button variant="gold" size="lg" icon="bag" onClick={() => openCart()} className="w-full sm:w-auto sm:!px-5 [&_svg:first-of-type]:text-honey-500">
            My cart{cart.count > 0 ? ` (${cart.count})` : ''}
          </Button>
          <Button variant="outline" size="lg" icon="gift" to="/my-orders" className="w-full sm:w-auto sm:!px-5">Track my orders</Button>
        </div>
      </PageHero>
      <TrustStrip items={TRUST} />

      {/* ---------- shop by ---------- */}
      <section className={`${container} mt-12 sm:mt-16`}>
        <SectionHeading flank title={filterMode === 'category' ? 'Shop by category' : 'Shop by astrological need'} subtitle={filterMode === 'category' ? 'Explore sacred categories' : 'Energized remedies for specific life concerns'} />
        <div className="mt-6 flex justify-center">
          <div className="flex gap-1 rounded-full bg-white p-1.5 shadow-[0_12px_30px_-24px_rgba(24,62,17,0.6)] ring-1 ring-inset ring-cream-line" role="tablist" aria-label="Browse by">
            {[['category', 'By category', 'grid'], ['concern', 'By need (उपाय)', 'sparkle']].map(([id, label, icon]) => {
              const on = filterMode === id;
              return (
                <button key={id} type="button" role="tab" aria-selected={on} onClick={() => setFilterMode(id)}
                  className={`flex items-center gap-2 whitespace-nowrap rounded-full px-4 py-2.5 text-[14.5px] font-semibold transition duration-300 sm:px-5 ${on ? 'bg-[linear-gradient(180deg,#6DB032,#4C8008)] text-white shadow-[0_10px_22px_-12px_rgba(76,128,8,0.9)]' : 'text-stone-600 hover:bg-cream hover:text-leaf-800'}`}>
                  <Icon name={icon} className="h-[18px] w-[18px]" strokeWidth={1.9} />{label}
                </button>
              );
            })}
          </div>
        </div>
        <nav aria-label="Filters" className="-mx-4 mt-7 overflow-x-auto px-4 pb-3 pt-1 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden">
          <div className="mx-auto flex w-max gap-3">
            {chips.map((c) => {
              const on = activeChip === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setChip(c.id)}
                  className={`group flex w-[112px] shrink-0 flex-col items-center gap-2.5 rounded-[18px] border px-2 pb-4 pt-4 text-center transition duration-300 sm:w-[132px] ${on ? 'border-leaf-500 bg-white shadow-[0_18px_34px_-20px_rgba(76,128,8,0.7)] ring-2 ring-leaf-500' : 'border-[#EFE3C4] bg-[linear-gradient(180deg,#FFFFFF_0%,#FFFBEF_100%)] shadow-[0_12px_26px_-22px_rgba(24,62,17,0.7)] hover:-translate-y-1 hover:border-honey-300'}`}
                >
                  <span className={`flex h-12 w-12 items-center justify-center rounded-full transition duration-300 ${on ? 'bg-[linear-gradient(180deg,#6DB032,#4C8008)] text-white' : 'bg-leaf-50 text-leaf-600 ring-1 ring-leaf-100 group-hover:bg-[linear-gradient(180deg,#6DB032,#4C8008)] group-hover:text-white'}`}>
                    <Icon name={c.icon} className="h-[22px] w-[22px]" strokeWidth={1.8} />
                  </span>
                  <span className="text-[13.5px] font-bold leading-tight text-leaf-900">{c.label}</span>
                  {c.count !== undefined && <span className="-mt-1.5 text-[12px] text-stone-400">{c.count} items</span>}
                </button>
              );
            })}
          </div>
        </nav>
      </section>

      {/* ---------- consult before buying ---------- */}
      <section className={`${container} mt-10`}>
        <div className="relative isolate overflow-hidden rounded-[1.75rem] border border-leaf-200 bg-gradient-to-r from-[#E4EEC2] via-[#EEF5D8] to-[#E7F0CB] px-5 py-6 sm:px-8 lg:flex lg:items-center lg:gap-8">
          <ZodiacChakra className="pointer-events-none absolute -right-16 -top-20 -z-10 h-64 w-64 text-leaf-500/15" />
          <span className="mb-4 flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white text-leaf-700 shadow-[0_10px_24px_-14px_rgba(24,62,17,0.6)] lg:mb-0"><Icon name="kundli" className="h-7 w-7" strokeWidth={1.7} /></span>
          <div className="min-w-0 flex-1">
            <p className="m-0 text-[12.5px] font-bold uppercase tracking-[0.12em] text-leaf-700">Kundli &amp; planetary check</p>
            <h2 className="m-0 mt-1 font-serif text-[22px] font-bold leading-snug text-leaf-900 sm:text-[26px]">Not sure which gemstone or rudraksha suits your chart?</h2>
            <p className="m-0 mt-1 text-[15px] text-stone-600">Ask a verified Vedic astrologer before you wear it. Consultations start at ₹{minConsultFee}/min.</p>
          </div>
          <Button to="/astrologers" size="lg" icon="user" arrow className="mt-5 w-full shrink-0 sm:w-auto lg:mt-0">Talk to an astrologer</Button>
        </div>
      </section>

      {/* ---------- products ---------- */}
      <section ref={shelfRef} className={`${container} mt-12 scroll-mt-24`}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="m-0 font-serif text-[28px] font-bold text-leaf-900 sm:text-[32px]">Sacred essentials</h2>
            <p className="m-0 mt-1 text-[15px] text-stone-500" aria-live="polite">{products ? `${filteredProducts.length} products` : 'Loading products…'}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              role="switch"
              aria-checked={inStockOnly}
              onClick={() => setInStockOnly((v) => !v)}
              className="flex h-11 items-center gap-2.5 rounded-full bg-white px-4 text-[14px] font-semibold text-leaf-900 ring-1 ring-inset ring-cream-line transition hover:ring-leaf-300"
            >
              <span className={`relative h-5 w-9 shrink-0 rounded-full transition-colors duration-300 ${inStockOnly ? 'bg-leaf-600' : 'bg-stone-300'}`}>
                <span className={`absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform duration-300 ${inStockOnly ? 'translate-x-4' : ''}`} />
              </span>
              In stock
            </button>
            <label className="relative flex h-11 flex-1 items-center rounded-full bg-white pl-4 ring-1 ring-inset ring-cream-line transition focus-within:ring-leaf-400 hover:ring-leaf-300 sm:flex-none">
              <span className="sr-only">Sort by</span>
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} aria-label="Sort by"
                className="h-full w-full cursor-pointer appearance-none border-0 bg-transparent pr-10 text-[14.5px] font-semibold text-leaf-900 outline-none focus-visible:!outline-none">
                {SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
              <Icon name="chevron" className="pointer-events-none absolute right-4 h-4 w-4 text-leaf-700" strokeWidth={2.2} />
            </label>
          </div>
        </div>

        <div className="mt-6">
          {loadFailed && (
            <div role="alert" className="mx-auto max-w-xl rounded-[22px] bg-rose-50 p-5 text-center text-[15px] text-rose-800 ring-1 ring-inset ring-rose-200">
              We could not load the products right now.{' '}
              <button type="button" onClick={() => setReloadKey((k) => k + 1)} className="font-bold underline underline-offset-2">Try again</button>
            </div>
          )}
          {products && !loadFailed && filteredProducts.length === 0 && (
            <div role="status" className="mx-auto max-w-xl rounded-[24px] border border-cream-line bg-white p-8 text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-honey-100 text-honey-700 ring-8 ring-honey-50"><Icon name="search" className="h-6 w-6" strokeWidth={1.8} /></span>
              <p className="m-0 mt-4 text-[15.5px] text-stone-600">No products match this selection yet. Try another category or clear the search.</p>
              <Button variant="outline" className="mt-5" onClick={() => { setSearchQuery(''); setActiveCategory('all'); setActiveConcern('all'); setInStockOnly(false); }}>Clear filters</Button>
            </div>
          )}
          <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
            {!products && [0, 1, 2, 3].map((i) => <div key={i} aria-hidden="true" className="aspect-[3/4] animate-pulse rounded-[22px] border border-cream-line bg-white" />)}
            {filteredProducts.map((p, i) => (
              <ProductCard key={p.id} p={p} index={i} wished={wishlist.includes(p.id)} onWish={toggleWishlist} onAdd={addToCart} />
            ))}
          </div>
        </div>
      </section>

    </div>
  );
}
