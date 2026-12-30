import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from './bhaktiApi.js';
import { useSignedIn, openLogin } from './useJaap.js';
import { WEEKDAY, BADGES, useRitual, todayKey } from './dailyRitual.js';
import { Skel } from './Skeleton.jsx';
import { useLang } from './lang.js';
import Icon from '../../components/ui/Icon.jsx';
import Button from '../../components/ui/Button.jsx';
import ZodiacChakra from '../../components/ui/ZodiacChakra.jsx';
import PageHero, { TrustStrip } from '../../components/ui/PageHero.jsx';

const DEITIES = [
  ['ram', 'Shri Ram', 'श्री राम', 'रा', 'linear-gradient(135deg,#9a4a1c,#3E0B18)', '/assets/img/seva-gallery/ram-verified-1.webp'],
  ['shiva', 'Lord Shiva', 'भगवान शिव', 'शि', 'linear-gradient(135deg,#2f4a6b,#1b2a40)', '/assets/img/seva-gallery/ritual-shiva-1.webp'],
  ['hanuman', 'Hanuman Ji', 'हनुमान जी', 'ह', 'linear-gradient(135deg,#c8721c,#5a2410)', '/assets/img/seva-gallery/ritual-hanuman-1.webp'],
  ['ganesh', 'Lord Ganesha', 'श्री गणेश', 'ग', 'linear-gradient(135deg,#d19a2c,#7a3a12)', '/assets/img/seva-gallery/ritual-ganesh-1.webp'],
  ['durga', 'Maa Durga', 'माँ दुर्गा', 'दु', 'linear-gradient(135deg,#b3262e,#4a0f1e)', '/assets/bhakti/deities/durga.webp'],
  ['krishna', 'Shri Krishna', 'श्री कृष्ण', 'कृ', 'linear-gradient(135deg,#3b5f8f,#3E0B18)', '/assets/bhakti/deities/krishna.webp'],
];

const FEATURED = 4;
const SECTIONS = [
  { id: 'naam-jaap', title: 'Naam Jaap', title_hi: 'नाम जाप', desc: 'Digital mala, voice counter & jaap record', desc_hi: 'डिजिटल माला, ध्वनि गणक एवं जाप संचयन', image: '/assets/bhakti/sections/naam-jaap.webp', to: '/bhakti/naam-jaap', built: true },
  { id: 'aarti-chalisa', title: 'Aarti & Chalisa', title_hi: 'आरती व चालीसा', desc: 'Deity-wise aarti, chalisa and stotra', desc_hi: 'देवी-देवताओं की पावन आरती, चालीसा व स्तोत्र', image: '/assets/bhakti/sections/aarti-chalisa.webp', to: '/bhakti/aarti-chalisa', built: true },
  { id: 'bhagavad-gita', title: 'Bhagavad Gita', title_hi: 'श्रीमद्भगवद्गीता', desc: '18 chapters, 700 shlokas with meaning', desc_hi: '18 अध्याय, 700 श्लोक प्रामाणिक भावार्थ सहित', image: '/assets/bhakti/sections/bhagavad-gita.webp', to: '/bhakti/bhagavad-gita', built: true },
  { id: 'bhajan-radio', title: 'Bhajan Radio', title_hi: 'भजन रेडियो', desc: 'Bhajan, kirtan, aarti & dhyan music', desc_hi: 'भक्ति संगीत, कीर्तन, आरती एवं ध्यान नाद', image: '/assets/bhakti/sections/bhajan-radio.webp', to: '/bhakti/bhajan-radio', built: true },
  { id: 'shankaracharya', title: 'Shankaracharya & Vedanta', title_hi: 'शंकराचार्य व वेदांत', desc: 'Adi Shankaracharya, Advaita & Upadesh', desc_hi: 'आदि शंकराचार्य, अद्वैत दर्शन व पावन उपदेश', image: '/assets/img/seva-gallery/badrinath-dham-uttarakhand-2.webp', to: '/bhakti/shankaracharya', built: true },
  { id: 'mandir-darshan', title: 'Mandir Darshan', title_hi: 'मंदिर दर्शन', desc: 'Famous temples, history & significance', desc_hi: 'सुप्रसिद्ध तीर्थ, पौराणिक इतिहास व दर्शन', image: '/assets/img/temples/kashi-vishwanath-varanasi.webp', to: '/bhakti/mandir-darshan', built: true },
  { id: 'puja-vidhi', title: 'Puja Vidhi', title_hi: 'पूजा विधि', desc: 'Step-by-step puja guides & samagri', desc_hi: 'शास्त्रोक्त पूजन विधि व आवश्यक सामग्री सूची', image: '/assets/img/puja-banner.webp', to: '/bhakti/puja-vidhi', built: true },
  { id: 'my-bhakti', title: 'My Bhakti', title_hi: 'मेरी भक्ति', desc: 'Your private jaap progress & streak', desc_hi: 'व्यक्तिगत जाप प्रगति, माला व निरंतरता', image: '/assets/bhakti/sections/naam-jaap.webp', to: '/bhakti/my-bhakti', built: true },
  { id: 'festivals', title: 'Festivals & Vrat', title_hi: 'त्योहार व व्रत', desc: 'Ekadashi, Purnima and festival dates for your city', desc_hi: 'एकादशी, पूर्णिमा, प्रदोष व पर्व तिथियां', image: '/assets/img/panchang-banner.webp', to: '/bhakti/festivals', built: true },
  { id: 'guide', title: 'AI Spiritual Guide', title_hi: 'आध्यात्मिक मार्गदर्शक', desc: 'Ask about the Gita, mantras, Vedanta & puja', desc_hi: 'गीता, मंत्र, वेदांत व पूजा संबंधी मार्गदर्शन', image: '/assets/img/vedic-sage-hero.webp', to: '/bhakti/guide', built: true },
  { id: 'sadhana', title: 'My Sadhana', title_hi: 'मेरी साधना', desc: 'Daily routine, sankalp, journal & meditation', desc_hi: 'दैनिक नियम, संकल्प, दैनिकी व ध्यान', image: '/assets/img/seva-gallery/ritual-surya-1.webp', to: '/bhakti/sadhana', built: true },
];

const fmt = (n) => Number(n || 0).toLocaleString('en-IN');
const dayOfYear = () => Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0)) / 86400000);

// The Bhakti stylesheet styles every h1-h3 under .bh (serif font, colour, no margin), so headings here
// carry important utilities to keep the site theme.
const h2Cls = '!m-0 !font-serif !text-[26px] !font-bold !leading-tight !text-leaf-900 sm:!text-[30px]';
const h3Cls = '!m-0 !font-serif !text-[19px] !font-bold !leading-snug !text-leaf-900';
const panel = 'rounded-[24px] border border-cream-line bg-white p-5 shadow-[0_16px_36px_-30px_rgba(24,62,17,0.55)] sm:p-6';
const enter = 'motion-safe:animate-[heroIn_0.8s_cubic-bezier(0.22,1,0.36,1)_both]';

function Art({ src, alt = '', glyph, eager, className = '' }) {
  const [ok, setOk] = useState(true);
  if (!ok) return glyph ? <span className="flex h-full w-full items-center justify-center bg-[linear-gradient(135deg,#2F6B1A,#123009)] text-honey-200" aria-hidden="true"><Icon name="lotus" className="h-1/2 max-h-12 w-1/2 max-w-12" strokeWidth={1.4} /></span> : null;
  return <img src={src} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" onError={() => setOk(false)} className={className} />;
}

function SectionTitle({ eyebrow, title, action }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        {eyebrow && <p className="m-0 mb-1.5 flex items-center gap-2 text-[12.5px] font-bold uppercase tracking-[0.14em] text-honey-600 [&:lang(hi)]:tracking-normal"><span className="h-px w-6 bg-honey-400" />{eyebrow}</p>}
        <h2 className={h2Cls} translate="no">{title}</h2>
      </div>
      {action}
    </div>
  );
}

function MoreLink({ to, children }) {
  return (
    <Link to={to} className="group inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-[14px] font-semibold text-leaf-700 ring-1 ring-inset ring-cream-line transition hover:bg-leaf-600 hover:text-white hover:ring-leaf-600" translate="no">
      {children}
      <Icon name="arrow" className="h-4 w-4 transition-transform group-hover:translate-x-0.5" strokeWidth={2.2} />
    </Link>
  );
}

function Ring({ done, total }) {
  const r = 26, c = 2 * Math.PI * r;
  return (
    <svg className="h-16 w-16 shrink-0" viewBox="0 0 64 64" role="img" aria-label={`${done} of ${total} steps done`}>
      <circle cx="32" cy="32" r={r} fill="none" stroke="#F4EBD3" strokeWidth="7" />
      <circle cx="32" cy="32" r={r} fill="none" stroke="#5E9F19" strokeWidth="7" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - done / total)} transform="rotate(-90 32 32)" className="transition-[stroke-dashoffset] duration-700" />
      <text x="32" y="37" textAnchor="middle" fontSize="15" fontWeight="800" fill="#183E11">{done}/{total}</text>
    </svg>
  );
}

function DailyRitual({ shlok, today, malaDone, wd, idSuffix = '' }) {
  const lang = useLang();
  const isHi = lang === 'hi';
  const { done, toggle } = useRitual();

  const steps = [
    [
      'mantra',
      isHi ? 'मंत्र साधना' : 'Mantra Meditation',
      isHi ? (today ? today.text_hi : 'आज का पावन मंत्र') : (today ? today.text_roman : "Today's Sacred Mantra"),
      '/bhakti/naam-jaap',
      !!done.mantra,
    ],
    [
      'aarti',
      isHi ? `${wd.name_hi || wd.name} की आरती` : `${wd.name} Aarti`,
      isHi ? 'पावन आरती व स्तोत्र पाठ' : 'Read sanctified aarti or stotra',
      `/bhakti/aarti-chalisa?deity=${wd.slug}`,
      !!done.aarti,
    ],
    [
      'gita',
      isHi ? 'गीता श्लोक' : 'Gita Shlok',
      shlok ? (isHi ? `अध्याय ${shlok.chapter}.${shlok.verse}` : `Chapter ${shlok.chapter}.${shlok.verse}`) : (isHi ? 'आज का श्लोक' : "Today's Shlok"),
      shlok ? `/bhakti/bhagavad-gita/${shlok.chapter}#v${shlok.verse}` : '/bhakti/bhagavad-gita',
      !!done.gita,
    ],
    [
      'jaap',
      isHi ? '1 माला (108) जाप' : '1 Mala (108 Beads)',
      malaDone ? (isHi ? 'माला पूर्ण हो गई ✓' : 'Mala Completed ✓') : (isHi ? 'नाम जाप शुरू करें' : 'Begin Naam Jaap'),
      '/bhakti/naam-jaap',
      !!done.jaap || malaDone,
    ],
  ];

  const count = steps.filter((x) => x[4]).length;

  return (
    <section className={panel} aria-labelledby={`bh-ritual-h${idSuffix}`}>
      <div className="flex items-center gap-4">
        <Ring done={count} total={steps.length} />
        <div className="min-w-0">
          <h3 id={`bh-ritual-h${idSuffix}`} className={h3Cls} translate="no">
            {isHi ? 'आज का नित्य कर्म' : "Today's Sacred Routine"}
          </h3>
          <p className="m-0 mt-1 text-[13.5px] leading-snug text-stone-500" translate="no">
            {count === steps.length
              ? (isHi ? 'आज का नित्य कर्म पूर्ण हुआ। 🙏 जय श्री राम' : "Today's sacred routine completed. 🙏 Jai Shri Ram")
              : (isHi ? 'चार छोटे कदम, एक शांत और सात्विक दिन के लिए।' : 'Four mindful steps for spiritual peace and divine connection.')}
          </p>
        </div>
      </div>
      <ol className="m-0 mt-4 list-none space-y-2.5 p-0">
        {steps.map(([id, t, sub, to, ok]) => (
          <li key={id} className={`flex items-center gap-3 rounded-2xl px-3 py-2.5 ring-1 ring-inset transition ${ok ? 'bg-leaf-50 ring-leaf-200' : 'bg-cream/70 ring-cream-line hover:ring-honey-300'}`}>
            <button
              type="button"
              aria-pressed={ok}
              aria-label={`${t}: ${ok ? 'done' : 'not done'}`}
              onClick={() => toggle(id)}
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition duration-300 active:scale-90 ${ok ? 'bg-leaf-600 text-white shadow-[0_6px_14px_-6px_rgba(76,128,8,0.9)]' : 'bg-white text-transparent ring-2 ring-inset ring-honey-300 hover:ring-leaf-400'}`}
            >
              <Icon name="check" className="h-4 w-4" strokeWidth={3} />
            </button>
            <Link to={to} className="group min-w-0 flex-1" translate="no">
              <b className={`block truncate text-[14.5px] font-bold ${ok ? 'text-leaf-700 line-through decoration-leaf-300' : 'text-leaf-900'}`}>{t}</b>
              <span className="block truncate text-[13px] text-stone-500">{sub}</span>
            </Link>
            <Icon name="chevronRight" className="h-4 w-4 shrink-0 text-stone-400" strokeWidth={2} />
          </li>
        ))}
      </ol>

      <div className="mt-4 space-y-2.5 border-t border-dashed border-cream-line pt-4">
        <Link to="/profile" className="group flex items-center gap-3 rounded-2xl bg-honey-50 px-3.5 py-3 ring-1 ring-inset ring-honey-200 transition hover:ring-honey-400">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-honey-700 ring-1 ring-honey-200"><Icon name="planet" className="h-[18px] w-[18px]" strokeWidth={1.8} /></span>
          <span className="min-w-0 flex-1 text-[14px] font-bold text-leaf-900">{isHi ? 'कुंडली अनुसार आज की साधना' : 'Kundli Sadhana Sync'}</span>
          <span className="shrink-0 text-[13px] font-semibold text-honey-700 group-hover:text-leaf-700">{isHi ? 'मंत्र देखें' : 'View Mantra'} →</span>
        </Link>
        <Link to="/profile" className="group flex items-center gap-3 rounded-2xl bg-[linear-gradient(120deg,#183E11,#2F6B1A)] px-3.5 py-3 text-white transition hover:brightness-110">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15 text-honey-200"><Icon name="chat" className="h-[18px] w-[18px]" strokeWidth={1.8} /></span>
          <span className="min-w-0 flex-1 text-[14px] font-bold">{isHi ? 'दैनिक वैदिक साथी (WhatsApp)' : 'Daily Vedic WhatsApp Companion'}</span>
          <span className="shrink-0 rounded-full bg-honey-300 px-2.5 py-1 text-[12.5px] font-bold text-leaf-900">{isHi ? 'चालू करें' : 'Subscribe'}</span>
        </Link>
      </div>
    </section>
  );
}

function PanchangStrip() {
  const lang = useLang();
  const isHi = lang === 'hi';
  const [day, setDay] = useState(null);
  const [next, setNext] = useState([]);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const now = new Date();
    const key = todayKey(now);
    api(`/calendar/month?year=${now.getFullYear()}&month=${now.getMonth() + 1}&location=delhi`)
      .then((d) => setDay(d.days.find((x) => x.date === key) || null))
      .catch(() => setFailed(true));
    api('/calendar/upcoming?days=30&location=delhi')
      .then((d) => setNext(d.items.filter((i) => i.date > key).slice(0, 2)))
      .catch(() => {});
  }, []);

  if (failed) return null;

  return (
    <section className="overflow-hidden rounded-[24px] border border-cream-line bg-white shadow-[0_16px_36px_-30px_rgba(24,62,17,0.55)]" aria-labelledby="bh-pan-h">
      <div className="relative overflow-hidden bg-[radial-gradient(120%_140%_at_10%_0%,#2F6B1A,#123009)] px-5 py-4 text-white sm:px-6">
        <ZodiacChakra className="pointer-events-none absolute -right-12 -top-14 h-40 w-40 text-honey-300/20 motion-safe:animate-[spin_120s_linear_infinite]" />
        <div className="relative flex items-center justify-between gap-3">
          <h3 id="bh-pan-h" className="!m-0 !font-serif !text-[19px] !font-bold !text-white" translate="no">
            {isHi ? 'आज का पंचांग' : "Today's Vedic Panchang"}
          </h3>
          <Link to="/bhakti/festivals" className="shrink-0 rounded-full bg-white/15 px-3 py-1 text-[13px] font-semibold text-honey-200 ring-1 ring-white/20 transition hover:bg-white hover:text-leaf-900" translate="no">
            {isHi ? 'कैलेंडर →' : 'Calendar →'}
          </Link>
        </div>
      </div>
      <div className="p-5 sm:p-6">
        {!day ? (
          <div className="grid gap-2" role="status" aria-label="Loading panchang">
            <Skel h={18} w="70%" />
            <Skel h={14} w="90%" />
          </div>
        ) : (
          <>
            <p className="m-0 font-serif text-[22px] font-bold text-leaf-900" translate="no">
              {isHi
                ? `${({ Shukla: 'शुक्ल', Krishna: 'कृष्ण' }[day.tithi.paksha] || day.tithi.paksha)} ${day.tithi.name_hi || day.tithi.name_en}`
                : `${day.tithi.paksha} ${day.tithi.name_en || day.tithi.name_hi}`}
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2" translate="no">
              <div className="flex items-center gap-2 rounded-xl bg-honey-50 px-3 py-2 ring-1 ring-inset ring-honey-200">
                <Icon name="sun" className="h-4 w-4 shrink-0 text-honey-600" strokeWidth={1.9} />
                <span className="text-[13px] text-stone-600">{isHi ? 'सूर्योदय' : 'Sunrise'} <b className="text-leaf-900">{day.sunrise}</b></span>
              </div>
              <div className="flex items-center gap-2 rounded-xl bg-leaf-50 px-3 py-2 ring-1 ring-inset ring-leaf-100">
                <Icon name="sun" className="h-4 w-4 shrink-0 text-leaf-600" strokeWidth={1.9} />
                <span className="text-[13px] text-stone-600">{isHi ? 'सूर्यास्त' : 'Sunset'} <b className="text-leaf-900">{day.sunset}</b></span>
              </div>
            </div>
            <p className="m-0 mt-2 text-[13px] text-stone-500" translate="no">
              {isHi ? `${day.lunar_month_hi || day.lunar_month} · नई दिल्ली` : `${day.lunar_month} · New Delhi`}
            </p>
            {(day.festivals.length > 0 || day.observances.length > 0) && (
              <p className="m-0 mt-3 flex items-start gap-2 rounded-xl bg-[#FFF4E0] px-3 py-2 text-[14px] font-semibold text-[#8A4B0F]" translate="no">
                <Icon name="diya" className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.9} />
                {[...day.festivals.map((f) => (isHi ? f.name_hi : f.name_en)), ...day.observances.map((o) => (isHi ? o.name_hi : o.name_en))].filter(Boolean).join(' · ')}
              </p>
            )}
            {next.length > 0 && (
              <ul className="m-0 mt-3 list-none divide-y divide-cream-line p-0" translate="no">
                {next.map((i, k) => (
                  <li key={k} className="flex items-center justify-between gap-3 py-2 text-[14px]">
                    <span className="flex min-w-0 items-center gap-2 text-stone-700"><Icon name="calendar" className="h-4 w-4 shrink-0 text-honey-600" strokeWidth={1.9} /><span className="truncate">{isHi ? (i.name_hi || i.name) : (i.name_en || i.name)}</span></span>
                    <b className="shrink-0 text-leaf-900">
                      {new Date(`${i.date}T12:00:00`).toLocaleDateString(isHi ? 'hi-IN' : 'en-IN', { weekday: 'short' })}, {i.date.slice(8)}/{i.date.slice(5, 7)}
                    </b>
                  </li>
                ))}
              </ul>
            )}
            <p className="m-0 mt-3 text-[12.5px] leading-snug text-stone-400" translate="no">
              {isHi
                ? 'स्थान-आधारित प्रामाणिक गणना; विशिष्ट मुहूर्त हेतु स्थानीय पंचांग देखें।'
                : 'Accurate ephemeris calculation; verify specific muhurat with local scholars.'}
            </p>
          </>
        )}
      </div>
    </section>
  );
}

function Unavailable({ what, onRetry, isHi }) {
  return (
    <div role="status">
      <p className="m-0 mb-2 text-[14px] text-stone-500">
        {isHi ? `${what} अभी लोड नहीं हो पाया।` : `${what} could not be loaded.`}
      </p>
      <Button size="sm" variant="outline" onClick={onRetry}>{isHi ? 'पुनः प्रयास करें' : 'Try Again'}</Button>
    </div>
  );
}

function Badges({ stats, isHi }) {
  const earned = BADGES.filter((b) => b.test(stats));
  const next = BADGES.find((b) => !b.test(stats));
  const share = async () => {
    const text = isHi
      ? `आज मैंने ${fmt(stats.today)} नाम जाप किया${stats.streak > 0 ? `, ${stats.streak} दिन की निरंतरता 🔥` : ''}। आप भी जुड़ें 🙏`
      : `Today I completed ${fmt(stats.today)} naam jaap chants${stats.streak > 0 ? `, ${stats.streak} day streak 🔥` : ''}. Connect with divine devotion 🙏`;
    const url = `${window.location.origin}/bhakti`;
    try {
      if (navigator.share) await navigator.share({ title: isHi ? 'मेरी भक्ति' : 'My Bhakti', text, url });
      else await navigator.clipboard.writeText(`${text} ${url}`);
    } catch { /* cancelled */ }
  };

  return (
    <div className="mt-3">
      {earned.length > 0 && (
        <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0" aria-label="Milestones earned">
          {earned.map((b) => (
            <li key={b.id} title={b.label} className="flex items-center gap-1 rounded-full bg-honey-100 px-2.5 py-1 text-[12.5px] font-semibold text-honey-700">
              <span aria-hidden="true">{b.ic}</span>
              {b.label}
            </li>
          ))}
        </ul>
      )}
      {next && (
        <p className="m-0 mt-2 text-[13px] text-stone-500" translate="no">
          {isHi ? `अगला लक्ष्य: ${next.label}` : `Next milestone: ${next.label}`}
        </p>
      )}
      {stats.today > 0 && (
        <Button size="sm" variant="outline" icon="arrow" onClick={share} className="mt-3">
          {isHi ? 'साझा करें (Share)' : 'Share'}
        </Button>
      )}
    </div>
  );
}

// Sacred High-Craftsmanship Devotional Icons (Gold Embossed & Vedic Aesthetic)
function TempleIcon() {
  return (
    <svg viewBox="0 0 64 64" width="38" height="38" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="templeGold" x1="12" y1="6" x2="52" y2="58" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFF1B8" />
          <stop offset="0.3" stopColor="#F5D061" />
          <stop offset="0.7" stopColor="#D4AF37" />
          <stop offset="1" stopColor="#996515" />
        </linearGradient>
        <radialGradient id="auraGlow" cx="50%" cy="30%" r="50%">
          <stop stopColor="#FFECB3" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#D4AF37" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* Sanctum Glow Aura */}
      <circle cx="32" cy="28" r="24" fill="url(#auraGlow)" />
      {/* Kalash & Dhwaja (Sacred Flag) */}
      <path d="M32 4V12M32 6L40 9.5L32 13" stroke="url(#templeGold)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M32 6L40 9.5L32 13Z" fill="#E65100" />
      <circle cx="32" cy="13.5" r="2.5" fill="url(#templeGold)" />
      {/* Upper Shikhara Dome */}
      <path d="M32 15L24 24H40L32 15Z" fill="url(#templeGold)" />
      <path d="M22 24C22 24 20 28 17 29H47C44 28 42 24 42 24H22Z" fill="url(#templeGold)" stroke="#FFF1B8" strokeWidth="0.8" />
      {/* Temple Mandapa Roof Band */}
      <rect x="14" y="29" width="36" height="5" rx="1.5" fill="#8C2B32" stroke="url(#templeGold)" strokeWidth="1.2" />
      {/* Pillars & Sanctum Garbhagriha */}
      <rect x="18" y="34" width="4.5" height="18" rx="1" fill="url(#templeGold)" />
      <rect x="41.5" y="34" width="4.5" height="18" rx="1" fill="url(#templeGold)" />
      <rect x="29.5" y="34" width="5" height="18" rx="1" fill="url(#templeGold)" />
      {/* Archway Portal with Shivling/Jyoti Glow */}
      <path d="M25 52V42C25 38.5 28.1 36 32 36C35.9 36 39 38.5 39 42V52H25Z" fill="#3E0B18" stroke="url(#templeGold)" strokeWidth="1.2" />
      <ellipse cx="32" cy="46" rx="3.5" ry="5.5" fill="#FFE082" />
      <ellipse cx="32" cy="46" rx="2" ry="3.5" fill="#FFF8E1" />
      {/* Plinth Base Steps */}
      <path d="M10 52H54V56H10V52Z" fill="url(#templeGold)" />
      <path d="M7 56H57V60H7V56Z" fill="#8C2B32" stroke="url(#templeGold)" strokeWidth="1" />
    </svg>
  );
}

function PushpaIcon() {
  return (
    <svg viewBox="0 0 64 64" width="38" height="38" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="lotusPink" x1="16" y1="12" x2="48" y2="52" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFF0F5" />
          <stop offset="0.3" stopColor="#FF77A9" />
          <stop offset="0.75" stopColor="#D81B60" />
          <stop offset="1" stopColor="#880E4F" />
        </linearGradient>
        <linearGradient id="lotusGold" x1="20" y1="20" x2="44" y2="44" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFF9C4" />
          <stop offset="0.5" stopColor="#FDD835" />
          <stop offset="1" stopColor="#F57F17" />
        </linearGradient>
      </defs>
      {/* Outer Lotus Petals */}
      <path d="M32 10C32 10 23 23 23 35C23 42 27 46 32 46C37 46 41 42 41 35C41 23 32 10 32 10Z" fill="url(#lotusPink)" stroke="#FFF" strokeWidth="0.8" />
      {/* Left Outer Wing Petals */}
      <path d="M23 22C23 22 10 28 10 38C10 43 14 47 19 47C25 47 28 38 28 38" fill="url(#lotusPink)" opacity="0.9" stroke="#FFF" strokeWidth="0.7" />
      {/* Right Outer Wing Petals */}
      <path d="M41 22C41 22 54 28 54 38C54 43 50 47 45 47C39 47 36 38 36 38" fill="url(#lotusPink)" opacity="0.9" stroke="#FFF" strokeWidth="0.7" />
      {/* Bottom Supporting Base Petals */}
      <path d="M14 43C14 43 18 53 32 53C46 53 50 43 50 43C42 48 22 48 14 43Z" fill="url(#lotusPink)" stroke="#FFF" strokeWidth="0.7" />
      {/* Sacred Golden Pollen Core & Bindu */}
      <ellipse cx="32" cy="35" rx="6" ry="6.5" fill="url(#lotusGold)" stroke="#FFF" strokeWidth="0.8" />
      <circle cx="32" cy="35" r="2.2" fill="#FFF" />
      {/* Dewdrops / Divine Sparkles */}
      <circle cx="21" cy="27" r="1.5" fill="#FFF" opacity="0.9" />
      <circle cx="43" cy="27" r="1.5" fill="#FFF" opacity="0.9" />
    </svg>
  );
}

function MalaIcon() {
  return (
    <svg viewBox="0 0 64 64" width="38" height="38" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="rudraBead" cx="35%" cy="30%" r="65%">
          <stop stopColor="#D97706" />
          <stop offset="0.4" stopColor="#92400E" />
          <stop offset="0.8" stopColor="#5A2308" />
          <stop offset="1" stopColor="#2E0E03" />
        </radialGradient>
        <linearGradient id="goldMeru" x1="26" y1="36" x2="38" y2="48" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFF4CC" />
          <stop offset="0.5" stopColor="#F59E0B" />
          <stop offset="1" stopColor="#B45309" />
        </linearGradient>
      </defs>
      {/* Sacred String Loop */}
      <ellipse cx="32" cy="24" rx="20" ry="17" stroke="#DC2626" strokeWidth="2.5" />
      {/* Sacred Rudraksha Beads in Circular Mala */}
      <circle cx="32" cy="7" r="4.2" fill="url(#rudraBead)" stroke="#FBBF24" strokeWidth="0.8" />
      <circle cx="43" cy="11" r="4.2" fill="url(#rudraBead)" stroke="#FBBF24" strokeWidth="0.8" />
      <circle cx="50" cy="20" r="4.2" fill="url(#rudraBead)" stroke="#FBBF24" strokeWidth="0.8" />
      <circle cx="49" cy="31" r="4.2" fill="url(#rudraBead)" stroke="#FBBF24" strokeWidth="0.8" />
      <circle cx="42" cy="38" r="4.2" fill="url(#rudraBead)" stroke="#FBBF24" strokeWidth="0.8" />
      <circle cx="21" cy="11" r="4.2" fill="url(#rudraBead)" stroke="#FBBF24" strokeWidth="0.8" />
      <circle cx="14" cy="20" r="4.2" fill="url(#rudraBead)" stroke="#FBBF24" strokeWidth="0.8" />
      <circle cx="15" cy="31" r="4.2" fill="url(#rudraBead)" stroke="#FBBF24" strokeWidth="0.8" />
      <circle cx="22" cy="38" r="4.2" fill="url(#rudraBead)" stroke="#FBBF24" strokeWidth="0.8" />
      {/* Master Meru Bead (Golden Guru Bead) */}
      <circle cx="32" cy="42" r="6" fill="url(#goldMeru)" stroke="#FFF" strokeWidth="1" />
      <ellipse cx="32" cy="42" rx="3.5" ry="3.5" fill="#B45309" opacity="0.3" />
      {/* Sacred Saffron/Red Silk Tassel */}
      <path d="M32 48L26 60H38L32 48Z" fill="#C23934" stroke="#F59E0B" strokeWidth="1" />
      <line x1="30" y1="52" x2="28" y2="60" stroke="#FFF" strokeWidth="0.8" strokeOpacity="0.7" />
      <line x1="32" y1="50" x2="32" y2="60" stroke="#FFF" strokeWidth="0.8" strokeOpacity="0.7" />
      <line x1="34" y1="52" x2="36" y2="60" stroke="#FFF" strokeWidth="0.8" strokeOpacity="0.7" />
    </svg>
  );
}

function GauMataIcon() {
  return (
    <svg viewBox="0 0 64 64" width="38" height="38" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="kamadhenuAura" cx="50%" cy="40%" r="55%">
          <stop stopColor="#FFFDE7" />
          <stop offset="0.7" stopColor="#FFF8E1" />
          <stop offset="1" stopColor="#FFE082" />
        </radialGradient>
        <linearGradient id="hornGold" x1="16" y1="8" x2="48" y2="28" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFF176" />
          <stop offset="0.6" stopColor="#FBC02D" />
          <stop offset="1" stopColor="#E65100" />
        </linearGradient>
      </defs>
      {/* Divine Solar Nimbus Halo */}
      <circle cx="32" cy="32" r="28" fill="url(#kamadhenuAura)" stroke="#D4AF37" strokeWidth="1.5" />
      {/* Golden Sacred Horns */}
      <path d="M19 22C17 14 21 8 26 12C25 16 23 20 21 23" fill="url(#hornGold)" stroke="#8C2B32" strokeWidth="1.2" />
      <path d="M45 22C47 14 43 8 38 12C39 16 41 20 43 23" fill="url(#hornGold)" stroke="#8C2B32" strokeWidth="1.2" />
      {/* Ears with Kundal / Earrings */}
      <ellipse cx="14" cy="28" rx="6.5" ry="3.2" transform="rotate(-25 14 28)" fill="#FFF" stroke="#D4AF37" strokeWidth="1.2" />
      <ellipse cx="50" cy="28" rx="6.5" ry="3.2" transform="rotate(25 50 28)" fill="#FFF" stroke="#D4AF37" strokeWidth="1.2" />
      {/* Face of Sacred Kamadhenu */}
      <path d="M23 21C23 21 27 18 32 18C37 18 41 21 41 21C45 24 46 31 46 37C46 44 41 49 32 49C23 49 18 44 18 37C18 31 19 24 23 21Z" fill="#FFFDF9" stroke="#8C2B32" strokeWidth="1.5" />
      {/* Snout & Muzzle */}
      <ellipse cx="32" cy="42" rx="9" ry="5.5" fill="#FFE4E6" stroke="#8C2B32" strokeWidth="1.2" />
      <circle cx="28" cy="42" r="1.6" fill="#8C2B32" />
      <circle cx="36" cy="42" r="1.6" fill="#8C2B32" />
      {/* Gentle Divine Eyes */}
      <ellipse cx="25" cy="30" rx="2.5" ry="3" fill="#3E0B18" />
      <circle cx="24.2" cy="29" r="1" fill="#FFF" />
      <ellipse cx="39" cy="30" rx="2.5" ry="3" fill="#3E0B18" />
      <circle cx="38.2" cy="29" r="1" fill="#FFF" />
      {/* Chandan Tilak on Forehead */}
      <path d="M32 23L30 28H34L32 23Z" fill="#C23934" />
      <circle cx="32" cy="29.5" r="1.2" fill="#F59E0B" />
      {/* Ghanti / Bell Garland on Neck */}
      <path d="M22 51C26 55 38 55 42 51" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="32" cy="55" r="2.8" fill="#F59E0B" stroke="#8C2B32" strokeWidth="0.8" />
    </svg>
  );
}

function SevaStrip({ wd, isHi }) {
  const items = [
    [
      <TempleIcon key="mandir" />,
      isHi ? 'मंदिर सेवा' : 'Mandir Seva',
      isHi ? 'अपने नाम व गोत्र से संकल्प पूजा' : 'Online Puja & Sankalp in your name',
      '/mandir-seva/puja',
    ],
    [
      <PushpaIcon key="chadhava" />,
      isHi ? 'दैनिक चढ़ावा' : 'Daily Chadhava',
      isHi ? 'गर्भगृह में पावन सामग्री अर्पण' : 'Offer sacred items at holy sanctums',
      '/mandir-seva/chadhava',
    ],
    [
      <MalaIcon key="offerings" />,
      isHi ? `${wd.name_hi || wd.name} हेतु सामग्री` : `Offerings for ${wd.name}`,
      isHi ? 'माला, रुद्राक्ष एवं पूजन सामग्री' : 'Mala, rudraksha & puja essentials',
      `/astro-mall?category=${wd.mall}`,
    ],
    [
      <GauMataIcon key="gau" />,
      isHi ? 'गौ सेवा' : 'Gau Sewa',
      isHi ? 'गौ माता संरक्षण हेतु पावन दान' : 'Support and protect sacred cows',
      '/gau-sewa',
    ],
  ];

  return (
    <section>
      <SectionTitle eyebrow={isHi ? 'सेवा' : 'Seva'} title={isHi ? 'सेवा और संकल्प' : 'Devotional Seva & Sankalp'} />
      <div className="grid gap-3 sm:grid-cols-2">
        {items.map(([ic, t, d, to]) => (
          <Link
            key={t}
            to={to}
            className="group flex items-center gap-4 rounded-[20px] border border-cream-line bg-white p-4 transition duration-300 hover:-translate-y-1 hover:border-honey-300 hover:shadow-[0_20px_40px_-24px_rgba(24,62,17,0.45),0_10px_26px_-14px_rgba(214,170,70,0.4)]"
            data-track={`home_seva_${to.split('?')[0].replace(/\W+/g, '_').replace(/^_|_$/g, '')}`}
          >
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[linear-gradient(160deg,#FFF9E6,#FBEFC9)] ring-1 ring-honey-200 transition-transform duration-500 group-hover:rotate-[-6deg] group-hover:scale-105" aria-hidden="true">{ic}</span>
            <span className="min-w-0 flex-1" translate="no">
              <span className="block text-[16px] font-bold text-leaf-900">{t}</span>
              <span className="mt-0.5 block text-[13.5px] leading-snug text-stone-500">{d}</span>
            </span>
            <Icon name="arrow" className="h-5 w-5 shrink-0 text-leaf-600 transition-transform group-hover:translate-x-1" strokeWidth={2} />
          </Link>
        ))}
      </div>
    </section>
  );
}

export default function BhaktiHome() {
  const lang = useLang();
  const isHi = lang === 'hi';
  const signedIn = useSignedIn();
  const [mantras, setMantras] = useState([]);
  const [mantrasReady, setMantrasReady] = useState(false);
  const [mantrasFailed, setMantrasFailed] = useState(false);
  const [stats, setStats] = useState(null);
  const [statsFailed, setStatsFailed] = useState(false);
  const [shlok, setShlok] = useState(null);
  const [shlokFailed, setShlokFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const retry = () => setAttempt((a) => a + 1);
  const wd = WEEKDAY[new Date().getDay()];

  useEffect(() => {
    let live = true;
    setMantrasReady(false); setMantrasFailed(false); setShlok(null); setShlokFailed(false);
    api('/mantras').then((m) => { if (live) setMantras(m); }).catch(() => { if (live) setMantrasFailed(true); }).finally(() => { if (live) setMantrasReady(true); });
    api('/gita/daily').then((d) => { if (live) setShlok(d.verse); }).catch(() => { if (live) setShlokFailed(true); });
    return () => { live = false; };
  }, [attempt]);

  useEffect(() => {
    let live = true;
    setStatsFailed(false);
    if (signedIn) api('/jaap/analytics').then((s) => { if (live) setStats(s); }).catch(() => { if (live) { setStats(null); setStatsFailed(true); } });
    else setStats(null);
    return () => { live = false; };
  }, [signedIn, attempt]);

  const catalogue = mantras.filter((m) => !m.is_custom);
  const forDay = catalogue.filter((m) => m.deity && m.deity.slug === wd.slug);
  const pool = forDay.length ? forDay : catalogue;
  const today = pool.length ? pool[dayOfYear() % pool.length] : null;
  const inMala = stats ? stats.today % 108 : 0;
  const malaDone = stats ? stats.today >= 108 : false;
  const featured = SECTIONS.slice(0, FEATURED);
  const more = SECTIONS.slice(FEATURED);

  const benefits = [
    ['lotus', isHi ? 'डिजिटल नाम जाप' : 'Digital Naam Jaap', isHi ? '108 मनकों का गणक व स्ट्रीक' : '108 Mala Counter & Streak'],
    ['diya', isHi ? 'प्रामाणिक आरती व गीता' : 'Aarti & Bhagavad Gita', isHi ? 'शास्त्रसम्मत 700 पावन श्लोक' : 'Authentic 700 Verses'],
    ['waves', isHi ? '24x7 भक्ति रेडियो' : '24x7 Bhajan Radio', isHi ? 'अखंड भजन, कीर्तन व ध्यान' : 'Continuous Sacred Audio'],
  ];

  return (
    <div className="ui-v2">
      {/* ---------- hero + benefits strip, in the style of the home page ---------- */}
      <div translate="no">
        <PageHero
          id="bhakti-title"
          image="/assets/img/mandir-banner.webp"
          onImageError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = '/assets/img/seva-gallery/ram-verified-1.webp'; }}
          kicker={isHi ? (wd.line_hi || 'श्री राधे कृष्ण') : (wd.line_en || 'Shree Radhe Krishna')}
          lead={isHi ? 'भक्ति में ही' : 'Find strength in'}
          highlight={isHi ? 'शक्ति है' : 'daily devotion'}
          sub={isHi
            ? 'अपने दिन की शुरुआत प्रभु के पावन नाम, आरती, गीता श्लोक और सात्विक विचारों के साथ करें। डिजिटल नाम जाप, 24x7 भक्ति रेडियो एवं तीर्थ दर्शन से नित्य जुड़े रहें।'
            : 'Begin your auspicious day with sacred names, sanctified aartis, Gita shlokas, and devotional meditation. Connect daily with digital Naam Jaap, 24x7 Bhajan Radio, and holy shrines.'}
        >
          <div className="mt-7 flex flex-col items-stretch gap-3 sm:flex-row sm:flex-wrap sm:justify-center lg:justify-start">
            <Button to="/bhakti/naam-jaap" size="lg" icon="play" arrow className="w-full sm:w-auto">{isHi ? 'नाम जाप शुरू करें' : 'Begin Naam Jaap'}</Button>
            <Button to={`/bhakti/aarti-chalisa?deity=${wd.slug}`} variant="gold" size="lg" icon="diya" className="w-full sm:w-auto [&_svg:first-of-type]:text-honey-500">
              {isHi ? `${wd.name_hi || wd.name} की आरती` : `${wd.name} Aarti`}
            </Button>
          </div>
          <ul className="m-0 mt-6 flex list-none flex-wrap justify-center gap-2 p-0 lg:justify-start">
            {[
              [isHi ? 'आज का पंचांग' : 'Daily Panchang', '/bhakti/festivals'],
              [isHi ? 'गीता श्लोक' : 'Gita Shlok', '/bhakti/bhagavad-gita'],
              [isHi ? 'भजन रेडियो' : 'Bhajan Radio', '/bhakti/bhajan-radio'],
            ].map(([label, to]) => (
              <li key={to}>
                <Link to={to} className="flex items-center gap-2 rounded-full border border-leaf-100 bg-white/90 py-1.5 pl-1.5 pr-3.5 text-[14px] font-medium text-stone-700 shadow-[0_4px_12px_-8px_rgba(24,62,17,0.35)] transition hover:border-leaf-300 hover:text-leaf-800">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-leaf-600 text-white"><Icon name="check" className="h-3 w-3" strokeWidth={3} /></span>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </PageHero>
        <TrustStrip items={benefits} />
      </div>

      <div className="mx-auto w-full max-w-[1320px] space-y-10 px-4 pt-10 sm:space-y-12 sm:px-6 sm:pt-12 lg:px-8">
      {/* ---------- deities ---------- */}
      <section aria-label="Deities">
        <SectionTitle eyebrow={isHi ? 'देव दर्शन' : 'Choose your deity'} title={isHi ? 'आरती व चालीसा' : 'Aarti & Chalisa by deity'} />
        <div className="-mx-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-4 sm:overflow-visible sm:px-0 md:grid-cols-6 [&::-webkit-scrollbar]:hidden">
          {DEITIES.map(([slug, name, nameHi, glyph, bg, image]) => {
            const isToday = slug === wd.slug;
            return (
              <Link
                key={slug}
                to={`/bhakti/aarti-chalisa?deity=${slug}`}
                className={`group relative w-[42vw] max-w-[180px] shrink-0 snap-start overflow-hidden rounded-[22px] bg-white p-2 transition duration-300 hover:-translate-y-1.5 hover:shadow-[0_24px_40px_-24px_rgba(24,62,17,0.55),0_10px_26px_-14px_rgba(214,170,70,0.45)] sm:w-auto sm:max-w-none ${isToday ? 'ring-2 ring-honey-400 shadow-[0_18px_36px_-22px_rgba(185,139,39,0.8)]' : 'ring-1 ring-cream-line'}`}
              >
                <div className="relative aspect-[4/5] overflow-hidden rounded-[16px] rounded-t-[80px]" style={{ background: bg }}>
                  <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center font-serif text-[40px] text-white/40">{glyph}</span>
                  <Art src={image} alt={`${name} devotional artwork`} eager className="relative h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
                  <span className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/45 to-transparent" />
                  {isToday && <em className="absolute left-1/2 top-2.5 -translate-x-1/2 rounded-full bg-honey-300 px-2.5 py-0.5 text-[12px] font-bold not-italic text-leaf-900 shadow" translate="no">{isHi ? 'आज' : 'Today'}</em>}
                </div>
                <b className="mt-2 block truncate pb-1 text-center text-[15px] font-bold text-leaf-900" translate="no">{isHi ? nameHi : name}</b>
              </Link>
            );
          })}
        </div>
      </section>

      <div className="lg:hidden">
        <DailyRitual shlok={shlok} today={today} malaDone={malaDone} wd={wd} idSuffix="-m" />
      </div>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start lg:gap-8">
        <div className="min-w-0 space-y-10 sm:space-y-12">
          {/* featured sections */}
          <section>
            <SectionTitle eyebrow={isHi ? 'भक्ति' : 'Explore'} title={isHi ? 'भक्ति के प्रमुख विभाग' : 'Featured Sacred Sections'} />
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              {featured.map((sec) => (
                <Link key={sec.id} to={sec.to} className="group relative isolate block aspect-[4/5] overflow-hidden rounded-[20px] sm:aspect-[16/10] sm:rounded-[24px] shadow-[0_20px_40px_-28px_rgba(24,62,17,0.7)] ring-1 ring-cream-line">
                  <Art src={sec.image} alt="" glyph="ॐ" className="absolute inset-0 -z-10 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
                  <span className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(18,48,9,0)_30%,rgba(18,48,9,0.9)_100%)]" />
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-3.5 sm:p-5" translate="no">
                    <div className="min-w-0">
                      <h3 className="!m-0 !font-serif !text-[18px] !font-bold !leading-tight !text-white sm:!text-[22px]">{isHi ? sec.title_hi : sec.title}</h3>
                      <p className="m-0 mt-1 line-clamp-2 text-[12.5px] leading-snug text-white/80 sm:text-[14px]">{isHi ? sec.desc_hi : sec.desc}</p>
                    </div>
                    <span className="hidden h-10 w-10 shrink-0 sm:flex items-center justify-center rounded-full bg-white/15 text-white ring-1 ring-white/30 backdrop-blur transition duration-300 group-hover:bg-honey-300 group-hover:text-leaf-900">
                      <Icon name="arrow" className="h-[18px] w-[18px] transition-transform group-hover:translate-x-0.5" strokeWidth={2.2} />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>

          {/* more sections */}
          <section>
            <SectionTitle eyebrow={isHi ? 'और भी' : 'More'} title={isHi ? 'अन्य पावन विभाग' : 'More Sacred Sections'} />
            <div className="grid grid-cols-2 gap-3 xl:grid-cols-3">
              {more.map((sec) => (
                <Link key={sec.id} to={sec.to} className="group flex flex-col items-start gap-2.5 rounded-[20px] border border-cream-line bg-white p-3 sm:flex-row sm:items-center sm:gap-3.5 transition duration-300 hover:-translate-y-1 hover:border-honey-300 hover:shadow-[0_20px_40px_-24px_rgba(24,62,17,0.45),0_10px_26px_-14px_rgba(214,170,70,0.4)]">
                  <span className="block h-14 w-14 shrink-0 overflow-hidden rounded-2xl bg-leaf-900 ring-1 ring-honey-200 sm:h-16 sm:w-16">
                    <Art src={sec.image} alt="" glyph="ॐ" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
                  </span>
                  <span className="min-w-0 flex-1" translate="no">
                    <span className="block text-[14.5px] font-bold leading-snug text-leaf-900 sm:text-[15.5px]">
                      {isHi ? sec.title_hi : sec.title}
                      {!sec.built && <span className="ml-1.5 rounded-full bg-honey-100 px-2 py-0.5 text-[11px] font-bold text-honey-700">{isHi ? 'शीघ्र' : 'Soon'}</span>}
                    </span>
                    <span className="mt-0.5 line-clamp-2 block text-[13px] leading-snug text-stone-500">{isHi ? sec.desc_hi : sec.desc}</span>
                  </span>
                </Link>
              ))}
            </div>
          </section>

          {/* today's darshan */}
          <section>
            <SectionTitle eyebrow={isHi ? 'दैनिक' : 'Daily'} title={isHi ? 'आज का भक्ति दर्शन' : "Today's Divine Darshan"} />
            <div className="grid gap-4 md:grid-cols-2">
              <div className={`${panel} relative overflow-hidden`}>
                <ZodiacChakra className="pointer-events-none absolute -right-14 -top-14 h-48 w-48 text-honey-200/70" />
                <div className="relative">
                  <p className="m-0 flex items-center gap-2 text-[13px] font-bold uppercase tracking-[0.1em] text-honey-700 [&:lang(hi)]:tracking-normal" translate="no"><Icon name="lotus" className="h-4 w-4" strokeWidth={1.9} />{isHi ? 'आज का पावन मंत्र' : "Today's Sacred Mantra"}</p>
                  {today ? (
                    <>
                      <p className="m-0 mt-3 font-serif text-[24px] font-bold leading-snug text-leaf-900" translate="no">“{isHi ? today.text_hi : (today.text_roman || today.text_hi)}”</p>
                      <p className="m-0 mt-1.5 text-[14px] text-stone-500" translate="no">
                        {isHi ? (today.meaning_hi || (today.deity ? today.deity.name_hi : 'पावन मंत्र')) : (today.text_roman || today.text_hi)}
                      </p>
                      <Button to="/bhakti/naam-jaap" icon="lotus" className="mt-5">{isHi ? '108 बार जाप करें' : 'Chant 108 Times'}</Button>
                    </>
                  ) : mantrasReady ? (
                    mantrasFailed ? <div className="mt-3"><Unavailable what={isHi ? 'मंत्र' : 'Mantra'} onRetry={retry} isHi={isHi} /></div> : <p className="m-0 mt-3 text-[14px] text-stone-500">{isHi ? 'मंत्र लोड हो रहा है...' : 'Mantra loading...'}</p>
                  ) : (
                    <div role="status" aria-label="Loading mantra" className="mt-3 grid gap-2">
                      <Skel h={22} /><Skel h={22} w="70%" /><Skel h={12} w="45%" />
                    </div>
                  )}
                </div>
              </div>
              <div className="relative overflow-hidden rounded-[24px] bg-[radial-gradient(120%_140%_at_10%_0%,#2F6B1A,#123009)] p-5 text-white shadow-[0_20px_40px_-28px_rgba(24,62,17,0.8)] sm:p-6">
                <ZodiacChakra className="pointer-events-none absolute -bottom-16 -right-16 h-52 w-52 text-honey-300/15" />
                <div className="relative">
                  <p className="m-0 flex items-center gap-2 text-[13px] font-bold uppercase tracking-[0.1em] text-honey-200 [&:lang(hi)]:tracking-normal" translate="no"><Icon name="kundli" className="h-4 w-4" strokeWidth={1.9} />{isHi ? 'आज का गीता श्लोक' : "Today's Gita Shlok"}</p>
                  {shlok ? (
                    <>
                      <p className="m-0 mt-3 whitespace-pre-line font-serif text-[19px] leading-relaxed text-white sm:text-[20px]" lang="sa" translate="no">{shlok.text_sa}</p>
                      <p className="m-0 mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-[14px] text-white/70" translate="no">
                        {isHi ? `श्रीमद्भगवद्गीता अध्याय ${shlok.chapter}.${shlok.verse}` : `Bhagavad Gita ${shlok.chapter}.${shlok.verse}`}
                        <Link to={`/bhakti/bhagavad-gita/${shlok.chapter}#v${shlok.verse}`} className="inline-flex items-center gap-1 rounded-full bg-honey-300 px-3.5 py-1.5 text-[13.5px] font-bold text-leaf-900 transition hover:bg-white">
                          {isHi ? 'भावार्थ सहित पढ़ें' : 'Read with meaning'} <Icon name="arrow" className="h-3.5 w-3.5" strokeWidth={2.2} />
                        </Link>
                      </p>
                    </>
                  ) : shlokFailed ? (
                    <div className="mt-3 [&_p]:!text-white/75"><Unavailable what={isHi ? 'श्लोक' : 'Shlok'} onRetry={retry} isHi={isHi} /></div>
                  ) : (
                    <div role="status" aria-label="Loading shlok" className="mt-3 grid gap-2">
                      <Skel h={22} /><Skel h={22} w="80%" /><Skel h={12} w="50%" />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* popular mantras */}
          {(!mantrasReady || catalogue.length > 0) && (
            <section>
              <SectionTitle
                eyebrow={isHi ? 'मंत्र' : 'Mantras'}
                title={isHi ? 'लोकप्रिय मंत्र' : 'Popular Mantras'}
                action={<MoreLink to="/bhakti/naam-jaap">{isHi ? 'सभी मंत्र देखें' : 'All Mantras'}</MoreLink>}
              />
              <div className="-mx-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0 [&::-webkit-scrollbar]:hidden [&>*]:w-[78vw] [&>*]:max-w-[320px] [&>*]:shrink-0 [&>*]:snap-start md:[&>*]:w-auto md:[&>*]:max-w-none">
                {!mantrasReady && [0, 1, 2].map((i) => (
                  <div key={i} className="flex gap-3 rounded-[20px] border border-cream-line bg-white p-4" aria-hidden="true">
                    <Skel w={48} h={48} r={14} />
                    <div className="grid flex-1 gap-1.5"><Skel h={14} /><Skel h={10} w="60%" /></div>
                  </div>
                ))}
                {catalogue.slice(0, 3).map((m) => (
                  <Link key={m.id} to="/bhakti/naam-jaap" className="group flex flex-col rounded-[20px] border border-cream-line bg-white p-4 transition duration-300 hover:-translate-y-1 hover:border-honey-300 hover:shadow-[0_20px_40px_-24px_rgba(24,62,17,0.45),0_10px_26px_-14px_rgba(214,170,70,0.4)]">
                    <span className="flex items-center gap-3">
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[linear-gradient(160deg,#2F6B1A,#123009)] text-honey-200 transition-transform duration-500 group-hover:rotate-[-8deg]" aria-hidden="true"><Icon name="lotus" className="h-6 w-6" strokeWidth={1.6} /></span>
                      <span className="min-w-0 text-[16px] font-bold leading-snug text-leaf-900" translate="no">{isHi ? m.text_hi : (m.text_roman || m.text_hi)}</span>
                    </span>
                    <span className="mt-3 line-clamp-3 text-[13.5px] leading-relaxed text-stone-500" translate="no">
                      {isHi ? (m.meaning_hi || (m.deity ? m.deity.name_hi : 'पावन मंत्र')) : (m.meaning_en || (m.deity ? m.deity.name_en : 'Sacred Mantra'))}
                    </span>
                    <span className="mt-auto inline-flex items-center gap-1 pt-3 text-[13.5px] font-semibold text-leaf-700">{isHi ? 'जाप करें' : 'Start jaap'} <Icon name="arrow" className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" strokeWidth={2.2} /></span>
                  </Link>
                ))}
              </div>
            </section>
          )}

          <SevaStrip wd={wd} isHi={isHi} />
        </div>

        {/* ---------- sidebar ---------- */}
        <aside className="space-y-5 md:grid md:grid-cols-2 md:items-start md:gap-5 md:space-y-0 lg:sticky lg:top-24 lg:block lg:space-y-5">
          <div className="hidden lg:block">
            <DailyRitual shlok={shlok} today={today} malaDone={malaDone} wd={wd} />
          </div>
          <PanchangStrip />
          <div className={`${panel} relative overflow-hidden bg-[linear-gradient(160deg,#FFFDF3,#FBEFC9)]`}>
            <span aria-hidden="true" className="pointer-events-none absolute -right-3 -top-3 text-honey-300/40"><Icon name="diya" className="h-24 w-24" strokeWidth={1} /></span>
            <h3 className={`${h3Cls} relative`} translate="no">{isHi ? 'आज का संकल्प' : "Today's Sacred Sankalp"}</h3>
            <p className="relative m-0 mt-3 font-serif text-[18px] italic leading-relaxed text-leaf-800" translate="no">
              {isHi
                ? '“आज मैं कम से कम 1 माला (108) प्रभु के पावन नाम का जप करूँगा।”'
                : '“Today I resolve to complete at least 1 mala (108 chants) in divine contemplation.”'}
            </p>
            <Button to="/bhakti/naam-jaap" arrow className="relative mt-4">{isHi ? 'संकल्प लें' : 'Take Sankalp'}</Button>
          </div>
          <div className={panel}>
            <h3 className={h3Cls} translate="no">{isHi ? 'मेरी भक्ति यात्रा' : 'My Bhakti Journey'}</h3>
            {!signedIn ? (
              <>
                <p className="m-0 mt-2 text-[14px] leading-relaxed text-stone-500" translate="no">
                  {isHi
                    ? 'अपने नाम जाप, माला व निरंतरता देखने हेतु साइन-इन करें। यह पूरी तरह गोपनीय है।'
                    : 'Sign in to track your jaap, malas and streak. Only you can see it.'}
                </p>
                <Button variant="outline" icon="user" onClick={openLogin} className="mt-4">{isHi ? 'साइन-इन करें' : 'Sign in'}</Button>
              </>
            ) : stats ? (
              <>
                <div className="mt-4 grid grid-cols-3 gap-2" translate="no">
                  {[[stats.today, isHi ? 'आज का जाप' : "Today's chants"], [stats.lifetime, isHi ? 'कुल जाप' : 'Total chants'], [stats.malas, isHi ? 'पूर्ण माला' : 'Completed malas']].map(([n, l]) => (
                    <div key={l} className="rounded-2xl bg-cream px-2 py-3 text-center ring-1 ring-inset ring-cream-line">
                      <b className="block font-serif text-[22px] text-leaf-900">{fmt(n)}</b>
                      <span className="block text-[12px] leading-tight text-stone-500">{l}</span>
                    </div>
                  ))}
                </div>
                <p className="m-0 mt-4 text-[13.5px] text-stone-600" translate="no">
                  {isHi ? `आज की माला प्रगति · ${malaDone ? '108' : inMala} / 108` : `Current mala progress · ${malaDone ? '108' : inMala} / 108`}
                </p>
                <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-cream-line"><i className="block h-full rounded-full bg-[linear-gradient(90deg,#68A32C,#D6A93C)] transition-[width] duration-700" style={{ width: `${malaDone ? 100 : (inMala / 108) * 100}%` }} /></div>
                <p className="m-0 mt-2 text-[13.5px] font-semibold text-leaf-800" translate="no">
                  {stats.streak > 0
                    ? (isHi ? `🔥 ${stats.streak} दिन की निरंतरता` : `🔥 ${stats.streak} day streak`)
                    : (isHi ? 'आज से अपनी भक्ति यात्रा शुरू करें' : 'Start a streak today')}
                </p>
                <Badges stats={stats} isHi={isHi} />
                <Link to="/bhakti/my-bhakti" className="mt-3 inline-flex items-center gap-1 text-[14px] font-semibold text-leaf-700 hover:text-leaf-900" translate="no">
                  {isHi ? 'पूरा विवरण देखें' : 'View full details'} <Icon name="arrow" className="h-3.5 w-3.5" strokeWidth={2.2} />
                </Link>
              </>
            ) : statsFailed ? (
              <div className="mt-3"><Unavailable what={isHi ? 'आपकी प्रगति' : 'Your progress'} onRetry={retry} isHi={isHi} /></div>
            ) : (
              <div role="status" aria-label="Loading your progress" className="mt-3 grid gap-2">
                <Skel h={52} /><Skel h={10} /><Skel h={12} w="40%" />
              </div>
            )}
          </div>
        </aside>
      </div>
      </div>
    </div>
  );
}
