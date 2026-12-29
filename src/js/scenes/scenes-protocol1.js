/* MISHIMA-STORY · scenes/protocol1 — Protocol №1 «Прошедшее время».
 * The pre-round opening (≤4 lines, the father's protocol register), the two
 * verdict scenes (pass / interrupt), and the slice closing. Event-keyed lines
 * (the father's log during play) live in scenes-flow.js → eventLines.
 * Interstitial budget: ≤10 lines per protocol boundary — opening 4, verdicts 6/5. */
(function (global) {
  "use strict";
  var S = global.PADEZH_SCENES = global.PADEZH_SCENES || { scenes: {} };

  // Pre-round opening — the father as operator; he logs everything.
  S.scenes["p1-open"] = {
    id: "p1-open",
    act: 1,
    title: "Протокол №1 — начало",
    titleEn: "Protocol №1 — opening",
    review_status: "NEEDS HUMAN REVIEW",
    beats: [
      { sp: "father", pt: "father", bg: "terminal", rev: 1,
        ru: "Протокол первый. Время — прошедшее. Темп подачи — по уровню. Накопление — по пределу.",
        en: "Protocol one. Tense — past. Feed tempo — by level. Accumulation — by the limit." },
      { sp: "father", pt: "father", bg: "terminal", rev: 1,
        ru: "Отклонения я записываю. Записей не бойся.",
        en: "I log the deviations. Don't fear the entries." },
      { sp: "masha", pt: "masha", bg: "terminal", rev: 1,
        ru: "Смотри на окончание.",
        en: "Watch the ending." },
      { sp: "father", pt: "father", bg: "terminal", rev: 1,
        ru: "Начинаем подачу.",
        en: "Beginning the feed." }
    ]
  };

  // Verdict A — the protocol passed (target clears reached).
  S.scenes["verdict-pass"] = {
    id: "verdict-pass",
    act: 1,
    title: "Протокол №1 — принято",
    titleEn: "Protocol №1 — accepted",
    review_status: "NEEDS HUMAN REVIEW",
    beats: [
      { type: "stamp", word: "ПРИНЯТО", en: "accepted", rev: 1 },
      { sp: "father", pt: "father", bg: "terminal", rev: 1,
        ru: "Протокол первый — принят. Отклонения занесены. Повторный контроль — по расписанию машины.",
        en: "Protocol one — accepted. Deviations logged. Retest — by the machine's schedule." },
      { sp: "masha", pt: "masha", bg: "terminal", rev: 1,
        ru: "Видишь? Я говорила, что он сможет.",
        en: "See? I said he could." },
      { sp: "father", pt: "father", bg: "terminal", rev: 1,
        ru: "Старание — не оценка. Но запись есть запись.",
        en: "Effort is not a grade. But an entry is an entry." },
      // Masha's note — the correspondent role; collectible №1.
      { type: "letter", letter: "letter-1", rev: 1 },
      { sp: "narrator", bg: "terminal", rev: 1,
        ru: "Письмо №1 — в галерее. Журнал открыт: записи, адреса, протоколы.",
        en: "Letter No. 1 — in the gallery. The journal is open: entries, addresses, protocols." }
    ]
  };

  // Verdict B — the protocol interrupted (pile-out). No punishment: tea,
  // and the retest schedule (the SR memory) keeps the weak verbs warm.
  S.scenes["verdict-interrupt"] = {
    id: "verdict-interrupt",
    act: 1,
    title: "Протокол №1 — прерван",
    titleEn: "Protocol №1 — interrupted",
    review_status: "NEEDS HUMAN REVIEW",
    beats: [
      { type: "stamp", word: "ПРЕРВАНО", en: "interrupted", rev: 1 },
      { sp: "father", pt: "father", bg: "terminal", rev: 1,
        ru: "Протокол прерван.",
        en: "Protocol interrupted." },
      { sp: "masha", pt: "masha", bg: "terminal", rev: 1,
        ru: "Чай? Папа не смотрит. Это нормально.",
        en: "Tea? Papa isn't watching. It's all right." },
      { sp: "father", pt: "father", bg: "terminal", rev: 1,
        ru: "Машина помнит. Слабые глаголы вернутся — это и есть повторный контроль.",
        en: "The machine remembers. The weak verbs will return — that is the retest." },
      { sp: "narrator", bg: "terminal", rev: 1,
        ru: "Тест продолжается. Память — при нём.",
        en: "The test continues. The memory comes with it." }
    ]
  };

  // Slice closing — Gate 1 ends here; Acts II–III are data additions later.
  S.scenes.closing = {
    id: "closing",
    act: 1,
    title: "Конец первого протокола",
    titleEn: "End of the first protocol",
    review_status: "NEEDS HUMAN REVIEW",
    beats: [
      { sp: "narrator", bg: "terminal", rev: 1,
        ru: "Конец первого протокола. Акты второй и третий — впереди.",
        en: "End of the first protocol. Acts two and three lie ahead." },
      { sp: "narrator", bg: "terminal", rev: 1, cond: "letter-1",
        ru: "Открой журнал. Там — записи отца, адрес «испытуемый» и письмо №1.",
        en: "Open the journal. There — the father's entries, the address “the examinee”, and letter No. 1." }
    ]
  };
})(typeof window !== "undefined" ? window : globalThis);