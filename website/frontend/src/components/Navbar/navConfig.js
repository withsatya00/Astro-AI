// Everything the header links to, in one place, so the desktop bar and the mobile drawer stay in sync.

export const MAIN_LINKS = [
  { to: '/', label: 'Home', icon: 'home', end: true },
  { to: '/astrologers', label: 'Astrologers', icon: 'users' },
  { to: '/bhakti', label: 'Bhakti', icon: 'lotus' },
];

export const MANDIR_LINKS = [
  { to: '/mandir-seva/puja', label: 'Online Puja', description: 'Book a temple puja for you and your family', icon: 'flame' },
  { to: '/mandir-seva/chadhava', label: 'Daily Chadhava', description: 'Offer chadhava at sacred temples in your name', icon: 'diya' },
  { to: '/mandir-seva', end: true, label: 'Holy Temples', description: 'Jyotirlingas, Shaktipeeths and their sevas', icon: 'temple' },
  { to: '/mandir-seva?tab=mine', end: true, label: 'My Bookings', description: 'Your sevas, their status and video proof', icon: 'calendar' },
];

export const AFTER_MANDIR_LINKS = [
  { to: '/gau-sewa', label: 'Gau Sewa', icon: 'heart' },
];

export const MALL_LINKS = [
  { to: '/astro-mall', end: true, label: 'Shop All', description: 'Rudraksha, gemstones, yantras and puja items', icon: 'bag' },
  { to: '/my-orders', end: true, label: 'My Orders', description: 'Track, cancel or return what you ordered', icon: 'gift' },
];

export const TOOL_GROUPS = [
  {
    title: 'Daily guidance',
    tools: [
      { to: '/rashiphal', label: 'Daily Horoscope', description: 'Predictions for all 12 zodiac signs', icon: 'sun' },
      { to: '/panchang', label: "Today's Panchang", description: 'Tithi, nakshatra and shubh muhurat', icon: 'calendar' },
    ],
  },
  {
    title: 'Kundli',
    tools: [
      { to: '/calculators/janam-kundli', label: 'Janam Kundli', description: 'Your complete birth chart', icon: 'kundli' },
      { to: '/calculators/kundali-milan', label: 'Kundli Matching', description: '36 gunas and Ashtakoot milan', icon: 'rings' },
      { to: '/calculators/vimshottari-dasha', label: 'Dasha Periods', description: 'Your Vimshottari dasha timeline', icon: 'orbit' },
    ],
  },
  {
    title: 'Dosha & remedies',
    tools: [
      { to: '/calculators/sade-sati', label: 'Shani Sade Sati', description: 'When it starts and how to ease it', icon: 'planet' },
      { to: '/calculators/mangal-dosha', label: 'Mangal Dosha', description: 'Check Manglik status and parihar', icon: 'flame' },
      { to: '/calculators/kaal-sarp', label: 'Kaal Sarp Dosha', description: 'Find out if it is in your chart', icon: 'serpent' },
    ],
  },
  {
    title: 'Numbers & gems',
    tools: [
      { to: '/calculators/numerology', label: 'Numerology', description: 'Your life path number', icon: 'hash' },
      { to: '/calculators/gemstone', label: 'Lucky Gemstone', description: 'The stone that suits your chart', icon: 'gem' },
    ],
  },
];

// Only languages the site has full translations for. lib/i18n.js knows more codes, but they only switch the
// page direction, so listing them here would show a language that does not change any text.
export const LANGUAGES = [
  { code: 'en', short: 'EN', name: 'English' },
  { code: 'hi', short: 'हि', name: 'हिन्दी' },
];

export const WHATSAPP_URL = 'https://wa.me/919999999999?text=Namaste%20Astro%20Jyotish%2C%20I%20would%20like%20to%20consult%20an%20astrologer';
