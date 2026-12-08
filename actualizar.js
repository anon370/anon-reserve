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
    if (!notice?.contains(event.target) && !event.target.closest?.('[data-version-panel]')) touched = true;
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
          prepared = true;
          button.remove();
          renderProfile();
        } else {
          location.reload();
        }
      } catch {
        message.textContent = 'No se pudo actualizar. Puedes seguir trabajando. ';
        button.disabled = false;
        applying = false;
        renderProfile();
      }
    };
  }
  async function check(force) {
    if (checking || document.hidden || (force !== true && Date.now() - lastCheck < 60000)) return;
    lookupVersion();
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
  // Increase this number and the same-origin version.json together for each app release.
  const installedVersion = 18;
  let latestVersion = installedVersion, verified = false, lookup, prepared = false;
  let statusText = 'Buscando actualizaciones…';
  const profileLinks = business
    ? '[data-id="personal"],[data-id="account"],a[href*="cuenta=personal"],a[href*="perfil=1"],.access-profile > summary'
    : 'a[href$="citas.html?vista=perfil"]';
  const count = () => Math.max(latestVersion - installedVersion, notice && !prepared ? 1 : 0);
  function label(el, value) {
    if (el.textContent !== value) el.textContent = value;
  }
  function badge(target, pending) {
    let dot = target.querySelector(':scope > [data-version-badge]');
    if (!pending) { dot?.remove(); return; }
    if (!dot) {
      dot = document.createElement('span');
      dot.dataset.versionBadge = '';
      Object.assign(dot.style, {display:'inline-grid',placeItems:'center',minWidth:'1.4em',borderRadius:'1em',background:'#171717',color:'white',padding:'0 0.35em',fontSize:'.8em',marginInlineStart:'.4em'});
      target.append(dot);
    }
    dot.setAttribute('aria-label', pending + (pending === 1 ? ' actualización pendiente' : ' actualizaciones pendientes'));
    label(dot, String(pending));
  }
  function mount(anchor, before) {
    const host = before ? anchor.parentElement : anchor;
    if (host.querySelector(':scope > [data-version-panel]')) return;
    const section = document.createElement('details');
    section.dataset.versionPanel = '';
    section.className = business ? 'panel' : '';
    section.innerHTML = '<summary>Actualizaciones</summary><p role="status"></p><button type="button" class="btn secondary">Buscar actualizaciones</button>';
    // Estilo por CSSOM: la CSP de las páginas no admite atributos style en el HTML (E9).
    section.querySelector('summary').style.cursor = 'pointer';
    section.querySelector('button').onclick = async () => {
      if (count() && notice && !prepared) { notice.querySelector('button')?.click(); return; }
      await Promise.all([lookupVersion(), check(true)]);
      renderProfile();
    };
    if (before) anchor.before(section); else host.append(section);
  }
  function renderProfile() {
    const pending = count();
    if (business) {
      for (const el of document.querySelectorAll('.personal-menu,.access-profile')) mount(el, false);
      const form = document.querySelector('#personal-form');
      if (form) mount(form, true);
    } else {
      const el = document.querySelector('#history #all-bookings');
      if (el) mount(el, true);
    }
    for (const el of document.querySelectorAll(profileLinks)) badge(el, pending);
    for (const section of document.querySelectorAll('[data-version-panel]')) {
      badge(section.querySelector('summary'), pending);
      label(section.querySelector('p'), prepared ? 'Actualización preparada. Termina tu trabajo y vuelve a abrir la app.' :
        pending ? pending + (pending === 1 ? ' actualización disponible.' : ' actualizaciones disponibles.') :
        verified ? 'Tienes la última versión. Ya puedes consultar las actualizaciones desde tu perfil.' : statusText);
      const button = section.querySelector('button');
      label(button, pending && !prepared ? 'Actualizar' : 'Buscar actualizaciones');
      button.disabled = applying || Boolean(lookup);
    }
  }
  function lookupVersion() {
    if (lookup) return lookup;
    lookup = (async () => {
      try {
        const r = await request('version.json','GET','no-store');
        const data = await r.json();
        if (!Number.isSafeInteger(data.version) || data.version < 1) throw Error();
        latestVersion = Math.max(latestVersion, data.version);
        verified = true;
        if (latestVersion > installedVersion && !notice) show();
      } catch {
        verified = false;
        statusText = 'No se pudo comprobar la versión. Puedes volver a intentarlo.';
      }
    })().finally(() => {lookup = null; renderProfile();});
    renderProfile();
    return lookup;
  }
  const observer = new MutationObserver(renderProfile);
  observer.observe(document.body, {childList:true,subtree:true});
  renderProfile();
  lookupVersion();

  document.addEventListener('visibilitychange', check);
  window.addEventListener('pageshow', check);
  setInterval(check, 300000);
  check();
})();
