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
// {юг~север}: вьетнамский текст курса сразу собираем на говоре ученицы
const say2me = x => typeof x === "string" ? VI(x) : Array.isArray(x) ? x.map(say2me) : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, say2me(v)])) : x;
const trio = s => { const [ru, hint, vi] = s.split("|"); return { ru: ru.trim(), hint, vi }; };
function storyOf(id) {
  const st = say2me(STORIES[id]);
  return st ? {
    title: st.title, tip: st.tip,
    lines: st.lines.map(s => { const [who, ru, hint, vi] = s.split("|"); return { who, ru, hint, vi }; }),
    qs: st.q.map(s => { const [q, a, w] = s.split("|"); return { q, a, wrong: w.split(" / ") }; })
  } : null;
}
// два курса: 0 — разговор, 1 — счёт. У каждого своя дорога и свой порядок уроков
const UNITS = [COURSE, NUMS].flatMap((list, track) => say2me(list).map((u, n) => ({
  ...u, n, track,
  words: u.words.map(mkItem("w", u.id)),
  phrases: (u.phrases || []).map(mkItem("p", u.id)),
  gaps: (u.gaps || []).map(s => { const [q, a, w] = s.split("|"), full = norm(q.replace("___", a)), like = u.phrases.find(p => norm(p.split("|")[0]) === full); return { q, a, wrong: w.split(","), vi: like ? like.split("|")[2] : "" }; }),
  signs: ((u.letters || {}).signs || []).map(trio),
  // пары для слуха; числа: n — цифрами, show — как на ценнике
  ear: u.ear ? { h: u.ear.h, t: u.ear.t, pairs: u.ear.pairs.map(s => s.split(" / ").map(trio)) } : null,
  nums: (u.nums || []).map(s => { const [n, ru, hint] = s.split("|"), show = /^[1-9]\d{3,}$/.test(n) ? n.replace(/\B(?=(\d{3})+$)/g, ".") + " ₫" : n; return { n, ru, hint, show, vi: show }; }),
  mission: u.mission ? (([text, ru, hint, vi]) => ({ text, ru, hint, vi }))(u.mission.split("|")) : null,
  story: storyOf(u.id),
  // буквы: ch — «Вв», snd — как звучит, wrong — с чем её путают; пример и слова для чтения в повторение не идут
  letters: u.letters ? { h: u.letters.h, t: u.letters.t, list: u.letters.list.map(s => { const [ch, snd, w, ru, hint, vi] = s.split("|"); return { ch: ch[1] === ch[0].toLowerCase() ? ch[0] + " " + ch[1] : ch, snd, wrong: w.split(","), ru, hint, vi }; }), read: u.letters.read.map(s => { const [ru, hint, vi] = s.split("|"); return { ru, hint, vi }; }) } : null
})));
const TRACKS = [0, 1].map(t => UNITS.filter(u => u.track === t));
const UNIT = Object.fromEntries(UNITS.map(u => [u.id, u]));
const ITEMS = new Map();
UNITS.forEach(u => [...u.words, ...u.phrases].forEach(it => { if (!ITEMS.has(it.k)) ITEMS.set(it.k, it); }));
const ALL_WORDS = [...ITEMS.values()].filter(i => i.t === "w");
const ALL_PHRASES = [...ITEMS.values()].filter(i => i.t === "p");
const ALL_SIGNS = UNITS.flatMap(u => u.signs);
// быстрый ответ: вопрос из этой же темы или случай из жизни, и фраза, которой отвечают
UNITS.forEach(u => { u.react = (u.react || []).map(s => { const [c, a] = s.split("|"), get = x => ITEMS.get("p:" + norm(x)); return get(c) ? { heard: get(c), item: get(a) } : { cue: c, item: get(a) }; }); });

// Урок короткий: пять фраз или пять слов. Тема идёт так: фразы, буквы, слова, слух, фразы, слова, диалог с ролью. В счёте вместо диалога чаще числа на слух
const PART = 5;
function lessonsOf(u) {
  const cut = (list, kind, name) => Array.from({ length: Math.ceil(list.length / PART) }, (_, i) => ({ id: `${u.id}-${kind[0]}${i + 1}`, kind, title: T(name, i + 1), u, items: list.slice(i * PART, (i + 1) * PART), first: !i }));
  const p = cut(u.phrases, "phrases", "Фразы {0}"), w = cut(u.words, "words", "Слова {0}"), out = [];
  for (let i = 0; i < Math.max(p.length, w.length); i++) out.push(...[p[i], !i && u.letters && { id: u.id + "-l1", kind: "letters", title: T("Буквы"), u }, w[i], !i && u.ear && { id: u.id + "-e1", kind: "ear", title: T("Слух"), u }].filter(Boolean));
  if (u.nums.length) out.push({ id: u.id + "-n1", kind: "nums", title: T("Числа на слух"), u });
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
  mine: {}, auto: true, sound: true, speakEx: true, unlockAll: false, seenIntro: false, tab: "home", open: "", updatedAt: 0,
  newDay: "", newIds: [], newPerDay: 2, track: 0, freeze: 1, days: {}, saved: "", facts: [], gift: "" };
const fresh = () => JSON.parse(JSON.stringify(DEF));
let ME = null, S = fresh();
const lsGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
const lsDel = k => { try { localStorage.removeItem(k); } catch (e) {} };
const cleanName = s => String(s || "").replace(/[<>&"'`]/g, "").replace(/\s+/g, " ").trim().slice(0, 20);
const keepPeople = () => lsSet(PEOPLE_KEY, JSON.stringify(PEOPLE));
try { Object.entries(JSON.parse(lsGet(PEOPLE_KEY) || "{}")).forEach(([k, p]) => { if (/^u\d+$/.test(k) && p && cleanName(p.name)) PEOPLE[k] = { name: cleanName(p.name), f: !!p.f, l: p.l === "ru" ? "ru" : "vi" }; }); } catch (e) {}
const stateKey = () => "r1_state:" + ME;
// «Мои фразы»: человек сохранил их из переводчика или с фото. S.mine: ключ → [текст на языке, который учат, на родном, когда]
const MINE_LEN = 90, clean = s => String(s || "").replace(/[|{}~]/g, " ").replace(/\s+/g, " ").trim();
const mineList = () => Object.entries(S.mine).sort((a, b) => b[1][2] - a[1][2]).map(([k]) => ITEMS.get(k)).filter(Boolean);
const mineItem = (k, [ru, vi]) => ({ k, t: "p", ru, hint: "", vi, u: "mine" });
function revive(raw) {
  const s = Object.assign(fresh(), raw), own = {};
  // файл с копией мог быть испорчен: берём только то, что похоже на фразу
  Object.entries(s.mine || {}).forEach(([k, x]) => { if (k.startsWith("m:") && Array.isArray(x) && clean(x[0]) && clean(x[1])) own[k] = [clean(x[0]), clean(x[1]), +x[2] || 0]; });
  s.mine = own;
  [...ITEMS.keys()].forEach(k => { if (k[0] === "m") ITEMS.delete(k); });   // фразы прошлого профиля
  Object.entries(own).forEach(([k, x]) => ITEMS.set(k, mineItem(k, x)));
  return s;
}
// такая фраза уже есть в курсе: учим её оттуда, с подсказкой и диктором
const mineKey = ru => ["p:", "w:", "m:"].map(t => t + norm(ru)).find(k => ITEMS.has(k)) || "m:" + norm(ru);
function learnPhrase(ru, vi) {
  ru = clean(ru); vi = clean(vi); const k = mineKey(ru); if (!norm(ru) || !vi || S.srs[k]) return;
  if (!ITEMS.has(k)) { S.mine[k] = [ru, vi, Date.now()]; ITEMS.set(k, mineItem(k, S.mine[k])); }
  S.srs[k] = { s: 0, due: Date.now(), l: 0, n: 1 }; save();
}
function dropPhrase(k) { delete S.mine[k]; delete S.srs[k]; ITEMS.delete(k); save(); }
// кнопка «Учить» под переводом: a и b это языки текста и перевода. Длинное не учим, такую карточку не запомнить
function learnBtn(a, text, b, to) {
  const own = VIET ? "vi" : "ru", [ru, vi] = a === own ? [text, to] : [to, text];
  if (![a, b].includes(own) || ![a, b].includes(MY) || !norm(ru) || clean(ru).length > MINE_LEN) return "";
  const on = !!S.srs[mineKey(ru)];
  return `<button class="ph-s" data-learn="${esc(clean(ru))}" data-vi="${esc(clean(vi))}" ${on ? "disabled" : ""}>${ICON(on ? "check" : "book")}${on ? T("Уже в повторении") : T("Учить")}</button>`;
}
function load() {
  try { const raw = lsGet(stateKey()); if (raw) return revive(JSON.parse(raw)); } catch (e) {}
  return Object.assign(fresh(), { xp: START_XP, day: today(), dayXp: START_XP });   // новый профиль начинает не с нуля: первый шаг уже сделан
}
const START_XP = 5;
function save() { S.updatedAt = Date.now(); lsSet(stateKey(), JSON.stringify(S)); ACC.touch(); }

const streakNow = () => JOY.streak();
const dayXp = () => S.day === today() ? S.dayXp : 0;
function addXp(n) {
  const t = today();
  if (S.day !== t) { S.day = t; S.dayXp = 0; }
  S.dayXp += n; S.xp += n;
  JOY.mark();
  save();
}

/* ========== spaced repetition ========== */
const STEPS = [1, 3, 7, 16, 35, 80, 180];
function seed(items) { items.forEach(it => { if (!S.srs[it.k]) S.srs[it.k] = { s: 0, due: Date.now() + DAY * 0.7, l: 0 }; }); }
// в пройденный урок добавили фразу: она приходит в ближайшее повторение, сначала как новая (n)
function topUp() { LESSONS.forEach(l => { if (isDone(l.id)) (l.items || []).forEach(it => { if (!S.srs[it.k]) S.srs[it.k] = { s: 0, due: Date.now(), l: 0, n: 1 }; }); }); }
function grade(k, ok) {
  const r = S.srs[k]; if (!r) return;
  delete r.n;
  if (ok) { r.due = Date.now() + STEPS[Math.min(r.s, STEPS.length - 1)] * DAY * 0.95; r.s++; }
  else { r.s = 0; r.l = (r.l || 0) + 1; r.due = Date.now() + DAY * 0.4; }
}
function dueItems() {
  const n = Date.now();
  return Object.entries(S.srs).filter(([k, r]) => r.due <= n && ITEMS.has(k)).sort((a, b) => a[1].due - b[1].due).map(([k]) => ITEMS.get(k));
}
const learnedCount = t => Object.entries(S.srs).filter(([k, r]) => k[0] === t && r.s >= 2).length;
const seenCount = t => Object.keys(S.srs).filter(k => k[0] === t).length;
const seenAll = () => seenCount("w") + seenCount("p") + seenCount("m");

/* ========== unlocking ========== */
const isDone = id => !!S.done[id];
function unlocked(l) {
  if (S.unlockAll) return true;
  const i = LESSONS.indexOf(l);
  return i === 0 || LESSONS[i - 1].u.track !== l.u.track || isDone(LESSONS[i - 1].id);
}
const nextLesson = () => LESSONS.find(l => l.u.track === S.track && unlocked(l) && !isDone(l.id));

/* ========== темп: сначала повторение, потом немного нового ========== */
const REVIEW_FIRST = 5;
const REVIEW_MAX = 25, TAIL_MAX = 25;   // порция повторения не больше 25; если ждёт больше 25, новый урок один в день
const batchOf = n => Math.min(n, REVIEW_MAX);
const newToday = () => S.newDay === today() ? S.newIds.length : 0;
const newLimit = () => dueItems().length > TAIL_MAX ? 1 : S.newPerDay;
const limitHit = () => !S.unlockAll && newToday() >= newLimit();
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
function loadVoices() { if (TTS) VOICES = speechSynthesis.getVoices().filter(v => LANG.re.test(v.lang)); }
if (TTS) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
function pickVoice() {
  if (!VOICES.length) return null;
  return VOICES.find(v => v.name === S.voice)
    || VOICES.find(v => LANG.good.test(v.name)) || VOICES[0];
}
function utter(text, slow) {
    let t = String(text).replace(/\u0301/g, "").replace(/[—–]/g, ",");
    // медленно = заметно медленнее текущей скорости + паузы между словами:
    // некоторые голоса (Android, онлайн-голоса Edge/Chrome) почти не меняют rate, а паузы слышны всегда
    if (slow) t = t.trim().split(/\s+/).map((w, i, a) => i < a.length - 1 && !/[.,!?;:]$/.test(w) ? w + "," : w).join(" ");
    const u = new SpeechSynthesisUtterance(t);
    const v = pickVoice(); u.lang = v ? v.lang : LANG.tag; if (v) u.voice = v;
    u.rate = slow ? Math.max(0.3, Math.min(0.6, S.rate * 0.6)) : S.rate;
    return u;
}
let sayT, sayRun = 0, sayKeep;
function hush() { clearTimeout(sayT); sayRun++; VOX.stop(); if (TTS) speechSynthesis.cancel(); }
// onLine(i) — какая строка звучит сейчас, onLine(-1) — закончили
// who — кто говорит в истории: у каждого свой голос
// Курс говорит только записями. Голос телефона остался для «Моих фраз»: их человек добавил сам, и записи для них нет
function say(text, slow, onLine, who) {
  if (!text || !text.length) return;
  hush();
  const lost = () => { toast(T("Звук не загрузился. Проверьте интернет.")); if (onLine) onLine(-1); };
  if (!VOX.say([].concat(text), { slow, rate: S.rate / .9, who: who && [].concat(who) }, onLine, lost)) sayPhone(text, slow, onLine);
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

const beep = ok => SFX.play(ok ? "ok" : "bad", P && P.combo);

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
  // своя фраза бывает длинной: варианты берём похожей длины, иначе ответ виден сразу
  const far = x => Math.abs(x[field].length - item[field].length);
  const pool = item.u === "mine" ? [...mineList(), ...ALL_PHRASES].sort((a, b) => far(a) - far(b)).slice(0, 12) : item.t === "w" ? ALL_WORDS : ALL_PHRASES;
  let d = distract(item, field, pool.filter(x => x.u === item.u));
  if (d.length < 3) d = d.concat(distract(item, field, pool).filter(v => !d.includes(v))).slice(0, 3);
  return { type: "choice", mode, item, options: shuffle([item[field], ...d]), answer: item[field] };
}
const VOWEL = VIET ? /./ : /[аеёиоуыэюя]/i;   // предлоги «в», «с», «к» сами по себе не звучат
const tokens = s => s.replace(/[.,!?—–…]/g, " ").split(/\s+/).filter(Boolean);
// знаки плитками не делаем: последний стоит сам, пока фраза собирается, остальные встают на места после верного ответа
const marks = s => (s.match(/[^\s.,!?—–…]+[\s.,!?—–…]*/g) || []).map(x => x.trimEnd().replace(/^[^\s.,!?—–…]+/, ""));
const endMark = s => (s.trim().match(/[.!?…]+$/) || [""])[0];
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
/* слух: пара похожих слов звучит разными голосами, чтобы ухо ловило звук, а не диктора */
const ROLE = Object.keys(CAST), one = a => pick(a, 1)[0];
// вопрос от утверждения мужской голос тоном не отличает, там говорят только женские
const voices = pair => pair.some(x => x.ru.includes("?")) ? ROLE.filter(r => CAST[r].v !== "m") : ROLE;
const mkPair = ([a, b]) => ({ type: "pair", a, b });
const mkEar = pair => { const it = one(pair); return { type: "choice", mode: "ear", item: it, who: [one(voices(pair))], options: pair.map(x => x.ru), sub: Object.fromEntries(pair.map(x => [x.ru, x.hint + " · " + x.vi])), answer: it.ru }; };
function mkSame(pair) {
  const a = one(pair), two = Math.random() < .5 ? [a, a] : shuffle(pair), opts = [T("Одно и то же"), T("Разное")];
  return { type: "choice", mode: "same", item: { ru: two.map(x => x.ru).join("|"), vi: two.map(x => x.ru + ": " + x.vi).join(" · ") }, who: pick(voices(pair), 2), options: opts, answer: opts[two[0] === two[1] ? 0 : 1] };
}
// ударение: варианты — та же подсказка, но громкий слог каждый раз другой
const BEAT = "aeiouư", LOUDLY = "áéíóúứ";
function mkBeat(item) {
  if (VIET) return mkTone(item);
  const parts = item.hint.replace(/^t-(?=r)/i, "t·").split("-"), at = parts.findIndex(p => /[ÁÉÍÓÚỨ]/.test(p));
  if (/[ \-]/.test(item.ru) || /ё/i.test(item.ru) || at < 0 || parts.length < 2 || parts.length > 4) return null;
  const low = p => p.toLowerCase().replace(/[áéíóúứ]/g, c => BEAT[LOUDLY.indexOf(c)]), up = p => low(p).replace(/[aeiouư]/, c => LOUDLY[BEAT.indexOf(c)]).toUpperCase();
  const options = parts.map((_, i) => parts.map((p, j) => j === i ? up(p) : low(p)).join("-").replace("·", "-"));
  return { type: "choice", mode: "beat", item, options, answer: options[at] };
}
// мелодия вьетнамского слова: значки спрятаны, линию голоса надо поймать на слух
function mkTone(item) {
  const own = tokens(item.ru).map(toneOf), n = own.length, answer = own.join(" "), out = new Set([answer]); if (n > 3) return null;
  while (out.size < 4) { const t = own.slice(), i = Math.random() * n | 0; t[i] = Math.random() * 5 | 0; if (n > 1 && Math.random() < .4) t[(i + 1) % n] = Math.random() * 5 | 0; out.add(t.join(" ")); }
  return { type: "choice", mode: "tone", item, options: shuffle([...out]), answer };
}
const mkSign = x => ({ type: "choice", mode: "sign", item: x, look: ALL_SIGNS.indexOf(x) % 4, options: shuffle([x.vi, ...pick([...new Set(ALL_SIGNS.map(y => y.vi))].filter(v => v !== x.vi), 3)]), answer: x.vi });
const mkReflex = r => ({ type: "reflex", ...r });
const mkNum = x => ({ type: "num", item: x, who: [one(ROLE.filter(r => CAST[r].v !== "m"))] });
const bare = s => s.replace(/\u0301/g, "");
const fillGap = g => g.q.replace("___", g.a);
const reshuffle = st => {
  if (st.mode === "pal") return { ...st };
  if (st.type === "choice" || st.type === "gap") return { ...st, options: shuffle(st.options) };
  if (st.type === "tiles") return { ...st, bank: shuffle(st.bank) };
  return { ...st };
};
// собрать из плиток можно только фразу из двух слов и длиннее, короткую выбираем
const byTiles = p => { const n = tokens(p.ru).length; return n > 1 && n < 10; };   // десять плиток и больше неудобно собирать на телефоне
const mkSay = p => byTiles(p) ? mkTiles(p, "vi") : mkChoice(p, "vi2ru");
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
    if (u.signs.length) steps.push({ type: "theory", block: { h: T("Вывески на улице"), t: "<p>" + T("В местах, где отдыхают туристы из России, много вывесок по-русски. Прочитайте по буквам и догадайтесь, что это.") + "</p>" } }, ...shuffle(u.signs).map(mkSign));
  } else if (l.kind === "ear") {
    const { h, t, pairs } = u.ear;
    steps.push({ type: "theory", block: { h, t } });
    pairs.forEach(p => steps.push(mkPair(p), mkEar(p), mkSame(p)));
    shuffle([...pairs, ...pairs]).forEach(p => steps.push(mkEar(p)));
  } else if (l.kind === "nums") {
    const a = shuffle(u.nums), b = shuffle(u.nums);
    for (let i = 0; i < 7; i++) { steps.push(mkNum(a[i])); if (i > 1) steps.push(mkReflex({ big: b[i].show, item: b[i] })); }
  } else if (l.kind === "words") {
    for (let i = 0; i < list.length; i += 3) {
      const chunk = list.slice(i, i + 3);
      chunk.forEach(w => steps.push(mkIntro(w)));
      shuffle(chunk).forEach(w => steps.push(mkChoice(w, "ru2vi")));
    }
    if (l.first) (u.phrases.length ? [] : u.tips || []).reverse().forEach(b => steps.unshift({ type: "theory", block: b }));
    if (list.length >= 4) steps.push(mkMatch(list));
    pick(list.map(mkBeat).filter(Boolean), 2).forEach(s => steps.push(s));
    shuffle(list).forEach((w, i) => steps.push(mkChoice(w, i % 2 ? "audio" : "vi2ru")));
    steps.push(...PAL.step(list));
    if (canSpeak()) pick(list, 2).forEach(w => steps.push(mkSpeak(w)));
  } else if (l.kind === "phrases") {
    for (let i = 0; i < list.length; i += 2) {
      const chunk = list.slice(i, i + 2);
      chunk.forEach(p => steps.push(mkIntro(p)));
      chunk.forEach(p => steps.push(mkChoice(p, "ru2vi")));
    }
    shuffle(list).forEach(p => steps.push(mkSay(p)));
    if (!l.first) pick(u.gaps, 2).forEach(g => steps.push(mkGap(g)));
    steps.push(...PAL.step(list));
    // сказать самой, пока идёт время: только то, что уже пройдено к этому уроку
    const n = u.lessons.filter(x => x.kind === "phrases").indexOf(l), known = u.phrases.slice(0, (n + 1) * PART), fresh = r => list.includes(r.item) || list.includes(r.heard);
    u.react.filter(r => known.includes(r.item) && (!r.heard || known.includes(r.heard)) && fresh(r)).forEach(r => steps.push(mkReflex(r)));
    if (canSpeak()) pick(list, 3).forEach(p => steps.push(mkSpeak(p)));
  } else {
    if (u.story.tip) steps.push({ type: "theory", block: u.story.tip });
    steps.push({ type: "story", story: u.story });
    u.story.qs.forEach(q => steps.push(mkAsk(q)));
    if (ACT.roles(u.story).length) steps.push(ACT.step(u));
  }
  return steps;
}
function buildReview(items) {
  return items.flatMap(it => {
    const s = (S.srs[it.k] || { s: 0 }).s, half = Math.random() < .5;
    const st = s <= 1 ? mkChoice(it, half ? "ru2vi" : "audio")
      : it.t === "w" ? mkChoice(it, half ? "vi2ru" : "audio")
      : s > 2 && half ? mkReflex({ item: it })
      : s > 3 && byTiles(it) ? mkTiles(it, "audio") : mkSay(it);
    st.srsKey = it.k;
    return (S.srs[it.k] || {}).n ? [mkIntro(it), st] : [st];
  });
}

/* ========== player ========== */
// что прозвучит в уроке: записи голоса загружаем заранее
const voiced = st => st.story ? st.story.lines.map(l => [l.ru, l.who]) : st.who ? st.item.ru.split("|").map((t, i) => [t, st.who[i]]) : [st.a && st.a.ru, st.b && st.b.ru, st.heard && st.heard.ru, st.item && st.item.ru, st.gap && fillGap(st.gap), ...(st.bank || []).filter(w => VOWEL.test(w)), ...(st.items || []).map(i => i.ru), ...((st.block && st.block.ex) || []).map(s => s.split("|")[0])].filter(Boolean).map(t => [t]);
const UPD = { ready: false };   // скачана новая версия, ждём удобной минуты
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
  items = items.slice(0, extra ? 15 : batchOf(items.length));
  if (!items.length) return;
  P = { mode: "review", extra, steps: buildReview(shuffle(items)), i: 0, correct: 0, total: 0 };
  openPlayer();
}
function openPlayer() {
  $("#player").hidden = false; document.body.classList.add("in-player"); $("#player").classList.remove("flow"); $("#pCombo").hidden = true;
  $("#go").onclick = goClick; $("#pAlt").hidden = true; $("#pAlt").textContent = T("К курсу");
  renderStep();
  VOX.ahead(P.steps.flatMap(voiced));
}
function closePlayer() {
  if (P) clearTimeout(P.clock);
  $("#player").hidden = true; $("#pAlt").hidden = true; document.body.classList.remove("in-player");
  stopRec();
  hush();
  PAL.hide(); P = null; render(); ACC.sync();
}
function setGo(text, enabled) { const g = $("#go"); g.textContent = text; g.disabled = !enabled; }
const fill = x => { $("#pFill").style.width = Math.round(x * 1000) / 10 + "%"; };
const listen = (text, who) => `<div class="listen">${hero("listening")}${audioBtns(text, who)}</div>`;
function audioBtns(text, who) {
  const w = who ? ` data-who="${esc(who.join("|"))}"` : "";
  return `<div class="aud"><button class="round" data-say="${esc(text)}"${w} aria-label="${T("Слушать")}">${ICON("sound")}</button><button class="round sm slow" data-slow="${esc(text)}"${w} aria-label="${T("Медленно")}">0.75×</button></div>`;
}

function storyHtml(s) {
  return `<div class="story">${s.lines.map(l => `<div class="st-line"><button class="st-tx" data-line="${esc(l.ru)}" data-who="${esc(l.who)}"><i>${esc(ACT.name(l.who))}</i><b>${esc(l.ru)}</b><em>${esc(l.hint)}</em><small hidden>${esc(l.vi)}</small></button><button class="round sm slow st-slow" data-slow="${esc(l.ru)}" data-who="${esc(l.who)}" aria-label="${T("Медленно")}">0.75×</button></div>`).join("")}</div>`;
}
function bindStory(root) {
  $$(".st-tx", root).forEach(b => b.onclick = () => { const t = $("small", b); t.hidden = !t.hidden; if (!t.hidden) say(b.dataset.line, false, null, b.dataset.who); });
}

function renderStep() {
  const st = P.steps[P.i], body = $("#pBody");
  body.className = "p-body t-" + st.type;
  keepPart();
  clearTimeout(P.clock); P.open = false; P.answered = false; P.sel = null; P.ans = []; P.miss = 0;
  PAL.hide(); $("#sheet").className = "sheet"; $("#sheet").innerHTML = "";
  fill(P.i / P.steps.length);
  // половина урока: дальше можно и завтра, место сохранится
  if (P.mode === "lesson" && !P.half && P.steps.length > 11 && P.i === P.steps.length >> 1) { P.half = true; toast(T("Полпути! Можно передохнуть, место сохранится")); }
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
        <div class="ipa">${reading(it.ru, it.hint)}</div><div class="big-vi">${esc(it.vi)}</div>${audioBtns(it.ru)}${MEMO[norm(it.ru)] ? `<div class="memo"><b>${T("Мостик к памяти")}</b>${esc(MEMO[norm(it.ru)])}</div>` : ""}</div>
        <p class="hint">${T("Послушайте и повторите вслух 2–3 раза")}</p>`;
      setGo(T("Дальше"), true); if (S.auto) say(it.ru); break;
    case "letter":
      h = `<div class="kicker">${T("Новая буква")}</div>
        <div class="intro"><div class="big-ru">${esc(it.ch)}</div><div class="ipa">${it.snd[0] === "(" ? esc(it.snd.slice(1, -1)) : T("читается как «{0}»", esc(it.snd))}</div></div>${exs([[it.ru, it.hint, it.vi].join("|")])}`;
      setGo(T("Дальше"), true); if (S.auto) say(it.ru); break;
    case "pair":
      h = `<div class="kicker">${T("Послушайте и сравните")}</div><div class="pair">${[st.a, st.b].map(x => `<button class="pr" data-say="${esc(x.ru)}">${ICON("sound")}<b>${esc(x.ru)}</b><i>${reading(x.ru, x.hint)}</i><small>${esc(x.vi)}</small></button>`).join("")}</div>
        <p class="hint">${T("Нажимайте на карточки по очереди, пока не услышите разницу")}</p>`;
      setGo(T("Дальше"), true); if (S.auto) say([st.a.ru, st.b.ru], false, i => $$(".pr", body).forEach((x, n) => x.classList.toggle("now", n === i))); break;
    case "num":
      h = `<div class="kicker">${T("Послушайте и наберите число")}</div>${listen(it.ru, st.who)}<div class="num-out" id="numOut" aria-live="polite">&nbsp;</div>
        <div class="keys">${["1", "2", "3", "4", "5", "6", "7", "8", "9", +it.n > 999 ? "000" : "", "0", "x"].map(k => k ? `<button class="nk" data-key="${k}"${k === "x" ? ` aria-label="${T("Стереть")}">${ICON("back")}` : ">" + k}</button>` : "<span></span>").join("")}</div>`;
      if (S.auto) say(it.ru, false, null, st.who); break;
    case "reflex":
      h = `<div class="kicker">${T("Быстрый ответ")}</div>${st.heard ? `<p class="rx-c">${T("Русский говорит вам:")}</p>${audioBtns(st.heard.ru)}` : st.cue ? `<p class="rx-c">${esc(st.cue)}</p>` : ""}
        <p class="rx-h">${st.big ? T("Скажите это число по-русски, пока идёт время") : T("Скажите вслух по-русски, пока идёт время:")}</p><div class="${st.big ? "rx-big" : "q-vi"}">${esc(st.big || it.vi)}</div>
        <div class="rx" id="rx"><svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="35"/><circle class="run" cx="40" cy="40" r="35" pathLength="100"/></svg><span>${ICON("mic")}</span></div>
        <div id="rxA" hidden><div class="big-ph">${esc(it.ru)}</div><div class="ipa">${reading(it.ru, it.hint)}</div>${audioBtns(it.ru)}<p class="rx-h">${T("Успели сказать?")}</p><button class="btn rx-no" id="rxNo">${T("Пока не успеваю")}</button></div>`;
      setGo(T("Показать ответ"), true); break;
    case "story":
      h = `<div class="kicker">${T("Диалог")}</div><h2 class="p-h">${esc(st.story.title)}</h2>
        <div class="st-bar"><button class="btn" data-all="0">▶ ${T("Слушать всё")}</button><button class="btn" data-all="1">0.75× ${T("Медленно")}</button></div>
        <p class="hint">${T("Сначала послушайте. Нажмите на строку, чтобы увидеть перевод")}</p>${storyHtml(st.story)}`;
      setGo(T("К вопросам"), true); break;
    case "choice": {
      const top = st.mode === "ask" ? `<div class="kicker">${T("Вопрос по диалогу")}</div><div class="q-vi">${esc(it.q)}</div>`
        : st.mode === "ru2vi" ? `<div class="kicker">${T("Выберите перевод")}</div><div class="q-ru">${esc(it.ru)}</div><div class="ipa">${reading(it.ru, it.hint)}</div>${audioBtns(it.ru)}`
        : st.mode === "vi2ru" ? `<div class="kicker">${T("Как сказать по-русски?")}</div><div class="q-vi">${esc(it.vi)}</div>`
        : st.mode === "let" ? `<div class="kicker">${T("Как читается эта буква?")}</div><div class="q-ru">${esc(it.ch)}</div>`
        : st.mode === "read" ? `<div class="kicker">${T("Прочитайте слово")}</div><div class="q-ru">${esc(it.ru)}</div>`
        : st.mode === "hear" ? `<div class="kicker">${T("Найдите слово, которое услышали")}</div>${listen(it.ru)}`
        : st.mode === "ear" ? `<div class="kicker">${T("Что прозвучало?")}</div>${listen(it.ru, st.who)}`
        : st.mode === "same" ? `<div class="kicker">${T("Два раза одно и то же или разное?")}</div>${listen(it.ru, st.who)}`
        : st.mode === "beat" ? `<div class="kicker">${T("Какой слог самый сильный?")}</div><div class="q-ru">${esc(bare(it.ru))}</div>${audioBtns(it.ru)}`
        : st.mode === "tone" ? `<div class="kicker">${LINES.ask}</div><div class="q-ru">${esc(noTone(it.ru))}</div>${audioBtns(it.ru)}<p class="hint">${LINES.hint}</p>`
        : st.mode === "pal" ? PAL.ask(st)
        : st.mode === "sign" ? `<div class="kicker">${T("Что написано на вывеске?")}</div><div class="sign s${st.look}"><span>${esc(bare(it.ru).toUpperCase())}</span></div>`
        : `<div class="kicker">${T("Что вы услышали?")}</div>${listen(it.ru)}`;
      h = `${top}<div class="opts">${st.options.map((o, i) => `<button class="opt" data-opt="${i}"><span class="num">${i + 1}</span>${st.sub ? `<span>${esc(o)}${VIET && st.mode !== "ask" ? `<span class="tl in">${tokens(o).map(x => curve(toneOf(x))).join("")}</span>` : ""}<small>${esc(st.sub[o])}</small></span>` : st.mode === "tone" ? `<span class="tl">${o.split(" ").map(curve).join("")}</span>` : esc(o)}</button>`).join("")}</div>`;
      if (st.mode === "ask") h += `<button class="link" id="stAgain">${T("Перечитать диалог")}</button>`;
      if (S.auto && !["vi2ru", "ask", "let", "read", "sign"].includes(st.mode)) say(it.ru.split("|"), false, null, st.who);   // в этих заданиях звук подсказал бы ответ
      break;
    }
    case "tiles":
      h = `<div class="kicker">${st.mode === "vi" ? T("Соберите фразу по-русски") : T("Соберите то, что услышали")}</div>
        ${st.mode === "vi" ? `<div class="q-vi">${esc(it.vi)}</div>` : listen(it.ru)}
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
      h = `<div class="kicker">${T("Скажите вслух")}</div><div class="q-ru">${esc(it.ru)}</div><div class="ipa">${reading(it.ru, it.hint)}</div><div class="gap-vi">${esc(it.vi)}</div>${audioBtns(it.ru)}
        <button class="mic" id="mic" aria-label="${T("Говорить")}">${ICON("mic")}</button><div class="mic-out" id="micOut">${byEar(st) ? ACT.HELP.rec : T("Нажмите на микрофон и произнесите фразу")}</div>`;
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
  if (st.type === "num") $$(".nk", body).forEach(b => b.onclick = () => numKey(st, b.dataset.key));
  if (st.type === "reflex") {
    $("#rxNo").onclick = () => rated(st, false);
    // время пошло, когда договорил русский; если звук не открылся, ждём не больше четырёх секунд
    let ran = false; const run = () => { if (ran || !P || P.steps[P.i] !== st || P.open) return; ran = true; $("#rx").classList.add("tick"); P.clock = setTimeout(() => { if (P && P.steps[P.i] === st) reveal(st); }, 6000); };
    if (st.heard) { say(st.heard.ru, false, i => i === -1 && run()); P.clock = setTimeout(run, 4000); } else run();
  }
}
/* числа: набираем на клавишах, как на кассе */
const onlyNum = s => s.replace(/\D/g, "");
function numKey(st, k) {
  if (P.answered) return;
  const v = P.sel || ""; P.sel = k === "x" ? v.slice(0, -1) : (v + k).slice(0, 9);
  $("#numOut").textContent = (st.item.n.includes(":") ? P.sel.replace(/(\d+)(\d\d)$/, "$1:$2") : /^[1-9]\d{3,}$/.test(P.sel) ? P.sel.replace(/\B(?=(\d{3})+$)/g, ".") : P.sel) || "\u00a0";
  setGo(T("Проверить"), !!P.sel);
}
/* быстрый ответ: сначала говорит она, потом слышит образец и честно отмечает, успела ли */
function reveal(st) {
  clearTimeout(P.clock); P.open = true; P.checkedAt = Date.now();
  $("#rx").hidden = true; $("#rxA").hidden = false; const a = $(".rx-c", $("#pBody")); if (a && st.heard) a.textContent = st.heard.ru + " " + st.heard.vi;
  setGo(T("Да, получилось"), true); if (S.auto) say(st.item.ru);
  $("#rxA").scrollIntoView({ block: "nearest" });
}
function rated(st, ok) {
  if (!P || P.steps[P.i] !== st || !P.open) return;
  record(st, ok); beep(ok); hush(); P.checkedAt = 0; P.i++; P.i >= P.steps.length ? finish() : renderStep();
}

function drawTiles(st) {
  const ans = $("#tAns"), bank = $("#tBank");
  const one = (bi, pos) => `<button class="tile" data-pos="${pos}">${esc(st.bank[bi])}</button>`, last = P.ans.length - 1;
  ans.innerHTML = P.ans.map((bi, pos) => pos < last ? one(bi, pos) : `<span class="t-last">${one(bi, pos)}<span class="t-end">${endMark(st.item.ru)}</span></span>`).join("") ||`<span class="placeholder">${T("Нажимайте на слова ниже")}</span>`;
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
        P.answered = true; record(st, P.miss <= 1); beep(true);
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
// короткое слово и фразу, которую телефон не понял дважды, человек сравнивает с образцом сам
const byEar = st => ACT.REC_OK && (tooShort(st.item.ru) || st.misses > 1);
function tapeSpeak(st) {
  const out = $("#micOut");
  ACT.tape({ ru: st.item.ru, out, mic: $("#mic"), limit: 5000, still: () => P && P.steps[P.i] === st && document.body.contains(out),
    done: () => { if (!P.answered) { P.answered = true; P.spoke = (P.spoke || 0) + 1; } setGo(T("Дальше"), true); },
    deny: () => { out.textContent = T("Микрофон закрыт.") + " " + ACT.HELP.none; setGo(T("Дальше"), true); } });
}
function listenSpeak(st) {
  if (REC) return;                                     // уже слушаем
  if (byEar(st)) return tapeSpeak(st);
  if (P.answered) return;                              // фраза уже засчитана
  const out = $("#micOut"), mic = $("#mic");
  const still = () => P && P.steps[P.i] === st && document.body.contains(out);
  const miss = t => { st.misses = (st.misses || 0) + 1; out.innerHTML = byEar(st) ? T("Телефон плохо понял, это бывает. Нажмите на микрофон, запишите себя и сравните с образцом.") : t; };
  try {
    const r = new SR(); REC = r; r.lang = LANG.tag; r.interimResults = false; r.maxAlternatives = 10;
    mic.classList.add("on"); out.textContent = T("Слушаю…"); out.className = "mic-out";
    r.onresult = e => {
      if (!still()) return;
      const alts = [...e.results[0]].map(a => a.transcript);
      const { score, heard } = ACT.match(st.item.ru, alts);
      if (score >= 0.7) { beep(true); out.innerHTML = T("Отлично! Услышал: «{0}»", esc(heard)); out.className = "mic-out good"; setGo(T("Дальше"), true); P.answered = true; P.spoke = (P.spoke || 0) + 1; }
      else miss(T("Услышал: «{0}». Попробуйте ещё раз — медленнее и чётче.", esc(heard)));
    };
    r.onerror = e => {
      if (!still()) return;
      if (e.error === "not-allowed" || e.error === "service-not-allowed") {
        // на iPhone в режиме «на экране Домой» распознавание недоступно — больше не предлагаем
        S.speakEx = false; if (e.error === "service-not-allowed") S.noSR = 1; save();
        out.textContent = T("Микрофон недоступен на этом устройстве. Задания на произношение отключены (включить можно в Профиле).");
      } else if (e.error !== "aborted") miss(e.error === "no-speech" ? T("Ничего не услышал. Нажмите на микрофон и скажите фразу.") : T("Не расслышал. Попробуйте ещё раз."));
    };
    // бывает, что распознавание молча заканчивает без ответа
    r.onend = () => { REC = null; mic.classList.remove("on"); if (still() && out.textContent === T("Слушаю…")) miss(T("Ничего не услышал. Нажмите на микрофон и скажите фразу.")); };
    r.start();
  } catch (e) { REC = null; mic.classList.remove("on"); out.textContent = T("Распознавание речи недоступно в этом браузере. Нажмите «Пропустить»."); }
}

function record(st, ok) {
  JOY.combo(ok);
  if (!st.retry) { P.total++; if (ok) P.correct++; if (st.srsKey) grade(st.srsKey, ok); }
  // повтор ошибки встаёт в конец, но перед ролью: роль всегда последняя
  if (!ok && !st.retry) P.steps.splice(P.steps.length - (P.steps[P.steps.length - 1].type === "role"), 0, { ...reshuffle(st), retry: true });
}

function check() {
  const st = P.steps[P.i];
  let ok = false, right = "", note = "", sayText = "";
  $$(".opt.sel, .chip.sel").forEach(b => b.classList.remove("sel"));
  if (st.type === "choice") {
    ok = P.sel === st.answer; right = st.mode === "tone" ? st.item.ru : st.answer; sayText = st.mode === "ask" ? "" : st.item.ru;
    note = st.mode === "ask" ? "" : st.mode === "same" ? st.item.vi : st.mode === "sign" ? st.item.ru + ", " + st.item.hint : st.mode === "let" ? st.item.ru + ", " + st.item.hint : st.mode === "vi2ru" ? st.item.vi : st.item.ru + " — " + st.item.vi;
    $$(".opt").forEach(b => { const v = st.options[+b.dataset.opt]; if (v === st.answer) b.classList.add("right"); else if (v === P.sel) b.classList.add("bad"); });
  } else if (st.type === "tiles") {
    const v = P.ans.map(i => st.bank[i]).join(" ");
    ok = norm(v) === norm(st.item.ru); right = st.item.ru; sayText = st.item.ru; note = st.item.vi;
    $("#tAns").classList.add(ok ? "right" : "bad");
    if (ok) { const m = marks(st.item.ru); $$("#tAns .tile").forEach((b, i) => { b.textContent += m[i] || ""; }); $("#tAns .t-end").textContent = ""; }
  } else if (st.type === "gap") {
    ok = P.sel === st.gap.a; right = fillGap(st.gap); sayText = right; note = st.gap.vi;
    $("#blank").classList.add(ok ? "right" : "bad");
    $$(".chip").forEach(b => { const v = st.options[+b.dataset.opt]; if (v === st.gap.a) b.classList.add("right"); else if (v === P.sel) b.classList.add("bad"); });
  }
  if (st.type === "num") {
    ok = P.sel === onlyNum(st.item.n); right = st.item.show; sayText = st.item.ru; note = st.item.ru + ", " + st.item.hint;
    $("#numOut").classList.add(ok ? "right" : "bad");
  }
  P.answered = true; P.checkedAt = Date.now();
  record(st, ok); beep(ok);
  const sh = $("#sheet");
  sh.className = "sheet show " + (ok ? "ok" : "bad");
  sh.innerHTML = `${hero(ok ? "success" : "error")}<div class="sh-b"><div class="sh-t">${ok ? "✓ " + JOY.praise() : "✗ " + T("Правильный ответ:")}</div>
    ${ok && st.type === "choice" && st.mode !== "vi2ru" ? "" : sayText ? `<button class="sh-a" data-say="${esc(sayText)}"${st.who ? ` data-who="${esc(st.who.join("|"))}"` : ""}>${ICON("sound")} ${esc(right)}</button>` : `<div class="sh-a">${esc(right)}</div>`}
    ${note ? `<div class="sh-n">${esc(note)}</div>` : ""}
    ${!ok ? `<div class="sh-n dim">${T("Это задание вернётся в конце урока")}</div>` : ""}</div>`;
  if (P.combo > 2) $(".ac", sh).classList.add("hot");
  if (st.mode === "pal") PAL.told(st, ok); else if (ok) PAL.combo(); else PAL.miss(st, P.sel);
  // шторка ложится поверх урока, ничего не сдвигая; под ней остаётся место, чтобы закрытое можно было прокрутить
  const body = $("#pBody"), pad = document.createElement("i"); pad.className = "p-pad"; pad.style.cssText = `top:${body.scrollHeight - 1}px;height:${Math.max(0, sh.offsetHeight - $(".p-foot").offsetHeight)}px`; body.append(pad);
  if (S.auto && sayText) say(sayText.split("|"), false, null, st.who);
  setGo(T("Дальше"), true);
}

function goClick() {
  if (!P || P.finished) return;
  // случайное двойное нажатие не должно проглатывать экран с правильным ответом
  if (P.checkedAt && Date.now() - P.checkedAt < 400) return;
  const st = P.steps[P.i];
  if (st.type === "story") hush();
  if (st.type === "role" && ACT.next()) return;
  if (st.type === "reflex") return P.open ? rated(st, true) : reveal(st);
  const passive = st.type === "pair" || st.type === "story" || st.type === "theory" || st.type === "intro" || st.type === "letter" || st.type === "speak" || st.type === "match" || st.type === "role";
  if (passive || P.answered) { stopRec(); P.checkedAt = 0; P.i++; return P.i >= P.steps.length ? finish() : renderStep(); }
  check();
}

function finish() {
  if (P.mode === "role") {
    const xp = (P.spoke || 0) * 2;
    if (xp) { addXp(xp); toast(T("+{0} очков", xp)); }
    return closePlayer();
  }
  const l = P.lesson, pct = P.total ? Math.round(P.correct / P.total * 100) : 100, again = !!l && isDone(l.id);
  let xp = 5 + P.correct + (P.spoke || 0) * 2 + (pct === 100 && P.total >= 5 && !again ? 10 : 0), title, sub;
  if (!l) {
    title = T("Повторение завершено"); sub = T("Правильно с первого раза: {0} из {1}. Слова, которые вы помните, вернутся реже, а забытые завтра.", P.correct, P.total);
    if (P.extra) { xp = Math.max(2, Math.round(xp / 3)); sub += " " + T("Это была тренировка сверх расписания, очков за неё меньше."); }
  } else {
    lsDel(partKey());
    const topic = !again && l === l.u.lessons[l.u.lessons.length - 1];
    if (l.items) seed(l.items);
    if (!again) countNew(l.id);
    S.done[l.id] = { best: Math.max(pct, (S.done[l.id] || {}).best || 0), at: Date.now() };
    title = topic ? (nextLesson() ? T("Тема пройдена!") : T("Курс пройден!")) : pct >= 90 ? T("Превосходно!") : pct >= 70 ? T("Хорошая работа!") : T("Урок пройден");
    sub = topic ? (nextLesson() ? T("Следующая тема открыта.") : T("Вы прошли весь курс. Продолжайте повторять слова каждый день.")) : l.items ? T("Новое добавлено в повторение и вернётся завтра.") : T("Продолжайте в том же духе.");
    if (topic) { xp += 20; S.freeze = Math.min(2, S.freeze + 1); }
    if (again) { xp = Math.max(2, Math.round(xp / 3)); sub = T("Урок пройден повторно, очков меньше, чем за новый."); }
  }
  addXp(xp);
  const nl = nextLesson(), due = dueItems().length;
  fill(1); $("#player").classList.remove("flow"); $("#pCombo").hidden = true;
  PAL.hide(); $("#sheet").className = "sheet";
  $("#pBody").innerHTML = `<div class="result">
    ${AppCharacter.pair("success", "idle")}
    <h2>${title}</h2><p>${sub}</p>
    <div id="gift" class="gift"><i class="g-doll">${ART.doll()}</i><div><b>${T("Открываем матрёшку…")}</b></div></div>
    <div class="res-stats"><div><b>+${xp}</b>${T("очков")}</div><div><b>${P.correct}/${P.total}</b>${T("с первого раза")}</div><div><b>${streakNow()}</b>${T("дней подряд")}</div></div>
    ${l && l === l.u.lessons[l.u.lessons.length - 1] ? missionHtml(l.u) : ""}
  </div>`;
  const [text, then] = !l ? [T("Готово"), closePlayer]
    : due >= REVIEW_FIRST ? [T("Повторить слова"), () => startReview(false)]
    : nl && limitHit() ? [T("На сегодня хватит"), closePlayer]
    : nl ? [T("Дальше: {0}", nl.title), () => startLesson(nl)] : [T("К курсу"), closePlayer];
  const g = $("#go"); g.textContent = text; g.disabled = false; g.onclick = () => { g.onclick = goClick; then(); };
  $("#pAlt").hidden = false;
  P.finished = true; JOY.reveal($("#pBody"));
}

/* дело в жизни: урок заканчивается не в приложении, а в настоящем сообщении или разговоре */
const missionHtml = u => !u.mission ? "" : `<div class="mission"><b>${T("Дело в жизни")}</b><p>${esc(u.mission.text)}</p>${u.mission.ru ? `${exs([[u.mission.ru, u.mission.hint, u.mission.vi].join("|")])}<button class="btn" data-copy="${esc(bare(u.mission.ru))}">${T("Скопировать фразу")}</button>` : ""}</div>`;
function copyText(t) {
  const old = () => { const a = document.createElement("textarea"); a.value = t; a.style.cssText = "position:fixed;opacity:0"; document.body.append(a); a.select(); try { document.execCommand("copy"); } catch (e) {} a.remove(); }, ok = () => toast(T("Скопировано. Вставьте в сообщение"));
  if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).then(ok, () => { old(); ok(); }); else { old(); ok(); }
}
const regionPick = () => `<div class="nw-reg">${[["n", T("Юг"), T("Нячанг, Сайгон, Кантхо")], ["b", T("Север"), T("Ханой, Хайфон")]].map(([r, a, b]) => `<button data-r="${r}" aria-pressed="false"><b>${a}</b><small>${b}</small></button>`).join("")}</div>`;
// говор меняет весь вьетнамский текст, поэтому страница открывается заново, а начатый урок собирается с начала
function setRegion(r) { const other = r !== REGION; lsSet("r1_region", r); if (other) { Object.keys(PEOPLE).forEach(id => lsDel("r1_part:" + id)); location.reload(); } return other; }

/* ========== screens ========== */
function render() {
  if (S.tab !== "talk") TALK.leave();
  $$("#tabs button").forEach(b => b.classList.toggle("on", b.dataset.tab === (INNER[S.tab] || S.tab)));
  ({ review: reviewView, dict: dictView, me: meView, photo: PHOTO.view, talk: TALK.view }[S.tab] || homeView)();
}
const CALM = matchMedia("(prefers-reduced-motion: reduce)");
// в уроке персонаж один: дракон там, где учат вьетнамский, медведь там, где учат русский
// тронули персонажа на главном, на входе или на финале: пружинит и ойкает, на главном это видно и в его реплике
addEventListener("click", e => {
  const el = e.target.closest && e.target.closest("#pet, .ac-pair .ac, .pal .ac, .pal-home .ac, .palq .ac"); if (!el) return;
  const ac = el.matches(".ac") ? el : $(".ac", el), r = $(".ac-b", ac).getBoundingClientRect(), at = (v, a, n) => Math.min(.92, Math.max(.08, (v - a) / n)), hit = e.clientX || e.clientY;
  const text = AppCharacter.poke(ac, ...(hit ? [at(e.clientX, r.left, r.width), at(e.clientY, r.top, r.height)] : [])), say = el.id === "pet" && $(".meet .say");
  // вдвоём: второй смеётся вместе с первым
  const two = el.closest(".ac-pair"), other = two && $$(".ac", two).find(x => x !== ac); if (other && !CALM.matches) setTimeout(() => other.isConnected && SOFT.poke(other, .5, .45, .55), 260);
  if (!say) return;
  if (say.dataset.was === undefined) { say.dataset.was = say.textContent; say.style.minWidth = say.offsetWidth + "px"; say.style.minHeight = say.offsetHeight + "px"; }
  say.textContent = text; say.classList.add("cry"); clearTimeout(say.t); say.t = setTimeout(() => { say.textContent = say.dataset.was; delete say.dataset.was; say.classList.remove("cry"); }, 1700);
});
const HERO = VIET ? "dragon" : "bear", hero = (state, small = true) => AppCharacter({ type: HERO, state, small });
// Пока человек смотрит на первый экран, в паузах готовим остальные: размеры букв и позы персонажей.
// Иначе первое открытие каждой вкладки подвисает.
let warmed = false;
function warm() {
  if (warmed || !window.requestIdleCallback) return;
  warmed = true;
  const box = document.createElement("div"); box.className = "warm"; box.setAttribute("aria-hidden", "true"); document.body.append(box);
  const abc = "АБВГДЕабвгдежзийклмнопрстуфхцчшщыьэюя 0123456789 aăâbcdđeêghiklmnoôơpqrstuưvxy áàảãạếềểễệ";
  const jobs = "46/600/-.05 42/600/-.045 40/750/-.025 38/600/-.04 36/600/-.045 34/600/-.045 31/600/-.045 27/600/-.045 27/700/-.03 21/650/0 18/600/0 18/700/0 17/600/0 17/500/0 17/650/0 17/700/0 16/600/0 16/500/0 15/600/0 15/500/0 14/650/0 14/600/0 13/700/0 12/600/0 12/500/0 12/400/0"
    .split(" ").map(k => () => { const [z, w, l] = k.split("/"); box.innerHTML = `<p style="font-size:${z}px;font-weight:${w};letter-spacing:${l}em">${abc}</p>`; });
  jobs.push(() => { AppCharacter.warm(HERO, true); }, () => { AppCharacter.warm(HERO); }, () => { if ("serviceWorker" in navigator) ["bear", "dragon"].forEach(k => CRY[k].forEach(t => fetch(VOX.file(k === "bear" ? "b" : "d", t)).catch(() => {}))); });
  // записи голоса для следующего урока: он откроется сразу со звуком, даже без интернета
  jobs.push(() => { const l = nextLesson(); if (l) VOX.ahead(buildLesson(l).flatMap(voiced)); });
  jobs.push(sosAhead);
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
function go(tab) { S.tab = tab; save(); if (UPD.ready) return location.reload(); render(); window.scrollTo(0, 0); }

function topBar() {
  const dx = dayXp(), pct = Math.min(100, Math.round(dx / S.goal * 100));
  return `<div class="topbar"><button class="tb-me" id="tbMe" title="${T("Профиль")}">${ART.badge(PEOPLE[ME].name)}</button><div class="tb-hi">${PEOPLE[ME].name}</div><button class="tb-sk${S.lastDay === today() ? " on" : ""}" id="tbSk" aria-label="${T("Дней подряд: {0}", streakNow())}">${ICON("flame")}${streakNow() || ""}</button>
    <div class="tb-goal" title="${T("Цель дня")}"><div class="goal-ring" style="--p:${pct}"></div><span>${T("{0} из {1}", dx, S.goal)}</span></div></div>`;
}

// на главном экране только текущая и следующая тема, остальное по кнопке
let allUnits = false;
function homeView() {
  const nl = nextLesson(), due = dueItems().length, rest = limitHit(), revFirst = due >= REVIEW_FIRST, list = TRACKS[S.track];
  const doneAll = LESSONS.filter(l => isDone(l.id)).length, full = u => unitDone(u) === u.lessons.length, doneU = list.filter(full).length;
  const act = ACT.pick(list), part = !!partOf(nl), at = nl ? nl.u.n : 0;
  $("#app").innerHTML = `<section class="home">
      ${topBar()}
      <div class="trk-row"><div class="trk">${[T("Разговор"), T("Счёт")].map((t, i) => `<button data-track="${i}" class="${S.track === i ? "on" : ""}" aria-pressed="${S.track === i}">${t}</button>`).join("")}</div><button class="sos-home" id="sosOpen" aria-label="${T("Нужна помощь")}">SOS</button></div>
      <div class="meet"><button id="pet" aria-label="${T("Погладить")}">${hero(nl ? "idle" : "reward", false)}</button><p class="say">${esc(JOY.hello())}</p></div>
      ${nl ? `<div class="kicker">${esc(nl.title)}</div><h1${nl.u.title.length > 22 ? ' class="long"' : ""}>${esc(nl.u.title)}</h1>` : `<h1>${T("Курс пройден!")}</h1>`}
      ${nl ? `${JOY.way(nl.u)}<p>${JOY.goal(nl)}</p>` : `<p>${T("Пройдено тем: {0} из {1}", doneU, list.length)}</p>`}
      ${revFirst ? `<button class="btn sun big" id="revFirst">${T("Сначала повторить · {0}", batchOf(due))}</button>` : ""}
      ${nl && rest ? `<p><b>${T("На сегодня нового хватит.")}</b> ${T("Завтра продолжим.")}</p><button class="link" id="cont">${T("Всё равно продолжить")}</button>`
        : nl ? `<button class="btn ${revFirst ? "ghost" : "sun"} big" id="cont">${part ? T("Закончить урок") : doneAll ? T("Продолжить") : T("Начать")}</button>` : ""}</section>
    ${!S.seenIntro ? `<div class="card tutor"><div class="tutor-h">${T("Как всё устроено")}</div>
      <ul><li>${T("Каждый день короткое повторение и новые уроки: {0}.", S.newPerDay)}</li>
      <li>${T("Слушайте и повторяйте вслух, можно шёпотом.")}</li>
      <li>${T("Русские буквы знать не нужно: рядом написано, как прочитать.")}</li>
      <li>${T("Ошиблись — ничего страшного: слово придёт ещё раз.")}</li></ul>
      <button class="btn" id="introOk">${T("Понятно")}</button></div>` : ""}
    ${(due && !revFirst) || (!due && seenAll()) ? `<div class="card rev-mini" id="revMini"><div><b>${due ? T("На повторение: {0}", due) : T("Повторение")}</b><small>${due ? T("Сначала повторите — так слова не забываются") : T("На сегодня всё вспомнено")}</small></div><span class="arrow">›</span></div>` : ""}
    ${act ? `<button class="pics act-home" id="actOpen"><b>${T("Сыграть роль")}<small>${T("Диалог «{0}»: отвечайте вслух за героя", esc(act.story.title))}</small></b>${ICON("next")}</button>` : ""}
    ${doneAll ? `<button class="pics inst-home" data-install hidden><b>${T("Поставить на экран телефона")}<small>${T("Откроется как приложение и будет работать без интернета")}</small></b>${ICON("next")}</button>` : ""}
    ${doneAll && rest && !S.rem ? `<button class="pics rem-home" id="remOpen"><b>${T("Напоминать о занятии")}<small>${T("Каждый день в удобное время, в календаре телефона")}</small></b>${ICON("next")}</button>` : ""}
    <h3 class="sec">${allUnits ? T("Все темы") : T("Сейчас учим")}</h3>${(allUnits ? list : list.slice(at, at + 2)).map(unitCard).join("")}
    <button class="btn" id="allU">${allUnits ? T("Свернуть список") : T("Все темы курса")}</button>`;
  const on = (id, f) => { const b = $(id); if (b) b.onclick = f; };
  on("#allU", () => { allUnits = !allUnits; homeView(); });
  on("#actOpen", () => ACT.play(act));
  on("#sosOpen", sosView); on("#tbSk", JOY.open); PAL.scene($(".meet"));
  $$("[data-track]").forEach(b => b.onclick = () => { S.track = +b.dataset.track; S.open = ""; save(); homeView(); });
  if (!VIET && !lsGet("r1_region") && !homeView.asked) {   // профиль старше, чем выбор говора: спросить один раз при открытии
    homeView.asked = true; modal(`<div id="askReg"><h2>${T("На каком говоре вы говорите?")}</h2>${regionPick()}<p class="muted">${T("Весь курс будет на привычном для вас говоре. Поменять можно в профиле.")}</p></div>`);
    $$("#askReg [data-r]").forEach(b => b.onclick = () => { if (!setRegion(b.dataset.r)) $("#modal").hidden = true; });
  }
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

const exs = list => `<div class="exs">${(list || []).map(s => { const [ru, hint, vi] = s.split("|"); return `<button class="ex" data-say="${esc(ru)}"><span class="ex-ic">${ICON("sound")}</span><span><b>${esc(ru)}</b><i>${reading(ru, hint)}</i><small>${esc(vi)}</small></span></button>`; }).join("")}</div>`;
function cheatSheet(u) {
  modal(`<div class="kicker">${T("Шпаргалка")}</div><h2 class="p-h">${esc(u.title)}</h2>` + [...(u.tips || []), ...(u.story && u.story.tip ? [u.story.tip] : [])].map(b => `<h3 class="m-h">${esc(b.h)}</h3><div class="theory">${b.t}</div>${exs(b.ex)}`).join("")
    + (u.letters ? `<h3 class="m-h">${esc(u.letters.h)}</h3><div class="theory">${u.letters.t}</div><div class="abc">${u.letters.list.map(x => `<button class="ex" data-say="${esc(x.ru)}"><b>${esc(x.ch)}</b><i>${esc(x.snd)}</i></button>`).join("")}</div>` : "")
    + (u.phrases.length ? `<h3 class="m-h">${T("Фразы темы")}</h3><div class="wlist">${u.phrases.map(wordRow).join("")}</div>` : "") + `<h3 class="m-h">${T("Слова темы")}</h3><div class="wlist">${u.words.map(wordRow).join("")}</div>` + missionHtml(u));
}

function reviewView() {
  const due = dueItems(), seen = seenAll(), mine = mineList();
  const hard = Object.entries(S.srs).filter(([k, r]) => r.l > 0 && ITEMS.has(k)).sort((a, b) => b[1].l - a[1].l).slice(0, 12).map(([k]) => ITEMS.get(k));
  $("#app").innerHTML = backBar(T("Повторение")) + `<div class="card hero">
    <div class="kicker">${T("Пора вспомнить")}</div>
    <div class="hero-pct">${due.length}</div><div class="hero-meta-l">${due.length ? T("слов и фраз ждут повторения") : seen ? T("на сегодня всё повторено") : T("пока нечего повторять — пройдите первый урок")}</div>
    ${due.length ? `<button class="btn primary big" id="revGo">${T("Повторить {0}", batchOf(due.length))}</button>` : seen ? `<button class="btn big" id="revForce">${T("Дополнительная тренировка")}</button>` : ""}
    </div>
    <div class="card"><p class="muted">${T("Каждое слово возвращается тогда, когда вы начинаете его забывать: через 1 день, 3, 7, 16, 35 дней… Если ошиблись — слово начинает путь заново. Так слова переходят в долгую память.")}</p>
    <div class="stats3"><div><b>${seen}</b>${T("в работе")}</div><div><b>${learnedCount("w") + learnedCount("p") + learnedCount("m")}</b>${T("закреплено")}</div><div><b>${Object.values(S.srs).filter(r => r.s >= 4).length}</b>${T("в долгой памяти")}</div></div></div>
    ${mine.length ? `<h3 class="sec">${T("Мои фразы")}</h3><div class="card wlist">${mine.map(it => `<div class="w-own">${wordRow(it)}<button class="w-del" data-drop="${esc(it.k)}" aria-label="${T("Убрать фразу: {0}", esc(it.ru))}">✕</button></div>`).join("")}</div>` : ""}
    ${hard.length ? `<h3 class="sec">${T("Трудные слова")}</h3><div class="card wlist">${hard.map(wordRow).join("")}</div>` : ""}`;
  bindBack();
  const g = $("#revGo"); if (g) g.onclick = () => startReview(false);
  $$("[data-drop]").forEach(b => b.onclick = () => { if (confirm(T("Убрать фразу из повторения?"))) { dropPhrase(b.dataset.drop); reviewView(); } });
  const f = $("#revForce"); if (f) f.onclick = () => startReview(true);
}

function wordRow(it) {
  const r = S.srs[it.k];
  const lvl = r ? Math.min(r.s, 5) : -1;
  return `<button class="wrow" data-say="${esc(it.ru)}"><span class="w-ru">${esc(it.ru)} <i>${esc(it.hint)}</i></span><span class="w-vi">${esc(it.vi)}</span>
    <span class="dots" title="${T("Сила запоминания")}">${[0, 1, 2, 3, 4].map(i => `<i class="${i < lvl ? "on" : ""}"></i>`).join("")}</span></button>`;
}

let dictQ = "", dictAll = null;
// внутренний экран: «Назад» видна и под пальцем, ведёт туда же, куда кнопка телефона
const backBar = name => `<div class="bk"><button id="bkGo" aria-label="${T("Назад")}">${ICON("back")}</button><h1>${name}</h1></div>`;
const bindBack = () => { $("#bkGo").onclick = () => go(INNER[S.tab] || "home"); };
/* ========== «Нужна помощь»: доступна с первого дня, тема при этом может быть закрыта ========== */
const SOS_SAY = SOS.say.map(ru => COURSE.flatMap(u => [...u.phrases, ...u.tips.flatMap(t => t.ex || [])]).find(s => s.split("|")[0] === ru)).filter(Boolean).map(VI);
function sosView() {
  modal(`<div class="sos"><h2 class="p-h">${T("Нужна помощь")}</h2><h3 class="m-h">${esc(SOS.where)}</h3><div class="sos-tel">${SOS.tel.map(s => { const [n, who] = VI(s).split("|"); return `<a href="tel:${n}"><b>${n}</b><small>${esc(who)}</small></a>`; }).join("")}</div>
    <p class="muted">${T("Нажмите на фразу, и она прозвучит. Или покажите экран тому, кто рядом.")}</p>${exs(SOS_SAY)}</div>`);
}
// записи этих фраз кладём на телефон заранее: помощь нужна и без интернета. Сохраняет их sw.js, поэтому ждём, когда он возьмёт страницу
function sosAhead() {
  if (!("serviceWorker" in navigator)) return;
  const go = () => VOX.ahead(SOS_SAY.map(s => [s.split("|")[0]]));
  if (navigator.serviceWorker.controller) go(); else navigator.serviceWorker.addEventListener("controllerchange", go, { once: true });
}

function dictView() {
  if (dictAll === null) dictAll = !seenAll();   // своих слов ещё нет: сразу показываем весь курс
  const own = mineList(), units = own.length ? [{ title: T("Мои фразы"), words: [], phrases: own }, ...UNITS] : UNITS;
  const total = units.reduce((n, u) => n + [...u.words, ...u.phrases].filter(it => ITEMS.get(it.k) === it).length, 0);
  $("#app").innerHTML = backBar(T("Словарь")) + `<div class="card"><input id="dq" class="type-in" placeholder="${T("Поиск: по-русски или по-вьетнамски")}" value="${esc(dictQ)}">
    <div class="seg"><button data-f="0" class="${dictAll ? "" : "on"}">${T("Мои слова ({0})", seenAll())}</button><button data-f="1" class="${dictAll ? "on" : ""}">${T("Весь курс ({0})", total)}</button></div></div>
    <div id="dlist"></div>`;
  const draw = () => {
    // набрали без вьетнамских значков (tam biet) — ищем тоже без них
    const q = norm(dictQ), bare = s => norm(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d"), f = q === bare(q) ? bare : norm;
    const out = units.map(u => {
      const list = [...u.words, ...u.phrases].filter(it => ITEMS.get(it.k) === it && (dictAll || S.srs[it.k]) && (!q || [it.ru, it.vi, it.hint].some(s => f(s).includes(q))));
      return list.length ? `<h3 class="sec">${esc(u.title)}</h3><div class="card wlist">${list.map(wordRow).join("")}</div>` : "";
    }).join("");
    $("#dlist").innerHTML = out || `<div class="card muted center">${dictAll || q ? T("Ничего не найдено") : T("Здесь появятся слова из пройденных уроков")}</div>`;
  };
  draw(); bindBack();
  $("#dq").oninput = e => { dictQ = e.target.value; draw(); };
  $$(".seg button").forEach(b => b.onclick = () => { dictAll = b.dataset.f === "1"; dictView(); });
}

function meView() {
  const name = PEOPLE[ME].name;
  $("#app").innerHTML = `<div class="me-n"><h1>${name}</h1><p>${ACC.place()}</p></div>
    <div class="nums">
    <div class="stats3"><div><b>${S.xp}</b>${T("очков")}</div><div><b>${streakNow()}</b>${T("дней подряд")}</div><div><b>${UNITS.filter(u => unitDone(u) === u.lessons.length).length}</b>${T("тем пройдено")}</div></div>
    <div class="stats3"><div><b>${learnedCount("w")}</b>${T("слов выучено")}</div><div><b>${learnedCount("p")}</b>${T("фраз")}</div><div><b>${LESSONS.filter(l => isDone(l.id)).length}</b>${T("уроков")}</div></div></div>
    <div class="card links"><button data-go="dict">${ICON("book")}<span>${T("Словарь")}</span>${ICON("next")}</button></div>
    <button class="btn primary" id="bInst" data-install hidden>${T("Установить на телефон")}</button>
    ${ACC.mine()}
    <details class="fold"><summary class="sec">${T("Настройки")}</summary><div class="card set">
    <label>${T("Имя")}<input id="sName" class="set-in" maxlength="20" autocomplete="off" value="${name}"></label>
    ${VIET ? "" : `<label>${T("Говор")}<select id="sReg">${[["n", T("Юг")], ["b", T("Север")]].map(([v, t]) => `<option value="${v}" ${REGION === v ? "selected" : ""}>${t}</option>`).join("")}</select></label>`}
    <label>${T("Цель дня")}<select id="sGoal">${[20, 30, 50, 100].map(v => `<option value="${v}" ${S.goal === v ? "selected" : ""}>${T("{0} очков ≈ {1} мин", v, Math.round(v / 3))}</option>`).join("")}</select></label>
    <label>${T("Новых уроков в день")} <span id="npdV">${S.newPerDay}</span><input type="range" id="sNpd" min="1" max="5" step="1" value="${S.newPerDay}"></label>
    <label>${T("Напоминание о занятии")}<select id="sRem"><option value="">${T("Выберите время")}</option>${["07:00", "08:00", "09:00", "12:00", "15:00", "18:00", "19:00", "20:00", "21:00", "22:00"].map(v => `<option ${S.rem === v ? "selected" : ""}>${v}</option>`).join("")}</select></label>
    <button class="btn" id="bRem" ${S.rem ? "" : "disabled"}>${T("Добавить в календарь")}</button>
    <label>${T("Скорость речи")} <span id="rateV">${S.rate.toFixed(2)}</span><input type="range" id="sRate" min="0.5" max="1.2" step="0.05" value="${S.rate}"></label>
    <button class="btn" id="sTest">${ICON("sound")} ${T("Проверить голос")}</button>
    ${toggle("auto", T("Автоозвучка слов"))}${toggle("sound", T("Звуки кнопок и ответов"))}${SR ? toggle("speakEx", T("Задания на произношение (микрофон)")) : ""}${toggle("unlockAll", T("Открыть все уроки"))}
    </div></details>
    ${speedView()}
    <details class="fold"><summary class="sec">${T("Прогресс")}</summary><div class="card set">
    <p class="muted">${T("Чтобы не потерять прогресс или перейти на другой телефон, сохраните копию, а там загрузите её.")}</p>
    <button class="btn" id="bExp">${T("Сохранить копию прогресса")}</button>
    <label class="btn file">${T("Загрузить копию")}<input type="file" id="bImp" accept="application/json,.json" hidden></label>
    <button class="btn danger" id="bReset">${T("Сбросить весь прогресс")}</button>
    <button class="btn danger" id="bDel">${T("Удалить профиль")}</button>${ACC.wipe()}</div></details>
    <button class="btn" id="bOut">${T("Сменить профиль")}</button>
    <p class="muted center small">${T("Тем: {0} · слов: {1} · фраз: {2}", UNITS.length, ALL_WORDS.length, ALL_PHRASES.length)}</p>`;
  const hello = () => say(UNITS[0].phrases[0].ru);
  ACC.bindMe();
  PWA.bind($("#app"));
  $$("[data-go]").forEach(b => b.onclick = () => go(b.dataset.go));
  if (!VIET) $("#sReg").onchange = e => { save(); setRegion(e.target.value); };
  $("#sGoal").onchange = e => { S.goal = +e.target.value; save(); };
  $("#sRem").onchange = e => { S.rem = e.target.value; $("#bRem").disabled = !S.rem; save(); };
  $("#bRem").onclick = remind;
  $("#sNpd").oninput = e => { S.newPerDay = +e.target.value; $("#npdV").textContent = S.newPerDay; save(); };
  $("#sRate").oninput = e => { S.rate = +e.target.value; $("#rateV").textContent = S.rate.toFixed(2); save(); };
  $("#sTest").onclick = hello;
  $$(".tg input").forEach(i => i.onchange = () => { S[i.dataset.k] = i.checked; save(); });
  $("#bExp").onclick = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: "application/json" }));
    a.download = LANG.file + "-" + today() + ".json"; a.click();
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
    lsDel(stateKey()); lsDel(partKey()); ["r1_talk:", "r1_in:", "r1_sync:", "r1_room:", "r1_rooms:"].forEach(k => lsDel(k + ME)); Object.keys(localStorage).filter(k => k.startsWith("r1_rl:" + ME + ":")).forEach(lsDel); delete PEOPLE[ME]; keepPeople(); logout();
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
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Noi tieng Nga//VI", "BEGIN:VEVENT", "UID:noi-" + LANG.file + "-daily", "DTSTAMP:" + from, "DTSTART:" + from, "DTEND:" + to, "RRULE:FREQ=DAILY", "SUMMARY:" + T("Русский, 15 минут"), "URL:" + url, "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + T("Русский, 15 минут"), "TRIGGER:PT0M", "END:VALARM", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" })); a.download = LANG.file + ".ics"; a.click();
}

/* ========== вход: выбор или создание профиля ========== */
const TAG = T("Разговорный русский: с нуля до живого разговора");
let LG = null;
const toNew = () => toStep(!Object.keys(PEOPLE).length && !toNew.skip && PWA.gate() ? "inst" : "new");
const toStep = s => { LG = { step: s }; drawLogin(); $("#login").scrollTop = 0; };
function showLogin(first) {
  ME = null; document.body.classList.add("in-login");
  $("#login").hidden = false;
  toStep(first || "who");
}
function drawLogin() {
  const box = $("#login"), list = Object.keys(PEOPLE);
  if (LG.step === "lang" || (LG.step === "who" && !list.length)) {
    // сначала язык: от него зависит и курс, и все надписи. Другой язык — страница открывается заново и сразу продолжает
    box.innerHTML = `<div class="lg-wrap hi">${list.length ? `<button class="p-x lg-back" id="lgBack" aria-label="${T("Назад")}">‹</button>` : ""}${AppCharacter.pair()}<h1>${HELLO.h}</h1><p class="muted">${HELLO.p}</p>
      <div class="hi-go">${["ru", "vi"].map(k => `<button class="lg-my" data-my="${k}" lang="${k}"><i>${HELLO[k][0]}</i><span><b>${HELLO[k][1]}</b><small>${HELLO[k][2]}</small></span>${ICON("next")}</button>`).join("")}</div></div>`;
    if (list.length) $("#lgBack").onclick = () => toStep("who");
    // дальше установка: на iPhone и в окне Telegram начатое здесь в приложение не перейдёт
    $$("[data-my]", box).forEach(b => b.onclick = () => { lsSet("r1_my", b.dataset.my); if (b.dataset.my !== MY) { try { sessionStorage.setItem("r1_new", "1"); } catch (e) {} location.reload(); } else toNew(); });
  } else if (LG.step === "who") {
    const two = new Set(list.map(k => PEOPLE[k].l)).size > 1;   // на телефоне занимаются оба: подписываем, кто что учит
    box.innerHTML = `<div class="lg-wrap">${AppCharacter.pair()}<h1>${APP}</h1><p class="muted">${T("Кто сейчас занимается?")}</p>
      <div class="who">${list.map(k => `<button class="who-b" data-who="${k}"><span>${ART.badge(PEOPLE[k].name)}</span>${PEOPLE[k].name}${two ? `<small>${HELLO[PEOPLE[k].l][2]}</small>` : ""}</button>`).join("")}
        <button class="who-b new" id="whoNew">${ICON("user")}<b>${T("Новый профиль")}<small>${T("Напишите имя и начинайте")}</small></b></button></div></div>`;
    $$("[data-who]", box).forEach(b => b.onclick = () => enter(b.dataset.who));
    $("#whoNew").onclick = () => toStep("lang");
  } else if (LG.step === "get") {
    const g = PWA.page();
    box.innerHTML = `<div class="lg-wrap gt">${AppCharacter.pair()}<div class="gt-h"><h1>${APP}</h1><p>${TAG}. ${T("Два коротких урока в день. Бесплатно и без регистрации.")}</p></div>
      <div class="gt-card"><h2>${g.title}</h2>${g.html}</div>
      <button class="link gt-skip" id="getSkip">${g.skip}</button></div>`;
    g.bind($(".gt-card", box));
    $("#getSkip").onclick = () => { toNew.skip = true; toStep("who"); };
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
      <p class="nw-q">${T("Вы женщина или мужчина?")}</p>
      <div class="nw-who">${[1, 0].map(f => `<button data-f="${f}" aria-pressed="false"><b>${f ? T("Женщина") : T("Мужчина")}</b></button>`).join("")}</div>
      ${VIET ? "" : `<p class="nw-q">${T("На каком говоре вы говорите?")}</p>${regionPick()}`}
      <button class="btn sun big" id="nwGo" disabled>${T("Начать")}</button>
      <p class="muted small">${T("Без регистрации и пароля. Имя и прогресс хранятся только на этом телефоне.")}</p></div>`;
    const inp = $("#nwName"), start = $("#nwGo"), ready = () => { start.disabled = !cleanName(inp.value) || LG.f === undefined || !(VIET || LG.r); };
    $$(".nw-reg button", box).forEach(b => b.onclick = () => { LG.r = b.dataset.r; inp.blur(); ready(); $$(".nw-reg button", box).forEach(x => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b); }); });
    $("#lgBack").onclick = () => toStep("who");
    inp.oninput = ready;
    inp.onkeydown = e => { if (e.key === "Enter") { inp.blur(); if (!start.disabled) start.click(); } };
    $$(".nw-who button", box).forEach(b => b.onclick = () => {
      LG.f = b.dataset.f === "1"; inp.blur(); ready();
      $$(".nw-who button", box).forEach(x => { const on = x === b; x.classList.toggle("on", on); x.setAttribute("aria-pressed", on); });
    });
    start.onclick = () => {
      const reg = LG.r, id = "u" + Date.now(); PEOPLE[id] = { name: cleanName(inp.value), f: LG.f, l: MY }; keepPeople();
      // просим браузер не стирать прогресс, когда на телефоне мало места
      try { navigator.storage.persist().catch(() => {}); } catch (e) {}
      // другой говор: сразу открыть страницу заново. Сначала войти нельзя: вход двигает историю «Назад», и перезагрузка срывается
      lsSet(ME_KEY, id); if (VIET || !setRegion(reg)) enter(id);
    };
  }
}
function enter(who) {
  lsSet(ME_KEY, who); if (PEOPLE[who].l !== MY || (!VIET && !PEOPLE[who].f !== MAN)) return location.reload();   // другой курс или другой род: надписи и уроки собираются заново
  ME = who; S = load(); topUp();
  $("#login").hidden = true; $("#login").innerHTML = ""; document.body.classList.remove("in-login");
  S.tab = "home"; save(); render(); warm(); window.scrollTo(0, 0); PHOTO.shared(); ACC.sync(); TALK.arrive();
}
function logout() { TALK.leave(); TALK.drop(); lsDel(ME_KEY); S = fresh(); showLogin(); }

const toggle = (k, label) => `<label class="tg"><span>${label}</span><input type="checkbox" data-k="${k}" ${S[k] ? "checked" : ""}><i></i></label>`;

// Сколько ждали переводчик на этом телефоне: обычный случай (середина) и самый долгий. Слов здесь нет, наружу не уходит
function speedView() {
  const all = LIVE.times().filter(x => !x.old); if (!all.length) return "";
  const row = (name, k) => { const v = all.map(x => x[k]).filter(x => x > 0).sort((a, b) => a - b); return v.length ? `<p>${name}: <b>${T("{0} с", (v[v.length >> 1] / 1000).toFixed(1))}</b> <span class="muted small">${T("самое долгое {0} с", (v.at(-1) / 1000).toFixed(1))}</span></p>` : ""; };
  return `<details class="fold" id="speed"><summary class="sec">${T("Скорость перевода")}</summary><div class="card set">
    ${row(T("Микрофон включился"), "mic")}${row(T("Связь с переводчиком"), "open")}${row(T("Первые слова на экране"), "text")}${row(T("Перевод после конца речи"), "end")}
    <p class="muted small">${T("Фраз: {0} · повторили сами: {1} · не вышло: {2}", all.length, all.filter(x => x.redo).length, all.filter(x => x.why && x.why !== "empty").length)}</p></div></details>`;
}
function modal(html) {
  const m = $("#modal"); $("#mBody").innerHTML = html; m.hidden = false; $("#mBody").scrollTop = 0;
}
let toastT;
function toast(t) { const el = $("#toast"); el.textContent = t; el.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove("show"), 2200); }

/* ========== системная «Назад» ========== */
// В истории браузера столько записей, сколько экранов открыто поверх «Учёбы».
// «Назад» закрывает верхний, а из приложения выходит только с «Учёбы».
const BACK = { at: (history.state && history.state.r1) || 0, own: 0 };
const INNER = { dict: "me", review: "home" }; // внутренний экран → вкладка, из которой он открыт и куда возвращает «Назад»
function depth() {
  const m = $("#modal").hidden ? 0 : 1;
  if (!$("#login").hidden) return m + (!LG || LG.step === "who" || LG.step === "get" ? 0 : 1);
  if (!ME) return m;
  return m + ($("#player").hidden ? 0 : 1) + (S.tab === "home" ? (allUnits ? 1 : 0) : INNER[S.tab] || (S.tab === "talk" && TALK.deep) ? 2 : 1);
}
function closeTop() {
  const tap = q => { const b = $(q); if (b) b.click(); };
  if (!$("#modal").hidden) return tap("#mClose");
  if (!$("#login").hidden) return tap("#lgBack");
  if (!$("#player").hidden) return tap("#pClose");
  if (S.tab === "home") { allUnits = false; homeView(); return scrollTo(0, 0); }
  if (S.tab === "talk" && TALK.deep) return TALK.up();   // из комнаты в список комнат
  glide(INNER[S.tab] || "home");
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
  const s = e.target.closest("[data-say]"); if (s) say(s.dataset.say.split("|"), false, null, s.dataset.who && s.dataset.who.split("|"));
  const sl = e.target.closest("[data-slow]"); if (sl) say(sl.dataset.slow.split("|"), true, null, sl.dataset.who && sl.dataset.who.split("|"));
  const c = e.target.closest("[data-copy]"); if (c) copyText(c.dataset.copy);
  const n = e.target.closest("[data-learn]"); if (n && !n.disabled) { learnPhrase(n.dataset.learn, n.dataset.vi); n.disabled = true; n.innerHTML = ICON("check") + T("Уже в повторении"); toast(T("Фраза придёт в повторении")); }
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
  if (st && st.type === "num" && /^(\d|Backspace)$/.test(e.key)) return numKey(st, e.key === "Backspace" ? "x" : e.key);
  if (st && !P.answered && /^[1-4]$/.test(e.key) && (st.type === "choice" || st.type === "gap")) {
    const b = $$(st.type === "choice" ? ".opt" : ".chip")[+e.key - 1]; if (b) b.click();
  }
});

/* ========== запуск ========== */
(function boot() {
  const who = lsGet(ME_KEY), get = PWA.wanted(); // get: пришли по ссылке «скачать»
  if (!PEOPLE[who]) {
    let go = null; try { go = sessionStorage.getItem("r1_new"); sessionStorage.removeItem("r1_new"); } catch (e) {}
    showLogin(get ? "get" : "who"); if (go) toNew(); return;
  }
  ME = who; S = load(); topUp();
  render(); warm(); PHOTO.shared(); ACC.back(); ACC.sync(); TALK.arrive();
  if (get) PWA.sheet(); else TALK.wake();
})();
/* Новая версия приходит сама: развернули приложение — спрашиваем сайт, скачалась — перезагружаем страницу.
   Только на главном, когда ничего не открыто; урок, разговор и снимок не прерываем, там ждём смены вкладки (go). */
if ("serviceWorker" in navigator) {
  const sw = navigator.serviceWorker; let had = !!sw.controller;
  const swap = () => { if (UPD.ready && ME && S.tab === "home" && !P && $("#modal").hidden && $("#login").hidden) location.reload(); };
  sw.addEventListener("controllerchange", () => { UPD.ready = had; had = true; swap(); });   // самая первая установка не в счёт
  const nudge = w => { if (w && w.state === "installed") w.postMessage("swap"); };   // скачалась, но не включилась
  const watch = r => { const w = r.installing; if (w) w.addEventListener("statechange", () => setTimeout(nudge, 1000, w)); nudge(r.waiting); };
  document.addEventListener("visibilitychange", () => { if (document.hidden) return; swap(); sw.getRegistration().then(r => { if (r) { nudge(r.waiting); return r.update(); } }).catch(() => {}); });
  window.addEventListener("load", () => sw.register("sw.js").then(r => { watch(r); r.addEventListener("updatefound", () => watch(r)); }).catch(() => {}));
}
