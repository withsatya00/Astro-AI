// Turns the hidden A4 report pages ([data-pdf-page]) inside `root` into a real PDF download.
// Each page is drawn to an image first, so Hindi text and the site fonts come out exactly as on screen.
export async function downloadReportPdf(root, filename) {
  const [{ jsPDF }, { toJpeg, getFontEmbedCSS }] = await Promise.all([import('jspdf'), import('html-to-image')]);
  const pages = Array.from(root.querySelectorAll('[data-pdf-page]'));
  if (!pages.length) throw new Error('Nothing to export');
  if (document.fonts && document.fonts.ready) await document.fonts.ready;
  // The report sits off screen, where the browser may not have fetched its images yet; load each one
  // (logo, palm photo) through a fresh Image first so no page comes out without it. Capped at 6 s.
  await Promise.all(Array.from(root.querySelectorAll('img')).map((img) => preload(img.currentSrc || img.src)));
  // fonts are embedded once and reused for every page (much faster than per page)
  const fontEmbedCSS = await getFontEmbedCSS(pages[0]).catch(() => '');

  const pdf = new jsPDF({ orientation: 'p', unit: 'mm', format: 'a4', compress: true });
  for (let i = 0; i < pages.length; i += 1) {
    const image = await toJpeg(pages[i], { quality: 0.93, pixelRatio: 2, backgroundColor: '#FFFDF7', fontEmbedCSS });
    if (i) pdf.addPage();
    pdf.addImage(image, 'JPEG', 0, 0, 210, 297, undefined, 'FAST');
  }
  pdf.save(filename);
}

function preload(src) {
  if (!src) return null;
  return new Promise((resolve) => {
    const im = new Image();
    const done = () => { clearTimeout(timer); resolve(); };
    const timer = setTimeout(done, 6000);
    im.onload = done; im.onerror = done;
    im.src = src;
  });
}

// "Rahul Sharma" -> "Rahul-Sharma"; keeps Devanagari, drops characters file systems dislike.
export const fileSafe = (s) => String(s || 'report').trim().replace(/[\\/:*?"<>|]+/g, '').replace(/\s+/g, '-').slice(0, 60) || 'report';
