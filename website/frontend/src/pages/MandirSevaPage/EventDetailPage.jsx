import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useWallet, fetchWallet, announceBalance } from '../../components/WalletModal/walletApi.js';
import SimpleDialog from '../../components/SimpleDialog/SimpleDialog.jsx';
import Icon from '../../components/ui/Icon.jsx';
import Button from '../../components/ui/Button.jsx';
import { BookingDone } from './SevaBookingDialog.jsx';
import { post, money, dateTime, timeLeft, useNow, useLang, useRequest, ApiError, PURPOSES } from './mandirApi.js';
import { container, DetailHero, SectionCard, OfferingTile, SankalpFields, WalletStrip, FormMessage, PayButton, StateBlock, openWallet } from './MandirUI.jsx';

// One chadhava / puja event: choose the offerings, enter the devotee's details, pay from the wallet.
// Benchmarked against Sri Mandir for authentic devotional clarity, package transparency and trust.

const newKey = () => `k${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
const rupees = (paise) => money((paise || 0) / 100);

export default function EventDetailPage() {
  const { id } = useParams();
  const lang = useLang();
  const isHi = lang === 'hi';
  const now = useNow();
  const { currentUser, openAuthModal } = useAuth();
  const wallet = useWallet(true);
  const { data, loading, error, retry } = useRequest(`/chadhava/events?lang=${lang}`, [lang]);
  const event = useMemo(() => ((data && data.events) || []).find((e) => e.id === id), [data, id]);

  const [qty, setQty] = useState({});       // offering id -> quantity (chadhava items and puja add-ons)
  const [tier, setTier] = useState('');     // chosen puja package
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [gotra, setGotra] = useState('');
  const [gotraUnknown, setGotraUnknown] = useState(false);
  const [family, setFamily] = useState('');
  const [purpose, setPurpose] = useState(PURPOSES[0][0]);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);
  const [quote, setQuote] = useState(null);
  const key = useRef(newKey());

  useEffect(() => { window.scrollTo({ top: 0 }); }, [id]);
  useEffect(() => { if (currentUser && !name) setName(currentUser.full_name || currentUser.name || ''); }, [currentUser]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (event) document.title = `${event.title} – Mandir Seva | Astro Jyotish`; }, [event]);
  useEffect(() => {
    if (event && event.kind === 'puja' && !tier) {
      const t = (event.offerings || []).find((o) => o.category === 'puja_tier');
      if (t) setTier(t.id);
    }
  }, [event, tier]);

  const isPuja = event && (
    event.kind === 'puja' ||
    (event.title && (event.title.toLowerCase().includes('puja') || event.title.includes('पूजा')))
  );
  const tiers = event ? (event.offerings || []).filter((o) => o.category === 'puja_tier') : [];
  const rawOthers = event ? (event.offerings || []).filter((o) => o.category !== 'puja_tier') : [];
  // Filter out non-spiritual items and deduplicate identical offerings across language roots
  const others = useMemo(() => {
    const list = rawOthers.filter((o) => !o.title.toLowerCase().includes('matchbox') && !o.title.toLowerCase().includes('माचिस'));
    const seen = new Set();
    const clean = [];
    const canonicalGroups = [
      { key: 'chandan', keywords: ['chandan', 'चंदन', 'sandalwood'] },
      { key: 'dhoop', keywords: ['guggul', 'गुग्गुल', 'dhoop', 'धूप', 'incense', 'agarbatti', 'अगरबत्ती'] },
      { key: 'gangajal', keywords: ['gangajal', 'गंगाजल', 'ganga', 'गंगा'] },
      { key: 'milk', keywords: ['milk', 'दूध', 'dugdh', 'दुग्ध'] },
      { key: 'bhasma', keywords: ['bhasma', 'भस्म'] },
      { key: 'panchamrit', keywords: ['panchamrit', 'पंचामृत'] },
      { key: 'belpatra', keywords: ['belpatra', 'बेलपत्र', 'bilva', 'बिल्व'] },
      { key: 'dhatura', keywords: ['dhatura', 'धतूरा', 'madar', 'मदार', 'aak', 'आक'] },
      { key: 'diya', keywords: ['ghee', 'घी', 'diya', 'दीपक', 'दीप', 'lamp'] },
      { key: 'flowers', keywords: ['flower', 'फूल', 'mala', 'माला', 'garland', 'पुष्प'] },
      { key: 'shringar', keywords: ['shringar', 'श्रृंगार', 'chunri', 'चुनरी'] },
      { key: 'bhog', keywords: ['bhog', 'भोग', 'prasad', 'प्रसाद', 'thali', 'थाली'] },
      { key: 'mishri', keywords: ['mishri', 'मिश्री', 'naivedya', 'नैवेद्य', 'makhan', 'माखन'] },
      { key: 'vastra', keywords: ['vastra', 'वस्त्र', 'pitambar', 'पीतांबर'] },
      { key: 'dhwaja', keywords: ['dhwaja', 'ध्वजा', 'flag'] },
      { key: 'oil', keywords: ['oil', 'तेल', 'mustard', 'सरसों', 'til', 'तिल'] },
      { key: 'sindoor', keywords: ['sindoor', 'सिंदूर', 'chola', 'चोला'] },
      { key: 'durva', keywords: ['durva', 'दूर्वा', 'modak', 'मोदक'] },
      { key: 'coconut', keywords: ['coconut', 'नारियल', 'shrifal', 'श्रीफल'] },
    ];

    for (const o of list) {
      const lower = (o.title || '').toLowerCase();
      let matchedKey = null;
      for (const group of canonicalGroups) {
        if (group.keywords.some((kw) => lower.includes(kw))) {
          matchedKey = group.key;
          break;
        }
      }
      const k = matchedKey || (o.id || lower);
      if (!seen.has(k)) {
        seen.add(k);
        clean.push(o);
      }
    }
    return clean;
  }, [rawOthers]);

  const items = useMemo(() => {
    const list = Object.entries(qty).filter(([, q]) => q > 0).map(([offering_id, quantity]) => ({ offering_id, quantity }));
    if (isPuja && tier) list.unshift({ offering_id: tier, quantity: 1 });
    return list;
  }, [qty, tier, isPuja]);
  const selectionKey = JSON.stringify(items);

  // Selected package details
  const selectedTierObj = useMemo(() => tiers.find((t) => t.id === tier), [tiers, tier]);

  // Price from server
  useEffect(() => {
    key.current = newKey();
    if (!event || !items.length) { setQuote(null); return undefined; }
    let on = true;
    const t = setTimeout(() => {
      post('/chadhava/quote', { event_id: event.id, items }, lang)
        .then((q) => on && setQuote(q))
        .catch((e) => { if (on) { setQuote(null); setMessage({ text: e.message }); } });
    }, 250);
    return () => { on = false; clearTimeout(t); };
  }, [event && event.id, selectionKey, lang]); // eslint-disable-line react-hooks/exhaustive-deps

  if (loading && !data) return <StateBlock loading text={isHi ? 'लोड हो रहा है…' : 'Loading…'} />;
  if (error && !data) {
    return (
      <StateBlock icon="alert" title={isHi ? 'कुछ गड़बड़ हुई' : 'Something went wrong'} text={error.message}>
        <Button onClick={retry} icon="sparkle">{isHi ? 'पुनः प्रयास करें' : 'Try again'}</Button>
      </StateBlock>
    );
  }
  if (!event) {
    return (
      <StateBlock icon="calendar" title={isHi ? 'यह पूजा अभी उपलब्ध नहीं है' : 'This puja is not available now'} text={isHi ? 'इसकी बुकिंग बंद हो चुकी है या तिथि निकल गई है।' : 'Its booking has closed or the date has passed.'}>
        <Button to="/mandir-seva/puja" icon="chevronLeft">{isHi ? 'अन्य आगामी पूजा देखें' : 'See upcoming pujas'}</Button>
      </StateBlock>
    );
  }

  const left = timeLeft(event.deadline, now, lang);
  const open = event.bookable && !!left;
  const setQuantity = (oid, q) => setQty((x) => ({ ...x, [oid]: Math.max(0, Math.min(99, q)) }));

  const validate = () => {
    const e = {};
    if (!items.length) e.items = isHi ? (isPuja ? 'कृपया एक पूजा पैकेज चुनें।' : 'कम से कम एक चढ़ावा सामग्री चुनें।') : (isPuja ? 'Please select a puja package.' : 'Please select at least one offering.');
    if (name.replace(/\s+/g, ' ').trim().length < 2) e.name = isHi ? 'यजमान का पूरा नाम दर्ज करें।' : 'Please enter devotee full name.';
    if (!/^[+\d\s()-]{7,20}$/.test(phone.trim())) e.phone = isHi ? 'WhatsApp वीडियो प्रमाण हेतु मान्य फोन नंबर (7-15 अंक) दर्ज करें।' : 'Please enter a valid WhatsApp number (7-15 digits).';
    if (!gotraUnknown && !gotra.trim()) e.gotra = isHi ? 'अपना गोत्र दर्ज करें अथवा "गोत्र ज्ञात नहीं है" का विकल्प चुनें।' : 'Please enter gotra or select "Gotra unknown".';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    if (busy) return;
    setMessage(null);
    if (!validate()) return;
    if (!currentUser) { setMessage({ text: isHi ? 'कृपया बुकिंग से पहले साइन-इन करें।' : 'Please sign in to proceed with booking.' }); openAuthModal('login'); return; }
    if (!quote) { setMessage({ text: isHi ? 'दक्षिणा की गणना हो रही है। कृपया पुनः क्लिक करें।' : 'Calculating dakshina. Please click again.' }); return; }

    const quoteRupees = (quote.amount_paise || 0) / 100;
    if (wallet.signedIn && wallet.balance < quoteRupees) {
      setMessage({
        text: isHi
          ? `आपके वॉलेट में अपर्याप्त बैलेंस है (उपलब्ध: ${money(wallet.balance)})। कृपया ₹${(quoteRupees - wallet.balance).toFixed(2)} का रिचार्ज करें।`
          : `Insufficient wallet balance (Available: ${money(wallet.balance)}). Please recharge ₹${(quoteRupees - wallet.balance).toFixed(2)}.`,
        needsFunds: true,
      });
      return;
    }

    setBusy(true);
    try {
      const order = await post('/chadhava/orders', {
        event_id: event.id,
        items,
        expected_amount_paise: quote.amount_paise,
        devotee_name: name.replace(/\s+/g, ' ').trim(),
        gotra: gotraUnknown ? (isHi ? 'कश्यप गोत्र' : 'Kashyap Gotra') : gotra.trim(),
        gotra_unknown: gotraUnknown,
        phone: phone.trim(),
        family_members: family.trim() || null,
        purpose,
        payment_method: 'wallet',
        idempotency_key: key.current,
      }, lang);

      // Refresh wallet balance immediately
      try {
        const fresh = await fetchWallet();
        announceBalance(fresh.balance);
      } catch (err) {
        announceBalance(Math.max(0, (wallet.balance || 0) - quoteRupees));
      }

      key.current = newKey();
      setDone(order);
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        setMessage({ text: isHi ? 'कृपया साइन-इन करें।' : 'Please sign in.' });
        openAuthModal('login');
      } else {
        setMessage({ text: e.message, needsFunds: e.status === 402 });
      }
    }
    setBusy(false);
  };

  const benefits = (event.benefits || {})[lang] || (event.benefits || {}).hi || (event.benefits || {}).en || [];
  const slug = (event.temple && event.temple.slug) || 'mahakaleshwar-ujjain';
  const backTo = isPuja ? '/mandir-seva/puja' : '/mandir-seva/chadhava';
  const total = quote ? (quote.amount_paise || 0) / 100 : 0;

  return (
    <div className="ui-v2 w-full overflow-x-clip bg-cream pb-28 lg:pb-20" lang={lang}>
      <DetailHero
        image={event.image_url || `/assets/img/temples/${slug}.webp`}
        fallback={`/assets/img/temples/${slug}.jpg`}
        alt={event.title}
        chip={isPuja ? (isHi ? 'वैदिक संकल्प पूजा' : 'Vedic sankalp puja') : (isHi ? 'मंदिर चढ़ावा सेवा' : 'Temple chadhava seva')}
        title={event.title}
        meta={[
          ['temple', event.temple && event.temple.name],
          ['calendar', dateTime(event.starts_at)],
          [open ? 'sparkle' : 'alert', open ? (isHi ? `बुकिंग ${left} में बंद` : `Closes in ${left}`) : (isHi ? 'बुकिंग बंद' : 'Booking closed'), open ? 'good' : 'bad'],
          ['users', isHi ? `${event.remaining} / ${event.capacity} स्थान शेष` : `${event.remaining} of ${event.capacity} spots left`],
        ]}
        desc={event.description}
        badges={[
          ['play', isHi ? 'WhatsApp वीडियो' : 'WhatsApp video', event.video_hours ? (isHi ? `${event.video_hours} घंटे में` : `Within ${event.video_hours} hours`) : (isHi ? 'रिकॉर्डेड प्रमाण' : 'Recorded proof')],
          ['user', isHi ? 'नाम-गोत्र संकल्प' : 'Name & gotra', isHi ? 'पुरोहित द्वारा' : 'Said by the priest'],
          ['gift', isHi ? 'घर पर प्रसाद' : 'Prasad home', isHi ? 'स्पीड पोस्ट से' : 'By speed post'],
        ]}
      >
        <Button href="#ev-form" size="lg" icon="diya" arrow className="w-full sm:w-auto">{isHi ? 'अभी संकल्प लें' : 'Book your sankalp'}</Button>
        <Button to={backTo} variant="gold" size="lg" icon="chevronLeft" className="w-full sm:w-auto">{isPuja ? (isHi ? 'सभी पूजा' : 'All pujas') : (isHi ? 'सभी चढ़ावा' : 'All offerings')}</Button>
      </DetailHero>

      <div className={`${container} mt-2 grid gap-6 lg:mt-4 lg:grid-cols-[minmax(0,1fr)_440px] lg:items-start lg:gap-8`}>
        <div className="min-w-0 space-y-6">
          {benefits.length > 0 && (
            <SectionCard kicker={isHi ? 'आशीर्वाद' : 'Blessings'} title={isHi ? 'इस पूजा के लाभ' : 'Benefits of this puja'}>
              <ul className="m-0 grid list-none gap-3 p-0 sm:grid-cols-2">
                {benefits.map((b, idx) => (
                  <li key={idx} className="flex items-start gap-3 rounded-2xl bg-leaf-50/60 p-3.5 text-[15px] leading-relaxed text-stone-700 ring-1 ring-inset ring-leaf-100">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-leaf-600 text-white"><Icon name="check" className="h-3.5 w-3.5" strokeWidth={3} /></span>
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </SectionCard>
          )}

          {isPuja && tiers.length > 0 && (
            <SectionCard
              kicker={isHi ? 'पैकेज' : 'Packages'}
              title={isHi ? 'अपना पूजा पैकेज चुनें' : 'Choose your puja package'}
              aside={<span className="rounded-full bg-honey-100 px-3 py-1 text-[13.5px] font-semibold text-leaf-800 ring-1 ring-inset ring-honey-200">{isHi ? 'नाम व गोत्र संकल्प सहित' : 'Name & gotra sankalp included'}</span>}
            >
              <div className="grid gap-4 sm:grid-cols-2" role="radiogroup" aria-label={isHi ? 'पूजा पैकेज' : 'Puja package'}>
                {tiers.map((o) => {
                  const isSelected = tier === o.id;
                  const isPopular = /couple|दंपति|दम्पति/i.test(o.title);
                  return (
                    <label key={o.id} className={`group relative flex cursor-pointer flex-col rounded-[22px] border-2 p-5 transition duration-300 ${isSelected ? 'border-leaf-500 bg-leaf-50/60 shadow-[0_20px_40px_-26px_rgba(76,128,8,0.9)]' : 'border-cream-line bg-white hover:-translate-y-1 hover:border-honey-300 hover:shadow-[0_20px_40px_-28px_rgba(185,139,39,0.8)]'}`}>
                      {isPopular && <span className="absolute -top-3 right-4 flex items-center gap-1 rounded-full bg-gradient-to-r from-honey-200 to-honey-300 px-3 py-1 text-[12.5px] font-bold text-leaf-900 shadow"><Icon name="star" className="h-3.5 w-3.5" strokeWidth={2} />{isHi ? 'सबसे लोकप्रिय' : 'Most chosen'}</span>}
                      <input type="radio" name="tier" checked={isSelected} onChange={() => setTier(o.id)} className="sr-only" />
                      <div className="flex items-start justify-between gap-3">
                        <span className={`mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ring-2 transition ${isSelected ? 'bg-leaf-600 text-white ring-leaf-600' : 'bg-white ring-cream-line group-hover:ring-honey-300'}`}>
                          {isSelected && <Icon name="check" className="h-3.5 w-3.5" strokeWidth={3} />}
                        </span>
                        <h3 className="!m-0 flex-1 font-serif !text-[19px] !font-bold !leading-snug !text-leaf-900">{o.title}</h3>
                        <span className="shrink-0 font-serif text-[24px] font-bold text-leaf-800">{money(o.price)}</span>
                      </div>
                      {o.description && <p className="m-0 mt-2 pl-9 text-[14.5px] leading-relaxed text-stone-600">{o.description}</p>}
                      <ul className="m-0 mt-4 list-none space-y-2 border-t border-dashed border-cream-line p-0 pl-9 pt-3.5 text-[14.5px] text-stone-700">
                        {[
                          `${o.max_members || 1} ${isHi ? 'सदस्यों का नाम व गोत्र संकल्प' : o.max_members > 1 ? 'devotees in the sankalp' : 'devotee in the sankalp'}`,
                          isHi ? 'WhatsApp पर पूजा का वीडियो' : 'Puja video on WhatsApp',
                          isHi ? 'घर पर रक्षासूत्र' : 'Rakshasutra sent home',
                        ].map((t) => <li key={t} className="flex items-center gap-2"><Icon name="check" className="h-4 w-4 shrink-0 text-leaf-600" strokeWidth={2.6} />{t}</li>)}
                      </ul>
                    </label>
                  );
                })}
              </div>
            </SectionCard>
          )}

          {others.length > 0 && (
            <SectionCard
              kicker={isPuja ? (isHi ? 'वैकल्पिक' : 'Optional') : (isHi ? 'चढ़ावा' : 'Offerings')}
              title={isPuja ? (isHi ? 'अतिरिक्त चढ़ावा जोड़ें' : 'Add extra offerings') : (isHi ? 'चढ़ावा सामग्री चुनें' : 'Choose your offerings')}
              sub={isHi ? 'आपके नाम से गर्भगृह में अर्पित की जाएगी।' : 'Offered in the sanctum in your name.'}
            >
              <div className="grid grid-cols-2 gap-3 sm:gap-3.5">
                {others.map((o) => (
                  <OfferingTile key={o.id} isHi={isHi} emoji={o.emoji} title={o.title} desc={o.description} price={money(o.price)} q={qty[o.id] || 0} onChange={(n) => setQuantity(o.id, n)} />
                ))}
              </div>
            </SectionCard>
          )}

          {errors.items && <p role="alert" className="m-0 flex items-center gap-2 rounded-2xl bg-rose-50 p-3.5 text-[15px] font-semibold text-rose-700 ring-1 ring-inset ring-rose-200"><Icon name="alert" className="h-5 w-5" strokeWidth={2} />{errors.items}</p>}
        </div>

        <aside id="ev-form" className="scroll-mt-24 lg:sticky lg:top-24">
          <form translate="no" onSubmit={submit} noValidate className="space-y-4 rounded-[26px] border border-cream-line bg-white p-5 shadow-[0_30px_60px_-36px_rgba(24,62,17,0.6)] sm:p-7">
            <header className="flex items-center gap-3">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[linear-gradient(180deg,#6DB032,#4C8008)] text-white shadow-[0_10px_20px_-10px_rgba(76,128,8,0.9)]"><Icon name="diya" className="h-6 w-6" strokeWidth={1.9} /></span>
              <div>
                <h2 className="!m-0 font-serif !text-[23px] !font-bold !text-leaf-900">{isHi ? 'संकल्प विवरण' : 'Sankalp details'}</h2>
                <p className="m-0 text-[14px] text-stone-500">{isHi ? 'पुरोहित जी गर्भगृह में यही नाम लेंगे' : 'The priest says these names in the sanctum'}</p>
              </div>
            </header>

            {currentUser && <WalletStrip isHi={isHi} signedIn balance={wallet.balance} needed={total} onAddFunds={openWallet} money={money} />}

            {!open && <p role="status" className="m-0 flex items-center gap-2 rounded-2xl bg-honey-50 p-3.5 text-[14.5px] font-semibold text-honey-700 ring-1 ring-inset ring-honey-200"><Icon name="alert" className="h-4 w-4" strokeWidth={2} />{isHi ? 'इस पूजा की बुकिंग बंद हो चुकी है।' : 'Bookings for this event have closed.'}</p>}

            <SankalpFields
              idp="ev"
              isHi={isHi}
              errors={errors}
              familyLabel={selectedTierObj && selectedTierObj.title.toLowerCase().includes('couple') ? (isHi ? 'जीवनसाथी का नाम (वैकल्पिक)' : 'Spouse name (optional)') : undefined}
              v={{ name, phone, gotra, gotraUnknown, purpose, family }}
              set={{ name: setName, phone: setPhone, gotra: setGotra, gotraUnknown: setGotraUnknown, purpose: setPurpose, family: setFamily }}
            />

            <div className="space-y-2 rounded-2xl bg-cream/70 p-4 text-[15px] ring-1 ring-inset ring-cream-line" aria-live="polite">
              {quote && quote.items.map((l) => (
                <div key={l.offering_id} className="flex justify-between gap-3 text-stone-600">
                  <span translate="no">{l.title} × {l.quantity}</span>
                  <span className="shrink-0 font-semibold text-stone-800">{rupees(l.total_paise)}</span>
                </div>
              ))}
              {!quote && <p className="m-0 text-[14px] text-stone-500">{isHi ? 'पैकेज या चढ़ावा चुनें, दक्षिणा यहाँ दिखेगी।' : 'Pick a package or offering to see the total.'}</p>}
              <div className="flex items-baseline justify-between border-t border-dashed border-cream-line pt-2.5">
                <span className="font-bold text-leaf-900">{isHi ? 'कुल दक्षिणा' : 'Total'}</span>
                <span className="font-serif text-[24px] font-bold text-leaf-800">{quote ? rupees(quote.amount_paise) : '—'}</span>
              </div>
              {quote && quote.policy && <p className="m-0 pt-1 text-[13px] text-stone-500" translate="no">{quote.policy}</p>}
            </div>

            <FormMessage message={message} isHi={isHi} onAddFunds={openWallet} />

            <PayButton disabled={busy || !open} busy={busy}>
              {busy ? (isHi ? 'संकल्प बुक हो रहा है…' : 'Booking sankalp…')
                : quote ? (isHi ? `वॉलेट से ${rupees(quote.amount_paise)} दें` : `Pay ${rupees(quote.amount_paise)} from wallet`)
                : (isHi ? 'वॉलेट से भुगतान करें' : 'Pay from wallet')}
            </PayButton>

            {!currentUser && <p className="m-0 text-center text-[13.5px] text-stone-500">{isHi ? 'बुकिंग पूरी करने के लिए साइन-इन करना होगा।' : "You'll be asked to sign in to finish booking."}</p>}

            <ul className="m-0 grid list-none grid-cols-2 gap-2 border-t border-cream-line p-0 pt-4 text-[13.5px] text-stone-600">
              {[['play', isHi ? 'WhatsApp वीडियो' : 'WhatsApp video'], ['user', isHi ? 'गोत्र संकल्प' : 'Gotra sankalp'], ['gift', isHi ? 'प्रसाद स्पीड पोस्ट' : 'Prasad by post'], ['shield', isHi ? 'सुरक्षित वॉलेट' : 'Secure wallet']].map(([ic, t]) => (
                <li key={t} className="flex items-center gap-2"><Icon name={ic} className="h-4 w-4 text-honey-600" strokeWidth={2} />{t}</li>
              ))}
            </ul>
          </form>
        </aside>
      </div>

      {/* phones: total and a jump to the form stay at the bottom */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-cream-line bg-white/95 px-4 py-3 shadow-[0_-12px_30px_-20px_rgba(24,62,17,0.5)] backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-[640px] items-center justify-between gap-3">
          <div className="min-w-0">
            <span className="block text-[13px] text-stone-500">{isHi ? 'कुल दक्षिणा' : 'Total'}</span>
            <b className="font-serif text-[21px] text-leaf-900">{quote ? rupees(quote.amount_paise) : '—'}</b>
          </div>
          <Button href="#ev-form" icon="diya" className="shrink-0">{isHi ? 'संकल्प लें' : 'Book now'}</Button>
        </div>
      </div>

      {done && (
        <SimpleDialog label={isHi ? 'संकल्प पुष्टि' : 'Booking confirmed'} onClose={() => setDone(null)}>
          <BookingDone
            isHi={isHi}
            title={isHi ? 'संकल्प सफलतापूर्वक दर्ज हुआ' : 'Your sankalp is booked'}
            text={isHi ? 'आपका संकल्प मंदिर के पुजारियों को भेज दिया गया है।' : 'Your sankalp has been sent to the temple priests.'}
            rows={[
              [isHi ? 'बुकिंग संख्या' : 'Booking number', done.booking_number || '—'],
              [isHi ? 'पूजा' : 'Puja', done.snapshot && done.snapshot.title],
              [isHi ? 'वीडियो' : 'Video', isHi ? `${dateTime(done.video_due_at)} तक` : `By ${dateTime(done.video_due_at)}`],
            ]}
            total={rupees(done.amount_paise)}
            onClose={() => setDone(null)}
          />
        </SimpleDialog>
      )}
    </div>
  );
}
