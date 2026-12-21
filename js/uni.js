/* Університет: матеріали беруться наживо з репозиторію lektsii (його оновлює бот).
   Портал нічого не копіює: щойно бот перебудує lektsii, тут з’являться нові лекції. */
'use strict';
const UNI = (() => {
  const SOURCES = [
    new URL('../lektsii/index.html', location.href).href,                     // той самий сайт на GitHub Pages
    'https://raw.githubusercontent.com/Fesenko89/lektsii/main/index.html'    // запасний шлях
  ];
  const CACHE = 'np.uni';
  const COLORS = ['#2563eb', '#16a34a', '#d97706', '#db2777', '#7c3aed', '#0891b2', '#dc2626', '#65a30d', '#9333ea'];
  let info = { status: 'idle', built: null, deadlines: [], homework: [], error: null };

  /* Дістає об’єкт `const D={…}` зі сторінки lektsii, рахуючи дужки поза рядками. */
  function extract(html) {
    const start = html.indexOf('{', html.indexOf('const D='));
    if (start < 0) throw new Error('у lektsii не знайдено даних (const D)');
    let depth = 0, str = false, esc = false;
    for (let i = start; i < html.length; i++) {
      const c = html[i];
      if (str) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') str = false; continue; }
      if (c === '"') str = true;
      else if (c === '{') depth++;
      else if (c === '}' && --depth === 0) return JSON.parse(html.slice(start, i + 1));
    }
    throw new Error('дані lektsii обірвані');
  }

  /* Тема = одна лекція чи матеріал (як у самій lektsii), у порядку дат.
     Конспект для сесії — короткі шпаргалки й підсумки цієї лекції; повний конспект видно в «Матеріалах». */
  /* Бот інколи заводить лекцію як окремий «предмет» із загальною назвою.
     Тут такі записи приєднуються до правильного предмета (id з lektsii). */
  const SUBJECT_ALIAS = { 13: 4 };   // «Лекція» (сталий стан і стомлення) → Фізіологія рухової активності і спорту
  function fold(D) {
    const subjects = D.subjects.map(s => Object.assign({}, s, { meta: Object.assign({}, s.meta || {}) }));
    const byId = new Map(subjects.map(s => [s.id, s]));
    const to = id => (SUBJECT_ALIAS[id] && byId.has(SUBJECT_ALIAS[id])) ? SUBJECT_ALIAS[id] : id;
    subjects.filter(s => to(s.id) !== s.id).forEach(s => {
      const t = byId.get(to(s.id)).meta;
      ['glossary', 'exam', 'topics'].forEach(k => { if (s.meta[k] && s.meta[k].length) t[k] = [...(t[k] || []), ...s.meta[k]]; });
    });
    return Object.assign({}, D, {
      subjects: subjects.filter(s => to(s.id) === s.id),
      items: (D.items || []).map(i => to(i.sub) === i.sub ? i : Object.assign({}, i, { sub: to(i.sub) })),
      sources: (D.sources || []).map(x => to(x.sub) === x.sub ? x : Object.assign({}, x, { sub: to(x.sub) }))
    });
  }

  function convert(D) {
    D = fold(D);
    const pick = i => {
      const o = { kind: i.kind, level: i.level };
      if (i.kind === 'quiz') Object.assign(o, { q: i.q, options: i.options, answer: i.answer, explain: i.explain });
      if (i.kind === 'truefalse') Object.assign(o, { s: i.s, answer: i.answer, explain: i.explain });
      if (i.kind === 'cloze') Object.assign(o, { text: i.text, answer: i.answer, alt: i.alt });
      if (i.kind === 'match') Object.assign(o, { title: i.title, pairs: i.pairs });
      if (i.kind === 'cards') Object.assign(o, { front: i.front, back: i.back });
      if (i.kind === 'open') Object.assign(o, { q: i.q, answer: i.answer });
      return o;
    };
    const fmtDate = d => { const m = /^(\d{4})-(\d\d)-(\d\d)/.exec(d || ''); return m ? `${m[3]}.${m[2]}` : ''; };
    return D.subjects.map((s, n) => {
      const meta = s.meta || {};
      const mine = D.items.filter(i => i.sub === s.id);
      const srcs = (D.sources || []).filter(x => x.sub === s.id).sort((a, b) => String(a.date).localeCompare(String(b.date)));
      const known = new Set(srcs.map(x => x.id));
      const groups = srcs.map(x => ({ id: 'src' + x.id, src: x, items: mine.filter(i => i.src === x.id) }));
      const rest = mine.filter(i => !known.has(i.src));
      if (rest.length) groups.push({ id: 'other', src: { title: 'Інші матеріали' }, items: rest });
      const topics = groups.filter(g => g.items.length || g.src.konspekt).map(g => {
        const sheets = g.items.filter(i => i.kind === 'cheatsheets').map(i => (i.topic ? `### ${i.topic}\n` : '') + i.md);
        const points = [...new Set(g.items.filter(i => i.kind === 'summaries').flatMap(i => i.points || []))];
        let cs = sheets.join('\n\n');
        if (points.length) cs += '\n\n### Підсумок\n' + points.map(p => '- ' + p).join('\n');
        const label = [g.src.kind, fmtDate(g.src.date)].filter(Boolean).join(' ');
        return { id: g.id, name: (label ? label[0].toUpperCase() + label.slice(1) + ': ' : '') + g.src.title, cheatsheet: cs.trim(), full: g.src.konspekt || '',
          items: g.items.filter(i => !['cheatsheets', 'summaries'].includes(i.kind)).map(pick) };
      });
      if (meta.glossary && meta.glossary.length)
        topics.push({ id: 'glossary', name: 'Глосарій', cheatsheet: meta.glossary.map(g => `- **${g.term}** — ${g.def}`).join('\n'),
          items: meta.glossary.map(g => ({ kind: 'cards', front: g.term, back: g.def })) });
      if (meta.exam && meta.exam.length)
        topics.push({ id: 'exam', name: 'Питання до іспиту', cheatsheet: '', items: meta.exam.map(e => ({ kind: 'open', q: e.q, answer: e.answer })) });
      if (meta.topics && meta.topics.length)
        topics.push({ id: 'overview', name: 'Огляд тем предмета', cheatsheet: meta.topics.map(t => `### ${t.name}\n${t.summary || ''}${t.key && t.key.length ? '\n\n**Ключове:** ' + t.key.join(' · ') : ''}`).join('\n\n'), items: [] });
      return { id: 'uni-' + s.id, name: s.name, icon: '🎓', color: COLORS[n % COLORS.length], group: 'Університет', about: meta.overview || '', topics };
    });
  }

  function apply(D, fromCache) {
    convert(D).forEach(m => LP.module(m, 'lektsii'));
    const now = Date.now() / 1000;
    info = {
      status: fromCache ? 'cache' : 'ok', built: D.built, error: info.error,
      deadlines: ((D.moodle && D.moodle.deadlines) || []).filter(x => x.close > now).sort((a, b) => a.close - b.close),
      homework: (D.homework || []).filter(h => !h.done && !(h.deadline && /^\d{4}-\d\d-\d\d/.test(h.deadline) && h.deadline.slice(0, 10) < LP.today()))
    };
  }

  async function load(onChange) {
    let cached = null;
    try { cached = JSON.parse(localStorage.getItem(CACHE)); } catch (e) { }
    if (cached) { apply(cached, true); onChange(); }
    info.status = cached ? 'cache' : 'loading';
    for (const url of SOURCES) {
      try {
        const r = await fetch(url, { cache: 'no-cache' });
        if (!r.ok) throw new Error('HTTP ' + r.status);
        const D = extract(await r.text());
        const slim = { subjects: D.subjects, items: D.items, built: D.built, moodle: D.moodle, homework: D.homework,
          sources: (D.sources || []).map(x => ({ id: x.id, sub: x.sub, kind: x.kind, title: x.title, date: x.date, konspekt: x.konspekt || '' })) };
        try { localStorage.setItem(CACHE, JSON.stringify(slim)); } catch (e) { }
        info.error = null;
        apply(slim, false); onChange();
        return;
      } catch (e) { info.error = e.message; }
    }
    if (!cached) info.status = 'error';
    onChange();
  }

  return { load, get info() { return info; } };
})();
