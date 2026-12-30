import React from 'react';
import ReactDOM from 'react-dom/client';

// Site-wide helpers that set up window globals before any component renders. Order matters:
// ui-locales-extra extends the tables from ui-locales, and i18n indexes both when it starts.
import './lib/ui-locales.js';
import './lib/ui-locales-extra.js';
import './lib/i18n.js';
import './lib/request-identity.js';
import './lib/seo.js';
import './lib/banner-title.js';
import './lib/perf.js';

import './styles/index.css';
import App from './App.jsx';

// The site-wide translation engine (lib/i18n.js) has to be started once. It restores the saved language on load,
// translates text as React renders it, and reacts to the language picker. Without this call the picker does nothing.
if (typeof window !== 'undefined' && window.I18n && typeof window.I18n.init === 'function') {
  try { window.I18n.init(); } catch (e) { console.warn('Language engine failed to start:', e); }
}

const rootEl = document.getElementById('root');
if (rootEl) {
  ReactDOM.createRoot(rootEl).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
} else {
  console.warn('React root element #root not found.');
}
