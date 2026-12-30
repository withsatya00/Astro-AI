import React from 'react';
import { Link } from 'react-router-dom';
import Icon from '../../components/ui/Icon.jsx';
import Button from '../../components/ui/Button.jsx';
import ZodiacChakra from '../../components/ui/ZodiacChakra.jsx';
import { LANGUAGE_HI } from '../HomePage/homeCopy.js';

const enter = 'motion-safe:animate-[heroIn_0.7s_cubic-bezier(0.22,1,0.36,1)_both]';

// Portrait: the cut-out studio photo when there is one, then the directory photo, then the drawn avatar.
const onPortraitError = (a) => (ev) => {
  const img = ev.currentTarget;
  const step = Number(img.dataset.fallback || 0);
  const next = [a.avatar, a.fallbackAvatar || '/assets/portraits/default-avatar.svg'][step];
  if (next) { img.dataset.fallback = String(step + 1); img.src = next; } else img.onerror = null;
};

export default function AstrologerCard({ a, c, lang, saved, onToggleSave, onAction, index = 0 }) {
  const online = a.availability === 'online';
  const slug = a.slug || a.id;
  const name = lang === 'hi' ? a.name_hi || a.name : a.name;
  const title = lang === 'hi' ? a.title_hi || a.title : a.title;
  const languages = (a.languages || []).slice(0, 3).map((l) => (lang === 'hi' ? LANGUAGE_HI[l] || l : l)).join(', ');
  const tags = (a.specialties || []).slice(0, 2);
  const hasReviews = Number(a.review_count) > 0;
  const profile = `/astrologers/${slug}`;

  const portrait = (
    <img
      src={`/assets/portraits/individual/${slug}.webp`}
      onError={onPortraitError(a)}
      alt={name}
      width="208"
      height="208"
      loading="lazy"
      decoding="async"
      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
    />
  );
  const saveButton = (cls) => (
    <button
      type="button"
      onClick={onToggleSave}
      aria-pressed={saved}
      aria-label={saved ? c.unsave : c.save}
      className={`flex items-center justify-center rounded-full shadow-sm ring-1 transition duration-300 hover:scale-110 active:scale-95 ${cls} ${saved ? 'bg-rose-50 text-rose-500 ring-rose-200' : 'bg-white/90 text-stone-500 ring-cream-line hover:text-rose-500'}`}
    >
      <Icon name="heart" className={`h-[17px] w-[17px] transition-transform duration-300 ${saved ? 'scale-110 fill-current' : ''}`} strokeWidth={1.9} />
    </button>
  );
  const callButton = (cls) => (
    <button
      type="button"
      onClick={() => onAction(`/consultation/${slug}?call=true`)}
      aria-label={`${c.call} ${name}`}
      className={`flex shrink-0 items-center justify-center rounded-full bg-white text-leaf-700 ring-2 ring-inset ring-leaf-200 transition duration-300 hover:-translate-y-0.5 hover:bg-leaf-600 hover:text-white hover:ring-leaf-600 active:scale-95 ${cls}`}
    >
      <Icon name="phone" className="h-[18px] w-[18px]" strokeWidth={1.9} />
    </button>
  );
  const price = Math.round(a.price_per_minute || 20);

  return (
    <>
    {/* phones: a compact side-by-side card, so several fit on one screen */}
    <article
      className={`group relative isolate overflow-hidden rounded-[22px] border border-cream-line bg-white p-3.5 shadow-[0_14px_30px_-24px_rgba(24,62,17,0.6)] transition duration-300 active:scale-[0.99] min-[560px]:hidden ${enter}`}
      style={{ animationDelay: `${Math.min(index, 8) * 70}ms` }}
    >
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(90%_75%_at_0%_0%,#EAF3D3_0%,rgba(251,239,201,0.55)_45%,transparent_75%)]" />
      <ZodiacChakra className="pointer-events-none absolute -left-12 -top-12 -z-10 h-40 w-40 text-honey-500/25" />

      <div className="flex gap-3.5">
        <div className="flex w-[90px] shrink-0 flex-col items-center">
          <Link to={profile} className="relative block" aria-label={name}>
            <span className="block h-[86px] w-[86px] overflow-hidden rounded-full bg-cream shadow-[0_10px_20px_-10px_rgba(24,62,17,0.6)] outline outline-2 outline-offset-2 outline-honey-300 ring-[3px] ring-white">{portrait}</span>
            <span className="absolute bottom-0 right-0 flex h-6 w-6 items-center justify-center rounded-full bg-leaf-600 text-white ring-[3px] ring-white" title={c.verified}>
              <Icon name="check" className="h-3 w-3" strokeWidth={3} />
            </span>
          </Link>
          {online && (
            <span className="mt-2.5 flex items-center gap-1.5 rounded-full bg-white px-2 py-0.5 text-[11.5px] font-semibold text-leaf-700 shadow-sm ring-1 ring-leaf-100">
              <span className="relative flex h-1.5 w-1.5"><span className="absolute inset-0 animate-ping rounded-full bg-leaf-400 opacity-60 motion-reduce:hidden" /><span className="relative h-1.5 w-1.5 rounded-full bg-leaf-500" /></span>
              {c.online}
            </span>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start gap-2">
            <div className="min-w-0 flex-1">
              <h3 className="m-0 font-sans text-[16px] font-bold leading-snug text-leaf-900">
                <Link to={profile} className="line-clamp-2">{name}</Link>
              </h3>
              <p className="m-0 mt-0.5 line-clamp-1 text-[12.5px] text-stone-500">{title}</p>
            </div>
            {saveButton('-mr-1 -mt-1 h-8 w-8')}
          </div>

          {tags.length > 0 && (
            <ul className="m-0 mt-2 flex list-none p-0">
              {tags.slice(0, 1).map((tag) => (
                <li key={tag} className="min-w-0 max-w-full truncate rounded-full bg-leaf-50 px-2 py-0.5 text-[11.5px] font-medium text-leaf-700 ring-1 ring-inset ring-leaf-100" title={tag}>{tag}</li>
              ))}
            </ul>
          )}

          <ul className="m-0 mt-2.5 list-none space-y-1 p-0 text-[13px] text-stone-600">
            <li className="flex items-center gap-1.5">
              <Icon name="badge" className="h-3.5 w-3.5 shrink-0 text-honey-600" strokeWidth={1.9} />
              <span className="truncate"><strong className="font-bold text-leaf-900">{a.experience_years}+</strong> {c.expYears}</span>
            </li>
            <li className="flex items-center gap-1.5">
              <Icon name="language" className="h-3.5 w-3.5 shrink-0 text-leaf-600" strokeWidth={1.9} />
              <span className="truncate font-medium text-leaf-900" title={languages}>{languages}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-2 border-t border-dashed border-cream-line pt-3">
        <span className="mr-auto flex min-w-0 items-center gap-2">
          <span translate="no" className="text-[19px] font-extrabold leading-none text-leaf-900">₹{price}<span className="text-[12.5px] font-medium text-stone-500">{c.perMin}</span></span>
          {hasReviews ? (
            <span className="flex items-center gap-0.5 text-[12.5px] font-semibold text-leaf-900">
              <Icon name="star" className="h-3.5 w-3.5 text-honey-500" strokeWidth={1.5} />
              {Number(a.rating).toFixed(1)}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-honey-100 px-2 py-0.5 text-[11px] font-bold text-honey-700">
              <Icon name="sparkle" className="h-2.5 w-2.5" strokeWidth={2} />
              {c.newLabel}
            </span>
          )}
        </span>
        <Button size="sm" icon="chat" onClick={() => onAction(`/consultation/${slug}`)} className="!h-10 !px-4">{c.chat}</Button>
        {callButton('h-10 w-10')}
      </div>
    </article>

    {/* tablets and up: the tall card */}
    <article
      className={`group relative isolate hidden h-full flex-col min-[560px]:flex overflow-hidden rounded-[24px] border border-cream-line bg-white shadow-[0_16px_36px_-26px_rgba(24,62,17,0.55)] transition duration-500 ease-out hover:-translate-y-2 hover:border-honey-300 hover:shadow-[0_30px_50px_-22px_rgba(24,62,17,0.42),0_14px_36px_-10px_rgba(214,170,70,0.42),0_0_0_1px_rgba(214,170,70,0.28)] ${enter}`}
      style={{ animationDelay: `${Math.min(index, 8) * 70}ms` }}
    >
      {/* warm glow that fills the card from the bottom on hover */}
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(130%_75%_at_50%_105%,rgba(251,236,190,0.85)_0%,rgba(234,243,211,0.45)_45%,transparent_75%)] opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

      {/* header band */}
      <div className="relative h-24 overflow-hidden bg-[linear-gradient(120deg,#EAF3D3_0%,#F7F4E2_55%,#FBEFC9_100%)]">
        <ZodiacChakra className="absolute -right-10 -top-14 h-44 w-44 text-honey-500/30 transition duration-1000 group-hover:rotate-45" />
        {online && (
          <span className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-1 text-[12px] font-semibold text-leaf-700 shadow-sm">
            <span className="relative flex h-2 w-2"><span className="absolute inset-0 animate-ping rounded-full bg-leaf-400 opacity-60 motion-reduce:hidden" /><span className="relative h-2 w-2 rounded-full bg-leaf-500" /></span>
            {c.online}
          </span>
        )}
        <button
          type="button"
          onClick={onToggleSave}
          aria-pressed={saved}
          aria-label={saved ? c.unsave : c.save}
          className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full shadow-sm ring-1 transition duration-300 hover:scale-110 active:scale-95 ${saved ? 'bg-rose-50 text-rose-500 ring-rose-200' : 'bg-white/90 text-stone-500 ring-white hover:text-rose-500'}`}
        >
          <Icon name="heart" className={`h-[18px] w-[18px] transition-transform duration-300 ${saved ? 'scale-110 fill-current' : ''}`} strokeWidth={1.9} />
        </button>
      </div>

      <div className="-mt-14 flex flex-1 flex-col items-center px-4 pb-4 text-center sm:px-5 sm:pb-5">
        <Link to={profile} className="relative block" aria-label={name}>
          <span className="block h-[104px] w-[104px] overflow-hidden rounded-full bg-cream shadow-[0_12px_24px_-12px_rgba(24,62,17,0.6)] outline outline-2 outline-offset-[3px] outline-honey-300 ring-4 ring-white transition duration-500 group-hover:outline-honey-500">
            <img
              src={`/assets/portraits/individual/${slug}.webp`}
              onError={onPortraitError(a)}
              alt={name}
              width="208"
              height="208"
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
            />
          </span>
          <span className="absolute bottom-0.5 right-0.5 flex h-7 w-7 items-center justify-center rounded-full bg-leaf-600 text-white ring-[3px] ring-white" title={c.verified}>
            <Icon name="check" className="h-3.5 w-3.5" strokeWidth={3} />
          </span>
        </Link>

        <h3 className="m-0 mt-4 font-sans text-[17.5px] font-bold leading-snug text-leaf-900">
          <Link to={profile} className="line-clamp-1 transition-colors hover:text-leaf-600">{name}</Link>
        </h3>
        <p className="m-0 mt-0.5 line-clamp-1 text-[13.5px] text-stone-500">{title}</p>

        {tags.length > 0 && (
          <ul className="m-0 mt-3 flex w-full list-none flex-nowrap justify-center gap-1.5 p-0">
            {tags.map((tag) => (
              <li key={tag} className="min-w-0 max-w-[50%] truncate rounded-full bg-leaf-50 px-2.5 py-1 text-[12px] font-medium text-leaf-700 ring-1 ring-inset ring-leaf-100" title={tag}>{tag}</li>
            ))}
          </ul>
        )}

        <div className="mt-4 w-full divide-y divide-cream-line rounded-2xl border border-cream-line bg-cream/60 text-left text-[14px]">
          <div className="flex items-center gap-2.5 px-3 py-2.5">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-honey-100 text-honey-700"><Icon name="badge" className="h-4 w-4" strokeWidth={1.8} /></span>
            <span className="truncate text-stone-600"><strong className="font-bold text-leaf-900">{a.experience_years}+</strong> {c.expYears}</span>
          </div>
          <div className="flex items-center gap-2.5 px-3 py-2.5">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-leaf-50 text-leaf-700"><Icon name="language" className="h-4 w-4" strokeWidth={1.8} /></span>
            <span className="truncate font-semibold text-leaf-900" title={languages}>{languages}</span>
          </div>
        </div>

        <div className="mt-3 flex w-full items-center justify-between text-[13.5px]">
          {hasReviews ? (
            <span className="flex items-center gap-1 font-semibold text-leaf-900">
              <Icon name="star" className="h-4 w-4 fill-current text-honey-500" strokeWidth={1.5} />
              {Number(a.rating).toFixed(1)}
              <span className="font-normal text-stone-500">({Number(a.review_count).toLocaleString('en-IN')} {c.reviews})</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-honey-100 px-2.5 py-0.5 text-[12px] font-bold text-honey-700">
              <Icon name="sparkle" className="h-3 w-3" strokeWidth={2} />
              {c.newLabel}
            </span>
          )}
          <Link to={profile} className="group/link inline-flex items-center gap-1 font-semibold text-leaf-700 transition-colors hover:text-leaf-900">
            {c.viewProfile}
            <Icon name="arrow" className="h-3.5 w-3.5 transition-transform group-hover/link:translate-x-0.5" strokeWidth={2.2} />
          </Link>
        </div>

        <div className="min-h-3 flex-1" aria-hidden="true" />
        <div className="mt-1 flex w-full items-center gap-2 border-t border-dashed border-cream-line pt-4">
          <span className="mr-auto text-left leading-tight">
            <span translate="no" className="block text-[20px] font-extrabold text-leaf-900">₹{Math.round(a.price_per_minute || 20)}<span className="text-[13px] font-medium text-stone-500">{c.perMin}</span></span>
          </span>
          <Button size="sm" icon="chat" onClick={() => onAction(`/consultation/${slug}`)} className="!h-10 !px-4">{c.chat}</Button>
          <button
            type="button"
            onClick={() => onAction(`/consultation/${slug}?call=true`)}
            aria-label={`${c.call} ${name}`}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-leaf-700 ring-2 ring-inset ring-leaf-200 transition duration-300 hover:-translate-y-0.5 hover:bg-leaf-600 hover:text-white hover:ring-leaf-600 active:scale-95"
          >
            <Icon name="phone" className="h-[18px] w-[18px]" strokeWidth={1.9} />
          </button>
        </div>
      </div>
    </article>
    </>
  );
}
