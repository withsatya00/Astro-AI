import React from 'react';

// One A4 page (794 x 1123 css px) of a downloadable report: gold double frame, logo header, page footer.
// Kept off screen; downloadReportPdf() turns every [data-pdf-page] into a PDF page.
// Styles are inline-friendly Tailwind only (no hover/animation) so the image capture matches.
export function ReportPage({ title, subtitle, page, total, children }) {
  return (
    <section data-pdf-page className="relative flex h-[1123px] w-[794px] flex-col overflow-hidden bg-[#FFFDF7] px-[46px] pb-[34px] pt-[34px] font-sans text-stone-800">
      <div className="pointer-events-none absolute inset-[14px] rounded-[18px] border-[1.5px] border-[#D9B25A]" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-[20px] rounded-[14px] border border-[#EADBB0]" aria-hidden="true" />
      <svg viewBox="0 0 100 100" className="pointer-events-none absolute -right-24 -top-24 h-[340px] w-[340px] text-[#F1E3BC]" fill="none" stroke="currentColor" aria-hidden="true">
        <circle cx="50" cy="50" r="30" strokeWidth="0.5" /><circle cx="50" cy="50" r="42" strokeWidth="0.4" strokeDasharray="1.5 2" />
        {Array.from({ length: 24 }, (_, i) => <path key={i} d="M50 6v6" strokeWidth="0.5" transform={`rotate(${i * 15} 50 50)`} />)}
      </svg>

      <header className="relative flex items-center justify-between border-b border-[#EADBB0] pb-3">
        <img src="/assets/brand/logo-lockup-h120.webp" alt="Astro Jyotish" loading="eager" className="h-[42px] w-auto" />
        <div className="text-right">
          <p className="m-0 font-serif text-[17px] font-bold text-leaf-900">{title}</p>
          {subtitle && <p className="m-0 text-[11.5px] text-stone-500">{subtitle}</p>}
        </div>
      </header>

      <div className="relative flex-1 pt-5">{children}</div>

      <footer className="relative flex items-center justify-between border-t border-[#EADBB0] pt-2.5 text-[10.5px] text-stone-500">
        <span>Astro Jyotish · astrojyotish.com</span>
        <span>For guidance only. Please consult a qualified astrologer for important decisions.</span>
        <span className="font-semibold text-leaf-800">{page} / {total}</span>
      </footer>
    </section>
  );
}

// Small heading used inside report pages.
export function ReportHeading({ children, sub }) {
  return (
    <div className="mb-3">
      <h3 className="m-0 flex items-center gap-2 font-serif text-[18px] font-bold text-leaf-900">
        <span className="h-[2px] w-5 rounded bg-[#C9962F]" />{children}
      </h3>
      {sub && <p className="m-0 mt-0.5 pl-7 text-[11.5px] text-stone-500">{sub}</p>}
    </div>
  );
}

// Off-screen holder for the report pages (must be rendered, not display:none, to be captured).
export function ReportHolder({ innerRef, children }) {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed left-[-12000px] top-0 -z-10 flex flex-col gap-4" ref={innerRef}>
      {children}
    </div>
  );
}
