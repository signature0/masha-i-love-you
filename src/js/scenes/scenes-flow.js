/* MISHIMA-STORY · scenes/flow — the registry that ties the scenes together.
 * flow: the scene order. A string = a scene id; a number = begin that protocol
 * (its open scene plays first, then the board goes live; the verdict scene and
 * the after-scene hang off the protocol entry). Adding a protocol later =
 * level JSON + scene data + one registry entry. DATA, NOT CODE.
 *
 * eventLines: the father is the event-bus audience — each engine event maps to
 * a capped log line rendered by the story layer's onEvent subscriber (NOT the
 * drained queue). every = fires on the Nth event; cooldown = seconds between
 * fires; once = once per protocol run; when="froze" = only when the freeze
 * charge actually spent (streakFrozen with froze:true).
 * review_status: NEEDS HUMAN REVIEW per proposal §1.7 — the spot-check list
 * (tools/gen-spotcheck.mjs → src/data/dialogue-spot-check.md) is the sign-off
 * instrument; nothing here is authority until a native speaker signs it. */
(function (global) {
  "use strict";

  global.PADEZH_SCENES_FLOW = {
    review_status: "NEEDS HUMAN REVIEW",

    // Gate 1 slice: title → prologue → Act I → tutorial → Protocol №1.
    // Protocols №2–№4 append here later (data, not code).
    flow: ["title", "prologue", "act1", "tutorial", 1],

    speakers: {
      father:   { name: "ВИКТОР ПАВЛОВИЧ", en: "Viktor Pavlovich", portrait: "father" },
      masha:    { name: "МАША",            en: "Masha",            portrait: "masha" },
      mazen:    { name: "МАЗЕН",           en: "Mazen",            portrait: "mazen" },
      narrator: { name: "",                en: "",                 portrait: null }
    },

    protocols: {
      "1": {
        num: 1,
        act: 1,
        title: "Прошедшее время",
        titleEn: "Past tense by gender and number",
        dataFile: "data/level1-past-tense.json",
        target: { clears: 10 },          // correct drops that close the protocol
        open: "p1-open",                 // pre-round scene (≤4 lines)
        verdictPass: "verdict-pass",
        verdictInterrupt: "verdict-interrupt",
        after: "closing",                // scene after a pass verdict
        letter: "letter-1"               // Masha's note, collected on pass
      }
    },

    letters: {
      "letter-1": {
        from: "Маша",
        ru: "Мазен. Папа сказал «принято». Я записала тоже — в свой журнал. Учись. Приходи ещё. — М.",
        en: "Mazen. Papa said “accepted”. I wrote it down too — in my journal. Learn. Come again. — M."
      }
    },

    // The father's event-bus audience (proposal §2.2) — every line verbatim
    // from the proposal unless noted; all flagged for human review.
    eventLines: {
      answerCorrect:  { sp: "father", ru: "Записано.",                    en: "Logged.",                    every: 7 },
      answerWrong:    { sp: "father", ru: "Отклонение.",                  en: "Deviation.",                 every: 3 },
      wrongFirst:     { sp: "masha",  ru: "Ничего. Я тоже ошибалась.",    en: "It's all right. I made mistakes too.", once: true },
      mistakeCleared: { sp: "father", ru: "Коррекция принята.",           en: "Correction accepted.",       every: 2 },
      rowCleared:     { sp: "father", ru: "Непрерывно. Принято.",         en: "Continuous. Accepted.",      cooldown: 45 },
      streakFrozen:   { sp: "father", ru: "Поправка. Занесём.",           en: "Amendment. We'll log it.",   cooldown: 30, when: "froze" },
      levelUp:        { sp: "father", ru: "Темп: выше.",                  en: "Tempo: higher.",             cooldown: 25 },
      restart:        { sp: "father", ru: "Начинаем сначала.",            en: "We begin again.",            once: true }
    },

    endings: [
      { id: "priato", ru: "ПРИЯТО",       en: "accepted — the tu switch" },
      { id: "eshio",  ru: "ЕЩЁ",          en: "not yet — a warm retest" },
      { id: "clean",  ru: "БЕЗ ПОДСКАЗОК", en: "the clean protocol — true ending" }
    ]
  };
})(typeof window !== "undefined" ? window : globalThis);