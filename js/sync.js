/* Синхронізація прогресу між пристроями через ПРИВАТНИЙ репозиторій GitHub.
   Файл progress.json у ньому містить прогрес і власні модулі (наприклад, робочий).
   Токен зберігається лише в браузері цього пристрою. */
'use strict';
const SYNC = (() => {
  const CFG_KEY = 'np.sync';
  let cfg = load();
  let sha = null, timer = null, busy = false, dirty = false, applying = false;
  let status = cfg.token ? 'очікує' : 'вимкнено', lastAt = cfg.lastAt || null, lastErr = null;

  function load() { try { return JSON.parse(localStorage.getItem(CFG_KEY)) || {}; } catch (e) { return {}; } }
  function store() { localStorage.setItem(CFG_KEY, JSON.stringify(cfg)); }
  const on = () => !!(cfg.token && cfg.repo);
  const url = () => `https://api.github.com/repos/${cfg.repo}/contents/${cfg.path || 'progress.json'}`;
  const headers = () => ({ Authorization: 'Bearer ' + cfg.token, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' });

  const b64enc = str => { const bytes = new TextEncoder().encode(str); let bin = ''; for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(bin); };
  const b64dec = b64 => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\s/g, '')), c => c.charCodeAt(0)));
  const custom = () => { try { return JSON.parse(localStorage.getItem('np.custom')) || []; } catch (e) { return []; } };

  /* ── злиття: нічого не губиться, хоч би де ти вчився ── */
  function mergeState(L, R) {
    const out = Object.assign({}, L);
    out.srs = Object.assign({}, L.srs);
    for (const [id, r] of Object.entries(R.srs || {})) {
      const l = out.srs[id];
      if (!l || r.seen > l.seen || (r.seen === l.seen && (r.last || '') > (l.last || ''))) out.srs[id] = r;
    }
    out.days = Object.assign({}, L.days);
    for (const [d, r] of Object.entries(R.days || {})) {
      const l = out.days[d];
      if (!l) { out.days[d] = r; continue; }
      const mods = Object.assign({}, l.mods);
      for (const [k, v] of Object.entries(r.mods || {})) mods[k] = Math.max(mods[k] || 0, v);
      out.days[d] = { sec: Math.max(l.sec, r.sec), items: Math.max(l.items, r.items), ok: Math.max(l.ok, r.ok), mods };
    }
    out.read = Object.assign({}, L.read);
    for (const [k, v] of Object.entries(R.read || {})) if (!out.read[k] || v > out.read[k]) out.read[k] = v;
    // вибір тем, тривалість і незавершена сесія — з того пристрою, де змінювали останнім
    if ((R.updated || 0) > (L.updated || 0)) { out.pick = R.pick || []; out.minutes = R.minutes || L.minutes; out.session = R.session || null; out.updated = R.updated; }
    return out;
  }
  function mergeCustom(L, R) {
    const map = new Map(L.map(m => [m.id, m]));
    (R || []).forEach(m => { if (!map.has(m.id)) map.set(m.id, m); });
    return [...map.values()];
  }

  async function pull() {
    const r = await fetch(url() + '?t=' + Date.now(), { headers: headers(), cache: 'no-store' });
    if (r.status === 404) { sha = null; return null; }
    if (!r.ok) throw new Error(r.status === 401 ? 'токен недійсний' : r.status === 403 ? 'немає прав (потрібен Contents: Read and write)' : 'GitHub ' + r.status);
    const j = await r.json(); sha = j.sha;
    return JSON.parse(b64dec(j.content));
  }
  function applyRemote(remote) {
    if (!remote) return false;
    const before = JSON.stringify(LP.state) + localStorage.getItem('np.custom');
    const merged = mergeState(LP.state, remote.state || {});
    const S = LP.state; Object.keys(S).forEach(k => delete S[k]); Object.assign(S, merged);
    const cm = mergeCustom(custom(), remote.custom);
    localStorage.setItem('np.custom', JSON.stringify(cm));
    cm.forEach(m => { if (!LP.modules.find(x => x.id === m.id)) LP.module(JSON.parse(JSON.stringify(m)), 'custom'); });
    applying = true; try { localStorage.setItem('np.v1', JSON.stringify(S)); } finally { applying = false; }
    return before !== JSON.stringify(S) + localStorage.getItem('np.custom');
  }
  async function push() {
    const body = { message: 'progress ' + new Date().toISOString().slice(0, 16), content: b64enc(JSON.stringify({ app: 'navchannya', v: 1, at: new Date().toISOString(), state: LP.state, custom: custom() })) };
    if (sha) body.sha = sha;
    const r = await fetch(url(), { method: 'PUT', headers: headers(), body: JSON.stringify(body) });
    if (r.status === 409 || r.status === 422) return 'conflict';
    if (!r.ok) throw new Error('запис: GitHub ' + r.status);
    sha = (await r.json()).content.sha;
    return 'ok';
  }

  /* повна синхронізація: забрати, злити, віддати */
  async function sync(reason) {
    if (!on() || busy) { if (busy) dirty = true; return; }
    busy = true; dirty = false; status = 'синхронізую…'; paint();
    try {
      for (let attempt = 0; attempt < 3; attempt++) {
        const remote = await pull();
        const changed = applyRemote(remote);
        if (changed && typeof reindex === 'function') { reindex(); if (!document.querySelector('#step')) render(); }
        const res = await push();
        if (res === 'ok') break;
        if (attempt === 2) throw new Error('конфлікт, спробую пізніше');
      }
      lastAt = cfg.lastAt = new Date().toISOString(); store();
      status = 'синхронізовано'; lastErr = null;
    } catch (e) { status = 'помилка'; lastErr = e.message; }
    busy = false; paint();
    if (dirty) schedule(5000);
  }
  function schedule(ms = 15000) { if (!on()) return; clearTimeout(timer); timer = setTimeout(() => sync('auto'), ms); }

  // будь-яке збереження прогресу → відправка через 15 с тиші
  LP.onSave(() => { if (!applying) { dirty = true; schedule(); } });
  // повернувся на вкладку — забрати свіже з інших пристроїв
  document.addEventListener('visibilitychange', () => { if (!on()) return; if (document.hidden) { if (dirty) sync('hide'); } else sync('focus'); });
  if (on()) setTimeout(() => sync('start'), 300);

  /* ── налаштування ── */
  function paint() {
    const el = document.getElementById('syncStatus'); if (!el) return;
    el.innerHTML = `Стан: <b>${LP.esc(status)}</b>${lastAt ? ' · останній раз ' + new Date(lastAt).toLocaleString('uk-UA') : ''}${lastErr ? ` · <span class="warn">${LP.esc(lastErr)}</span>` : ''}`;
  }
  function settingsHtml() {
    return `<h2>Синхронізація між пристроями</h2>
    <div class="card stack">
      <div class="muted sm">Прогрес і власні модулі зберігаються у файлі в твоєму <b>приватному</b> репозиторії GitHub. На кожному пристрої один раз вводиш токен, далі все синхронізується саме: після змін і коли повертаєшся на вкладку.</div>
      <label>Репозиторій <input id="syRepo" placeholder="Fesenko89/navchanya-data" value="${LP.esc(cfg.repo || 'Fesenko89/navchanya-data')}" size="28"></label>
      <label>Токен <input id="syToken" type="password" placeholder="github_pat_…" value="${cfg.token ? '••••••••' : ''}" size="28" autocomplete="off"></label>
      <div id="syncStatus" class="sm"></div>
      <div class="row"><button class="btn pri" id="syOn">${on() ? 'Синхронізувати зараз' : 'Підключити'}</button>${on() ? '<button class="btn bad" id="syOff">Відключити на цьому пристрої</button>' : ''}</div>
    </div>`;
  }
  function bind() {
    paint();
    const btn = document.getElementById('syOn'); if (!btn) return;
    btn.addEventListener('click', async () => {
      const repo = document.getElementById('syRepo').value.trim().replace(/^https:\/\/github\.com\//, '').replace(/\/$/, '');
      const tok = document.getElementById('syToken').value.trim();
      if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) return toast('Репозиторій у форматі власник/назва');
      if (!tok) return toast('Встав токен');
      const prev = Object.assign({}, cfg);
      cfg.repo = repo; if (tok !== '••••••••') cfg.token = tok;
      try {
        const r = await fetch('https://api.github.com/repos/' + repo, { headers: headers() });
        if (r.status === 404 || r.status === 401) throw new Error(r.status === 401 ? 'токен недійсний' : 'репозиторій не знайдено або токен не має до нього доступу');
        if (!r.ok) throw new Error('GitHub ' + r.status);
        const j = await r.json();
        if (!j.private && !confirm('Цей репозиторій ПУБЛІЧНИЙ: прогрес і робочий модуль побачать усі. Продовжити?')) { cfg = prev; return; }
      } catch (e) { cfg = prev; return toast('Не вдалось: ' + e.message); }
      store(); sha = null; await sync('manual'); viewSettings();
    });
    const off = document.getElementById('syOff');
    off && off.addEventListener('click', () => { if (confirm('Прибрати токен з цього браузера? Дані в репозиторії лишаться.')) { cfg = {}; store(); status = 'вимкнено'; viewSettings(); } });
  }

  return { sync, settingsHtml, bind, mergeState, get on() { return on(); } };
})();
