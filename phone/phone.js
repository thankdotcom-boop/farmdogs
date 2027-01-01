// Only in the installed app, not in the Claude page. Saves the app on the phone, gets new information, and tells the farmer about both.
(() => {
  const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  const own = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
  const get = k => { try { return localStorage.getItem('gh-' + k) } catch { return null } }, put = k => { try { localStorage.setItem('gh-' + k, '1') } catch {} };
  const fail = code => Object.assign(new Error(code), {code});
  window.PHONE = {own, full: 'https://claude.ai/artifact/4ZTNZKoMMM5EQTPRDLR8Nm#diagnose', files: {async save({filename, data}) {
    const f = new File([data], filename, {type: 'text/calendar'});
    if (ios && navigator.canShare?.({files: [f]})) return navigator.share({files: [f]}).catch(e => { throw fail(e.name === 'AbortError' ? 'declined' : 'failed') });
    const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  }}};
  const box = document.getElementById('net'); let waiting = null, ready = false, bad = false, install = null, going = false, touched = false;
  const line = (t, btn) => `<div class="in"><p>${t}</p>${btn ? `<button type="button" id="netb">${btn}</button>` : ''}</div>`;
  function show() {
    let h = '', act = null;
    if (waiting) { h = line('<b>New weather and information are ready.</b>', 'Show them now'); act = () => { going = true; waiting.postMessage('use') } }
    else if (!navigator.onLine) h = line(`<b>No internet.</b> ${ready ? 'The app still works with the information saved on this phone.' : 'The app is not fully saved yet. Keep it open until you have internet again.'}`);
    else if (bad) h = line('<b>The app could not be saved for use without internet.</b> Close it and open it again with a good signal.');
    else if (own && !ready) h = line('<b>Saving the app on this phone.</b> Keep it open and stay online.');
    else if (own && !get('ok')) { h = line('<b>Saved. You can now use the app without internet.</b>', 'OK'); act = () => { put('ok'); show() } }
    else if (!own && !get('tip')) {
      h = line(`<b>To use this without internet, put it on your phone.</b> ${ios ? 'In Safari, tap Share, then Add to Home Screen. Then open it once from the new icon while you still have internet.' : install ? '' : 'Open your browser menu, then tap Install app or Add to Home screen.'}`, install ? 'Install' : 'Hide this');
      act = () => { if (install) { install.prompt(); install = null } else put('tip'); show() };
    }
    if (box.innerHTML !== h) box.innerHTML = h; box.hidden = !h; const b = document.getElementById('netb'); if (b) b.onclick = act;
  }
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); install = e; show() });
  addEventListener('online', show); addEventListener('offline', show);
  for (const t of ['pointerdown', 'keydown']) addEventListener(t, () => touched = true, {once: true, capture: true});
  navigator.storage?.persist?.().catch(() => {});
  if (!('serviceWorker' in navigator)) { bad = true; show(); return }
  const sw = navigator.serviceWorker, first = !sw.controller;
  sw.addEventListener('controllerchange', () => { if (!first && going) location.reload() });
  // New files wait until the farmer agrees, so the page never changes in the middle of typing. Right after opening, they are used at once.
  const found = w => { if (!sw.controller) return; waiting = w; if (!touched && performance.now() < 8000) { going = true; w.postMessage('use') } else show() };
  sw.register('sw.js', {updateViaCache: 'none'}).then(r => {
    const watch = w => w && w.addEventListener('statechange', () => { if (w.state === 'installed') found(w); if (w.state === 'activated') { ready = true; bad = false; show() } if (w.state === 'redundant' && !r.active) { bad = true; show() } });
    if (r.active) ready = true; if (r.waiting) found(r.waiting); watch(r.installing); r.addEventListener('updatefound', () => watch(r.installing)); show();
    let t = Date.now(); const check = () => { if (navigator.onLine && Date.now() - t > 6e4) { t = Date.now(); r.update().catch(() => {}) } };
    document.addEventListener('visibilitychange', () => document.hidden || check()); addEventListener('online', check); setInterval(check, 36e5);
  }, () => { sw.getRegistration().then(r => { if (r?.active) ready = true; else if (navigator.onLine) bad = true; show() }) });
  show();
})();
