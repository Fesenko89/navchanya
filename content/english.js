LP.module({
  id: 'en', name: 'English', icon: '🇬🇧', color: '#dc2626', group: 'Мови',
  about: 'Робоча англійська рівня B1–B2: часи, умовні речення, артиклі, фразові дієслова, мова для IT і листування.',
  topics: [
{ id: 'perfect', name: 'Present Perfect чи Past Simple',
  cheatsheet: `**Past Simple** — завершена дія в **конкретний** минулий момент: *yesterday, last week, in 2023, two days ago, when…*
> I **fixed** the bug yesterday.

**Present Perfect** (have/has + V3) — результат важливий **зараз**, час не названо або період ще триває: *already, yet, just, ever, never, so far, this week, since, for*
> I **have fixed** the bug — you can deploy.
> We **have worked** on this project **since** March / **for** two years.

**Present Perfect Continuous** — процес до цього моменту: *I’ve been debugging this for an hour.*

- since + точка (since Monday, since 2020); for + тривалість (for 3 days)
- yet — у запереченнях і питаннях в кінці; already — у ствердженнях
- ❌ *I have seen him yesterday* → ✅ *I saw him yesterday*`,
  items: [
    { key: 'c25u6d', kind: 'quiz', q: 'Обери правильне: "I ___ the report yesterday."', options: ['have sent', 'sent', 'have been sending', 'send'], answer: 1, explain: 'Є конкретний час (yesterday) → Past Simple.' },
    { key: '1hxc9xr', kind: 'quiz', q: '"___ you ___ the new API yet?"', options: ['Did … try', 'Have … tried', 'Do … try', 'Are … trying'], answer: 1 },
    { key: 'qp5csn', kind: 'cloze', text: 'We have used this framework ___ 2021.', answer: 'since' },
    { key: 'gjznd1', kind: 'cloze', text: 'She has worked here ___ five years.', answer: 'for' },
    { key: 'qjzymt', kind: 'truefalse', s: '"I have finished it last night" — граматично правильне речення.', answer: false, explain: 'last night → Past Simple: I finished it last night.' },
    { key: 's2rvkf', kind: 'quiz', q: 'Як сказати «Я дебажу це вже годину»?', options: ["I debug this for an hour.", "I’ve been debugging this for an hour.", 'I debugged this for an hour.', 'I am debugging this since an hour.'], answer: 1 },
    { key: '1vh51lt', kind: 'cards', front: 'Already vs yet', back: '**Already** — у ствердженнях, «вже» (I have already merged it). **Yet** — у запереченнях і питаннях, у кінці речення (Haven’t you merged it yet?).' }
  ] },
{ id: 'cond', name: 'Умовні речення (Conditionals)',
  cheatsheet: `| Тип | Форма | Значення |
|---|---|---|
| Zero | If + Present, Present | факт: If you heat ice, it melts. |
| First | If + Present, will + V | реальне майбутнє: If the tests pass, I’ll deploy. |
| Second | If + Past, would + V | уявне зараз: If I had more time, I would refactor it. |
| Third | If + Past Perfect, would have + V3 | уявне минуле: If we had tested it, we wouldn’t have broken prod. |

- Після **if** не ставимо will: ❌ *If it will rain* → ✅ *If it rains*
- У Second для всіх осіб можна **were**: *If I were you, I’d ask the team lead.*
- **Unless** = if not: *Unless you restart it, nothing changes.*
- Ввічливо: *I would appreciate it if you could…*`,
  items: [
    { key: '1vwm84', kind: 'quiz', q: '"If the build ___, I’ll let you know."', options: ['will fail', 'fails', 'failed', 'would fail'], answer: 1 },
    { key: '1v6pf8h', kind: 'quiz', q: '"If I ___ you, I would ask for a raise."', options: ['am', 'was being', 'were', 'will be'], answer: 2 },
    { key: '1oqi918', kind: 'quiz', q: 'Третій тип: "If we had backed up the database, we ___ the data."', options: ["wouldn’t lose", "won’t lose", "wouldn’t have lost", "didn’t lose"], answer: 2 },
    { key: '1qv28uj', kind: 'cloze', text: '___ you fix the config, the service won’t start. (= if you don’t)', answer: 'unless', alt: ['Unless'] },
    { key: '1ancqh8', kind: 'match', title: 'Зістав речення з типом', pairs: [['If you press this, it beeps.', 'Zero'], ["If it’s ready, we’ll ship it.", 'First'], ['If I knew Go, I would help.', 'Second'], ['If I had known, I would have called.', 'Third']] },
    { key: 'ane1fy', kind: 'open', q: 'Переклади: «Якби в мене був доступ до сервера, я б сам перевірив логи».', answer: 'If I had access to the server, I would check the logs myself. (Second conditional — уявна ситуація зараз.)' }
  ] },
{ id: 'articles', name: 'Артиклі a / an / the / —',
  cheatsheet: `- **a/an** — один із багатьох, вперше згадуємо, злічуване в однині: *I found **a** bug.*
- **an** перед голосним **звуком**: *an hour, an API, an SQL query* (es-kyu-el), але *a user, a URL* (yu-…)
- **the** — конкретне, відоме обом, єдине: *Fix **the** bug I mentioned. **The** server is down.*
- **Без артикля**: множина і незлічуване в загальному сенсі: *Bugs are inevitable. Information is power.*
- Назви: без артикля компанії, мови, більшість країн (*Ukraine, Python*), але *the USA, the UK, the Netherlands*
- Незлічувані в IT: *information, advice, feedback, software, hardware, equipment, research* — без *a*, без *-s*
  → *a piece of advice, some feedback*`,
  items: [
    { key: '16r4yp0', kind: 'quiz', q: '"It takes ___ hour to run the tests."', options: ['a', 'an', 'the', '—'], answer: 1, explain: 'h німе, починається з голосного звуку.' },
    { key: '1fepa6i', kind: 'quiz', q: '"Can you send me ___ URL of the staging server?"', options: ['a', 'an', 'the', '—'], answer: 2, explain: 'Конкретна, відома адреса. І «URL» вимовляється з «ю», тому якби треба було неозначений — «a URL».' },
    { key: 'oauhla', kind: 'truefalse', s: '"Thanks for the feedbacks" — правильно.', answer: false, explain: 'feedback незлічуване: thanks for the feedback.' },
    { key: '484rxk', kind: 'cloze', text: 'Could you give me ___ piece of advice?', answer: 'a' },
    { key: '1orb6y7', kind: 'quiz', q: 'Де артикль НЕ потрібен?', options: ['___ Python is easy to learn.', 'I live in ___ USA.', 'Close ___ door, please.', "It’s ___ best tool."], answer: 0 },
    { key: 'psbo02', kind: 'cards', front: 'a SQL query чи an SQL query?', back: 'Залежить від вимови: «es-kyu-el» → **an** SQL query, «sequel» → **a** SQL query. Артикль іде за звуком, а не за буквою.' }
  ] },
{ id: 'phrasal', name: 'Фразові дієслова для роботи',
  cheatsheet: `| Дієслово | Значення | Приклад |
|---|---|---|
| set up | налаштувати | set up a server |
| roll out / roll back | випустити / відкотити | roll back the release |
| figure out | розібратися | I can’t figure out why it fails |
| look into | дослідити | I’ll look into it |
| come up with | вигадати | come up with a solution |
| run into | натрапити | we ran into an issue |
| carry out | виконати | carry out tests |
| put off | відкласти | put off the meeting |
| follow up | повернутися до теми | I’m following up on my email |
| sort out | залагодити | sort out the access |
| shut down / boot up | вимкнути / завантажити | shut down the VM |
| get back to | відповісти пізніше | I’ll get back to you |`,
  items: [
    { key: '8zios1', kind: 'quiz', q: '"I don’t know yet, but I’ll ___ it and get back to you."', options: ['look into', 'look after', 'look up to', 'look forward'], answer: 0 },
    { key: '172gwa6', kind: 'quiz', q: '"The release broke checkout, so we had to ___ it ___."', options: ['roll … back', 'set … up', 'put … off', 'come … up'], answer: 0 },
    { key: 'vpkw1m', kind: 'cloze', text: "We ran ___ a problem with the database migration.", answer: 'into' },
    { key: 'wznn9j', kind: 'cloze', text: "I’m following ___ on the invoice I sent last week.", answer: 'up' },
    { key: '1xpeqjw', kind: 'match', title: 'Зістав дієслово й значення', pairs: [['figure out', 'зрозуміти, розібратись'], ['put off', 'відкласти'], ['come up with', 'вигадати'], ['sort out', 'залагодити']] },
    { key: '1jt40md', kind: 'cards', front: 'Як ввічливо написати «я відповім пізніше»?', back: "I’ll get back to you (by Friday / as soon as I know more)." }
  ] },
{ id: 'it', name: 'IT-лексика й робоче листування',
  cheatsheet: `**Стендап / статус**
- *Yesterday I worked on…, today I’m going to…, I’m blocked by…*
- *It’s on track / behind schedule. The ETA is Friday.*
- *I’ve opened a PR, could you review it when you have a moment?*

**Баги**
- *steps to reproduce, expected vs actual behaviour, it’s intermittent / it’s reproducible*
- *root cause, workaround, hotfix, regression, edge case*

**Лист**
- Початок: *Hi Anna, / Hope you’re doing well.* (не завжди потрібно)
- Прохання: *Could you please…? Would it be possible to…?*
- Додаток: *Please find attached…* / *I’ve attached…*
- Кінець: *Let me know if you have any questions. / Best regards,*

**False friends**: *actual* = фактичний (не «актуальний» → *relevant, up-to-date*), *eventually* = зрештою, *magazine* = журнал, *accurate* = точний`,
  items: [
    { key: '3fgpx', kind: 'quiz', q: 'Як англійською «актуальна версія»?', options: ['the actual version', 'the current / latest version', 'the eventual version', 'the accurate version'], answer: 1, explain: '"actual" — фактичний, справжній.' },
    { key: 'z6i7x6', kind: 'quiz', q: 'Тимчасове обхідне рішення — це…', options: ['workaround', 'root cause', 'regression', 'edge case'], answer: 0 },
    { key: '1bgfx4e', kind: 'quiz', q: 'Баг, який з’явився в тому, що раніше працювало, — це…', options: ['regression', 'feature', 'hotfix', 'backlog'], answer: 0 },
    { key: '1o7nf4g', kind: 'cloze', text: 'Please find ___ the updated contract.', answer: 'attached' },
    { key: 'jxtn8l', kind: 'truefalse', s: '"Eventually" означає «можливо».', answer: false, explain: '«Зрештою, врешті-решт». «Можливо» — possibly, perhaps.' },
    { key: '1859oxv', kind: 'open', q: 'Напиши 2–3 речення для стендапу: учора налаштував Docker, сьогодні тести, заблокований доступом до БД.', answer: "Yesterday I set up Docker for the project. Today I’m going to write tests for the import. I’m blocked by database access — could someone grant me read access to staging?" },
    { key: 'c8q3se', kind: 'cards', front: 'Як ввічливо нагадати, що чекаєш відповідь?', back: "Just following up on my previous email — is there any update on …? / Could you let me know when you have a chance?" }
  ] },
{ id: 'reported', name: 'Пасив і непряма мова',
  cheatsheet: `**Пасив** = be + V3. Коли важлива дія, а не виконавець.
- *The server **is restarted** every night.* (Present)
- *The bug **was fixed** in v2.3.* (Past)
- *The data **has been migrated**.* (Present Perfect)
- *It **will be released** next week.*
- *by* + виконавець, якщо він важливий: *was reviewed by Anna*

**Непряма мова**: час зсувається на крок назад, якщо дієслово say/tell у минулому.
- "I **am** busy" → She said (that) she **was** busy
- "We **will** ship it" → He said they **would** ship it
- "I **fixed** it" → He said he **had fixed** it
- **say** something, **tell** somebody something: *He told me that…* (❌ said me)
- Питання: *She asked **if/whether** I had finished.* — прямий порядок слів`,
  items: [
    { key: 'fxm1k3', kind: 'quiz', q: '"The new version ___ last Friday."', options: ['released', 'was released', 'has released', 'is releasing'], answer: 1 },
    { key: '193sxqf', kind: 'quiz', q: '"I will check it," he said. → He said he ___ check it.', options: ['will', 'would', 'is going', 'has'], answer: 1 },
    { key: '46qiws', kind: 'quiz', q: 'Обери правильне:', options: ['He said me that it was ready.', 'He told me that it was ready.', 'He told that it was ready.', 'He said to me it is ready yesterday.'], answer: 1 },
    { key: 'fqrmy1', kind: 'cloze', text: 'The database has ___ backed up. (пасив, Present Perfect)', answer: 'been' },
    { key: 'ojzbtv', kind: 'quiz', q: '"Are you done?" → She asked ___.', options: ['if I was done', 'was I done', 'if was I done', 'are you done'], answer: 0 }
  ] }
  ]
});
