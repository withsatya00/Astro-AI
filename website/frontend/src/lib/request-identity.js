
// ---------------------------------------------------------------------------------------------
// Request identity. The server keeps every chat, chart and report private to one owner: the signed-in
// account (Bearer token) or, before sign-in, this browser's random client id. Every API call carries
// both, so two people never see each other's data.
// ---------------------------------------------------------------------------------------------
(function () {
  if (window.__astroIdentityInstalled) return;
  window.__astroIdentityInstalled = true;
  const ID_RE = /^[A-Za-z0-9_-]{16,64}$/;
  const read = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  let clientId = read('astro_client_id');
  if (!clientId || !ID_RE.test(clientId)) {
    const rand = (window.crypto && crypto.randomUUID) ? crypto.randomUUID().replace(/-/g, '')
      : Math.random().toString(36).slice(2) + Date.now().toString(36) + Math.random().toString(36).slice(2);
    clientId = ('c' + rand).slice(0, 40);
    try { localStorage.setItem('astro_client_id', clientId); } catch (e) { /* storage blocked: per-tab id */ }
  }
  window.ASTRO_CLIENT_ID = clientId;
  const nativeFetch = window.fetch.bind(window);
  window.fetch = function (input, init) {
    const url = typeof input === 'string' ? input : (input && input.url) || '';
    if (!url.includes('/api/v1/')) return nativeFetch(input, init);
    const headers = new Headers((init && init.headers) || (typeof input !== 'string' && input.headers) || undefined);
    if (!headers.has('X-Client-Id')) headers.set('X-Client-Id', clientId);
    const token = read('astro_access_token');
    if (token && !headers.has('Authorization')) headers.set('Authorization', 'Bearer ' + token);
    const request = typeof input === 'string' ? nativeFetch(input, Object.assign({}, init, { headers }))
      : nativeFetch(new Request(input, { headers }), init);
    return request.then(res => {
      // Token expired or invalid: drop it once and reload as a guest instead of failing every call.
      if (res.status === 401 && token && !/\/auth\/(login|register)/.test(url)) {
        try {
          localStorage.removeItem('astro_access_token');
          localStorage.removeItem('astro_user');
          if (!sessionStorage.getItem('astro_session_expired')) {
            sessionStorage.setItem('astro_session_expired', '1');
            location.reload();
          }
        } catch (e) { /* ignore */ }
      }
      return res;
    });
  };
})();
