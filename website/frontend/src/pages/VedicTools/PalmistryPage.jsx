import React, { useEffect, useRef, useState } from 'react';
import useLang from '../../utils/useLang.js';
import Icon from '../../components/ui/Icon.jsx';
import { ReportPage, ReportHeading, ReportHolder } from './tools/ReportPage.jsx';
import { downloadReportPdf, fileSafe } from './tools/pdf.js';
import {
  container, cardCls, fieldCls, labelCls, ToolHero, Segmented, SubmitButton, PdfButton, ResultTabs, Panel, ConsultBanner, scrollToId,
} from './tools/ToolUI.jsx';

// AI Palmistry: upload a palm photo (checked in the browser for skin tones first), scan it with
// /api/v1/calculators/analyze-palm and show lines, mounts, marks and remedies, with a 2-page PDF.

// Rejects screenshots / documents: needs enough skin-coloured pixels and not too much flat white.
function checkPalm(dataUrl) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const c = document.createElement('canvas'); c.width = 120; c.height = 120;
        const ctx = c.getContext('2d'); ctx.drawImage(img, 0, 0, 120, 120);
        const px = ctx.getImageData(0, 0, 120, 120).data;
        let skin = 0; let white = 0; const total = px.length / 4;
        for (let i = 0; i < px.length; i += 4) {
          const r = px[i]; const g = px[i + 1]; const b = px[i + 2];
          if (r > 60 && g > 40 && b > 20 && r > g && g >= b && r - g >= 10 && r - b >= 15) skin += 1;
          if ((r > 205 && g > 205 && b > 205) || (Math.abs(r - g) < 12 && Math.abs(g - b) < 12 && r + g + b > 340)) white += 1;
        }
        resolve(skin / total >= 0.2 && white / total <= 0.45);
      } catch (e) { resolve(true); }
    };
    img.onerror = () => resolve(false);
    img.src = dataUrl;
  });
}

// A drawn sample palm (skin gradient + the four main lines) to try the tool without a photo.
function samplePalm() {
  const c = document.createElement('canvas'); c.width = 300; c.height = 360;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(150, 180, 20, 150, 180, 140);
  g.addColorStop(0, '#E6B89C'); g.addColorStop(0.6, '#D69E7E'); g.addColorStop(1, '#B87D5C');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 300, 360);
  ctx.strokeStyle = '#7B3F00'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(80, 160, 90, 0.2 * Math.PI, 0.7 * Math.PI); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(90, 170); ctx.quadraticCurveTo(160, 190, 240, 220); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(80, 130); ctx.quadraticCurveTo(160, 140, 250, 120); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(150, 320); ctx.lineTo(150, 120); ctx.stroke();
  return c.toDataURL('image/jpeg');
}

const LINE_ICON = { life_line: 'heart', head_line: 'kundli', heart_line: 'lotus', fate_line: 'orbit', sun_line: 'sun', health_line: 'shield', marriage_line: 'rings' };
// The short grade goes in the chip; a long "vitality" sentence (health line) is shown as the reading instead.
const short = (t) => (t && t.length <= 40 ? t : '');
const lineGrade = (l) => l.status || l.strength || l.sharpness || l.emotional_type || short(l.vitality);
const lineText = (l) => l.longevity || l.intellect || l.nature || l.career || l.fame || l.harmony || (short(l.vitality) ? '' : l.vitality) || '';

export default function PalmistryPage() {
  const lang = useLang();
  const isHi = lang === 'hi';
  const [name, setName] = useState('');
  const [gender, setGender] = useState('Male');
  const [hand, setHand] = useState('Right');
  const [image, setImage] = useState(null);
  const [valid, setValid] = useState(null); // null = not checked, true / false
  const [drag, setDrag] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [tab, setTab] = useState('lines');
  const fileRef = useRef(null);
  const reportRef = useRef(null);

  useEffect(() => { document.title = `${isHi ? 'हस्तरेखा' : 'AI Palmistry'} | Astro Jyotish`; }, [isHi]);
  useEffect(() => { window.scrollTo({ top: 0 }); }, []);

  const takeImage = async (dataUrl) => {
    setImage(dataUrl); setResult(null); setError('');
    setValid(await checkPalm(dataUrl));
  };
  const onFile = (file) => {
    if (!file || !file.type.startsWith('image/')) { setError(isHi ? 'कृपया एक फोटो फ़ाइल चुनें।' : 'Please choose a photo file.'); return; }
    const reader = new FileReader();
    reader.onload = (ev) => takeImage(ev.target.result);
    reader.readAsDataURL(file);
  };

  const scan = async (e) => {
    e.preventDefault();
    if (!image) { setError(isHi ? 'पहले हथेली की फोटो लगाएँ।' : 'Add a palm photo first.'); return; }
    if (!valid) return;
    setBusy(true); setError('');
    try {
      const res = await fetch('/api/v1/calculators/analyze-palm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image_base64: image, name: name.trim() || (isHi ? 'जिज्ञासु' : 'Seeker'), gender, dominant_hand: hand }),
      });
      const out = await res.json().catch(() => ({}));
      if (!res.ok) { setValid(false); throw new Error(typeof out.detail === 'string' ? out.detail : (isHi ? 'हथेली का विश्लेषण नहीं हो सका।' : 'The palm could not be read.')); }
      setResult({ ...out, name: name.trim(), image });
      setTab('lines');
      scrollToId('palm-result');
    } catch (err) { setError(err.message || (isHi ? 'सर्वर से संपर्क नहीं हो सका।' : 'Could not reach the server.')); }
    setBusy(false);
  };

  const uploader = (
    <form onSubmit={scan} noValidate className={`${cardCls} relative overflow-hidden p-5 sm:p-7`}>
      <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1.5 bg-[linear-gradient(90deg,#6DB032,#D9A441,#6DB032)]" />
      <div
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); onFile(e.dataTransfer.files?.[0]); }}
        className={`relative flex min-h-[260px] flex-col items-center justify-center overflow-hidden rounded-[22px] border-2 border-dashed p-4 text-center transition ${drag ? 'border-leaf-500 bg-leaf-50' : 'border-honey-300 bg-[linear-gradient(180deg,#FFFDF5,#FBF4DF)]'}`}
      >
        {image ? (
          <div className="relative h-[240px] w-[200px] overflow-hidden rounded-2xl shadow-[0_18px_34px_-20px_rgba(24,62,17,0.7)] ring-4 ring-white">
            <img src={image} alt={isHi ? 'आपकी हथेली' : 'Your palm'} className="h-full w-full object-cover" />
            {busy && (
              <>
                <span className="absolute inset-0 bg-[linear-gradient(rgba(76,128,8,0.12)_1px,transparent_1px),linear-gradient(90deg,rgba(76,128,8,0.12)_1px,transparent_1px)] bg-[size:20px_20px]" aria-hidden="true" />
                <span className="absolute inset-x-0 h-1 bg-[linear-gradient(90deg,transparent,#8BC34A,transparent)] shadow-[0_0_18px_4px_rgba(139,195,74,0.8)] motion-safe:animate-[scanY_1.6s_ease-in-out_infinite_alternate]" aria-hidden="true" />
              </>
            )}
            {valid === true && !busy && <span className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-leaf-600 text-white ring-2 ring-white"><Icon name="check" className="h-4 w-4" strokeWidth={3} /></span>}
          </div>
        ) : (
          <>
            <span className="flex h-20 w-20 items-center justify-center rounded-full bg-white text-[40px] shadow-[0_14px_30px_-16px_rgba(185,139,39,0.8)] ring-1 ring-honey-200 motion-safe:animate-[floatY_4s_ease-in-out_infinite]" aria-hidden="true">✋</span>
            <p className="m-0 mt-4 font-serif text-[20px] font-bold text-leaf-900">{isHi ? 'हथेली की फोटो यहाँ लाएँ' : 'Drop your palm photo here'}</p>
            <p className="m-0 mt-1 text-[14.5px] text-stone-500">{isHi ? 'या नीचे के बटन से चुनें · JPG, PNG' : 'or choose one below · JPG, PNG'}</p>
          </>
        )}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <button type="button" onClick={() => fileRef.current?.click()} className="flex h-12 cursor-pointer items-center justify-center gap-2 rounded-full border-0 bg-white text-[15px] font-bold text-leaf-800 ring-2 ring-inset ring-leaf-200 transition hover:bg-leaf-600 hover:text-white hover:ring-leaf-600">
          <Icon name="plus" className="h-[18px] w-[18px]" strokeWidth={2.4} />{image ? (isHi ? 'दूसरी फोटो' : 'Change photo') : (isHi ? 'फोटो चुनें' : 'Choose photo')}
        </button>
        <button type="button" onClick={() => takeImage(samplePalm())} className="flex h-12 cursor-pointer items-center justify-center gap-2 rounded-full border-0 bg-honey-50 text-[15px] font-bold text-honey-700 ring-2 ring-inset ring-honey-200 transition hover:bg-honey-100">
          <Icon name="eye" className="h-[18px] w-[18px]" strokeWidth={2} />{isHi ? 'नमूना हथेली' : 'Try a sample'}
        </button>
        <input ref={fileRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
      </div>

      {valid === false && (
        <p role="alert" className="m-0 mt-4 flex items-start gap-2 rounded-2xl bg-rose-50 p-3.5 text-[14.5px] font-medium text-rose-800 ring-1 ring-inset ring-rose-200">
          <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2} />{isHi ? 'यह हथेली की साफ़ फोटो नहीं लगती। स्क्रीनशॉट या दस्तावेज़ नहीं चलेंगे; अपनी खुली हथेली की फोटो लें।' : "This doesn't look like a clear palm photo. Screenshots and documents won't work; take a photo of your open palm."}
        </p>
      )}

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="palm-name" className={labelCls}><Icon name="user" className="h-4 w-4 text-leaf-600" strokeWidth={2} />{isHi ? 'आपका नाम (वैकल्पिक)' : 'Your name (optional)'}</label>
          <input id="palm-name" className={fieldCls} value={name} onChange={(e) => setName(e.target.value)} placeholder={isHi ? 'उदा. राहुल' : 'e.g. Rahul'} autoComplete="name" />
        </div>
        <div>
          <span className={labelCls}>{isHi ? 'लिंग' : 'Gender'}</span>
          <Segmented value={gender} onChange={setGender} label="Gender" options={[['Male', isHi ? 'पुरुष' : 'Male'], ['Female', isHi ? 'स्त्री' : 'Female']]} />
        </div>
        <div>
          <span className={labelCls}>{isHi ? 'कौन सा हाथ' : 'Which hand'}</span>
          <Segmented value={hand} onChange={setHand} label="Hand" options={[['Right', isHi ? 'दायाँ' : 'Right'], ['Left', isHi ? 'बायाँ' : 'Left']]} />
        </div>
      </div>
      {error && <p role="alert" className="m-0 mt-4 flex items-start gap-2 rounded-2xl bg-rose-50 p-3.5 text-[14.5px] font-medium text-rose-800 ring-1 ring-inset ring-rose-200"><Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2} />{error}</p>}
      <div className="mt-6"><SubmitButton busy={busy} icon="sparkle" disabled={!image || valid === false}>{busy ? (isHi ? 'रेखाएँ पढ़ी जा रही हैं…' : 'Reading your lines…') : (isHi ? 'हथेली स्कैन करें' : 'Scan my palm')}</SubmitButton></div>
    </form>
  );

  return (
    <div className="ui-v2 w-full overflow-x-clip bg-cream pb-16" lang={lang} translate="no">
      <ToolHero
        isHi={isHi}
        kicker={isHi ? 'AI हस्तरेखा शास्त्र' : 'AI palmistry'}
        lead={isHi ? 'आपकी हथेली में लिखा' : 'Read what your'}
        highlight={isHi ? 'भाग्य पढ़ें' : 'palm says'}
        sub={isHi ? 'हथेली की एक साफ़ फोटो से सात मुख्य रेखाएँ, सात पर्वत, शुभ चिन्ह और उपाय जानें। रिपोर्ट PDF में भी डाउनलोड करें।' : 'One clear photo of your palm reads the seven main lines, seven mounts, sacred marks and remedies, with a PDF report to keep.'}
        points={[
          ['sun', isHi ? 'अच्छी रोशनी में, खुली हथेली की फोटो लें' : 'Take the photo in good light, palm open'],
          ['user', isHi ? 'पुरुष: दायाँ हाथ · स्त्री: बायाँ हाथ (परंपरा)' : 'Tradition: men read the right hand, women the left'],
          ['lock', isHi ? 'फोटो सिर्फ़ विश्लेषण के लिए, सेव नहीं होती' : 'Your photo is used only for the reading'],
        ]}
        aside={uploader}
      />

      {result && (
        <div id="palm-result" className={`${container} mt-10 scroll-mt-24 space-y-6 sm:mt-12`}>
          <section className="relative isolate overflow-hidden rounded-[30px] bg-[radial-gradient(120%_140%_at_0%_0%,#3E7A1E_0%,#1F4A12_55%,#173A0E_100%)] p-5 text-white shadow-[0_30px_60px_-34px_rgba(24,62,17,0.9)] sm:p-8">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
              <img src={result.image} alt="" className="h-32 w-28 shrink-0 self-center rounded-2xl object-cover ring-4 ring-white/15 sm:self-auto" />
              <div className="min-w-0 flex-1 text-center sm:text-left">
                <p className="m-0 text-[13px] font-bold uppercase tracking-[0.12em] text-honey-200 [&:lang(hi)]:tracking-normal">{isHi ? 'हस्तरेखा रिपोर्ट' : 'Palm reading'}{result.name ? ` · ${result.name}` : ''}</p>
                <h2 className="!m-0 !mt-1 font-serif !text-[24px] !font-bold !leading-snug !text-white sm:!text-[30px]">{result.hand_element}</h2>
                <p className="m-0 mt-2 text-[15.5px] leading-relaxed text-white/80">{result.element_desc}</p>
              </div>
            </div>
            <div className="mt-6 flex flex-col gap-3 border-t border-white/15 pt-5 sm:flex-row">
              <PdfButton isHi={isHi} onDownload={() => downloadReportPdf(reportRef.current, `Palm-Reading-${fileSafe(result.name || 'report')}.pdf`)} className="w-full sm:w-auto" />
              <button type="button" onClick={() => { setResult(null); setImage(null); setValid(null); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-full border-0 bg-white/10 px-6 text-[15.5px] font-semibold text-white ring-1 ring-inset ring-white/25 transition hover:bg-white hover:text-leaf-900">
                <Icon name="plus" className="h-[18px] w-[18px]" strokeWidth={2.2} />{isHi ? 'दूसरी हथेली स्कैन करें' : 'Scan another palm'}
              </button>
            </div>
          </section>

          <ResultTabs active={tab} onChange={setTab} tabs={[
            ['lines', isHi ? 'मुख्य रेखाएँ' : 'Main lines', 'waves'],
            ['mounts', isHi ? 'ग्रह पर्वत' : 'Mounts', 'planet'],
            ['marks', isHi ? 'शुभ चिन्ह' : 'Sacred marks', 'star'],
            ['remedies', isHi ? 'उपाय' : 'Remedies', 'gem'],
          ]} />

          <div key={tab} className="motion-safe:animate-[popIn_0.4s_ease-out]">
            {tab === 'lines' && (
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {Object.entries(result.lines || {}).map(([key, l], i) => (
                  <article key={key} style={{ animationDelay: `${i * 60}ms` }} className={`${cardCls} group p-5 transition hover:-translate-y-1 motion-safe:animate-[popIn_0.5s_ease-out_backwards]`}>
                    <div className="flex items-start gap-3">
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[linear-gradient(180deg,#6DB032,#4C8008)] text-white shadow-[0_10px_20px_-10px_rgba(76,128,8,0.9)] transition group-hover:rotate-[-6deg] group-hover:scale-110"><Icon name={LINE_ICON[key] || 'waves'} className="h-6 w-6" strokeWidth={1.8} /></span>
                      <div className="min-w-0">
                        <h3 className="!m-0 font-serif !text-[18.5px] !font-bold !leading-snug !text-leaf-900">{l.name}</h3>
                        {lineGrade(l) && <span className="mt-1 inline-block rounded-full bg-honey-100 px-2.5 py-0.5 text-[13px] font-semibold text-honey-700">{lineGrade(l)}</span>}
                      </div>
                    </div>
                    <p className="m-0 mt-3.5 text-[15px] leading-relaxed text-stone-700">{lineText(l)}</p>
                    {l.notes && <p className="m-0 mt-3 rounded-2xl bg-cream/70 p-3 text-[14px] leading-relaxed text-stone-600 ring-1 ring-inset ring-cream-line">{l.notes}</p>}
                  </article>
                ))}
              </div>
            )}
            {tab === 'mounts' && (
              <Panel icon="planet" title={isHi ? 'सात ग्रह पर्वत' : 'The seven mounts'} sub={isHi ? 'अंगुलियों के नीचे के उभार' : 'The pads beneath the fingers'}>
                <div className="grid gap-4 md:grid-cols-2">
                  {(result.mounts || []).map((m) => (
                    <article key={m.name} className="rounded-2xl bg-[linear-gradient(180deg,#FFFFFF,#FBF7EA)] p-4 ring-1 ring-inset ring-cream-line">
                      <div className="flex items-center justify-between gap-3">
                        <h3 className="!m-0 font-serif !text-[17px] !font-bold !text-leaf-900">{m.name}</h3>
                        <span className="font-serif text-[22px] font-bold text-leaf-800">{m.score}<span className="text-[13px] text-stone-500">%</span></span>
                      </div>
                      <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-cream ring-1 ring-inset ring-cream-line"><div className="h-full rounded-full bg-[linear-gradient(90deg,#F3D27A,#6DB032)] transition-[width] duration-1000" style={{ width: `${m.score}%` }} /></div>
                      <p className="m-0 mt-2 text-[14px] text-stone-600"><b className="text-leaf-800">{m.status}</b> · {m.significance}</p>
                    </article>
                  ))}
                </div>
              </Panel>
            )}
            {tab === 'marks' && (
              <div className="grid gap-4 md:grid-cols-3">
                {(result.sacred_marks || []).map((s) => (
                  <article key={s.mark} className="relative isolate overflow-hidden rounded-[24px] bg-[linear-gradient(160deg,#FFF9E6,#FBEFC9)] p-5 ring-1 ring-inset ring-honey-200 transition hover:-translate-y-1">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-honey-700 ring-1 ring-honey-200"><Icon name="star" className="h-6 w-6" strokeWidth={1.8} /></span>
                    <h3 className="!m-0 !mt-3 font-serif !text-[18px] !font-bold !text-leaf-900">{s.mark}</h3>
                    <p className="m-0 mt-1 flex items-center gap-1.5 text-[13.5px] font-semibold text-honey-700"><Icon name="globe" className="h-3.5 w-3.5" strokeWidth={2} />{s.location}</p>
                    <p className="m-0 mt-2.5 text-[15px] leading-relaxed text-stone-700">{s.result}</p>
                  </article>
                ))}
              </div>
            )}
            {tab === 'remedies' && (
              <div className="grid gap-4 md:grid-cols-2">
                {[['gem', isHi ? 'रत्न' : 'Gemstone', result.remedies?.gemstone], ['lotus', isHi ? 'रुद्राक्ष' : 'Rudraksha', result.remedies?.rudraksha], ['sun', isHi ? 'मंत्र' : 'Mantra', result.remedies?.mantra], ['heart', isHi ? 'दान' : 'Charity', result.remedies?.daan]].filter(([, , v]) => v).map(([icon, k, v]) => (
                  <article key={k} className={`${cardCls} flex items-start gap-4 p-5 transition hover:-translate-y-0.5`}>
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[linear-gradient(160deg,#FFF9E6,#FBEFC9)] text-honey-700 ring-1 ring-honey-200"><Icon name={icon} className="h-6 w-6" strokeWidth={1.8} /></span>
                    <div><h3 className="!m-0 font-serif !text-[18.5px] !font-bold !text-leaf-900">{k}</h3><p className="m-0 mt-1 text-[15px] leading-relaxed text-stone-700">{v}</p></div>
                  </article>
                ))}
              </div>
            )}
          </div>

          <ConsultBanner isHi={isHi} />
          <ReportHolder innerRef={reportRef}><PalmReport r={result} isHi={isHi} /></ReportHolder>
        </div>
      )}
    </div>
  );
}

function PalmReport({ r, isHi }) {
  const T = isHi ? 'हस्तरेखा रिपोर्ट' : 'Palm reading report';
  const sub = r.name || (isHi ? 'हस्तरेखा विश्लेषण' : 'Palm analysis');
  return (
    <>
      <ReportPage title={T} subtitle={sub} page={1} total={2}>
        <p className="m-0 text-center font-serif text-[15px] text-[#A16207]">॥ श्री गणेशाय नमः ॥</p>
        <div className="mt-4 flex items-center gap-6 rounded-2xl bg-[#2F5A16] p-5 text-white">
          <img src={r.image} alt="" className="h-[150px] w-[125px] rounded-xl object-cover ring-4 ring-white/20" />
          <div>
            <p className="m-0 text-[11.2px] font-bold uppercase text-[#F3D27A]">{T}{r.name ? ` · ${r.name}` : ''}</p>
            <p className="m-0 mt-1 font-serif text-[22px] font-bold leading-snug !text-white">{r.hand_element}</p>
            <p className="m-0 mt-2 text-[12.5px] leading-relaxed text-white/90">{r.element_desc}</p>
          </div>
        </div>
        <div className="mt-6"><ReportHeading>{isHi ? 'मुख्य रेखाएँ' : 'Main lines'}</ReportHeading></div>
        <div className="space-y-2">
          {Object.entries(r.lines || {}).map(([key, l]) => (
            <div key={key} className="rounded-xl bg-[#FFFDF7] p-3 ring-1 ring-inset ring-[#EADBB0]">
              <div className="flex items-center justify-between"><b className="text-[13px] text-leaf-900">{l.name}</b><span className="rounded-full bg-[#FBF0D2] px-2 py-0.5 text-[10.5px] font-bold text-[#A16207]">{lineGrade(l)}</span></div>
              <p className="m-0 mt-1 text-[11.5px] leading-snug text-stone-700">{lineText(l)}</p>
              {l.notes && <p className="m-0 mt-0.5 text-[11.2px] leading-snug text-stone-500">{l.notes}</p>}
            </div>
          ))}
        </div>
      </ReportPage>
      <ReportPage title={T} subtitle={sub} page={2} total={2}>
        <ReportHeading>{isHi ? 'ग्रह पर्वत' : 'Mounts'}</ReportHeading>
        <div className="grid grid-cols-2 gap-2.5">
          {(r.mounts || []).map((m) => (
            <div key={m.name} className="rounded-xl bg-[#FFFDF7] p-3 ring-1 ring-inset ring-[#EADBB0]">
              <div className="flex items-center justify-between"><b className="text-[12.5px] text-leaf-900">{m.name}</b><b className="text-[13px] text-[#4C8008]">{m.score}%</b></div>
              <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[#F1E7CC]"><div className="h-full rounded-full bg-[#6DB032]" style={{ width: `${m.score}%` }} /></div>
              <p className="m-0 mt-1 text-[11.2px] text-stone-600">{m.status} · {m.significance}</p>
            </div>
          ))}
        </div>
        <div className="mt-5"><ReportHeading>{isHi ? 'शुभ चिन्ह' : 'Sacred marks'}</ReportHeading></div>
        <div className="space-y-2">
          {(r.sacred_marks || []).map((s) => (
            <div key={s.mark} className="rounded-xl bg-[#FBF5E3] p-3 ring-1 ring-inset ring-[#EADBB0]"><b className="text-[12.5px] text-leaf-900">{s.mark}</b> <span className="text-[11.2px] text-stone-500">· {s.location}</span><p className="m-0 mt-0.5 text-[11.5px] text-stone-700">{s.result}</p></div>
          ))}
        </div>
        <div className="mt-5"><ReportHeading>{isHi ? 'उपाय' : 'Remedies'}</ReportHeading></div>
        <div className="grid grid-cols-2 gap-2.5 text-[11.5px]">
          {[[isHi ? 'रत्न' : 'Gemstone', r.remedies?.gemstone], [isHi ? 'रुद्राक्ष' : 'Rudraksha', r.remedies?.rudraksha], [isHi ? 'मंत्र' : 'Mantra', r.remedies?.mantra], [isHi ? 'दान' : 'Charity', r.remedies?.daan]].map(([k, v]) => (
            <div key={k} className="rounded-xl bg-[#F3F8EA] p-3 ring-1 ring-inset ring-[#D7E8BF]"><b className="text-[12px] text-leaf-900">{k}</b><p className="m-0 mt-0.5 text-stone-700">{v}</p></div>
          ))}
        </div>
      </ReportPage>
    </>
  );
}
