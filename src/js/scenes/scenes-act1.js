/* MISHIMA-STORY · scenes/act1 — «Условие» (The Condition) + the tutorial.
 * Act I: the rooftop proposal (Masha answers before he finishes), the father
 * arrives from Moscow, the condition — speak Russian, not translate — and the
 * protocol terminal comes out of the folio. The address record opens:
 * «испытуемый». Tutorial = Masha's whispers: three capped tip lines.
 * Grammar-lesson lines speak ONLY through forms verified in level data
 * (-ть / -л / -ла / -ло / -ли, читать → чита- — the shipped tips panel). */
(function (global) {
  "use strict";
  var S = global.PADEZH_SCENES = global.PADEZH_SCENES || { scenes: {} };

  S.scenes.act1 = {
    id: "act1",
    act: 1,
    title: "Условие",
    titleEn: "The condition",
    review_status: "NEEDS HUMAN REVIEW",
    beats: [
      { sp: "narrator", bg: "rooftop", rev: 1,
        ru: "Крыша. Мазен репетировал речь неделю.",
        en: "The rooftop. Mazen had rehearsed the speech for a week." },
      { sp: "mazen", pt: "mazen", bg: "rooftop", rev: 1,
        ru: "Маша, я хочу сказать…",
        en: "Masha, I want to say…" },
      // She answers before he finishes — she was never in doubt about him.
      { sp: "masha", pt: "masha", bg: "rooftop", rev: 1,
        ru: "Я уже согласилась.",
        en: "I've already said yes." },
      { sp: "narrator", bg: "rooftop", rev: 1,
        ru: "Пять дней спустя. Самолёт Москва — Дубай. Виктор Павлович Соколов приехал на неделю.",
        en: "Five days later. Flight Moscow — Dubai. Viktor Pavlovich Sokolov arrived for a week." },
      { sp: "narrator", bg: "hotel", rev: 1,
        ru: "Номер в отеле. Ужин. Отец читает меню молча, потом — читает Мазена.",
        en: "A hotel suite. Dinner. The father reads the menu in silence, then reads Mazen." },
      { sp: "father", pt: "father", bg: "hotel", rev: 1,
        ru: "Тридцать лет я подписывал испытательные стенды. Завод, двигатели, приёмка. Всё — по протоколу.",
        en: "Thirty years I signed off test stands. Plants, engines, acceptance. Everything — by the protocol." },
      { sp: "father", pt: "father", bg: "hotel", rev: 1,
        ru: "У меня для тебя условие. Говорить по-русски. Не переводить — говорить.",
        en: "I have a condition for you. Speak Russian. Not translate — speak." },
      { sp: "masha", pt: "masha", bg: "hotel", rev: 1,
        ru: "Пап, он уже говорит…",
        en: "Papa, he already speaks…" },
      // The diegetic justification of the whole game:
      { sp: "father", pt: "father", bg: "hotel", rev: 1,
        ru: "Говорить — не переводить. Начнём с прошедшего времени. Прошедшее время — время сделанного. Человек измеряется делами.",
        en: "Speak, not translate. We'll start with the past tense. The past tense is the tense of what is done. A man is measured by his deeds." },
      { sp: "narrator", bg: "terminal", rev: 1,
        ru: "Отец достал из папки терминал. Экран. Дорожки. Кнопки.",
        en: "The father took a terminal out of the folio. A screen. Lanes. Buttons." },
      { sp: "father", pt: "father", bg: "terminal", rev: 1,
        ru: "Протокол первый. Прошедшее время. По роду и по числу.",
        en: "Protocol one. The past tense. By gender and by number." },
      // The address ladder opens — «испытуемый» (the journal is the meter).
      { sp: "father", pt: "father", bg: "terminal", rev: 1, set: { address: "ispymuemy" },
        ru: "Испытуемый, садитесь.",
        en: "Examinee, sit down." },
      { sp: "narrator", bg: "terminal", rev: 1,
        ru: "Журнал открыт. Первая запись: «испытуемый».",
        en: "The journal is open. First entry: “the examinee”." },
      { type: "title", big: "УСЛОВИЕ", sub: "Акт I", subEn: "act I — the condition", rev: 1 }
    ]
  };

  // Masha's whispers — the three capped tip lines (coach role). The tip counter
  // feeds the journal and the clean-ending check.
  S.scenes.tutorial = {
    id: "tutorial",
    act: 1,
    title: "Шёпот",
    titleEn: "Whispers",
    review_status: "NEEDS HUMAN REVIEW",
    beats: [
      { sp: "narrator", bg: "terminal", rev: 1,
        ru: "Маша садится рядом. Говорит тихо — только для него.",
        en: "Masha sits down beside him. She speaks quietly — only for him." },
      { sp: "masha", pt: "masha", bg: "terminal", rev: 1, tip: 1,
        ru: "Шаг первый. Убери -ть — получишь основу. Читать → чита-.",
        en: "Step one. Drop -ть to get the stem: читать → чита-" },
      { sp: "masha", pt: "masha", bg: "terminal", rev: 1, tip: 1,
        ru: "Шаг второй. Окончание = род + число: он -л · она -ла · оно -ло · они -ли.",
        en: "Step two. Ending = gender + number: -л / -ла / -ло / -ли" },
      { sp: "masha", pt: "masha", bg: "terminal", rev: 1, tip: 1,
        ru: "Шаг третий. Смотри на окончание блока — и веди его к дорожке с таким же окончанием.",
        en: "Step three. Watch the block's ending — steer it to the lane with the same ending." },
      { sp: "masha", pt: "masha", bg: "terminal", rev: 1,
        ru: "Три подсказки. Больше не будет — папа смотрит.",
        en: "Three hints. No more — papa is watching." }
    ]
  };
})(typeof window !== "undefined" ? window : globalThis);