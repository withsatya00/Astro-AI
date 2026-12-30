import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import SimpleDialog from '../../components/SimpleDialog/SimpleDialog.jsx';
import Icon from '../../components/ui/Icon.jsx';
import Button from '../../components/ui/Button.jsx';
import ZodiacChakra from '../../components/ui/ZodiacChakra.jsx';
import SectionHeading from '../../components/ui/SectionHeading.jsx';
import PageHero, { TrustStrip } from '../../components/ui/PageHero.jsx';
import { useInView } from './MandirUI.jsx';
import { API, ApiError, call, post, money, dateTime, dateOnly, timeLeft, useNow, useLang, useRequest, statusText } from './mandirApi.js';

// Mandir Seva: Online Vedic Pujas, Daily Temple Chadhava, Temples Directory and My Bookings.
// Laid out like the home page: light hero with a faded photo, a floating trust strip, then the content.

const container = 'mx-auto w-full max-w-[1320px] px-4 sm:px-6 lg:px-8';
const cardCls = 'group relative isolate flex flex-col overflow-hidden rounded-[22px] border border-cream-line bg-white shadow-[0_16px_36px_-28px_rgba(24,62,17,0.55)] transition duration-500 ease-out hover:-translate-y-1.5 hover:border-honey-300 hover:shadow-[0_30px_50px_-24px_rgba(24,62,17,0.42),0_14px_36px_-12px_rgba(214,170,70,0.4)]';
const FALLBACK_IMG = '/assets/img/temples/mahakaleshwar-ujjain.jpg';

const PUJA_FILTERS = [
  { id: 'all', label_hi: 'सभी पूजा', label_en: 'All Pujas' },
  { id: 'shiva', label_hi: 'महादेव', label_en: 'Lord Shiva', keywords: ['shiva', 'mahakal', 'rudra', 'somnath', 'kashi', 'kedarnath'] },
  { id: 'hanuman', label_hi: 'श्री हनुमान', label_en: 'Lord Hanuman', keywords: ['hanuman', 'sankat', 'balaji', 'karya siddhi'] },
  { id: 'shakti', label_hi: 'माँ दुर्गा', label_en: 'Maa Durga', keywords: ['durga', 'kamakhya', 'vaishno', 'shakti', 'kali'] },
  { id: 'shani', label_hi: 'शनिदेव', label_en: 'Lord Shani', keywords: ['shani', 'tailabhishek', 'navgrah', 'dosh'] },
  { id: 'ram', label_hi: 'श्री राम', label_en: 'Lord Rama', keywords: ['ram', 'ramlala', 'ayodhya'] },
  { id: 'ganesh', label_hi: 'श्री गणेश', label_en: 'Lord Ganesha', keywords: ['ganesh', 'ganpati', 'siddhi'] },
];

// Hero copy per tab.
const HERO = {
  puja: {
    image: '/assets/img/puja-banner.webp',
    kicker: ['वैदिक संकल्प पूजा · तीर्थ पुरोहितों द्वारा', 'Vedic Sankalp Puja · By temple priests'],
    lead: ['घर बैठे पाएं तीर्थों का', 'Divine blessings from'],
    highlight: ['दिव्य आशीर्वाद', 'sacred temples'],
    sub: ['अपने नाम व गोत्र से देश के सुप्रसिद्ध ज्योतिर्लिंगों और शक्तिपीठों में शास्त्रीय विधि-विधान से संकल्प पूजा करवाएं। पूजा का वीडियो प्रमाण एवं प्रसाद आपके द्वार।', 'Perform scriptural pujas in your name and gotra across renowned Jyotirlingas and Shaktipeeths. Receive recorded video proof on WhatsApp and holy prasad at your doorstep.'],
    search: ['पूजा या मंदिर खोजें...', 'Search puja or temple...'],
  },
  chadhava: {
    image: '/assets/img/mandir-banner.webp',
    kicker: ['नित्य मंदिर चढ़ावा सेवा', 'Daily temple chadhava'],
    lead: ['आपके नाम से', 'Offerings in your name at the'],
    highlight: ['गर्भगृह में अर्पण', 'sacred sanctum'],
    sub: ['श्री महाकालेश्वर, काशी विश्वनाथ, शनि शिंगणापुर और माँ कामाख्या जैसे पावन धामों में दीप, फूल, भस्म व तेल अर्पित करें और वीडियो दर्शन पाएं।', 'Offer sacred lamps, bilva leaves, bhasma, milk and oil at Mahakaleshwar, Kashi Vishwanath, Shani Shingnapur and Kamakhya. Receive authentic video proof.'],
    search: ['मंदिर या देवता खोजें...', 'Search temple or deity...'],
  },
  temples: {
    image: '/assets/img/mandir-banner.webp',
    kicker: ['भारत के पावन तीर्थ एवं देवस्थान', 'Holy temples & pilgrimages of India'],
    lead: ['ज्योतिर्लिंग एवं', 'Jyotirlingas &'],
    highlight: ['शक्तिपीठ दर्शन', 'ancient Shaktipeeths'],
    sub: ['भारत के प्राचीनतम तीर्थस्थलों का इतिहास, आरती समय और विशेष अनुष्ठान सेवा देखें और अपनी मनोकामना पूर्ति हेतु सेवा संकल्प लें।', 'Explore the history, daily aarti schedules and sacred offerings of India’s most revered shrines. Book authentic sevas with full transparency.'],
    search: ['मंदिर, देवता या शहर खोजें...', 'Search temple, deity or city...'],
  },
};
HERO.mine = HERO.temples;

const TRUST = [
  ['play', 'प्रमाण वीडियो', 'Video proof', 'नाम-गोत्र संकल्प सहित', 'With name & gotra'],
  ['temple', 'वैदिक संकल्प', 'Vedic sankalp', 'शास्त्रसम्मत विधि', 'Scriptural vidhi'],
  ['gift', 'घर पर प्रसाद', 'Prasad delivery', 'गंगाजल व रक्षासूत्र', 'Consecrated kit'],
  ['wallet', 'वॉलेट सुरक्षा', 'Wallet security', 'सुरक्षित भुगतान', 'Secure payment'],
];

const CHADHAVA_PRESETS = [
  {
    temple: 'श्री महाकालेश्वर ज्योतिर्लिंग, उज्जैन',
    temple_en: 'Shri Mahakaleshwar Jyotirlinga, Ujjain',
    slug: 'mahakaleshwar-ujjain',
    deity: 'भगवान शिव (महाकाल)',
    deity_en: 'Lord Shiva (Mahakal)',
    city: 'उज्जैन, मध्य प्रदेश',
    city_en: 'Ujjain, Madhya Pradesh',
    image: '/assets/img/temples/mahakaleshwar-ujjain.jpg',
    offering: 'भस्म अर्पण, बिल्वपत्र व अखंड दीप',
    offering_en: 'Bhasma Offering, Bilva Patra & Akhand Diya',
    tag: 'भस्म आरती विशेष',
    tag_en: 'Bhasma Aarti Special',
    price: 51,
  },
  {
    temple: 'श्री काशी विश्वनाथ धाम, वाराणसी',
    temple_en: 'Shri Kashi Vishwanath Dham, Varanasi',
    slug: 'kashi-vishwanath-varanasi',
    deity: 'भगवान शिव (विश्वेश्वर)',
    deity_en: 'Lord Shiva (Vishweshwar)',
    city: 'वाराणसी, उत्तर प्रदेश',
    city_en: 'Varanasi, Uttar Pradesh',
    image: '/assets/img/temples/kashi-vishwanath-varanasi.jpg',
    offering: 'गंगाजल व 108 बेलपत्र अर्पण',
    offering_en: 'Gangajal & 108 Bilva Patra Offering',
    tag: 'मोक्षदायिनी सेवा',
    tag_en: 'Moksha Dayini Seva',
    price: 101,
  },
  {
    temple: 'श्री शनि शिंगणापुर धाम, महाराष्ट्र',
    temple_en: 'Shri Shani Shingnapur Dham, Maharashtra',
    slug: 'shani-shingnapur',
    deity: 'भगवान शनि देव',
    deity_en: 'Lord Shani Dev',
    city: 'अहमदनगर, महाराष्ट्र',
    city_en: 'Ahmednagar, Maharashtra',
    image: '/assets/img/temples/shani-shingnapur.jpg',
    offering: 'सरसों का तेल व काले तिल अर्पण',
    offering_en: 'Mustard Oil & Black Sesame Offering',
    tag: 'साढ़ेसाती शांति',
    tag_en: 'Sade Sati Shanti',
    price: 51,
  },
  {
    temple: 'माँ कामाख्या शक्तिपीठ, गुवाहाटी',
    temple_en: 'Maa Kamakhya Shaktipeeth, Guwahati',
    slug: 'kamakhya-devi-assam',
    deity: 'भगवती कामाख्या',
    deity_en: 'Divine Mother Kamakhya',
    city: 'गुवाहाटी, असम',
    city_en: 'Guwahati, Assam',
    image: '/assets/img/temples/kamakhya-devi-assam.jpg',
    offering: 'लाल चुनरी, सिंदूर व नारियल अर्पण',
    offering_en: 'Red Chunri, Sindoor & Coconut Offering',
    tag: 'मनोकामना सिद्धि',
    tag_en: 'Wishes Fulfilled',
    price: 101,
  },
  {
    temple: 'श्री सिद्धिविनायक मंदिर, मुंबई',
    temple_en: 'Shri Siddhivinayak Temple, Mumbai',
    slug: 'siddhivinayak-mumbai',
    deity: 'भगवान श्री गणेश',
    deity_en: 'Lord Ganesha',
    city: 'मुंबई, महाराष्ट्र',
    city_en: 'Mumbai, Maharashtra',
    image: '/assets/img/temples/siddhivinayak-mumbai.jpg',
    offering: 'मोदक भोग, दूर्वा व सिंदूर अर्पण',
    offering_en: 'Modak Bhog, Durva & Sindoor Offering',
    tag: 'विघ्नहर्ता सेवा',
    tag_en: 'Obstacle Removal',
    price: 51,
  },
  {
    temple: 'श्री राम जन्मभूमि मंदिर, अयोध्या',
    temple_en: 'Shri Ram Janmabhoomi Temple, Ayodhya',
    slug: 'ram-janmabhoomi-ayodhya',
    deity: 'प्रभु श्रीरामलला',
    deity_en: 'Lord Shri Ram Lalla',
    city: 'अयोध्या, उत्तर प्रदेश',
    city_en: 'Ayodhya, Uttar Pradesh',
    image: '/assets/img/temples/ram-janmabhoomi-ayodhya.jpg',
    offering: 'केसरिया ध्वजा, तुलसी दल व दीपदान',
    offering_en: 'Saffron Flag, Tulsi Leaves & Deep Daan',
    tag: 'रामलला आशीर्वाद',
    tag_en: 'Ram Lalla Blessings',
    price: 51,
  },
  {
    temple: 'श्री सोमनाथ ज्योतिर्लिंग धाम, गुजरात',
    temple_en: 'Shri Somnath Jyotirlinga, Gujarat',
    slug: 'somnath-jyotirlinga-gujarat',
    deity: 'भगवान सोमनाथ महादेव',
    deity_en: 'Lord Somnath Mahadev',
    city: 'प्रभास पाटन, गुजरात',
    city_en: 'Prabhas Patan, Gujarat',
    image: '/assets/img/temples/somnath-jyotirlinga-gujarat.jpg',
    offering: 'पंचामृत अभिषेक व बेलपत्र अर्पण',
    offering_en: 'Panchamrit Abhishek & Bilva Patra',
    tag: 'प्रथम ज्योतिर्लिंग',
    tag_en: 'First Jyotirlinga',
    price: 101,
  },
  {
    temple: 'श्री केदारनाथ धाम, हिमालय',
    temple_en: 'Shri Kedarnath Dham, Himalayas',
    slug: 'kedarnath-dham-uttarakhand',
    deity: 'सदाशिव केदारनाथ',
    deity_en: 'Lord Sadashiva Kedarnath',
    city: 'रुद्रप्रयाग, उत्तराखंड',
    city_en: 'Rudraprayag, Uttarakhand',
    image: '/assets/img/temples/kedarnath-dham-uttarakhand.jpg',
    offering: 'रुद्राभिषेक व अखंड घी का दीप',
    offering_en: 'Rudrabhishek & Akhand Ghee Lamp',
    tag: 'मोक्ष द्वार सेवा',
    tag_en: 'Moksha Gateway Seva',
    price: 151,
  },
];

const tabFor = (section, params) => {
  if (params.get('tab') === 'mine') return 'mine';
  if (section === 'puja') return 'puja';
  if (section === 'chadhava') return 'chadhava';
  if (section === 'events') return 'puja';
  return 'temples';
};

function Notice({ children, action, onAction, icon = 'temple' }) {
  return (
    <div role="status" className="mx-auto max-w-xl rounded-[24px] border border-cream-line bg-white p-7 text-center shadow-[0_16px_36px_-30px_rgba(24,62,17,0.55)] sm:p-9">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-honey-100 text-honey-700 ring-8 ring-honey-50"><Icon name={icon} className="h-6 w-6" strokeWidth={1.8} /></span>
      <p className="m-0 mt-4 text-[15.5px] leading-relaxed text-stone-600">{children}</p>
      {action && <Button onClick={onAction} arrow className="mt-5">{action}</Button>}
    </div>
  );
}

function Loading({ text }) {
  return (
    <div role="status" className="flex flex-col items-center gap-3 py-16 text-[15px] text-stone-500">
      <ZodiacChakra className="h-12 w-12 text-honey-500 motion-safe:animate-[spin_8s_linear_infinite]" />
      {text}
    </div>
  );
}

// Card frame shared by the puja, chadhava and temple cards: the whole card opens `to`,
// it rises into view when scrolled to, and a light sweeps across it on hover.
function CardShell({ to, state, label, index = 0, children }) {
  const [ref, shown] = useInView({ threshold: 0.12 });
  return (
    <article
      ref={ref}
      translate="no"
      style={{ animationDelay: `${(index % 4) * 90}ms` }}
      className={`${cardCls} cursor-pointer ${shown ? 'motion-safe:animate-[riseIn_0.75s_cubic-bezier(0.22,1,0.36,1)_backwards]' : 'opacity-0'}`}
    >
      <Link to={to} state={state} aria-label={label} className="absolute inset-0 z-10 rounded-[22px] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-leaf-300/60" />
      <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 -left-[70%] z-[5] w-[45%] -skew-x-[20deg] bg-gradient-to-r from-transparent via-white/30 to-transparent transition-[left] duration-1000 ease-out group-hover:left-[130%]" />
      {children}
    </article>
  );
}

function Img({ src, alt, className }) {
  return <img src={src || FALLBACK_IMG} alt={alt} loading="lazy" decoding="async" className={className} onError={(ev) => { ev.currentTarget.onerror = null; ev.currentTarget.src = FALLBACK_IMG; }} />;
}

function PujaCard({ e, now, lang, index }) {
  const hi = lang === 'hi';
  const left = timeLeft(e.deadline, now, lang);
  const prices = (e.offerings || []).map((o) => o.price).filter((p) => p > 0);
  const tiers = (e.offerings || []).filter((o) => o.category === 'puja_tier');
  const tierPrices = tiers.map((o) => o.price).filter((p) => p > 0);
  const from = tierPrices.length ? Math.min(...tierPrices) : (prices.length ? Math.min(...prices) : 251);
  const closed = !e.bookable || !left;
  const benefits = (e.benefits || {})[lang] || (e.benefits || {}).hi || (e.benefits || {}).en || [];

  return (
    <CardShell to={`/mandir-seva/event/${e.id}`} label={e.title} index={index}>
      <div className="relative aspect-[16/10] overflow-hidden bg-cream">
        <Img src={e.image_url} alt={e.title} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
        <span className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-[12px] font-bold text-leaf-800 shadow-sm">
          <Icon name="play" className="h-3 w-3 text-leaf-600" strokeWidth={2} />{hi ? 'वीडियो प्रमाण' : 'Video proof'}
        </span>
        {e.temple && e.temple.name && (
          <p className="absolute inset-x-3 bottom-2.5 m-0 flex items-center gap-1.5 truncate text-[13px] font-semibold text-white">
            <Icon name="temple" className="h-4 w-4 shrink-0 text-honey-200" strokeWidth={1.9} /><span className="truncate">{e.temple.name}</span>
          </p>
        )}
      </div>
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <h3 className="m-0 line-clamp-2 font-serif text-[19px] font-bold leading-snug text-leaf-900">{e.title}</h3>
        <p className="m-0 mt-2 flex items-center gap-2 text-[13.5px] text-stone-600"><Icon name="calendar" className="h-4 w-4 shrink-0 text-honey-600" strokeWidth={1.9} />{dateTime(e.starts_at)}</p>
        {!closed && (
          <p className="m-0 mt-2 inline-flex w-fit items-center gap-1.5 rounded-full bg-honey-50 px-2.5 py-1 text-[12.5px] font-semibold text-honey-700 ring-1 ring-inset ring-honey-200">
            <Icon name="sun" className="h-3.5 w-3.5" strokeWidth={2} />{hi ? 'बुकिंग बंद होने में' : 'Closes in'} {left}
          </p>
        )}
        {benefits.length > 0 && (
          <ul className="m-0 mt-3 list-none space-y-1 p-0">
            {benefits.slice(0, 2).map((b, i) => (
              <li key={i} className="flex items-start gap-2 text-[13.5px] leading-snug text-stone-600"><Icon name="check" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-leaf-600" strokeWidth={2.6} /><span className="line-clamp-1">{b}</span></li>
            ))}
          </ul>
        )}
        <div className="min-h-3 flex-1" />
        <div className="mt-3 flex items-center justify-between gap-3 border-t border-dashed border-cream-line pt-4">
          <span className="leading-tight">
            <span className="block text-[12.5px] text-stone-500">{hi ? 'दक्षिणा' : 'Starting from'}</span>
            <span className="text-[19px] font-extrabold text-leaf-900">{money(from)}</span>
          </span>
          <Button to={`/mandir-seva/event/${e.id}`} size="sm" arrow={!closed} variant={closed ? 'outline' : 'primary'} className="relative z-20 !h-10 !px-4" tabIndex={-1}>
            {closed ? (hi ? 'विवरण देखें' : 'View details') : (hi ? 'संकल्प लें' : 'Participate')}
          </Button>
        </div>
      </div>
    </CardShell>
  );
}

function ChadhavaPresetCard({ item, lang = 'hi', index }) {
  const isHi = lang === 'hi';
  const templeName = isHi ? item.temple : (item.temple_en || item.temple);
  const deityName = isHi ? item.deity : (item.deity_en || item.deity);
  const cityName = isHi ? item.city : (item.city_en || item.city);
  const offeringName = isHi ? item.offering : (item.offering_en || item.offering);
  const tagName = isHi ? item.tag : (item.tag_en || item.tag);

  return (
    <CardShell to={`/mandir-seva/temple/${item.slug}?from=chadhava`} state={{ from: 'chadhava' }} label={templeName} index={index}>
      <div className="relative aspect-square overflow-hidden bg-cream sm:aspect-[4/3]">
        <Img src={item.image} alt={templeName} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
        <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
        <span className="absolute left-2 top-2 max-w-[calc(100%-1rem)] truncate rounded-full bg-honey-300 px-2 py-0.5 text-[11px] font-bold text-leaf-900 shadow-sm sm:left-3 sm:top-3 sm:px-2.5 sm:py-1 sm:text-[12px]">{tagName}</span>
        <div className="absolute inset-x-2.5 bottom-2.5 sm:inset-x-3 sm:bottom-3">
          <p className="m-0 truncate text-[11.5px] font-semibold text-honey-200 sm:text-[12.5px]">{deityName}</p>
          <h3 className="m-0 line-clamp-2 font-serif text-[14.5px] font-bold leading-snug text-white sm:line-clamp-1 sm:text-[17px]">{templeName}</h3>
        </div>
      </div>
      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <p className="m-0 flex items-start gap-2 text-[13px] leading-snug text-stone-700 sm:text-[14px]">
          <Icon name="diya" className="mt-0.5 h-4 w-4 shrink-0 text-honey-600" strokeWidth={1.9} /><span className="line-clamp-2">{offeringName}</span>
        </p>
        <p className="m-0 mt-1.5 hidden items-center gap-2 text-[13px] text-stone-500 sm:flex"><Icon name="home" className="h-4 w-4 shrink-0 text-leaf-600" strokeWidth={1.9} />{cityName}</p>
        <div className="min-h-3 flex-1" />
        <div className="mt-3 flex flex-col items-stretch gap-2.5 border-t border-dashed border-cream-line pt-3 sm:flex-row sm:items-center sm:justify-between sm:gap-2 sm:pt-3.5">
          <span className="leading-tight">
            <span className="block text-[12px] text-stone-500">{isHi ? 'मात्र' : 'Only'}</span>
            <span className="text-[17px] font-extrabold text-leaf-900 sm:text-[19px]">₹{item.price}</span>
          </span>
          <Button to={`/mandir-seva/temple/${item.slug}?from=chadhava`} size="sm" icon="diya" className="relative z-20 !h-10 !px-4" tabIndex={-1}>{isHi ? 'चढ़ावा चढ़ाएं' : 'Offer'}</Button>
        </div>
      </div>
    </CardShell>
  );
}

function TempleCard({ t, lang = 'hi', from = 'puja', index }) {
  const isHi = lang === 'hi';
  const templeUrl = `/mandir-seva/temple/${t.slug}?from=${from}`;
  return (
    <CardShell to={templeUrl} state={{ from }} label={t.name} index={index}>
      <div className="relative block aspect-[4/3] overflow-hidden bg-cream sm:aspect-[16/10]">
        <Img src={t.image_url} alt={t.name} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
        <span className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
        <span className="absolute bottom-2 left-2 right-2 inline-flex w-fit max-w-[calc(100%-1rem)] items-center gap-1.5 rounded-full bg-white/95 px-2 py-0.5 text-[11px] font-semibold text-leaf-800 shadow-sm sm:bottom-2.5 sm:left-3 sm:px-2.5 sm:py-1 sm:text-[12px]">
          <Icon name="home" className="h-3.5 w-3.5 shrink-0 text-leaf-600" strokeWidth={2} /><span className="truncate">{[t.city, t.state].filter(Boolean).join(', ')}</span>
        </span>
      </div>
      <div className="flex flex-1 flex-col p-3 sm:p-5">
        <p className="m-0 flex items-center gap-1.5 text-[12px] font-semibold text-honey-700 sm:text-[13px]"><Icon name="sparkle" className="h-3.5 w-3.5 shrink-0" strokeWidth={2} /><span className="truncate">{t.deity}</span></p>
        <h3 className="m-0 mt-1 line-clamp-2 font-serif text-[15.5px] font-bold leading-snug text-leaf-900 sm:line-clamp-1 sm:text-[19px]">
          <span className="transition-colors group-hover:text-leaf-600">{t.name}</span>
        </h3>
        <p className="m-0 mt-1.5 hidden text-[14px] leading-relaxed text-stone-500 sm:line-clamp-2">{t.description}</p>
        <div className="min-h-3 flex-1" />
        <div className="mt-3 flex flex-col items-stretch gap-2.5 border-t border-dashed border-cream-line pt-3 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:pt-4">
          <span className="leading-tight">
            <span className="block text-[12px] text-stone-500 sm:text-[12.5px]">{isHi ? 'सेवा दक्षिणा' : 'Starting from'}</span>
            <span className="text-[17px] font-extrabold text-leaf-900 sm:text-[19px]">{money(t.starting_price)}</span>
          </span>
          <Button to={templeUrl} state={{ from }} size="sm" arrow variant="gold" className="relative z-20 !h-10 !px-4" tabIndex={-1}>{isHi ? 'सेवा देखें' : 'Explore seva'}</Button>
        </div>
      </div>
    </CardShell>
  );
}

async function downloadCertificate(b, lang) {
  const res = await fetch(`${API}/chadawa/${encodeURIComponent(b.id)}/certificate?lang=${lang}`);
  if (!res.ok) {
    let msg = 'The certificate is not available yet.';
    try { const j = await res.json(); if (typeof j.detail === 'string') msg = j.detail; } catch (err) { /* keep default */ }
    throw new ApiError(res.status, msg);
  }
  const url = URL.createObjectURL(await res.blob());
  const a = document.createElement('a');
  a.href = url; a.download = `${b.booking_number}-certificate.pdf`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

function MyBookings({ lang }) {
  const { currentUser, openAuthModal } = useAuth();
  const [state, setState] = useState({ loading: !!currentUser });
  const [busyId, setBusyId] = useState(null);
  const [message, setMessage] = useState(null);
  const [confirming, setConfirming] = useState(null);

  const load = useCallback(() => {
    if (!currentUser) return;
    setState((s) => ({ ...s, loading: true, error: null }));
    call(`/chadawa/my-bookings?lang=${lang}`).then((d) => setState({ list: d.bookings || [] })).catch((error) => setState({ error }));
  }, [currentUser, lang]);
  useEffect(load, [load]);

  if (!currentUser) {
    return <Notice icon="lock" action="Sign in" onAction={() => openAuthModal('login')}>Sign in to see your bookings, their status and the video proof of your sankalp.</Notice>;
  }
  if (state.loading) return <Loading text={lang === 'hi' ? 'लोड हो रहा है...' : 'Loading...'} />;
  if (state.error) return <Notice action="Try again" onAction={load}>{state.error.message}</Notice>;
  if (!state.list.length) return <Notice>You have not booked any seva yet. Pick a temple and offer your first seva.</Notice>;

  const cancel = async (b) => {
    setBusyId(b.id); setMessage(null);
    try { await post(`/chadawa/${encodeURIComponent(b.id)}/cancel`, {}, lang); setMessage({ ok: true, text: 'Your booking was cancelled and the amount returned to your wallet.' }); setConfirming(null); load(); }
    catch (e) { setMessage({ ok: false, text: e.message }); setConfirming(null); }
    setBusyId(null);
  };
  const certificate = async (b) => {
    setBusyId(b.id); setMessage(null);
    try { await downloadCertificate(b, lang); } catch (e) { setMessage({ ok: false, text: e.message }); }
    setBusyId(null);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      {message && <p role="status" className={`m-0 rounded-2xl px-4 py-3 text-[14px] ring-1 ring-inset ${message.ok ? 'bg-leaf-50 text-leaf-800 ring-leaf-200' : 'bg-rose-50 text-rose-800 ring-rose-200'}`}>{message.text}</p>}
      {state.list.map((b) => (
        <article key={b.id} className="rounded-[22px] border border-cream-line bg-white p-5 shadow-[0_16px_36px_-30px_rgba(24,62,17,0.55)] sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="m-0 text-[13px] text-stone-500" translate="no">{b.booking_number} · {dateOnly(b.created_at)}</p>
              <h3 className="m-0 mt-1 font-serif text-[19px] font-bold text-leaf-900" translate="no">{b.offering_title}</h3>
              <p className="m-0 mt-1 flex items-center gap-1.5 text-[14px] font-medium text-stone-600" translate="no"><Icon name="temple" className="h-4 w-4 text-leaf-600" strokeWidth={1.9} />{b.temple_name}</p>
              <p className="m-0 mt-1 text-[14px] text-stone-500"><span>यजमान:</span> <b className="text-stone-700" translate="no">{b.devotee_name}{b.gotra ? ` · गोत्र: ${b.gotra}` : ''}</b></p>
              {b.scheduled_for && <p className="m-0 text-[14px] text-stone-500"><span>तिथि:</span> {dateOnly(b.scheduled_for)}</p>}
            </div>
            <div className="text-right">
              <span className="inline-block rounded-full bg-honey-100 px-3 py-1 text-[13px] font-bold text-honey-700 ring-1 ring-inset ring-honey-200">{statusText(b.service_status || b.status)}</span>
              <p className="m-0 mt-1.5 text-[19px] font-extrabold text-leaf-900">{money(b.amount_paid)}</p>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2.5 border-t border-dashed border-cream-line pt-4">
            {b.video_proof_url && <Button href={b.video_proof_url} target="_blank" rel="noopener noreferrer" size="sm" icon="play">Watch video proof</Button>}
            {b.certificate_available && <Button size="sm" variant="gold" icon="text" disabled={busyId === b.id} onClick={() => certificate(b)}>Download certificate</Button>}
            {b.status === 'PAID' && <button type="button" disabled={busyId === b.id} onClick={() => setConfirming(b)} className="rounded-full px-4 py-2 text-[14px] font-semibold text-rose-700 ring-1 ring-inset ring-rose-200 transition hover:bg-rose-50">Cancel booking</button>}
          </div>
        </article>
      ))}
      {confirming && (
        <SimpleDialog label="Cancel booking" onClose={() => setConfirming(null)}>
          <h3 className="mt-0 pr-10 font-serif text-[20px] font-bold text-leaf-900">Cancel this booking?</h3>
          <p className="text-[14px] text-stone-600">{confirming.offering_title} · {confirming.booking_number}. The amount paid will be returned to your wallet.</p>
          <div className="mt-4 flex gap-2">
            <Button disabled={busyId === confirming.id} onClick={() => cancel(confirming)} className="flex-1">Yes, cancel</Button>
            <Button variant="outline" onClick={() => setConfirming(null)} className="flex-1">Keep booking</Button>
          </div>
        </SimpleDialog>
      )}
    </div>
  );
}

// Deity filter for the puja list, as a dropdown.
function DeitySelect({ value, onChange, hi }) {
  return (
    <label className="relative flex w-full items-center lg:w-80">
      <span className="sr-only">{hi ? 'देवता चुनें' : 'Choose a deity'}</span>
      <Icon name="lotus" className="pointer-events-none absolute left-4 h-5 w-5 text-leaf-600" strokeWidth={1.9} />
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-12 w-full cursor-pointer appearance-none rounded-full border border-leaf-200 bg-white pl-12 pr-11 text-[15.5px] font-semibold text-leaf-900 shadow-[0_12px_30px_-20px_rgba(24,62,17,0.4)] outline-none transition hover:border-leaf-400 focus:border-leaf-400 focus:ring-4 focus:ring-leaf-100 focus-visible:!outline-none"
      >
        {PUJA_FILTERS.map((f) => <option key={f.id} value={f.id}>{hi ? f.label_hi : f.label_en}</option>)}
      </select>
      <Icon name="chevron" className="pointer-events-none absolute right-4 h-4 w-4 text-stone-500" strokeWidth={2.2} />
    </label>
  );
}

function SearchBox({ value, onChange, placeholder, className = '' }) {
  return (
    <label className={`flex h-12 items-center gap-2 rounded-full border border-leaf-200 bg-white pl-4 pr-2 shadow-[0_12px_30px_-20px_rgba(24,62,17,0.4)] transition focus-within:border-leaf-400 ${className}`}>
      <Icon name="search" className="h-5 w-5 shrink-0 text-leaf-600" strokeWidth={2} />
      <input type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder}
        className="min-w-0 flex-1 border-0 bg-transparent text-[15px] text-stone-800 outline-none placeholder:text-stone-500 focus-visible:!outline-none" />
      {value && <button type="button" onClick={() => onChange('')} aria-label="Clear search" className="flex h-8 w-8 items-center justify-center rounded-full text-stone-400 hover:bg-cream hover:text-leaf-800"><Icon name="close" className="h-4 w-4" strokeWidth={2} /></button>}
    </label>
  );
}

export default function MandirSevaPage({ section = 'all' }) {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const lang = useLang();
  const hi = lang === 'hi';
  const now = useNow();
  const tab = tabFor(section, params);
  const [query, setQuery] = useState('');
  const [activePujaFilter, setActivePujaFilter] = useState('all');

  useEffect(() => { window.scrollTo({ top: 0 }); }, [section, tab]);

  const temples = useRequest(`/temples?lang=${lang}`, [lang]);
  const events = useRequest(`/chadhava/events?lang=${lang}`, [lang]);

  const q = query.trim().toLowerCase();

  const allTemples = useMemo(() => (temples.data && temples.data.temples) || [], [temples.data]);
  const shownTemples = useMemo(() => allTemples.filter((t) =>
    !q || [t.name, t.deity, t.city, t.state].some((x) => String(x || '').toLowerCase().includes(q))), [allTemples, q]);

  const allEventsList = useMemo(() => (events.data && events.data.events) || [], [events.data]);

  const pujaEvents = useMemo(() => {
    return allEventsList.filter((e) => {
      if (e.kind !== 'puja') return false;
      if (q && ![e.title, e.temple && e.temple.name, e.temple && e.temple.city].some((x) => String(x || '').toLowerCase().includes(q))) {
        return false;
      }
      if (activePujaFilter === 'all') return true;
      const f = PUJA_FILTERS.find((x) => x.id === activePujaFilter);
      if (!f || !f.keywords) return true;
      const text = `${e.title} ${e.temple ? e.temple.name : ''} ${e.temple ? e.temple.deity : ''}`.toLowerCase();
      return f.keywords.some((k) => text.includes(k));
    });
  }, [allEventsList, q, activePujaFilter]);

  const chadhavaEvents = useMemo(() => {
    return allEventsList.filter((e) => {
      if (e.kind !== 'chadhava') return false;
      if (q && ![e.title, e.temple && e.temple.name, e.temple && e.temple.city].some((x) => String(x || '').toLowerCase().includes(q))) {
        return false;
      }
      return true;
    });
  }, [allEventsList, q]);

  const presets = CHADHAVA_PRESETS.filter((p) => {
    if (!q) return true;
    const searchScope = `${p.temple} ${p.temple_en || ''} ${p.deity} ${p.deity_en || ''} ${p.city} ${p.city_en || ''} ${p.offering} ${p.offering_en || ''}`.toLowerCase();
    return searchScope.includes(q);
  });

  const hero = HERO[tab];
  const L = (pair) => (hi ? pair[0] : pair[1]);
  const scrollToContent = () => document.getElementById('mandir-content')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const onHeroSearch = (e) => { e.preventDefault(); scrollToContent(); };
  const grid = 'grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 lg:gap-6';

  return (
    <div className="ui-v2 w-full min-w-0 overflow-x-hidden bg-cream pb-16 sm:pb-20">
      {/* ---------- hero + trust strip, in the style of the home page ---------- */}
      <div translate="no">
        <PageHero
          id="mandir-title"
          image={hero.image}
          onImageError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = '/assets/img/mandir-banner.webp'; }}
          kicker={L(hero.kicker)}
          lead={L(hero.lead)}
          highlight={L(hero.highlight)}
          sub={L(hero.sub)}
        >
          {tab === 'puja' && (
            <form role="search" onSubmit={onHeroSearch} className="mx-auto mt-7 flex max-w-[560px] items-center gap-2 rounded-full border border-leaf-200 bg-white p-1.5 pl-5 shadow-[0_12px_30px_-18px_rgba(24,62,17,0.4)] transition focus-within:border-leaf-400 focus-within:shadow-[0_14px_34px_-14px_rgba(76,128,8,0.45)] lg:mx-0">
              <Icon name="search" className="h-5 w-5 text-leaf-600" strokeWidth={2} />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={L(hero.search)} aria-label={L(hero.search)}
                className="min-w-0 flex-1 border-0 bg-transparent py-2.5 text-[15.5px] text-stone-800 outline-none placeholder:text-stone-500 focus-visible:!outline-none" />
              <Button type="submit" size="md" icon="search" className="shrink-0 !px-4 sm:!px-6"><span className="hidden min-[380px]:inline">{hi ? 'खोजें' : 'Search'}</span></Button>
            </form>
          )}
          <div className="mt-6 flex flex-col items-stretch gap-3 sm:flex-row sm:flex-wrap sm:justify-center lg:justify-start">
            <Button to={tab === 'chadhava' ? '/mandir-seva' : '/mandir-seva/chadhava'} size="lg" icon={tab === 'chadhava' ? 'temple' : 'diya'} arrow className="w-full sm:w-auto">
              {tab === 'chadhava' ? (hi ? 'सभी मंदिर देखें' : 'Explore temples') : (hi ? 'चढ़ावा चढ़ाएं' : 'Offer chadhava')}
            </Button>
            <Button to="/mandir-seva?tab=mine" variant="gold" size="lg" icon="calendar" className="w-full sm:w-auto [&_svg:first-of-type]:text-honey-500">{hi ? 'मेरी सेवा' : 'My bookings'}</Button>
          </div>
        </PageHero>
        <TrustStrip items={TRUST.map(([icon, tHi, tEn, dHi, dEn]) => [icon, hi ? tHi : tEn, hi ? dHi : dEn])} />
      </div>

      {/* ---------- content ---------- */}
      <main id="mandir-content" className={`${container} mt-12 scroll-mt-24 sm:mt-16`}>
        {tab === 'puja' && (
          <div>
            <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <SectionHeading align="left" eyebrow={hi ? 'संकल्प पूजा' : 'Sankalp Puja'} title={hi ? 'आगामी वैदिक पूजा' : 'Upcoming Vedic pujas'} subtitle={hi ? 'अपने नाम व गोत्र से तीर्थ पुरोहितों द्वारा पूजा' : 'Performed by temple priests in your name and gotra'} className="text-center sm:text-left" />
              <DeitySelect value={activePujaFilter} onChange={setActivePujaFilter} hi={hi} />
            </div>

            <div className="mt-8">
              {events.loading && !events.data ? (
                <Loading text={hi ? 'लोड हो रहा है...' : 'Loading pujas...'} />
              ) : events.error && !events.data ? (
                <Notice action={hi ? 'पुनः प्रयास करें' : 'Try again'} onAction={events.retry}>{events.error.message}</Notice>
              ) : pujaEvents.length === 0 ? (
                <>
                  <Notice icon="flame" action={hi ? 'सभी मंदिर देखें' : 'View all temples'} onAction={() => navigate('/mandir-seva')}>
                    {hi
                      ? 'फिलहाल इस श्रेणी में कोई आगामी पूजा उपलब्ध नहीं है। आप किसी भी पवित्र मंदिर में सीधे संकल्प सेवा ले सकते हैं।'
                      : 'No upcoming puja is open in this category right now. You can book a sankalp seva directly at any of the temples below.'}
                  </Notice>
                  {allTemples.length > 0 && (
                    <div className="mt-14">
                      <SectionHeading flank title={hi ? 'मंदिरों में संकल्प सेवा' : 'Book seva at a temple'} subtitle={hi ? 'इन पावन धामों में अभी सेवा उपलब्ध है' : 'Seva is open at these temples today'} />
                      <div className={`${grid} mt-8`}>
                        {allTemples.slice(0, 6).map((t, i) => <TempleCard key={t.id} t={t} lang={lang} from="puja" index={i} />)}
                      </div>
                      <div className="mt-8 text-center"><Button to="/mandir-seva" variant="outline" arrow>{hi ? 'सभी मंदिर देखें' : 'See all temples'}</Button></div>
                    </div>
                  )}
                </>
              ) : (
                <div className="grid grid-cols-1 gap-5 min-[560px]:grid-cols-2 lg:grid-cols-3 lg:gap-6">
                  {pujaEvents.map((e, i) => <PujaCard key={e.id} e={e} now={now} lang={lang} index={i} />)}
                </div>
              )}
            </div>
          </div>
        )}

        {tab === 'chadhava' && (
          <div>
            <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <SectionHeading align="left" eyebrow={hi ? 'दैनिक चढ़ावा' : 'Daily Chadhava'} title={hi ? 'दैनिक मंदिर चढ़ावा' : 'Daily temple offerings'} subtitle={hi ? 'अपने नाम और गोत्र से गर्भगृह में दीप, तेल, फूल व भोग अर्पित करवाएं' : 'Offer lamps, holy oil, flowers & bhog at the sanctum in your name and gotra'} className="text-center sm:text-left" />
              <SearchBox value={query} onChange={setQuery} placeholder={hi ? 'मंदिर या देवता खोजें...' : 'Search temple or deity...'} className="w-full lg:w-80" />
            </div>
            {presets.length === 0 ? (
              <div className="mt-8"><Notice icon="search">{hi ? 'आपकी खोज से मेल खाता कोई मंदिर नहीं मिला।' : 'No temples matched your search.'}</Notice></div>
            ) : (
              <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 lg:gap-6 xl:grid-cols-4">
                {presets.map((item, i) => <ChadhavaPresetCard key={item.slug} item={item} lang={lang} index={i} />)}
              </div>
            )}

            {chadhavaEvents.length > 0 && (
              <div className="mt-14">
                <SectionHeading align="left" title={hi ? 'आगामी विशेष चढ़ावा अनुष्ठान' : 'Upcoming chadhava events'} />
                <div className="mt-6 grid grid-cols-1 gap-5 min-[560px]:grid-cols-2 lg:grid-cols-3 lg:gap-6">
                  {chadhavaEvents.map((e, i) => <PujaCard key={e.id} e={e} now={now} lang={lang} index={i} />)}
                </div>
              </div>
            )}
          </div>
        )}

        {tab === 'temples' && (
          <div>
            <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <SectionHeading align="left" eyebrow={hi ? 'तीर्थ दर्शन' : 'Holy temples'} title={hi ? 'पवित्र तीर्थ धाम' : 'Sacred pilgrimage temples'} subtitle={hi ? 'देशभर के प्रसिद्ध ज्योतिर्लिंग, शक्तिपीठ और ऐतिहासिक देवालय' : 'Renowned Jyotirlingas, Shaktipeeths and sacred sanctums across India'} className="text-center sm:text-left" />
              <SearchBox value={query} onChange={setQuery} placeholder={hi ? 'मंदिर, देवता या शहर खोजें...' : 'Search temple, deity or city...'} className="w-full lg:w-80" />
            </div>
            <div className="mt-8">
              {temples.loading && !temples.data ? (
                <Loading text={hi ? 'लोड हो रहा है...' : 'Loading temples...'} />
              ) : temples.error && !temples.data ? (
                <Notice action={hi ? 'पुनः प्रयास करें' : 'Try again'} onAction={temples.retry}>{temples.error.message}</Notice>
              ) : shownTemples.length === 0 ? (
                <Notice icon="search">{hi ? 'आपकी खोज से मेल खाता कोई मंदिर नहीं मिला।' : 'No temples matched your search.'}</Notice>
              ) : (
                <>
                  <p className="m-0 mb-5 text-[14.5px] text-stone-500" aria-live="polite">{hi ? `${shownTemples.length} मंदिर` : `${shownTemples.length} temples`}</p>
                  <div className={grid}>
                    {shownTemples.map((t, i) => <TempleCard key={t.id} t={t} lang={lang} from="puja" index={i} />)}
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {tab === 'mine' && (
          <div>
            <SectionHeading flank title={hi ? 'मेरी सेवा' : 'My bookings'} subtitle={hi ? 'आपकी बुकिंग, स्थिति और वीडियो प्रमाण' : 'Your bookings, their status and video proof'} className="mb-8" />
            <MyBookings lang={lang} />
          </div>
        )}
      </main>
    </div>
  );
}
