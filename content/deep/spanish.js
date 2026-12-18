/* Поглиблення модуля Español */
(() => {
const D = s => s.replace(/~~~/g, '```').replace(/¦/g, '`');
const q = (q, right, wrong, explain) => Object.assign({ kind: 'quiz', q, options: [right, ...wrong], answer: 0, level: 2 }, explain ? { explain } : {});
const tf = (s, answer, explain) => Object.assign({ kind: 'truefalse', s, answer }, explain ? { explain } : {});
const cz = (text, answer, alt) => Object.assign({ kind: 'cloze', text, answer }, alt ? { alt } : {});
const mt = (title, pairs) => ({ kind: 'match', title, pairs });
const cd = (front, back, hint) => Object.assign({ kind: 'cards', front, back }, hint ? { hint } : {});
const op = (q, answer) => ({ kind: 'open', q, answer });

LP.extend('es', {
basics: { full: D(`### Голосні — завжди чисті
a, e, i, o, u читаються однаково в будь-якій позиції, без «акання» й редукції: *casa* — «ка-са», *noche* — «но-че».

### Приголосні, що відрізняються
| Літера | Як читається | Приклад |
|---|---|---|
| **c** перед e, i / **z** | «с» (в Іспанії — міжзубне, як англ. th) | *cena, zapato* |
| **c** перед a, o, u | «к» | *casa, cosa* |
| **g** перед e, i / **j** | хрипке «х» | *gente, jamón* |
| **gu** перед e, i | «г» (u німа) | *guerra, guitarra* |
| **gü** | «гу» | *pingüino* |
| **h** | не читається | *hola* — «ола» |
| **ll**, **y** | «й» (в Аргентині — «ж/ш») | *llamar, yo* |
| **ñ** | «нь» | *España, mañana* |
| **qu** | «к» | *queso, quiero* |
| **r** / **rr** | одне / кілька ударів | *pero* (але) / *perro* (собака) |
| **b** = **v** | однаково, між голосними м’якше | *vino, bebé* |

### Наголос: три правила
1. Слово закінчується на **голосну, -n або -s** → наголос на **передостанній** склад: *ca-sa, ha-blan, li-bros*.
2. Закінчується на **іншу приголосну** → на **останній**: *ha-blar, ciu-dad, es-pa-ñol*.
3. Виняток із правил позначається **тильдою (´)**: *café, canción, árbol, teléfono, rápido*.

Тильда також розрізняє слова: *si* (якщо) / *sí* (так), *tu* (твій) / *tú* (ти), *el* / *él* (він), *mas* / *más*. Усі питальні слова — з тильдою: *¿qué?, ¿cómo?, ¿dónde?, ¿cuándo?, ¿por qué?*

### Інтонація й пунктуація
Питання й оклик мають знак **на початку**: *¿Hablas inglés? ¡Qué bien!*`),
  items: [
    q("Як читається *hola*?", "«ола» — h не читається", ["«хола»", "«гола»", "«хоула»"]),
    q("Наголос у слові *hablan*:", "на передостанньому складі: HA-blan", ["на останній: ha-BLAN", "на обох", "без наголосу"], "Закінчується на -n → передостанній склад."),
    q("*perro* і *pero*:", "perro — собака (rr розкотисте), pero — але", ["однакові слова", "perro — але, pero — собака", "обидва означають «пес»"]),
    tf("*ciudad* має наголос на останньому складі без тильди.", true, "Закінчується на -d (не голосна, не n/s) → останній склад."),
    cz("«Так» іспанською пишеться з тильдою: ___", "sí"),
    mt("Слово → вимова початку", [["gente", "хрипке «х»"], ["guerra", "«г»"], ["queso", "«к»"], ["llamar", "«й»"]]),
    cd("Як справи? Дуже добре, дякую.", "¿Qué tal? Muy bien, gracias.", "Переклади іспанською"),
    op("Поясни, чому *teléfono* пишеться з тильдою і чи зберігається вона в множині.", "Без тильди наголос за правилом був би на передостанньому складі (te-le-FO-no). Реальний наголос — на третьому з кінця (te-LÉ-fo-no), тож його позначають тильдою. У множині склад той самий, тож тильда лишається: teléfonos.")
  ] },
'ser-estar': { full: D(`### Ключ: сутність чи стан/місце
- **SER** — що це, хто це, яке воно за природою: ідентичність, професія, походження, характер, матеріал, час і дата, де **відбувається подія**.
- **ESTAR** — де знаходиться, як почувається / в якому стані зараз, результат дії, тривала дія (*estar + -ando/-iendo*).

### Відмінювання (presente)
| | ser | estar |
|---|---|---|
| yo | soy | estoy |
| tú | eres | estás |
| él/ella/usted | es | está |
| nosotros | somos | estamos |
| vosotros | sois | estáis |
| ellos/ustedes | son | están |

### Слова, що змінюють зміст
| | ser | estar |
|---|---|---|
| aburrido | нудний | знуджений |
| listo | розумний | готовий |
| malo | поганий (характер) | хворий |
| rico | багатий | смачний |
| abierto | відкрита людина | відчинений |
| cansado | виснажливий (рідко) | втомлений |
| seguro | безпечний | впевнений |

### Типові пастки
- Місце предмета — estar: *Kyiv **está** en Ucrania.* Місце події — ser: *La reunión **es** en la oficina.*
- Професія — ser, без артикля: *Soy programador.* Тимчасова робота — *estar de*: *Estoy de camarero este verano.*
- Час: *Son las tres. Es lunes.* Ціна, що змінюється: *¿A cuánto está el euro?*
- Смерть — *está muerto* (стан), хоча це «назавжди».
- *Estar + gerundio*: *Estoy trabajando* — працюю саме зараз.`),
  items: [
    q("«Зустріч відбудеться в офісі»:", "La reunión es en la oficina.", ["La reunión está en la oficina.", "La reunión son en la oficina.", "La reunión estás en la oficina."], "Місце події — ser."),
    q("*Estoy listo* означає…", "Я готовий", ["Я розумний", "Я хворий", "Я нудний"]),
    q("«Я програміст»:", "Soy programador.", ["Estoy programador.", "Soy un programador obligatoriamente.", "Es programador yo."]),
    tf("*La sopa está rica* означає «суп смачний».", true),
    cz("Ahora ___ trabajando desde casa (я).", "estoy"),
    mt("Речення → дієслово", [["Ми з України.", "somos"], ["Двері відчинені.", "está abierta"], ["Зараз третя година.", "son las tres"], ["Я втомлений.", "estoy cansado"]]),
    cd("Мій брат дуже нудний, а я зараз знуджений.", "Mi hermano es muy aburrido, y yo estoy aburrido ahora.", "Переклади іспанською"),
    cd("Де знаходиться вокзал?", "¿Dónde está la estación?", "Переклади іспанською"),
    op("Опиши себе 4 реченнями: хто ти (ser), звідки (ser), де зараз (estar), як почуваєшся (estar).", "Me llamo … Soy de Ucrania. Ahora estoy en Kyiv, en casa. Estoy un poco cansado, pero contento.")
  ] },
present: { full: D(`### Правильні дієслова
| | habl**ar** | com**er** | viv**ir** |
|---|---|---|---|
| yo | hablo | como | vivo |
| tú | hablas | comes | vives |
| él/usted | habla | come | vive |
| nosotros | hablamos | comemos | vivimos |
| vosotros | habláis | coméis | vivís |
| ellos/ustedes | hablan | comen | viven |
Займенник зазвичай не кажуть — закінчення вже показує особу: *Hablo español.*

### Зміна кореня (у наголошених формах, крім nosotros/vosotros)
- **e → ie**: querer → *quiero*, pensar → *pienso*, empezar → *empiezo*, preferir → *prefiero*.
- **o → ue**: poder → *puedo*, volver → *vuelvo*, dormir → *duermo*, costar → *cuesta*. Jugar → *juego*.
- **e → i** (-ir): pedir → *pido*, repetir → *repito*, servir → *sirvo*.
«Чобіт»: змінюються yo, tú, él, ellos; не змінюються nosotros, vosotros (*queremos, podemos*).

### Неправильне yo
hacer → **hago**, poner → **pongo**, salir → **salgo**, tener → **tengo** (tienes), venir → **vengo** (vienes), decir → **digo** (dices), saber → **sé**, conocer → **conozco**, ver → **veo**, dar → **doy**, ir → **voy, vas, va, vamos, vais, van**.

### Корисні конструкції
- **ir a + infinitivo** — найближче майбутнє: *Voy a llamar.*
- **tener que** — мусити: *Tengo que trabajar.*
- **acabar de** — щойно: *Acabo de llegar.*
- **soler** — зазвичай: *Suelo trabajar desde casa.*
- **gustar** працює «навпаки»: *Me gusta el café* (мені подобається кава), *Me gustan los libros.*
- Тривалість: *Hace dos años que vivo aquí* / *Vivo aquí desde hace dos años.*`),
  items: [
    q("*querer* для yo:", "quiero", ["quero", "queriero", "quieremos"]),
    q("*poder* для nosotros:", "podemos", ["puedemos", "puedimos", "podamos"], "nosotros — без зміни кореня."),
    q("«Мені подобаються книжки»:", "Me gustan los libros.", ["Me gusta los libros.", "Yo gusto los libros.", "Me gusto libros."]),
    tf("*hacer* у формі yo — *hago*.", true),
    cz("Mañana ___ a llamar al cliente (я збираюся).", "voy"),
    mt("Інфінітив → yo", [["salir", "salgo"], ["conocer", "conozco"], ["saber", "sé"], ["tener", "tengo"], ["pedir", "pido"]]),
    cd("Я живу тут уже два роки.", "Hace dos años que vivo aquí. / Vivo aquí desde hace dos años.", "Переклади іспанською"),
    cd("Я щойно прийшов, мені треба попрацювати.", "Acabo de llegar, tengo que trabajar.", "Переклади іспанською"),
    op("Розкажи про свій звичайний день 5 реченнями в теперішньому часі.", "Normalmente me levanto a las siete. Desayuno café y tostadas. Trabajo desde casa: escribo código y hablo con clientes. Por la tarde estudio español unos cuarenta minutos. Suelo acostarme a las once.")
  ] },
gender: { full: D(`### Рід іменників
- **-o** → чоловічий (*el libro*), **-a** → жіночий (*la casa*) — але є винятки.
- Жіночий: **-ción, -sión, -dad, -tad, -tud, -umbre**: *la canción, la ciudad, la libertad, la costumbre*.
- Чоловічий: **-ma** грецького походження, **-or, -aje**: *el problema, el sistema, el programa, el tema, el idioma, el color, el viaje*.
- Винятки: *la mano, la foto (fotografía), la moto, la radio, el día, el mapa, el planeta*.
- Жіночі слова з наголошеним **a-** беруть *el* в однині: *el agua fría, el aula* — але *las aguas*.

### Множина
Голосна → **+s** (*casas*), приголосна → **+es** (*ciudades, papeles*), **-z → -ces** (*lápiz → lápices*). Тильда може з’явитися або зникнути: *canción → canciones, joven → jóvenes*.

### Артиклі
| | означений | неозначений |
|---|---|---|
| ч. одн. | el | un |
| ж. одн. | la | una |
| ч. мн. | los | unos (кілька) |
| ж. мн. | las | unas |
Злиття: *a + el = **al***, *de + el = **del***: *Voy al banco. La casa del cliente.*

### Узгодження прикметників
Прикметник погоджується в роді й числі і зазвичай стоїть **після** іменника: *una casa blanca, unos coches rojos*. На -e та приголосну — однакові для обох родів: *un chico inteligente, una chica inteligente*.
Перед іменником деякі скорочуються: *bueno → buen día, malo → mal tiempo, grande → gran ciudad* (з іншим значенням: «великий/видатний»).

### Коли артикль, якого немає в українській
- Загальні поняття: *Me gusta **el** café. **La** vida es bella.*
- Дні тижня: ***el** lunes* (у понеділок).
- Частини тіла з дієсловами: *Me duele **la** cabeza.*`),
  items: [
    q("Правильний артикль: ___ problema", "el", ["la", "lo", "las"]),
    q("Правильний артикль: ___ ciudad", "la", ["el", "lo", "los"]),
    q("«Вода холодна» (agua — жіночий рід):", "El agua está fría.", ["La agua está fría.", "El agua está frío.", "Lo agua es fría."]),
    tf("*a + el* зливаються в *al*.", true),
    cz("Множина від *lápiz*: ___", "lápices"),
    mt("Слово → з артиклем і прикметником", [["mano", "la mano derecha"], ["día", "el día largo"], ["sistema", "el sistema nuevo"], ["agua", "el agua fría"]]),
    cd("У понеділок я йду до банку.", "El lunes voy al banco.", "Переклади іспанською"),
    cd("У мене болить голова.", "Me duele la cabeza.", "Переклади іспанською"),
    op("Постав у множину: *el problema difícil, la canción nueva, el joven alto*.", "los problemas difíciles, las canciones nuevas, los jóvenes altos. Зверни увагу на тильду: canción → canciones (зникає), joven → jóvenes (з’являється).")
  ] },
past: { full: D(`### Pretérito indefinido — завершена дія в минулому
| | habl**ar** | com**er** / viv**ir** |
|---|---|---|
| yo | hablé | comí / viví |
| tú | hablaste | comiste / viviste |
| él/usted | habló | comió / vivió |
| nosotros | hablamos | comimos / vivimos |
| vosotros | hablasteis | comisteis / vivisteis |
| ellos | hablaron | comieron / vivieron |
Тильда важлива: *hablo* (говорю) ≠ *habló* (він сказав).

### Неправильні (вчити напам’ять)
- **ser / ir** — однакові: *fui, fuiste, fue, fuimos, fuisteis, fueron* (контекст розрізняє).
- **tener** → tuve, **estar** → estuve, **poder** → pude, **poner** → puse, **saber** → supe, **hacer** → hice (hizo), **querer** → quise, **venir** → vine, **decir** → dije (dijeron), **dar** → di.
- Ці форми без тильди: *tuve, hizo, dije*.
- Орфографія в yo: -car → **-qué** (*busqué*), -gar → **-gué** (*llegué*), -zar → **-cé** (*empecé*).
- -ir зі зміною кореня — у 3-й особі: *pedir → pidió, pidieron; dormir → durmió*.

### Indefinido проти imperfecto
- **Indefinido** — окрема завершена подія, «що сталося»: *Ayer **llamé** al cliente.*
- **Imperfecto** — фон, звичка в минулому, опис: *Cuando **era** niño, **jugaba** al fútbol.* (-aba / -ía)
- Разом: *Mientras **trabajaba**, **sonó** el teléfono.*

### Pretérito perfecto (Іспанія)
*he/has/ha/hemos/habéis/han + participio* — для «сьогодні, цього тижня, вже, ніколи»: *Hoy **he trabajado** mucho. ¿**Has estado** en México?* У Латинській Америці частіше indefinido.

### Маркери
indefinido: *ayer, anoche, la semana pasada, en 2020, hace dos días*; perfecto: *hoy, esta semana, ya, todavía no, nunca*.`),
  items: [
    q("«Вчора я подзвонив клієнту»:", "Ayer llamé al cliente.", ["Ayer llamo al cliente.", "Ayer he llamado al cliente.", "Ayer llamaba al cliente."]),
    q("*fue* може означати…", "він був (ser) або він пішов/поїхав (ir)", ["лише «він був»", "лише «він пішов»", "«він буде»"]),
    q("*hacer* для él в indefinido:", "hizo", ["hació", "hice", "hizó"]),
    tf("*llegar* для yo в indefinido — *llegué*.", true, "-gar → -gué, щоб зберегти звук «г»."),
    cz("Mientras ___ (trabajar, yo), sonó el teléfono.", "trabajaba"),
    mt("Інфінітив → yo (indefinido)", [["tener", "tuve"], ["decir", "dije"], ["empezar", "empecé"], ["poder", "pude"], ["estar", "estuve"]]),
    cd("Минулого тижня ми їздили до Барселони.", "La semana pasada fuimos a Barcelona.", "Переклади іспанською"),
    cd("Сьогодні я багато працював.", "Hoy he trabajado mucho.", "Переклади іспанською"),
    op("Розкажи 4 реченнями, що ти робив учора (indefinido).", "Ayer me levanté a las siete. Trabajé todo el día en un proyecto nuevo. Por la tarde fui al gimnasio. Luego cené con mi familia y estudié español.")
  ] },
phrases: { full: D(`### Знайомство і ввічливість
- *Mucho gusto / Encantado(-a)* — приємно познайомитись.
- *¿De dónde eres?* — *Soy de Ucrania, de Kyiv.*
- *¿A qué te dedicas?* — *Soy programador / Trabajo en una empresa de software.*
- *tú* — з друзями, колегами, молоддю (в Іспанії майже з усіма); *usted* — офіційно, зі старшими, клієнтами.

### Коли не розумієш
- *Perdona, no te he entendido.* — вибач, не зрозумів.
- *¿Puedes repetirlo, por favor?* / *Más despacio, por favor.*
- *¿Cómo se dice … en español?* — як сказати…?
- *¿Qué significa …?* — що означає…?

### Кафе, магазин, місто
- *Quería un café con leche, por favor.* (ввічливіше за *quiero*)
- *¿Me pone…? / Para mí…* — у барі.
- *La cuenta, por favor.* / *¿Puedo pagar con tarjeta?*
- *¿Cuánto cuesta? / ¿Cuánto es?*
- *¿Dónde está el baño / la estación?* — *Todo recto, a la derecha, a la izquierda.*

### Робота й зустрічі
- *¿Quedamos a las cinco?* — зустрінемось о п’ятій?
- *Te escribo luego / Te llamo mañana.*
- *Tengo una reunión.* / *Estoy ocupado ahora mismo.*
- *¿Me envías el archivo?* — надішлеш файл?
- *Vale / De acuerdo* — ок, домовились (*vale* — дуже іспанське).

### Реакції
*¡Qué bien!* (як добре), *¡Qué pena!* (шкода), *¡No me digas!* (та ну!), *Claro* (звісно), *Depende* (залежить), *No pasa nada* (нічого страшного), *¡Ánimo!* (тримайся), *¡Buen provecho!* (смачного).`),
  items: [
    q("Ввічливо замовити каву в барі:", "Quería un café con leche, por favor.", ["Dame café.", "Yo quiero café ahora.", "Café, rápido."]),
    q("*No pasa nada* означає…", "нічого страшного", ["нічого не відбувається", "нічого не пройде", "не проходь"]),
    q("З клієнтом у формальному листі звертаєшся на…", "usted", ["tú", "vosotros", "vos"]),
    tf("*Vale* у Іспанії означає «добре, домовились».", true),
    cz("¿Cómo se ___ «ноутбук» en español?", "dice"),
    mt("Фраза → значення", [["¡Qué pena!", "шкода"], ["Todo recto", "прямо"], ["La cuenta", "рахунок"], ["¡Ánimo!", "тримайся"]]),
    cd("Вибач, я тебе не зрозумів. Можеш повторити?", "Perdona, no te he entendido. ¿Puedes repetirlo?", "Переклади іспанською"),
    cd("Зустрінемось завтра о п’ятій?", "¿Quedamos mañana a las cinco?", "Переклади іспанською"),
    cd("Чи можу я заплатити карткою?", "¿Puedo pagar con tarjeta?", "Переклади іспанською"),
    op("Склади короткий діалог у кафе: замовлення, питання про ціну, оплата карткою.", "— ¡Hola! ¿Qué te pongo?\n— Quería un café con leche y una tostada, por favor.\n— Muy bien.\n— ¿Cuánto es?\n— Son cuatro euros.\n— ¿Puedo pagar con tarjeta?\n— Claro.\n— Gracias, ¡hasta luego!")
  ] }
});
})();
