LP.module({
  id: 'python', name: 'Python', icon: '🐍', color: '#3776ab', group: 'Програмування',
  about: 'Основна мова. Від типів і колекцій до генераторів, класів, винятків і asyncio.',
  topics: [
{ id: 'types', name: 'Типи, змінні та порівняння',
  cheatsheet: `**Змінна — це ім’я, що посилається на об’єкт.** Присвоєння не копіює об’єкт.

- Незмінні (immutable): \`int\`, \`float\`, \`str\`, \`tuple\`, \`frozenset\`, \`bytes\`
- Змінні (mutable): \`list\`, \`dict\`, \`set\`, \`bytearray\`, більшість власних класів
- \`==\` порівнює значення, \`is\` — чи це той самий об’єкт. \`is\` використовуй лише з \`None\`, \`True\`, \`False\`.
- Хибні значення: \`0\`, \`0.0\`, \`''\`, \`[]\`, \`{}\`, \`set()\`, \`None\`, \`False\`
- \`//\` — ділення з округленням вниз (\`-7 // 2 == -4\`), \`%\` — остача з тим самим знаком, що й дільник
- \`0.1 + 0.2 != 0.3\` — float двійковий; для грошей \`decimal.Decimal\`, для порівнянь \`math.isclose\`

\`\`\`python
a = [1, 2]
b = a          # те саме посилання
b.append(3)
print(a)       # [1, 2, 3]
c = a.copy()   # поверхнева копія
\`\`\``,
  items: [
    { kind: 'quiz', q: 'Що виведе код?\n```python\na = [1, 2]\nb = a\nb += [3]\nprint(a)\n```', options: ['[1, 2]', '[1, 2, 3]', 'TypeError', '[[1, 2], 3]'], answer: 1, explain: 'Для списку `+=` змінює об’єкт на місці (`list.__iadd__` = `extend`), а `a` і `b` посилаються на той самий список.' },
    { kind: 'quiz', q: 'Чому дорівнює `-7 // 2`?', options: ['-3', '-4', '-3.5', '3'], answer: 1, explain: '`//` округлює вниз, до мінус нескінченності: −3.5 → −4.' },
    { kind: 'truefalse', s: '`x is None` і `x == None` завжди дають однаковий результат.', answer: false, explain: '`==` викликає `__eq__`, який клас може перевизначити. `is None` перевіряє тотожність і є правильною формою.' },
    { kind: 'quiz', q: 'Який із цих типів змінний (mutable)?', options: ['tuple', 'str', 'frozenset', 'bytearray'], answer: 3 },
    { kind: 'cloze', text: 'Порівнювати float на «майже рівність» треба через `math.___(a, b)`.', answer: 'isclose' },
    { kind: 'quiz', q: 'Що виведе `print(bool([]), bool([0]))`?', options: ['False False', 'False True', 'True True', 'True False'], answer: 1, explain: 'Порожній список хибний, список з одним елементом (навіть нулем) істинний.' },
    { kind: 'cards', front: 'Чим поверхнева копія (`copy`) відрізняється від глибокої (`deepcopy`)?', back: 'Поверхнева створює новий контейнер, але вкладені об’єкти лишаються спільними. `copy.deepcopy` рекурсивно копіює й вкладені об’єкти.' },
    { kind: 'quiz', q: 'Що виведе код?\n```python\ndef add(x, acc=[]):\n    acc.append(x)\n    return acc\nadd(1)\nprint(add(2))\n```', options: ['[2]', '[1, 2]', '[1]', 'Помилка'], answer: 1, level: 2, explain: 'Значення за замовчуванням обчислюється один раз при визначенні функції. Список спільний для всіх викликів. Правильно: `acc=None` і `if acc is None: acc = []`.' }
  ] },
{ id: 'collections', name: 'Колекції: list, dict, set, tuple',
  cheatsheet: `| Тип | Порядок | Дублікати | Пошук \`in\` | Типове використання |
|---|---|---|---|---|
| \`list\` | так | так | O(n) | послідовність, стек |
| \`tuple\` | так | так | O(n) | незмінний запис, ключ словника |
| \`set\` | ні | ні | O(1) | унікальні, перевірка входження |
| \`dict\` | так (з 3.7) | ключі ні | O(1) | відображення ключ → значення |

- Ключ dict і елемент set мають бути **хешовані** (незмінні): \`tuple\` так, \`list\` ні
- \`d.get(k, default)\` — без KeyError; \`d.setdefault(k, [])\`; \`collections.defaultdict(list)\`
- \`collections.Counter\` — підрахунок, \`deque\` — черга з O(1) з обох кінців (\`list.pop(0)\` — O(n))
- Зрізи: \`a[start:stop:step]\`, \`a[::-1]\` — розворот, \`stop\` не включається
- Розпакування: \`a, *rest = [1, 2, 3]\`, обмін \`a, b = b, a\`
- Злиття словників: \`d1 | d2\` (3.9+), правий перемагає`,
  items: [
    { kind: 'quiz', q: 'Що з цього можна зробити ключем словника?', options: ['[1, 2]', '{1, 2}', '(1, 2)', '{"a": 1}'], answer: 2, explain: 'Ключ має бути хешованим. Кортеж із незмінних елементів хешований; list, set, dict — ні.' },
    { kind: 'quiz', q: 'Яка складність `x in my_set` у середньому?', options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'], answer: 0 },
    { kind: 'quiz', q: 'Що поверне `[0, 1, 2, 3, 4, 5][1:5:2]`?', options: ['[1, 3]', '[1, 3, 5]', '[2, 4]', '[1, 2, 3, 4]'], answer: 0 },
    { kind: 'cloze', text: 'Для черги з швидким видаленням зліва використовують `collections.___`.', answer: 'deque' },
    { kind: 'quiz', q: 'Що дасть `{"a": 1, "b": 2} | {"b": 3}`?', options: ['{"a": 1, "b": 2}', '{"a": 1, "b": 3}', 'TypeError', '{"b": 3}'], answer: 1 },
    { kind: 'truefalse', s: 'Починаючи з Python 3.7, dict зберігає порядок вставки ключів.', answer: true },
    { kind: 'cards', front: 'Як порахувати частоту слів у списку `words` одним рядком?', back: '`collections.Counter(words)`, а `.most_common(3)` дасть три найчастіші.' },
    { kind: 'match', title: 'Зістав задачу з колекцією', pairs: [['Прибрати дублікати', 'set'], ['Черга задач FIFO', 'deque'], ['Групування за ключем', 'defaultdict(list)'], ['Незмінна пара координат', 'tuple']] },
    { kind: 'quiz', q: 'Що виведе код?\n```python\na, *b, c = [1, 2, 3, 4]\nprint(b)\n```', options: ['2', '[2, 3]', '(2, 3)', '[2]'], answer: 1 }
  ] },
{ id: 'functions', name: 'Функції, аргументи, замикання',
  cheatsheet: `\`\`\`python
def f(a, b=2, *args, key=None, **kwargs): ...
def g(a, /, b, *, c): ...   # a — лише позиційний, c — лише іменований
\`\`\`
- \`*args\` — кортеж зайвих позиційних, \`**kwargs\` — словник зайвих іменованих
- Розпакування при виклику: \`f(*lst, **dct)\`
- **LEGB**: пошук імені Local → Enclosing → Global → Built-in
- \`nonlocal x\` — змінити змінну зовнішньої функції, \`global x\` — модуля
- Замикання запам’ятовує змінну, а не значення: у циклі \`lambda: i\` побачить останнє \`i\` (лікується \`lambda i=i: i\`)
- Декоратор — функція, що приймає функцію й повертає нову; \`@functools.wraps\` зберігає ім’я та docstring
- \`functools.lru_cache\` / \`cache\` — мемоізація`,
  items: [
    { kind: 'quiz', q: 'Що виведе код?\n```python\nfs = [lambda: i for i in range(3)]\nprint([f() for f in fs])\n```', options: ['[0, 1, 2]', '[2, 2, 2]', '[0, 0, 0]', 'NameError'], answer: 1, level: 2, explain: 'Лямбди замикають змінну `i`, а не її значення. На момент виклику `i == 2`.' },
    { kind: 'quiz', q: 'У сигнатурі `def g(a, /, b, *, c)` який аргумент можна передати ЛИШЕ за іменем?', options: ['a', 'b', 'c', 'будь-який'], answer: 2 },
    { kind: 'cloze', text: 'Щоб змінити змінну зовнішньої (не глобальної) функції, пишуть `___ x`.', answer: 'nonlocal' },
    { kind: 'truefalse', s: 'Без `@functools.wraps` декорована функція втрачає своє `__name__`.', answer: true, explain: 'Вона отримає ім’я внутрішньої обгортки, наприклад `wrapper`.' },
    { kind: 'open', q: 'Напиши декоратор `timer`, який друкує, скільки секунд виконувалась функція.', answer: '```python\nimport time, functools\n\ndef timer(fn):\n    @functools.wraps(fn)\n    def wrapper(*args, **kwargs):\n        t = time.perf_counter()\n        try:\n            return fn(*args, **kwargs)\n        finally:\n            print(f"{fn.__name__}: {time.perf_counter() - t:.3f} с")\n    return wrapper\n```' },
    { kind: 'cards', front: 'Що означає LEGB?', back: 'Порядок пошуку імені: Local → Enclosing (зовнішня функція) → Global (модуль) → Built-in.' },
    { kind: 'quiz', q: 'Що робить `@functools.lru_cache(maxsize=None)`?', options: ['Кешує результат за аргументами', 'Обмежує час виконання', 'Робить функцію асинхронною', 'Логує виклики'], answer: 0 }
  ] },
{ id: 'comprehensions', name: 'Comprehensions, ітератори, генератори',
  cheatsheet: `\`\`\`python
sq   = [x * x for x in nums if x > 0]       # list
uniq = {w.lower() for w in words}            # set
idx  = {name: i for i, name in enumerate(names)}  # dict
gen  = (x * x for x in nums)                 # генератор: лінивий
\`\`\`
- **Ітерований** об’єкт має \`__iter__\`; **ітератор** ще й \`__next__\` і вичерпується один раз
- Генераторна функція містить \`yield\`; виклик повертає генератор, тіло виконується по кроках
- \`yield from sub\` — делегує інший ітератор
- Лінивість: \`sum(x*x for x in range(10**8))\` не тримає список у пам’яті
- Корисне: \`enumerate\`, \`zip\` (обрізає по найкоротшому, \`strict=True\` з 3.10), \`itertools.islice\`, \`chain\`, \`groupby\` (потребує сортування)`,
  items: [
    { kind: 'quiz', q: 'Що виведе код?\n```python\ng = (x for x in range(3))\nprint(sum(g), sum(g))\n```', options: ['3 3', '3 0', '0 0', 'TypeError'], answer: 1, explain: 'Генератор вичерпується після першого проходу.' },
    { kind: 'cloze', text: 'Функція з ключовим словом `___` стає генераторною.', answer: 'yield' },
    { kind: 'quiz', q: 'Що поверне `list(zip([1, 2, 3], "ab"))`?', options: ["[(1, 'a'), (2, 'b')]", "[(1, 'a'), (2, 'b'), (3, None)]", 'ValueError', "[1, 'a', 2, 'b']"], answer: 0 },
    { kind: 'truefalse', s: '`itertools.groupby` групує всі однакові ключі, навіть якщо вони розкидані по списку.', answer: false, explain: 'Він групує лише сусідні елементи. Спершу треба відсортувати за тим самим ключем.' },
    { kind: 'open', q: 'Напиши генератор `chunks(seq, n)`, що віддає шматки по n елементів.', answer: '```python\ndef chunks(seq, n):\n    for i in range(0, len(seq), n):\n        yield seq[i:i + n]\n```\nДля довільного ітератора: `itertools.batched(it, n)` (3.12+).' },
    { kind: 'quiz', q: 'Як отримати словник {слово: довжина} для списку `words`?', options: ['{len(w) for w in words}', '{w: len(w) for w in words}', 'dict(w, len(w) for w in words)', '[w: len(w) for w in words]'], answer: 1 }
  ] },
{ id: 'oop', name: 'Класи, dataclass, магічні методи',
  cheatsheet: `\`\`\`python
from dataclasses import dataclass, field

@dataclass(frozen=True, slots=True)
class Point:
    x: float
    y: float = 0.0
    tags: list[str] = field(default_factory=list)
\`\`\`
- \`__init__\` ініціалізує, \`__repr__\` — для розробника, \`__str__\` — для людей
- \`__eq__\` + \`__hash__\`: якщо перевизначив \`__eq__\`, клас стає нехешованим, поки не задаси \`__hash__\`
- \`@property\` — обчислюваний атрибут; \`@classmethod\` отримує клас (фабрики), \`@staticmethod\` — нічого
- Наслідування: \`super().__init__(...)\`; порядок методів — MRO (\`Cls.__mro__\`)
- Протоколи: \`__len__\`, \`__iter__\`, \`__getitem__\`, \`__contains__\`, \`__enter__/__exit__\`, \`__call__\`
- Композиція часто краща за глибоке наслідування`,
  items: [
    { kind: 'quiz', q: 'Що дає `@dataclass(frozen=True)`?', options: ['Забороняє змінювати поля після створення', 'Забороняє наслідування', 'Робить клас синглтоном', 'Кешує екземпляри'], answer: 0 },
    { kind: 'quiz', q: 'Як задати поле-список у dataclass, щоб він не був спільним для екземплярів?', options: ['tags: list = []', 'tags: list = field(default_factory=list)', 'tags = list()', 'tags: list = None'], answer: 1, explain: 'dataclass взагалі забороняє змінні значення за замовчуванням (ValueError) саме через цю пастку.' },
    { kind: 'cards', front: 'Різниця між `@classmethod` і `@staticmethod`?', back: '`classmethod` першим аргументом отримує клас (`cls`), тому підходить для альтернативних конструкторів. `staticmethod` нічого не отримує, це просто функція в просторі імен класу.' },
    { kind: 'truefalse', s: 'Якщо в класі перевизначено `__eq__`, але не `__hash__`, екземпляри не можна класти в set.', answer: true },
    { kind: 'cloze', text: 'Метод, який використовує `print(obj)`, називається `___`.', answer: '__str__', alt: ['str'] },
    { kind: 'match', title: 'Зістав магічний метод із синтаксисом', pairs: [['__len__', 'len(x)'], ['__getitem__', 'x[i]'], ['__contains__', 'a in x'], ['__call__', 'x()'], ['__enter__', 'with x:']] },
    { kind: 'open', q: 'Поясни, що таке MRO і коли він важливий.', answer: 'Method Resolution Order — порядок, у якому Python шукає метод у класі та його предках (алгоритм C3). Важливий при множинному наслідуванні: визначає, чий метод викличеться і куди веде `super()`. Подивитись: `Cls.__mro__`.' }
  ] },
{ id: 'errors', name: 'Винятки й контекстні менеджери',
  cheatsheet: `\`\`\`python
try:
    data = load()
except (FileNotFoundError, PermissionError) as e:
    log(e); data = {}
except ValueError:
    raise ConfigError("поганий файл") from None
else:
    print("без помилок")      # лише якщо try пройшов
finally:
    cleanup()                 # завжди
\`\`\`
- Лови конкретні винятки; голий \`except:\` ловить і \`KeyboardInterrupt\`
- \`raise X from e\` зберігає причину (\`__cause__\`)
- **EAFP** (спробуй і обробити) — стиль Python; LBYL — перевір заздалегідь
- \`with\` гарантує \`__exit__\`: файли, локи, з’єднання. \`contextlib.contextmanager\` + \`yield\` — свій менеджер
- \`ExceptionGroup\` і \`except*\` (3.11+) — кілька помилок разом`,
  items: [
    { kind: 'quiz', q: 'Коли виконується блок `else` у try/except?', options: ['Завжди', 'Лише якщо в try не було винятку', 'Лише якщо був виняток', 'Після finally'], answer: 1 },
    { kind: 'truefalse', s: 'Голий `except:` перехоплює також `KeyboardInterrupt` і `SystemExit`.', answer: true, explain: 'Тому краще `except Exception:` — він їх пропускає.' },
    { kind: 'cloze', text: 'Щоб зберегти причину, пишуть `raise NewError() ___ e`.', answer: 'from' },
    { kind: 'open', q: 'Напиши контекстний менеджер `timer()` через `contextlib`.', answer: '```python\nfrom contextlib import contextmanager\nimport time\n\n@contextmanager\ndef timer(name):\n    t = time.perf_counter()\n    try:\n        yield\n    finally:\n        print(name, time.perf_counter() - t)\n```' },
    { kind: 'quiz', q: 'Що означає EAFP?', options: ['Легше попросити вибачення, ніж дозволу: спробуй і обробити виняток', 'Перевір усе заздалегідь', 'Лови всі винятки', 'Не використовуй винятки'], answer: 0 }
  ] },
{ id: 'async', name: 'asyncio: корутини й конкурентність',
  cheatsheet: `- \`async def\` створює корутину; \`await\` віддає керування циклу подій, поки чекаємо I/O
- Один потік, кооперативна багатозадачність: CPU-важкий код блокує всіх
- Паралельний запуск: \`await asyncio.gather(a(), b())\` або \`asyncio.TaskGroup\` (3.11+)
- Таймаут: \`async with asyncio.timeout(5):\` (3.11+) або \`asyncio.wait_for\`
- Обмеження паралельності: \`asyncio.Semaphore(10)\`
- Блокуючий код — у потік: \`await asyncio.to_thread(func, arg)\`
- **GIL**: потоки не прискорюють CPU-задачі; для них \`multiprocessing\` / \`ProcessPoolExecutor\`

| Задача | Інструмент |
|---|---|
| Багато мережевих запитів | asyncio / threads |
| Важкі обчислення | процеси |
| Блокуюча бібліотека в async-коді | \`to_thread\` |`,
  items: [
    { kind: 'quiz', q: 'Що станеться, якщо в async-функції викликати `time.sleep(5)`?', options: ['Заблокує весь цикл подій на 5 с', 'Призупинить лише цю корутину', 'Помилка', 'Нічого, ігнорується'], answer: 0, explain: 'Треба `await asyncio.sleep(5)`.' },
    { kind: 'quiz', q: 'Як обмежити кількість одночасних запитів до 10?', options: ['asyncio.Semaphore(10)', 'asyncio.Lock(10)', 'gather(limit=10)', 'asyncio.Queue(10)'], answer: 0 },
    { kind: 'truefalse', s: 'Через GIL потоки в CPython не дають прискорення для чисто обчислювальних задач.', answer: true },
    { kind: 'cloze', text: 'Запустити блокуючу функцію в потоці з async-коду: `await asyncio.___(func)`.', answer: 'to_thread' },
    { kind: 'open', q: 'Напиши код, що паралельно завантажує список URL з обмеженням 5 одночасних.', answer: '```python\nimport asyncio, httpx\n\nasync def fetch_all(urls):\n    sem = asyncio.Semaphore(5)\n    async with httpx.AsyncClient(timeout=10) as c:\n        async def one(u):\n            async with sem:\n                r = await c.get(u)\n                return u, r.status_code\n        return await asyncio.gather(*(one(u) for u in urls))\n```' },
    { kind: 'cards', front: 'Чим `TaskGroup` кращий за `gather`?', back: 'Якщо одна задача падає, TaskGroup скасовує решту і піднімає ExceptionGroup. `gather` за замовчуванням лишає інші задачі працювати.' }
  ] },
{ id: 'tooling', name: 'Інструменти: venv, pip, тести, типи',
  cheatsheet: `\`\`\`bash
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\\Scripts\\activate
pip install -r requirements.txt
python -m pytest -q
\`\`\`
- Віртуальне оточення ізолює залежності проєкту; \`.venv\` не комітять
- \`pyproject.toml\` — сучасне місце для метаданих і налаштувань інструментів; \`uv\` — швидкий менеджер
- pytest: функції \`test_*\`, \`assert\`, фікстури (\`@pytest.fixture\`), \`@pytest.mark.parametrize\`
- Підказки типів: \`def f(x: int) -> str\`, \`list[int]\`, \`str | None\`; перевірка — mypy / pyright
- \`if __name__ == "__main__":\` — код лише при прямому запуску
- \`logging\` замість \`print\` у сервісах; f-рядки: \`f"{x=}"\` друкує ім’я і значення`,
  items: [
    { kind: 'quiz', q: 'Навіщо `if __name__ == "__main__":`?', options: ['Код виконується лише при прямому запуску файлу, а не при імпорті', 'Прискорює запуск', 'Обов’язковий для кожного модуля', 'Вмикає асинхронність'], answer: 0 },
    { kind: 'quiz', q: 'Що надрукує `x = 5; print(f"{x=}")`?', options: ['5', 'x=5', '{x=}', 'x = 5'], answer: 1 },
    { kind: 'cloze', text: 'Прогнати один тест з різними даними: `@pytest.mark.___`.', answer: 'parametrize' },
    { kind: 'truefalse', s: 'Підказки типів перевіряються інтерпретатором під час виконання.', answer: false, explain: 'Python їх не перевіряє. Це робота mypy/pyright або бібліотек на кшталт pydantic.' },
    { kind: 'cards', front: 'Як записати «рядок або None» у підказці типу (3.10+)?', back: '`str | None` (раніше `Optional[str]`).' }
  ] }
  ]
});
