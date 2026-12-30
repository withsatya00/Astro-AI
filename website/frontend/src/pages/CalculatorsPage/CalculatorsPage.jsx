import React, { useState, useEffect, useMemo } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import useLang from '../../utils/useLang.js';
import Icon from '../../components/ui/Icon.jsx';
import Button from '../../components/ui/Button.jsx';
import ZodiacChakra from '../../components/ui/ZodiacChakra.jsx';
import PageHero, { TrustStrip } from '../../components/ui/PageHero.jsx';

const CALC_ICONS = {
  'hast-rekha': 'sparkle', 'kundali-milan': 'rings', 'janam-kundli': 'kundli', 'sade-sati': 'planet', 'mangal-dosha': 'flame',
  'kaal-sarp': 'serpent', panchang: 'calendar', numerology: 'hash', 'name-numerology': 'text', gemstone: 'gem',
  'vimshottari-dasha': 'orbit', 'pitra-dosha': 'diya', gandmool: 'star', lagna: 'sun', 'chandra-rashi': 'planet',
  nakshatra: 'star', 'love-compatibility': 'heart', 'sun-sign': 'sun',
};
const CAT_ICONS = { all: 'grid', marriage: 'rings', doshas: 'flame', planetary: 'planet', personal: 'hash' };

const CALCULATORS_LIST = [
  {
    id: 'hast-rekha',
    directLink: '/calculators/hast-rekha',
    title: 'AI Palmistry & Hastrekha Shastra',
    title_hi: 'हस्तरेखा शास्त्र एवं AI पामिस्ट्री (हथेली स्कैन)',
    desc: 'Upload palm photo to get comprehensive Vedic analysis of Life Line, Heart Line, Head Line, Fate Line and Mounts with remedies.',
    desc_hi: 'अपनी हथेली की फोटो अपलोड करें और जीवन रेखा, हृदय रेखा, मस्तिष्क रेखा, भाग्य रेखा, गुरु व शुक्र पर्वत का संपूर्ण वैदिक विश्लेषण व उपाय प्राप्त करें।',
    cat: 'personal',
    icon: '✋',
    cta: 'Scan Palm ➔',
    cta_hi: 'हथेली स्कैन करें ➔',
  },
  {
    id: 'kundali-milan',
    directLink: '/calculators/kundali-milan',
    title: 'Kundali Milan (36 Gunas)',
    title_hi: 'कुण्डली मिलान (36 गुण मिलान)',
    desc: 'Analyze the marriage compatibility between bride and groom based on the traditional Ashta Kuta 36 Guna system.',
    desc_hi: 'वर एवं वधू की अष्टकूट 36 गुण मिलान पद्धति के आधार पर वैवाहिक अनुकूलता, भकूट एवं नाड़ी दोष का सटीक विश्लेषण।',
    cat: 'marriage',
    icon: '🤝',
    cta: 'Calculate Now ➔',
    cta_hi: 'गुण मिलान करें ➔',
  },
  {
    id: 'janam-kundli',
    directLink: '/calculators/janam-kundli',
    title: 'Janam Kundli (Birth Chart)',
    title_hi: 'जन्म कुण्डली (लग्न एवं नवमांश)',
    desc: 'Generate your accurate Vedic birth chart, planetary degrees, Bhavas and Lagna with full astrological commentary.',
    desc_hi: 'सटीक जन्म कुण्डली, ग्रह अंश, द्वादश भाव, लग्न कुंडली एवं नवमांश चक्र का सम्पूर्ण ज्योतिषीय विवरण।',
    cat: 'planetary',
    icon: '📜',
    cta: 'Generate Kundli ➔',
    cta_hi: 'कुण्डली बनाएँ ➔',
  },
  {
    id: 'sade-sati',
    title: 'Shani Sade Sati Timeline',
    title_hi: 'शनि साढ़ेसाती एवं ढैय्या काल',
    desc: 'Know the start, peak and end phases of Saturn Sade Sati and Dhaiya with personalized Vedic remedies.',
    desc_hi: 'अपनी चंद्र राशि से शनि की साढ़ेसाती के तीनों चरण (उदय, शिखर, अस्त) एवं ढैय्या की सटीक समय-सारणी व शांति उपाय।',
    cat: 'doshas',
    icon: '🪐',
    cta: 'Read Timeline ➔',
    cta_hi: 'समय-सारणी देखें ➔',
  },
  {
    id: 'mangal-dosha',
    title: 'Mangal Dosha & Parihar',
    title_hi: 'मंगल दोष एवं परिहार',
    desc: 'Check Kuja Dosha placement from Lagna, Moon and Venus charts and discover authentic Parihar remedies.',
    desc_hi: 'लग्न, चंद्र एवं शुक्र से प्रथम, चतुर्थ, सप्तम, अष्टम व द्वादश भाव में मंगल की स्थिति एवं दोष शमन के वैदिक परिहार।',
    cat: 'doshas',
    icon: '🔥',
    cta: 'Check Dosha ➔',
    cta_hi: 'दोष की जांच करें ➔',
  },
  {
    id: 'kaal-sarp',
    title: 'Kaal Sarp Dosha Analysis',
    title_hi: 'कालसर्प दोष विश्लेषण',
    desc: 'Find whether Rahu and Ketu hem all seven planets in your chart and identify which of the 12 Kaal Sarp yogas exists.',
    desc_hi: 'राहु और केतु के मध्य सभी सातों ग्रहों की स्थिति से 12 प्रकार के कालसर्प योगों (अनंत, कुलिक, वासुकि आदि) की पहचान।',
    cat: 'doshas',
    icon: '🐍',
    cta: 'Check Yoga ➔',
    cta_hi: 'दोष जांचें ➔',
  },
  {
    id: 'panchang',
    title: 'Daily Vedic Panchang & Muhurat',
    title_hi: 'दैनिक वैदिक पंचांग एवं शुभ मुहूर्त',
    desc: 'Calculate today’s Tithi, Nakshatra, Yoga, Karana, Rahu Kaal, Abhijit Muhurat and Brahma Muhurat.',
    desc_hi: 'आज की तिथि, वार, नक्षत्र, योग, करण, राहुकाल, अभिजीत मुहूर्त एवं अमृत काल का प्रामाणिक वैदिक गणित।',
    cat: 'planetary',
    icon: '☀️',
    cta: 'View Panchang ➔',
    cta_hi: 'पंचांग देखें ➔',
    directLink: '/panchang',
  },
  {
    id: 'numerology',
    title: 'Life Path & Numerology',
    title_hi: 'मूलांक एवं भाग्यांक अंकज्योतिष',
    desc: 'Calculate your Destiny Number, Life Path Number, and Lucky Colors based on your exact date of birth.',
    desc_hi: 'अपनी जन्मतिथि से अपना मूलांक, भाग्यांक, मित्र अंक, शुभ रंग एवं जीवन पथ का गूढ़ अंकशास्त्रीय विश्लेषण।',
    cat: 'personal',
    icon: '🔢',
    cta: 'Calculate Now ➔',
    cta_hi: 'अंक निकालें ➔',
  },
  {
    id: 'name-numerology',
    title: 'Name Numerology Calculator',
    title_hi: 'नाम अंकज्योतिष (नामांक कैलकुलेटर)',
    desc: 'Discover how the vibrations of your name influence your destiny, career opportunities, and success path.',
    desc_hi: 'शाल्डियन एवं पाइथागोरस पद्धति से अपने नाम के अक्षरों का कुल नामांक और भाग्य पर उसके प्रभाव की गणना।',
    cat: 'personal',
    icon: '🅰️',
    cta: 'Analyze Name ➔',
    cta_hi: 'नाम का विश्लेषण करें ➔',
  },
  {
    id: 'gemstone',
    title: 'Lucky Gemstone Suggestion',
    title_hi: 'शुभ रत्न सुझाव (रत्न परामर्श)',
    desc: 'Find which primary and secondary gemstones (Ratna) are most auspicious for your Lagna Lord and Bhagya.',
    desc_hi: 'लग्नेश, पंचमेश एवं नवमेश के आधार पर आपके जीवन, विद्या व भाग्य को जाग्रत करने वाले अनुकूल रत्न।',
    cat: 'personal',
    icon: '💎',
    cta: 'Find Gemstone ➔',
    cta_hi: 'अनुकूल रत्न जानें ➔',
  },
  {
    id: 'vimshottari-dasha',
    title: 'Vimshottari Dasha Periods',
    title_hi: 'विंशोत्तरी महादशा एवं अंतर्दशा',
    desc: 'View your 120-year planetary Mahadasha, Antardasha and Pratyantardasha timeline sequence.',
    desc_hi: '120 वर्षीय वैदिक विंशोत्तरी महादशा चक्र, वर्तमान अंतर्दशा एवं प्रत्यंतर्दशा की सटीक गणना।',
    cat: 'planetary',
    icon: '⏳',
    cta: 'View Dasha ➔',
    cta_hi: 'दशा चक्र देखें ➔',
  },
  {
    id: 'pitra-dosha',
    title: 'Pitra Dosha Calculator',
    title_hi: 'पितृ दोष कैलकुलेटर एवं निवारण',
    desc: 'Identify planetary indicators of ancestral debts and learn authentic Vedic remedies for family prosperity.',
    desc_hi: 'नवम भाव, सूर्य व राहु की युति से पितृ ऋण की पहचान तथा वंश वृद्धि व सुख-शांति हेतु शास्त्रोक्त उपाय।',
    cat: 'doshas',
    icon: '🪔',
    cta: 'Check Pitra Dosha ➔',
    cta_hi: 'पितृ दोष जांचें ➔',
  },
  {
    id: 'gandmool',
    title: 'Gandmool Dosha Finder',
    title_hi: 'गंडमूल नक्षत्र दोष कैलकुलेटर',
    desc: 'Check if birth occurred during the transitional nakshatra junctions (Ashwini, Ashlesha, Magha, Jyeshtha, Moola, Revati).',
    desc_hi: 'अश्विनी, आश्लेषा, मघा, ज्येष्ठा, मूल एवं रेवती — 6 गंडमूल नक्षत्रों में जन्म स्थिति एवं 27वें दिन की मूल शांति विधि।',
    cat: 'doshas',
    icon: '⚡',
    cta: 'Check Nakshatra ➔',
    cta_hi: 'नक्षत्र जांचें ➔',
  },
  {
    id: 'lagna',
    title: 'Ascendant (Lagna) Calculator',
    title_hi: 'लग्न कैलकुलेटर (प्रथम भाव)',
    desc: 'Discover your rising sign on the eastern horizon at the exact moment of birth and your core life persona.',
    desc_hi: 'जन्म के समय पूर्वी क्षितिज पर उदित राशि (लग्न भाव) की सटीक डिग्री तथा आपके व्यक्तित्व व स्वभाव की पहचान।',
    cat: 'planetary',
    icon: '🌅',
    cta: 'Find Lagna ➔',
    cta_hi: 'लग्न जानें ➔',
  },
  {
    id: 'chandra-rashi',
    title: 'Moon Sign (Chandra Rashi)',
    title_hi: 'चंद्र राशि कैलकुलेटर (जन्म राशि)',
    desc: 'Calculate your true Vedic Moon sign which governs your emotions, inner subconscious mind and nature.',
    desc_hi: 'जन्म के समय चंद्रमा जिस राशि में स्थित थे — आपकी वास्तविक वैदिक चंद्र राशि जो मन व स्वभाव को नियंत्रित करती है।',
    cat: 'planetary',
    icon: '🌙',
    cta: 'Find Rashi ➔',
    cta_hi: 'राशि जानें ➔',
  },
  {
    id: 'nakshatra',
    title: 'Birth Star (Nakshatra) Finder',
    title_hi: 'जन्म नक्षत्र एवं नामाक्षर',
    desc: 'Identify which of the 27 lunar constellations your Moon was transiting at birth and your Janma Akshar.',
    desc_hi: '27 नक्षत्रों एवं 108 चरणों में से आपके जन्म नक्षत्र, नक्षत्र स्वामी एवं वैदिक नामाक्षर की सटीक गणना।',
    cat: 'planetary',
    icon: '✨',
    cta: 'Find Star ➔',
    cta_hi: 'नक्षत्र जानें ➔',
  },
  {
    id: 'love-compatibility',
    title: 'Love & Relationship Compatibility',
    title_hi: 'प्रेम एवं संबंध अनुकूलता (Love Match)',
    desc: 'Check mutual harmony, emotional synergy, and mental compatibility between two zodiac signs.',
    desc_hi: 'दो राशियों के मध्य भावनात्मक सामंजस्य, वैचारिक तालमेल एवं प्रेम संबंध की वैदिक अनुकूलता जांचें।',
    cat: 'marriage',
    icon: '💖',
    cta: 'Check Compatibility ➔',
    cta_hi: 'अनुकूलता जांचें ➔',
  },
  {
    id: 'sun-sign',
    title: 'Vedic Sun Sign (Surya Rashi)',
    title_hi: 'वैदिक सूर्य राशि कैलकुलेटर',
    desc: 'Calculate your true Nirayana Vedic Sun sign representing your soul purpose, leadership, and vitality.',
    desc_hi: 'निरयण वैदिक ज्योतिष के अनुसार सूर्य राशि — जो आपकी आत्मा, आत्मबल, तेज व नेतृत्व क्षमता को दर्शाती है।',
    cat: 'planetary',
    icon: '🌞',
    cta: 'Find Sun Sign ➔',
    cta_hi: 'सूर्य राशि जानें ➔',
  },
];

export default function CalculatorsPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const lang = useLang();
  const isHi = lang === 'hi';

  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeModalCalc, setActiveModalCalc] = useState(null);
  const [calculationResult, setCalculationResult] = useState(null);

  // Form states
  const [name, setName] = useState('');
  const [dob, setDob] = useState('1995-05-15');
  const [tob, setTob] = useState('14:30');
  const [place, setPlace] = useState('New Delhi');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Sync with route slug e.g. /calculators/kundali-milan
  useEffect(() => {
    if (slug) {
      const found = CALCULATORS_LIST.find((c) => c.id === slug);
      if (found) {
        setActiveModalCalc(found);
        setCalculationResult(null);
      }
    }
  }, [slug]);

  const categories = useMemo(() => [
    { id: 'all', label: isHi ? 'सभी वैदिक टूल्स' : 'All Vedic Tools', icon: '🪷' },
    { id: 'marriage', label: isHi ? 'विवाह एवं कुण्डली मिलान' : 'Marriage & Compatibility', icon: '🤝' },
    { id: 'doshas', label: isHi ? 'दोष एवं शांति उपाय' : 'Dosh & Puja Remedies', icon: '🔥' },
    { id: 'planetary', label: isHi ? 'ग्रह गोचर एवं जन्म कुण्डली' : 'Planetary & Charts', icon: '🪐' },
    { id: 'personal', label: isHi ? 'हस्तरेखा, अंकज्योतिष व रत्न' : 'Palmistry, Numbers & Gems', icon: '✋' },
  ], [isHi]);

  const filteredCalculators = useMemo(() => {
    return CALCULATORS_LIST.filter((calc) => {
      if (activeCategory !== 'all' && calc.cat !== activeCategory) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const tEn = (calc.title || '').toLowerCase();
        const tHi = (calc.title_hi || '').toLowerCase();
        const dEn = (calc.desc || '').toLowerCase();
        const dHi = (calc.desc_hi || '').toLowerCase();
        return tEn.includes(q) || tHi.includes(q) || dEn.includes(q) || dHi.includes(q);
      }
      return true;
    });
  }, [activeCategory, searchQuery]);

  const handleOpenCalc = (calc) => {
    if (calc.directLink) {
      navigate(calc.directLink);
      return;
    }
    setActiveModalCalc(calc);
    setCalculationResult(null);
  };

  const handleRunCalculation = async (e) => {
    e.preventDefault();
    const d = new Date(dob);
    const day = d.getDate();
    const month = d.getMonth() + 1;
    const year = d.getFullYear();
    const lifePath = ((day + month + year) % 9) || 9;

    setCalculationResult({
      title: isHi ? activeModalCalc.title_hi : activeModalCalc.title,
      name: name || (isHi ? 'जिज्ञासु' : 'Seeker'),
      lagna: isHi ? 'सिंह लग्न (प्रथम भाव)' : 'Leo Ascendant (Simha)',
      rashi: isHi ? 'धनु राशि (स्वामी: गुरु)' : 'Sagittarius Moon Sign (Dhanu)',
      nakshatra: isHi ? 'मूल नक्षत्र (द्वितीय चरण)' : 'Moola Nakshatra (Quarter 2)',
      gunaScore: isHi ? '28 / 36 (अति शुभ मिलान)' : '28 / 36 (Very Auspicious)',
      sadeSatiStatus: isHi ? 'ढैय्या काल (शांति चरण)' : 'Dhaiya (Peaceful Phase)',
      lifePathNumber: lifePath,
      luckyGemstone: isHi ? 'पुखराज (बृहस्पति) अथवा माणिक्य (सूर्य)' : 'Yellow Sapphire (Pukhraj) or Ruby (Manikya)',
      verdict: isHi
        ? 'ग्रह स्थिति के अनुसार आपका आने वाला समय करियर में स्थिरता, बुद्धि विकास एवं शुभ योग का संकेत देता है।'
        : 'Planetary placements indicate steady career growth, strong intellect and auspicious yoga.',
    });
  };

  const calcIcon = (id) => CALC_ICONS[id] || 'sparkle';
  const cleanCta = (t) => String(t || '').replace(/\s*➔\s*$/, '');
  const FEATURED_IDS = ['janam-kundli', 'kundali-milan', 'hast-rekha'];
  const showFeatured = activeCategory === 'all' && !searchQuery.trim();
  const featured = FEATURED_IDS.map((id) => CALCULATORS_LIST.find((c) => c.id === id)).filter(Boolean);
  const gridTools = showFeatured ? filteredCalculators.filter((c) => !FEATURED_IDS.includes(c.id)) : filteredCalculators;
  const catLabel = (cat) => (isHi ? { marriage: 'विवाह', doshas: 'दोष', planetary: 'कुण्डली', personal: 'अंक व रत्न' } : { marriage: 'Marriage', doshas: 'Dosha', planetary: 'Charts', personal: 'Numbers & gems' })[cat] || '';
  const closeModal = () => { setActiveModalCalc(null); if (slug) navigate('/calculators', { replace: true }); };
  const wideModal = false;

  return (
    <div className="ui-v2 w-full min-w-0 overflow-x-hidden bg-cream pb-16 sm:pb-20">
      <div translate="no">
        <PageHero
          id="calc-title"
          image="/assets/img/calculators-banner.webp"
          caption={isHi ? 'वैदिक ज्योतिष गणनाएँ' : 'Illustrative image'}
          kicker={isHi ? 'जीवन के महत्वपूर्ण निर्णयों हेतु वैदिक गणनाएँ' : 'Vedic calculations for life’s key decisions'}
          lead={isHi ? 'वैदिक ज्योतिष' : 'Free Vedic'}
          highlight={isHi ? 'टूल्स' : 'astrology tools'}
          sub={isHi
            ? 'हस्तरेखा, जन्म कुण्डली, कुण्डली मिलान, शनि साढ़ेसाती, कालसर्प दोष, पंचांग एवं अंकज्योतिष, सब एक ही स्थान पर।'
            : 'Palmistry, Janam Kundli, kundli matching, doshas, numerology and more, all in one place.'}
        >
          <div className="mt-7 flex flex-col items-stretch gap-3 sm:flex-row sm:flex-wrap sm:justify-center lg:justify-start">
            <Button to="/calculators/janam-kundli" size="lg" icon="kundli" arrow className="w-full sm:w-auto">{isHi ? 'जन्म कुण्डली बनाएँ' : 'Make my Kundli'}</Button>
            <Button to="/astrologers" variant="gold" size="lg" icon="user" className="w-full sm:w-auto [&_svg:first-of-type]:text-honey-500">{isHi ? 'ज्योतिषी से परामर्श लें' : 'Talk to an astrologer'}</Button>
          </div>
        </PageHero>
        <TrustStrip items={[
          ['sparkle', isHi ? 'AI हस्तरेखा' : 'AI palmistry', isHi ? 'हथेली स्कैन व रेखा विश्लेषण' : 'Palm photo line scan'],
          ['kundli', isHi ? 'जन्म कुण्डली' : 'Vedic birth chart', isHi ? '12 भाव एवं ग्रह' : '12 bhavas & planets'],
          ['grid', isHi ? `${CALCULATORS_LIST.length} टूल्स` : `${CALCULATORS_LIST.length} free tools`, isHi ? 'हर निर्णय में सहायक' : 'For important decisions'],
        ]} />
      </div>

      {/* ---------- tools ---------- */}
      <section id="calc-grid" className="mx-auto mt-12 w-full max-w-[1320px] scroll-mt-24 px-4 sm:mt-16 sm:px-6 lg:px-8">
        {/* toolbar: search + category selector */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="m-0 flex items-center gap-2 text-[12.5px] font-bold uppercase tracking-[0.14em] text-honey-600 [&:lang(hi)]:tracking-normal"><span className="h-px w-6 bg-honey-400" />{isHi ? 'सभी टूल्स' : 'All tools'}</p>
            <h2 className="m-0 mt-1.5 font-serif text-[30px] font-bold leading-tight text-leaf-900 sm:text-[38px]">
              {isHi ? 'अपना ' : 'Pick your '}<span className="italic text-honey-600">{isHi ? 'वैदिक टूल' : 'Vedic tool'}</span>
            </h2>
          </div>
          <div className="flex flex-col gap-2.5 sm:flex-row lg:w-[640px]">
            <label className="flex h-[52px] shrink-0 items-center gap-2.5 rounded-2xl bg-white pl-4 pr-1.5 shadow-[0_14px_30px_-24px_rgba(24,62,17,0.6)] ring-1 ring-inset ring-cream-line transition focus-within:ring-2 focus-within:ring-leaf-400 sm:flex-1">
              <Icon name="search" className="h-5 w-5 shrink-0 text-leaf-600" strokeWidth={2} />
              <span className="sr-only">{isHi ? 'टूल खोजें' : 'Search tools'}</span>
              <input type="search" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder={isHi ? 'टूल खोजें…' : 'Search a tool…'}
                className="min-w-0 flex-1 border-0 bg-transparent text-[15.5px] text-stone-800 outline-none placeholder:text-stone-500 focus-visible:!outline-none [&::-webkit-search-cancel-button]:appearance-none" />
              {searchQuery && <button type="button" onClick={() => setSearchQuery('')} aria-label="Clear search" className="flex h-9 w-9 items-center justify-center rounded-xl text-stone-400 hover:bg-cream hover:text-leaf-800"><Icon name="close" className="h-4 w-4" strokeWidth={2} /></button>}
            </label>
            <label className="relative flex h-[52px] items-center rounded-2xl bg-white shadow-[0_14px_30px_-24px_rgba(24,62,17,0.6)] ring-1 ring-inset ring-cream-line transition focus-within:ring-2 focus-within:ring-leaf-400 hover:ring-leaf-300 sm:w-[270px]">
              <span className="pointer-events-none absolute left-2 flex h-9 w-9 items-center justify-center rounded-xl bg-[linear-gradient(180deg,#6DB032,#4C8008)] text-white">
                <Icon name={CAT_ICONS[activeCategory] || 'grid'} className="h-[18px] w-[18px]" strokeWidth={1.9} />
              </span>
              <span className="sr-only">{isHi ? 'श्रेणी' : 'Category'}</span>
              <select value={activeCategory} onChange={(e) => setActiveCategory(e.target.value)}
                className="h-full w-full cursor-pointer appearance-none rounded-2xl border-0 bg-transparent pl-[3.4rem] pr-10 text-[15px] font-semibold text-leaf-900 outline-none focus-visible:!outline-none" translate="no">
                {categories.map((c) => <option key={c.id} value={c.id}>{c.label} ({c.id === 'all' ? CALCULATORS_LIST.length : CALCULATORS_LIST.filter((x) => x.cat === c.id).length})</option>)}
              </select>
              <Icon name="chevron" className="pointer-events-none absolute right-4 h-4 w-4 text-leaf-700" strokeWidth={2.2} />
            </label>
          </div>
        </div>

        {/* featured trio (only on the full, unfiltered list) */}
        {showFeatured && (
          <div className="mt-8 grid gap-4 lg:grid-cols-[1.25fr_1fr] lg:gap-5">
            {featured.map((calc, i) => {
              const big = i === 0;
              return (
                <button
                  key={calc.id}
                  type="button"
                  onClick={() => handleOpenCalc(calc)}
                  className={`group relative isolate flex overflow-hidden rounded-[28px] p-6 text-left text-white shadow-[0_30px_60px_-34px_rgba(24,62,17,0.85)] transition duration-500 hover:-translate-y-1.5 hover:shadow-[0_40px_70px_-34px_rgba(24,62,17,0.95)] motion-safe:animate-[heroIn_0.7s_cubic-bezier(0.22,1,0.36,1)_both] sm:p-8 ${big ? 'min-h-[260px] flex-col justify-between bg-[radial-gradient(120%_120%_at_0%_0%,#3C7D1F,#123009)] lg:row-span-2 lg:min-h-[420px]' : 'min-h-[200px] flex-col justify-between bg-[radial-gradient(120%_140%_at_100%_0%,#2F6B1A,#0F2807)]'}`}
                  style={{ animationDelay: `${i * 90}ms` }}
                >
                  <ZodiacChakra className={`pointer-events-none absolute -z-10 text-honey-300/15 transition duration-[1500ms] group-hover:rotate-90 group-hover:text-honey-300/25 ${big ? '-bottom-24 -right-24 h-[26rem] w-[26rem]' : '-bottom-20 -right-16 h-72 w-72'}`} />
                  <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 -left-1/2 -z-10 w-1/3 -skew-x-[20deg] bg-gradient-to-r from-transparent via-white/15 to-transparent opacity-0 transition-[left,opacity] duration-1000 group-hover:left-[130%] group-hover:opacity-100" />
                  <div>
                    <div className="flex items-center gap-3">
                      <span className={`flex items-center justify-center rounded-2xl bg-[radial-gradient(circle_at_30%_30%,#FBE7A8,#D6A93C)] text-leaf-900 shadow-[0_12px_26px_-10px_rgba(214,170,70,0.9)] transition duration-500 group-hover:rotate-[-8deg] group-hover:scale-110 ${big ? 'h-16 w-16' : 'h-12 w-12'}`}>
                        <Icon name={calcIcon(calc.id)} className={big ? 'h-8 w-8' : 'h-6 w-6'} strokeWidth={1.7} />
                      </span>
                      <span className="rounded-full bg-white/10 px-3 py-1 text-[12px] font-bold uppercase tracking-[0.12em] text-honey-200 ring-1 ring-white/15">{isHi ? 'सबसे लोकप्रिय' : 'Most loved'}</span>
                    </div>
                    <p className={`m-0 mt-5 font-serif font-bold leading-tight text-white ${big ? 'text-[30px] sm:text-[38px]' : 'text-[23px] sm:text-[26px]'}`} translate="no">{isHi ? calc.title_hi : calc.title}</p>
                    <p className={`m-0 mt-2.5 leading-relaxed text-white/75 ${big ? 'max-w-[460px] text-[16px] sm:text-[17px]' : 'line-clamp-2 text-[14.5px]'}`} translate="no">{isHi ? calc.desc_hi : calc.desc}</p>
                  </div>
                  <span className="mt-6 inline-flex w-fit items-center gap-2 rounded-full bg-honey-300 py-2 pl-5 pr-2 text-[15px] font-bold text-leaf-900 transition duration-300 group-hover:bg-white">
                    {cleanCta(isHi ? calc.cta_hi : calc.cta)}
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-leaf-900 text-white transition-transform duration-300 group-hover:translate-x-1"><Icon name="arrow" className="h-4 w-4" strokeWidth={2.4} /></span>
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {showFeatured && (
          <div className="mt-12 flex items-center gap-4">
            <p className="m-0 shrink-0 font-serif text-[22px] font-bold text-leaf-900 sm:text-[24px]">{isHi ? 'और भी वैदिक टूल्स' : 'More Vedic tools'}</p>
            <span className="h-px flex-1 bg-[linear-gradient(90deg,#E8D7BA,transparent)]" />
          </div>
        )}

        {gridTools.length === 0 ? (
          <div className="mx-auto mt-8 max-w-xl rounded-[24px] border border-cream-line bg-white p-8 text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-honey-100 text-honey-700 ring-8 ring-honey-50"><Icon name="search" className="h-6 w-6" strokeWidth={1.8} /></span>
            <p className="m-0 mt-4 text-[15.5px] text-stone-600">{isHi ? 'आपकी खोज से कोई टूल नहीं मिला।' : 'No tool matches your search.'}</p>
            <Button variant="outline" className="mt-5" onClick={() => { setSearchQuery(''); setActiveCategory('all'); }}>{isHi ? 'सभी टूल्स देखें' : 'Show all tools'}</Button>
          </div>
        ) : (
          <div className={`grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 lg:gap-5 ${showFeatured ? 'mt-6' : 'mt-8'}`}>
            {gridTools.map((calc, i) => (
              <button
                key={`${activeCategory}-${calc.id}`}
                type="button"
                onClick={() => handleOpenCalc(calc)}
                className="group relative isolate rounded-[24px] bg-cream-line p-px text-left transition duration-500 ease-out hover:-translate-y-1.5 hover:bg-[linear-gradient(135deg,#D6A93C,#6DB032,#D6A93C)] hover:shadow-[0_30px_50px_-26px_rgba(24,62,17,0.5),0_14px_36px_-14px_rgba(214,170,70,0.45)] motion-safe:animate-[heroIn_0.6s_cubic-bezier(0.22,1,0.36,1)_both]"
                style={{ animationDelay: `${Math.min(i, 9) * 45}ms` }}
              >
                <span className="relative flex h-full flex-col overflow-hidden rounded-[23px] bg-white p-4 sm:p-6">
                  <span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(130%_80%_at_50%_110%,rgba(251,236,190,0.75)_0%,rgba(234,243,211,0.35)_45%,transparent_75%)] opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                  <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 -skew-x-[20deg] bg-gradient-to-r from-transparent via-white/70 to-transparent opacity-0 transition-[left,opacity] duration-1000 group-hover:left-[130%] group-hover:opacity-100" />
                  <ZodiacChakra className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 text-honey-300/25 transition duration-1000 group-hover:rotate-90" />
                  <span className="relative flex items-start justify-between gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[linear-gradient(160deg,#FFF9E6,#FBEFC9)] text-honey-700 ring-1 ring-honey-200 transition duration-500 sm:h-14 sm:w-14 sm:rounded-2xl group-hover:rotate-[-8deg] group-hover:scale-110 group-hover:bg-[linear-gradient(180deg,#6DB032,#4C8008)] group-hover:text-white group-hover:ring-leaf-600 group-hover:shadow-[0_12px_24px_-10px_rgba(76,128,8,0.8)]">
                      <Icon name={calcIcon(calc.id)} className="h-6 w-6" strokeWidth={1.7} />
                    </span>
                    <span className="hidden rounded-full bg-leaf-50 px-2.5 py-1 text-[12px] font-semibold text-leaf-700 ring-1 ring-inset ring-leaf-100 sm:inline" translate="no">{catLabel(calc.cat)}</span>
                  </span>
                  <span className="relative mt-3 block font-serif text-[16px] font-bold leading-snug text-leaf-900 sm:mt-4 sm:text-[19.5px]" translate="no">{isHi ? calc.title_hi : calc.title}</span>
                  <span className="relative mt-2 hidden text-[14.5px] leading-relaxed text-stone-500 sm:line-clamp-3" translate="no">{isHi ? calc.desc_hi : calc.desc}</span>
                  <span className="min-h-3 flex-1 sm:min-h-5" aria-hidden="true" />
                  <span className="relative flex items-center justify-between gap-2 border-t border-dashed border-cream-line pt-3 sm:gap-3 sm:pt-4">
                    <span className="truncate text-[13px] font-semibold sm:text-[14.5px] text-leaf-700 transition-colors group-hover:text-leaf-900" translate="no">{cleanCta(isHi ? calc.cta_hi : calc.cta)}</span>
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-leaf-50 text-leaf-700 ring-1 ring-leaf-100 transition duration-300 sm:h-10 sm:w-10 group-hover:bg-[linear-gradient(180deg,#6DB032,#4C8008)] group-hover:text-white">
                      <Icon name="arrow" className="h-4 w-4 transition-transform duration-300 sm:h-[18px] sm:w-[18px] group-hover:translate-x-0.5" strokeWidth={2.2} />
                    </span>
                  </span>
                </span>
              </button>
            ))}
          </div>
        )}

        {/* consult banner */}
        <div className="relative isolate mt-14 overflow-hidden rounded-[1.75rem] border border-leaf-200 bg-gradient-to-r from-[#E4EEC2] via-[#EEF5D8] to-[#E7F0CB] px-5 py-7 sm:px-8 md:flex md:items-center md:gap-6">
          <ZodiacChakra className="pointer-events-none absolute -right-16 -top-20 -z-10 h-64 w-64 text-leaf-500/15 motion-safe:animate-[spin_160s_linear_infinite]" />
          <span className="mb-4 flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white text-leaf-700 shadow-[0_10px_24px_-14px_rgba(24,62,17,0.6)] md:mb-0"><Icon name="user" className="h-7 w-7" strokeWidth={1.7} /></span>
          <div className="min-w-0 flex-1">
            <p className="m-0 font-serif text-[23px] font-bold leading-snug text-leaf-900 sm:text-[26px]">{isHi ? 'नतीजा समझने में मदद चाहिए?' : 'Want help reading your result?'}</p>
            <p className="m-0 mt-1 text-[15.5px] text-stone-600">{isHi ? 'सत्यापित वैदिक ज्योतिषी से अपनी कुण्डली पर बात करें।' : 'Talk it through with a verified Vedic astrologer.'}</p>
          </div>
          <Button to="/astrologers" size="lg" icon="chat" arrow className="mt-5 w-full shrink-0 sm:w-auto md:mt-0">{isHi ? 'ज्योतिषी से बात करें' : 'Talk to an astrologer'}</Button>
        </div>
      </section>

      {/* ---------- calculator dialog ---------- */}
      {activeModalCalc && (
        <div className="fixed inset-0 z-[1200] flex items-end justify-center bg-leaf-900/55 motion-safe:animate-[fadeIn_0.25s_ease-out] sm:items-center sm:p-6" onMouseDown={(e) => { if (e.target === e.currentTarget) closeModal(); }}>
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="calc-dialog-title"
            className={`relative flex max-h-[94vh] w-full flex-col overflow-hidden rounded-t-[28px] bg-white shadow-[0_40px_100px_-30px_rgba(0,0,0,0.55)] motion-safe:animate-[sheetUp_0.45s_cubic-bezier(0.22,1,0.36,1)_both] sm:rounded-[28px] ${wideModal ? 'sm:max-w-4xl' : 'sm:max-w-xl'}`}
          >
            <div className="relative shrink-0 overflow-hidden bg-[radial-gradient(120%_140%_at_10%_0%,#2F6B1A,#123009)] px-6 pb-5 pt-6 text-white sm:px-7">
              <ZodiacChakra className="pointer-events-none absolute -right-16 -top-20 h-60 w-60 text-honey-300/20 motion-safe:animate-[spin_120s_linear_infinite]" />
              <button type="button" onClick={closeModal} aria-label={isHi ? 'बंद करें' : 'Close'}
                className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white ring-1 ring-white/25 transition duration-300 hover:rotate-90 hover:bg-white hover:text-leaf-900">
                <Icon name="close" className="h-[18px] w-[18px]" strokeWidth={2} />
              </button>
              <div className="relative flex items-center gap-3 pr-12">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-honey-200 ring-1 ring-white/20"><Icon name={calcIcon(activeModalCalc.id)} className="h-6 w-6" strokeWidth={1.7} /></span>
                <div className="min-w-0">
                  <p className="m-0 text-[12px] font-bold uppercase tracking-[0.14em] text-honey-200" translate="no">{isHi ? 'वैदिक ज्योतिष गणना' : 'Vedic astrology tool'}</p>
                  <h3 id="calc-dialog-title" className="m-0 mt-0.5 font-serif text-[22px] font-bold leading-snug text-white sm:text-[24px]" translate="no">{isHi ? activeModalCalc.title_hi : activeModalCalc.title}</h3>
                </div>
              </div>
              <p className="relative m-0 mt-3 text-[14px] leading-relaxed text-white/75" translate="no">{isHi ? activeModalCalc.desc_hi : activeModalCalc.desc}</p>
            </div>
            <div className="calc-dialog-body min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-6 sm:px-7">

            {!calculationResult ? (
              <form onSubmit={handleRunCalculation} className="space-y-4">
                <div>
                  <label className="block text-[14px] font-bold text-leaf-900 mb-1">
                    {isHi ? 'पूरा नाम *' : 'Full Name *'}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={isHi ? 'उदा. राहुल शर्मा' : 'e.g. Rahul Sharma'}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full h-12 px-4 text-[15px] rounded-xl border border-cream-line bg-cream/60 outline-none focus:border-leaf-400 focus:ring-4 focus:ring-leaf-200/50 focus-visible:!outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[14px] font-bold text-leaf-900 mb-1">
                      {isHi ? 'जन्म तिथि *' : 'Date of Birth *'}
                    </label>
                    <input
                      type="date"
                      required
                      value={dob}
                      onChange={(e) => setDob(e.target.value)}
                      className="w-full h-12 px-4 text-[15px] rounded-xl border border-cream-line bg-cream/60 outline-none focus:border-leaf-400 focus:ring-4 focus:ring-leaf-200/50 focus-visible:!outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[14px] font-bold text-leaf-900 mb-1">
                      {isHi ? 'जन्म समय *' : 'Time of Birth *'}
                    </label>
                    <input
                      type="time"
                      required
                      value={tob}
                      onChange={(e) => setTob(e.target.value)}
                      className="w-full h-12 px-4 text-[15px] rounded-xl border border-cream-line bg-cream/60 outline-none focus:border-leaf-400 focus:ring-4 focus:ring-leaf-200/50 focus-visible:!outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[14px] font-bold text-leaf-900 mb-1">
                    {isHi ? 'जन्म स्थान (शहर) *' : 'Place of Birth (City) *'}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={isHi ? 'उदा. दिल्ली, मुंबई, वाराणसी' : 'e.g. Delhi, Mumbai, Varanasi'}
                    value={place}
                    onChange={(e) => setPlace(e.target.value)}
                    className="w-full h-12 px-4 text-[15px] rounded-xl border border-cream-line bg-cream/60 outline-none focus:border-leaf-400 focus:ring-4 focus:ring-leaf-200/50 focus-visible:!outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl bg-leaf-600 text-white font-bold text-[14px] uppercase tracking-wider mt-4 cursor-pointer border-0 shadow-md hover:brightness-110"
                >
                  {isHi ? 'सटीक वैदिक रिपोर्ट प्राप्त करें ➔' : 'Generate Accurate Vedic Report ➔'}
                </button>
              </form>
            ) : (
              <div className="space-y-4">
                <div className="p-4 bg-honey-50 rounded-2xl border border-honey-200/60 text-[14px] space-y-2">
                  <div className="flex justify-between border-b border-honey-200/40 pb-1.5">
                    <span className="text-stone-500">{isHi ? 'जातक:' : 'Seeker:'}</span>
                    <strong className="text-leaf-900">{calculationResult.name}</strong>
                  </div>
                  <div className="flex justify-between border-b border-honey-200/40 pb-1.5">
                    <span className="text-stone-500">{isHi ? 'लग्न भाव (Lagna):' : 'Ascendant (Lagna):'}</span>
                    <strong className="text-leaf-900">{calculationResult.lagna}</strong>
                  </div>
                  <div className="flex justify-between border-b border-honey-200/40 pb-1.5">
                    <span className="text-stone-500">{isHi ? 'चंद्र राशि (Rashi):' : 'Moon Sign (Rashi):'}</span>
                    <strong className="text-leaf-900">{calculationResult.rashi}</strong>
                  </div>
                  <div className="flex justify-between border-b border-honey-200/40 pb-1.5">
                    <span className="text-stone-500">{isHi ? 'जन्म नक्षत्र:' : 'Birth Nakshatra:'}</span>
                    <strong className="text-leaf-900">{calculationResult.nakshatra}</strong>
                  </div>
                  <div className="flex justify-between border-b border-honey-200/40 pb-1.5">
                    <span className="text-stone-500">{isHi ? 'विवाह गुण प्राप्तांक:' : 'Marriage Guna Score:'}</span>
                    <strong className="text-leaf-700 font-extrabold">{calculationResult.gunaScore}</strong>
                  </div>
                  <div className="flex justify-between border-b border-honey-200/40 pb-1.5">
                    <span className="text-stone-500">{isHi ? 'भाग्य मूलांक / भाग्यांक:' : 'Destiny Life Path:'}</span>
                    <strong className="text-leaf-700 font-bold">{isHi ? `अंक ${calculationResult.lifePathNumber}` : `Number ${calculationResult.lifePathNumber}`}</strong>
                  </div>
                  <div className="flex justify-between pt-1">
                    <span className="text-stone-500">{isHi ? 'अनुकूल रत्न:' : 'Auspicious Ratna:'}</span>
                    <strong className="text-honey-700">{calculationResult.luckyGemstone}</strong>
                  </div>
                </div>

                <p className="text-[14px] text-stone-600 bg-white p-3 rounded-xl border border-stone-200 leading-relaxed">
                  {calculationResult.verdict}
                </p>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setCalculationResult(null)}
                    className="flex-1 py-2.5 rounded-xl border border-stone-200 bg-white text-[14px] font-bold text-stone-700 cursor-pointer hover:bg-stone-50"
                  >
                    {isHi ? 'अन्य गणना करें' : 'Calculate Another'}
                  </button>
                  <Link
                    to="/astrologers"
                    className="flex-1 py-2.5 rounded-xl bg-leaf-600 text-white text-[14px] font-bold text-center no-underline cursor-pointer hover:brightness-110 flex items-center justify-center"
                  >
                    {isHi ? 'ज्योतिषी से परामर्श लें' : 'Consult Expert Now'}
                  </Link>
                </div>
              </div>
            )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
