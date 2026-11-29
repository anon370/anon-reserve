// Monitor only static files on this origin. Never send a session or a page query.
(() => {
  'use strict';
  const current = new URL(location.href);
  const base = new URL('./', current);
  const business = document.currentScript.dataset.app === 'business';
  const paths = new Set(business ? ['acceso.html', 'panel.js'] : ['index.html', 'citas.html', 'citas.js']);
  const leaf = current.pathname.split('/').pop() || 'index.html';
  if (/^[\w-]+\.html$/.test(leaf)) paths.add(leaf);
  for (const node of document.querySelectorAll('script[src],link[rel="stylesheet"][href]')) {
    const url = new URL(node.src || node.href, current);
    if (url.origin === base.origin && url.pathname.startsWith(base.pathname)) {
      const path = url.pathname.slice(base.pathname.length);
      if (/^[\w-]+\.(js|css)$/.test(path) && [...url.searchParams.keys()].every(k => k === 'v')) paths.add(path + url.search);
    }
  }
  const fingerprints = new Map();
  let checking = false, notice, applying = false, touched = false, lastCheck = 0;
  // A live interaction may already have mutated in-memory state or sent a request.
  function protect(event) {
    if (!notice?.contains(event.target)) touched = true;
  }
  for (const type of ['pointerdown', 'keydown', 'input', 'change', 'submit']) document.addEventListener(type, protect, true);
  function inProgress() {
    return touched || document.querySelector('dialog[open], [aria-busy="true"], input:autofill') ||
      [...current.searchParams.keys()].some(k => !['vista', 'cuenta', 'trabajo'].includes(k)) || current.hash;
  }
  async function request(path, method, cache) {
    const response = await fetch(new URL(path, base), {
      method, cache, credentials: 'omit', referrerPolicy: 'no-referrer', redirect: 'error', signal: AbortSignal.timeout(12000)
    });
    if (!response.ok) throw Error('Recurso pendiente');
    return response;
  }
  function show() {
    notice = document.createElement('aside');
    notice.setAttribute('aria-label', 'Actualización de la app');
    Object.assign(notice.style, {position:'fixed',bottom:'calc(5rem + env(safe-area-inset-bottom, 0px))',right:'12px',maxWidth:'min(340px, 90vw)',zIndex:'10000',background:'#171717',color:'white',borderRadius:'12px',padding:'10px 14px',boxShadow:'0 4px 16px #0003',font:'inherit'});
    const message = document.createElement('span');
    message.setAttribute('role','status');
    message.textContent = 'Hay una actualización disponible. ';
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = 'Actualizar';
    Object.assign(button.style,{background:'white',color:'#111',border:'0',borderRadius:'8px',padding:'8px 12px',font:'inherit'});
    notice.append(message, button);
    document.body.append(notice);
    button.onclick = async () => {
      if (applying) return;
      applying = true;
      button.disabled = true;
      try {
        for (const path of paths) {
          const response = await request(path, 'GET', 'reload');
          await response.arrayBuffer();
        }
        if (inProgress()) {
          message.textContent = 'Actualización preparada. Termina lo que estás haciendo y vuelve a abrir la app.';
          button.remove();
        } else {
          location.reload();
        }
      } catch {
        message.textContent = 'No se pudo actualizar. Puedes seguir trabajando. ';
        button.disabled = false;
        applying = false;
      }
    };
  }
  async function check() {
    if (notice || checking || document.hidden || Date.now() - lastCheck < 60000) return;
    checking = true;
    lastCheck = Date.now();
    try {
      await Promise.allSettled([...paths].map(async path => {
        const r = await request(path, 'HEAD', 'no-store');
        const version = r.headers.get('etag') || r.headers.get('last-modified');
        if (!version) return;
        if (!notice && fingerprints.has(path) && fingerprints.get(path) !== version) show();
        fingerprints.set(path, version);
      }));
    } finally { checking = false; }
  }
  document.addEventListener('visibilitychange', check);
  window.addEventListener('pageshow', check);
  setInterval(check, 300000);
  check();
})();
