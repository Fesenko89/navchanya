/* Ядро: реєстр модулів, сховище, інтервальні повторення, дрібний markdown. */
'use strict';
const LP = (() => {
  const modules = [];          // { id, name, icon, color, group, topics:[{id,name,cheatsheet,items:[]}] }

  /* Стабільний id елемента з тексту питання: вставка нових питань не ламає прогрес старих. */
  function hash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return (h >>> 0).toString(36);
  }
  function itemKey(it) {
    return it.q || it.front || it.s || it.text || it.title || (it.pairs && it.pairs.map(p => p[0]).join('|')) || it.md || JSON.stringify(it);
  }
  function slug(s) { return String(s).toLowerCase().replace(/[^a-zа-яіїєґ0-9]+/gi, '-').replace(/^-|-$/g, '').slice(0, 40) || 't'; }

  function normalize(m, source) {
    m.source = source || 'built-in';
    m.topics = (m.topics || []).map(t => {
      t.id = t.id || slug(t.name);
      t.items = (t.items || []).map(it => Object.assign({}, it, { id: m.id + ':' + t.id + ':' + (it.key || hash(it.kind + itemKey(it))) }));
      // key — постійний ідентифікатор: правка тексту питання не скидає прогрес
      return t;
    });
    return m;
  }
  function module(m, source) {
    const i = modules.findIndex(x => x.id === m.id);
    const n = normalize(m, source);
    if (i >= 0) modules[i] = n; else modules.push(n);
    return n;
  }

  /* поглиблення наявних тем: розгорнутий розділ і додаткові питання */
  function extend(modId, patch) {
    const m = modules.find(x => x.id === modId); if (!m) return;
    Object.entries(patch).forEach(([tid, p]) => {
      const t = m.topics.find(x => x.id === tid); if (!t) return console.warn('extend: немає теми', modId, tid);
      if (p.full) t.full = p.full;
      (p.items || []).forEach(it => {
        const id = m.id + ':' + t.id + ':' + (it.key || hash(it.kind + itemKey(it)));
        if (!t.items.some(x => x.id === id)) t.items.push(Object.assign({}, it, { id }));
      });
    });
  }

  /* ── сховище ── */
  const KEY = 'np.v1';
  const state = Object.assign({ srs: {}, days: {}, read: {}, pick: [], minutes: 40 }, load());
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  const saveHooks = [];
  function save() {
    state.updated = Date.now();
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { console.warn(e); }
    saveHooks.forEach(f => { try { f(); } catch (e) { console.warn(e); } });
  }
  function onSave(f) { saveHooks.push(f); }

  /* ── дати ── */
  function today(d = new Date()) { const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000); return z.toISOString().slice(0, 10); }
  function addDays(iso, n) { const d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + n); return today(d); }

  /* ── повторення: коробки Лейтнера ──
     коробка 1..6, інтервал у днях; помилка повертає в коробку 1 (повтор завтра). */
  const INTERVALS = [0, 1, 2, 4, 8, 16, 35];
  function grade(itemId, ok) {
    const r = state.srs[itemId] || { box: 0, seen: 0, ok: 0 };
    r.seen++; if (ok) r.ok++; else r.miss = (r.miss || 0) + 1;
    r.box = ok ? Math.min(6, r.box + 1) : 1;
    r.due = addDays(today(), INTERVALS[r.box]);
    r.last = today();
    state.srs[itemId] = r;
    const d = day();
    d.items++; if (ok) d.ok++;
    save();
    return r;
  }
  function isDue(itemId) { const r = state.srs[itemId]; return !!r && r.due <= today(); }
  function isNew(itemId) { return !state.srs[itemId]; }
  /* активна помилка: колись відповів неправильно і ще не закріпив (дві правильні поспіль виводять із коробки ≤2) */
  function isMistake(itemId) { const r = state.srs[itemId]; return !!r && ((r.miss || 0) > 0 || r.seen > r.ok) && r.box <= 2; }
  function mastered(itemId) { const r = state.srs[itemId]; return !!r && r.box >= 4; }

  function day(iso = today()) {
    return state.days[iso] || (state.days[iso] = { sec: 0, items: 0, ok: 0, mods: {} });
  }
  function addTime(sec, modId) {
    const d = day(); d.sec += sec;
    if (modId) d.mods[modId] = (d.mods[modId] || 0) + sec;
    save();
  }
  function streak() {
    let n = 0, d = today();
    const done = iso => (state.days[iso] && state.days[iso].sec >= 600); // 10+ хв зараховуються
    if (!done(d)) d = addDays(d, -1);
    while (done(d)) { n++; d = addDays(d, -1); }
    return n;
  }

  /* ── markdown: **жирний**, `код`, ```блоки```, списки, заголовки, таблиці ── */
  function esc(s) { return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  function inline(s) {
    return esc(s)
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
      .replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<i>$2</i>')
      .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  }
  function md(src) {
    const out = []; const lines = String(src ?? '').replace(/\r/g, '').split('\n');
    let list = null, i = 0;
    const close = () => { if (list) { out.push(`</${list}>`); list = null; } };
    while (i < lines.length) {
      const l = lines[i];
      if (l.startsWith('```')) {
        close(); const buf = []; i++;
        while (i < lines.length && !lines[i].startsWith('```')) buf.push(lines[i++]);
        out.push(`<pre><code>${esc(buf.join('\n'))}</code></pre>`); i++; continue;
      }
      if (/^\|.*\|\s*$/.test(l)) {
        close(); const rows = [];
        while (i < lines.length && /^\|.*\|\s*$/.test(lines[i])) rows.push(lines[i++]);
        const cells = r => r.trim().slice(1, -1).split('|').map(c => c.trim());
        const body = rows.filter(r => !/^\|[\s:|-]+\|$/.test(r.trim()));
        out.push('<div class="tbl"><table>' + body.map((r, k) => '<tr>' + cells(r).map(c => k ? `<td>${inline(c)}</td>` : `<th>${inline(c)}</th>`).join('') + '</tr>').join('') + '</table></div>');
        continue;
      }
      let m;
      if ((m = l.match(/^(#{1,4})\s+(.*)/))) { close(); const h = Math.min(4, m[1].length + 2); out.push(`<h${h}>${inline(m[2])}</h${h}>`); }
      else if ((m = l.match(/^\s*[-•*]\s+(.*)/))) { if (list !== 'ul') { close(); out.push('<ul>'); list = 'ul'; } out.push(`<li>${inline(m[1])}</li>`); }
      else if ((m = l.match(/^\s*\d+[.)]\s+(.*)/))) { if (list !== 'ol') { close(); out.push('<ol>'); list = 'ol'; } out.push(`<li>${inline(m[1])}</li>`); }
      else if ((m = l.match(/^>\s?(.*)/))) { close(); out.push(`<blockquote>${inline(m[1])}</blockquote>`); }
      else if (!l.trim()) close();
      else { close(); out.push(`<p>${inline(l)}</p>`); }
      i++;
    }
    close();
    return out.join('\n');
  }

  return { modules, module, extend, state, save, onSave, today, addDays, grade, isDue, isNew, isMistake, mastered, day, addTime, streak, md, inline, esc, hash, INTERVALS };
})();
