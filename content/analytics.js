LP.module({
  id: 'analytics', name: 'Аналітика даних', icon: '📊', color: '#db2777', group: 'Аналітика',
  about: 'SQL, pandas, описова статистика, метрики продукту, A/B-тести, візуалізація. Те, що потрібно для звітів по CRM і аналітики каналу.',
  topics: [
{ id: 'sql', name: 'SQL: вибірка, фільтри, групування',
  cheatsheet: `Порядок **виконання** запиту (не написання):
1. \`FROM\` / \`JOIN\` → 2. \`WHERE\` → 3. \`GROUP BY\` → 4. \`HAVING\` → 5. \`SELECT\` → 6. \`DISTINCT\` → 7. \`ORDER BY\` → 8. \`LIMIT\`

\`\`\`sql
SELECT court_id, COUNT(*) AS claims, AVG(amount) AS avg_amount
FROM claims
WHERE created_at >= '2026-01-01'
GROUP BY court_id
HAVING COUNT(*) > 10
ORDER BY claims DESC
LIMIT 5;
\`\`\`
- \`WHERE\` фільтрує рядки **до** групування, \`HAVING\` — групи **після**
- \`COUNT(*)\` рахує рядки, \`COUNT(col)\` — лише не-NULL, \`COUNT(DISTINCT col)\` — унікальні
- \`NULL\`: порівняння через \`IS NULL\`; \`= NULL\` завжди «невідомо»; \`COALESCE(x, 0)\` — заміна
- \`CASE WHEN … THEN … ELSE … END\` — умовні колонки й умовні суми: \`SUM(CASE WHEN status='sent' THEN 1 ELSE 0 END)\`
- Псевдонім із SELECT не можна використати в WHERE (він ще не обчислений)`,
  items: [
    { kind: 'quiz', q: 'Що виконується раніше: WHERE чи GROUP BY?', options: ['WHERE', 'GROUP BY', 'Одночасно', 'Залежить від СУБД'], answer: 0 },
    { kind: 'quiz', q: 'Треба лишити лише суди, де понад 10 справ. Куди писати умову `COUNT(*) > 10`?', options: ['HAVING', 'WHERE', 'ORDER BY', 'SELECT'], answer: 0, explain: 'Агрегат обчислюється після групування, тому фільтр — у HAVING.' },
    { kind: 'quiz', q: 'Що поверне `SELECT COUNT(email) FROM users`, якщо в 3 з 10 рядків email = NULL?', options: ['10', '7', '3', 'NULL'], answer: 1 },
    { kind: 'truefalse', s: '`WHERE deleted_at = NULL` знайде видалені записи.', answer: false, explain: 'Порівняння з NULL дає «невідомо». Треба `IS NULL` / `IS NOT NULL`.' },
    { kind: 'cloze', text: 'Замінити NULL на 0: `___(amount, 0)`.', answer: 'COALESCE', alt: ['coalesce', 'IFNULL', 'ifnull'] },
    { kind: 'open', q: 'Напиши запит: кількість справ за статусом (`court_send_status`) за останні 30 днів, від більшої до меншої.', answer: '```sql\nSELECT court_send_status, COUNT(*) AS n\nFROM claims\nWHERE created_at >= NOW() - INTERVAL 30 DAY\nGROUP BY court_send_status\nORDER BY n DESC;\n```' },
    { kind: 'match', title: 'Зістав частину запиту з тим, що вона робить', pairs: [['WHERE', 'фільтр рядків'], ['GROUP BY', 'групи для агрегатів'], ['HAVING', 'фільтр груп'], ['ORDER BY', 'сортування результату']] }
  ] },
{ id: 'joins', name: 'SQL: JOIN і підзапити',
  cheatsheet: `| JOIN | Що лишається |
|---|---|
| \`INNER JOIN\` | лише пари, що знайшлись в обох таблицях |
| \`LEFT JOIN\` | усі рядки лівої + збіги справа (інакше NULL) |
| \`RIGHT JOIN\` | дзеркально LEFT |
| \`FULL OUTER JOIN\` | усе з обох (у MySQL немає — через UNION) |
| \`CROSS JOIN\` | кожен з кожним |

- **Анти-join** — «є в A, немає в B»: \`LEFT JOIN b ON … WHERE b.id IS NULL\` або \`NOT EXISTS\`
- Умова на праву таблицю у \`WHERE\` перетворює LEFT JOIN на INNER — став її в \`ON\`
- **Розмноження рядків**: JOIN «один до багатьох» дублює ліві рядки, і \`SUM\` по них завищується
- Підзапит: \`WHERE id IN (SELECT …)\`; CTE: \`WITH recent AS (SELECT …) SELECT … FROM recent\` — читається краще
- \`NOT IN\` з підзапитом, де є NULL, повертає порожньо — безпечніше \`NOT EXISTS\``,
  items: [
    { kind: 'quiz', q: 'Як знайти клієнтів без жодної справи?', options: ['clients LEFT JOIN claims … WHERE claims.id IS NULL', 'clients INNER JOIN claims', 'clients CROSS JOIN claims', 'clients RIGHT JOIN claims … WHERE clients.id IS NULL'], answer: 0 },
    { kind: 'quiz', q: 'Після `JOIN payments` сума `SUM(claims.amount)` стала більшою за реальну. Чому?', options: ['У справи кілька платежів, і рядок справи повторився кілька разів', 'Через NULL', 'Через ORDER BY', 'Помилка СУБД'], answer: 0, explain: 'Агрегуй платежі в підзапиті/CTE до JOIN або рахуй суму по таблиці справ окремо.' },
    { kind: 'truefalse', s: 'Умова `WHERE right_table.col = 5` після LEFT JOIN зберігає рядки без збігу.', answer: false, explain: 'Для них col = NULL, умова відкидає їх, і LEFT стає INNER. Перенеси умову в ON.' },
    { kind: 'cloze', text: 'Іменований підзапит на початку запиту: `___ recent AS (SELECT …)`.', answer: 'WITH', alt: ['with'] },
    { kind: 'cards', front: 'Чому `NOT IN (SELECT court_id FROM …)` може повернути 0 рядків?', back: 'Якщо підзапит містить хоч один NULL, `x NOT IN (…, NULL)` ніколи не стає true. Використовуй `NOT EXISTS`.' },
    { kind: 'quiz', q: 'Який JOIN залишить усі справи, навіть без судді в довіднику?', options: ['claims LEFT JOIN judges', 'claims INNER JOIN judges', 'judges LEFT JOIN claims', 'CROSS JOIN'], answer: 0 }
  ] },
{ id: 'window', name: 'SQL: віконні функції',
  cheatsheet: `Віконна функція рахує по групі рядків, **не схлопуючи** їх (на відміну від GROUP BY).

\`\`\`sql
SELECT id, court_id, created_at,
  ROW_NUMBER() OVER (PARTITION BY court_id ORDER BY created_at DESC) AS rn,
  COUNT(*)     OVER (PARTITION BY court_id)                          AS per_court,
  SUM(amount)  OVER (ORDER BY created_at)                            AS running_total,
  LAG(amount)  OVER (ORDER BY created_at)                            AS prev_amount
FROM claims;
\`\`\`
- \`ROW_NUMBER\` — 1, 2, 3…; \`RANK\` — однакові отримують однаковий номер з пропуском (1, 1, 3); \`DENSE_RANK\` — без пропуску (1, 1, 2)
- **Остання подія на кожну справу**: \`ROW_NUMBER() … = 1\` у підзапиті/CTE (у WHERE віконні функції не можна)
- \`LAG\` / \`LEAD\` — попереднє / наступне значення: різниця день до дня
- Ковзне середнє: \`AVG(x) OVER (ORDER BY d ROWS BETWEEN 6 PRECEDING AND CURRENT ROW)\`
- MySQL 8+, PostgreSQL, SQLite 3.25+ — підтримують`,
  items: [
    { kind: 'quiz', q: 'Значення 100, 100, 90. Що дасть `RANK()` за спаданням?', options: ['1, 1, 3', '1, 1, 2', '1, 2, 3', '1, 2, 2'], answer: 0 },
    { kind: 'quiz', q: 'Як узяти останній статус кожної квитанції?', options: ['ROW_NUMBER() OVER (PARTITION BY receipt_id ORDER BY created_at DESC) = 1 у підзапиті', 'GROUP BY receipt_id з SELECT *', 'MAX(status)', 'DISTINCT receipt_id'], answer: 0 },
    { kind: 'cloze', text: 'Значення з попереднього рядка: `___(amount) OVER (ORDER BY day)`.', answer: 'LAG', alt: ['lag'] },
    { kind: 'truefalse', s: 'Віконну функцію можна писати прямо в WHERE.', answer: false, explain: 'Вікна обчислюються на етапі SELECT. Обгорни в CTE/підзапит і фільтруй ззовні.' },
    { kind: 'open', q: 'Як порахувати накопичену кількість відправлених у суд справ по днях?', answer: '```sql\nWITH d AS (\n  SELECT DATE(sent_at) AS day, COUNT(*) AS n\n  FROM claims WHERE sent_at IS NOT NULL GROUP BY DATE(sent_at)\n)\nSELECT day, n, SUM(n) OVER (ORDER BY day) AS total\nFROM d ORDER BY day;\n```' }
  ] },
{ id: 'pandas', name: 'pandas: таблиці в Python',
  cheatsheet: `\`\`\`python
import pandas as pd
df = pd.read_csv("claims.csv", parse_dates=["created_at"])
df.info(); df.describe(); df.head()
df[df.status == "sent"]                      # фільтр
df.loc[df.amount > 1000, ["id", "amount"]]   # рядки + колонки
df.groupby("court")["amount"].agg(["count", "mean", "sum"])
df.merge(courts, on="court_id", how="left")  # JOIN
df.pivot_table(index="month", columns="status", values="id", aggfunc="count", fill_value=0)
df["month"] = df.created_at.dt.to_period("M")
df.sort_values("amount", ascending=False).head(10)
df.isna().sum(); df.dropna(subset=["email"]); df.fillna({"amount": 0})
df.value_counts("status", normalize=True)     # частки
\`\`\`
- Кілька умов: \`(a > 1) & (b == 2)\` — дужки обов’язкові, \`and\` не працює
- \`SettingWithCopyWarning\`: присвоюй через \`df.loc[mask, "col"] = …\`
- Векторні операції замість циклу \`for\` по рядках — у сотні разів швидше`,
  items: [
    { kind: 'quiz', q: 'Як правильно записати фільтр з двома умовами в pandas?', options: ['df[(df.a > 1) & (df.b == 2)]', 'df[df.a > 1 and df.b == 2]', 'df[df.a > 1 & df.b == 2]', 'df.filter(a > 1, b == 2)'], answer: 0 },
    { kind: 'quiz', q: 'Аналог SQL `LEFT JOIN` у pandas:', options: ['df.merge(other, on="id", how="left")', 'df.join(other, how="inner")', 'pd.concat([df, other])', 'df.append(other)'], answer: 0 },
    { kind: 'cloze', text: 'Частки кожного статусу: `df.value_counts("status", ___=True)`.', answer: 'normalize' },
    { kind: 'quiz', q: 'Що робить `pivot_table(index="month", columns="status", values="id", aggfunc="count")`?', options: ['Таблиця: рядки — місяці, колонки — статуси, у клітинках кількість', 'Сортує за місяцем', 'Видаляє дублікати', 'Об’єднує дві таблиці'], answer: 0 },
    { kind: 'truefalse', s: 'Цикл `for i, row in df.iterrows()` — найшвидший спосіб обробити мільйон рядків.', answer: false, explain: 'Він дуже повільний. Векторні операції над колонками (`df.a * df.b`, `np.where`) у рази швидші.' },
    { kind: 'cards', front: 'Як швидко побачити, скільки пропусків у кожній колонці?', back: '`df.isna().sum()` (або `df.info()` — там є кількість non-null).' }
  ] },
{ id: 'stats', name: 'Описова статистика',
  cheatsheet: `- **Середнє** чутливе до викидів; **медіана** — ні. Зарплати, суми позовів, час відповіді — дивись медіану
- **Мода** — найчастіше значення
- **Розмах** max − min; **IQR** = Q3 − Q1 (середні 50 %); викид — за межами Q1 − 1.5·IQR … Q3 + 1.5·IQR
- **Стандартне відхилення** σ — типовий розкид навколо середнього; для нормального розподілу ±1σ ≈ 68 %, ±2σ ≈ 95 %
- **Перцентилі**: p90 часу відповіді = 90 % запитів швидші за це значення (метрика для SLA)
- **Кореляція** (−1…1) показує лінійний зв’язок, але **не причину**
- **Скошений** розподіл (довгий хвіст вправо): середнє > медіана
- Частки порівнюй з однаковим знаменником; малі вибірки дають «шумні» відсотки`,
  items: [
    { kind: 'quiz', q: 'Суми позовів: 5, 6, 7, 8, 500 тис. Що краще описує «типовий» позов?', options: ['Медіана = 7', 'Середнє ≈ 105', 'Максимум', 'Розмах'], answer: 0 },
    { kind: 'quiz', q: 'Що означає «p95 часу відповіді = 2 с»?', options: ['95 % запитів виконуються за 2 с або швидше', 'Середній час 2 с', '5 % запитів швидші за 2 с', 'Максимум 2 с'], answer: 0 },
    { kind: 'truefalse', s: 'Якщо кореляція між двома показниками 0.9, один з них спричиняє інший.', answer: false, explain: 'Кореляція не означає причинності: може бути спільна причина або збіг.' },
    { kind: 'cloze', text: 'Різниця між третім і першим квартилем називається ___.', answer: 'IQR', alt: ['міжквартильний розмах', 'iqr'] },
    { kind: 'quiz', q: 'Розподіл із довгим хвостом вправо. Що більше?', options: ['Середнє', 'Медіана', 'Вони рівні', 'Мода завжди'], answer: 0 },
    { kind: 'cards', front: 'Яка частка значень лежить у межах ±2σ для нормального розподілу?', back: '≈ 95 % (±1σ ≈ 68 %, ±3σ ≈ 99.7 %).' }
  ] },
{ id: 'metrics', name: 'Метрики, воронки, A/B-тести',
  cheatsheet: `**Воронка**: етапи й конверсія між ними. Приклад для позовної роботи:
створено → документи підтверджено → відправлено в суд → прийнято → номер справи
Конверсія етапу = перейшли далі / зайшли на етап. Шукай етап з найбільшим падінням.

**Когорти** — групуєш за датою старту (тиждень реєстрації) і дивишся поведінку в часі. Ловить ефекти, які ховає загальне середнє.

**A/B-тест**
- Одна змінна, випадковий розподіл, наперед визначена метрика й тривалість
- **p-value** — ймовірність отримати таку або більшу різницю, якщо насправді ефекту немає. p < 0.05 — «статистично значуще», але не «важливо»
- Не зупиняй тест, щойно побачив p < 0.05 (*peeking*) — завищує хибні перемоги
- Мало даних → ширші довірчі інтервали
- **Парадокс Сімпсона**: у кожній групі A краще, а в сумі B — бо групи різного розміру

**Хороша метрика**: зрозуміла, чутлива, важко «накрутити», пов’язана з метою. DAU/MAU — «липкість», retention D1/D7/D30, ARPU, churn.`,
  items: [
    { kind: 'quiz', q: 'Створено 1000 справ, підтверджено документи у 800, відправлено в суд 400, прийнято 380. Де найбільша втрата?', options: ['Підтверджено → відправлено (50 %)', 'Створено → підтверджено (20 %)', 'Відправлено → прийнято (5 %)', 'Рівномірно'], answer: 0 },
    { kind: 'quiz', q: 'Що означає p-value = 0.03 в A/B-тесті?', options: ['Якби ефекту не було, така різниця траплялась би лише в ~3 % випадків', 'Ймовірність, що B краще, — 97 %', 'Ефект дорівнює 3 %', 'Тест помилковий на 3 %'], answer: 0 },
    { kind: 'truefalse', s: 'A/B-тест можна зупинити в той момент, коли p-value вперше впало нижче 0.05.', answer: false, explain: 'Це «підглядання»: шанс хибної перемоги різко зростає. Тривалість і розмір вибірки визначають заздалегідь.' },
    { kind: 'cloze', text: 'Аналіз груп користувачів за датою першої дії називається ___ аналіз.', answer: 'когортний', alt: ['когортним', 'cohort'] },
    { kind: 'cards', front: 'Що таке парадокс Сімпсона?', back: 'Тренд, видимий у кожній підгрупі, зникає або перевертається, коли групи об’єднати — через різні розміри груп. Лікується аналізом по сегментах.' },
    { kind: 'match', title: 'Зістав метрику з визначенням', pairs: [['Retention D7', 'частка, що повернулась на 7-й день'], ['Churn', 'частка, що пішла за період'], ['Конверсія', 'перейшли на наступний етап / зайшли на етап'], ['DAU/MAU', 'наскільки щоденно користуються']] }
  ] },
{ id: 'viz', name: 'Візуалізація і звіти',
  cheatsheet: `| Питання | Графік |
|---|---|
| Як змінюється в часі? | лінія |
| Порівняти категорії | горизонтальні стовпчики, відсортовані |
| Частина цілого (2–4 частини) | стовпчик 100 % або донат; кругова — рідко |
| Розподіл | гістограма, box plot |
| Зв’язок двох величин | точкова діаграма |
| Воронка | стовпчики етапів з відсотками |

- Вісь Y стовпчиків починається з **нуля**; для лінії можна інакше, але підпиши
- Один графік — одна думка; заголовок формулює висновок («Відправки впали на 30 % після 12.12»), а не «Графік відправок»
- Мінімум кольорів; виділи головне одним акцентом, решту — сірим
- Додавай базу: «38 % (n = 120)»
- Звіт: висновок → докази → що робити далі`,
  items: [
    { kind: 'quiz', q: 'Який графік для динаміки кількості справ по тижнях?', options: ['Лінійний', 'Кругова діаграма', 'Точкова', 'Теплова карта'], answer: 0 },
    { kind: 'quiz', q: 'Порівнюєш 12 судів за кількістю справ. Що найчитабельніше?', options: ['Горизонтальні стовпчики, відсортовані за значенням', 'Кругова на 12 секторів', 'Лінія', '3D-стовпчики'], answer: 0 },
    { kind: 'truefalse', s: 'Вісь Y у стовпчиковому графіку можна починати з 80, щоб різниця була помітнішою.', answer: false, explain: 'Довжина стовпчика — це значення; обрізана вісь візуально перебільшує різницю.' },
    { kind: 'open', q: 'Перепиши заголовок «Кількість відправок у суд за грудень» так, щоб він ніс висновок.', answer: 'Наприклад: «Відправки в суд упали на 30 % після 12 грудня — через збій е-Суду». Заголовок каже, що побачити, а не що намальовано.' },
    { kind: 'cards', front: 'Структура короткого аналітичного звіту', back: '1) Головний висновок одним реченням. 2) 2–3 докази з цифрами й базою (n). 3) Рекомендація: що зробити і як перевірити результат.' }
  ] }
  ]
});
