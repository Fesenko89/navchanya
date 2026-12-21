/* Поглиблення модуля English */
(() => {
const D = s => s.replace(/~~~/g, '```').replace(/¦/g, '`');
const q = (q, right, wrong, explain) => Object.assign({ kind: 'quiz', q, options: [right, ...wrong], answer: 0, level: 2 }, explain ? { explain } : {});
const tf = (s, answer, explain) => Object.assign({ kind: 'truefalse', s, answer }, explain ? { explain } : {});
const cz = (text, answer, alt) => Object.assign({ kind: 'cloze', text, answer }, alt ? { alt } : {});
const mt = (title, pairs) => ({ kind: 'match', title, pairs });
const cd = (front, back, hint) => Object.assign({ kind: 'cards', front, back }, hint ? { hint } : {});
const K = (key, it) => Object.assign(it, { key });
const op = (q, answer) => ({ kind: 'open', q, answer });

LP.extend('en', {
perfect: { full: D(`### Головне питання: чи є «зв’язок із теперішнім»?
- **Past Simple** — завершена подія в завершеному часі, час відомий або мається на увазі: *I deployed it **yesterday**.* Маркери: yesterday, last week, in 2023, ago, when…
- **Present Perfect** — результат або досвід важливий **зараз**, час не названий або період ще триває: *I’ve deployed it* (вже на проді). Маркери: already, yet, just, ever, never, so far, this week, since, for.

### Три значення Present Perfect
1. **Результат**: *I’ve lost my keys* (досі не знайшов).
2. **Досвід**: *Have you ever worked with Kubernetes?*
3. **Триває досі** з for / since: *I’ve worked here **for** three years / **since** 2022.*

### Present Perfect Continuous
Підкреслює процес і тривалість: *I’ve been debugging this for two hours* (і досі, або щойно закінчив — видно наслідки). Дієслова стану (know, like, own, believe) у Continuous не вживають: *I’ve known him for years.*

### Пастки українськомовних
- «Я тут працюю 3 роки» = *I’ve **been working** / I’ve worked here for 3 years* — не *I work here for 3 years*.
- *When have you finished?* ✗ → *When **did** you finish?* — питання **when** вимагає Past Simple.
- *I’ve seen him yesterday* ✗ → *I saw him yesterday.*
- *gone* vs *been*: *He’s gone to Kyiv* (він там), *He’s been to Kyiv* (був і повернувся).

### Робоче листування
- *We’ve fixed the bug — please check.* (результат зараз)
- *The release **was** delayed last Friday because…* (історія)
- *Have you had a chance to review the PR yet?* — ввічливе нагадування.`),
  items: [
    K('v9pbt8', q("Обери правильне: «Коли ти закінчив звіт?»", "When did you finish the report?", ["When have you finished the report?", "When you finished the report?", "When have you been finishing the report?"])),
    K('1l73q8b', q("«Я працюю тут з 2022 року»:", "I’ve worked here since 2022.", ["I work here since 2022.", "I worked here since 2022.", "I’m working here from 2022."])),
    K('9ilrx3', q("He’s **gone** to Lviv означає…", "він зараз у Львові (поїхав і ще не повернувся)", ["він був у Львові й повернувся", "він ніколи не був у Львові", "він поїде завтра"])),
    K('cjzny7', tf("*I’ve been knowing him for years* — правильне речення.", false, "know — дієслово стану: I’ve known him for years.")),
    K('nmhp4h', cz("I’ve been debugging this ___ two hours.", "for")),
    K('hdcrh9', mt("Речення → правильна форма", [["… yesterday", "I saw him"], ["… so far", "I’ve seen him twice"], ["… for two hours", "I’ve been waiting"], ["When … ?", "did you see him"]])),
    K('1l10h02', cd("Я вже двічі був у Варшаві цього року.", "I’ve already been to Warsaw twice this year.", "Переклади англійською")),
    K('1nwfovz', cd("Ти вже встиг переглянути мій PR?", "Have you had a chance to review my PR yet?", "Переклади англійською")),
    K('1nwlqjz', op("Напиши 3 речення про свою роботу: результат (PP), досвід (PP) і подію з минулого тижня (PS).", "Приклад:\n- I’ve finished the court module, so you can test it now.\n- I’ve never worked with Kafka, but I’ve used RabbitMQ.\n- Last week we migrated the database to PostgreSQL 16."))
  ] },
cond: { full: D(`### Чотири основні типи
| Тип | Умова | Результат | Зміст |
|---|---|---|---|
| Zero | if + Present | Present | загальна істина, правило системи |
| First | if + Present | will + V | реальна ймовірна ситуація в майбутньому |
| Second | if + Past | would + V | уявна / малоймовірна зараз |
| Third | if + Past Perfect | would have + V3 | уявне минуле (жаль, критика) |

- Zero: *If the cache **is** empty, the service **calls** the API.*
- First: *If the tests **pass**, I**’ll merge** it.* — після if **не** ставимо will.
- Second: *If I **had** more time, I**’d refactor** this.* Для be — *If I **were** you* (у будь-якій особі).
- Third: *If we **had tested** it, we **wouldn’t have broken** prod.*

### Змішані
- Минуле → тепер: *If I **had taken** that job, I**’d be** in Berlin now.*
- Тепер → минуле: *If I **were** more careful, I **wouldn’t have deleted** the table.*

### Інші сполучники
- **unless** = if not: *We won’t ship **unless** QA approves.*
- **as long as / provided that** — «за умови що».
- **in case** — «на випадок якщо» (запобіжний захід, не умова): *Take a backup **in case** the migration fails.*
- **otherwise** — «інакше».

### Ввічливі прохання й поради
- *I’d appreciate it if you **could** send it by Friday.*
- *If I **were** you, I’d ask the team lead.*
- *Should you have any questions, let me know* (інверсія = If you should have…) — формально.

### I wish
*I wish I **knew*** (зараз шкодую, що не знаю), *I wish I **had known*** (тоді), *I wish you **would** stop…* (роздратування).`),
  items: [
    K('19if3xp', q("«Якщо тести пройдуть, я злию гілку»:", "If the tests pass, I’ll merge the branch.", ["If the tests will pass, I’ll merge the branch.", "If the tests passed, I’ll merge the branch.", "If the tests pass, I merged the branch."])),
    K('1c6mph8', q("«Якби ми протестували, ми б не зламали прод»:", "If we had tested it, we wouldn’t have broken prod.", ["If we tested it, we wouldn’t break prod.", "If we would test it, we wouldn’t have broken prod.", "If we had tested it, we won’t break prod."])),
    K('e9ztqs', q("**in case** означає…", "на випадок якщо (запобіжний захід)", ["якщо (умова)", "якщо не", "хоча"])),
    K('12g37z4', tf("*Unless you hurry, you’ll be late* = *If you don’t hurry, you’ll be late.*", true)),
    K('1orqwvv', cz("If I ___ you, I’d ask the team lead.", "were", ["was"])),
    K('5qgpn5', mt("Речення → тип", [["If water reaches 100°C, it boils.", "Zero"], ["If it rains, we’ll stay in.", "First"], ["If I had a car, I’d drive.", "Second"], ["If I had known, I’d have come.", "Third"]])),
    K('r9d6fk', cd("Шкода, що я не знав про це раніше.", "I wish I had known about it earlier.", "Переклади англійською")),
    K('13hrtmf', cd("Я був би вдячний, якби ви надіслали це до п’ятниці.", "I’d appreciate it if you could send it by Friday.", "Переклади англійською")),
    K('dtuclq', op("Склади по одному реченню кожного типу умовних про свою роботу.", "- Zero: If a request fails, the bot retries it three times.\n- First: If the client approves the design, we’ll start on Monday.\n- Second: If I had a free week, I’d rewrite the CRM reports.\n- Third: If I had checked the logs, I would have found the bug faster."))
  ] },
articles: { full: D(`### Логіка: «який саме?»
- **a / an** — один із багатьох, вперше згадуємо, неважливо який: *I found **a** bug.*
- **the** — зрозуміло, який саме: вже згадували, єдиний, уточнений: ***The** bug is in **the** login form.*
- **без артикля** — загалом про незлічуване або множину: *Data is important. Bugs happen.*

### a чи an — за звуком
*an hour, an MVP (/em/), an SQL query* (es-kju-el), але *a user* (/juː/), *a university*, *a European*.

### Коли the обов’язковий
- Єдине у своєму роді / в контексті: *the internet, the CEO, the server* (наш єдиний).
- Найвищий ступінь і порядкові: *the best, the first, the last, the same, the only*.
- Уточнення з of / підрядним: *the price **of** the plan, the file **that** you sent*.
- Річки, моря, групи островів, країни-об’єднання: *the Dnipro, the USA, the UK, the Netherlands*.
- Музичні інструменти, «весь клас»: *play the guitar*.

### Коли артикля немає
- Імена, міста, більшість країн, компанії, мови: *Kyiv, Ukraine, Google, Python, English*.
- Загальні ідеї: *I like music. Security matters.*
- Прийом їжі, транспорт із by, заклади за призначенням: *have lunch, by car, at work, go to bed, at school* (як учень).
- Перед ¦my/your/this¦ та присвійними.

### Незлічувані іменники (в IT багато!)
*information, advice, feedback, software, hardware, equipment, research, data* (у розмовному — однина), *progress, knowledge, news*. Без **a** і без множини: *a piece of advice*, *some feedback*, *a lot of information*.`),
  items: [
    K('46qiws', q("Обери правильне:", "Can you give me some feedback?", ["Can you give me a feedback?", "Can you give me feedbacks?", "Can you give me the feedbacks?"])),
    K('1g79ti0', q("Артикль перед «MVP» (/em-viː-piː/):", "an MVP", ["a MVP", "the MVP завжди", "без артикля"])),
    K('1g0nixy', q("«Найкраще рішення — використати кеш»:", "The best solution is to use a cache.", ["Best solution is to use cache.", "A best solution is to use the cache.", "The best solution is to use the caches."])),
    K('meaomv', tf("*He works at the Google* — правильно.", false, "Назви компаній без артикля: He works at Google.")),
    K('11a8tnx', cz("I need ___ piece of advice.", "a")),
    K('38nrp1', mt("Слово → як вжити", [["information", "some information"], ["software", "a piece of software"], ["user", "a user"], ["hour", "an hour"]])),
    K('1fzqdex', cd("Сервер знову впав. Ти перевірив логи?", "The server is down again. Did you check the logs?", "Переклади англійською")),
    K('abisj1', cd("Мені потрібна інформація про ціни.", "I need some information about the prices (pricing).", "Переклади англійською")),
    K('wzzahs', op("Розстав артиклі: «___ client sent ___ email. ___ email had ___ attachment, but ___ attachment was empty.»", "A client sent an email. The email had an attachment, but the attachment was empty. Вперше — a/an, повторно той самий — the."))
  ] },
phrasal: { full: D(`### Чому вони важливі
У живій робочій мові фразові дієслова звучать природніше за латинські відповідники: *find out* замість *discover*, *put off* замість *postpone*, *look into* замість *investigate*.

### Розділювані й нерозділювані
- **Розділювані**: займенник — **лише посередині**: *set **it** up*, *turn **it** off*, *roll **it** back*. Іменник — будь-де: *set up the server / set the server up*.
- **Нерозділювані**: *look into **it***, *deal with **it***, *run into problems*, *come up with **an idea***.

### Робочий набір
| Дієслово | Значення | Приклад |
|---|---|---|
| set up | налаштувати | *Can you set up the staging env?* |
| roll out / roll back | випустити / відкотити | *We’ll roll it out gradually.* |
| look into | розібратися | *I’ll look into the issue.* |
| figure out | зрозуміти, знайти рішення | *I can’t figure out why it fails.* |
| run into | наткнутися на (проблему) | *We ran into a memory leak.* |
| come up with | вигадати | *She came up with a workaround.* |
| follow up (on) | повернутися до питання | *Just following up on my last email.* |
| reach out (to) | зв’язатися | *Feel free to reach out.* |
| put off | відкласти | *Let’s put off the release.* |
| carry out | виконати | *We carried out a security audit.* |
| break down | зламатися / розкласти на частини | *Break the task down into steps.* |
| sign off (on) | затвердити | *The PM signed off on the design.* |
| catch up (on) | надолужити | *Let’s catch up tomorrow.* |
| hand over | передати | *I’ll hand over the project to Anna.* |

### Частка змінює зміст
*turn **on/off/up/down***, *log **in/out***, *back up* (зробити бекап) vs *back off* (відступити). Іменники пишуться разом: *a backup, a setup, a rollout, a breakdown, a follow-up, a workaround*.`),
  items: [
    K('3iz63k', q("«Я розберуся з цією проблемою»:", "I’ll look into this issue.", ["I’ll look after this issue.", "I’ll look up this issue.", "I’ll look for this issue."])),
    K('mlmhby', q("Правильний порядок із займенником:", "Can you set it up?", ["Can you set up it?", "Can you it set up?", "Can you set upping it?"])),
    K('1bzyvq', q("*We ran into a problem* означає…", "ми наткнулися на проблему", ["ми втекли від проблеми", "ми вирішили проблему", "ми створили проблему"])),
    K('fmcz5e', tf("*backup* (іменник) і *back up* (дієслово) пишуться однаково.", false, "Іменник разом — a backup, дієслово окремо — to back up the database.")),
    K('cikswc', cz("Just following ___ on my previous email.", "up")),
    K('2soio3', mt("Фразове → значення", [["put off", "відкласти"], ["come up with", "вигадати"], ["hand over", "передати"], ["roll back", "відкотити"], ["reach out", "зв’язатися"]])),
    K('3tnmh6', cd("Давай розіб’ємо задачу на менші кроки.", "Let’s break the task down into smaller steps.", "Переклади англійською")),
    K('1ymseoz', cd("Ми відкотили реліз через баг в оплатах.", "We rolled back the release because of a payment bug.", "Переклади англійською")),
    K('k3ekew', op("Напиши короткий апдейт для команди (3–4 речення), вживши мінімум 4 фразові дієслова.", "Приклад: Yesterday we ran into a timeout issue on the court API. I looked into it and figured out that the retries were misconfigured. I’ve set up a fix on staging — can someone sign off on it? If anything breaks, we’ll roll it back."))
  ] },
it: { full: D(`### Структура робочого листа
1. **Тема** — конкретна: *[Action needed] Review of payment flow by Thu*.
2. **Привітання**: *Hi Anna,* / *Hi team,* (в IT рідко *Dear*).
3. **Мета в першому реченні**: *I’m writing to ask about…* / *Quick question about…*
4. **Деталі** — коротко, списком.
5. **Чіткий наступний крок**: хто, що, до коли.
6. **Завершення**: *Thanks, / Best, / Cheers,*

### Корисні фрази
| Ситуація | Фраза |
|---|---|
| Нагадати | *Just a gentle reminder about…* / *Any update on…?* |
| Попросити | *Could you please…?* / *Would you mind…-ing?* |
| Пояснити затримку | *Sorry for the delay — I was tied up with…* |
| Не згоден | *I see your point, but I’m not sure that…* / *Have we considered…?* |
| Уточнити | *Just to clarify, do you mean…?* / *Correct me if I’m wrong…* |
| Пообіцяти | *I’ll get back to you by EOD.* |
| Вкладення | *Please find attached…* / *I’ve attached…* |

### Скорочення
ASAP, EOD (end of day), ETA (очікуваний час), FYI, TBD, WIP, LGTM (looks good to me), PTAL (please take a look), OOO (out of office), PR, MR, CI/CD, QA, UAT.

### Стендап і статус
*Yesterday I worked on… Today I’m going to… I’m blocked by…* Для статусу: **done / in progress / blocked / at risk**.

### Код-рев’ю ввічливо
*nit:* (дрібниця), *Could we extract this into a function?*, *What do you think about…?*, *Non-blocking, but…* Замість *This is wrong* — *I think this might fail when the list is empty.*

### Часті помилки
*I am agree* ✗ → *I agree*; *discuss about* ✗ → *discuss sth*; *explain me* ✗ → *explain to me*; *informations* ✗; *Waiting for your answer* звучить різко → *Looking forward to hearing from you.*`),
  items: [
    K('19s2jyo', q("Ввічливо нагадати про відповідь:", "Just a gentle reminder about my question below.", ["Why don’t you answer?", "Waiting for your answer!", "Answer me please ASAP."])),
    K('1d20icv', q("Що означає LGTM у код-рев’ю?", "Looks good to me", ["Let’s get the meeting", "Large global test matrix", "Log, test, merge"])),
    K('19ov10f', q("Правильно:", "Could you explain to me how it works?", ["Could you explain me how it works?", "Could you explain how does it work to me?", "Could you to explain me?"])),
    K('18iohps', tf("*I am agree with you* — правильне речення.", false, "agree — дієслово: I agree with you.")),
    K('lxpu93', cz("I’ll get back to you by ___ (кінець робочого дня).", "EOD", ["eod", "end of day"])),
    K('1amx0o7', mt("Скорочення → значення", [["ETA", "очікуваний час"], ["OOO", "не на роботі"], ["TBD", "буде визначено"], ["PTAL", "подивись, будь ласка"]])),
    K('1cuxbfg', cd("Вибач за затримку — я був зайнятий релізом.", "Sorry for the delay — I was tied up with the release.", "Переклади англійською")),
    K('b9tog0', cd("Просто уточню: ви маєте на увазі тестове середовище?", "Just to clarify, do you mean the staging (test) environment?", "Переклади англійською")),
    K('eib5ph', op("Напиши лист клієнту: реліз переноситься з понеділка на середу через знайдений баг в оплатах.", "Subject: Release moved to Wednesday\n\nHi Mark,\n\nDuring final testing we found a bug in the payment flow, so we’ve decided to move the release from Monday to Wednesday.\nThe fix is already in progress, and we’ll run a full regression on Tuesday.\nI’ll send you a short update on Tuesday evening.\n\nSorry for the inconvenience.\nBest,\nO."))
  ] },
reported: { full: D(`### Пасив: коли важливо «що», а не «хто»
**be + V3**: *The bug **was fixed** yesterday. The data **is stored** in S3. The report **will be sent** on Monday. The server **is being restarted** right now. All tickets **have been closed**.*
- Виконавця додають через **by**, лише якщо він важливий: *The feature was designed **by** our UX team.*
- Модальні: *It **can be done** today. It **should have been tested**.*
- Технічна документація й звіти часто в пасиві: *Requests are retried three times.*
- «Мені сказали» = ***I was told***, «Від нас очікують» = ***We are expected to…***

### Непряма мова: зсув часів
Якщо дієслово-«сказав» у минулому, час відступає на крок назад:
| Пряма | Непряма |
|---|---|
| *“I **am** busy.”* | *He said (that) he **was** busy.* |
| *“We **will** deploy.”* | *She said they **would** deploy.* |
| *“I **fixed** it.”* | *He said he **had fixed** it.* |
| *“I **can** help.”* | *She said she **could** help.* |
Якщо факт досі правдивий або дієслово в теперішньому (*He **says** he is busy*) — зсув не обов’язковий.

### say чи tell
*say (to sb) sth* — *He said that…*; *tell **sb** sth* — *He told **me** that…* (*said me* ✗).

### Питання й прохання
- Питання: *“Where is the log?”* → *She asked **where the log was*** (прямий порядок слів!). Так/ні: *He asked **if/whether** I had finished.*
- Прохання / накази: *“Please check it.”* → *She asked me **to check** it.* *“Don’t push to main.”* → *He told us **not to push** to main.*

### Маркери часу
*today → that day, tomorrow → the next day, yesterday → the day before, here → there, now → then* — коли контекст змінився.`),
  items: [
    K('1jyuho8', q("«Сервер зараз перезапускають»:", "The server is being restarted now.", ["The server is restarting by someone now.", "The server restarted now.", "The server has being restarted now."])),
    K('1m2uhvm', q("“Where is the config?” → She asked…", "where the config was.", ["where was the config.", "where is the config?", "that where the config was."])),
    K('19ov10f', q("Правильно:", "He told me that the build had failed.", ["He said me that the build had failed.", "He told that the build failed to me.", "He said to me the build has fail."])),
    K('124lfq1', tf("“Don’t push to main” → *He told us not to push to main.*", true)),
    K('1n9pm0r', cz("All tickets have ___ closed.", "been")),
    K('18bfmhy', mt("Пряма → непряма", [["“I am busy.”", "he was busy"], ["“I will help.”", "she would help"], ["“I fixed it.”", "he had fixed it"], ["“I can come.”", "she could come"]])),
    K('1dho7jr', cd("Мені сказали, що звіт буде готовий завтра.", "I was told (that) the report would be ready the next day / tomorrow.", "Переклади англійською")),
    K('1rcllej', cd("Ця функція мала бути протестована.", "This feature should have been tested.", "Переклади англійською")),
    K('1u4i7c2', op("Перекажи непрямою мовою діалог: PM: “Can you finish the API by Friday?” Dev: “I’ll try, but I need the specs first.”", "The PM asked if I could finish the API by Friday. I said I would try, but that I needed the specs first."))
  ] }
});
})();
