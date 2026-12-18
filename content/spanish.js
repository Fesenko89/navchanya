LP.module({
  id: 'es', name: 'Español', icon: '🇪🇸', color: '#d97706', group: 'Мови',
  about: 'Іспанська з нуля до A2: вимова, ser/estar, теперішній час, рід і артиклі, минулий час, фрази на щодень.',
  topics: [
{ id: 'basics', name: 'Вимова й наголос',
  cheatsheet: `- Читається майже як пишеться. **h** — німа: *hola* [ола]
- **ll**, **y** — [й] / [ж] залежно від регіону: *llamar, yo*
- **ñ** — [нь]: *España, mañana*
- **j**, **g** перед e/i — [х]: *jamón, gente*; **g** перед a/o/u — [г]: *gato*
- **c** перед e/i, **z** — [θ] в Іспанії, [с] у Латинській Америці: *cinco, zapato*
- **qu** — [к]: *queso*; **gu** перед e/i — [г]: *guitarra*
- **r** на початку і **rr** — розкотисте: *perro* (собака) vs *pero* (але)
- **v** ≈ **b**: *vino*

**Наголос**: слово на голосний, n, s → на передостанній склад (*casa, hablan*); на інший приголосний → на останній (*hablar, ciudad*); інакше пишуть знак: *café, teléfono*.`,
  items: [
    { kind: 'quiz', q: 'Як читається *hola*?', options: ['хола', 'ола', 'гола', 'йола'], answer: 1 },
    { kind: 'quiz', q: 'Що означає *pero*, а що *perro*?', options: ['але / собака', 'собака / але', 'груша / кіт', 'обидва — собака'], answer: 0 },
    { kind: 'cloze', text: 'Літера, що читається як [нь]: ___.', answer: 'ñ', alt: ['n'] },
    { kind: 'truefalse', s: 'У слові *ciudad* наголос на останньому складі.', answer: true, explain: 'Закінчується на приголосний (не n і не s) → останній склад.' },
    { kind: 'quiz', q: 'Як читається *gente*?', options: ['генте', 'хенте', 'дженте', 'гуенте'], answer: 1 }
  ] },
{ id: 'ser-estar', name: 'Ser чи estar',
  cheatsheet: `Обидва = «бути».

| | **ser** | **estar** |
|---|---|---|
| yo | soy | estoy |
| tú | eres | estás |
| él/ella/usted | es | está |
| nosotros | somos | estamos |
| vosotros | sois | estáis |
| ellos/ustedes | son | están |

**ser** — що це, хто, суть: професія, походження, характер, час, матеріал
> *Soy ucraniano. Soy programador. Son las tres. La mesa es de madera.*

**estar** — де і як: місце, стан, настрій, тривала дія (*estar + -ando/-iendo*)
> *Estoy en Kyiv. Estoy cansado. Estamos trabajando.*

Пастки: *es aburrido* (нудний) / *está aburrido* (йому нудно); *es listo* (розумний) / *está listo* (готовий).`,
  items: [
    { kind: 'quiz', q: '"Yo ___ de Ucrania."', options: ['soy', 'estoy', 'es', 'está'], answer: 0, explain: 'Походження → ser.' },
    { kind: 'quiz', q: '"¿Dónde ___ el banco?"', options: ['es', 'está', 'son', 'eres'], answer: 1, explain: 'Місцезнаходження → estar.' },
    { kind: 'quiz', q: '"Hoy ___ muy cansado."', options: ['soy', 'estoy', 'es', 'son'], answer: 1 },
    { kind: 'cloze', text: 'Nosotros ___ programadores. (ser)', answer: 'somos' },
    { kind: 'cloze', text: 'Ellos ___ en la oficina. (estar)', answer: 'están', alt: ['estan'] },
    { kind: 'quiz', q: 'Що означає *Estoy listo*?', options: ['Я готовий', 'Я розумний', 'Я втомився', 'Я тут'], answer: 0 },
    { kind: 'match', title: 'Ser чи estar?', pairs: [['професія', 'ser'], ['де ти зараз', 'estar'], ['котра година', 'ser'], ['настрій', 'estar']] }
  ] },
{ id: 'present', name: 'Теперішній час: -ar, -er, -ir',
  cheatsheet: `| | habl**ar** | com**er** | viv**ir** |
|---|---|---|---|
| yo | hablo | como | vivo |
| tú | hablas | comes | vives |
| él/usted | habla | come | vive |
| nosotros | hablamos | comemos | vivimos |
| vosotros | habláis | coméis | vivís |
| ellos/ustedes | hablan | comen | viven |

Часті неправильні:
- **tener** (мати): tengo, tienes, tiene, tenemos, tienen
- **ir** (йти): voy, vas, va, vamos, van → *voy a + інфінітив* = збираюся (найпростіше майбутнє)
- **hacer** (робити): hago, haces, hace…
- **querer** (хотіти): quiero, quieres, quiere…  **poder** (могти): puedo, puedes, puede…

Займенник часто опускають: *Hablo español* = Я говорю іспанською.`,
  items: [
    { kind: 'cloze', text: 'Yo ___ español un poco. (hablar)', answer: 'hablo' },
    { kind: 'cloze', text: 'Nosotros ___ en Madrid. (vivir)', answer: 'vivimos' },
    { kind: 'quiz', q: '"Tengo 30 años" означає…', options: ['Мені 30 років', 'Я маю 30 євро', 'Я працюю 30 років', 'Мені треба 30 років'], answer: 0 },
    { kind: 'quiz', q: 'Як сказати «Я збираюся вчити Python»?', options: ['Voy a aprender Python.', 'Soy aprender Python.', 'Tengo aprender Python.', 'Estoy aprender Python.'], answer: 0 },
    { kind: 'cloze', text: '¿Qué ___ tú? (hacer) — Що ти робиш?', answer: 'haces' },
    { kind: 'quiz', q: 'Форма *quiero* — це…', options: ['я хочу', 'ти хочеш', 'він хоче', 'ми хочемо'], answer: 0 },
    { kind: 'cards', front: 'Відмінювання tener', back: 'tengo, tienes, tiene, tenemos, tenéis, tienen' }
  ] },
{ id: 'gender', name: 'Рід, число, артиклі',
  cheatsheet: `- Чоловічий: зазвичай на **-o**: *el libro*; жіночий на **-a**: *la casa*
- Винятки: *el día, el problema, el sistema, el mapa, el idioma* (ч. р.), *la mano, la foto, la moto* (ж. р.)
- **-ción, -dad, -tad** — жіночий: *la información, la ciudad, la libertad*
- Артиклі: **el / la / los / las** (означені), **un / una / unos / unas** (неозначені)
- Множина: на голосний +s (*casas*), на приголосний +es (*ciudades*); -z → -ces (*luz → luces*)
- Прикметник узгоджується: *la casa blanca, los coches rojos*; стоїть зазвичай **після** іменника
- *a + el = al, de + el = del*: *voy al trabajo, el código del proyecto*`,
  items: [
    { kind: 'quiz', q: 'Який артикль у слова *problema*?', options: ['el', 'la', 'los', 'una'], answer: 0, explain: 'Слова грецького походження на -ma: el problema, el sistema, el programa.' },
    { kind: 'quiz', q: 'Множина від *ciudad*:', options: ['ciudads', 'ciudades', 'ciudadas', 'ciudaz'], answer: 1 },
    { kind: 'cloze', text: 'Voy ___ trabajo. (a + el)', answer: 'al' },
    { kind: 'truefalse', s: '*La información* — жіночий рід.', answer: true },
    { kind: 'quiz', q: 'Правильно:', options: ['la mano', 'el mano', 'los mano', 'una mano roja-o'], answer: 0 },
    { kind: 'cloze', text: 'el código ___ proyecto (de + el)', answer: 'del' }
  ] },
{ id: 'past', name: 'Минулий час: pretérito indefinido',
  cheatsheet: `Завершена дія в минулому (ayer, el año pasado, en 2020).

| | habl**ar** | com**er** / viv**ir** |
|---|---|---|
| yo | hablé | comí / viví |
| tú | hablaste | comiste |
| él/usted | habló | comió |
| nosotros | hablamos | comimos |
| ellos | hablaron | comieron |

Неправильні (запам’ятати):
- **ser / ir** (однакові!): fui, fuiste, fue, fuimos, fueron
- **tener**: tuve, tuviste, tuvo…  **hacer**: hice, hiciste, hizo…  **estar**: estuve…

> *Ayer trabajé mucho. El sábado fui a la playa. ¿Qué hiciste?*

**Pretérito perfecto** (he + participio) — сьогодні, цього тижня, досвід: *Hoy he trabajado mucho.* (*hablado, comido, vivido*)`,
  items: [
    { kind: 'cloze', text: 'Ayer yo ___ con mi jefe. (hablar)', answer: 'hablé', alt: ['hable'] },
    { kind: 'quiz', q: '*Fui* може означати…', options: ['я був або я ходив', 'я їв', 'я мав', 'я робив'], answer: 0, explain: 'ser і ir у pretérito indefinido однакові.' },
    { kind: 'quiz', q: '"¿Qué ___ el fin de semana?" — Що ти робив на вихідних?', options: ['hiciste', 'haces', 'hacías', 'hizo'], answer: 0 },
    { kind: 'cloze', text: 'Ellos ___ paella. (comer, минулий)', answer: 'comieron' },
    { kind: 'quiz', q: 'Як сказати «Сьогодні я багато працював» (perfecto)?', options: ['Hoy he trabajado mucho.', 'Hoy trabajo mucho.', 'Hoy fui trabajado.', 'Hoy estuve trabajar.'], answer: 0 }
  ] },
{ id: 'phrases', name: 'Фрази на щодень',
  cheatsheet: `| Іспанською | Українською |
|---|---|
| ¿Cómo estás? / ¿Qué tal? | Як справи? |
| Mucho gusto / Encantado | Приємно познайомитись |
| ¿Puedes repetir, por favor? | Можеш повторити? |
| ¿Cómo se dice … en español? | Як сказати … іспанською? |
| No entiendo / No lo sé | Не розумію / Не знаю |
| Más despacio, por favor | Повільніше, будь ласка |
| ¿Cuánto cuesta? | Скільки коштує? |
| La cuenta, por favor | Рахунок, будь ласка |
| Quisiera… / Me gustaría… | Я б хотів… |
| ¿A qué te dedicas? | Чим ти займаєшся? |
| Trabajo como programador | Працюю програмістом |
| ¡Que tengas un buen día! | Гарного дня! |

**Me gusta / me gustan**: *Me gusta el café. Me gustan los gatos.* (дієслово узгоджується з тим, що подобається)`,
  items: [
    { kind: 'quiz', q: 'Як попросити рахунок?', options: ['La cuenta, por favor.', 'El cuento, por favor.', 'La cuesta, por favor.', '¿Cuánto cuenta?'], answer: 0 },
    { kind: 'quiz', q: '"Me ___ los libros."', options: ['gusta', 'gustan', 'gusto', 'gustas'], answer: 1 },
    { kind: 'cloze', text: '¿Cómo se ___ "дякую" en español?', answer: 'dice' },
    { kind: 'cards', front: 'Чим ти займаєшся? (по роботі)', back: '¿A qué te dedicas? — Trabajo como programador / Soy desarrollador.' },
    { kind: 'cards', front: 'Повільніше, будь ласка', back: 'Más despacio, por favor.' },
    { kind: 'match', title: 'Зістав', pairs: [['No entiendo', 'Не розумію'], ['Mucho gusto', 'Приємно познайомитись'], ['Quisiera', 'Я б хотів'], ['¿Cuánto cuesta?', 'Скільки коштує?']] }
  ] }
  ]
});
