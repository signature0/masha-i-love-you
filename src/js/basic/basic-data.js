/* MISHIMA-BASIC: BASIC-mode data — banners, letters, produce, animals, numbers,
 * achievements, Masha's star letters. One JS global (the scenes precedent —
 * BASIC data is loaded by the BASIC layer, not the data-loader, so file:// boot
 * needs no fetch). Scenes are JS globals; this follows suit.
 *
 * PO decisions (locked):
 *   papushka = GRANDMA · numbers 0-1000 · stars = MISTAKE CAPS
 *   (1 = complete, 2 = <=1 mistake, 3 = flawless + scene condition) ·
 *   grammar gate = SOFT BRIDGE (BASIC never locks the story).
 *
 * Hub card colors (PO-locked): pink #FF4D8D letters · orange #FF8C42 fruit ·
 * yellow #FFD93D animals · coral #FF6B6B food · steel blue #29B6F6 garage.
 * b02 straw gold #D7A03E derived from its own plate (JJK-14); b05+ plate-derived.
 * Painted scenes per JJK plate: JJK-09 B01 · JJK-14 B02/B03 · JJK-15 B04 ·
 * JJK-02 kitchen (wave 2) · JJK-17 garage (wave 2). */
(function (global) {
  "use strict";

  // ---------- rows (the hub's fence planks) ----------
  var ROWS = [
    { id: "row1", name: "ВЕРАНДА", en: "the veranda", gate: 0 },
    { id: "row2", name: "ОГОРОД", en: "the garden", gate: 8 },
    { id: "row3", name: "ДВОР", en: "the yard", gate: 16 },
    { id: "row4", name: "ДОРОГА", en: "the road", gate: 24 }
  ];

  // ---------- banners ----------
  // wave 1 = playable (b01-b04); wave 2+ = stub cards (flat block + seal).
  var BANNERS = [
    {
      id: "b01", n: 1, row: "row1", wave: 1, game: "fall", bg: "letterpost",
      title: "Почта букв", en: "The Letter Post",
      color: "#FF4D8D", plate: "JJK-09",
      hex: ["FFF1E9", "30669B", "24321A", "9CA486", "E9E4C6"],
      bust: "masha",
      slots: [
        { id: "big", label: "БОЛЬШОЙ ЯЩИК", en: "the big box", x0: 0.06, x1: 0.48 },
        { id: "small", label: "МАЛЕНЬКИЙ ЯЩИК", en: "the small box", x0: 0.52, x1: 0.94 }
      ],
      sceneCond: { ru: "Флаг на большом ящике поднят — почта отсортирована", en: "the mailbox flag is up — the post was sorted clean" },
      starsNote: "★ 12 писем · ★★ не больше одной ошибки · ★★★ ни одной + флаг поднят",
      story: [
        { ru: "У папушки на заборе два ящика: большой и маленький.", en: "Papushka's fence has two boxes: a big one and a small one." },
        { ru: "Большая буква — в большой ящик, малая — в маленький. Маша сортировала почту с шести лет.", en: "Big letter, big box; small letter, small box. Masha has sorted the post since she was six." }
      ]
    },
    {
      id: "b02", n: 2, row: "row1", wave: 1, game: "flappy", bg: "hens",
      title: "Считаем кур", en: "Counting the Hens",
      color: "#D7A03E", plate: "JJK-14",
      hex: ["222D55", "416239", "D7A03E", "F0D9C9", "37536C"],
      bust: "dedushka",
      slots: [],
      sceneCond: { ru: "Счёт сходится — все куры на месте", en: "the count adds up — every hen is accounted for" },
      starsNote: "★ числа 0–10 · ★★ не больше одной ошибки · ★★★ ни одной + счёт сходится",
      story: [
        { ru: "Дедушка считает кур дважды: утром и вечером. Не сходится — идёт искать.", en: "Dedushka counts the hens twice: morning and evening. If the number is off, he goes looking." },
        { ru: "Маша ведёт счёт с восьми лет и знает: если пропущена одна — пропущены все.", en: "Masha has kept the count since she was eight, and she knows: if one is missing, all of them are." }
      ]
    },
    {
      id: "b03", n: 3, row: "row1", wave: 1, game: "rope", bg: "garden",
      title: "Огород папушки", en: "Papushka's Garden",
      color: "#FF8C42", plate: "JJK-14",
      hex: ["416239", "D7A03E", "F0D9C9", "63C74D", "3E8948", "265C42"],
      bust: "father",
      slots: [
        { id: "s0", label: "", en: "", x0: 0.06, x1: 0.32 },
        { id: "s1", label: "", en: "", x0: 0.37, x1: 0.63 },
        { id: "s2", label: "", en: "", x0: 0.68, x1: 0.94 }
      ],
      sceneCond: { ru: "Корзина полная — урожай собран без потерь", en: "the basket is full — nothing spilled" },
      starsNote: "★ фрукты · ★★ не больше одной ошибки · ★★★ ни одной + корзина полна",
      story: [
        { ru: "Папушка говорит, что огород — как книга: открывай грядку — читай.", en: "Papushka says the garden is like a book: open a bed, read it." },
        { ru: "Маша носит корзину, папа показывает, что растёт. „Свёкла — тяжёлая. Держи крепче.“", en: "Masha carries the basket, papa shows what grows. «Beetroot is heavy. Hold it tight.»" }
      ]
    },
    {
      id: "b04", n: 4, row: "row1", wave: 1, game: "fall", bg: "yard",
      title: "Двор дедушки", en: "Grandpa's Yard",
      color: "#FFD93D", plate: "JJK-15",
      hex: ["26334D", "C8AB1A", "FBD9B9", "3A4C6E", "141D2C"],
      bust: "dedushka",
      slots: [
        { id: "s0", label: "", en: "", x0: 0.04, x1: 0.34 },
        { id: "s1", label: "", en: "", x0: 0.36, x1: 0.66 },
        { id: "s2", label: "", en: "", x0: 0.68, x1: 0.96 }
      ],
      sceneCond: { ru: "Зорька накормлена — на земле пусто", en: "Zorka is fed — no bags on the ground" },
      starsNote: "★ 6 животных · ★★ не больше одной ошибки · ★★★ ни одной + земля чиста",
      story: [
        { ru: "У дедушки живут коза Зорька, корова и куры. Кормушки подписаны — по-русски.", en: "Grandpa keeps a goat named Zorka, a cow, and hens. The troughs are labeled — in Russian." },
        { ru: "Корма подписаны. Неправильный мешок — Зорька ест его первой.", en: "The feed bags are labeled too. The wrong bag — Zorka eats it first." }
      ]
    },
    // ---- wave 2+ stubs (title/color/plate only; scene painted in its wave) ----
    { id: "b05", n: 5, row: "row2", wave: 2, game: "fall", bg: null, title: "Кухня Нины", en: "Nina's Kitchen", color: "#FF6B6B", plate: "JJK-02", hex: ["6B4A41", "F1D3C0", "E9F4F4", "DCA9AA", "365572", "323651"], bust: null, slots: [], sceneCond: { ru: "Стол застелен к чаю", en: "the table is set for tea" }, starsNote: "", story: [] },
    { id: "b06", n: 6, row: "row2", wave: 2, game: "rope", bg: null, title: "Гараж папушки", en: "Papushka's Garage", color: "#29B6F6", plate: "JJK-17", hex: ["282D3F", "C7383C", "DD969A", "F3CAAC", "814E31", "2C352B"], bust: null, slots: [], sceneCond: { ru: "Фара загорелась", en: "the headlight comes on" }, starsNote: "", story: [] },
    { id: "b07", n: 7, row: "row2", wave: 2, game: "flappy", bg: null, title: "Цветы и краски", en: "Flowers and Paints", color: "#CA910D", plate: "JJK-13", hex: ["9B3284", "110970", "1DA4AC", "D8CDAB", "CA910D", "00646F"], bust: null, slots: [], sceneCond: { ru: "Забор покрашен", en: "the fence is repainted" }, starsNote: "", story: [] },
    { id: "b08", n: 8, row: "row2", wave: 2, game: "memory", bg: null, title: "Семейное фото", en: "The Family Photo", color: "#C8A092", plate: "JJK-12", hex: ["C8A092", "FAD7BB", "F5F5F5", "A9964F", "293134"], bust: null, slots: [], sceneCond: { ru: "Ни одна карточка не потеряна", en: "no flips wasted" }, starsNote: "", story: [] },
    { id: "b09", n: 9, row: "row3", wave: 3, game: "fall", bg: null, title: "Дом у пруда", en: "The House by the Pond", color: "#93824A", plate: "JJK-06", hex: ["273333", "CDC1B5", "4D442B", "23284E", "563E55", "93824A"], bust: null, slots: [], sceneCond: { ru: "Кот сел точно под стол", en: "the cat lands under the table exactly once" }, starsNote: "", story: [] },
    { id: "b10", n: 10, row: "row3", wave: 3, game: "crossy", bg: null, title: "Дорога на дачу", en: "The Road to the Dacha", color: "#7E57C2", plate: "JJK-05", hex: ["212832", "3F4659", "8592A7", "EEEFEA"], bust: null, slots: [], sceneCond: { ru: "Дорога пройдена до ворот", en: "the gate is reached" }, starsNote: "", story: [] },
    { id: "b11", n: 11, row: "row3", wave: 3, game: "fall", bg: null, title: "Четыре сезона", en: "Four Seasons", color: "#4FC3F7", plate: "JJK-08", hex: ["BACCCF", "272633", "DCD3C9", "6B6F6F", "25345A"], bust: null, slots: [], sceneCond: { ru: "Все четыре оттенка пережиты", en: "all four tint flips survived in one run" }, starsNote: "", story: [] },
    { id: "b12", n: 12, row: "row3", wave: 3, game: "fall", bg: null, title: "Холодильник", en: "The Fridge", color: "#7F5977", plate: "JJK-03", hex: ["7F5977", "373A3F", "BABABA", "2F3547", "EED0BB"], bust: null, slots: [], sceneCond: { ru: "Стрелка встала на свой магнит", en: "the arrow lands on the right magnet" }, starsNote: "", story: [] },
    { id: "b13", n: 13, row: "row4", wave: 3, game: "fall", bg: null, title: "Магазин у дороги", en: "The Village Shop", color: "#66BB6A", plate: "JJK-11", hex: ["CD915C", "956959", "F3DFE2", "515390", "B69A6E", "F0E7E5"], bust: null, slots: [], sceneCond: { ru: "Сдача точная", en: "exact change given" }, starsNote: "", story: [] },
    { id: "b14", n: 14, row: "row4", wave: 3, game: "rope", bg: null, title: "Верёвка и бельё", en: "The Clothesline", color: "#EBBF9E", plate: "JJK-07", hex: ["EBBF9E", "CA9688", "F3F3F3", "223148"], bust: null, slots: [], sceneCond: { ru: "Ветер унёс только то, что должен", en: "the basket took only what the wind took" }, starsNote: "", story: [] },
    { id: "b15", n: 15, row: "row4", wave: 3, game: "fall", bg: null, title: "Приезд", en: "The Arrival", color: "#BD4F4F", plate: "JJK-16", hex: ["F2F0E2", "415F78", "FFD3B9", "E6B1A7", "BD4F4F", "272420"], bust: null, slots: [], sceneCond: { ru: "Вся семья перешла ворота", en: "the whole family crosses the gate" }, starsNote: "", story: [] },
    { id: "b16", n: 16, row: "row4", wave: 4, game: "stack", bg: null, title: "Банки с огурцами", en: "Jars of Pickles", color: "#A9964F", plate: "JJK-12", hex: ["C8A092", "FAD7BB", "F5F5F5", "A9964F", "293134"], bust: null, slots: [], sceneCond: { ru: "Счёт сошёлся в обе стороны", en: "the count-back round closed" }, starsNote: "", story: [] },
    { id: "b17", n: 17, row: "row4", wave: 4, game: "memory", bg: null, title: "Школа и работа", en: "School and Work", color: "#515390", plate: "JJK-11", hex: ["CD915C", "956959", "F3DFE2", "515390", "B69A6E", "F0E7E5"], bust: null, slots: [], sceneCond: { ru: "Все карточки на месте", en: "every card in its place" }, starsNote: "", story: [] },
    { id: "b18", n: 18, row: "row4", wave: 4, game: "fall", bg: null, title: "Телефон", en: "The Phone", color: "#45B0D2", plate: "JJK-18", hex: ["27254C", "564A94", "9B8AB4", "F2ECF8", "45B0D2", "1F232F"], bust: null, slots: [], sceneCond: { ru: "Все сообщения отправлены", en: "every message sent" }, starsNote: "", story: [] }
  ];

  // ---------- B01: the 33 letters (alphabetical; names for TTS) ----------
  var LETTERS = [
    { up: "А", low: "а", name: "а" }, { up: "Б", low: "б", name: "бэ" },
    { up: "В", low: "в", name: "вэ" }, { up: "Г", low: "г", name: "гэ" },
    { up: "Д", low: "д", name: "дэ" }, { up: "Е", low: "е", name: "е" },
    { up: "Ё", low: "ё", name: "ё" }, { up: "Ж", low: "ж", name: "жэ" },
    { up: "З", low: "з", name: "зэ" }, { up: "И", low: "и", name: "и" },
    { up: "Й", low: "й", name: "и краткое" }, { up: "К", low: "к", name: "ка" },
    { up: "Л", low: "л", name: "эл" }, { up: "М", low: "м", name: "эм" },
    { up: "Н", low: "н", name: "эн" }, { up: "О", low: "о", name: "о" },
    { up: "П", low: "п", name: "пэ" }, { up: "Р", low: "р", name: "эр" },
    { up: "С", low: "с", name: "эс" }, { up: "Т", low: "т", name: "тэ" },
    { up: "У", low: "у", name: "у" }, { up: "Ф", low: "ф", name: "эф" },
    { up: "Х", low: "х", name: "ха" }, { up: "Ц", low: "ц", name: "цэ" },
    { up: "Ч", low: "ч", name: "че" }, { up: "Ш", low: "ш", name: "ша" },
    { up: "Щ", low: "щ", name: "ща" }, { up: "Ъ", low: "ъ", name: "твёрдый знак" },
    { up: "Ы", low: "ы", name: "ы" }, { up: "Ь", low: "ь", name: "мягкий знак" },
    { up: "Э", low: "э", name: "э" }, { up: "Ю", low: "ю", name: "ю" },
    { up: "Я", low: "я", name: "я" }
  ];
  var VOWELS = ["а", "е", "ё", "и", "о", "у", "ы", "э", "ю", "я"];

  // ---------- B03: produce — 12 fruits + 12 vegetables ----------
  var PRODUCE = [
    { id: "apple", ru: "яблоко", en: "apple", cat: "fruit", icon: "ic-apple" },
    { id: "pear", ru: "груша", en: "pear", cat: "fruit", icon: "ic-pear" },
    { id: "plum", ru: "слива", en: "plum", cat: "fruit", icon: "ic-plum" },
    { id: "apricot", ru: "абрикос", en: "apricot", cat: "fruit", icon: "ic-apricot" },
    { id: "cherry", ru: "вишня", en: "cherry", cat: "fruit", icon: "ic-cherry" },
    { id: "strawberry", ru: "клубника", en: "strawberry", cat: "fruit", icon: "ic-strawberry" },
    { id: "raspberry", ru: "малина", en: "raspberry", cat: "fruit", icon: "ic-raspberry" },
    { id: "currant", ru: "смородина", en: "currant", cat: "fruit", icon: "ic-currant" },
    { id: "gooseberry", ru: "крыжовник", en: "gooseberry", cat: "fruit", icon: "ic-gooseberry" },
    { id: "peach", ru: "персик", en: "peach", cat: "fruit", icon: "ic-peach" },
    { id: "watermelon", ru: "арбуз", en: "watermelon", cat: "fruit", icon: "ic-watermelon" },
    { id: "melon", ru: "дыня", en: "melon", cat: "fruit", icon: "ic-melon" },
    { id: "cucumber", ru: "огурец", en: "cucumber", cat: "veg", icon: "ic-cucumber" },
    { id: "tomato", ru: "помидор", en: "tomato", cat: "veg", icon: "ic-tomato" },
    { id: "carrot", ru: "морковь", en: "carrot", cat: "veg", icon: "ic-carrot" },
    { id: "beet", ru: "свёкла", en: "beetroot", cat: "veg", icon: "ic-beet" },
    { id: "cabbage", ru: "капуста", en: "cabbage", cat: "veg", icon: "ic-cabbage" },
    { id: "onion", ru: "лук", en: "onion", cat: "veg", icon: "ic-onion" },
    { id: "potato", ru: "картофель", en: "potato", cat: "veg", icon: "ic-potato" },
    { id: "zucchini", ru: "кабачок", en: "zucchini", cat: "veg", icon: "ic-zucchini" },
    { id: "pumpkin", ru: "тыква", en: "pumpkin", cat: "veg", icon: "ic-pumpkin" },
    { id: "peas", ru: "горошек", en: "peas", cat: "veg", icon: "ic-peas" },
    { id: "radish", ru: "редис", en: "radish", cat: "veg", icon: "ic-radish" },
    { id: "eggplant", ru: "баклажан", en: "eggplant", cat: "veg", icon: "ic-eggplant" }
  ];

  // ---------- B04: animals ----------
  var ANIMALS = [
    { id: "hen", ru: "курица", en: "hen", icon: "an-hen" },
    { id: "rooster", ru: "петух", en: "rooster", icon: "an-rooster" },
    { id: "goat", ru: "коза", en: "goat", icon: "an-goat" },
    { id: "cow", ru: "корова", en: "cow", icon: "an-cow" },
    { id: "duck", ru: "утка", en: "duck", icon: "an-duck" },
    { id: "goose", ru: "гусь", en: "goose", icon: "an-goose" }
  ];

  // ---------- B02: numbers 0-1000 (PO-locked range) ----------
  var NUMBERS = {
    sittings: [
      { id: "n0-10", label: "0–10", min: 0, max: 10, rounds: 8, formats: ["dots", "word"] },
      { id: "n0-100", label: "0–100", min: 0, max: 100, rounds: 8, formats: ["digit", "word"] },
      { id: "n0-1000", label: "0–1000", min: 0, max: 1000, rounds: 8, formats: ["word", "digit"] }
    ],
    units: ["ноль", "один", "два", "три", "четыре", "пять", "шесть", "семь", "восемь", "девять"],
    teens: ["десять", "одиннадцать", "двенадцать", "тринадцать", "четырнадцать", "пятнадцать", "шестнадцать", "семнадцать", "восемнадцать", "девятнадцать"],
    tens: ["", "десять", "двадцать", "тридцать", "сорок", "пятьдесят", "шестьдесят", "семьдесят", "восемьдесят", "девяносто"],
    hundreds: ["", "сто", "двести", "триста", "четыреста", "пятьсот", "шестьсот", "семьсот", "восемьсот", "девятьсот"],
    thousand: "тысяча"
  };

  // ---------- achievements — the father's log (RESEARCH §4.4) ----------
  var ACHIEVEMENTS = [
    { id: "first-batch", ru: "Первая партия", en: "The first batch", cond: "clear any banner", banner: null,
      line: { ru: "Первая партия принята. Дальше — по счёту.", en: "The first batch is accepted. From here, on the count." } },
    { id: "no-deviations", ru: "Без отклонений", en: "No deviations", cond: "any banner at ★★★", banner: null,
      line: { ru: "Без отклонений. Такое бывает редко — записываю отдельно.", en: "No deviations. Rare enough to be filed separately." } },
    { id: "boxes-in-place", ru: "Ящики на месте", en: "Boxes in place", cond: "B01 cleared", banner: "b01",
      line: { ru: "Ящики на месте. Большая буква — в большой ящик.", en: "Boxes in place. Big letter, big box." } },
    { id: "count-adds-up", ru: "Счёт сходится", en: "The count adds up", cond: "B02 cleared", banner: "b02",
      line: { ru: "Счёт сходится дважды: утром и вечером.", en: "The count adds up twice: morning and evening." } },
    { id: "harvest", ru: "Урожай", en: "The harvest", cond: "B03 cleared", banner: "b03",
      line: { ru: "Урожай собран. Свёкла — тяжёлая, держал крепче.", en: "The harvest is in. Beetroot is heavy — she held it tighter." } },
    { id: "zorka-fed", ru: "Зорька накормлена", en: "Zorka is fed", cond: "B04 cleared", banner: "b04",
      line: { ru: "Зорька накормлена первой, как всегда.", en: "Zorka is fed first, as always." } },
    { id: "tasty", ru: "Вкусно", en: "Tasty", cond: "B05 cleared", banner: "b05",
      line: { ru: "Вкусно. Полка не ошибается.", en: "Tasty. The shelf doesn't err." } },
    { id: "under-the-hood", ru: "Под капотом", en: "Under the hood", cond: "B06 cleared", banner: "b06",
      line: { ru: "Под капотом чисто. Ключ на восемь найден.", en: "Under the hood is clean. The eighteen was found." } },
    { id: "tea-break", ru: "Чайный перерыв", en: "Tea break", cond: "survive 3 mistakes without restarting", banner: null,
      line: { ru: "Три ошибки — чайный перерыв, не провал. Так устроено.", en: "Three mistakes is a tea break, not a failure. That is how it is built." } },
    { id: "five-stars", ru: "Пять звёзд", en: "Five stars", cond: "5★ total → Masha's letter #2", banner: null,
      line: { ru: "Пять звёзд. Маша написала второе письмо.", en: "Five stars. Masha wrote the second letter." } },
    { id: "twelve-stars", ru: "Двенадцать звёзд", en: "Twelve stars", cond: "12★ total → row 2 opens", banner: null,
      line: { ru: "Двенадцать звёзд. Вторая грядка открыта.", en: "Twelve stars. The second bed is open." } },
    { id: "retest", ru: "Повторный контроль", en: "Retest", cond: "replay any banner and improve its stars", banner: null,
      line: { ru: "Повторный контроль пройден — звёзд стало больше.", en: "Retest passed — more stars than last time." } },
    { id: "dacha-hand", ru: "Дачник", en: "The dacha hand", cond: "all of row 1 cleared", banner: null,
      line: { ru: "Веранда закрыта вся. Дачник.", en: "The veranda is closed in full. A dacha hand." } },
    { id: "golden-egg", ru: "Золотое яйцо", en: "The golden egg", cond: "a row group fully three-starred", banner: null,
      line: { ru: "Золотое яйцо. Вся грядка — без единого отклонения.", en: "The golden egg. The whole bed, without a single deviation." } },
    { id: "acceptance", ru: "Приёмка", en: "Acceptance", cond: "all BASIC banners cleared → grammar mode reachable", banner: null,
      line: { ru: "Приёмка. Мост мягкий: протокол был открыт всегда.", en: "Acceptance. The bridge is soft: the protocol was always open." } }
  ];

  // ---------- Masha's star letters (RESEARCH §4.5: 5★ / 12★ / 24★) ----------
  var MASHA_LETTERS = [
    {
      id: "basic-5", at: 5,
      ru: "Здравствуй. Я дописала до второй страницы. Почта отсортирована, куры пересчитаны. У папушки свёкла тяжёлая — я держала крепче. Пишу тебе из веранды. Твоя Маша. (P.S. перечитай, пожалуйста: „держала“ — я проверила дважды.)",
      en: "Hello. I have written to the second page. The post is sorted, the hens are counted. Papushka's beetroot is heavy — I held it tighter. I am writing to you from the veranda. Your Masha. (P.S. please read it twice: «derzhala» — I checked twice.)"
    },
    {
      id: "basic-12", at: 12,
      ru: "Это уже не письмо, а отчёт. Двенадцать звёзд. Дедушка говорит: если пропущена одна — пропущены все, но я пересчитала трижды и все на месте. Значит, я считать умею. Открой вторую грядку — там Нина ждёт.",
      en: "This is no longer a letter, it is a report. Twelve stars. Dedushka says: if one is missing, all are missing — but I counted three times and everyone is here. So I can count. Open the second bed — Nina is waiting there."
    },
    {
      id: "basic-24", at: 24,
      ru: "Двадцать четыре. Я перестала считать звёзды и стала считать дни. На веранде пахнет урожаем, во дворе — Зорькой. Приезжай. Здесь всё на своих местах: ящики, кормушки, слова. Даже ты — на своём месте.",
      en: "Twenty-four. I stopped counting stars and started counting days. The veranda smells of harvest, the yard of Zorka. Come visit. Everything is in its place here: the boxes, the troughs, the words. Even you — in your place."
    }
  ];

  global.PADEZH_BASIC = {
    ROWS: ROWS,
    BANNERS: BANNERS,
    LETTERS: LETTERS,
    VOWELS: VOWELS,
    PRODUCE: PRODUCE,
    ANIMALS: ANIMALS,
    NUMBERS: NUMBERS,
    ACHIEVEMENTS: ACHIEVEMENTS,
    MASHA_LETTERS: MASHA_LETTERS
  };
})(typeof window !== "undefined" ? window : globalThis);