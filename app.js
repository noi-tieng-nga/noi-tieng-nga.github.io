"use strict";
/* ========== helpers ========== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (a, n) => shuffle(a).slice(0, n);
const DAY = 864e5;
const dayStr = t => { const d = new Date(t); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); };
const today = () => dayStr(Date.now());
const norm = s => String(s).toLowerCase().replace(/\u0301/g, "").replace(/ё/g, "е").replace(/[.,!?;:«»"()—–…]/g, " ").replace(/\s+/g, " ").trim();

/* ========== course data ========== */
// Строка курса: «русский с ударением|как прочитать|по-вьетнамски». В ключе памяти ударений нет: поправили ударение, а прогресс цел.
const mkItem = (t, u) => s => { const [ru, hint, vi] = s.split("|"); return { k: t + ":" + norm(ru), t, ru, hint, vi, u }; };
function storyOf(id) {
  const st = STORIES[id];
  return st ? {
    title: st.title,
    lines: st.lines.map(s => { const [who, ru, hint, vi] = s.split("|"); return { who, ru, hint, vi }; }),
    qs: st.q.map(s => { const [q, a, w] = s.split("|"); return { q, a, wrong: w.split(" / ") }; })
  } : null;
}
const UNITS = COURSE.map((u, n) => ({
  ...u, n,
  words: u.words.map(mkItem("w", u.id)),
  phrases: u.phrases.map(mkItem("p", u.id)),
  gaps: (u.gaps || []).map(s => { const [q, a, w, vi] = s.split("|"); return { q, a, wrong: w.split(","), vi }; }),
  story: storyOf(u.id),
  // буквы: ch — «Вв», snd — как звучит, wrong — с чем её путают; пример и слова для чтения в повторение не идут
  letters: u.letters ? { h: u.letters.h, t: u.letters.t, list: u.letters.list.map(s => { const [ch, snd, w, ru, hint, vi] = s.split("|"); return { ch: ch[0] + " " + ch[1], snd, wrong: w.split(","), ru, hint, vi }; }), read: u.letters.read.map(s => { const [ru, hint, vi] = s.split("|"); return { ru, hint, vi }; }) } : null
}));
const UNIT = Object.fromEntries(UNITS.map(u => [u.id, u]));
const ITEMS = new Map();
UNITS.forEach(u => [...u.words, ...u.phrases].forEach(it => { if (!ITEMS.has(it.k)) ITEMS.set(it.k, it); }));
const ALL_WORDS = [...ITEMS.values()].filter(i => i.t === "w");
const ALL_PHRASES = [...ITEMS.values()].filter(i => i.t === "p");

// Урок короткий: пять фраз или пять слов. Тема идёт так: фразы, буквы, слова, фразы, слова, диалог с ролью
const PART = 5;
function lessonsOf(u) {
  const cut = (list, kind, name) => Array.from({ length: Math.ceil(list.length / PART) }, (_, i) => ({ id: `${u.id}-${kind[0]}${i + 1}`, kind, title: T(name, i + 1), u, items: list.slice(i * PART, (i + 1) * PART), first: !i }));
  const p = cut(u.phrases, "phrases", "Фразы {0}"), w = cut(u.words, "words", "Слова {0}"), out = [];
  for (let i = 0; i < Math.max(p.length, w.length); i++) out.push(...[p[i], !i && u.letters && { id: u.id + "-l1", kind: "letters", title: T("Буквы"), u }, w[i]].filter(Boolean));
  if (u.story) out.push({ id: u.id + "-d", kind: "story", title: T("Диалог"), u });
  return out;
}
UNITS.forEach(u => { u.lessons = lessonsOf(u); });
const LESSONS = UNITS.flatMap(u => u.lessons);
const LESSON = Object.fromEntries(LESSONS.map(l => [l.id, l]));

/* ========== users & state ========== */
// Профиль человек создаёт сам, без регистрации. Имя и прогресс лежат только на этом телефоне и никуда не уходят
const PEOPLE = {}, PEOPLE_KEY = "r1_people", ME_KEY = "r1_me";
const DEF = { done: {}, srs: {}, xp: 0, streak: 0, best: 0, lastDay: "", day: "", dayXp: 0, goal: 30, rate: 0.9, voice: "",
  auto: true, sound: true, speakEx: true, unlockAll: false, seenIntro: false, tab: "home", open: "", updatedAt: 0,
  newDay: "", newIds: [], newPerDay: 2 };
const fresh = () => JSON.parse(JSON.stringify(DEF));
let ME = null, S = fresh();
const lsGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
const lsDel = k => { try { localStorage.removeItem(k); } catch (e) {} };
const cleanName = s => String(s || "").replace(/[<>&"'`]/g, "").replace(/\s+/g, " ").trim().slice(0, 20);
const keepPeople = () => lsSet(PEOPLE_KEY, JSON.stringify(PEOPLE));
try { Object.entries(JSON.parse(lsGet(PEOPLE_KEY) || "{}")).forEach(([k, p]) => { if (/^u\d+$/.test(k) && p && cleanName(p.name)) PEOPLE[k] = { name: cleanName(p.name), f: !!p.f }; }); } catch (e) {}
const stateKey = () => "r1_state:" + ME;
const revive = raw => Object.assign(fresh(), raw);
function load() {
  try { const raw = lsGet(stateKey()); if (raw) return revive(JSON.parse(raw)); } catch (e) {}
  return fresh();
}
function save() { S.updatedAt = Date.now(); lsSet(stateKey(), JSON.stringify(S)); }

function streakNow() {
  if (!S.lastDay) return 0;
  return (S.lastDay === today() || S.lastDay === dayStr(Date.now() - DAY)) ? S.streak : 0;
}
const dayXp = () => S.day === today() ? S.dayXp : 0;
function addXp(n) {
  const t = today();
  if (S.day !== t) { S.day = t; S.dayXp = 0; }
  S.dayXp += n; S.xp += n;
  if (S.lastDay !== t) { S.streak = S.lastDay === dayStr(Date.now() - DAY) ? S.streak + 1 : 1; S.lastDay = t; }
  S.best = Math.max(S.best || 0, S.streak);
  save();
}

/* ========== spaced repetition ========== */
const STEPS = [1, 3, 7, 16, 35, 80, 180];
function seed(items) { items.forEach(it => { if (!S.srs[it.k]) S.srs[it.k] = { s: 0, due: Date.now() + DAY * 0.7, l: 0 }; }); }
function grade(k, ok) {
  const r = S.srs[k]; if (!r) return;
  if (ok) { r.due = Date.now() + STEPS[Math.min(r.s, STEPS.length - 1)] * DAY * 0.95; r.s++; }
  else { r.s = 0; r.l = (r.l || 0) + 1; r.due = Date.now() + DAY * 0.4; }
}
function dueItems() {
  const n = Date.now();
  return Object.entries(S.srs).filter(([k, r]) => r.due <= n && ITEMS.has(k)).sort((a, b) => a[1].due - b[1].due).map(([k]) => ITEMS.get(k));
}
const learnedCount = t => Object.entries(S.srs).filter(([k, r]) => k[0] === t && r.s >= 2).length;
const seenCount = t => Object.keys(S.srs).filter(k => k[0] === t).length;

/* ========== unlocking ========== */
const isDone = id => !!S.done[id];
function unlocked(l) {
  if (S.unlockAll) return true;
  const i = LESSONS.indexOf(l);
  return i === 0 || isDone(LESSONS[i - 1].id);
}
const nextLesson = () => LESSONS.find(l => unlocked(l) && !isDone(l.id));

/* ========== темп: сначала повторение, потом немного нового ========== */
const REVIEW_FIRST = 5;
const newToday = () => S.newDay === today() ? S.newIds.length : 0;
const limitHit = () => !S.unlockAll && newToday() >= S.newPerDay;
function countNew(id) {
  if (S.newDay !== today()) { S.newDay = today(); S.newIds = []; }
  if (!S.newIds.includes(id)) S.newIds.push(id);
}
function openLesson(l) {
  if (!isDone(l.id) && limitHit() && !confirm(T("Сегодня пройдено новых уроков: {0}. Чтобы слова запомнились, лучше продолжить завтра. Всё равно начать?", newToday()))) return;
  startLesson(l);
}
const unitDone = u => u.lessons.filter(l => isDone(l.id)).length;

/* ========== speech ========== */
const TTS = "speechSynthesis" in window;
let VOICES = [];
function loadVoices() { if (TTS) VOICES = speechSynthesis.getVoices().filter(v => /^ru([-_]|$)/i.test(v.lang)); }
if (TTS) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
function pickVoice() {
  if (!VOICES.length) return null;
  return VOICES.find(v => v.name === S.voice)
    || VOICES.find(v => /Natural|Google|Milena|Svetlana/i.test(v.name)) || VOICES[0];
}
function utter(text, slow) {
    let t = String(text).replace(/\u0301/g, "").replace(/[—–]/g, ",");
    // медленно = заметно медленнее текущей скорости + паузы между словами:
    // некоторые голоса (Android, онлайн-голоса Edge/Chrome) почти не меняют rate, а паузы слышны всегда
    if (slow) t = t.trim().split(/\s+/).map((w, i, a) => i < a.length - 1 && !/[.,!?;:]$/.test(w) ? w + "," : w).join(" ");
    const u = new SpeechSynthesisUtterance(t);
    const v = pickVoice(); u.lang = v ? v.lang : "ru-RU"; if (v) u.voice = v;
    u.rate = slow ? Math.max(0.3, Math.min(0.6, S.rate * 0.6)) : S.rate;
    return u;
}
let sayT, sayRun = 0, sayKeep;
function hush() { clearTimeout(sayT); sayRun++; VOX.stop(); if (TTS) speechSynthesis.cancel(); }
// onLine(i) — какая строка звучит сейчас, onLine(-1) — закончили
// who — кто говорит в истории: у каждого свой голос. Сначала живая запись, голос телефона — запасной
function say(text, slow, onLine, who) {
  if (!text || !text.length) return;
  if (S.vox !== 0) { hush(); if (VOX.say([].concat(text), { slow, rate: S.rate / .9, who: who && [].concat(who) }, onLine, () => sayPhone(text, slow, onLine))) return; }
  sayPhone(text, slow, onLine);
}
function sayPhone(text, slow, onLine) {
  if (!TTS) return;
  try {
    const list = [].concat(text).map(t => utter(t, slow)), run = ++sayRun;
    if (onLine) {
      list.forEach((u, i) => { u.onstart = () => run === sayRun && onLine(i); });
      list[list.length - 1].onend = () => run === sayRun && onLine(-1);
    }
    sayKeep = list;   // без ссылки Chrome может потерять onend
    const start = () => list.forEach(u => speechSynthesis.speak(u));
    clearTimeout(sayT);
    // iPhone озвучивает только прямо в ответ на нажатие, поэтому без задержки, если ничего не звучит
    if (speechSynthesis.speaking || speechSynthesis.pending) { speechSynthesis.cancel(); sayT = setTimeout(start, 40); }
    else start();
  } catch (e) {}
}
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const canSpeak = () => !!SR && S.speakEx;

let AC;
function beep(ok) {
  if (!S.sound) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const t = AC.currentTime;
    (ok ? [660, 990] : [260, 200]).forEach((f, i) => {
      const o = AC.createOscillator(), g = AC.createGain(), s = t + i * 0.09;
      o.type = ok ? "sine" : "triangle"; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(0.14, s + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, s + 0.2);
      o.connect(g).connect(AC.destination); o.start(s); o.stop(s + 0.22);
    });
  } catch (e) {}
  const touched = !navigator.userActivation || navigator.userActivation.hasBeenActive;
  if (navigator.vibrate && touched) try { navigator.vibrate(ok ? 12 : 60); } catch (e) {}
}

/* ========== exercise builders ========== */
function distract(item, field, pool, n = 3) {
  const out = [];
  for (const c of shuffle(pool)) {
    if (c.k === item.k || c.vi === item.vi || norm(c.ru) === norm(item.ru)) continue;
    const v = c[field];
    if (v !== item[field] && !out.includes(v)) out.push(v);
    if (out.length === n) break;
  }
  return out;
}
function mkChoice(item, mode) {
  const field = mode === "vi2ru" ? "ru" : "vi";
  const pool = item.t === "w" ? ALL_WORDS : ALL_PHRASES;
  let d = distract(item, field, pool.filter(x => x.u === item.u));
  if (d.length < 3) d = d.concat(distract(item, field, pool).filter(v => !d.includes(v))).slice(0, 3);
  return { type: "choice", mode, item, options: shuffle([item[field], ...d]), answer: item[field] };
}
const VOWEL = /[аеёиоуыэюя]/i;   // предлоги «в», «с», «к» сами по себе не звучат
const tokens = s => s.replace(/[.,!?—–]/g, " ").split(/\s+/).filter(Boolean);
function mkTiles(item, mode) {
  const toks = tokens(item.ru), low = toks.map(t => t.toLowerCase());
  const extra = [];
  for (const p of shuffle(ALL_PHRASES)) {
    for (let w of tokens(p.ru)) {
      w = w.toLowerCase();
      if (!low.includes(w) && !extra.includes(w)) { extra.push(w); break; }
    }
    if (extra.length >= (toks.length > 6 ? 2 : 3)) break;
  }
  return { type: "tiles", mode, item, bank: shuffle([...toks, ...extra]) };
}
const mkGap = g => ({ type: "gap", gap: g, options: shuffle([g.a, ...g.wrong]) });
const mkIntro = item => ({ type: "intro", item });
const mkMatch = items => ({ type: "match", items });
const mkAsk = q => ({ type: "choice", mode: "ask", item: { q: q.q }, options: shuffle([q.a, ...q.wrong]), answer: q.a });
const mkLetter = x => ({ type: "letter", item: x });
const mkSound = x => ({ type: "choice", mode: "let", item: x, options: shuffle([x.snd, ...x.wrong]), answer: x.snd });
// прочитать слово самой: read — видно слово, выбрать чтение; hear — слышно слово, найти его написание
const mkRead = (x, list, mode) => { const f = mode === "read" ? "hint" : "ru"; return { type: "choice", mode, item: x, options: shuffle([x[f], ...pick(list.filter(y => y !== x), 3).map(y => y[f])]), answer: x[f] }; };
const mkSpeak = item => ({ type: "speak", item });
const fillGap = g => g.q.replace("___", g.a);
const reshuffle = st => {
  if (st.type === "choice" || st.type === "gap") return { ...st, options: shuffle(st.options) };
  if (st.type === "tiles") return { ...st, bank: shuffle(st.bank) };
  return { ...st };
};
// собрать из плиток можно только фразу из двух слов и длиннее, короткую выбираем
const mkSay = p => tokens(p.ru).length > 1 ? mkTiles(p, "vi") : mkChoice(p, "vi2ru");
function buildLesson(l) {
  const u = l.u, steps = [], list = l.items || [];
  if (l.kind === "phrases" && l.first) (u.tips || []).forEach(b => steps.push({ type: "theory", block: b }));
  if (l.kind === "letters") {
    const { h, t, list: abc, read } = u.letters;
    steps.push({ type: "theory", block: { h, t } });
    for (let i = 0; i < abc.length; i += 4) {
      const chunk = abc.slice(i, i + 4);
      chunk.forEach(x => steps.push(mkLetter(x)));
      shuffle(chunk).forEach(x => steps.push(mkSound(x)));
    }
    shuffle(read).forEach((x, i) => steps.push(mkRead(x, read, i % 2 ? "hear" : "read")));
  } else if (l.kind === "words") {
    for (let i = 0; i < list.length; i += 3) {
      const chunk = list.slice(i, i + 3);
      chunk.forEach(w => steps.push(mkIntro(w)));
      shuffle(chunk).forEach(w => steps.push(mkChoice(w, "ru2vi")));
    }
    if (list.length >= 4) steps.push(mkMatch(list));
    shuffle(list).forEach((w, i) => steps.push(mkChoice(w, i % 2 ? "audio" : "vi2ru")));
    if (canSpeak()) pick(list, 2).forEach(w => steps.push(mkSpeak(w)));
  } else if (l.kind === "phrases") {
    for (let i = 0; i < list.length; i += 2) {
      const chunk = list.slice(i, i + 2);
      chunk.forEach(p => steps.push(mkIntro(p)));
      chunk.forEach(p => steps.push(mkChoice(p, "ru2vi")));
    }
    shuffle(list).forEach(p => steps.push(mkSay(p)));
    if (!l.first) pick(u.gaps, 2).forEach(g => steps.push(mkGap(g)));
    if (canSpeak()) pick(list, 3).forEach(p => steps.push(mkSpeak(p)));
  } else {
    steps.push({ type: "story", story: u.story });
    u.story.qs.forEach(q => steps.push(mkAsk(q)));
    if (ACT.roles(u.story).length) steps.push(ACT.step(u));
  }
  return steps;
}
function buildReview(items) {
  return items.map(it => {
    const s = (S.srs[it.k] || { s: 0 }).s, half = Math.random() < .5;
    const st = s <= 1 ? mkChoice(it, half ? "ru2vi" : "audio")
      : it.t === "w" ? mkChoice(it, half ? "vi2ru" : "audio")
      : s > 3 && tokens(it.ru).length > 1 ? mkTiles(it, "audio") : mkSay(it);
    st.srsKey = it.k;
    return st;
  });
}

/* ========== player ========== */
// что прозвучит в уроке: записи голоса загружаем заранее
const voiced = st => st.story ? st.story.lines.map(l => [l.ru, l.who]) : [st.item && st.item.ru, st.gap && fillGap(st.gap), ...(st.bank || []).filter(w => VOWEL.test(w)), ...(st.items || []).map(i => i.ru), ...((st.block && st.block.ex) || []).map(s => s.split("|")[0])].filter(Boolean).map(t => [t]);
let P = null;
const PRAISE = [T("Верно!"), T("Отлично!"), T("Супер!"), T("Так держать!"), T("Правильно!"), T("Великолепно!")];
function startLesson(l) {
  const was = partOf(l);
  P = { mode: "lesson", lesson: l, steps: buildLesson(l), i: 0, correct: 0, total: 0, ...was };
  openPlayer();
  if (was) toast(T("Продолжаем с того же места"));
}
// недоделанный урок: задания и место в нём хранятся три дня
const partKey = () => "r1_part:" + ME;
function partOf(l) {
  try {
    const x = JSON.parse(lsGet(partKey()) || "null");
    if (x && l && x.id === l.id && Date.now() - x.at < 3 * DAY && x.i > 0 && x.i < x.steps.length) return { steps: x.steps, i: x.i, correct: x.correct, total: x.total, spoke: x.spoke };
  } catch (e) {}
  return null;
}
function keepPart() { if (P.mode === "lesson" && P.i > 0) lsSet(partKey(), JSON.stringify({ id: P.lesson.id, at: Date.now(), steps: P.steps, i: P.i, correct: P.correct, total: P.total, spoke: P.spoke })); }
function startReview(force) {
  let items = dueItems();
  if (!items.length && force) items = Object.entries(S.srs).filter(([k]) => ITEMS.has(k)).sort((a, b) => a[1].due - b[1].due).map(([k]) => ITEMS.get(k));
  const extra = !dueItems().length;   // тренировка сверх расписания — опыта меньше
  items = items.slice(0, 15);
  if (!items.length) return;
  P = { mode: "review", extra, steps: buildReview(shuffle(items)), i: 0, correct: 0, total: 0 };
  openPlayer();
}
function openPlayer() {
  $("#player").hidden = false; document.body.classList.add("in-player");
  $("#go").onclick = goClick; $("#pAlt").hidden = true; $("#pAlt").textContent = T("К курсу");
  renderStep();
  if (S.vox !== 0) VOX.ahead(P.steps.flatMap(voiced));
}
function closePlayer() {
  $("#player").hidden = true; $("#pAlt").hidden = true; document.body.classList.remove("in-player");
  stopRec();
  hush();
  P = null; render();
}
function setGo(text, enabled) { const g = $("#go"); g.textContent = text; g.disabled = !enabled; }
function audioBtns(text) {
  return `<div class="aud"><button class="round" data-say="${esc(text)}" aria-label="${T("Слушать")}">${ICON("sound")}</button><button class="round sm" data-slow="${esc(text)}" aria-label="${T("Медленно")}">${ICON("slow")}</button></div>`;
}

function storyHtml(s) {
  return `<div class="story">${s.lines.map(l => `<div class="st-line"><button class="st-tx" data-line="${esc(l.ru)}" data-who="${esc(l.who)}"><i>${esc(ACT.name(l.who))}</i><b>${esc(l.ru)}</b><em>${esc(l.hint)}</em><small hidden>${esc(l.vi)}</small></button><button class="round sm st-slow" data-slow="${esc(l.ru)}" data-who="${esc(l.who)}" aria-label="${T("Медленно")}">${ICON("slow")}</button></div>`).join("")}</div>`;
}
function bindStory(root) {
  $$(".st-tx", root).forEach(b => b.onclick = () => { const t = $("small", b); t.hidden = !t.hidden; if (!t.hidden) say(b.dataset.line, false, null, b.dataset.who); });
}

function renderStep() {
  const st = P.steps[P.i], body = $("#pBody");
  body.className = "p-body t-" + st.type;
  keepPart();
  P.answered = false; P.sel = null; P.ans = []; P.miss = 0;
  $("#sheet").className = "sheet"; $("#sheet").innerHTML = "";
  $("#pFill").style.transform = `scaleX(${P.i / P.steps.length})`;
  $("#pTag").textContent = P.mode === "review" ? T("Повторение") : P.lesson.u.title + " · " + P.lesson.title;
  setGo(T("Проверить"), false);
  let h = "";
  const it = st.item;
  switch (st.type) {
    case "theory": {
      const b = st.block;
      h = `<div class="kicker">${T("Как это работает")}</div><h2 class="p-h">${esc(b.h)}</h2><div class="theory">${b.t}</div>${exs(b.ex)}`;
      setGo(T("Понятно"), true); break;
    }
    case "intro":
      h = `<div class="kicker">${it.t === "w" ? T("Новое слово") : T("Новая фраза")}</div>
        <div class="intro"><div class="${it.t === "w" ? "big-ru" : "big-ph"}">${esc(it.ru)}</div>
        <div class="ipa">${esc(it.hint)}</div><div class="big-vi">${esc(it.vi)}</div>${audioBtns(it.ru)}</div>
        <p class="hint">${T("Послушайте и повторите вслух 2–3 раза")}</p>`;
      setGo(T("Дальше"), true); if (S.auto) say(it.ru); break;
    case "letter":
      h = `<div class="kicker">${T("Новая буква")}</div>
        <div class="intro"><div class="big-ru">${esc(it.ch)}</div><div class="ipa">${it.snd[0] === "(" ? esc(it.snd.slice(1, -1)) : T("читается как «{0}»", esc(it.snd))}</div></div>${exs([[it.ru, it.hint, it.vi].join("|")])}`;
      setGo(T("Дальше"), true); if (S.auto) say(it.ru); break;
    case "story":
      h = `<div class="kicker">${T("Диалог")}</div><h2 class="p-h">${esc(st.story.title)}</h2>
        <div class="st-bar"><button class="btn" data-all="0">▶ ${T("Слушать всё")}</button><button class="btn" data-all="1">${ICON("slow")} ${T("Медленно")}</button></div>
        <p class="hint">${T("Сначала послушайте. Нажмите на строку, чтобы увидеть перевод")}</p>${storyHtml(st.story)}`;
      setGo(T("К вопросам"), true); break;
    case "choice": {
      const top = st.mode === "ask" ? `<div class="kicker">${T("Вопрос по диалогу")}</div><div class="q-vi">${esc(it.q)}</div>`
        : st.mode === "ru2vi" ? `<div class="kicker">${T("Выберите перевод")}</div><div class="q-ru">${esc(it.ru)}</div><div class="ipa">${esc(it.hint)}</div>${audioBtns(it.ru)}`
        : st.mode === "vi2ru" ? `<div class="kicker">${T("Как сказать по-русски?")}</div><div class="q-vi">${esc(it.vi)}</div>`
        : st.mode === "let" ? `<div class="kicker">${T("Как читается эта буква?")}</div><div class="q-ru">${esc(it.ch)}</div>`
        : st.mode === "read" ? `<div class="kicker">${T("Прочитайте слово")}</div><div class="q-ru">${esc(it.ru)}</div>`
        : st.mode === "hear" ? `<div class="kicker">${T("Найдите слово, которое услышали")}</div><div class="listen">${audioBtns(it.ru)}</div>`
        : `<div class="kicker">${T("Что вы услышали?")}</div><div class="listen">${audioBtns(it.ru)}</div>`;
      h = `${top}<div class="opts">${st.options.map((o, i) => `<button class="opt" data-opt="${i}"><span class="num">${i + 1}</span>${esc(o)}</button>`).join("")}</div>`;
      if (st.mode === "ask") h += `<button class="link" id="stAgain">${T("Перечитать диалог")}</button>`;
      if (S.auto && !["vi2ru", "ask", "let", "read"].includes(st.mode)) say(it.ru);   // в этих заданиях звук подсказал бы ответ
      break;
    }
    case "tiles":
      h = `<div class="kicker">${st.mode === "vi" ? T("Соберите фразу по-русски") : T("Соберите то, что услышали")}</div>
        ${st.mode === "vi" ? `<div class="q-vi">${esc(it.vi)}</div>` : `<div class="listen">${audioBtns(it.ru)}</div>`}
        <div class="tiles-ans" id="tAns"></div><div class="tiles-bank" id="tBank"></div>`;
      if (st.mode === "audio") say(it.ru);
      break;
    case "gap": {
      const g = st.gap, parts = g.q.split("___");
      h = `<div class="kicker">${T("Вставьте пропущенное")}</div><div class="gap-q">${esc(parts[0])}<span class="blank" id="blank">&nbsp;</span>${esc(parts[1] || "")}</div>
        ${g.vi ? `<div class="gap-vi">${esc(g.vi)}</div>` : ""}
        <div class="chips">${st.options.map((o, i) => `<button class="chip" data-opt="${i}">${esc(o)}</button>`).join("")}</div>`;
      break;
    }
    case "match": {
      const L = shuffle(st.items), R = shuffle(st.items);
      h = `<div class="kicker">${T("Найдите пары")}</div><div class="match">
        <div>${L.map(x => `<button class="mt" data-side="L" data-k="${esc(x.k)}">${esc(x.ru)}</button>`).join("")}</div>
        <div>${R.map(x => `<button class="mt" data-side="R" data-k="${esc(x.k)}">${esc(x.vi)}</button>`).join("")}</div></div>`;
      P.matched = 0; P.pick = { L: null, R: null };
      setGo(T("Найдите все пары"), false); break;
    }
    case "speak":
      h = `<div class="kicker">${T("Скажите вслух")}</div><div class="q-ru">${esc(it.ru)}</div><div class="ipa">${esc(it.hint)}</div><div class="gap-vi">${esc(it.vi)}</div>${audioBtns(it.ru)}
        <button class="mic" id="mic" aria-label="${T("Говорить")}">${ICON("mic")}</button><div class="mic-out" id="micOut">${T("Нажмите на микрофон и произнесите фразу")}</div>`;
      setGo(T("Пропустить"), true); break;
  }
  body.innerHTML = h;
  body.scrollTop = 0;
  if (!CALM.matches) body.animate([{ opacity: 0, transform: "translateX(16px)" }, { opacity: 1, transform: "none" }], { duration: 240, easing: "cubic-bezier(.2, .8, .2, 1)" });
  bindStep(st);
}

function bindStep(st) {
  const body = $("#pBody");
  if (st.type === "story") {
    bindStory(body);
    $$("[data-all]", body).forEach(b => b.onclick = () => say(st.story.lines.map(l => l.ru), b.dataset.all === "1",
      i => $$(".st-line", body).forEach((x, n) => x.classList.toggle("now", n === i)), st.story.lines.map(l => l.who)));
  }
  const ag = $("#stAgain", body);
  if (ag) ag.onclick = () => { modal(`<h2 class="p-h">${esc(P.lesson.u.story.title)}</h2>` + storyHtml(P.lesson.u.story)); bindStory($("#mBody")); };
  if (st.type === "choice") $$(".opt", body).forEach(b => b.onclick = () => {
    if (P.answered) return;
    $$(".opt", body).forEach(x => x.classList.remove("sel")); b.classList.add("sel");
    P.sel = st.options[+b.dataset.opt]; setGo(T("Проверить"), true);
  });
  if (st.type === "gap") $$(".chip", body).forEach(b => b.onclick = () => {
    if (P.answered) return;
    $$(".chip", body).forEach(x => x.classList.remove("sel")); b.classList.add("sel");
    P.sel = st.options[+b.dataset.opt]; $("#blank").textContent = P.sel; $("#blank").classList.add("filled");
    setGo(T("Проверить"), true);
  });
  if (st.type === "role") ACT.open(body, st);
  if (st.type === "tiles") drawTiles(st);
  if (st.type === "match") $$(".mt", body).forEach(b => b.onclick = () => matchTap(st, b));
  if (st.type === "speak") $("#mic").onclick = () => listenSpeak(st);
}

function drawTiles(st) {
  const ans = $("#tAns"), bank = $("#tBank");
  ans.innerHTML = P.ans.map((bi, pos) => `<button class="tile" data-pos="${pos}">${esc(st.bank[bi])}</button>`).join("") || `<span class="placeholder">${T("Нажимайте на слова ниже")}</span>`;
  bank.innerHTML = st.bank.map((w, bi) => `<button class="tile ${P.ans.includes(bi) ? "used" : ""}" data-bi="${bi}">${esc(w)}</button>`).join("");
  $$(".tile[data-pos]", ans).forEach(b => b.onclick = () => { if (P.answered) return; P.ans.splice(+b.dataset.pos, 1); drawTiles(st); });
  $$(".tile[data-bi]", bank).forEach(b => b.onclick = () => {
    if (P.answered || P.ans.includes(+b.dataset.bi)) return;
    P.ans.push(+b.dataset.bi); if (VOWEL.test(st.bank[+b.dataset.bi])) say(st.bank[+b.dataset.bi]); drawTiles(st);
  });
  setGo(T("Проверить"), P.ans.length > 0);
}

function matchTap(st, b) {
  if (b.classList.contains("done")) return;
  const side = b.dataset.side;
  $$(`.mt[data-side="${side}"]`).forEach(x => x.classList.remove("sel"));
  b.classList.add("sel"); P.pick[side] = b;
  if (side === "L") say(ITEMS.get(b.dataset.k)?.ru || b.textContent);
  const { L, R } = P.pick;
  if (L && R) {
    if (L.dataset.k === R.dataset.k) {
      [L, R].forEach(x => { x.classList.remove("sel"); x.classList.add("done"); });
      P.matched++;
      if (P.matched === st.items.length) {
        P.answered = true; beep(true); record(st, P.miss <= 1);
        setGo(T("Дальше"), true);
      }
    } else {
      P.miss++; beep(false);
      [L, R].forEach(x => { x.classList.remove("sel"); x.classList.add("wrong"); setTimeout(() => x.classList.remove("wrong"), 450); });
    }
    P.pick = { L: null, R: null };
  }
}

let REC = null;
function stopRec() { ACT.stop(); if (REC) { try { REC.abort(); } catch (e) {} REC = null; } }
function listenSpeak(st) {
  if (REC || P.answered) return;                       // уже слушаем или фраза уже засчитана
  const out = $("#micOut"), mic = $("#mic");
  const still = () => P && P.steps[P.i] === st && document.body.contains(out);
  try {
    const r = new SR(); REC = r; r.lang = "ru-RU"; r.interimResults = false; r.maxAlternatives = 3;
    mic.classList.add("on"); out.textContent = T("Слушаю…"); out.className = "mic-out";
    r.onresult = e => {
      if (!still()) return;
      const alts = [...e.results[0]].map(a => a.transcript);
      const { score, heard } = ACT.match(st.item.ru, alts);
      if (score >= 0.7) { beep(true); out.innerHTML = T("Отлично! Услышал: «{0}»", esc(heard)); out.className = "mic-out good"; setGo(T("Дальше"), true); P.answered = true; P.spoke = (P.spoke || 0) + 1; }
      else { out.innerHTML = T("Услышал: «{0}». Попробуйте ещё раз — медленнее и чётче.", esc(heard)); }
    };
    r.onerror = e => {
      if (!still()) return;
      if (e.error === "not-allowed" || e.error === "service-not-allowed") {
        // на iPhone в режиме «на экране Домой» распознавание недоступно — больше не предлагаем
        S.speakEx = false; if (e.error === "service-not-allowed") S.noSR = 1; save();
        out.textContent = T("Микрофон недоступен на этом устройстве. Задания на произношение отключены (включить можно в Профиле).");
      } else out.textContent = e.error === "no-speech" ? T("Ничего не услышал. Нажмите на микрофон и скажите фразу.") : T("Не расслышал. Попробуйте ещё раз.");
    };
    r.onend = () => { REC = null; mic.classList.remove("on"); };
    r.start();
  } catch (e) { REC = null; mic.classList.remove("on"); out.textContent = T("Распознавание речи недоступно в этом браузере. Нажмите «Пропустить»."); }
}

function record(st, ok) {
  if (!st.retry) { P.total++; if (ok) P.correct++; if (st.srsKey) grade(st.srsKey, ok); }
  // повтор ошибки встаёт в конец, но перед ролью: роль всегда последняя
  if (!ok && !st.retry) P.steps.splice(P.steps.length - (P.steps[P.steps.length - 1].type === "role"), 0, { ...reshuffle(st), retry: true });
}

function check() {
  const st = P.steps[P.i];
  let ok = false, right = "", note = "", sayText = "";
  $$(".opt.sel, .chip.sel").forEach(b => b.classList.remove("sel"));
  if (st.type === "choice") {
    ok = P.sel === st.answer; right = st.answer; sayText = st.mode === "ask" ? "" : st.item.ru;
    note = st.mode === "ask" ? "" : st.mode === "let" ? st.item.ru + ", " + st.item.hint : st.mode === "vi2ru" ? st.item.vi : st.item.ru + " — " + st.item.vi;
    $$(".opt").forEach(b => { const v = st.options[+b.dataset.opt]; if (v === st.answer) b.classList.add("right"); else if (v === P.sel) b.classList.add("bad"); });
  } else if (st.type === "tiles") {
    const v = P.ans.map(i => st.bank[i]).join(" ");
    ok = norm(v) === norm(st.item.ru); right = st.item.ru; sayText = st.item.ru; note = st.item.vi;
    $("#tAns").classList.add(ok ? "right" : "bad");
  } else if (st.type === "gap") {
    ok = P.sel === st.gap.a; right = fillGap(st.gap); sayText = right; note = st.gap.vi;
    $("#blank").classList.add(ok ? "right" : "bad");
    $$(".chip").forEach(b => { const v = st.options[+b.dataset.opt]; if (v === st.gap.a) b.classList.add("right"); else if (v === P.sel) b.classList.add("bad"); });
  }
  P.answered = true; P.checkedAt = Date.now();
  record(st, ok); beep(ok);
  const sh = $("#sheet");
  sh.className = "sheet show " + (ok ? "ok" : "bad");
  sh.innerHTML = `<div class="sh-t">${ok ? "✓ " + PRAISE[Math.random() * PRAISE.length | 0] : "✗ " + T("Правильный ответ:")}</div>
    ${ok && st.type === "choice" && st.mode !== "vi2ru" ? "" : sayText ? `<button class="sh-a" data-say="${esc(sayText)}">${ICON("sound")} ${esc(right)}</button>` : `<div class="sh-a">${esc(right)}</div>`}
    ${note ? `<div class="sh-n">${esc(note)}</div>` : ""}
    ${!ok ? `<div class="sh-n dim">${T("Это задание вернётся в конце урока")}</div>` : ""}`;
  if (S.auto && sayText) say(sayText);
  setGo(T("Дальше"), true);
}

function goClick() {
  if (!P || P.finished) return;
  // случайное двойное нажатие не должно проглатывать экран с правильным ответом
  if (P.checkedAt && Date.now() - P.checkedAt < 400) return;
  const st = P.steps[P.i];
  if (st.type === "story") hush();
  if (st.type === "role" && ACT.next()) return;
  const passive = st.type === "story" || st.type === "theory" || st.type === "intro" || st.type === "letter" || st.type === "speak" || st.type === "match" || st.type === "role";
  if (passive || P.answered) { stopRec(); P.checkedAt = 0; P.i++; return P.i >= P.steps.length ? finish() : renderStep(); }
  check();
}

function finish() {
  if (P.mode === "role") {
    const xp = (P.spoke || 0) * 2;
    if (xp) { addXp(xp); toast(T("+{0} опыта", xp)); }
    return closePlayer();
  }
  const l = P.lesson, pct = P.total ? Math.round(P.correct / P.total * 100) : 100, again = !!l && isDone(l.id);
  let xp = 5 + P.correct + (P.spoke || 0) * 2 + (pct === 100 && P.total >= 5 && !again ? 10 : 0), title, sub;
  if (!l) {
    title = T("Повторение завершено"); sub = T("Правильно с первого раза: {0} из {1}. Слова, которые вы помните, вернутся реже, а забытые завтра.", P.correct, P.total);
    if (P.extra) { xp = Math.max(2, Math.round(xp / 3)); sub += " " + T("Это была тренировка сверх расписания, опыта за неё меньше."); }
  } else {
    lsDel(partKey());
    const topic = !again && l === l.u.lessons[l.u.lessons.length - 1];
    if (l.items) seed(l.items);
    if (!again) countNew(l.id);
    S.done[l.id] = { best: Math.max(pct, (S.done[l.id] || {}).best || 0), at: Date.now() };
    title = topic ? (nextLesson() ? T("Тема пройдена!") : T("Курс пройден!")) : pct >= 90 ? T("Превосходно!") : pct >= 70 ? T("Хорошая работа!") : T("Урок пройден");
    sub = topic ? (nextLesson() ? T("Следующая тема открыта.") : T("Вы прошли весь курс. Продолжайте повторять слова каждый день.")) : l.items ? T("Новое добавлено в повторение и вернётся завтра.") : T("Продолжайте в том же духе.");
    if (topic) xp += 20;
    if (again) { xp = Math.max(2, Math.round(xp / 3)); sub = T("Урок пройден повторно, опыта меньше, чем за новый."); }
  }
  addXp(xp);
  const nl = nextLesson(), due = dueItems().length;
  $("#pFill").style.transform = "scaleX(1)";
  $("#sheet").className = "sheet";
  $("#pBody").innerHTML = `<div class="result">
    <div class="res-ring" style="--p:${pct}"><span>${pct}%</span></div>
    <h2>${title}</h2><p>${sub}</p>
    <div class="res-stats"><div><b>+${xp}</b>${T("опыта")}</div><div><b>${P.correct}/${P.total}</b>${T("с первого раза")}</div><div><b>${streakNow()}</b>${T("дней подряд")}</div></div>
  </div>`;
  const [text, then] = !l ? [T("Готово"), closePlayer]
    : due >= REVIEW_FIRST ? [T("Повторить слова"), () => startReview(false)]
    : nl && limitHit() ? [T("На сегодня хватит"), closePlayer]
    : nl ? [T("Дальше: {0}", nl.title), () => startLesson(nl)] : [T("К курсу"), closePlayer];
  const g = $("#go"); g.textContent = text; g.disabled = false; g.onclick = () => { g.onclick = goClick; then(); };
  $("#pAlt").hidden = false;
  P.finished = true;
}

/* ========== screens ========== */
function render() {
  $("meta[name=theme-color]").content = S.tab === "home" || S.tab === "me" ? "#FFF4E3" : "#FFFCF6";
  $$("#tabs button").forEach(b => b.classList.toggle("on", b.dataset.tab === (S.tab === "dict" ? "me" : S.tab)));
  ({ review: reviewView, dict: dictView, me: meView }[S.tab] || homeView)();
}
/* Живой экран: небо по времени суток, глубина при наклоне телефона, мягкий переход между разделами. */
const CALM = matchMedia("(prefers-reduced-motion: reduce)");
function sky() { const h = new Date().getHours(); document.documentElement.dataset.sky = h >= 5 && h < 10 ? "dawn" : h >= 10 && h < 17 ? "day" : h >= 17 && h < 21 ? "dusk" : "night"; }
sky(); setInterval(sky, 60000);
(() => {
  // датчик наклона дрожит, поэтому картинка плавно догоняет его, а мелочь не замечает
  let base = null, want = 0, now = 0, run = false;
  const step = () => {
    const p = $(".poster"); now += (want - now) * .07;
    if (!p || Math.abs(want - now) < .004) { run = false; return; }
    const b = $(".l-hill", p); if (b) b.style.transform = `translate3d(${(now * 7).toFixed(2)}px,0,0) scale(1.05)`;
    requestAnimationFrame(step);
  };
  addEventListener("deviceorientation", e => {
    if (e.gamma === null || CALM.matches || S.tab !== "home" || document.hidden) return;
    base = base === null ? e.gamma : base + (e.gamma - base) * .01;
    const t = Math.max(-1, Math.min(1, (e.gamma - base) / 20)); if (Math.abs(t - want) < .03) return;
    want = t; if (!run) { run = true; requestAnimationFrame(step); }
  });
})();
// Пока человек смотрит на первый экран, в паузах готовим остальные: размеры букв и пейзаж профиля.
// Иначе первое открытие каждой вкладки подвисает.
let warmed = false;
function warm() {
  if (warmed || !window.requestIdleCallback) return;
  warmed = true;
  const box = document.createElement("div"); box.className = "warm"; box.setAttribute("aria-hidden", "true"); document.body.append(box);
  const abc = "АБВГДЕабвгдежзийклмнопрстуфхцчшщыьэюя 0123456789 aăâbcdđeêghiklmnoôơpqrstuưvxy áàảãạếềểễệ";
  const jobs = "46/600/-.05 42/600/-.045 40/750/-.025 38/600/-.04 36/600/-.045 34/600/-.045 31/600/-.045 27/600/-.045 27/700/-.03 21/650/0 18/600/0 18/700/0 17/600/0 17/500/0 17/650/0 17/700/0 16/600/0 16/500/0 15/600/0 15/500/0 14/650/0 14/600/0 13/700/0 12/600/0 12/500/0 12/400/0"
    .split(" ").map(k => () => { const [z, w, l] = k.split("/"); box.innerHTML = `<p style="font-size:${z}px;font-weight:${w};letter-spacing:${l}em">${abc}</p>`; });
  jobs.push(() => { ART.warm(["land-h"]); });
  // записи голоса для следующего урока: он откроется сразу со звуком, даже без интернета
  jobs.push(() => { const l = nextLesson(); if (l && S.vox !== 0) VOX.ahead(buildLesson(l).flatMap(voiced)); });
  const next = () => { const j = jobs.shift(); if (!j) return box.remove(); j(); void box.offsetHeight; requestIdleCallback(next, { timeout: 2000 }); };
  document.fonts.ready.then(() => requestIdleCallback(next, { timeout: 2000 }));
}
let gliding = 0;
function glide(tab) {
  if (CALM.matches) return go(tab);
  // Кнопка отвечает сразу, старый экран гаснет, новый собирается, пока его не видно.
  // Прозрачность рисует видеочип, поэтому сборка экрана движению не мешает.
  const me = ++gliding, box = $("#app");
  $$("#tabs button").forEach(b => b.classList.toggle("on", b.dataset.tab === tab));
  const out = box.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 90, easing: "ease-in", fill: "forwards" });
  setTimeout(() => {
    if (me === gliding) { go(tab); box.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, easing: "ease-out" }); }
    out.cancel();
  }, 100);
}
function go(tab) { S.tab = tab; save(); render(); window.scrollTo(0, 0); }

function topBar() {
  const dx = dayXp(), pct = Math.min(100, Math.round(dx / S.goal * 100));
  return `<div class="topbar"><button class="tb-me" id="tbMe" title="${T("Профиль")}">${ART.face(ME)}</button><div class="tb-hi">${PEOPLE[ME].name}<small>${streakNow() ? T("Дней подряд: {0}", streakNow()) : T("Начнём сегодня")}</small></div>
    <div class="tb-goal" title="${T("Цель дня")}"><div class="goal-ring" style="--p:${pct}"></div><span>${T("{0} из {1}", dx, S.goal)}</span></div></div>`;
}

// на главном экране только текущая и следующая тема, остальное по кнопке
let allUnits = false;
function homeView() {
  const nl = nextLesson(), due = dueItems().length, rest = limitHit(), revFirst = due >= REVIEW_FIRST;
  const doneAll = LESSONS.filter(l => isDone(l.id)).length, full = u => unitDone(u) === u.lessons.length, doneU = UNITS.filter(full).length;
  const left = S.newPerDay - newToday(), act = ACT.pick(), part = !!partOf(nl), at = nl ? nl.u.n : 0;
  $("#app").innerHTML = `<section class="poster${nl && nl.u.title.length > 22 ? " long" : ""}${nl && nl.u.title.length > 36 ? " xl" : ""}">
      ${ART.trail(UNITS.map(u => full(u) ? 2 : nl && nl.u === u ? 1 : 0), ME, nl ? unitDone(nl.u) / nl.u.lessons.length : 0)}
      ${topBar()}
      <div class="po-t">${nl ? `<div class="kicker">${esc(nl.title)}</div><h1>${esc(nl.u.title)}</h1>` : `<h1>${T("Вершина ваша: курс пройден")}</h1>`}</div>
      <div class="po-b"><p>${doneU ? T("Пройдено тем: {0} из {1}", doneU, UNITS.length) : left > 0 && !rest ? newToday() ? T("Сегодня ещё уроков: {0}, около {1} минут", left, left * 5) : T("Сегодня уроков: {0}, около {1} минут", left, left * 5) : T("Каждая тема приближает к вершине")}</p>
      ${revFirst ? `<button class="btn sun big" id="revFirst">${T("Сначала повторить · {0}", due)}</button>` : ""}
      ${nl && rest ? `<p><b>${T("На сегодня нового хватит.")}</b> ${T("Завтра продолжим.")}</p><button class="link" id="cont">${T("Всё равно продолжить")}</button>`
        : nl ? `<button class="btn ${revFirst ? "ghost" : "sun"} big" id="cont">${part ? T("Закончить урок") : doneAll ? T("Продолжить") : T("Начать")}</button>` : ""}</div></section>
    ${!S.seenIntro ? `<div class="card tutor"><div class="tutor-h">${T("Как всё устроено")}</div>
      <ul><li>${T("Каждый день короткое повторение и новые уроки: {0}.", S.newPerDay)}</li>
      <li>${T("Слушайте и повторяйте вслух, можно шёпотом.")}</li>
      <li>${T("Русские буквы знать не нужно: рядом написано, как прочитать.")}</li>
      <li>${T("Ошиблись — ничего страшного: слово придёт ещё раз.")}</li></ul>
      <button class="btn" id="introOk">${T("Понятно")}</button></div>` : ""}
    ${due && !revFirst ? `<div class="card rev-mini" id="revMini"><div><b>${T("На повторение: {0}", due)}</b><small>${T("Сначала повторите — так слова не забываются")}</small></div><span class="arrow">›</span></div>` : ""}
    ${act ? `<button class="pics act-home" id="actOpen"><b>${T("Сыграть роль")}<small>${T("Диалог «{0}»: отвечайте вслух за героя", esc(act.story.title))}</small></b>${ICON("next")}</button>` : ""}
    ${doneAll ? `<button class="pics inst-home" data-install hidden><b>${T("Поставить на экран телефона")}<small>${T("Откроется как приложение и будет работать без интернета")}</small></b>${ICON("next")}</button>` : ""}
    ${doneAll && rest && !S.rem ? `<button class="pics rem-home" id="remOpen"><b>${T("Напоминать о занятии")}<small>${T("Каждый день в удобное время, в календаре телефона")}</small></b>${ICON("next")}</button>` : ""}
    <h3 class="sec">${allUnits ? T("Все темы") : T("Сейчас учим")}</h3>${(allUnits ? UNITS : UNITS.slice(at, at + 2)).map(unitCard).join("")}
    <button class="btn" id="allU">${allUnits ? T("Свернуть список") : T("Все темы курса")}</button>`;
  const on = (id, f) => { const b = $(id); if (b) b.onclick = f; };
  on("#allU", () => { allUnits = !allUnits; homeView(); });
  on("#actOpen", () => ACT.play(act));
  on("#remOpen", () => { go("me"); $("#sRem").closest("label").scrollIntoView({ block: "center" }); });
  on("#introOk", () => { S.seenIntro = true; save(); render(); });
  on("#cont", () => openLesson(nl));
  on("#revFirst", () => startReview(false));
  on("#revMini", () => go("review"));
  PWA.bind($("#app"));
  $$(".unit-h").forEach(h => h.onclick = () => { S.open = S.open === h.dataset.u ? "" : h.dataset.u; save(); homeView(); setTimeout(() => { const el = document.getElementById("unit-" + h.dataset.u); if (el) el.scrollIntoView({ block: "nearest", behavior: "smooth" }); }, 10); });
  $$(".les").forEach(b => b.onclick = () => { const l = LESSON[b.dataset.l]; if (unlocked(l)) openLesson(l); else toast(T("Сначала пройдите предыдущий урок")); });
  $$(".act-l").forEach(b => b.onclick = e => { e.stopPropagation(); ACT.play(UNIT[b.dataset.u]); });
  $$(".cheat").forEach(b => b.onclick = e => { e.stopPropagation(); cheatSheet(UNIT[b.dataset.u]); });
}

function unitCard(u) {
  const nl = nextLesson(), d = unitDone(u), total = u.lessons.length, open = S.open === u.id || (!S.open && nl && nl.u === u);
  return `<div class="card unit ${d === total ? "complete" : ""} ${unlocked(u.lessons[0]) ? "" : "locked"}" id="unit-${u.id}">
    <div class="unit-h" data-u="${u.id}"><div class="u-ic">${ART.topic(u.icon)}</div>
      <div class="u-txt"><div class="kicker">${T("Тема {0}", u.n + 1)}</div><div class="u-t">${esc(u.title)}</div><div class="u-g">${esc(u.goal)}</div></div>
      <div class="u-p">${d === total ? "✓" : d + "/" + total}</div></div>
    ${open ? `<div class="les-list">${u.lessons.map(l => {
      const st = isDone(l.id) ? "done" : unlocked(l) ? "avail" : "lock";
      return `<button class="les ${st}" data-l="${l.id}"><span class="les-ic">${st === "done" ? ICON("check") : st === "avail" ? ICON("next") : ""}</span><span>${esc(l.title)}</span>${isDone(l.id) ? `<small>${S.done[l.id].best}%</small>` : ""}</button>`;
    }).join("")}</div><div class="u-more"><button class="btn cheat" data-u="${u.id}">${T("Шпаргалка")}</button>${ACT.can(u) ? `<button class="btn act-l" data-u="${u.id}">${T("Сыграть роль")}</button>` : ""}</div>` : ""}
  </div>`;
}

const exs = list => `<div class="exs">${(list || []).map(s => { const [ru, hint, vi] = s.split("|"); return `<button class="ex" data-say="${esc(ru)}"><span class="ex-ic">${ICON("sound")}</span><span><b>${esc(ru)}</b><i>${esc(hint)}</i><small>${esc(vi)}</small></span></button>`; }).join("")}</div>`;
function cheatSheet(u) {
  modal(`<div class="kicker">${T("Шпаргалка")}</div><h2 class="p-h">${esc(u.title)}</h2>` + (u.tips || []).map(b => `<h3 class="m-h">${esc(b.h)}</h3><div class="theory">${b.t}</div>${exs(b.ex)}`).join("")
    + (u.letters ? `<h3 class="m-h">${esc(u.letters.h)}</h3><div class="theory">${u.letters.t}</div><div class="abc">${u.letters.list.map(x => `<button class="ex" data-say="${esc(x.ru)}"><b>${esc(x.ch)}</b><i>${esc(x.snd)}</i></button>`).join("")}</div>` : "")
    + `<h3 class="m-h">${T("Фразы темы")}</h3><div class="wlist">${u.phrases.map(wordRow).join("")}</div><h3 class="m-h">${T("Слова темы")}</h3><div class="wlist">${u.words.map(wordRow).join("")}</div>`);
}

function reviewView() {
  const due = dueItems(), seen = seenCount("w") + seenCount("p");
  const hard = Object.entries(S.srs).filter(([k, r]) => r.l > 0 && ITEMS.has(k)).sort((a, b) => b[1].l - a[1].l).slice(0, 12).map(([k]) => ITEMS.get(k));
  $("#app").innerHTML = topBar() + `<div class="card hero">
    <div class="kicker">${T("Интервальное повторение")}</div>
    <div class="hero-pct">${due.length}</div><div class="hero-meta-l">${due.length ? T("слов и фраз ждут повторения") : seen ? T("на сегодня всё повторено") : T("пока нечего повторять — пройдите первый урок")}</div>
    ${due.length ? `<button class="btn primary big" id="revGo">${T("Повторить ({0})", Math.min(15, due.length))}</button>` : seen ? `<button class="btn big" id="revForce">${T("Дополнительная тренировка")}</button>` : ""}
    </div>
    <div class="card"><p class="muted">${T("Каждое слово возвращается тогда, когда вы начинаете его забывать: через 1 день, 3, 7, 16, 35 дней… Если ошиблись — слово начинает путь заново. Так слова переходят в долгую память.")}</p>
    <div class="stats3"><div><b>${seen}</b>${T("в работе")}</div><div><b>${learnedCount("w") + learnedCount("p")}</b>${T("закреплено")}</div><div><b>${Object.values(S.srs).filter(r => r.s >= 4).length}</b>${T("в долгой памяти")}</div></div></div>
    ${hard.length ? `<h3 class="sec">${T("Трудные слова")}</h3><div class="card wlist">${hard.map(wordRow).join("")}</div>` : ""}`;
  const g = $("#revGo"); if (g) g.onclick = () => startReview(false);
  const f = $("#revForce"); if (f) f.onclick = () => startReview(true);
}

function wordRow(it) {
  const r = S.srs[it.k];
  const lvl = r ? Math.min(r.s, 5) : -1;
  return `<button class="wrow" data-say="${esc(it.ru)}"><span class="w-ru">${esc(it.ru)} <i>${esc(it.hint)}</i></span><span class="w-vi">${esc(it.vi)}</span>
    <span class="dots" title="${T("Сила запоминания")}">${[0, 1, 2, 3, 4].map(i => `<i class="${i < lvl ? "on" : ""}"></i>`).join("")}</span></button>`;
}

let dictQ = "", dictAll = false;
function dictView() {
  const units = UNITS;
  const total = units.reduce((n, u) => n + [...u.words, ...u.phrases].filter(it => ITEMS.get(it.k) === it).length, 0);
  $("#app").innerHTML = topBar() + `<div class="card"><input id="dq" class="type-in" placeholder="${T("Поиск: по-русски или по-вьетнамски")}" value="${esc(dictQ)}">
    <div class="seg"><button data-f="0" class="${dictAll ? "" : "on"}">${T("Мои слова ({0})", seenCount("w") + seenCount("p"))}</button><button data-f="1" class="${dictAll ? "on" : ""}">${T("Весь курс ({0})", total)}</button></div></div>
    <div id="dlist"></div>`;
  const draw = () => {
    const q = norm(dictQ);
    const out = units.map(u => {
      const list = [...u.words, ...u.phrases].filter(it => ITEMS.get(it.k) === it && (dictAll || S.srs[it.k]) && (!q || norm(it.ru).includes(q) || norm(it.vi).includes(q) || norm(it.hint).includes(q)));
      return list.length ? `<h3 class="sec">${esc(u.title)}</h3><div class="card wlist">${list.map(wordRow).join("")}</div>` : "";
    }).join("");
    $("#dlist").innerHTML = out || `<div class="card muted center">${dictAll || q ? T("Ничего не найдено") : T("Здесь появятся слова из пройденных уроков")}</div>`;
  };
  draw();
  $("#dq").oninput = e => { dictQ = e.target.value; draw(); };
  $$(".seg button").forEach(b => b.onclick = () => { dictAll = b.dataset.f === "1"; dictView(); });
}

function meView() {
  const name = PEOPLE[ME].name;
  $("#app").innerHTML = `<div class="me-top">${ART.wide()}${ART.hiker(ME)}</div><div class="me-n"><h1>${name}</h1><p>${T("Прогресс хранится на этом телефоне")}</p></div>
    <div class="nums">
    <div class="stats3"><div><b>${S.xp}</b>${T("опыта")}</div><div><b>${streakNow()}</b>${T("дней подряд")}</div><div><b>${UNITS.filter(u => unitDone(u) === u.lessons.length).length}</b>${T("тем пройдено")}</div></div>
    <div class="stats3"><div><b>${learnedCount("w")}</b>${T("слов выучено")}</div><div><b>${learnedCount("p")}</b>${T("фраз")}</div><div><b>${LESSONS.filter(l => isDone(l.id)).length}</b>${T("уроков")}</div></div></div>
    <button class="btn primary" id="bInst" data-install hidden>${T("Установить на телефон")}</button>
    <div class="card links"><button data-go="dict">${ICON("book")}<span>${T("Словарь")}</span>${ICON("next")}</button></div>
    <h3 class="sec">${T("Настройки")}</h3><div class="card set">
    <label>${T("Имя")}<input id="sName" class="set-in" maxlength="20" autocomplete="off" value="${name}"></label>
    <label>${T("Цель дня")}<select id="sGoal">${[20, 30, 50, 100].map(v => `<option value="${v}" ${S.goal === v ? "selected" : ""}>${T("{0} опыта ≈ {1} мин", v, Math.round(v / 3))}</option>`).join("")}</select></label>
    <label>${T("Новых уроков в день")} <span id="npdV">${S.newPerDay}</span><input type="range" id="sNpd" min="1" max="5" step="1" value="${S.newPerDay}"></label>
    <label>${T("Напоминание о занятии")}<select id="sRem"><option value="">${T("Выберите время")}</option>${["07:00", "08:00", "09:00", "12:00", "15:00", "18:00", "19:00", "20:00", "21:00", "22:00"].map(v => `<option ${S.rem === v ? "selected" : ""}>${v}</option>`).join("")}</select></label>
    <button class="btn" id="bRem" ${S.rem ? "" : "disabled"}>${T("Добавить в календарь")}</button>
    <label>${T("Скорость речи")} <span id="rateV">${S.rate.toFixed(2)}</span><input type="range" id="sRate" min="0.5" max="1.2" step="0.05" value="${S.rate}"></label>
    <label>${T("Голос")}<select id="sVoice"><option value="">${T("Живой")}</option>${VOICES.map(v => `<option value="${esc(v.name)}" ${S.vox === 0 && S.voice === v.name ? "selected" : ""}>${T("Телефон: {0}", esc(v.name))}</option>`).join("")}</select></label>
    <button class="btn" id="sTest">${ICON("sound")} ${T("Проверить голос")}</button>
    ${toggle("auto", T("Автоозвучка слов"))}${toggle("sound", T("Звуки ответов"))}${SR ? toggle("speakEx", T("Задания на произношение (микрофон)")) : ""}${toggle("unlockAll", T("Открыть все уроки"))}
    </div>
    <h3 class="sec">${T("Прогресс")}</h3><div class="card set">
    <p class="muted">${T("Чтобы не потерять прогресс или перейти на другой телефон, сохраните копию, а там загрузите её.")}</p>
    <button class="btn" id="bExp">${T("Сохранить копию прогресса")}</button>
    <label class="btn file">${T("Загрузить копию")}<input type="file" id="bImp" accept="application/json,.json" hidden></label>
    <button class="btn danger" id="bReset">${T("Сбросить весь прогресс")}</button>
    <button class="btn danger" id="bDel">${T("Удалить профиль")}</button></div>
    <button class="btn" id="bOut">${T("Сменить профиль")}</button>
    ${!TTS ? `<div class="card warn">${T("Этот браузер не умеет озвучивать текст. Откройте сайт в Chrome или Safari.")}</div>` : ""}
    <p class="muted center small">${T("Тем: {0} · слов: {1} · фраз: {2}", UNITS.length, ALL_WORDS.length, ALL_PHRASES.length)}</p>`;
  const hello = () => say(UNITS[0].phrases[0].ru);
  PWA.bind($("#app"));
  $$("[data-go]").forEach(b => b.onclick = () => go(b.dataset.go));
  $("#sGoal").onchange = e => { S.goal = +e.target.value; save(); };
  $("#sRem").onchange = e => { S.rem = e.target.value; $("#bRem").disabled = !S.rem; save(); };
  $("#bRem").onclick = remind;
  $("#sNpd").oninput = e => { S.newPerDay = +e.target.value; $("#npdV").textContent = S.newPerDay; save(); };
  $("#sRate").oninput = e => { S.rate = +e.target.value; $("#rateV").textContent = S.rate.toFixed(2); save(); };
  $("#sVoice").onchange = e => { S.voice = e.target.value; S.vox = S.voice ? 0 : 1; save(); hello(); };
  $("#sTest").onclick = hello;
  $$(".tg input").forEach(i => i.onchange = () => { S[i.dataset.k] = i.checked; save(); });
  $("#bExp").onclick = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: "application/json" }));
    a.download = "tieng-nga-" + today() + ".json"; a.click();
  };
  $("#bImp").onchange = e => {
    const f = e.target.files[0]; if (!f) return;
    f.text().then(t => { const d = JSON.parse(t); if (!d || !d.srs || !d.done) throw 0; S = revive(d); save(); toast(T("Прогресс загружен")); render(); })
      .catch(() => toast(T("Не удалось прочитать файл")));
  };
  $("#bReset").onclick = () => { if (confirm(T("Удалить весь прогресс? Это нельзя отменить."))) { S = fresh(); lsDel(partKey()); save(); render(); } };
  $("#sName").onchange = e => { const v = cleanName(e.target.value); if (v) { PEOPLE[ME].name = v; keepPeople(); } meView(); };
  $("#bDel").onclick = () => {
    if (!confirm(T("Удалить профиль «{0}» вместе со всем прогрессом? Это нельзя отменить.", name))) return;
    lsDel(stateKey()); lsDel(partKey()); delete PEOPLE[ME]; keepPeople(); logout();
  };
  $("#bOut").onclick = logout;
}

// ежедневное напоминание: на iPhone файл календаря, на остальных Google Календарь с готовой записью
function remind() {
  const d = new Date(), [h, m] = S.rem.split(":").map(Number), z = n => String(n).padStart(2, "0");
  d.setHours(h, m, 0, 0); if (d <= new Date()) d.setDate(d.getDate() + 1);
  const at = x => `${x.getFullYear()}${z(x.getMonth() + 1)}${z(x.getDate())}T${z(x.getHours())}${z(x.getMinutes())}00`;
  const from = at(d), to = at(new Date(+d + 15 * 6e4)), url = location.origin + location.pathname;
  if (!/iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent)) return void window.open("https://calendar.google.com/calendar/render?" + new URLSearchParams({ action: "TEMPLATE", text: T("Русский, 15 минут"), details: url, dates: from + "/" + to, recur: "RRULE:FREQ=DAILY" }), "_blank", "noopener");
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Noi tieng Nga//VI", "BEGIN:VEVENT", "UID:noi-tieng-nga-daily", "DTSTAMP:" + from, "DTSTART:" + from, "DTEND:" + to, "RRULE:FREQ=DAILY", "SUMMARY:" + T("Русский, 15 минут"), "URL:" + url, "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + T("Русский, 15 минут"), "TRIGGER:PT0M", "END:VALARM", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" })); a.download = "tieng-nga.ics"; a.click();
}

/* ========== вход: выбор или создание профиля ========== */
const APP = "Nói tiếng Nga"; // рабочее имя приложения
const JOKE = T("Курс вьетнамского для Оли"); // шутка от Димы, так и задумано
let LG = null;
const toStep = s => { LG = { step: s }; drawLogin(); $("#login").scrollTop = 0; };
function showLogin(first) {
  ME = null; document.body.classList.add("in-login");
  $("#login").hidden = false;
  toStep(first || "who");
}
function drawLogin() {
  const box = $("#login"), list = Object.keys(PEOPLE);
  if (LG.step === "who") {
    box.innerHTML = `<div class="lg-land">${ART.tall()}</div><div class="lg-wrap${list.length ? "" : " hi"}"><img class="lg-mark" src="icon.svg" width="76" height="76" alt=""><h1>${APP}</h1><p class="muted">${list.length ? T("Кто сейчас занимается?") : JOKE + ". " + T("Разговорный русский с нуля. Два коротких урока в день.")}</p>
      ${list.length ? `<div class="who">${list.map(k => `<button class="who-b" data-who="${k}"><span>${ART.face(k)}</span>${PEOPLE[k].name}</button>`).join("")}
        <button class="who-b new" id="whoNew">${ICON("user")}<b>${T("Новый профиль")}<small>${T("Напишите имя и начинайте")}</small></b></button></div>`
        : `<div class="hi-go"><button class="btn sun big" id="whoNew">${T("Начать")}</button><p>${T("Бесплатно и без регистрации")}</p></div>`}</div>`;
    $$("[data-who]", box).forEach(b => b.onclick = () => enter(b.dataset.who));
    // сначала установка: на iPhone и в окне Telegram начатое здесь в приложение не перейдёт
    $("#whoNew").onclick = () => toStep(!list.length && PWA.gate() ? "inst" : "new");
  } else if (LG.step === "get") {
    const g = PWA.page();
    box.innerHTML = `<div class="lg-land">${ART.tall()}</div><div class="lg-wrap gt"><div class="gt-h"><img class="lg-mark" src="icon.svg" width="76" height="76" alt=""><h1>${APP}</h1><p>${JOKE}. ${T("Два коротких урока в день. Бесплатно и без регистрации.")}</p></div>
      <div class="gt-card"><h2>${g.title}</h2>${g.html}</div>
      <button class="link gt-skip" id="getSkip">${g.skip}</button></div>`;
    g.bind($(".gt-card", box));
    $("#getSkip").onclick = () => toStep(list.length ? "who" : "new");
  } else if (LG.step === "inst") {
    const g = PWA.gate();
    box.innerHTML = `<div class="lg-wrap nw"><button class="p-x lg-back" id="lgBack" aria-label="${T("Назад")}">‹</button><h1>${g.title}</h1>${g.html}
      <button class="btn nw-here" id="instSkip">${T("Продолжить здесь")}</button></div>`;
    g.bind(box);
    $("#lgBack").onclick = () => toStep("who");
    $("#instSkip").onclick = () => toStep("new");
  } else {
    box.innerHTML = `<div class="lg-wrap nw"><button class="p-x lg-back" id="lgBack" aria-label="${T("Назад")}">‹</button>
      <h1>${T("Новый профиль")}</h1>
      <label for="nwName">${T("Как вас зовут?")}</label><input id="nwName" class="type-in" maxlength="20" autocomplete="off" autocapitalize="words" enterkeyhint="done" placeholder="${T("Имя")}">
      <p class="nw-q">${T("Кто пойдёт к вершине?")}</p>
      <div class="nw-who">${[1, 0].map(f => `<button data-f="${f}" aria-pressed="false">${ART.walker(f)}<b>${f ? T("Путница") : T("Путник")}</b></button>`).join("")}</div>
      <button class="btn sun big" id="nwGo" disabled>${T("Начать")}</button>
      <p class="muted small">${T("Без регистрации и пароля. Имя и прогресс хранятся только на этом телефоне.")}</p></div>`;
    const inp = $("#nwName"), start = $("#nwGo"), ready = () => { start.disabled = !cleanName(inp.value) || LG.f === undefined; };
    $("#lgBack").onclick = () => toStep("who");
    inp.oninput = ready;
    inp.onkeydown = e => { if (e.key === "Enter") { inp.blur(); if (!start.disabled) start.click(); } };
    $$(".nw-who button", box).forEach(b => b.onclick = () => {
      LG.f = b.dataset.f === "1"; inp.blur(); ready();
      $$(".nw-who button", box).forEach(x => { const on = x === b; x.classList.toggle("on", on); x.setAttribute("aria-pressed", on); });
    });
    start.onclick = () => {
      const id = "u" + Date.now(); PEOPLE[id] = { name: cleanName(inp.value), f: LG.f }; keepPeople();
      // просим браузер не стирать прогресс, когда на телефоне мало места
      try { navigator.storage.persist().catch(() => {}); } catch (e) {}
      enter(id);
    };
  }
}
function enter(who) {
  ME = who; lsSet(ME_KEY, who); S = load();
  $("#login").hidden = true; $("#login").innerHTML = ""; document.body.classList.remove("in-login");
  S.tab = "home"; save(); render(); warm(); window.scrollTo(0, 0);
}
function logout() { lsDel(ME_KEY); S = fresh(); showLogin(); }

const toggle = (k, label) => `<label class="tg"><span>${label}</span><input type="checkbox" data-k="${k}" ${S[k] ? "checked" : ""}><i></i></label>`;

function modal(html) {
  const m = $("#modal"); $("#mBody").innerHTML = html; m.hidden = false; $("#mBody").scrollTop = 0;
}
let toastT;
function toast(t) { const el = $("#toast"); el.textContent = t; el.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove("show"), 2200); }

/* ========== системная «Назад» ========== */
// В истории браузера столько записей, сколько экранов открыто поверх «Учёбы».
// «Назад» закрывает верхний, а из приложения выходит только с «Учёбы».
const BACK = { at: (history.state && history.state.r1) || 0, own: 0 };
const INNER = { dict: 1 }; // открывается из профиля и возвращается в него
function depth() {
  const m = $("#modal").hidden ? 0 : 1;
  if (!$("#login").hidden) return m + (!LG || LG.step === "who" || LG.step === "get" ? 0 : 1);
  if (!ME) return m;
  return m + ($("#player").hidden ? 0 : 1) + (S.tab === "home" ? (allUnits ? 1 : 0) : INNER[S.tab] ? 2 : 1);
}
function closeTop() {
  const tap = q => { const b = $(q); if (b) b.click(); };
  if (!$("#modal").hidden) return tap("#mClose");
  if (!$("#login").hidden) return tap("#lgBack");
  if (!$("#player").hidden) return tap("#pClose");
  if (S.tab === "home") { allUnits = false; homeView(); return scrollTo(0, 0); }
  glide(INNER[S.tab] ? "me" : "home");
}
function backSync() {
  if (Date.now() - BACK.own < 1000) return;
  const d = depth();
  if (d < BACK.at) { BACK.own = Date.now(); history.go(d - BACK.at); }
  else while (BACK.at < d) history.pushState({ r1: ++BACK.at }, "");
}
addEventListener("popstate", e => {
  BACK.at = (e.state && e.state.r1) || 0;
  if (BACK.own) { BACK.own = 0; return backSync(); }
  if (depth() > BACK.at) closeTop();
  setTimeout(backSync, 250);
});
document.addEventListener("click", () => setTimeout(backSync, 250), true);

/* ========== клавиатура ========== */
// она ложится поверх страницы и закрывает кнопку «Проверить» — поднимаем низ экрана ровно на её высоту
if (window.visualViewport) visualViewport.addEventListener("resize", () => {
  const v = visualViewport, kb = v.scale > 1.05 ? 0 : Math.round(innerHeight - v.height - v.offsetTop);
  document.documentElement.style.setProperty("--kb", (kb > 120 ? kb : 0) + "px");
  document.documentElement.classList.toggle("kb-on", kb > 120);
});

/* ========== global events ========== */
document.addEventListener("click", e => {
  const s = e.target.closest("[data-say]"); if (s) { say(s.dataset.say); }
  const sl = e.target.closest("[data-slow]"); if (sl) { say(sl.dataset.slow, true, null, sl.dataset.who); }
});
$("#tabs").onclick = e => { const b = e.target.closest("button"); if (b) glide(b.dataset.tab); };
$("#app").addEventListener("click", e => { if (e.target.closest("#tbMe")) glide("me"); });
$("#go").onclick = goClick;
$("#pClose").onclick = () => { if (P && P.mode === "review") save(); closePlayer(); };
$("#pAlt").onclick = () => closePlayer();
$("#mClose").onclick = () => { $("#modal").hidden = true; };
$("#modal").onclick = e => { if (e.target.id === "modal") $("#modal").hidden = true; };
document.addEventListener("keydown", e => {
  if (!P) return;
  if (e.key === "Enter" && !$("#go").disabled) { e.preventDefault(); $("#go").click(); return; }
  const st = P.steps[P.i];
  if (st && !P.answered && /^[1-4]$/.test(e.key) && (st.type === "choice" || st.type === "gap")) {
    const b = $$(st.type === "choice" ? ".opt" : ".chip")[+e.key - 1]; if (b) b.click();
  }
});

/* ========== запуск ========== */
(function boot() {
  const who = lsGet(ME_KEY), get = PWA.wanted(); // get: пришли по ссылке «скачать»
  if (!PEOPLE[who]) return showLogin(get ? "get" : "who");
  ME = who; S = load();
  render(); warm();
  if (get) PWA.sheet();
})();
if ("serviceWorker" in navigator) window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
