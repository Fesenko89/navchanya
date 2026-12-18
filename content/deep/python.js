/* Поглиблення модуля Python: розбір кожної теми і додаткові питання */
(() => {
const D = s => s.replace(/~~~/g, '```').replace(/¦/g, '`');
const q = (q, right, wrong, explain) => Object.assign({ kind: 'quiz', q, options: [right, ...wrong], answer: 0, level: 2 }, explain ? { explain } : {});
const tf = (s, answer, explain) => Object.assign({ kind: 'truefalse', s, answer }, explain ? { explain } : {});
const cz = (text, answer, alt) => Object.assign({ kind: 'cloze', text, answer }, alt ? { alt } : {});
const mt = (title, pairs) => ({ kind: 'match', title, pairs });
const cd = (front, back) => ({ kind: 'cards', front, back });
const op = (q, answer) => ({ kind: 'open', q, answer });

LP.extend('python', {
types: { full: D(`### Модель даних: імена, об’єкти, посилання
У Python кожне значення — об’єкт із трьома властивостями: **ідентичність** (¦id(x)¦), **тип** (¦type(x)¦) і **значення**. Змінна — лише ярлик на об’єкт. Тому ¦b = a¦ нічого не копіює, а ¦a = a + [1]¦ створює новий список, тоді як ¦a += [1]¦ змінює старий.

### Чому важлива змінність
- Незмінний об’єкт можна безпечно ділити між частинами програми і використовувати як ключ ¦dict¦.
- Змінний аргумент функції може бути змінений «зсередини». Це не передача за посиланням і не за значенням, а **передача посилання на об’єкт** (call by sharing).

~~~python
def reset(xs):
    xs.clear()      # змінює об’єкт викликача
    xs = [0]        # лише перевʼязує локальне ім’я
data = [1, 2]
reset(data)
print(data)         # []
~~~

### Числа
- ¦int¦ має довільну точність: ¦2**100¦ рахується точно.
- ¦float¦ — IEEE 754 double: ~15–17 значущих цифр. ¦round(2.675, 2) == 2.67¦, бо 2.675 у двійковому трохи менше.
- ¦Decimal('0.1')¦ (рядком!) — точна десяткова арифметика для грошей. ¦Fraction(1, 3)¦ — дроби.
- ¦divmod(17, 5) == (3, 2)¦.

### Рядки й байти
¦str¦ — послідовність символів Unicode, ¦bytes¦ — послідовність байтів. Межа між ними: ¦s.encode('utf-8')¦ і ¦b.decode('utf-8')¦. Рядки незмінні: конкатенація в циклі створює нові об’єкти, тому збирай частини в список і роби ¦''.join(parts)¦.

### Кешування малих об’єктів
CPython кешує цілі −5…256 та деякі рядки, тому ¦a is b¦ інколи «випадково» True. Покладатися на це не можна: ¦is¦ лише для ¦None¦ і сінглтонів.`),
  items: [
    q('Що виведе `print(round(2.5), round(3.5))`?', '2 4', ['3 4', '2 3', '3 3'], 'Банківське округлення: до найближчого парного.'),
    q('Чому `Decimal(0.1)` дає 0.1000000000000000055…?', 'Аргумент уже float з похибкою; треба `Decimal("0.1")`', ['Баг модуля decimal', 'Через локаль', 'Decimal завжди неточний']),
    tf('Функція може змінити список, переданий їй як аргумент, і зміна буде видна ззовні.', true, 'Передається посилання на той самий об’єкт.'),
    cz('Байти → рядок: `b.___("utf-8")`', 'decode'),
    q('Найефективніший спосіб склеїти 10 000 рядків:', '`"".join(parts)`', ['`s += part` у циклі', '`s = s + part`', '`"%s%s" % (s, part)`']),
    mt('Функція → результат', [['`divmod(17, 5)`', '(3, 2)'], ['`2 ** -1`', '0.5'], ['`7 % -3`', '-2'], ['`int("0x1f", 16)`', '31']]),
    op('Поясни, що відбувається: `a = [[0] * 3] * 3; a[0][0] = 1; print(a)` і як виправити.', 'Виходить `[[1,0,0],[1,0,0],[1,0,0]]`: зовнішнє `* 3` тричі повторює посилання на той самий внутрішній список. Правильно: `a = [[0] * 3 for _ in range(3)]`.')
  ] },
collections: { full: D(`### Як працюють dict і set
Обидва — **хеш-таблиці**: ключ → ¦hash(key)¦ → номер «кошика». Звідси O(1) у середньому для пошуку, вставки й видалення, і вимога, щоб ключ був хешованим і незмінним (хеш не може змінитися, поки ключ лежить у таблиці). З Python 3.7 ¦dict¦ зберігає порядок вставки.

### list під капотом
Динамічний масив посилань. ¦append¦ і ¦pop()¦ з кінця — амортизовано O(1), ¦insert(0, x)¦ і ¦pop(0)¦ — O(n), бо зсуваються всі елементи. Для черги бери ¦collections.deque¦: O(1) з обох кінців.

### Модуль collections
~~~python
from collections import Counter, defaultdict, deque, namedtuple
Counter("banana").most_common(2)   # [('a', 3), ('n', 2)]
g = defaultdict(list); g["k"].append(1)
q = deque(maxlen=3)                # кільцевий буфер
Point = namedtuple("Point", "x y")
~~~

### Корисні прийоми
- Злиття словників: ¦{**a, **b}¦ або ¦a | b¦ (3.9+); праві значення перемагають.
- Безпечне читання: ¦d.get(k, default)¦; ініціалізація: ¦d.setdefault(k, [])¦.
- Операції множин: ¦a | b¦ об’єднання, ¦a & b¦ перетин, ¦a - b¦ різниця, ¦a ^ b¦ симетрична різниця.
- Розпакування: ¦first, *rest = items¦; обмін: ¦a, b = b, a¦.
- Сортування за ключем: ¦sorted(users, key=lambda u: (u.city, -u.age))¦. Сортування стабільне.

### Пастки
- Змінювати словник під час ітерації по ньому не можна (RuntimeError) — ітеруй по ¦list(d)¦.
- ¦list.sort()¦ повертає ¦None¦, ¦sorted()¦ — новий список.`),
  items: [
    q('Яка структура дає O(1) додавання й видалення з обох кінців?', '`collections.deque`', ['`list`', '`tuple`', '`set`']),
    q('`Counter("banana").most_common(1)`', "`[('a', 3)]`", ["`[('b', 1)]`", "`[('n', 2)]`", "`{'a': 3}`"]),
    q('`{"a": 1, "b": 2} | {"b": 3}` дає…', "`{'a': 1, 'b': 3}`", ["`{'a': 1, 'b': 2}`", 'TypeError', "`{'b': 3}`"]),
    tf('`x = items.sort()` покладе в x відсортований список.', false, '`sort()` сортує на місці й повертає None.'),
    cz('Словник зі списком за замовчуванням: `g = ___(list)`', 'defaultdict'),
    mt('Операція над множинами a, b', [['`a | b`', 'об’єднання'], ['`a & b`', 'перетин'], ['`a - b`', 'є в a, немає в b'], ['`a ^ b`', 'є рівно в одній']]),
    q('Чому список не може бути ключем dict?', 'Він змінний, тож нехешований', ['Він занадто великий', 'Ключі мають бути рядками', 'Може, якщо він порожній']),
    op('Згрупуй список рядків за першою літерою в dict: `["apple","avocado","banana"]` → `{"a": [...], "b": [...]}`.', '```python\nfrom collections import defaultdict\ng = defaultdict(list)\nfor w in words:\n    g[w[0]].append(w)\n```')
  ] },
functions: { full: D(`### Види параметрів
~~~python
def f(a, b=2, /, c=3, *args, d, e=5, **kwargs): ...
~~~
- до ¦/¦ — лише позиційні; після ¦*¦ (або ¦*args¦) — лише іменовані (тут ¦d¦ обов’язковий іменований);
- ¦*args¦ збирає зайві позиційні в кортеж, ¦**kwargs¦ — іменовані в словник;
- при виклику ¦f(*lst, **dct)¦ розпаковує.

### Область видимості LEGB
Ім’я шукається: **L**ocal → **E**nclosing (зовнішня функція) → **G**lobal (модуль) → **B**uilt-in. Присвоєння всередині функції робить ім’я локальним для всієї функції, тому ¦x += 1¦ без ¦global x¦/¦nonlocal x¦ дає UnboundLocalError.

### Замикання
Внутрішня функція пам’ятає змінні зовнішньої навіть після її завершення.
~~~python
def counter():
    n = 0
    def inc():
        nonlocal n
        n += 1
        return n
    return inc
c = counter(); c(); c()   # 2
~~~
Пастка пізнього зв’язування: ¦[lambda: i for i in range(3)]¦ — усі лямбди повернуть 2. Виправлення: ¦lambda i=i: i¦.

### Декоратори
Декоратор — функція, що приймає функцію й повертає нову. ¦@functools.wraps(fn)¦ зберігає ім’я й docstring оригіналу.
~~~python
import functools, time
def timed(fn):
    @functools.wraps(fn)
    def wrap(*a, **kw):
        t = time.perf_counter()
        try: return fn(*a, **kw)
        finally: print(fn.__name__, time.perf_counter() - t)
    return wrap
~~~
Готові: ¦@functools.lru_cache¦ (мемоізація), ¦@functools.cache¦, ¦@staticmethod¦, ¦@property¦.

### Функції — об’єкти першого класу
Їх передають як аргументи (¦sorted(key=...)¦), повертають, кладуть у словники (диспетчер команд замість ланцюжка if).`),
  items: [
    q('`def f(a, /, b, *, c)`: який виклик правильний?', '`f(1, 2, c=3)`', ['`f(a=1, b=2, c=3)`', '`f(1, 2, 3)`', '`f(1, b=2, 3)`']),
    q('Що повернуть `[f() for f in [lambda: i for i in range(3)]]`?', '`[2, 2, 2]`', ['`[0, 1, 2]`', '`[0, 0, 0]`', 'NameError'], 'Пізнє зв’язування: i читається в момент виклику.'),
    cz('Змінити змінну зовнішньої функції із вкладеної: `___ n`', 'nonlocal'),
    q('Навіщо `@functools.wraps(fn)` у декораторі?', 'Зберегти `__name__`, docstring і підпис оригінальної функції', ['Пришвидшити виклик', 'Кешувати результати', 'Зробити функцію асинхронною']),
    tf('`@functools.lru_cache` підходить для функцій із незмінними (хешованими) аргументами.', true),
    mt('Порядок пошуку імен LEGB', [['L', 'локальні змінні функції'], ['E', 'змінні зовнішньої функції'], ['G', 'рівень модуля'], ['B', 'вбудовані: len, print…']]),
    op('Напиши декоратор `retry(n)`, що повторює виклик до n разів при винятку.', '```python\ndef retry(n):\n    def deco(fn):\n        @functools.wraps(fn)\n        def wrap(*a, **kw):\n            for i in range(n):\n                try:\n                    return fn(*a, **kw)\n                except Exception:\n                    if i == n - 1:\n                        raise\n        return wrap\n    return deco\n```')
  ] },
comprehensions: { full: D(`### Протокол ітерації
Ітерований об’єкт має ¦__iter__¦, що повертає **ітератор**; ітератор має ¦__next__¦ і кидає ¦StopIteration¦ наприкінці. ¦for¦ робить саме це. Ітератор одноразовий: пройшов — порожній.

### Генератори
Функція з ¦yield¦ повертає генератор: обчислює значення ліниво, по одному, і тримає в пам’яті лише поточний стан.
~~~python
def read_lines(path):
    with open(path) as f:
        for line in f:
            yield line.rstrip()

total = sum(len(l) for l in read_lines("big.log"))  # без списку в пам’яті
~~~
- Генераторний вираз ¦(x*x for x in xs)¦ — те саме, що list comprehension, але лінивий.
- ¦yield from other()¦ делегує інший генератор.
- Конвеєри: генератори легко складаються ланцюжком (читання → фільтр → перетворення).

### Comprehensions
~~~python
squares = [x*x for x in range(10) if x % 2 == 0]
index   = {u.id: u for u in users}
cities  = {u.city for u in users}
flat    = [y for row in matrix for y in row]   # порядок як у вкладених for
~~~
Порада: якщо comprehension не влазить у рядок або має кілька умов — пиши звичайний цикл.

### itertools
¦chain¦ (склеїти), ¦islice¦ (зріз ітератора), ¦groupby¦ (групи **сусідніх** однакових ключів — спершу відсортуй), ¦product¦, ¦permutations¦, ¦combinations¦, ¦accumulate¦ (накопичення), ¦count¦/¦cycle¦ (нескінченні). Також ¦zip(a, b, strict=True)¦ (3.10+) і ¦enumerate(xs, start=1)¦.`),
  items: [
    q('Що буде при другому проході `for` по тому самому генератору?', 'Нічого: генератор уже вичерпано', ['Він почнеться спочатку', 'StopIteration назовні', 'TypeError']),
    q('`itertools.groupby` групує…', 'лише сусідні елементи з однаковим ключем (тому спершу сортують)', ['усі однакові елементи', 'за типом', 'по 2 елементи']),
    cz('Делегувати інший генератор: `yield ___ other()`', 'from'),
    q('`[y for row in [[1,2],[3]] for y in row]`', '`[1, 2, 3]`', ['`[[1, 2], [3]]`', '`[3, 1, 2]`', 'SyntaxError']),
    tf('Генераторний вираз `(x for x in xs)` одразу обчислює всі значення.', false),
    mt('itertools → що робить', [['chain', 'склеює ітератори'], ['islice', 'зріз без копіювання'], ['accumulate', 'накопичувальні суми'], ['combinations', 'усі сполучення без повторів']]),
    op('Напиши генератор `chunks(xs, n)`, що віддає шматки по n елементів.', '```python\ndef chunks(xs, n):\n    for i in range(0, len(xs), n):\n        yield xs[i:i + n]\n```\nДля довільного ітератора: `itertools.batched(it, n)` (3.12+) або `islice` у циклі.')
  ] },
oop: { full: D(`### Клас, екземпляр, атрибути
Атрибут шукається: екземпляр → клас → батьківські класи за **MRO** (¦Cls.__mro__¦). Атрибут класу спільний для всіх екземплярів — не клади туди змінні списки.

### Наслідування й композиція
¦super().__init__(...)¦ викликає наступний клас у MRO (важливо при множинному наслідуванні). Наслідуй, коли «B є A»; інакше — **композиція** («B має A»): простіше тестувати й змінювати.

### dataclass
~~~python
from dataclasses import dataclass, field
@dataclass(frozen=True, slots=True)
class Claim:
    id: int
    amount: float
    tags: list[str] = field(default_factory=list)
~~~
Генерує ¦__init__¦, ¦__repr__¦, ¦__eq__¦; ¦frozen=True¦ — незмінний і хешований; ¦order=True¦ — порівняння; ¦slots=True¦ — менше пам’яті.

### Магічні методи (протоколи)
| Метод | Коли викликається |
|---|---|
| ¦__repr__¦ / ¦__str__¦ | налагодження / ¦print¦ |
| ¦__eq__¦, ¦__hash__¦ | ¦==¦, ключ словника |
| ¦__len__¦, ¦__getitem__¦, ¦__iter__¦ | ¦len¦, індексація, ¦for¦ |
| ¦__enter__¦ / ¦__exit__¦ | ¦with¦ |
| ¦__call__¦ | виклик об’єкта як функції |
| ¦__add__¦, ¦__lt__¦ | оператори |

Якщо перевизначив ¦__eq__¦ — ¦__hash__¦ стає None (об’єкт нехешований), поки не визначиш його сам.

### property і методи класу
¦@property¦ — обчислюваний атрибут із валідацією в сеттері. ¦@classmethod¦ отримує клас (альтернативні конструктори ¦from_dict¦), ¦@staticmethod¦ — нічого (звичайна функція в просторі імен класу).

### Протоколи замість наслідування
¦typing.Protocol¦ описує «що вміє об’єкт» (duck typing із перевіркою типів), а ¦abc.ABC¦ + ¦@abstractmethod¦ — обов’язковий інтерфейс.`),
  items: [
    q('Що станеться з `__hash__`, якщо в класі визначити лише `__eq__`?', 'Він стане None — екземпляри нехешовані', ['Залишиться за id', 'Згенерується з полів', 'Буде помилка визначення класу']),
    q('`@dataclass(frozen=True)` дає…', 'незмінні й хешовані екземпляри', ['швидший __init__', 'заборону наслідування', 'автоматичну валідацію типів']),
    cz('Альтернативний конструктор `from_dict` оголошують через `@___`', 'classmethod'),
    tf('Атрибут класу `items = []` — окремий список для кожного екземпляра.', false, 'Він спільний; ініціалізуй у __init__ або field(default_factory=list).'),
    mt('Метод → коли викликається', [['`__repr__`', 'налагоджувальне представлення'], ['`__len__`', 'len(obj)'], ['`__call__`', 'obj()'], ['`__exit__`', 'вихід із with']]),
    q('Наслідування чи композиція: `Report` використовує `Database`?', 'Композиція: звіт має базу, а не є базою', ['Наслідування Report(Database)', 'Множинне наслідування', 'Неважливо']),
    op('Опиши клас `Money` (сума в копійках, валюта) з додаванням і перевіркою, що валюти однакові.', '```python\n@dataclass(frozen=True)\nclass Money:\n    cents: int\n    cur: str = "UAH"\n    def __add__(self, o):\n        if o.cur != self.cur:\n            raise ValueError("різні валюти")\n        return Money(self.cents + o.cents, self.cur)\n```\nГроші в цілих копійках — без похибок float.')
  ] },
errors: { full: D(`### Повна форма try
~~~python
try:
    data = load()
except FileNotFoundError:
    data = {}
except (ValueError, KeyError) as e:
    log.warning("погані дані: %s", e)
    raise                     # прокинути далі той самий виняток
else:
    validate(data)            # лише якщо винятку не було
finally:
    close_resources()         # завжди
~~~

### Правила
- Лови **конкретні** винятки. Голий ¦except:¦ ловить і ¦KeyboardInterrupt¦/¦SystemExit¦.
- Не ковтай помилки мовчки: хоча б залогуй із ¦log.exception(...)¦ (додає traceback).
- **EAFP** («легше попросити вибачення»): ¦try: d[k] except KeyError¦ — ідіоматичніше за перевірки наперед, особливо при гонках (файл міг зникнути між перевіркою й відкриттям).
- ¦raise NewError(...) from e¦ — зберігає ланцюжок причин.

### Власні винятки
~~~python
class AppError(Exception): ...
class NotFound(AppError):
    def __init__(self, what): super().__init__(f"{what} не знайдено")
~~~
Ієрархія від базового винятку застосунку дозволяє ловити все «своє» одним ¦except AppError¦.

### Контекстні менеджери
¦with¦ гарантує прибирання: файли, з’єднання, блокування, транзакції.
~~~python
from contextlib import contextmanager
@contextmanager
def timer(name):
    t = time.perf_counter()
    try:
        yield
    finally:
        print(name, time.perf_counter() - t)
~~~
¦__exit__¦, що повертає True, глушить виняток (так працює ¦contextlib.suppress¦). ¦ExitStack¦ — динамічна кількість ресурсів.

### ExceptionGroup (3.11+)
¦except*¦ обробляє групи винятків, наприклад з ¦asyncio.TaskGroup¦.`),
  items: [
    q('Коли виконується блок `else` у try?', 'Якщо в try не було винятку', ['Завжди', 'Лише при винятку', 'Після finally']),
    q('Чим поганий голий `except:`?', 'Ловить і KeyboardInterrupt / SystemExit, ховає справжні помилки', ['Повільніший', 'Не працює в Python 3', 'Нічим']),
    cz('Зберегти причину: `raise ConfigError("bad") ___ e`', 'from'),
    q('Що робить `log.exception("msg")` всередині except?', 'Пише повідомлення з рівнем ERROR і повним traceback', ['Кидає виняток', 'Пише лише текст', 'Глушить виняток']),
    tf('EAFP-стиль (`try/except KeyError`) вважається ідіоматичним у Python.', true),
    mt('Інструмент → призначення', [['`contextlib.suppress`', 'проігнорувати конкретний виняток'], ['`ExitStack`', 'динамічна кількість ресурсів'], ['`@contextmanager`', 'менеджер із генератора'], ['`except*`', 'обробка ExceptionGroup']]),
    op('Напиши контекстний менеджер, що тимчасово змінює робочу директорію і повертає стару навіть при помилці.', '```python\n@contextmanager\ndef cd(path):\n    old = os.getcwd()\n    os.chdir(path)\n    try:\n        yield\n    finally:\n        os.chdir(old)\n```\n(З 3.11 є готовий `contextlib.chdir`.)')
  ] },
async: { full: D(`### Модель
asyncio — **один потік**, цикл подій перемикає корутини в точках ¦await¦. Виграш — коли багато очікування вводу-виводу (HTTP, БД, сокети). Для CPU-важкого коду asyncio не допоможе: потрібні процеси (¦ProcessPoolExecutor¦).

### Основи
~~~python
import asyncio, httpx
async def fetch(client, url):
    r = await client.get(url, timeout=10)
    return r.status_code

async def main(urls):
    async with httpx.AsyncClient() as c:
        return await asyncio.gather(*(fetch(c, u) for u in urls))

asyncio.run(main(["https://a", "https://b"]))
~~~
- Виклик ¦fetch()¦ без ¦await¦ лише створює корутину — нічого не виконується.
- ¦gather¦ запускає конкурентно; ¦return_exceptions=True¦ — помилки повертаються як значення.
- ¦asyncio.TaskGroup¦ (3.11+) — структурована конкурентність: якщо одна задача впала, решта скасовуються.
- ¦asyncio.wait_for(coro, 5)¦ / ¦asyncio.timeout(5)¦ — таймаути.

### Обмеження конкурентності
~~~python
sem = asyncio.Semaphore(10)
async def limited(u):
    async with sem:
        return await fetch(client, u)
~~~

### Головні пастки
- **Блокуючий виклик** (¦time.sleep¦, ¦requests.get¦, важкий цикл) зупиняє весь цикл подій. Використовуй ¦await asyncio.sleep¦, асинхронні бібліотеки, або ¦await asyncio.to_thread(func)¦.
- Задачу, створену ¦create_task¦, треба зберегти в змінній, інакше її може прибрати збирач сміття.
- Черга виробник–споживач: ¦asyncio.Queue¦.

### Потоки, процеси, async
| Підхід | Коли |
|---|---|
| asyncio | тисячі мережевих очікувань |
| threading | блокуючі бібліотеки I/O, небагато задач |
| multiprocessing | CPU-важкі обчислення (обхід GIL) |`),
  items: [
    q('Що станеться при `time.sleep(5)` усередині корутини?', 'Заблокується весь цикл подій на 5 с', ['Заснe лише ця корутина', 'Помилка', 'Нічого']),
    q('Як викликати блокуючу функцію з async-коду?', '`await asyncio.to_thread(func, *args)`', ['Просто викликати', '`asyncio.run(func)`', '`await func`']),
    cz('Обмежити до 10 одночасних запитів: `sem = asyncio.___(10)`', 'Semaphore'),
    q('Для CPU-важких обчислень (рахування хешів) найкраще…', 'процеси: ProcessPoolExecutor / multiprocessing', ['asyncio.gather', 'threading', 'більше await']),
    tf('`asyncio.TaskGroup` скасовує решту задач, якщо одна з них упала.', true),
    mt('Інструмент → призначення', [['`gather`', 'чекати кілька корутин'], ['`Queue`', 'виробник–споживач'], ['`timeout()`', 'обмеження часу'], ['`create_task`', 'запустити у фоні']]),
    op('Завантаж 100 URL асинхронно, не більше 5 одночасно, з таймаутом 10 с, і збери статуси.', '```python\nasync def main(urls):\n    sem = asyncio.Semaphore(5)\n    async with httpx.AsyncClient(timeout=10) as c:\n        async def one(u):\n            async with sem:\n                try:\n                    return (await c.get(u)).status_code\n                except httpx.HTTPError as e:\n                    return repr(e)\n        return await asyncio.gather(*(one(u) for u in urls))\n```')
  ] },
tooling: { full: D(`### Середовище
~~~bash
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
pip freeze > requirements.txt        # точні версії
~~~
Сучасна альтернатива — **uv** (¦uv venv¦, ¦uv pip install¦, ¦uv run¦): швидше, з lock-файлом. Конфігурація проєкту — ¦pyproject.toml¦ (залежності, ruff, pytest, mypy в одному місці).

### Якість коду
- **ruff** — лінтер і форматер (замінює flake8, isort, black): ¦ruff check --fix .¦, ¦ruff format .¦
- **mypy** / **pyright** — статична перевірка анотацій типів.
- **pre-commit** — запуск перевірок перед кожним комітом.

### Анотації типів
~~~python
from typing import TypedDict
def total(prices: list[float], tax: float = 0.2) -> float: ...
def find(id: int) -> "User | None": ...
class Row(TypedDict):
    id: int
    name: str
~~~
Анотації не перевіряються під час виконання; їх читають IDE та mypy. Для валідації зовнішніх даних — pydantic.

### pytest
~~~python
import pytest
@pytest.mark.parametrize("a,b,res", [(1, 2, 3), (0, 0, 0)])
def test_add(a, b, res):
    assert add(a, b) == res

def test_bad():
    with pytest.raises(ValueError):
        parse("x")

@pytest.fixture
def db(tmp_path):
    return Database(tmp_path / "t.sqlite")
~~~
- Фікстури — підготовка й прибирання; ¦tmp_path¦, ¦monkeypatch¦, ¦capsys¦ — вбудовані.
- Моки зовнішніх сервісів: ¦unittest.mock.patch¦ або ¦monkeypatch.setattr¦.
- ¦pytest -x -k name --lf¦: зупинитися на першій помилці, фільтр за назвою, лише впалі минулого разу.

### Налагодження й профілювання
¦breakpoint()¦ (pdb), ¦logging¦ замість print, ¦python -m cProfile -s cumtime app.py¦, ¦timeit¦.`),
  items: [
    q('Що робить `pytest --lf`?', 'Запускає лише тести, що впали минулого разу', ['Показує лог', 'Запускає повільні тести', 'Пропускає фікстури']),
    q('Чи перевіряє Python анотації типів під час виконання?', 'Ні, їх перевіряють mypy/pyright та IDE', ['Так, завжди', 'Лише для int', 'Лише в debug']),
    cz('Перевірити, що код кидає виняток: `with pytest.___(ValueError):`', 'raises'),
    q('Інструмент, що лінтить і форматує код замість flake8+black+isort:', 'ruff', ['pip', 'mypy', 'venv']),
    tf('`@pytest.mark.parametrize` запускає один тест з кількома наборами даних.', true),
    mt('Інструмент → роль', [['venv / uv', 'ізольоване середовище'], ['mypy', 'перевірка типів'], ['cProfile', 'де витрачається час'], ['pre-commit', 'перевірки перед комітом']]),
    op('Як протестувати функцію, що робить HTTP-запит, не ходячи в мережу?', 'Підмінити клієнт: `monkeypatch.setattr(module, "fetch", lambda url: {"ok": True})` або `unittest.mock.patch("module.httpx.get")` з потрібною відповіддю. Краще проєктувати функцію так, щоб клієнт передавався аргументом (dependency injection) — тоді в тесті передаєш фейк.')
  ] }
});
})();
