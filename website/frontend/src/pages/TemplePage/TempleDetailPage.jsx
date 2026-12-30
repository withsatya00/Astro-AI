import React, { useEffect, useMemo, useState } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import SevaBookingDialog from '../MandirSevaPage/SevaBookingDialog.jsx';
import Icon from '../../components/ui/Icon.jsx';
import Button from '../../components/ui/Button.jsx';
import { money, useLang, useRequest } from '../MandirSevaPage/mandirApi.js';
import { container, DetailHero, SectionCard, OfferingTile, StateBlock, useInView } from '../MandirSevaPage/MandirUI.jsx';

// One temple: its story, aarti times, priests, ready thali combos, custom offering basket and
// other sacred sevas. Benchmarked for authentic devotional clarity, transparency and Hindu tradition.

const LIVE_EN = { 'बुकिंग उपलब्ध': 'Booking available' };

const DEFAULT_AARTIS = [
  { name: 'भस्म आरती', time: 'प्रातः 04:00 AM', name_en: 'Bhasma Aarti' },
  { name: 'श्रृंगार आरती', time: 'प्रातः 07:30 AM', name_en: 'Shringar Aarti' },
  { name: 'संध्या आरती', time: 'सायं 07:00 PM', name_en: 'Sandhya Aarti' },
  { name: 'शयन आरती', time: 'रात्रि 10:30 PM', name_en: 'Shayan Aarti' }
];

const AARTI_TRANSLATIONS = {
  'भस्म आरती': 'Bhasma Aarti',
  'श्रृंगार आरती': 'Shringar Aarti',
  'संध्या आरती': 'Sandhya Aarti',
  'शयन आरती': 'Shayan Aarti',
  'मंगला आरती': 'Mangala Aarti',
  'भोग आरती': 'Bhog Aarti',
  'सप्तर्षि आरती': 'Saptarshi Aarti',
  'प्रातः 04:00 AM': '04:00 AM (Dawn)',
  'प्रातः 07:30 AM': '07:30 AM (Morning)',
  'सायं 07:00 PM': '07:00 PM (Evening)',
  'रात्रि 10:30 PM': '10:30 PM (Night)',
  'प्रातः 03:00 AM': '03:00 AM (Dawn)',
  'दोपहर 11:30 AM': '11:30 AM (Midday)'
};

const ITEM_NAME_EN = {
  'अष्टगंध चंदन': 'Sandalwood (Chandan)',
  'ताजे पुष्प': 'Fresh Flowers',
  'गुग्गुल धूप': 'Guggul Incense',
  'देशी घी दीपक': 'Desi Ghee Lamp',
  'नैवेद्य/मिश्री': 'Naivedya / Mishri',
  'पवित्र गंगाजल': 'Holy Gangajal',
  'कच्चा गाय का दूध': 'Raw Cow Milk',
  'पंचामृत': 'Panchamrit',
  '108 बेलपत्र': '108 Bilva Patra',
  'सिद्ध भस्म': 'Sacred Bhasma',
  'अखंड दीप': 'Akhand Ghee Lamp',
  'विशेष महाभोग थाली': 'Special Mahabhog Thali',
  '16 श्रृंगार / पीतांबर': '16 Shringar / Pitambar',
  'पुष्पमाला': 'Fresh Garland',
  'श्रीफल नारियल': 'Holy Coconut',
  'अखंड दीप व धूप': 'Akhand Lamp & Dhoop'
};

const HISTORY_EN = {
  'mahakaleshwar-ujjain': 'Situated in ancient Avantika Puri, Shri Mahakaleshwar is the only south-facing (Dakshinmukhi) swayambhu Jyotirlinga among the twelve holy shrines. Revered in the Shiva Purana, offering holy bhasma, bilva leaves and sacred water here dispels premature death fears and brings boundless spiritual peace.',
  'kashi-vishwanath-varanasi': 'Standing on the sacred banks of the Ganges in Varanasi, Kashi Vishwanath is the eternal abode of Lord Shiva (Vishweshwar). Scriptural traditions hold that a sacred offering of Gangajal and bilva patra here frees the devotee from cycles of rebirth and grants eternal spiritual elevation.',
  'shani-shingnapur': 'World-renowned open-sky shrine in Ahmednagar where Lord Shani Dev resides as a self-manifested black stone idol. Devoutly offering pure mustard oil and black sesame pacifies Sade Sati, Dhaiya, and planetary afflictions.',
  'kamakhya-devi-assam': 'Perched atop Nilachal Hill in Guwahati, Maa Kamakhya is the supreme tantric Shaktipeeth where the divine creative energy of Goddess Sati resides. Offering red chunri, sindoor and shringar brings all-round prosperity and protection.',
  'siddhivinayak-mumbai': 'The revered abode of Lord Ganesha in Prabhadevi, Mumbai, known to grant immediate wish fulfillment and remove obstacles from all endeavours through modak and durva grass offerings.',
  'somnath-jyotirlinga-gujarat': 'The foremost of the twelve sacred Jyotirlingas, situated on the western coast of Saurashtra. Mentioned in Rigveda, worship here restores divine grace and inner peace.',
  'kedarnath-dham-uttarakhand': 'Nestled amid Himalayan snows at 3,583m in the Rudraprayag district, Kedarnath is the holiest Himalayan Shiva shrine where Pandavas sought redemption.',
  'ram-janmabhoomi-ayodhya': 'The sacred birthplace of Lord Shri Ram on the banks of Sarayu in Ayodhya, embodying righteousness, dharma, and supreme divine protection.',
  'tirupati-balaji-andhra': 'Venkateswara Swamy temple atop the Seven Hills of Tirumala, celebrated as the Kali Yuga Vaikuntha granting liberation and wealth.',
  'vaishno-devi-katra': 'Holy cave shrine in the Trikuta mountains of Jammu & Kashmir, radiating the combined cosmic energies of Maha Kali, Maha Lakshmi and Maha Saraswati.'
};

const FALLBACK_COMBOS = [
  {
    id: 'combo_panchopchar',
    slug: 'combo-panchopchar',
    title: 'पंचोपचार चढ़ावा थाली',
    title_en: 'Panchopchar Offering Thali',
    price: 101,
    emoji: '🪔',
    tag: 'पारंपरिक नित्य सेवा',
    tag_en: 'Traditional Daily Seva',
    description: 'गंध (चंदन), पुष्प, गुग्गुल धूप, देशी घी दीपक एवं नैवेद्य (मिश्री) का संपूर्ण शास्त्रीय पंचोपचार अर्पण।',
    desc_en: 'Complete 5-fold scriptural offering of sandalwood, fresh flowers, incense, desi ghee lamp & misri naivedya.',
    items_included: ['अष्टगंध चंदन', 'ताजे पुष्प', 'गुग्गुल धूप', 'देशी घी दीपक', 'नैवेद्य/मिश्री'],
    items_included_en: ['Chandan', 'Fresh Flowers', 'Guggul Dhoop', 'Desi Ghee Lamp', 'Naivedya']
  },
  {
    id: 'combo_rudra_abhishek',
    slug: 'combo-rudra-abhishek',
    title: 'रुद्र अभिषेक व भस्म अर्पण थाली',
    title_en: 'Rudra Abhishek & Bhasma Thali',
    price: 251,
    emoji: '🔱',
    tag: 'महाकाल व शिव विशेष',
    tag_en: 'Mahakal & Shiva Special',
    description: 'पवित्र गंगाजल, कच्चा गाय का दूध, पंचामृत, 108 बेलपत्र, सिद्ध भस्म एवं अखंड देशी घी दीपक अर्पण।',
    desc_en: 'Holy Gangajal, raw cow milk, panchamrit, 108 bilva patra, energized bhasma & akhand pure ghee lamp dedication.',
    items_included: ['पवित्र गंगाजल', 'कच्चा गाय का दूध', 'पंचामृत', '108 बेलपत्र', 'सिद्ध भस्म', 'अखंड दीप'],
    items_included_en: ['Gangajal', 'Raw Cow Milk', 'Panchamrit', '108 Bilva Patra', 'Sacred Bhasma', 'Akhand Lamp']
  },
  {
    id: 'combo_mahabhog_shringar',
    slug: 'combo-mahabhog-shringar',
    title: 'संपूर्ण महाभोग व श्रृंगार थाली',
    title_en: 'Sampoorna Mahabhog & Shringar Thali',
    price: 501,
    emoji: '🌺',
    tag: 'सर्वमनोकामना सिद्धि',
    tag_en: 'All Desires Fulfilled',
    description: 'विशेष महाभोग थाली (पंचमेवा व मिष्ठान), 16 श्रृंगार सामग्री / पीतांबर, ताजे फूलों की माला, नारियल व धूप-दीप।',
    desc_en: 'Royal sanctum mahabhog, 16 shringar offerings / pitambar attire, fresh garland, coconut and sacred lamps.',
    items_included: ['विशेष महाभोग थाली', '16 श्रृंगार / पीतांबर', 'पुष्पमाला', 'श्रीफल नारियल', 'अखंड दीप व धूप'],
    items_included_en: ['Mahabhog Thali', '16 Shringar / Pitambar', 'Fresh Garland', 'Coconut', 'Akhand Lamp & Dhoop']
  }
];

const FALLBACK_ITEMS = [
  { id: 'item_belpatra_108', key: 'belpatra_108', title: '108 बेलपत्र अर्पण', title_en: '108 Bilva Patra Offering', price: 51, emoji: '🍃', tag: 'महादेव हेतु', tag_en: 'For Lord Shiva', cat: 'leaves', desc: 'महादेव को अति प्रिय, त्रिदोष व पाप नाशक', desc_en: 'Sacred bilva leaves dedicated to Lord Shiva for planetary relief and peace.' },
  { id: 'item_gangajal', key: 'gangajal', title: 'पवित्र गंगाजल अभिषेक', title_en: 'Holy Gangajal Abhishek', price: 21, emoji: '💧', tag: 'पावन अभिषेक', tag_en: 'Sacred Abhishek', cat: 'abhishek', desc: 'शिवलिंग व शालिग्राम हेतु परम पावन', desc_en: 'Pious Ganga jal poured over the sanctum deity.' },
  { id: 'item_milk', key: 'milk', title: 'कच्चा गाय का दूध (दुग्धाभिषेक)', title_en: 'Raw Cow Milk Abhishek', price: 31, emoji: '🥛', tag: 'दुग्धाभिषेक', tag_en: 'Milk Abhishek', cat: 'abhishek', desc: 'आरोग्यता व मानसिक शांति प्रदायक', desc_en: 'Pure unboiled desi cow milk offering for health and tranquility.' },
  { id: 'item_panchamrit', key: 'panchamrit', title: 'पंचामृत अर्पण (दूध, दही, घी, शहद, गंगाजल)', title_en: 'Panchamrit Offering', price: 51, emoji: '🍯', tag: 'पंचामृत अभिषेक', tag_en: 'Panchamrit Abhishek', cat: 'abhishek', desc: 'पंचतत्वों की शुद्धि एवं सर्वसुख प्राप्ति', desc_en: 'Nectar of five holy ingredients: cow milk, curd, desi ghee, honey and Gangajal.' },
  { id: 'item_bhasma', key: 'bhasma', title: 'पवित्र भस्म अर्पण', title_en: 'Sacred Bhasma Offering', price: 21, emoji: '🕉️', tag: 'महाकाल विशेष', tag_en: 'Mahakal Special', cat: 'abhishek', desc: 'विशेषकर महाकाल ज्योतिर्लिंग व भैरव जी', desc_en: 'Holy sanctified bhasma dedication at Mahakaleshwar Jyotirlinga.' },
  { id: 'item_ghee_diya', key: 'ghee_diya', title: 'अखंड देशी घी का दीपक / दीपदान', title_en: 'Akhand Desi Ghee Lamp', price: 51, emoji: '🪔', tag: 'अखंड दीप', tag_en: 'Akhand Lamp', cat: 'diya', desc: 'अंधकार निवारण व ज्ञान-प्रकाश', desc_en: 'Continuous pure cow ghee lamp lit before the sanctum.' },
  { id: 'item_dhatura', key: 'dhatura', title: 'धतूरा, मदार व आंकड़े के पुष्प', title_en: 'Dhatura & Madar Flowers', price: 21, emoji: '🌸', tag: 'शिव साधना', tag_en: 'Shiva Sadhana', cat: 'leaves', desc: 'शत्रु बाधा व ग्रह कष्ट निवारण', desc_en: 'Sacred flowers offered to pacify planetary afflictions.' },
  { id: 'item_mala', key: 'mala', title: 'सुगंधित ताजे फूलों की माला', title_en: 'Fresh Fragrant Flower Garland', price: 31, emoji: '💐', tag: 'पुष्प श्रृंगार', tag_en: 'Flower Shringar', cat: 'leaves', desc: 'भगवान का दिव्य नयनाभिराम श्रृंगार', desc_en: 'Artisan hand-strung fragrant flower garland adorning the deity.' },
  { id: 'item_dhoop', key: 'dhoop', title: 'गुग्गुल धूप व अगरबत्ती', title_en: 'Guggul Dhoop & Incense', price: 21, emoji: '🌿', tag: 'वास्तु शुद्धि', tag_en: 'Sanctum Purification', cat: 'diya', desc: 'पवित्र वातावरण व नकारात्मकता नाश', desc_en: 'Aromatic guggul and herbal dhoop for spiritual elevation.' },
  { id: 'item_mustard_oil', key: 'mustard_oil', title: 'शुद्ध सरसों का तेल व काले तिल', title_en: 'Pure Mustard Oil & Black Sesame', price: 51, emoji: '🛢️', tag: 'शनि शांति', tag_en: 'Shani Shanti', cat: 'oil', desc: 'शनि शिंगणापुर / शनि साढ़ेसाती शांति हेतु', desc_en: 'Special holy oil offering for Shani Sade Sati and dhaiya pacification.' },
  { id: 'item_chola', key: 'chola', title: 'सिंदूर व चोला अर्पण', title_en: 'Sindoor & Chola Offering', price: 51, emoji: '🔴', tag: 'हनुमान कृपा', tag_en: 'Hanuman Blessings', cat: 'oil', desc: 'संकटमोचन हनुमान जी व भैरव जी हेतु', desc_en: 'Devotional red vermillion chola dedication for courage and protection.' },
  { id: 'item_shringar', key: 'shringar', title: 'लाल चुनरी, नारियल व 16 श्रृंगार', title_en: 'Red Chunri, Coconut & 16 Shringar', price: 101, emoji: '🧣', tag: 'शक्तिपीठ विशेष', tag_en: 'Shaktipeeth Special', cat: 'shringar', desc: 'माँ कामाख्या, वैष्णो देवी शक्तिपीठ', desc_en: 'Bridal chunri and complete sixteen adornments for the Divine Mother.' },
  { id: 'item_durva', key: 'durva', title: 'दूर्वा घास व मोदक अर्पण', title_en: 'Durva Grass & Modak Offering', price: 51, emoji: '🌱', tag: 'विघ्नहर्ता', tag_en: 'Obstacle Removal', cat: 'leaves', desc: 'सिद्धिविनायक श्री गणेश विघ्नहर्ता', desc_en: 'Sacred green blades and sweet modaks for Lord Ganesha.' },
  { id: 'item_makhan', key: 'makhan', title: 'तुलसी दल व माखन-मिश्री', title_en: 'Tulsi Leaves & Makhan Mishri', price: 51, emoji: '🌿', tag: 'माखन भोग', tag_en: 'Makhan Bhog', cat: 'bhog', desc: 'बांके बिहारी, द्वारकाधीश, रामलला हेतु', desc_en: 'Fresh churned butter and auspicious tulsi leaves for Lord Krishna.' },
  { id: 'item_bhog', key: 'bhog', title: 'विशेष महाभोग थाली / पंचमेवा प्रसाद', title_en: 'Special Mahabhog & Dry Fruit Prasad', price: 151, emoji: '🍛', tag: 'अन्नपूर्णा', tag_en: 'Annapurna Prasad', cat: 'bhog', desc: 'संपूर्ण तृप्ति व अन्नपूर्णा आशीर्वाद', desc_en: 'Rich royal sanctum food offering prepared in holy ghee.' },
  { id: 'item_dhwaja', key: 'dhwaja', title: 'केसरिया धर्म ध्वजा', title_en: 'Saffron Dharma Dhwaja Flag', price: 51, emoji: '🚩', tag: 'धर्म रक्षा', tag_en: 'Dharma Flag', cat: 'shringar', desc: 'विजय, धर्म रक्षा व कीर्ति', desc_en: 'Sacred saffron temple flag hoisted in devotee’s name.' },
  { id: 'item_vastra', key: 'vastra', title: 'पीतांबर / पवित्र वस्त्र अर्पण', title_en: 'Pitambar / Sacred Silk Attire', price: 101, emoji: '🧵', tag: 'दिव्य वस्त्र', tag_en: 'Divine Attire', cat: 'shringar', desc: 'परम पावन वस्त्र अर्पण', desc_en: 'Sanctified silk cloth offered to the deity.' },
];

const ITEMS_PREVIEW = 6;

const ITEM_FILTER_TABS = [
  { id: 'all', label_hi: 'सभी सामग्रियां', label_en: 'All Offerings' },
  { id: 'leaves', label_hi: 'पत्र व पुष्प', label_en: 'Leaves & Flowers' },
  { id: 'abhishek', label_hi: 'अभिषेक व जल', label_en: 'Abhishek & Water' },
  { id: 'diya', label_hi: 'दीप व धूप', label_en: 'Lamp & Incense' },
  { id: 'oil', label_hi: 'तेल व सिंदूर', label_en: 'Oil & Sindoor' },
  { id: 'shringar', label_hi: 'श्रृंगार व वस्त्र', label_en: 'Shringar & Attire' },
  { id: 'bhog', label_hi: 'भोग व नैवेद्य', label_en: 'Bhog & Sweets' },
];

const FALLBACK_TEMPLES = {
  'mahakaleshwar-ujjain': {
    name: 'श्री महाकालेश्वर ज्योतिर्लिंग, उज्जैन',
    deity: 'भगवान शिव (महाकाल)',
    city: 'उज्जैन',
    state: 'मध्य प्रदेश',
    description: 'द्वादश ज्योतिर्लिंगों में एकमात्र दक्षिणमुखी स्वयंभू ज्योतिर्लिंग। यहाँ की भस्म आरती एवं पावन रुद्राभिषेक से अकाल मृत्यु का भय दूर होता है और जीवन में सुख-समृद्धि आती है।',
    live_status: 'बुकिंग उपलब्ध',
    aarti_timings: [
      { name: 'भस्म आरती', time: 'प्रातः 04:00 AM' },
      { name: 'श्रृंगार आरती', time: 'प्रातः 07:30 AM' },
      { name: 'संध्या आरती', time: 'सायं 07:00 PM' },
      { name: 'शयन आरती', time: 'रात्रि 10:30 PM' }
    ],
    priests: [
      { name: 'पंडित राधेश्याम शर्मा', role: 'मुख्य पुजारी', exp: '25 वर्ष अनुभव' },
      { name: 'आचार्य विष्णुदत्त द्विवेदी', role: 'वैदिक कर्मकांडी', exp: '18 वर्ष अनुभव' }
    ]
  },
  'kashi-vishwanath-varanasi': {
    name: 'श्री काशी विश्वनाथ धाम, वाराणसी',
    deity: 'भगवान शिव (विश्वेश्वर)',
    city: 'वाराणसी',
    state: 'उत्तर प्रदेश',
    description: 'द्वादश ज्योतिर्लिंगों में प्रधान मोक्षदायिनी नगरी काशी के अधिपति भगवान विश्वनाथ। यहाँ गंगाजल व बिल्वपत्र अर्पण से मनुष्य जन्म-मरण के बंधन से मुक्त होता है।',
    live_status: 'बुकिंग उपलब्ध',
    aarti_timings: [
      { name: 'मंगला आरती', time: 'प्रातः 03:00 AM' },
      { name: 'भोग आरती', time: 'दोपहर 11:30 AM' },
      { name: 'सप्तर्षि आरती', time: 'सायं 07:00 PM' }
    ]
  },
  'shani-shingnapur': {
    name: 'श्री शनि शिंगणापुर धाम, महाराष्ट्र',
    deity: 'भगवान शनि देव',
    city: 'शिंगणापुर',
    state: 'महाराष्ट्र',
    description: 'विश्व प्रसिद्ध स्वयंभू शनि देव स्थान जहाँ शिला रूप में शनि देव विराजमान हैं। शुद्ध सरसों का तेल व काले तिल अर्पित करने से साढ़ेसाती, ढैय्या एवं ग्रह कष्टों से तत्काल शांति मिलती है।',
    live_status: 'बुकिंग उपलब्ध'
  },
  'kamakhya-devi-assam': {
    name: 'माँ कामाख्या शक्तिपीठ, गुवाहाटी',
    deity: 'भगवती कामाख्या',
    city: 'गुवाहाटी',
    state: 'असम',
    description: '51 शक्तिपीठों में सर्वोच्च तांत्रिक महापीठ। यहाँ माता के चरणों में लाल चुनरी, नारियल व 16 श्रृंगार अर्पित करने से अखंड सौभाग्य, मनोकामना सिद्धि एवं सर्वबाधा मुक्ति होती है।',
    live_status: 'बुकिंग उपलब्ध'
  },
  'siddhivinayak-mumbai': {
    name: 'श्री सिद्धिविनायक मंदिर, मुंबई',
    deity: 'भगवान श्री गणेश',
    city: 'मुंबई',
    state: 'महाराष्ट्र',
    description: 'विघ्नहर्ता भगवान श्री गणेश का परम सिद्ध व जाग्रत धाम। यहाँ दूर्वा दल व मोदक अर्पित करने से सभी कार्य निर्विघ्न सिद्ध होते हैं।',
    live_status: 'बुकिंग उपलब्ध'
  }
};

function NotFound({ isHi }) {
  return (
    <StateBlock icon="temple" title={isHi ? 'मंदिर नहीं मिला' : 'Temple not found'} text={isHi ? 'यह लिंक पुराना या गलत हो सकता है।' : 'This link may be old or incorrect.'}>
      <Button to="/mandir-seva" icon="chevronLeft">{isHi ? 'सभी मंदिर देखें' : 'See all temples'}</Button>
    </StateBlock>
  );
}

export default function TempleDetailPage() {
  const { slug } = useParams();
  const lang = useLang();
  const { data: temple, loading, error, retry } = useRequest(slug ? `/temples/${encodeURIComponent(slug)}?lang=${lang}` : '/temples/none', [slug, lang]);
  
  const [booking, setBooking] = useState(null); // { offering } or { pkg } or { combo } or { basket }
  const [showMore, setShowMore] = useState(false);
  const [basket, setBasket] = useState({}); // item_id -> quantity
  const [activeItemFilter, setActiveItemFilter] = useState('all');
  const [showAllItems, setShowAllItems] = useState(false);

  const effectiveTemple = useMemo(() => {
    let t = null;
    if (temple && temple.name) t = { ...temple };
    else if (slug && FALLBACK_TEMPLES[slug]) t = { ...FALLBACK_TEMPLES[slug], slug, offerings: [] };
    if (!t) return null;

    const fb = (slug && FALLBACK_TEMPLES[slug]) || {};
    if (!t.aarti_timings || !t.aarti_timings.length) {
      t.aarti_timings = fb.aarti_timings || DEFAULT_AARTIS;
    }
    if (!t.history_significance) {
      t.history_significance = fb.history_significance || (HISTORY_EN[slug] ? 'सनातन धर्म के प्राचीनतम पावन तीर्थस्थलों में से एक। यहाँ की पावन पूजा एवं अर्पण से मनोवांछित फल की प्राप्ति होती है।' : '');
    }
    return t;
  }, [temple, slug]);

  useEffect(() => { 
    window.scrollTo({ top: 0 }); 
    setBooking(null); 
    setShowMore(false);
    setBasket({});
  }, [slug]);

  useEffect(() => {
    if (effectiveTemple && effectiveTemple.name) document.title = `${effectiveTemple.name} – Mandir Seva | Astro Jyotish`;
  }, [effectiveTemple]);


  const isHi = lang === 'hi';

  const combos = useMemo(() => {
    return (effectiveTemple && effectiveTemple.combos && effectiveTemple.combos.length) ? effectiveTemple.combos : FALLBACK_COMBOS;
  }, [effectiveTemple]);

  const availableItems = useMemo(() => {
    const raw = (effectiveTemple && effectiveTemple.items && effectiveTemple.items.length) ? effectiveTemple.items : FALLBACK_ITEMS;
    return raw.filter(
      (o) => !o.title.toLowerCase().includes('matchbox') && !o.title.toLowerCase().includes('माचिस')
    );
  }, [effectiveTemple]);

  const filteredItems = useMemo(() => {
    if (activeItemFilter === 'all') return availableItems;
    return availableItems.filter((it) => {
      if (it.cat === activeItemFilter) return true;
      const t = it.title.toLowerCase();
      if (activeItemFilter === 'leaves' && (t.includes('बेलपत्र') || t.includes('पुष्प') || t.includes('माला') || t.includes('तुलसी') || t.includes('दूर्वा') || t.includes('फूल'))) return true;
      if (activeItemFilter === 'abhishek' && (t.includes('गंगाजल') || t.includes('दूध') || t.includes('पंचामृत') || t.includes('भस्म'))) return true;
      if (activeItemFilter === 'diya' && (t.includes('दीप') || t.includes('धूप') || t.includes('अगरबत्ती') || t.includes('कपूर'))) return true;
      if (activeItemFilter === 'oil' && (t.includes('तेल') || t.includes('तिल') || t.includes('सिंदूर') || t.includes('चोला'))) return true;
      if (activeItemFilter === 'shringar' && (t.includes('श्रृंगार') || t.includes('चुनरी') || t.includes('वस्त्र') || t.includes('ध्वजा') || t.includes('पीतांबर'))) return true;
      if (activeItemFilter === 'bhog' && (t.includes('भोग') || t.includes('मोदक') || t.includes('माखन') || t.includes('लड्डू') || t.includes('मिश्री') || t.includes('नारियल'))) return true;
      return false;
    });
  }, [availableItems, activeItemFilter]);

  const setItemQty = (id, q) => {
    setBasket((prev) => {
      const next = { ...prev };
      if (q <= 0) delete next[id];
      else next[id] = q;
      return next;
    });
  };

  const selectedBasketList = useMemo(() => {
    return Object.entries(basket)
      .map(([id, quantity]) => {
        const found = availableItems.find((it) => (it.id === id || it.key === id || it.title === id));
        if (!found) return null;
        return { ...found, quantity };
      })
      .filter(Boolean);
  }, [basket, availableItems]);

  const totalBasketPrice = useMemo(() => {
    return selectedBasketList.reduce((sum, it) => sum + (it.price * it.quantity), 0);
  }, [selectedBasketList]);

  const totalBasketCount = useMemo(() => {
    return selectedBasketList.reduce((sum, it) => sum + it.quantity, 0);
  }, [selectedBasketList]);

  const [thaliRef, thalisShown] = useInView();
  const [itemsRef, itemsShown] = useInView({ threshold: 0.08 });

  // /chadhava, /puja and similar paths without a slug have no temple to show.
  if (!slug) return <Navigate to="/mandir-seva" replace />;
  if (loading && !effectiveTemple) return <StateBlock loading text={isHi ? 'लोड हो रहा है…' : 'Loading…'} />;
  if (error && error.status === 404 && !effectiveTemple) return <NotFound isHi={isHi} />;
  if (error && !effectiveTemple) {
    return (
      <StateBlock icon="alert" title={isHi ? 'कुछ गड़बड़ हुई' : 'Something went wrong'} text={error.message}>
        <Button onClick={retry} icon="sparkle">{isHi ? 'पुनः प्रयास करें' : 'Try again'}</Button>
      </StateBlock>
    );
  }
  if (!effectiveTemple) return <NotFound isHi={isHi} />;

  const live = LIVE_EN[effectiveTemple.live_status] && lang === 'en' ? LIVE_EN[effectiveTemple.live_status] : effectiveTemple.live_status;
  const aarti = effectiveTemple.aarti_timings || DEFAULT_AARTIS;
  const historyText = lang === 'en'
    ? (HISTORY_EN[slug] || effectiveTemple.history_significance_en || effectiveTemple.history_significance)
    : effectiveTemple.history_significance;
  const bookBasket = () => setBooking({
    basket: {
      items: selectedBasketList,
      total: totalBasketPrice,
      title: isHi ? `मंदिर चढ़ावा (${totalBasketCount} पवित्र सामग्रियां)` : `Temple Offering (${totalBasketCount} sacred items)`,
    },
  });
  const goOfferings = (e) => { e.preventDefault(); document.getElementById('temple-offerings')?.scrollIntoView({ behavior: 'smooth' }); };
  const sideCard = 'rounded-[24px] border border-cream-line bg-white p-5 shadow-[0_18px_40px_-32px_rgba(24,62,17,0.55)] sm:p-6';
  const sideTitle = '!m-0 !mb-4 flex items-center gap-2.5 font-serif !text-[20px] !font-bold !text-leaf-900';
  const sideIcon = 'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[linear-gradient(160deg,#FFF9E6,#FBEFC9)] text-honey-700 ring-1 ring-honey-200';

  return (
    <div className="ui-v2 w-full overflow-x-clip bg-cream pb-28" lang={lang}>
      <DetailHero
        image={`/assets/img/temples/${slug}.webp`}
        fallback={`/assets/img/temples/${slug}.jpg`}
        alt={effectiveTemple.name}
        chip={effectiveTemple.deity}
        title={effectiveTemple.name}
        meta={[
          ['globe', [effectiveTemple.city, effectiveTemple.state].filter(Boolean).join(', ')],
          live ? ['check', live, 'good'] : ['check', ''],
        ]}
        desc={effectiveTemple.description}
        badges={[
          ['play', isHi ? 'WhatsApp वीडियो' : 'WhatsApp video', isHi ? 'रिकॉर्डेड प्रमाण' : 'Recorded proof'],
          ['user', isHi ? 'वैदिक संकल्प' : 'Vedic sankalp', isHi ? 'आपके नाम-गोत्र से' : 'In your name & gotra'],
          ['gift', isHi ? 'घर पर प्रसाद' : 'Prasad home', isHi ? 'पवित्र प्रसाद किट' : 'Sacred prasad box'],
        ]}
      >
        <Button href="#temple-offerings" onClick={goOfferings} size="lg" icon="diya" arrow className="w-full sm:w-auto">{isHi ? 'चढ़ावा चुनें' : 'Choose an offering'}</Button>
      </DetailHero>

      <div className={`${container} mt-2 grid gap-6 lg:mt-4 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start lg:gap-8`}>
        <div id="temple-offerings" className="min-w-0 scroll-mt-24 space-y-6">
          {/* about the temple: first thing a visitor reads */}
          {historyText && (
            <section className="relative isolate overflow-hidden rounded-[26px] border border-honey-200 bg-[linear-gradient(135deg,#FFFDF5_0%,#FBF4DE_100%)] p-5 shadow-[0_18px_40px_-32px_rgba(185,139,39,0.8)] sm:p-7" translate="no">
              <svg viewBox="0 0 100 100" className="pointer-events-none absolute -right-10 -top-10 -z-10 h-48 w-48 text-honey-300/60 motion-safe:animate-[spinSlow_60s_linear_infinite]" fill="none" stroke="currentColor" aria-hidden="true">
                <circle cx="50" cy="50" r="34" strokeWidth="0.7" /><circle cx="50" cy="50" r="44" strokeWidth="0.5" strokeDasharray="2 3" />
                {Array.from({ length: 16 }, (_, i) => <path key={i} d="M50 6v8" strokeWidth="0.8" transform={`rotate(${i * 22.5} 50 50)`} />)}
              </svg>
              <div className="flex items-start gap-4">
                <span className="hidden h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[linear-gradient(180deg,#6DB032,#4C8008)] text-white shadow-[0_12px_24px_-12px_rgba(76,128,8,0.9)] sm:flex"><Icon name="temple" className="h-7 w-7" strokeWidth={1.8} /></span>
                <div className="min-w-0 flex-1">
                  <p className="m-0 mb-1 flex items-center gap-1.5 text-[13px] font-bold uppercase tracking-[0.08em] text-honey-700 [&:lang(hi)]:tracking-normal"><Icon name="sparkle" className="h-3.5 w-3.5" strokeWidth={2} />{isHi ? 'मंदिर के बारे में' : 'About the temple'}</p>
                  <h2 className="!m-0 font-serif !text-[23px] !font-bold !leading-tight !text-leaf-900 sm:!text-[27px]">{isHi ? 'मंदिर का महात्म्य' : 'History & significance'}</h2>
                  <p className={`m-0 mt-3 text-[15.5px] leading-[1.75] text-stone-700 sm:text-[16.5px] ${showMore ? '' : 'line-clamp-4 sm:line-clamp-3'}`}>{historyText}</p>
                  {historyText.length > 180 && (
                    <button type="button" onClick={() => setShowMore((v) => !v)} aria-expanded={showMore} className="mt-2 flex cursor-pointer items-center gap-1 border-0 bg-transparent p-0 text-[15px] font-bold text-leaf-700 hover:text-leaf-900">
                      {showMore ? (isHi ? 'कम दिखाएं' : 'Show less') : (isHi ? 'और पढ़ें' : 'Read more')}
                      <Icon name="chevron" className={`h-4 w-4 transition ${showMore ? 'rotate-180' : ''}`} strokeWidth={2.2} />
                    </button>
                  )}
                  <ul className="m-0 mt-4 flex list-none flex-wrap gap-2 p-0">
                    {[['lotus', effectiveTemple.deity], ['globe', [effectiveTemple.city, effectiveTemple.state].filter(Boolean).join(', ')], ['diya', aarti.length ? (isHi ? `${aarti.length} दैनिक आरती` : `${aarti.length} daily aartis`) : '']].filter(([, t]) => t).map(([ic, t]) => (
                      <li key={t} className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-[13.5px] font-semibold text-leaf-800 ring-1 ring-inset ring-honey-200"><Icon name={ic} className="h-4 w-4 text-honey-600" strokeWidth={2} />{t}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>
          )}

          {/* ready thalis */}
          <SectionCard
            kicker={isHi ? 'लोकप्रिय' : 'Most chosen'}
            title={isHi ? 'तैयार चढ़ावा थाली' : 'Ready offering thalis'}
            sub={isHi ? 'अलग-अलग सामग्री नहीं चुननी? ये पूरी थालियां गर्भगृह में अर्पित होती हैं।' : "Don't want to pick items one by one? These complete thalis are offered in the sanctum."}
          >
            {/* phones: swipe through the thalis; tablets and up: three columns */}
            <div ref={thaliRef} className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-4 pt-4 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-3 md:gap-4 md:overflow-visible md:px-0 md:pb-0 [&::-webkit-scrollbar]:hidden">
              {combos.map((c, i) => {
                const title = lang === 'en' && c.title_en ? c.title_en : c.title;
                const desc = lang === 'en' && c.desc_en ? c.desc_en : c.description;
                const tag = lang === 'en' && c.tag_en ? c.tag_en : c.tag;
                const itemsList = lang === 'en' && c.items_included_en ? c.items_included_en : c.items_included;
                const featured = i === 1;
                return (
                  <article
                    key={c.id || c.title}
                    style={{ animationDelay: `${i * 140}ms` }}
                    className={`group relative isolate flex w-[78%] max-w-[320px] shrink-0 snap-center flex-col rounded-[24px] border p-4 pt-5 transition-[transform,box-shadow,border-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-2 hover:scale-[1.02] sm:w-[46%] sm:p-5 sm:pt-6 md:w-auto md:max-w-none ${thalisShown ? 'motion-safe:animate-[riseIn_0.8s_cubic-bezier(0.22,1,0.36,1)_backwards]' : 'opacity-0'} ${featured ? 'border-leaf-700 bg-[radial-gradient(120%_90%_at_100%_0%,#3E7A1E_0%,#1F4A12_55%,#173A0E_100%)] text-white shadow-[0_30px_50px_-28px_rgba(24,62,17,0.9)] md:-translate-y-2 md:hover:-translate-y-4' : 'border-cream-line bg-[linear-gradient(180deg,#FFFFFF,#FDF8EA)] shadow-[0_18px_36px_-30px_rgba(24,62,17,0.6)] hover:border-honey-300 hover:shadow-[0_26px_44px_-28px_rgba(185,139,39,0.8)]'}`}
                  >
                    {featured && <span aria-hidden="true" className="pointer-events-none absolute inset-0 -z-20 rounded-[24px] motion-safe:animate-[glowPulse_3.2s_ease-in-out_1s_infinite]" />}
                    {tag && (
                      <span className={`absolute -top-3 left-4 max-w-[calc(100%-2rem)] truncate rounded-full px-3 py-1 text-[12.5px] font-bold shadow-sm ${featured ? 'bg-gradient-to-r from-honey-200 to-honey-300 text-leaf-900' : 'bg-white text-honey-700 ring-1 ring-honey-200'}`}>{tag}</span>
                    )}
                    <span aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-[24px]">
                      <span className="absolute inset-y-0 -left-[70%] w-[50%] -skew-x-[20deg] bg-gradient-to-r from-transparent via-white/25 to-transparent transition-[left] duration-1000 group-hover:left-[130%]" />
                    </span>
                    <div className="flex items-center gap-3">
                      <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-[26px] ring-1 transition duration-500 group-hover:-rotate-6 group-hover:scale-110 ${featured ? 'bg-white/10 ring-white/20 motion-safe:animate-[floatY_4s_ease-in-out_infinite]' : 'bg-[linear-gradient(160deg,#FFF9E6,#FBEFC9)] ring-honey-200'}`} aria-hidden="true">{c.emoji}</span>
                      <h3 className={`!m-0 line-clamp-2 font-serif !text-[18px] !font-bold !leading-snug sm:!text-[19px] ${featured ? '!text-white' : '!text-leaf-900'}`}>{title}</h3>
                    </div>
                    <p className={`m-0 mt-3 line-clamp-2 text-[14px] leading-relaxed ${featured ? 'text-white/75' : 'text-stone-600'}`}>{desc}</p>
                    {itemsList && (
                      <ul className="m-0 mt-3 flex list-none flex-wrap gap-1.5 p-0">
                        {itemsList.map((it, idx) => (
                          <li key={idx} className={`rounded-full px-2.5 py-1 text-[12.5px] font-medium ${featured ? 'bg-white/10 text-white/90 ring-1 ring-inset ring-white/15' : 'bg-leaf-50 text-leaf-800 ring-1 ring-inset ring-leaf-100'}`}>
                            {lang === 'en' ? (ITEM_NAME_EN[it] || it) : it}
                          </li>
                        ))}
                      </ul>
                    )}
                    <span className="min-h-4 flex-1" aria-hidden="true" />
                    <div className={`flex items-center justify-between gap-3 rounded-2xl p-2 pl-3.5 ${featured ? 'bg-white/10 ring-1 ring-inset ring-white/15' : 'bg-white ring-1 ring-inset ring-cream-line'}`}>
                      <div>
                        <span className={`block text-[12px] font-medium ${featured ? 'text-white/70' : 'text-stone-500'}`}>{isHi ? 'दक्षिणा' : 'Dakshina'}</span>
                        <span className={`font-serif text-[23px] font-bold leading-none ${featured ? 'text-honey-200' : 'text-leaf-800'}`}>{money(c.price)}</span>
                      </div>
                      <Button onClick={() => setBooking({ combo: c })} variant={featured ? 'gold' : 'primary'} arrow className="shrink-0 !px-4">{isHi ? 'अर्पित करें' : 'Offer'}</Button>
                    </div>
                  </article>
                );
              })}
            </div>
          </SectionCard>

          {/* custom basket */}
          <SectionCard
            kicker={isHi ? 'अपनी पसंद से' : 'Build your own'}
            title={isHi ? 'अपनी सामग्री चुनें' : 'Pick your own offerings'}
            sub={isHi ? 'एक या कई सामग्री जोड़ें: बेलपत्र, गंगाजल, भस्म, घी दीपक, भोग और भी।' : 'Add one or many: bilva leaves, Gangajal, bhasma, ghee lamp, bhog and more.'}
            aside={(
              <label className="relative flex w-full items-center sm:w-auto">
                <span className="sr-only">{isHi ? 'श्रेणी' : 'Category'}</span>
                <Icon name="grid" className="pointer-events-none absolute left-4 h-[18px] w-[18px] text-leaf-600" strokeWidth={2} />
                <select
                  value={activeItemFilter}
                  onChange={(e) => { setActiveItemFilter(e.target.value); setShowAllItems(false); }}
                  className="h-12 w-full cursor-pointer appearance-none rounded-full border border-cream-line bg-white pl-11 pr-11 text-[15px] font-semibold text-leaf-900 outline-none transition hover:border-leaf-300 focus:border-leaf-400 focus:ring-4 focus:ring-leaf-100 focus-visible:!outline-none sm:w-[240px]"
                >
                  {ITEM_FILTER_TABS.map((tab) => <option key={tab.id} value={tab.id}>{isHi ? tab.label_hi : tab.label_en}</option>)}
                </select>
                <Icon name="chevron" className="pointer-events-none absolute right-4 h-4 w-4 text-stone-500" strokeWidth={2.2} />
              </label>
            )}
          >
            {filteredItems.length ? (
              <div ref={itemsRef} className="grid grid-cols-2 gap-3 sm:gap-3.5 xl:grid-cols-3">
                {(showAllItems ? filteredItems : filteredItems.slice(0, ITEMS_PREVIEW)).map((item, idx) => {
                  const itemId = item.id || item.key || item.title;
                  return (
                    <OfferingTile
                      key={itemId}
                      isHi={isHi}
                      index={idx}
                      shown={itemsShown}
                      emoji={item.emoji}
                      title={lang === 'en' && item.title_en ? item.title_en : item.title}
                      tag={lang === 'en' && item.tag_en ? item.tag_en : item.tag}
                      desc={lang === 'en' && item.desc_en ? item.desc_en : (item.desc || item.description)}
                      price={money(item.price)}
                      q={basket[itemId] || 0}
                      onChange={(n) => setItemQty(itemId, n)}
                    />
                  );
                })}
              </div>
            ) : null}
            {filteredItems.length > ITEMS_PREVIEW && (
              <div className="mt-5 flex justify-center">
                <Button variant="gold" onClick={() => setShowAllItems((v) => !v)} icon={showAllItems ? undefined : 'plus'} className="w-full sm:w-auto">
                  {showAllItems ? (isHi ? 'कम दिखाएं' : 'Show fewer') : (isHi ? `सभी ${filteredItems.length} सामग्री देखें` : `Show all ${filteredItems.length} offerings`)}
                </Button>
              </div>
            )}
            {!filteredItems.length && (
              <p className="m-0 rounded-2xl bg-cream/70 p-6 text-center text-[15px] text-stone-600">{isHi ? 'इस श्रेणी में अभी कोई सामग्री नहीं है।' : 'Nothing in this category yet.'}</p>
            )}
          </SectionCard>

          {(effectiveTemple.packages || []).length > 0 && (
            <SectionCard aria-label="Packages" kicker={isHi ? 'पैकेज' : 'Packages'} title={isHi ? 'मासिक एवं विशेष पैकेज' : 'Monthly & special packages'}>
              <div className="grid gap-4 sm:grid-cols-2">
                {effectiveTemple.packages.map((pk) => (
                  <article key={pk.slug} className="flex flex-col rounded-[20px] border border-honey-200 bg-[linear-gradient(180deg,#FFFDF5,#FBF3DC)] p-5 transition duration-300 hover:-translate-y-1 hover:shadow-[0_22px_40px_-28px_rgba(185,139,39,0.9)]">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="!m-0 font-serif !text-[19px] !font-bold !text-leaf-900" translate="no">{pk.title}</h3>
                      {pk.discount_percent > 0 && <span className="shrink-0 rounded-full bg-leaf-600 px-2.5 py-1 text-[12.5px] font-bold text-white">{pk.discount_percent}% {isHi ? 'छूट' : 'off'}</span>}
                    </div>
                    {pk.description && <p className="m-0 mt-2 text-[14.5px] leading-relaxed text-stone-600" translate="no">{pk.description}</p>}
                    <p className="m-0 mt-2 flex items-center gap-1.5 text-[14px] font-semibold text-leaf-700"><Icon name="calendar" className="h-4 w-4" strokeWidth={2} />{pk.sessions} {isHi ? 'सत्र' : 'sessions'}</p>
                    <div className="mt-auto flex items-end justify-between gap-3 pt-4">
                      <div>
                        {pk.list_price > pk.price && <span className="block text-[14px] text-stone-400 line-through">{money(pk.list_price)}</span>}
                        <span className="font-serif text-[24px] font-bold leading-none text-leaf-800">{money(pk.price)}</span>
                      </div>
                      <Button size="sm" onClick={() => setBooking({ pkg: pk })} arrow>{isHi ? 'पैकेज लें' : 'Choose'}</Button>
                    </div>
                  </article>
                ))}
              </div>
            </SectionCard>
          )}
        </div>

        <aside className="space-y-5 lg:sticky lg:top-24">
          {/* basket */}
          <div className={`${sideCard} hidden lg:block`} translate="no">
            <h3 className={`${sideTitle} justify-between`}>
              <span className="flex items-center gap-2.5"><span className={sideIcon}><Icon name="bag" className="h-[18px] w-[18px]" strokeWidth={2} /></span>{isHi ? 'आपकी चढ़ावा टोकरी' : 'Your offering basket'}</span>
              {totalBasketCount > 0 && <span className="rounded-full bg-leaf-600 px-2.5 py-0.5 font-sans text-[13px] font-bold text-white">{totalBasketCount}</span>}
            </h3>
            {totalBasketCount === 0 ? (
              <>
                <p className="m-0 text-[14.5px] leading-relaxed text-stone-600">{isHi ? 'तैयार थाली चुनें या अपनी पसंद की सामग्री जोड़ें।' : 'Pick a ready thali or add the items you want.'}</p>
                <div className="mt-4 space-y-2">
                  {combos.slice(0, 2).map((c) => (
                    <button key={c.id || c.slug} type="button" onClick={() => setBooking({ combo: c })} className="group flex w-full cursor-pointer items-center gap-3 rounded-2xl border border-cream-line bg-cream/50 p-3 text-left transition hover:border-honey-300 hover:bg-white">
                      <span className="text-[22px]" aria-hidden="true">{c.emoji || '🪔'}</span>
                      <span className="min-w-0 flex-1 truncate text-[14.5px] font-semibold text-leaf-900">{lang === 'en' && c.title_en ? c.title_en : c.title}</span>
                      <span className="shrink-0 text-[14.5px] font-bold text-leaf-800">{money(c.price)}</span>
                      <Icon name="arrow" className="h-4 w-4 shrink-0 text-leaf-600 transition group-hover:translate-x-0.5" strokeWidth={2.2} />
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <>
                <ul className="m-0 max-h-56 list-none space-y-1 overflow-y-auto p-0 pr-1 [scrollbar-width:thin]">
                  {selectedBasketList.map((it) => {
                    const itemTitle = lang === 'en' && it.title_en ? it.title_en : it.title;
                    return (
                      <li key={it.id || it.key} className="flex items-center justify-between gap-2 border-b border-cream-line py-2 text-[14.5px] last:border-0">
                        <span className="flex min-w-0 items-center gap-2"><span aria-hidden="true">{it.emoji || '🪔'}</span><span className="truncate font-medium text-stone-800" title={itemTitle}>{itemTitle}</span></span>
                        <span className="flex shrink-0 items-center gap-2"><span className="text-stone-500">×{it.quantity}</span><b className="text-leaf-800">{money(it.price * it.quantity)}</b></span>
                      </li>
                    );
                  })}
                </ul>
                <div className="mt-3 flex items-end justify-between border-t border-dashed border-cream-line pt-3">
                  <div>
                    <span className="block text-[13px] text-stone-500">{isHi ? 'कुल दक्षिणा' : 'Total'}</span>
                    <span className="font-serif text-[26px] font-bold leading-none text-leaf-800">{money(totalBasketPrice)}</span>
                  </div>
                  <button type="button" onClick={() => setBasket({})} className="cursor-pointer border-0 bg-transparent p-0 text-[14px] font-semibold text-stone-500 underline-offset-4 hover:text-rose-600 hover:underline">{isHi ? 'खाली करें' : 'Clear'}</button>
                </div>
                <Button onClick={bookBasket} size="lg" icon="diya" arrow className="mt-4 w-full">{isHi ? 'संकल्प करें' : 'Continue to sankalp'}</Button>
              </>
            )}
          </div>

          {aarti.length > 0 && (
            <div className={sideCard} translate="no">
              <h2 className={sideTitle}><span className={sideIcon}><Icon name="diya" className="h-[18px] w-[18px]" strokeWidth={2} /></span>{isHi ? 'दैनिक आरती समय' : 'Daily aarti timings'}</h2>
              <ul className="m-0 list-none space-y-2 p-0">
                {aarti.map((a) => (
                  <li key={a.name} className="flex items-center justify-between gap-3 rounded-xl bg-cream/60 px-3.5 py-2.5 text-[14.5px]">
                    <span className="font-medium text-stone-700">{lang === 'en' ? (AARTI_TRANSLATIONS[a.name] || a.name_en || a.name) : a.name}</span>
                    <b className="shrink-0 text-leaf-800">{lang === 'en' ? (AARTI_TRANSLATIONS[a.time] || a.time) : a.time}</b>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="rounded-[24px] bg-[radial-gradient(120%_90%_at_100%_0%,#3E7A1E_0%,#1F4A12_55%,#173A0E_100%)] p-5 text-white shadow-[0_24px_44px_-28px_rgba(24,62,17,0.9)] sm:p-6" translate="no">
            <h3 className="!m-0 !mb-4 flex items-center gap-2.5 font-serif !text-[19px] !font-bold !text-white"><Icon name="shield" className="h-5 w-5 text-honey-300" strokeWidth={2} />{isHi ? 'आपकी सेवा, पूरी पारदर्शिता से' : 'Your seva, fully transparent'}</h3>
            <ul className="m-0 list-none space-y-3 p-0">
              {[
                ['play', isHi ? 'वीडियो प्रमाण' : 'Video proof', isHi ? 'आपके नाम-गोत्र के साथ अर्पण का वीडियो।' : 'A video of the offering with your name and gotra.'],
                ['user', isHi ? 'वैदिक संकल्प' : 'Vedic sankalp', isHi ? 'आपके नाम व गोत्र से।' : 'In your name and gotra.'],
                ['gift', isHi ? 'प्रसाद घर तक' : 'Prasad at home', isHi ? 'गंगाजल, भस्म व रक्षासूत्र।' : 'Gangajal, bhasma and holy thread.'],
                ['wallet', isHi ? 'वॉलेट से भुगतान' : 'Wallet payment', isHi ? 'तुरंत रसीद।' : 'Instant receipt.'],
              ].map(([ic, t, d]) => (
                <li key={t} className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-honey-200 ring-1 ring-white/15"><Icon name={ic} className="h-[18px] w-[18px]" strokeWidth={2} /></span>
                  <span><b className="block text-[15px]">{t}</b><span className="text-[13.5px] text-white/75">{d}</span></span>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>

      {/* basket bar: always on phones/tablets once something is picked; on desktop the side card does this job */}
      {totalBasketCount > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-cream-line bg-white/95 px-4 py-3 shadow-[0_-12px_30px_-20px_rgba(24,62,17,0.5)] backdrop-blur motion-safe:animate-[sheetUp_0.35s_ease-out] lg:hidden" translate="no">
          <div className="mx-auto flex max-w-[720px] items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <span className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-leaf-50 text-leaf-700 ring-1 ring-inset ring-leaf-200">
                <Icon name="bag" className="h-5 w-5" strokeWidth={2} />
                <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-leaf-600 px-1 text-[12px] font-bold text-white">{totalBasketCount}</span>
              </span>
              <div className="min-w-0">
                <span className="block text-[13px] text-stone-500">{isHi ? 'कुल दक्षिणा' : 'Total'}</span>
                <b className="font-serif text-[21px] text-leaf-900">{money(totalBasketPrice)}</b>
              </div>
            </div>
            <Button onClick={bookBasket} icon="diya" className="shrink-0">{isHi ? 'संकल्प करें' : 'Continue'}</Button>
          </div>
        </div>
      )}

      {booking && (
        <SevaBookingDialog
          temple={temple || effectiveTemple}
          offering={booking.offering}
          pkg={booking.pkg}
          combo={booking.combo}
          basket={booking.basket}
          lang={lang}
          onClose={() => setBooking(null)}
        />
      )}
    </div>
  );
}
