import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useWallet, fetchWallet, announceBalance } from '../../components/WalletModal/walletApi.js';
import SimpleDialog from '../../components/SimpleDialog/SimpleDialog.jsx';
import Icon from '../../components/ui/Icon.jsx';
import { fieldCls, labelCls, SankalpFields, WalletStrip, FormMessage, PayButton, openWallet } from './MandirUI.jsx';
import { post, money, dateOnly, ApiError, PURPOSES } from './mandirApi.js';

// Booking form for one offering of a temple, ready thali combo, or custom basket.
// Pure language-toggle separation (Hindi vs English) and direct wallet ledger deduction.

export { PURPOSES };
const UNKNOWN_GOTRA_HI = 'कश्यप गोत्र';
const UNKNOWN_GOTRA_EN = 'Kashyap Gotra';
const today = () => new Date().toISOString().slice(0, 10);

export default function SevaBookingDialog({ temple, offering, pkg, combo, basket, lang = 'hi', onClose }) {
  const { currentUser, openAuthModal } = useAuth();
  const wallet = useWallet(true);
  const isHi = lang === 'hi';

  const isPackage = !!pkg;
  const isCombo = !!combo;
  const isBasket = !!basket;

  const title = isPackage ? pkg.title
    : isCombo ? (isHi ? combo.title : (combo.title_en || combo.title))
    : isBasket ? (isHi ? (basket.title || `मंदिर चढ़ावा (${basket.items.length} सामग्री)`) : `Temple Offering (${basket.items.length} Items)`)
    : (offering ? (isHi ? offering.title : (offering.title_en || offering.title)) : (isHi ? 'मंदिर चढ़ावा' : 'Temple Offering'));

  const basePrice = isPackage ? pkg.price : isCombo ? combo.price : isBasket ? basket.total : (offering ? offering.price : 51);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [gotra, setGotra] = useState('');
  const [gotraUnknown, setGotraUnknown] = useState(false);
  const [purpose, setPurpose] = useState(PURPOSES[0][0]);
  const [family, setFamily] = useState('');
  const [prasad, setPrasad] = useState(false);
  const [address, setAddress] = useState('');
  const priestId = ''; // no priest picker: the temple assigns an available priest
  const [coupon, setCoupon] = useState('');
  const [startDate, setStartDate] = useState(today());
  const [quote, setQuote] = useState(null);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);
  const quoteSeq = useRef(0);

  useEffect(() => { if (currentUser && !name) setName(currentUser.full_name || currentUser.name || ''); }, [currentUser]); // eslint-disable-line react-hooks/exhaustive-deps

  // Price quote from server
  useEffect(() => {
    if (isPackage || !currentUser) return undefined;
    const seq = ++quoteSeq.current;
    const t = setTimeout(() => {
      const quotePayload = isBasket
        ? { basket_items: basket.items, custom_amount: basket.total, include_prasad: prasad, coupon_code: coupon.trim() || null, use_points: 0 }
        : isCombo
        ? { custom_amount: combo.price, include_prasad: prasad, coupon_code: coupon.trim() || null, use_points: 0 }
        : { offering_id: offering?.id, include_prasad: prasad, coupon_code: coupon.trim() || null, use_points: 0 };

      post('/chadawa/quote', quotePayload, lang)
        .then((q) => { if (seq === quoteSeq.current) { setQuote(q); setMessage((m) => (m && m.coupon ? null : m)); } })
        .catch((e) => { if (seq === quoteSeq.current) { setQuote(null); if (coupon.trim()) setMessage({ coupon: true, text: e.message }); } });
    }, 350);
    return () => clearTimeout(t);
  }, [isPackage, currentUser, offering && offering.id, isCombo, isBasket, prasad, coupon, lang]); // eslint-disable-line react-hooks/exhaustive-deps

  const total = isPackage ? basePrice : quote ? quote.total : basePrice + (prasad ? Number(offering?.delivery_fee || 99) : 0);

  const validate = () => {
    const e = {};
    if (name.replace(/\s+/g, ' ').trim().length < 2) {
      e.name = isHi ? 'कृपया यजमान का पूरा नाम दर्ज करें।' : 'Please enter devotee full name.';
    }
    if (!/^[+\d\s()-]{7,20}$/.test(phone.trim())) {
      e.phone = isHi ? 'प्रमाण वीडियो हेतु मान्य व्हाट्सएप नंबर (7-15 अंक) दर्ज करें।' : 'Please enter a valid WhatsApp phone number (7-15 digits).';
    }
    if (!gotraUnknown && !gotra.trim()) {
      e.gotra = isHi ? 'अपना गोत्र दर्ज करें अथवा "गोत्र ज्ञात नहीं" का विकल्प चुनें।' : 'Please enter gotra or select "Gotra unknown".';
    }
    if (prasad && address.trim().length < 8) {
      e.address = isHi ? 'कृपया प्रसाद डिलीवरी हेतु पूरा पता (सहित पिनकोड) दर्ज करें।' : 'Please enter full delivery address with PIN code.';
    }
    if (isPackage && startDate < today()) {
      e.start = isHi ? 'आज अथवा बाद की कोई तिथि चुनें।' : 'Please choose today or a future date.';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    if (busy) return;
    setMessage(null);
    if (!validate()) return;
    if (!currentUser) { onClose(); openAuthModal('login'); return; }
    
    // Check wallet balance
    if (wallet.signedIn && wallet.balance < total) {
      setMessage({
        text: isHi
          ? `आपके वॉलेट में अपर्याप्त बैलेंस है (उपलब्ध: ${money(wallet.balance)})। कृपया ₹${(total - wallet.balance).toFixed(2)} का रिचार्ज करें।`
          : `Insufficient wallet balance (Available: ${money(wallet.balance)}). Please recharge ₹${(total - wallet.balance).toFixed(2)}.`,
        needsFunds: true,
      });
      return;
    }

    setBusy(true);
    const unknownG = isHi ? UNKNOWN_GOTRA_HI : UNKNOWN_GOTRA_EN;
    const common = {
      devotee_name: name.replace(/\s+/g, ' ').trim(),
      devotee_phone: phone.trim() || null,
      gotra: gotraUnknown ? unknownG : gotra.trim(),
      sankalp_purpose: purpose,
      family_members: family.trim() || null,
      coupon_code: coupon.trim() || null,
      use_points: 0,
      temple_id: temple?.id,
      temple_slug: temple?.slug,
    };

    try {
      let out;
      if (isPackage) {
        out = await post(`/packages/${encodeURIComponent(pkg.slug)}/buy`, { ...common, start_date: startDate }, lang);
      } else if (isBasket) {
        out = await post('/chadawa/book', {
          ...common,
          basket_items: basket.items,
          custom_amount: basket.total,
          combo_title: basket.title || `मंदिर चढ़ावा (${basket.items.length} सामग्री)`,
          include_prasad: prasad,
          delivery_address: prasad ? address.trim() : null,
          priest_id: priestId || null
        }, lang);
      } else if (isCombo) {
        out = await post('/chadawa/book', {
          ...common,
          combo_title: combo.title,
          custom_amount: combo.price,
          include_prasad: prasad,
          delivery_address: prasad ? address.trim() : null,
          priest_id: priestId || null
        }, lang);
      } else {
        out = await post('/chadawa/book', {
          ...common,
          offering_id: offering.id,
          include_prasad: prasad,
          delivery_address: prasad ? address.trim() : null,
          priest_id: priestId || null
        }, lang);
      }

      // Immediately deduct and refresh user's wallet
      try {
        const fresh = await fetchWallet();
        announceBalance(fresh.balance);
      } catch (err) {
        announceBalance(Math.max(0, (wallet.balance || 0) - total));
      }

      setDone(out);
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        onClose();
        openAuthModal('login');
      } else {
        setMessage({ text: e.message, needsFunds: e.status === 402 });
      }
    }
    setBusy(false);
  };

  if (done) {
    const list = done.bookings || [done.booking];
    const totalPaid = done.totals ? done.totals.total : list.reduce((s, b) => s + b.amount_paid, 0);
    return (
      <SimpleDialog label={isHi ? 'सेवा संकल्प पुष्टिकरण' : 'Booking Confirmed'} onClose={onClose}>
        <BookingDone
          isHi={isHi}
          title={isHi ? 'संकल्प सफलतापूर्वक दर्ज हुआ' : 'Your sankalp is booked'}
          text={isHi ? 'आपका संकल्प एवं चढ़ावा मंदिर के पुजारियों को भेज दिया गया है।' : 'Your sankalp and offering have been sent to the temple priests.'}
          rows={list.map((b) => [`${b.booking_number}${b.scheduled_for ? ` · ${dateOnly(b.scheduled_for)}` : ''}`, money(b.amount_paid)])}
          total={money(totalPaid)}
          balance={wallet.signedIn ? money(wallet.balance) : null}
          note={isHi ? 'चढ़ावा संपन्न होने पर 48-72 घंटों में वीडियो WhatsApp पर भेजा जाएगा।' : 'The video reaches your WhatsApp within 48-72 hours of the offering.'}
          onClose={onClose}
        />
      </SimpleDialog>
    );
  }

  const err = (k) => errors[k] && <p role="alert" id={`sb-err-${k}`} className="m-0 mt-1.5 flex items-center gap-1.5 text-[14px] font-medium text-rose-700"><Icon name="alert" className="h-4 w-4 shrink-0" strokeWidth={2} />{errors[k]}</p>;
  const chips = isBasket ? basket.items.map((it) => [it.emoji || '🍃', isHi ? it.title : (it.title_en || it.title), it.quantity])
    : isCombo && combo.items_included ? (isHi ? combo.items_included : (combo.items_included_en || combo.items_included)).map((it) => ['✓', it])
    : [];

  return (
    <SimpleDialog label={title} onClose={onClose} wide>
      <header className="mb-5 flex items-start gap-3.5 pr-12" translate="no">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[linear-gradient(160deg,#FFF9E6,#FBEFC9)] text-[26px] ring-1 ring-honey-200" aria-hidden="true">
          {isCombo ? (combo.emoji || '🪔') : isBasket ? '🧺' : (offering?.emoji || '🪔')}
        </span>
        <div className="min-w-0">
          <p className="m-0 text-[13px] font-bold uppercase tracking-[0.08em] text-honey-700 [&:lang(hi)]:tracking-normal">{isHi ? 'मंदिर सेवा संकल्प' : 'Temple seva sankalp'}</p>
          <h3 className="!m-0 !mt-0.5 font-serif !text-[22px] !font-bold !leading-snug !text-leaf-900 sm:!text-[24px]">{title}</h3>
          <p className="m-0 mt-1 flex items-center gap-1.5 text-[14px] text-stone-500"><Icon name="temple" className="h-4 w-4 text-leaf-600" strokeWidth={2} />{temple?.name || (isHi ? 'पवित्र तीर्थ धाम' : 'Sacred temple')}</p>
        </div>
      </header>

      {chips.length > 0 && (
        <div className="mb-5 rounded-2xl border border-honey-200 bg-honey-50/70 p-4" translate="no">
          <div className="mb-2.5 flex items-center justify-between gap-3">
            <span className="text-[14.5px] font-bold text-leaf-900">{isBasket ? (isHi ? `चुनी गई सामग्री (${basket.items.length})` : `Selected offerings (${basket.items.length})`) : (isHi ? 'थाली में शामिल' : 'In this thali')}</span>
            <span className="text-[17px] font-bold text-leaf-800">{money(isBasket ? basket.total : combo.price)}</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {chips.map(([icon, label, q], idx) => (
              <span key={idx} className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[13.5px] font-medium text-stone-700 ring-1 ring-inset ring-honey-200">
                <span className={icon === '✓' ? 'font-bold text-leaf-600' : ''}>{icon}</span>{label}{q ? <b className="text-leaf-800">× {q}</b> : null}
              </span>
            ))}
          </div>
        </div>
      )}

      <form translate="no" onSubmit={submit} noValidate className="space-y-4">
        <WalletStrip isHi={isHi} signedIn={wallet.signedIn} balance={wallet.balance} needed={total} onAddFunds={openWallet} onSignIn={() => openAuthModal('login')} money={money} />

        <SankalpFields
          idp="sb"
          isHi={isHi}
          twoCol
          errors={errors}
          v={{ name, phone, gotra, gotraUnknown, purpose, family }}
          set={{ name: setName, phone: setPhone, gotra: setGotra, gotraUnknown: setGotraUnknown, purpose: setPurpose, family: setFamily }}
        />

        {isPackage && (
          <div>
            <label htmlFor="sb-start" className={labelCls}>{isHi ? 'पहले सत्र की तिथि' : 'First session date'}</label>
            <input id="sb-start" type="date" min={today()} className={`${fieldCls} cursor-pointer`} value={startDate} onChange={(e) => setStartDate(e.target.value)} aria-invalid={!!errors.start} />
            {err('start')}
            <p className="m-0 mt-1.5 text-[13.5px] text-stone-500">{isHi ? `${pkg.sessions} सत्र, ${pkg.cadence}।` : `${pkg.sessions} sessions, ${pkg.cadence}.`}</p>
          </div>
        )}

        {!isPackage && (offering?.has_prasad_delivery !== false || isCombo || isBasket) && (
          <div className={`rounded-2xl border p-4 transition ${prasad ? 'border-leaf-300 bg-leaf-50/60' : 'border-cream-line bg-cream/40'}`}>
            <label className="flex cursor-pointer items-center gap-3">
              <input type="checkbox" checked={prasad} onChange={(e) => setPrasad(e.target.checked)} className="h-5 w-5 shrink-0 cursor-pointer accent-leaf-600" />
              <span className="flex-1 text-[15px] font-bold text-leaf-900">
                {isHi ? 'घर पर प्रसाद मंगवाएं' : 'Get prasad delivered home'}
                <span className="block text-[13.5px] font-normal text-stone-500">{isHi ? 'गंगाजल, भस्म, रक्षासूत्र व पंचमेवा, स्पीड पोस्ट से' : 'Gangajal, bhasma, holy thread and dry fruits by speed post'}</span>
              </span>
              <span className="shrink-0 rounded-full bg-white px-2.5 py-1 text-[14px] font-bold text-leaf-800 ring-1 ring-inset ring-cream-line">+{money(offering?.delivery_fee || 99)}</span>
            </label>
            {prasad && (
              <div className="mt-4 border-t border-cream-line pt-4">
                <label htmlFor="sb-address" className={labelCls}>{isHi ? 'पूरा पता (पिनकोड सहित)' : 'Full address with PIN code'} <span className="text-rose-600">*</span></label>
                <textarea id="sb-address" rows={2} maxLength={500} className={`${fieldCls} resize-none`} value={address} onChange={(e) => setAddress(e.target.value)} placeholder={isHi ? 'मकान नं., गली, शहर, राज्य, पिनकोड' : 'House no, street, city, state, PIN code'} aria-invalid={!!errors.address} />
                {err('address')}
              </div>
            )}
          </div>
        )}

        <div>
          <div>
            <label htmlFor="sb-coupon" className={labelCls}>{isHi ? 'कूपन कोड (वैकल्पिक)' : 'Coupon code (optional)'}</label>
            <input id="sb-coupon" className={`${fieldCls} uppercase`} value={coupon} onChange={(e) => setCoupon(e.target.value.toUpperCase())} placeholder={isHi ? 'कोड दर्ज करें' : 'Enter code'} maxLength={30} autoComplete="off" />
          </div>
        </div>

        <div className="space-y-2 rounded-2xl bg-cream/70 p-4 text-[15px] ring-1 ring-inset ring-cream-line" aria-live="polite">
          {quote && !isPackage && (
            <>
              <div className="flex justify-between text-stone-600"><span>{isHi ? 'सेवा दक्षिणा' : 'Offering'}</span><span>{money(quote.subtotal)}</span></div>
              {quote.coupon_discount > 0 && <div className="flex justify-between text-leaf-700"><span>{isHi ? `कूपन छूट (${quote.coupon_code})` : `Coupon (${quote.coupon_code})`}</span><span>-{money(quote.coupon_discount)}</span></div>}
              {quote.member_discount > 0 && <div className="flex justify-between text-leaf-700"><span>{isHi ? 'सदस्यता लाभ' : 'Member benefit'}</span><span>-{money(quote.member_discount)}</span></div>}
              {quote.delivery_fee > 0 && <div className="flex justify-between text-stone-600"><span>{isHi ? 'प्रसाद डिलीवरी' : 'Prasad delivery'}</span><span>{money(quote.delivery_fee)}</span></div>}
            </>
          )}
          <div className="flex items-baseline justify-between border-t border-dashed border-cream-line pt-2.5">
            <span className="font-bold text-leaf-900">{isHi ? 'कुल दक्षिणा' : 'Total'}</span>
            <span className="font-serif text-[24px] font-bold text-leaf-800">{money(total)}</span>
          </div>
        </div>

        <FormMessage message={message} isHi={isHi} onAddFunds={openWallet} />

        <PayButton disabled={busy} busy={busy}>
          {busy ? (isHi ? 'सेवा दर्ज हो रही है…' : 'Booking your seva…') : (isHi ? `वॉलेट से ${money(total)} दें` : `Pay ${money(total)} from wallet`)}
        </PayButton>

        {!currentUser && <p className="m-0 text-center text-[13.5px] text-stone-500">{isHi ? 'बुकिंग से पहले साइन-इन करने को कहा जाएगा।' : "You'll be asked to sign in before booking."}</p>}
      </form>
    </SimpleDialog>
  );
}

// Success view shared by the booking dialog and the event page.
export function BookingDone({ isHi, title, text, rows, total, balance, note, onClose }) {
  return (
    <div className="text-center" translate="no">
      <span className="relative mx-auto flex h-20 w-20 items-center justify-center">
        <span className="absolute inset-0 rounded-full bg-leaf-100 motion-safe:animate-ping [animation-iteration-count:2]" aria-hidden="true" />
        <span className="relative flex h-20 w-20 items-center justify-center rounded-full bg-[linear-gradient(180deg,#6DB032,#4C8008)] text-white shadow-[0_14px_30px_-12px_rgba(76,128,8,0.8)] motion-safe:animate-[popIn_0.5s_cubic-bezier(0.22,1,0.36,1)]">
          <Icon name="check" className="h-9 w-9" strokeWidth={2.6} />
        </span>
      </span>
      <h3 className="!m-0 !mt-5 font-serif !text-[24px] !font-bold !text-leaf-900">{title}</h3>
      <p className="mx-auto m-0 mt-2 max-w-[360px] text-[15px] leading-relaxed text-stone-600">{text}</p>
      <dl className="m-0 mt-5 space-y-2 rounded-2xl border border-honey-200 bg-honey-50/70 p-4 text-left text-[14.5px]">
        {rows.map(([k, v], i) => (
          <div key={i} className="flex justify-between gap-3"><dt className="text-stone-600">{k}</dt><dd className="m-0 text-right font-bold text-leaf-900">{v}</dd></div>
        ))}
        <div className="flex justify-between gap-3 border-t border-dashed border-honey-200 pt-2.5 text-[16px]"><dt className="font-bold text-leaf-900">{isHi ? 'कुल भुगतान' : 'Total paid'}</dt><dd className="m-0 font-bold text-leaf-800">{total}</dd></div>
        {balance && <div className="flex justify-between gap-3 text-[13.5px] text-stone-500"><dt>{isHi ? 'शेष वॉलेट बैलेंस' : 'Wallet balance left'}</dt><dd className="m-0">{balance}</dd></div>}
      </dl>
      {note && <p className="m-0 mt-3 flex items-start justify-center gap-2 text-[14px] text-leaf-800"><Icon name="phone" className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2} />{note}</p>}
      <Link to="/mandir-seva?tab=mine" onClick={onClose} className="mt-5 flex h-[52px] w-full items-center justify-center gap-2 rounded-full bg-leaf-600 text-[16px] font-bold text-white no-underline shadow-[0_12px_26px_-12px_rgba(76,128,8,0.8)] transition hover:-translate-y-0.5 hover:bg-leaf-700">
        {isHi ? 'मेरी बुकिंग देखें' : 'View my bookings'}<Icon name="arrow" className="h-[18px] w-[18px]" strokeWidth={2.2} />
      </Link>
    </div>
  );
}
