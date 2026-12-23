/* Інтерфейс: «Сьогодні», сесія на N хвилин, матеріали, прогрес, налаштування. */
'use strict';
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const { esc, md, inline } = LP;
const S = LP.state;
const app = $('#app');

const GROUPS = ['Університет', 'Програмування', 'Аналітика', 'Інфраструктура', 'Мови', 'Інше'];
/* великі блоки, що розгортаються */
const BLOCKS = { 'Університет': '🎓', 'Програмування': '💻', 'Аналітика': '📊', 'Інфраструктура': '🐳', 'Мови': '🌍', 'Інше': '📘' };
/* старі назви груп (у т. ч. у вже імпортованих модулях) → нові блоки */
const GROUP_ALIAS = { 'Робота': 'Програмування', 'Мої проєкти': 'Програмування' };
const groupOf = m => { const g = m.group || 'Інше'; return GROUP_ALIAS[g] || (GROUPS.includes(g) ? g : 'Інше'); };
/* Суміжні предмети: що з чим можна вчити разом. Предмет може бути в кількох наборах.
   Групи без наборів (Аналітика, Інфраструктура) — усе в них суміжне. */
const CLUSTERS = {
  'Університет': [
    ['Спортивна підготовка', ['uni-6', 'uni-3', 'uni-4']],
    ['Медицина й відновлення', ['uni-4', 'uni-10', 'uni-5']],
    ['Здоров’я і харчування', ['uni-9', 'uni-8', 'uni-11', 'uni-4']],
    ['Спортивний менеджмент', ['uni-12', 'uni-3', 'uni-6']]
  ],
  'Програмування': [
    ['Код і алгоритми', ['python', 'algo']],
    ['Робочі системи й проєкти', ['work-lcrm', 'mine', 'python']]
  ],
  'Аналітика': [
    ['Таблиці й метрики', ['goit-sheets', 'analytics']],
    ['SQL і BigQuery', ['goit-sql', 'analytics']],
    ['BI і дашборди', ['goit-bi', 'goit-sheets']]
  ],
  'Мови': [['English', ['en']], ['Español', ['es']]]
};
const MAX_BLOCKS = 3;
const NC = i => i.kind !== 'cards';           // картки живуть в окремому блоці
function clustersOf(g) {
  const ids = LP.modules.filter(m => groupOf(m) === g).map(m => m.id);
  const cl = (CLUSTERS[g] || []).map(([n, c]) => [n, c.filter(id => ids.includes(id))]).filter(([, c]) => c.length);
  if (!cl.length) return [[g, ids]];
  const known = new Set(cl.flatMap(([, c]) => c));
  ids.filter(id => !known.has(id)).forEach(id => cl.push([modById(id).name, [id]]));   // новий предмет — окремо
  return cl;
}
const compatible = (g, ids) => clustersOf(g).some(([, c]) => ids.every(id => c.includes(id)));
const pickGroup = p => p.startsWith('group:') ? p.slice(6) : (modById(p.split('/')[0]) ? groupOf(modById(p.split('/')[0])) : null);
const pickedMods = (set, g) => [...new Set([...set].filter(p => !p.startsWith('group:') && pickGroup(p) === g).map(p => p.split('/')[0]))];
const LAST_CLUSTER = {};
const groupsList = () => GROUPS.map(g => [g, LP.modules.filter(m => groupOf(m) === g)]).filter(([, l]) => l.length);
const KIND = { quiz: 'Тест', truefalse: 'Правда чи ні', cloze: 'Пропуск', match: 'Відповідність', cards: 'Картка', open: 'Відкрите питання', sheet: 'Конспект' };
const COST = { cards: 25, truefalse: 25, quiz: 45, cloze: 40, match: 90, open: 150 }; // секунди на крок

/* ── власні модулі з налаштувань ── */
function loadCustom() {
  let list = [];
  try { list = JSON.parse(localStorage.getItem('np.custom')) || []; } catch (e) { }
  list.forEach(m => LP.module(JSON.parse(JSON.stringify(m)), 'custom'));
  return list;
}
loadCustom();

/* ── індекси ── */
let IDX = new Map();       // id елемента → { item, mod, topic }
function reindex() {
  IDX = new Map();
  LP.modules.forEach(m => m.topics.forEach(t => t.items.forEach(it => IDX.set(it.id, { item: it, mod: m, topic: t }))));
}
const modById = id => LP.modules.find(m => m.id === id);
const topicOf = (m, tid) => m && m.topics.find(t => t.id === tid);
function stats(items) {
  let due = 0, fresh = 0, done = 0;
  items.forEach(it => { if (LP.isNew(it.id)) fresh++; else if (LP.isDue(it.id)) due++; if (LP.mastered(it.id)) done++; });
  // пройдено — хоч раз відповів правильно; закріплено — коробка ≥ 4 (4 правильні відповіді з інтервалами 1–2–4 дні)
  const passed = items.filter(it => (S.srs[it.id] || {}).ok > 0).length;
  const P = n => items.length ? Math.round(n / items.length * 100) : 0;
  return { due, fresh, done, passed, total: items.length, pct: P(done), ppct: P(passed) };
}
const allItems = m => m.topics.flatMap(t => t.items);
function sheetWords(t) { return (t.cheatsheet || '').split(/\s+/).length; }
function sheetCost(t) { return Math.max(60, Math.min(480, Math.round(sheetWords(t) / 2.5))); }
function sheetFresh(m, t) { const r = S.read[m.id + ':' + t.id]; return !r || r < LP.addDays(LP.today(), -14); }
function shuffle(a) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function fmtMin(sec) { const m = Math.round(sec / 60); return m < 60 ? m + ' хв' : Math.floor(m / 60) + ' год ' + (m % 60) + ' хв'; }
function clock(sec) { sec = Math.max(0, Math.round(sec)); return String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0'); }
function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('show'), 2600); }

/* ══════════ План сесії ══════════ */
/* Різні види випробувань поспіль: від легших рівнів до складніших,
   а всередині рівня типи чергуються (тест → пропуск → правда/ні → картка …). */
function mixKinds(items) {
  const out = [];
  [...new Set(items.map(i => i.level || 1))].sort((a, b) => a - b).forEach(lv => {
    const by = new Map();
    shuffle(items.filter(i => (i.level || 1) === lv)).forEach(i => { if (!by.has(i.kind)) by.set(i.kind, []); by.get(i.kind).push(i); });
    const queues = shuffle([...by.values()]);
    while (queues.some(q => q.length)) queues.forEach(q => q.length && out.push(q.shift()));
  });
  return out;
}
/* Цілий блок: 3 випадкові теми з різних предметів блоку (де є нове або борги). */
/* Мови йдуть курсом: тема за темою, з того місця, де зупинився. Решта блоків — випадково. */
const ORDERED_GROUPS = new Set(['Мови']);
function randomFromGroup(g, n = 3) {
  const open = t => t.items.some(i => NC(i) && (LP.isNew(i.id) || LP.isDue(i.id)));
  const fresh = m => ORDERED_GROUPS.has(g) ? courseOrder(m).filter(open) : shuffle(m.topics.filter(open));
  const cls = shuffle(clustersOf(g)).map(([, ids]) => ids.map(modById).filter(Boolean)).filter(ms => ms.some(m => fresh(m).length));
  if (!cls.length) return [];
  const mods = shuffle(cls[0]); LAST_CLUSTER[g] = mods;
  const per = mods.map(m => [m, fresh(m)]).filter(([, ts]) => ts.length), out = [];
  for (let k = 0; out.length < n && per.some(([, ts]) => ts.length > k); k++)
    per.forEach(([m, ts]) => { if (out.length < n && ts[k]) out.push({ m, t: ts[k] }); });
  return out;
}
/* Випадкові теми: 3 теми з різних предметів, де ще є що вчити або повторювати. */
function randomPick(n = 3) {   // до 3 різних блоків, у кожному — випадкова тема з одного набору суміжних
  const groups = shuffle(GROUPS.filter(g => LP.modules.some(m => groupOf(m) === g)));
  const out = [];
  for (const g of groups) { if (out.length >= n) break; const t = randomFromGroup(g, 1)[0]; if (t) out.push(t.m.id + '/' + t.t.id); }
  return out;
}
/* Порядок курсу: спершу перша тема, де ще є нове (поточна), далі наступні; теми лише з повтореннями — у кінці. */
function courseOrder(m) {
  const cur = m.topics.findIndex(t => t.items.some(i => NC(i) && LP.isNew(i.id)));
  if (cur < 0) return m.topics.slice();
  return [...m.topics.slice(cur), ...m.topics.slice(0, cur)];
}
/* pick: "modId" (сам добирає теми) або "modId/topicId" (конкретна тема). */
function selectedTopics(pick, minutes = 30) {
  const out = [], perGroup = minutes <= 10 ? 1 : minutes <= 20 ? 2 : 3;
  pick.forEach(p => {
    if (p.startsWith('group:')) { out.push(...randomFromGroup(p.slice(6), perGroup)); return; }
    const [mid, tid] = p.split('/'); const m = modById(mid); if (!m) return;
    if (tid) { const t = topicOf(m, tid); if (t) out.push({ m, t }); return; }
    // авто: спершу теми з боргами, далі перша тема, де ще є нове
    const withDue = m.topics.filter(t => t.items.some(i => NC(i) && LP.isDue(i.id)));
    const next = m.topics.find(t => t.items.some(i => NC(i) && LP.isNew(i.id)) || (t.cheatsheet && sheetFresh(m, t) && !t.items.some(NC)));
    const chosen = [...new Set([...(next ? [next] : []), ...withDue])].slice(0, 2);
    (chosen.length ? chosen : m.topics.slice(0, 1)).forEach(t => out.push({ m, t }));
  });
  return out;
}

const SHEET_SHARE = 0.4, MIN_Q = 3;   // конспект ≤ 40% часу теми; щонайменше 3 питання на тему
function buildPlan(pick, minutes) {
  const B = minutes * 60;
  const topics = selectedTopics(pick, minutes).map(x => ({ m: x.m, t: Object.assign({}, x.t, { items: x.t.items.filter(NC) }) }));
  const mods = [...new Set(topics.map(x => x.m))];
  const steps = [], used = new Set();
  const add = (s, phase) => { s.phase = phase; steps.push(s); if (s.id) used.add(s.id); return s.cost; };

  // 1) повторення: усе, що «на сьогодні» в обраних модулях, найстаріше першим
  let rev = 0;
  const due = mods.flatMap(allItems).filter(i => NC(i) && LP.isDue(i.id)).sort((a, b) => S.srs[a.id].due.localeCompare(S.srs[b.id].due));
  for (const it of due) { if (rev >= B * 0.3) break; rev += add({ t: 'item', id: it.id, cost: COST[it.kind] || 40 }, 'review'); }

  // 3) контроль: те, що вже бачив, але ще не вивчив (коробки 1–3), з обраних тем
  const checkBudget = B * 0.15;
  const learning = shuffle(topics.flatMap(x => x.t.items).filter(i => !used.has(i.id) && !LP.isNew(i.id) && !LP.isDue(i.id) && S.srs[i.id].box <= 3));

  // 2) нове: на кожну тему порівну; конспект, далі нові питання від легших до складніших
  const newBudget = B - rev - Math.min(checkBudget, learning.reduce((s, i) => s + (COST[i.kind] || 40), 0));
  const per = topics.length ? newBudget / topics.length : 0;
  let spent = 0;
  topics.forEach(({ m, t }, k) => {
    let b = 0; const cap = per * (k + 1) - spent; // невитрачене переходить далі
    if (t.cheatsheet && sheetFresh(m, t) && sheetCost(t) <= cap * SHEET_SHARE) b += add({ t: 'sheet', mod: m.id, topic: t.id, cost: sheetCost(t) }, 'new');
    const fresh = mixKinds(t.items.filter(i => LP.isNew(i.id) && !used.has(i.id)));
    let q = 0;
    for (const it of fresh) { const c = COST[it.kind] || 40; if (b + c > cap && q >= MIN_Q) break; b += add({ t: 'item', id: it.id, cost: c }, 'new'); q++; }
    spent += b;
  });
  // часу лишилось — беремо наступні теми тих самих предметів (лише для авто-вибору)
  const autoMods = pick.flatMap(p => p.startsWith('group:') ? (LAST_CLUSTER[p.slice(6)] || []) : p.includes('/') ? [] : [modById(p)]).filter(Boolean);
  const chosen = new Set(topics.map(x => x.m.id + '/' + x.t.id));
  const reserve = Math.min(checkBudget, learning.reduce((s, i) => s + (COST[i.kind] || 40), 0));
  for (let guard = 0; guard < 30 && rev + spent + reserve < B * 0.92; guard++) {
    let added = false;
    for (const m of autoMods) {
      const t = m.topics.find(t => !chosen.has(m.id + '/' + t.id) && t.items.some(i => NC(i) && LP.isNew(i.id) && !used.has(i.id)));
      if (!t) continue;
      chosen.add(m.id + '/' + t.id); topics.push({ m, t: Object.assign({}, t, { items: t.items.filter(NC) }) }); added = true;
      const cap = B - rev - spent - reserve; let b = 0;
      if (t.cheatsheet && sheetFresh(m, t) && sheetCost(t) <= cap * SHEET_SHARE) b += add({ t: 'sheet', mod: m.id, topic: t.id, cost: sheetCost(t) }, 'new');
      for (const it of mixKinds(t.items.filter(i => LP.isNew(i.id) && !used.has(i.id)))) {
        const c = COST[it.kind] || 40; if (b + c > cap) break; b += add({ t: 'item', id: it.id, cost: c }, 'new');
      }
      spent += b;
      if (rev + spent + reserve >= B * 0.92) break;
    }
    if (!added) break;
  }
  let chk = 0;
  for (const it of learning) { if (chk >= B - rev - spent || chk >= checkBudget * 1.5) break; chk += add({ t: 'item', id: it.id, cost: COST[it.kind] || 40 }, 'check'); }

  // якщо матеріалу замало (усе вивчено) — повторення наперед найближчих до дедлайну
  let total = steps.reduce((s, x) => s + x.cost, 0);
  if (total < B * 0.6) {
    const ahead = topics.flatMap(x => x.t.items).filter(i => !used.has(i.id) && !LP.isNew(i.id)).sort((a, b) => S.srs[a.id].due.localeCompare(S.srs[b.id].due));
    for (const it of ahead) { if (total >= B) break; total += add({ t: 'item', id: it.id, cost: COST[it.kind] || 40 }, 'check'); }
  }
  if (!steps.some(x => x.t === 'item')) {
    const pool = mixKinds(topics.flatMap(x => x.t.items).filter(i => !used.has(i.id)));
    if (pool.length) {
      steps.length = 0; let tt = 0;
      for (const it of pool) { if (tt >= B && steps.length >= MIN_Q) break; tt += add({ t: 'item', id: it.id, cost: COST[it.kind] || 40 }, LP.isNew(it.id) ? 'new' : 'check'); }
    }
  }
  const order = { review: 0, new: 1, check: 2 };
  steps.sort((a, b) => order[a.phase] - order[b.phase]);
  return { steps, topics: topics.map(x => x.m.id + '/' + x.t.id), budget: B };
}
/* Картки окремо: спершу ті, що на сьогодні, далі нові. Обсяг — обране на головній або все. */
function cardScope(pick) {
  if (!pick.length) return LP.modules.flatMap(allItems);
  return pick.flatMap(p => {
    if (p.startsWith('group:')) return LP.modules.filter(m => groupOf(m) === p.slice(6)).flatMap(allItems);
    const [mid, tid] = p.split('/'), m = modById(mid); if (!m) return [];
    return tid ? (topicOf(m, tid) || { items: [] }).items : allItems(m);
  });
}
function cardStats(pick) { const c = cardScope(pick).filter(i => i.kind === 'cards'); return { due: c.filter(i => LP.isDue(i.id)).length, fresh: c.filter(i => LP.isNew(i.id)).length, total: c.length }; }
function buildCardsPlan(pick, minutes) {
  const B = minutes * 60, cards = [...new Set(cardScope(pick))].filter(i => i.kind === 'cards');
  const due = cards.filter(i => LP.isDue(i.id)).sort((a, b) => S.srs[a.id].due.localeCompare(S.srs[b.id].due));
  const fresh = shuffle(cards.filter(i => LP.isNew(i.id)));
  const steps = []; let t = 0;
  for (const it of [...due, ...fresh]) { if (t >= B) break; t += COST.cards; steps.push({ t: 'item', id: it.id, cost: COST.cards, phase: 'cards' }); }
  return { steps, topics: [], budget: B };
}
function mistakeList(pick) {
  const seen = new Set();
  return cardScope(pick).filter(i => !seen.has(i.id) && seen.add(i.id) && LP.isMistake(i.id))
    .sort((a, b) => (S.srs[b.id].miss || 1) - (S.srs[a.id].miss || 1) || String(S.srs[a.id].last).localeCompare(String(S.srs[b.id].last)));
}
function buildFixPlan(pick, minutes) {
  const B = minutes * 60, steps = []; let t = 0;
  for (const it of mistakeList(pick)) { if (t >= B) break; const c = COST[it.kind] || 45; t += c; steps.push({ t: 'item', id: it.id, cost: c, phase: 'fix' }); }
  return { steps, topics: [], budget: B, fixOnly: true };
}
function planSummary(plan) {
  const sum = p => plan.steps.filter(s => s.phase === p).reduce((a, s) => a + s.cost, 0);
  return { review: sum('review'), new: sum('new'), check: sum('check'), n: plan.steps.length };
}

/* ══════════ Сьогодні ══════════ */
function viewToday() {
  const d = LP.day(), target = S.minutes * 60, pct = Math.min(100, Math.round(d.sec / target * 100));
  const hour = new Date().getHours();
  const hi = hour < 6 ? 'Доброї ночі' : hour < 12 ? 'Доброго ранку' : hour < 18 ? 'Доброго дня' : 'Доброго вечора';
  const dateStr = new Date().toLocaleDateString('uk-UA', { weekday: 'long', day: 'numeric', month: 'long' });
  const pick = new Set(S.pick);
  const resume = S.session && S.session.idx < S.session.steps.length;
  const groups = groupsList();
  const uni = UNI.info;

  app.innerHTML = `
  <section class="hero">
    <div>
      <h1>${hi}!</h1>
      <p class="muted cap">${esc(dateStr)}</p>
    </div>
    <div class="hero-stats">
      <div class="ring-wrap"><div class="ring" style="--p:${pct}"></div><div class="ring-num"><b>${Math.round(d.sec / 60)}</b><span>з ${S.minutes} хв</span></div></div>
      <div class="kv"><b>🔥 ${LP.streak()}</b><span>днів поспіль</span></div>
      <div class="kv"><b>${dueTotal()}</b><span>на повторення</span></div>
    </div>
  </section>

  ${resume ? `<div class="card resume"><div><b>Незавершена сесія</b><div class="muted">${S.session.idx} з ${S.session.steps.length} кроків · ${fmtMin(S.session.elapsed)} пройдено</div></div>
    <div class="row"><button class="btn" id="dropSes">Скинути</button><a class="btn pri" href="#/session">Продовжити</a></div></div>` : ''}

  <h2>Що сьогодні?</h2>
  <p class="muted">Обери цілий блок — теми підберуться випадково. Або відкрий «Обрати конкретне» й познач предмет чи тему.</p>
  <div id="picker">
  ${groups.map(([g, list]) => groupBlock(g, list, pick)).join('')}
  ${uni.status === 'loading' ? '<p class="muted">Підтягую університетські лекції з lektsii…</p>' : ''}
  ${uni.status === 'error' ? `<p class="warn">Не вдалось завантажити лекції з lektsii: ${esc(uni.error)}</p>` : ''}
  </div>

  ${fixBlock()}
  ${cardsBlock()}

  `;

  $('#dropSes') && $('#dropSes').addEventListener('click', () => { S.session = null; LP.save(); render(); });
  $$('.gopen').forEach(h => h.addEventListener('click', () => {
    const g = h.dataset.group, set = new Set(S.openGroups || []);
    set.has(g) ? set.delete(g) : set.add(g); S.openGroups = [...set]; LP.save();
    const sec = h.closest('.gblock'), open = sec.classList.toggle('open'); if (open) { sec.classList.add('opening'); setTimeout(() => sec.classList.remove('opening'), 500); }
    h.setAttribute('aria-expanded', open); h.firstChild.textContent = open ? 'Згорнути ' : 'Обрати конкретне ';
  }));
  $$('.gpick').forEach(h => h.addEventListener('click', () => togglePick('group:' + h.dataset.group)));
  $$('.cchip').forEach(c => c.addEventListener('click', () => {
    const g = c.dataset.group, set = new Set(S.pick);
    const groups = new Set([...set].map(pickGroup).filter(Boolean));
    if (!groups.has(g) && groups.size >= MAX_BLOCKS) return toast(`Максимум ${MAX_BLOCKS} блоки за раз`);
    [...set].forEach(p => pickGroup(p) === g && set.delete(p));
    c.dataset.ids.split(',').forEach(id => set.add(id));
    S.pick = [...set]; LP.save(); const y = scrollY; viewToday(); scrollTo(0, y);
  }));
  $$('[data-cmin]').forEach(b => b.addEventListener('click', () => { S.cardMin = +b.dataset.cmin; LP.save(); const y = scrollY; viewToday(); scrollTo(0, y); }));
  $$('[data-fmin]').forEach(b => b.addEventListener('click', () => { S.fixMin = +b.dataset.fmin; LP.save(); const y = scrollY; viewToday(); scrollTo(0, y); }));
  $('#fixGo') && $('#fixGo').addEventListener('click', () => {
    const p = buildFixPlan(S.pick, S.fixMin || 10);
    if (!p.steps.length) return toast('Помилок немає');
    startSession(p);
  });
  $('#cardsGo') && $('#cardsGo').addEventListener('click', () => {
    const p = buildCardsPlan(S.pick, S.cardMin || 10);
    if (!p.steps.length) return toast('Карток на сьогодні немає');
    startSession(p);
  });
  $$('.tile').forEach(el => {
    $('.tile-main', el).addEventListener('click', () => togglePick(el.dataset.mod));
    $('.tile-more', el).addEventListener('click', e => { e.stopPropagation(); el.classList.toggle('open'); });
    $$('.tchip', el).forEach(c => c.addEventListener('click', () => togglePick(el.dataset.mod + '/' + c.dataset.topic, el)));
  });
  renderLaunch();
}
function groupBlock(g, list, pick) {
  const open = (S.openGroups || []).includes(g), whole = pick.has('group:' + g);
  const st = stats(list.flatMap(allItems));
  const chosen = list.filter(m => pick.has(m.id) || [...pick].some(p => p.startsWith(m.id + '/')));
  return `<section class="gblock${open ? ' open' : ''}${whole ? ' on' : ''}${chosen.length ? ' has' : ''}">
    <div class="ghead">
      <button class="gpick" data-group="${esc(g)}" aria-pressed="${whole}" title="Обрати весь блок: теми підберуться випадково">
        <span class="gico">${BLOCKS[g] || '📘'}</span>
        <span class="tt"><b>${esc(g)}</b><span class="muted sm">${list.length} предм. · ${st.due ? `<em class="due">${st.due} повторити</em> · ` : ''}${st.fresh} нових · ${st.ppct}% пройдено${st.pct ? ` · ${st.pct}% закріплено` : ''}</span>
          ${whole ? '<span class="gsel sm">🎲 Увесь блок — теми випадково</span>' : chosen.length ? `<span class="gsel sm">Обрано: ${chosen.map(m => esc(m.icon + ' ' + m.name)).join(', ')}</span>` : ''}</span>
        <span class="check" aria-hidden="true">✓</span>
      </button>
      <button class="gopen" data-group="${esc(g)}" aria-expanded="${open}">${open ? 'Згорнути' : 'Обрати конкретне'} <span class="chev">▾</span></button>
    </div>
    <div class="tiles">${clustersOf(g).length > 1 ? `<div class="clusters"><span class="muted sm">Суміжні разом:</span> ${clustersOf(g).map(([n, ids]) => `<button class="cchip" data-group="${esc(g)}" data-ids="${esc(ids.join(','))}" title="${esc(ids.map(id => modById(id).name).join(', '))}">${esc(n)}</button>`).join('')}</div>` : ''}${list.map(m => tile(m, pick)).join('')}</div>
  </section>`;
}
function fixBlock() {
  const list = mistakeList(S.pick), fm = S.fixMin || 10;
  const byTopic = {}; list.forEach(i => { const d = IDX.get(i.id); if (d) { const k = d.mod.icon + ' ' + d.topic.name; byTopic[k] = (byTopic[k] || 0) + 1; } });
  const top = Object.entries(byTopic).sort((a, b) => b[1] - a[1]).slice(0, 4);
  return `<section class="gblock cardsblock fixblock">
    <div class="ghead"><div class="gpick" style="cursor:default">
      <span class="gico">🛠</span>
      <span class="tt"><b>Робота над помилками</b><span class="muted sm">${S.pick.length ? 'з обраних блоків' : 'з усіх предметів'} · ${list.length ? `<em class="due">${list.length} невиправлених</em>` : 'помилок немає 👌'}</span>
        <span class="muted sm">Лише питання, де ти помилявся. Питання зникає звідси після двох правильних відповідей поспіль.</span>
        ${top.length ? `<span class="muted sm">Найбільше: ${top.map(([k, n]) => esc(k) + ' — ' + n).join(' · ')}</span>` : ''}</span></div></div>
    <div class="row cardsrow">
      <div class="seg" role="group" aria-label="Тривалість роботи над помилками">${[5, 10, 15].map(n => `<button data-fmin="${n}" aria-pressed="${n === fm}">${n} хв</button>`).join('')}</div>
      <button class="btn pri" id="fixGo" ${list.length ? '' : 'disabled'}>🛠 Виправити помилки · ${fm} хв</button>
    </div>
  </section>`;
}
function cardsBlock() {
  const c = cardStats(S.pick), cm = S.cardMin || 10;
  return `<section class="gblock cardsblock">
    <div class="ghead"><div class="gpick" style="cursor:default">
      <span class="gico">🃏</span>
      <span class="tt"><b>Картки</b><span class="muted sm">${S.pick.length ? 'з обраних блоків' : 'з усіх предметів'} · ${c.due ? `<em class="due">${c.due} на сьогодні</em> · ` : ''}${c.fresh} нових · ${c.total} усього</span>
        <span class="muted sm">Окреме тренування: питання → згадав відповідь → «Знав» чи «Не знав». В основних сесіях карток немає.</span></span></div></div>
    <div class="row cardsrow">
      <div class="seg" role="group" aria-label="Тривалість карток">${[5, 10, 15].map(n => `<button data-cmin="${n}" aria-pressed="${n === cm}">${n} хв</button>`).join('')}</div>
      <button class="btn pri" id="cardsGo" ${c.due + c.fresh ? '' : 'disabled'}>🃏 Гортати картки · ${cm} хв</button>
    </div>
  </section>`;
}
function dueTotal() { let n = 0; IDX.forEach((v, id) => { if (LP.isDue(id)) n++; }); return n; }
function tile(m, pick) {
  const st = stats(allItems(m));
  const on = pick.has(m.id), partial = !on && [...pick].some(p => p.startsWith(m.id + '/'));
  const sel = pickedMods(pick, groupOf(m)), far = !on && !partial && sel.length && !compatible(groupOf(m), [...sel, m.id]);
  return `<div class="tile${on ? ' on' : ''}${partial ? ' part' : ''}${far ? ' far' : ''}" title="${far ? 'Не суміжний з обраним: вибір у блоці заміниться' : ''}" data-mod="${esc(m.id)}" style="--c:${m.color || '#4f46e5'}">
    <button class="tile-main" aria-pressed="${on}">
      <span class="ico">${m.icon || '📘'}</span>
      <span class="tt"><b>${esc(m.name)}</b>
      <span class="muted sm">${st.due ? `<em class="due">${st.due} повторити</em> · ` : ''}${st.fresh} нових · ${st.ppct}% пройдено${st.pct ? ` · ${st.pct}% закріплено` : ''}</span></span>
      <span class="check" aria-hidden="true">✓</span>
    </button>
    <button class="tile-more" aria-label="Теми: ${esc(m.name)}">теми ▾</button>
    <div class="topics">${m.topics.map(t => {
      const s = stats(t.items), sel = pick.has(m.id + '/' + t.id);
      return `<button class="tchip${sel ? ' on' : ''}" data-topic="${esc(t.id)}" aria-pressed="${sel}" title="${s.total} питань">
        ${esc(t.name)} <small>${s.due ? '↻' + s.due + ' ' : ''}${s.ppct}%</small></button>`;
    }).join('')}</div>
    <div class="prog" title="пройдено ${st.ppct}%, закріплено ${st.pct}%"><i style="width:${st.ppct}%"></i></div>
  </div>`;
}
function togglePick(key, tileEl) {
  const set = new Set(S.pick);
  const g = pickGroup(key);
  if (!set.has(key) && g) {
    const groups = new Set([...set].map(pickGroup).filter(Boolean));
    if (!groups.has(g) && groups.size >= MAX_BLOCKS) return toast(`Максимум ${MAX_BLOCKS} блоки за раз. Зніми один, щоб додати «${g}».`);
    if (!key.startsWith('group:')) {
      const mid = key.split('/')[0], others = pickedMods(set, g).filter(id => id !== mid);
      if (others.length && !compatible(g, [...others, mid])) {
        [...set].forEach(p => !p.startsWith('group:') && pickGroup(p) === g && p.split('/')[0] !== mid && set.delete(p));
        toast(`«${modById(mid).name}» не суміжний з обраним — замінив вибір у блоці`);
      }
    }
  }
  if (set.has(key)) set.delete(key);
  else {
    set.add(key);
    const mid = key.split('/')[0];
    if (key.includes('/')) set.delete(mid);                    // конкретні теми замість авто
    else [...set].forEach(p => p.startsWith(mid + '/') && set.delete(p));
  }
  if (key.startsWith('group:')) { if (set.has(key)) { const g = key.slice(6); [...set].forEach(p => !p.startsWith('group:') && modById(p.split('/')[0]) && groupOf(modById(p.split('/')[0])) === g && set.delete(p)); } }
  else { const m = modById(key.split('/')[0]); if (m) set.delete('group:' + groupOf(m)); }   // конкретний вибір замість цілого блоку
  S.pick = [...set].filter(p => p.startsWith('group:') ? BLOCKS[p.slice(6)] : modById(p.split('/')[0]));
  LP.save();
  const open = $$('.tile.open').map(e => e.dataset.mod);
  const y = scrollY; viewToday(); scrollTo(0, y);
  open.forEach(id => { const el = $(`.tile[data-mod="${CSS.escape(id)}"]`); el && el.classList.add('open'); });
}
function renderLaunch() {
  const box = $('#launch'); if (!box) return;
  box.hidden = false; document.body.classList.add('has-launch');
  const plan = buildPlan(S.pick, S.minutes), s = planSummary(plan);
  const mins = [10, 20, 30, 40, 60];
  const nq = plan.steps.filter(x => x.t === 'item').length, ns = s.n - nq;
  const names = plan.topics.map(k => { const [a, b] = k.split('/'); const m = modById(a); return (m.icon || '') + ' ' + topicOf(m, b).name; });
  box.innerHTML = `
    <div class="seg" role="group" aria-label="Тривалість">${mins.map(n => `<button data-min="${n}" aria-pressed="${n === S.minutes}">${n} хв</button>`).join('')}</div>
    <span class="lb-info muted sm" title="${esc(names.join(' · '))}">${S.pick.length
      ? `<b>${nq} ${nq % 10 >= 1 && nq % 10 <= 4 && (nq % 100 < 11 || nq % 100 > 14) ? 'питання' : 'питань'}</b>${ns ? ` + ${ns} конспект${ns > 1 ? 'и' : ''}` : ''} · ${esc(names.join(' · '))}`
      : 'Обери блок нижче або тисни 🎲'}</span>
    <button class="btn pri" id="go" ${s.n ? '' : 'disabled'}>Погнали · ${S.minutes} хв</button>
    <button class="btn dice" id="dice" title="3 випадкові теми з різних предметів">🎲<span class="lb-t"> Випадкові</span></button>`;
  $$('[data-min]', box).forEach(b => b.addEventListener('click', () => { S.minutes = +b.dataset.min; LP.save(); const y = scrollY; viewToday(); scrollTo(0, y); }));
  $('#go').addEventListener('click', () => startSession(plan));
  $('#dice').addEventListener('click', () => {
    const pick = randomPick(3);
    if (!pick.length) return toast('Усе вивчено й повторено — нема з чого вибирати');
    const p = buildPlan(pick, S.minutes);
    toast('🎲 ' + p.topics.map(k => { const [a, b] = k.split('/'); const m = modById(a); return m.icon + ' ' + topicOf(m, b).name; }).join(' · '));
    startSession(p);
  });
}
const FIX_IN_SESSION = 3;
function startSession(plan) {
  S.session = { steps: plan.steps, idx: 0, elapsed: 0, budget: plan.budget, wrong: [], ok: 0, done: 0, started: LP.today(), fixOnly: !!plan.fixOnly };
  LP.save(); location.hash = '#/session';
}

/* ══════════ Сесія ══════════ */
let timer = null, pending = 0;
function stopTimer() { clearInterval(timer); timer = null; flushTime(); }
function flushTime() {
  const ses = S.session; if (!pending || !ses) return;
  const st = ses.steps[ses.idx];
  const mod = st && (st.mod || (IDX.get(st.id) || {}).mod?.id);
  LP.addTime(pending, mod); pending = 0;
}
function viewSession() {
  const ses = S.session;
  if (!ses) { location.hash = '#/'; return; }
  // пропускаємо кроки, чий матеріал зник (наприклад, ще не підвантажились лекції)
  while (ses.idx < ses.steps.length && !stepData(ses.steps[ses.idx])) {
    if (UNI.info.status === 'loading' && /^uni-/.test(ses.steps[ses.idx].id || ses.steps[ses.idx].mod || '')) { app.innerHTML = '<p class="muted">Чекаю на лекції з lektsii…</p>'; return; }
    ses.idx++;
  }
  if (ses.idx >= ses.steps.length) return viewDone();
  const step = ses.steps[ses.idx], data = stepData(step);
  const phase = { review: 'Повторення', new: 'Нове', check: 'Закріплення', fix: 'Робота над помилками', cards: '🃏 Картки' }[step.phase];
  app.innerHTML = `
  <div class="sesbar">
    <div class="sesinfo"><span class="phase ${step.phase}">${phase}</span>
      <span class="muted sm">${esc((data.mod.icon || '') + ' ' + data.mod.name)} › ${esc(data.topic.name)}</span></div>
    <div class="timer" id="timer"></div>
    <div class="row"><button class="btn sm" id="pause"></button><button class="btn sm" id="end">Завершити</button></div>
  </div>
  <div class="steps"><i style="width:${ses.idx / ses.steps.length * 100}%"></i></div>
  <div id="over"></div>
  <article class="card step" id="step"></article>
  <p class="muted sm center">Крок ${ses.idx + 1} з ${ses.steps.length} · клавіші: 1–4 варіанти, Enter далі</p>`;
  const tick = () => {
    const left = ses.budget - ses.elapsed;
    $('#timer').textContent = left >= 0 ? clock(left) : '+' + clock(-left);
    $('#timer').classList.toggle('late', left < 0);
    if (left < 0 && !$('#over').innerHTML) $('#over').innerHTML = `<div class="card ok-note">✅ ${Math.round(ses.budget / 60)} хвилин пройдено. Можна завершити зараз або йти далі.
      <button class="btn sm" id="finish">Завершити</button></div>`, $('#finish').addEventListener('click', finish);
  };
  tick();
  if (!timer && !ses.paused) timer = setInterval(() => {
    if (document.hidden) return;
    ses.elapsed++; pending++;
    if (pending >= 10) { flushTime(); }
    tick();
  }, 1000);
  $('#pause').textContent = ses.paused ? '▶ Продовжити' : '⏸ Пауза';
  $('#pause').addEventListener('click', () => {
    ses.paused = !ses.paused;
    if (ses.paused) stopTimer(); LP.save(); viewSession();
  });
  $('#end').addEventListener('click', finish);
  renderStep($('#step'), step, data, ok => {
    if (step.t === 'item') {
      LP.grade(step.id, ok); ses.done++; if (ok) ses.ok++;
      if (!ok) ses.wrong.push(step.id);
      // повтор наприкінці: у «Роботі над помилками» — кожна помилка раз, у звичайній сесії — лише перші FIX_IN_SESSION
      const repeats = ses.steps.filter(x => x.again).length;
      if (!ok && !step.again && (ses.fixOnly || repeats < FIX_IN_SESSION)) ses.steps.push({ t: 'item', id: step.id, cost: step.cost, phase: 'fix', again: true });
    } else { S.read[step.mod + ':' + step.topic] = LP.today(); }
    LP.save();
  }, () => { flushTime(); ses.idx++; LP.save(); viewSession(); scrollTo(0, 0); });
}
function stepData(step) {
  if (step.t === 'sheet') { const m = modById(step.mod), t = topicOf(m, step.topic); return t ? { mod: m, topic: t } : null; }
  return IDX.get(step.id) || null;
}
function finish() { stopTimer(); const s = S.session; if (s) s.idx = s.steps.length; LP.save(); viewDone(); }
function viewDone() {
  stopTimer();
  const ses = S.session; if (!ses) { location.hash = '#/'; return; }
  const pct = ses.done ? Math.round(ses.ok / ses.done * 100) : 0;
  const wrong = [...new Set(ses.wrong)].map(id => IDX.get(id)).filter(Boolean);
  app.innerHTML = `
  <section class="card done">
    <h1>Готово 🎉</h1>
    <div class="hero-stats">
      <div class="kv"><b>${fmtMin(ses.elapsed)}</b><span>навчання</span></div>
      <div class="kv"><b>${ses.done}</b><span>питань</span></div>
      <div class="kv"><b>${pct}%</b><span>правильно</span></div>
      <div class="kv"><b>🔥 ${LP.streak()}</b><span>днів поспіль</span></div>
    </div>
    ${wrong.length ? `<h3>Помилки сьогодні</h3><p class="muted sm">Повернуться завтра в повторенні й чекають у блоці «Робота над помилками».</p><ul class="wrong">${wrong.map(w => `<li>${inline(promptText(w.item))} <span class="muted sm">· ${esc(w.topic.name)}</span></li>`).join('')}</ul>` : '<p>Без помилок. Ці питання повернуться через кілька днів.</p>'}
    <div class="row"><a class="btn pri" href="#/" id="home">На головну</a><a class="btn" href="#/progress">Прогрес</a></div>
  </section>`;
  $('#home').addEventListener('click', () => { S.session = null; LP.save(); });
}
function promptText(it) { return (it.q || it.front || it.s || it.text || it.title || '').split('\n')[0].slice(0, 160); }

/* ── рендер кроків ── */
function renderStep(el, step, data, onGrade, onNext) {
  let graded = false;
  const grade = ok => { if (graded) return; graded = true; onGrade(ok); };
  const next = () => { document.removeEventListener('keydown', keys); onNext(); };
  const nextBtn = (label = 'Далі →') => { const b = document.createElement('button'); b.className = 'btn pri'; b.textContent = label; b.id = 'next'; b.addEventListener('click', next); return b; };
  const foot = () => { let f = $('.foot', el); if (!f) { f = document.createElement('div'); f.className = 'foot row'; el.appendChild(f); } return f; };
  const feedback = (ok, html) => { const f = document.createElement('div'); f.className = 'fb ' + (ok ? 'ok' : 'bad'); f.innerHTML = `<b>${ok ? 'Правильно' : 'Не зовсім'}</b>${html ? '<div>' + html + '</div>' : ''}`; el.appendChild(f); };
  function keys(e) {
    if (e.target.matches('input, textarea, select')) { if (e.key === 'Enter' && $('#check', el) && !e.shiftKey) { e.preventDefault(); $('#check', el).click(); } return; }
    if (e.key === 'Enter' && $('#next', el)) { e.preventDefault(); $('#next', el).click(); return; }
    if (/^[1-9]$/.test(e.key)) { const b = $$('[data-key]', el).find(x => x.dataset.key === e.key && !x.disabled); if (b) { e.preventDefault(); b.click(); } }
    if (e.key === ' ' && $('#flip', el)) { e.preventDefault(); $('#flip', el).click(); }
  }
  document.addEventListener('keydown', keys);
  const head = k => `<div class="kind">${KIND[k] || k}${data.item && data.item.level > 1 ? ' · рівень ' + data.item.level : ''}</div>`;
  const selfGrade = () => {
    const f = foot(); f.innerHTML = '';
    [['Не знав', false, '1'], ['Знав', true, '2']].forEach(([l, ok, k]) => {
      const b = document.createElement('button'); b.className = 'btn ' + (ok ? 'ok' : 'bad'); b.textContent = `${k} · ${l}`; b.dataset.key = k;
      b.addEventListener('click', () => { grade(ok); next(); }); f.appendChild(b);
    });
  };

  if (step.t === 'sheet') {
    el.innerHTML = head('sheet') + `<h2>${esc(data.topic.name)}</h2><div class="md">${md(data.topic.cheatsheet)}</div>${data.topic.full && data.mod.group !== 'Університет' ? `<details class="more"><summary><b>Детальніше: розбір теми</b> <span class="muted sm">${Math.max(1, Math.round(data.topic.full.split(/\s+/).length / 150))} хв</span></summary><div class="md">${md(data.topic.full)}</div></details>` : ''}`;
    foot().appendChild(nextBtn('Прочитав → до питань'));
    grade(true); return;
  }
  const it = data.item;
  if (it.kind === 'quiz') {
    const order = shuffle(it.options.map((_, i) => i));
    el.innerHTML = head('quiz') + `<div class="q md">${md(it.q)}</div><div class="opts">${order.map((oi, n) => `<button class="opt" data-oi="${oi}" data-key="${n + 1}"><kbd>${n + 1}</kbd><span>${inline(it.options[oi])}</span></button>`).join('')}</div>`;
    $$('.opt', el).forEach(b => b.addEventListener('click', () => {
      const ok = +b.dataset.oi === it.answer;
      $$('.opt', el).forEach(x => { x.disabled = true; if (+x.dataset.oi === it.answer) x.classList.add('right'); });
      if (!ok) b.classList.add('wrong');
      grade(ok); feedback(ok, it.explain ? md(it.explain) : ''); foot().appendChild(nextBtn());
    }));
  } else if (it.kind === 'truefalse') {
    el.innerHTML = head('truefalse') + `<div class="q md">${md(it.s)}</div><div class="opts two">
      <button class="opt" data-v="1" data-key="1"><kbd>1</kbd><span>Правда</span></button><button class="opt" data-v="0" data-key="2"><kbd>2</kbd><span>Неправда</span></button></div>`;
    $$('.opt', el).forEach(b => b.addEventListener('click', () => {
      const ok = (b.dataset.v === '1') === !!it.answer;
      $$('.opt', el).forEach(x => { x.disabled = true; if ((x.dataset.v === '1') === !!it.answer) x.classList.add('right'); });
      if (!ok) b.classList.add('wrong');
      grade(ok); feedback(ok, it.explain ? md(it.explain) : ''); foot().appendChild(nextBtn());
    }));
  } else if (it.kind === 'cloze') {
    const parts = esc(it.text).replace(/`([^`]*)___([^`]*)`/, '`$1`___`$2`').replace(/``/g, '').split('___');
    el.innerHTML = head('cloze') + `<div class="q cloze">${parts.map((p, i) => inlineHtml(p) + (i < parts.length - 1 ? `<input id="ans" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Пропущене слово">` : '')).join('')}</div>`;
    const f = foot(); const b = document.createElement('button'); b.className = 'btn pri'; b.id = 'check'; b.textContent = 'Перевірити'; f.appendChild(b);
    const inp = $('#ans', el); setTimeout(() => inp && inp.focus(), 30);
    b.addEventListener('click', () => {
      const ok = [it.answer, ...(it.alt || [])].some(a => norm(a) === norm(inp.value));
      inp.disabled = true; inp.classList.add(ok ? 'right' : 'wrong'); b.remove(); f.innerHTML = '';
      feedback(ok, ok ? '' : `Відповідь: <b>${esc(it.answer)}</b>${it.alt && it.alt.length ? ' (також: ' + esc(it.alt.join(', ')) + ')' : ''}`);
      if (!ok) { const o = document.createElement('button'); o.className = 'btn'; o.textContent = 'Я мав на увазі це — зарахувати'; o.addEventListener('click', () => { grade(true); next(); }); foot().appendChild(o); }
      const n = nextBtn(); n.addEventListener('click', () => grade(ok), { capture: true }); foot().appendChild(n);
    });
  } else if (it.kind === 'match') {
    const right = shuffle(it.pairs.map(p => p[1]));
    el.innerHTML = head('match') + `<div class="q">${inline(it.title || 'Зістав пари')}</div><div class="match">${it.pairs.map((p, i) => `
      <div class="mrow"><span>${inline(p[0])}</span><select data-i="${i}"><option value="">— обери —</option>${right.map(r => `<option>${esc(r)}</option>`).join('')}</select></div>`).join('')}</div>`;
    const f = foot(); const b = document.createElement('button'); b.className = 'btn pri'; b.id = 'check'; b.textContent = 'Перевірити'; f.appendChild(b);
    b.addEventListener('click', () => {
      let good = 0;
      $$('select', el).forEach(s => { const p = it.pairs[+s.dataset.i]; const ok = s.value === p[1]; if (ok) good++; s.disabled = true; s.classList.add(ok ? 'right' : 'wrong');
        if (!ok) { const c = document.createElement('div'); c.className = 'muted sm'; c.textContent = '→ ' + p[1]; s.after(c); } });
      const ok = good === it.pairs.length; b.remove();
      grade(ok); feedback(ok, `${good} з ${it.pairs.length} пар`); foot().appendChild(nextBtn());
    });
  } else if (it.kind === 'cards' || it.kind === 'open') {
    const q = it.kind === 'cards' ? it.front : it.q, a = it.kind === 'cards' ? it.back : it.answer;
    el.innerHTML = head(it.kind) + `<div class="ctx">${esc(cardHint(data))}</div><div class="q md">${md(q)}</div>${it.kind === 'open' ? '<textarea rows="4" placeholder="Спробуй відповісти своїми словами (необов’язково)"></textarea>' : ''}
      <div class="answer md" hidden>${md(a)}</div>`;
    const f = foot(); const b = document.createElement('button'); b.className = 'btn pri'; b.id = 'flip'; b.textContent = 'Показати відповідь (пробіл)'; f.appendChild(b);
    b.addEventListener('click', () => { $('.answer', el).hidden = false; selfGrade(); });
  } else {
    el.innerHTML = head(it.kind) + `<pre>${esc(JSON.stringify(it, null, 2))}</pre>`; foot().appendChild(nextBtn());
  }
}
/* підказка над карткою: звідки питання і що треба зробити */
function cardHint(d) {
  const it = d.item, m = d.mod, t = d.topic, cyr = x => /[а-яіїєґ]/i.test(x || ''), lat = x => /[a-zñáéíóú]/i.test(x || '') && !cyr(x);
  let task = it.hint;
  if (!task && it.kind === 'open') task = 'Дай розгорнуту відповідь, потім звір';
  if (!task && (m.id === 'es' || m.id === 'en')) {
    const lang = m.id === 'es' ? 'іспанською' : 'англійською';
    task = cyr(it.front) && lat(it.back) ? 'Переклади ' + lang : lat(it.front) && cyr(it.back) ? 'Переклади українською' : 'Згадай правило';
  }
  if (!task && /глосар/i.test(t.name)) task = 'Поясни термін';
  if (!task) task = 'Згадай відповідь';
  return `${m.icon || ''} ${m.name} · ${t.name} — ${task}`.trim();
}
function inlineHtml(escaped) { // текст уже екранований: лише **жирний** і `код`
  return escaped.replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
}
function norm(s) { return String(s || '').toLowerCase().normalize('NFC').replace(/[’'ʼ`]/g, "'").replace(/[.,!?;:«»"()]/g, '').replace(/\s+/g, ' ').trim(); }

/* ══════════ Матеріали ══════════ */
function viewLibrary(mid, tid) {
  if (mid && tid) return viewTopic(modById(mid), tid);
  if (mid) return viewModule(modById(mid));
  const groups = groupsList();
  app.innerHTML = `<h1>Матеріали</h1>
    <div class="search"><input id="q" type="search" placeholder="Пошук по всіх конспектах і питаннях…" autocomplete="off"></div>
    <div id="res"></div><div id="lib">
    ${groups.map(([g, l]) => `<h3 class="grp">${esc(g)}</h3><div class="grid">${l.map(m => { const s = stats(allItems(m));
      return `<a class="card mcard" href="#/library/${encodeURIComponent(m.id)}" style="--c:${m.color}"><span class="ico">${m.icon || '📘'}</span><b>${esc(m.name)}</b>
        <span class="muted sm">${m.topics.length} тем · ${s.total} питань · ${s.ppct}% пройдено${s.pct ? ` · ${s.pct}% закріплено` : ''}</span><div class="prog"><i style="width:${s.ppct}%"></i></div></a>`; }).join('')}</div>`).join('')}</div>`;
  $('#q').addEventListener('input', e => search(e.target.value));
}
function search(q) {
  const res = $('#res'), lib = $('#lib'); q = q.trim().toLowerCase();
  if (q.length < 2) { res.innerHTML = ''; lib.hidden = false; return; }
  lib.hidden = true; const hits = [];
  LP.modules.forEach(m => m.topics.forEach(t => {
    if ((t.name + ' ' + t.cheatsheet).toLowerCase().includes(q)) hits.push(`<a class="hit" href="#/library/${encodeURIComponent(m.id)}/${encodeURIComponent(t.id)}"><b>${esc(t.name)}</b> <span class="muted sm">${m.icon} ${esc(m.name)} · конспект</span></a>`);
    t.items.forEach(it => { if (JSON.stringify(it).toLowerCase().includes(q)) hits.push(`<a class="hit" href="#/library/${encodeURIComponent(m.id)}/${encodeURIComponent(t.id)}">${inline(promptText(it))} <span class="muted sm">${m.icon} ${esc(t.name)}</span></a>`); });
  }));
  res.innerHTML = `<p class="muted">Знайдено: ${hits.length}</p>` + hits.slice(0, 80).join('');
}
function viewModule(m) {
  if (!m) { app.innerHTML = '<p>Модуль не знайдено. <a href="#/library">До матеріалів</a></p>'; return; }
  app.innerHTML = `<p><a href="#/library">← Матеріали</a></p><h1>${m.icon || ''} ${esc(m.name)}</h1>${m.about ? `<p class="muted">${esc(m.about)}</p>` : ''}
    <div class="list card">${m.topics.map(t => { const s = stats(t.items);
      return `<a class="lrow" href="#/library/${encodeURIComponent(m.id)}/${encodeURIComponent(t.id)}"><span><b>${esc(t.name)}</b><br><span class="muted sm">${s.total} питань${s.due ? ' · ' + s.due + ' на повторення' : ''}${S.read[m.id + ':' + t.id] ? ' · конспект прочитано' : ''}</span></span>
        <span class="pct" title="закріплено ${s.pct}%">${s.ppct}%</span></a>`; }).join('')}</div>`;
}
function viewTopic(m, tid) {
  const t = topicOf(m, tid); if (!t) return viewModule(m);
  const s = stats(t.items);
  app.innerHTML = `<p><a href="#/library/${encodeURIComponent(m.id)}">← ${esc(m.name)}</a></p><h1>${esc(t.name)}</h1>
    <div class="row"><button class="btn pri" id="train">Потренувати цю тему · 15 хв</button><span class="muted sm">${s.total} питань · ${s.passed} пройдено · ${s.done} закріплено</span></div>
    ${t.cheatsheet ? `<article class="card md">${md(t.cheatsheet)}</article>` : ''}
    ${t.full ? `<details class="card"><summary><b>${m.group === 'Університет' ? 'Повний конспект лекції' : 'Детальніше: розбір теми'}</b> <span class="muted sm">${Math.max(1, Math.ceil(t.full.split(/\s+/).length / 130))} хв читання</span></summary><div class="md">${md(t.full)}</div></details>` : ''}
    ${t.items.length ? `<h2>Питання теми</h2><div class="card list">${t.items.map(it => { const r = S.srs[it.id];
      return `<details class="qrow"><summary>${inline(promptText(it))} <span class="muted sm">${KIND[it.kind]}${r ? ' · коробка ' + r.box + ' · далі ' + r.due : ' · нове'}</span></summary><div class="md">${answerHtml(it)}</div></details>`; }).join('')}</div>` : ''}`;
  $('#train').addEventListener('click', () => {
    let plan = buildPlan([m.id + '/' + t.id], 15);
    if (!plan.steps.length) plan = buildCardsPlan([m.id + '/' + t.id], 10);
    if (!plan.steps.length) return toast('У цій темі поки нема чого тренувати');
    startSession(plan);
  });
}
function answerHtml(it) {
  if (it.kind === 'quiz') return md(it.q) + `<p>✅ ${inline(it.options[it.answer])}</p>` + (it.explain ? md(it.explain) : '');
  if (it.kind === 'truefalse') return `<p>${it.answer ? '✅ Правда' : '❌ Неправда'}</p>` + (it.explain ? md(it.explain) : '');
  if (it.kind === 'cloze') return `<p>${inline(it.text.replace('___', '**' + it.answer + '**'))}</p>`;
  if (it.kind === 'match') return '<ul>' + it.pairs.map(p => `<li>${inline(p[0])} → ${inline(p[1])}</li>`).join('') + '</ul>';
  if (it.kind === 'cards') return md(it.back);
  if (it.kind === 'open') return md(it.answer);
  return '';
}

/* ══════════ Прогрес ══════════ */
function viewProgress() {
  const days = Object.entries(S.days);
  const totalSec = days.reduce((a, [, d]) => a + d.sec, 0);
  const tot = days.reduce((a, [, d]) => ({ items: a.items + d.items, ok: a.ok + d.ok }), { items: 0, ok: 0 });
  // теплова карта: 18 тижнів
  const cells = []; const start = LP.addDays(LP.today(), -(7 * 17 + ((new Date().getDay() + 6) % 7)));
  for (let i = 0; i < 18 * 7; i++) { const iso = LP.addDays(start, i); if (iso > LP.today()) break; const m = Math.round(((S.days[iso] || {}).sec || 0) / 60);
    const lv = m === 0 ? 0 : m < 15 ? 1 : m < 30 ? 2 : m < 45 ? 3 : 4; cells.push(`<i class="l${lv}" title="${iso}: ${m} хв"></i>`); }
  const last30 = {}; for (let i = 0; i < 30; i++) { const d = S.days[LP.addDays(LP.today(), -i)]; if (d) Object.entries(d.mods || {}).forEach(([k, v]) => last30[k] = (last30[k] || 0) + v); }
  const maxM = Math.max(1, ...Object.values(last30));
  app.innerHTML = `<h1>Прогрес</h1>
  <div class="hero-stats wide">
    <div class="kv"><b>🔥 ${LP.streak()}</b><span>днів поспіль (від 10 хв)</span></div>
    <div class="kv"><b>${fmtMin(totalSec)}</b><span>усього</span></div>
    <div class="kv"><b>${tot.items}</b><span>відповідей</span></div>
    <div class="kv"><b>${tot.items ? Math.round(tot.ok / tot.items * 100) : 0}%</b><span>правильних</span></div>
  </div>
  <h2>Останні 18 тижнів</h2><div class="card"><div class="heat">${cells.join('')}</div><div class="muted sm">Світліше — менше 15 хв, найтемніше — 45+ хв.</div></div>
  <h2>Час за 30 днів</h2><div class="card">${Object.keys(last30).length ? Object.entries(last30).sort((a, b) => b[1] - a[1]).map(([k, v]) => { const m = modById(k);
    return `<div class="hbar"><span>${m ? esc(m.icon + ' ' + m.name) : esc(k)}</span><i style="width:${v / maxM * 100}%;background:${m ? m.color : '#888'}"></i><b>${fmtMin(v)}</b></div>`; }).join('') : '<p class="muted">Ще нема даних. Пройди першу сесію.</p>'}</div>
  <h2>Прогрес за предметами</h2><p class="muted sm">Смуга — пройдено (хоч раз відповів правильно). Закріплене питання — 4 правильні відповіді з інтервалами 1, 2 і 4 дні.</p><div class="card">${LP.modules.map(m => { const s = stats(allItems(m));
    return `<div class="hbar"><span>${esc(m.icon + ' ' + m.name)}</span><i style="width:${s.ppct}%;background:${m.color}"></i><b>${s.passed}/${s.total} · закр. ${s.done}</b></div>`; }).join('')}
    <div class="muted sm">«Вивчено» — питання, яке ти правильно відповів щонайменше 4 рази поспіль з інтервалами.</div></div>`;
}

/* ══════════ Налаштування ══════════ */
function viewSettings() {
  const custom = JSON.parse(localStorage.getItem('np.custom') || '[]');
  const u = UNI.info;
  app.innerHTML = `<h1>Налаштування</h1>
  <div class="card stack">
    <label>Тема оформлення <select id="theme"><option value="">як у системі</option><option value="light">світла</option><option value="dark">темна</option></select></label>
    <label>Тривалість за замовчуванням <select id="mins">${[10, 20, 30, 40, 60].map(n => `<option ${n === S.minutes ? 'selected' : ''}>${n}</option>`).join('')}</select> хв</label>
  </div>
  <h2>Університет (lektsii)</h2>
  <div class="card stack"><div>Стан: <b>${{ ok: 'підтягнуто щойно', cache: 'з кешу', loading: 'завантажую…', error: 'помилка', idle: '—' }[u.status]}</b>${u.built ? ' · база зібрана ' + esc(u.built) : ''}${u.error ? ` · <span class="warn">${esc(u.error)}</span>` : ''}</div>
    <div class="muted sm">Лекції, тести й картки береться з сайту lektsii, який оновлює бот. Тут їх не треба редагувати.</div>
    <div><button class="btn" id="uniReload">Оновити зараз</button></div></div>
  ${SYNC.settingsHtml()}
  <h2>Прогрес</h2>
  <div class="card stack"><div class="muted sm">Прогрес зберігається автоматично після кожної відповіді. Щоб він був спільним для всіх пристроїв, увімкни синхронізацію вище.</div>
    <div class="row"><button class="btn bad sm" id="wipe">Скинути прогрес у цьому браузері</button></div></div>
  <h2>Власні модулі</h2>
  <div class="card stack"><div class="muted sm">JSON-файл модуля (формат описано в README репозиторію). Зберігається лише в цьому браузері, на сайт не публікується. Підходить для робочих матеріалів, яких не має бути у відкритому доступі.</div>
    ${custom.map(m => `<div class="row between"><span>${esc((m.icon || '📘') + ' ' + m.name)} <span class="muted sm">${(m.topics || []).length} тем</span></span><button class="btn sm bad" data-del="${esc(m.id)}">Видалити</button></div>`).join('')}
    <div><label class="btn">Додати модуль з файлу<input type="file" id="addMod" accept=".json" hidden></label></div></div>`;
  SYNC.bind();
  $('#theme').value = document.documentElement.dataset.theme || '';
  $('#theme').addEventListener('change', e => { const v = e.target.value; if (v) { document.documentElement.dataset.theme = v; localStorage.setItem('np.theme', v); } else { delete document.documentElement.dataset.theme; localStorage.removeItem('np.theme'); } });
  $('#mins').addEventListener('change', e => { S.minutes = +e.target.value; LP.save(); });
  $('#uniReload').addEventListener('click', () => { UNI.load(onData); toast('Оновлюю…'); });
  $('#wipe').addEventListener('click', () => { if (confirm('Стерти весь прогрес у цьому браузері? Скасувати не можна.')) { localStorage.removeItem('np.v1'); location.reload(); } });
  $('#addMod').addEventListener('change', async e => {
    try { const data = JSON.parse(await e.target.files[0].text()), mods = Array.isArray(data) ? data : [data];
      mods.forEach(m => { if (!m.id || !m.name || !Array.isArray(m.topics)) throw new Error('потрібні поля id, name, topics'); });
      let list = JSON.parse(localStorage.getItem('np.custom') || '[]');
      mods.forEach(m => { list = list.filter(x => x.id !== m.id); list.push(m); });
      localStorage.setItem('np.custom', JSON.stringify(list));
      mods.forEach(m => {
        const n = LP.module(JSON.parse(JSON.stringify(m)), 'custom');
        // питання, на які на курсі відповів неправильно, одразу йдуть у «Роботу над помилками»
        n.topics.forEach(t => t.items.forEach(i => { if (i.missed && !S.srs[i.id]) S.srs[i.id] = { box: 1, seen: 1, ok: 0, miss: 1, due: LP.today(), last: LP.today() }; }));
      });
      LP.save(); reindex(); toast(mods.length > 1 ? `Додано модулів: ${mods.length}` : 'Модуль «' + mods[0].name + '» додано'); viewSettings();
    } catch (err) { toast('Не вдалось: ' + err.message); }
  });
  $$('[data-del]').forEach(b => b.addEventListener('click', () => {
    if (!confirm('Видалити модуль? Прогрес по ньому лишиться.')) return;
    localStorage.setItem('np.custom', JSON.stringify(custom.filter(x => x.id !== b.dataset.del))); LP.save();
    const i = LP.modules.findIndex(x => x.id === b.dataset.del); if (i >= 0) LP.modules.splice(i, 1);
    S.pick = S.pick.filter(p => p.split('/')[0] !== b.dataset.del); LP.save(); reindex(); viewSettings();
  }));
}

/* ══════════ Маршрутизація ══════════ */
function render() {
  const [, page = '', a, b] = location.hash.split('/').map(decodeURIComponent);
  if (page !== 'session') stopTimer();
  app.classList.add('enter'); clearTimeout(render.t); render.t = setTimeout(() => app.classList.remove('enter'), 900);
  $$('[data-nav]').forEach(n => n.classList.toggle('on', n.dataset.nav === (page || 'today')));
  const lb = $('#launch'); if (lb && page) { lb.hidden = true; lb.innerHTML = ''; document.body.classList.remove('has-launch'); }
  if (page === 'session') viewSession();
  else if (page === 'library') viewLibrary(a, b);
  else if (page === 'progress') viewProgress();
  else if (page === 'settings') viewSettings();
  else viewToday();
}
function onData() {
  reindex();
  const page = location.hash.split('/')[1] || '';
  // не перемальовуємо посеред питання, лише коли сесія чекала на дані
  if (page === 'session' && $('#step')) return;
  if (page === 'settings' || page === 'session' || page === '' || page === 'library') render();
}
addEventListener('hashchange', () => { render(); app.focus({ preventScroll: true }); });
addEventListener('pagehide', flushTime);
document.addEventListener('visibilitychange', () => document.hidden && flushTime());
/* брижі від кліку (ефект із Liquid Glass UI Kit) */
document.addEventListener('click', e => {
  const el = e.target.closest('.btn, .opt, .tile-main, .mcard');
  if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches || el.querySelectorAll('[data-ripple]').length > 3) return;
  const r = el.getBoundingClientRect(), size = Math.max(r.width, r.height) * 1.2, rp = document.createElement('span');
  rp.setAttribute('data-ripple', '');
  Object.assign(rp.style, { left: e.clientX - r.left - size / 2 + 'px', top: e.clientY - r.top - size / 2 + 'px', width: size + 'px', height: size + 'px' });
  if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
  el.style.overflow = 'hidden'; el.appendChild(rp);
  rp.addEventListener('animationend', () => rp.remove(), { once: true });
});
reindex(); render();
UNI.load(onData);
