/* Экран «Переводчик»: одна кнопка микрофона и лента разговора. Разговор лежит только на этом телефоне (r1_talk:профиль), звук не сохраняется. */
const TALK = (() => {
  const SHORT = { ru: "РУ", vi: "VIỆT", en: "EN" }, KEEP = 100;
  const NAME = l => ({ ru: T("Русский"), vi: T("Вьетнамский"), en: T("Английский") })[l], SAID = l => ({ ru: T("Это был русский"), vi: T("Это был вьетнамский"), en: T("Это был английский") })[l];
  const PAIRS = [["ru", "vi"], ["ru", "en"], ["vi", "en"]].sort((x, y) => y.includes(MY) - x.includes(MY));
  let job = null, turn = 0, phase = "", sec = 99, now = null, err = "", again = null, sound = null, left = null, asked = "", ended = 0;   // sound — звук последней фразы, только в памяти

  const logKey = () => "r1_talk:" + ME;
  const log = () => { try { const x = JSON.parse(lsGet(logKey()) || "[]"); return Array.isArray(x) ? x : []; } catch (e) { return []; } };
  const keep = list => lsSet(logKey(), JSON.stringify(list.slice(-KEEP)));
  const pair = () => room && room.lang ? [MY, room.lang] : PAIRS.find(p => p.join() === S.pair) || PAIRS[0];

  function speak(text, l) { if (LIVE.mute(l)) return false; hush(); return LIVE.say(text, l, S.voice); }

  const WHY = k => ({
    denied: T("Телефон не даёт микрофон. Разрешите его этому сайту в настройках браузера."), nomic: T("Микрофон не включился. Откройте сайт в Chrome или Safari."),
    empty: T("Ничего не расслышал. Поднесите телефон ближе и скажите ещё раз."), net: T("Нет связи. Проверьте интернет и попробуйте ещё раз."),
    limit: T("Ваши минуты перевода закончились."), day: T("На сегодня вы наговорили всё, что можно. Продолжим завтра."), all: T("На сегодня перевод закончился у всех. Продолжим завтра."),
    slow: T("Слишком часто. Подождите минуту."), texts: T("Сообщения на сегодня закончились. Говорить можно."), auth: T("Войдите в аккаунт ещё раз."),
  })[k] || T("Сервис сейчас занят. Попробуйте ещё раз через минуту.");

  /* ---------- комната по QR ---------- */
  // Каждый говорит в свой телефон на своём языке, перевод звучит у собеседника. Минуты обоих списываются здесь
  let room = null, opening = false;   // { me, code, link, on (собеседник на связи), lang, up (есть связь с комнатой), now (собеседник говорит), late }
  const roomKey = () => "r1_room:" + ME;
  function drop() { ROOM.pen(null); if (!room) return; room.link.stop(); room = null; }
  function connect(code) {
    const r = room = { me: ME, code, on: false, lang: "", up: false, now: false, late: null, sent: [] }; sound = null; again = null;
    r.link = ROOM.join(code, "k." + NET.key(), (what, x) => {
      if (room !== r) return;
      if (r.me !== ME) return drop();   // профиль сменили
      if (what === "bye") {
        room = null; ROOM.pen(null); lsDel(roomKey()); const more = ["limit", "day", "all", "auth"].includes(x.why); if (more) err = x.why;
        if (!more) toast(x.why === "again" ? T("Разговор открыт на другом экране") : T("Комната закрыта"));
      }
      else if (what === "link") { r.up = x; if (!x) r.now = false; }
      else if (what === "hi" || what === "peer") { r.on = x.on; r.lang = x.lang; if (!x.on) r.now = false; }
      else if (what === "now") { r.now = x.on; if (S.tab === "talk") drawNow(); return; }
      else if (what === "left") { left = { ...left, speech: x.speech }; if (S.tab === "talk") drawLeft(); return; }
      else if (what === "say") {
        r.now = false; const list = log(); if (list.some(y => String(y.id) === x.id)) return;
        if (x.re) {   // собеседник поправил или убрал свою фразу: вслух не повторяем
          keep(ROOM.amend(list, { ...x, r: code }, y => y.r !== code || y.from === MY)); if (r.late && r.late.id === x.re) r.late = x.text ? { ...r.late, text: x.text, to: x.to } : null; else if (!x.text) hush();
          if (S.tab === "talk") draw(); return;
        }
        keep([...list, { ...x, r: code }]); sound = null; if (S.tab !== "talk" || document.hidden) return toast(T("Собеседник ответил в переводчике"));
        if (x.w) { try { navigator.vibrate(60); } catch (e) {} }   // написанное не читаем вслух: для этого есть «Послушать»
        else if (job) r.late = x; else speak(x.to, x.tl);   // пока человек говорит, чужой голос попал бы в микрофон
      }
      if (S.tab === "talk") { draw(); down(); }
    });
  }
  async function invite() {
    if (room || opening) return; leave(); opening = true; err = ""; LIVE.wake(); const who = ME;
    try { const { code } = await NET.call("POST", "/api/room", { my: MY }); if (ME !== who) return; lsSet(roomKey(), code); connect(code); }
    catch (e) { err = e.kind; } finally { opening = false; if (S.tab === "talk") { draw(); down(); } }
  }
  async function hang() {
    if (!room) return; const r = room; leave();
    try { await NET.call("DELETE", "/api/room"); } catch (e) { if (e.kind !== "auth") return toast(T("Нет связи. Проверьте интернет и попробуйте ещё раз.")); }   // не закрылась: гость ещё может говорить за ваш счёт
    if (room === r) { drop(); lsDel(roomKey()); if (S.tab === "talk") draw(); }
  }
  let count = 0;
  const mine = x => !!room && x.r === room.code && x.from === MY && x.tl === room.lang;   // свою фразу в открытой комнате можно исправить
  function rub(id) {
    const r = room, x = log().find(y => String(y.id) === id); if (!r || !x) return;
    keep(log().filter(y => y !== x && String(y.id) !== id)); r.link.say({ id: "w" + Date.now() + "-" + ++count, from: x.from, tl: x.tl, text: "", to: "", w: 1, re: id }); hush(); draw(); toast(T("Фраза удалена"));
  }
  async function write(text, undo, re) {
    const r = room; if (!r) return undo(); err = ""; const old = re && log().find(y => String(y.id) === re); if (re && (!old || old.text === text)) return;
    const m = { id: "w" + Date.now() + "-" + ++count, text, re }; r.sent.push(m); draw(); down();
    try {
      const x = await r.link.write(m.id, text); r.sent = r.sent.filter(y => y !== m); if (room !== r || r.me !== ME) return;
      const item = { id: m.id, from: x.from, tl: x.tl, text, to: x.to, w: 1 }; sound = null;
      keep(re ? log().map(y => String(y.id) === re ? { ...y, ...item, id: y.id, e: 1 } : y) : [...log(), { ...item, r: r.code }]); r.link.say(re ? { ...item, re } : item);
    } catch (e) { r.sent = r.sent.filter(y => y !== m); if (room !== r) return; err = e.kind; undo(); }
    if (S.tab === "talk") { draw(); down(); }
  }
  async function share() {
    const url = ROOM.link(room.code);
    try { if (navigator.share) await navigator.share({ url }); else { await navigator.clipboard.writeText(url); toast(T("Ссылка скопирована")); } } catch (e) {}
  }
  const qrCard = () => `<div class="card tk-qr">${QR.svg(ROOM.link(room.code))}<p>${T("Пусть собеседник наведёт камеру телефона. Приложение и вход ему не нужны.")}</p><button class="btn" data-share>${T("Отправить ссылку")}</button></div>`;

  /* ---------- одна фраза ---------- */
  async function run(o) {
    const me = ++turn, [a, b] = pair();
    hush(); err = ""; again = null; now = null; sec = 99; phase = o.sound ? "wait" : "open";
    if (!o.sound) LIVE.wake();
    const R = room; if (R) { R.late = null; R.link.tell({ t: "now", on: true }); }
    const quit = () => { if (!R) return; R.link.tell({ t: "now", on: false }); if (R.late) { speak(R.late.to, R.late.tl); R.late = null; } };
    job = LIVE.start({ a, b, ...(R ? { force: MY } : {}), ...o, on: (what, x) => {
      if (what === "left") { left = x; if (S.tab === "talk") drawLeft(); return; }
      if (me !== turn) return;
      if (what === "go") { if (phase === "open") phase = "hear"; drawMic(); }
      else if (what === "wait") { phase = "wait"; drawMic(); }
      else if (what === "loud") { const m = $("#tkMic"); if (m) m.style.setProperty("--loud", Math.min(1, x * 6).toFixed(2)); }
      else if (what === "sec") { if (x !== sec) { sec = x; drawMic(); } }
      else if (what === "text") { now = x; drawNow(); }
    } });
    draw();
    try {
      const r = await job.done; if (me !== turn) return;
      sound = r.sound; const item = { id: o.id || Date.now(), from: r.from, tl: r.tl, text: r.text, to: r.to, ...(R ? { r: R.code } : {}) }, list = log(), at = list.findIndex(x => x.id === item.id);
      if (at < 0) list.push(item); else list[at] = item;
      keep(list); job = null; phase = ""; now = null; draw(); down();
      if (R) { R.link.say(item); return quit(); }   // перевод звучит у собеседника
      if (document.hidden) return;
      if (!speak(r.to, r.tl)) toast(T("На телефоне нет голоса для этого языка. Покажите фразу крупно."));
    } catch (e) {
      if (me !== turn) return;
      job = null; phase = ""; now = null; err = e.kind; ended = Date.now();   // фраза кончилась сама, а палец уже нажимает «закончить»: новую запись не начинаем
      if (e.sound && ["net", "busy", "slow"].includes(e.kind)) again = { ...o, sound: e.sound };   // сказанное не пропало: отправим ту же запись
      draw(); down(); quit();
    }
  }
  const ready = () => !room || (room.up && room.on && !!room.lang);
  const tap = () => { if (!job) { if (Date.now() - ended > 700 && ready()) run({}); } else if (phase === "open") { leave(); draw(); } else if (phase !== "wait") job.stop(); };   // микрофон ещё не включился: просто отменяем
  function leave() { if (!job && !phase) return; turn++; const j = job; job = null; phase = ""; now = null; if (room) room.link.tell({ t: "now", on: false }); if (j) { j.done.catch(() => {}); j.cancel(); } }
  addEventListener("visibilitychange", () => { if (document.hidden && job) job.stop(); });   // свернули приложение: микрофон не держим

  /* ---------- экран ---------- */
  const down = () => { const c = $("#app .tk-qr"); if (c) return c.scrollIntoView({ block: "start" }); const x = $("#tkEnd"); if (x) x.scrollIntoView({ block: "end", behavior: CALM.matches ? "auto" : "smooth" }); };
  const wait = x => `<div class="tk-i me live"><p class="ph-src" lang="${MY}"><i>${SHORT[MY]}</i>${esc(x.text)}</p><p class="ph-to">…</p></div>`;
  const bubble = (x, last) => { const s = room && room.sent.find(y => y.re === String(x.id)); return s ? wait(s) : `<div class="tk-i ${x.from === pair()[0] ? "me" : ""}" data-id="${x.id}"><p class="ph-src" lang="${x.from}"><i>${SHORT[x.from] || ""}</i>${esc(x.text)}${x.e ? ` <small>· ${T("исправлено")}</small>` : ""}</p><p class="ph-to" lang="${x.tl}">${esc(x.to)}</p>
    <div class="tk-b"><button class="ph-s" data-hear>${ICON("sound")}${T("Послушать")}</button><button class="ph-s" data-big>${T("Показать крупно")}</button>${learnBtn(x.from, x.text, x.tl, x.to)}${last && sound && !job && !room && pair().includes(x.from) && pair().includes(x.tl) ? `<button class="ph-s" data-fix="${x.tl}">${SAID(x.tl)}</button>` : ""}${mine(x) && ready() && !job ? `<button class="ph-s" data-edit>${ICON("edit")}${T("Исправить")}</button>` : ""}</div></div>`; };
  function drawNow() {
    const el = $("#tkNow"); if (!el) return;
    el.innerHTML = now && now.text ? `<div class="tk-i live ${now.from === pair()[0] ? "me" : ""}"><p class="ph-src" lang="${now.from}"><i>${SHORT[now.from]}</i>${esc(now.text)}</p><p class="ph-to" lang="${now.tl}">${esc(now.to) || "…"}</p></div>` : room && room.now && !job ? `<p class="g-now">${T("Собеседник говорит…")}</p>` : "";
    down();
  }
  function drawMic() {
    const m = $("#tkMic"); if (!m) return;
    m.className = "tk-mic " + phase; m.disabled = phase === "wait" || (!job && !ready()); m.setAttribute("aria-label", phase && phase !== "wait" ? T("Закончить") : T("Говорить"));
    $("#tkSay").textContent = !job && !ready() ? (!room.up ? T("Соединяюсь…") : !room.on ? T("Ждём собеседника") : T("Собеседник выбирает язык")) : !phase ? T("Нажмите и говорите") : phase === "open" ? T("Включаю микрофон…") : phase === "wait" ? T("Перевожу…") : sec <= 10 ? T("Осталось секунд: {0}", sec) : T("Слушаю. Нажмите, когда закончите");
  }
  function drawLeft() { const el = $("#tkLeft"); if (el && left) el.textContent = left.speech > 0 ? T("Осталось минут: {0}", Math.ceil(left.speech / 60)) : T("Ваши минуты перевода закончились."); }
  function draw() {
    if (S.tab !== "talk" || !ME) return;
    if (!NET.signed()) {
      drop();
      $("#app").innerHTML = `<div class="tk"><h1>${T("Переводчик")}</h1>${ACC.card(T("Говорите, телефон переводит вслух. Первые минуты бесплатно, вход нужен, чтобы их считать."))}</div>`;
      return ACC.bind(r => { left = r; err = ""; if (S.tab === "talk") draw(); });
    }
    const list = log(), p = pair();
    $("#app").innerHTML = `<div class="tk"><h1>${T("Переводчик")}</h1>
      ${room ? `<div class="tk-room"><b class="${ready() ? "on" : ""}">${ready() ? T("На связи") + " · " + SHORT[room.lang] : !room.up ? T("Соединяюсь…") : room.on ? T("Собеседник выбирает язык") : T("Ждём собеседника")}</b><button class="link" id="tkHang">${T("Закрыть комнату")}</button></div>` : `<div class="seg">${PAIRS.map(x => `<button data-pair="${x}" class="${x === p ? "on" : ""}" aria-pressed="${x === p}" aria-label="${x.map(NAME).join(", ")}" ${job ? "disabled" : ""}>${x.map(l => SHORT[l]).join(" ↔ ")}</button>`).join("")}</div>`}
      ${list.length || job || err || room ? "" : `<div class="card"><h2>${T("Говорите, телефон переводит")}</h2><p class="muted">${T("Нажмите кнопку, скажите фразу и нажмите ещё раз. Язык определится сам, перевод прозвучит вслух. Собеседник отвечает так же.")}</p></div>`}
      ${list.map((x, i) => bubble(x, i === list.length - 1)).join("")}${room ? room.sent.filter(x => !x.re).map(wait).join("") : ""}<div id="tkNow" aria-live="polite"></div>
      ${err ? `<div class="card" role="alert"><p>${WHY(err)}</p>${again ? `<button class="btn primary" id="tkAgain">${T("Попробовать ещё раз")}</button>` : ""}${["limit", "day", "all", "busy"].includes(err) ? `<a class="btn" href="https://translate.google.com/?sl=auto&tl=${p.find(l => l !== MY)}" target="_blank" rel="noopener">${T("Открыть Google Переводчик")}</a>` : ""}</div>` : ""}
      ${room && !room.on ? qrCard() : ""}<div id="tkEnd"></div>
      <p class="muted small">${T("Перевод делает программа, она может ошибиться. Лекарства, документы и деньги проверяйте у человека.")} ${T("Речь переводит сервис Soniox, сообщения Cloudflare. Разговор хранится только на этом телефоне.")}</p>
      ${list.length ? `<p class="ph-f"><button class="link" id="tkClear">${T("Стереть разговор")}</button></p>` : ""}
      ${room && !room.on && !job ? "</div>" : `<div class="tk-bar"><div class="tk-m"><button id="tkMic">${ICON("mic")}</button>${job ? "" : `<button class="tk-call" id="tkCall">${ICON("qr")}<span>${room ? T("Код") : T("Позвать")}</span></button>`}</div><p id="tkSay" role="status"></p><small id="tkLeft"></small></div></div>`}`;
    ROOM.pen(room && ready() && !job && { hint: T("Написать сообщение"), label: T("Отправить"), send: write, del: rub, ed: { now: T("Исправляете фразу"), rub: T("Удалить"), no: T("Отмена") } });
    drawMic(); drawLeft(); drawNow();
    const on = (id, f) => { const b = $(id); if (b) b.onclick = f; }, item = b => log().find(x => String(x.id) === b.closest(".tk-i").dataset.id);
    on("#tkCall", () => { if (!room) return invite(); modal(qrCard()); $("#mBody [data-share]").onclick = share; }); on("#tkHang", () => { if (!room.on || confirm(T("Закрыть комнату? Собеседник больше не сможет говорить."))) hang(); }); on("[data-share]", share);
    on("#tkMic", tap); on("#tkAgain", () => again && run(again));
    on("#tkClear", () => { if (confirm(T("Стереть весь разговор? Это нельзя отменить."))) { hush(); leave(); lsDel(logKey()); sound = null; err = ""; draw(); } });
    $$("[data-pair]").forEach(b => b.onclick = () => { S.pair = b.dataset.pair; sound = null; err = ""; again = null; save(); draw(); });
    $$("[data-hear]").forEach(b => b.onclick = () => { const x = item(b); if (!speak(x.to, x.tl)) toast(T("На телефоне нет голоса для этого языка. Покажите фразу крупно.")); });
    $$("[data-big]").forEach(b => b.onclick = () => { const x = item(b); modal(`<p class="tk-big" lang="${x.tl}">${esc(x.to)}</p><p class="muted" lang="${x.from}">${esc(x.text)}</p>`); });
    $$("[data-edit]").forEach(b => b.onclick = () => { const x = item(b); ROOM.edit(String(x.id), x.text); });
    $$("[data-fix]").forEach(b => b.onclick = () => { const x = item(b); if (sound && !job) run({ sound, force: b.dataset.fix, id: x.id }); });
  }
  function view() {
    if (!NET.api) {
      $("#app").innerHTML = topBar() + `<div class="card hero"><div class="kicker">${T("Переводчик")}</div><h2>${T("Говорите, телефон переводит")}</h2>
        <p class="muted">${T("Скоро: вы говорите на своём языке, собеседник слышит перевод. Пока можно учиться и переводить по фото.")}</p>
        <button class="btn big" id="tkPhoto">${T("Перевести по фото")}</button></div>`;
      $("#tkPhoto").onclick = () => go("photo"); return;
    }
    if (room && room.me !== ME) drop();
    if (NET.signed() && asked !== ME) { asked = ME; sound = null; err = ""; again = null; left = null; NET.call("GET", "/api/me").then(x => { left = x; drawLeft(); }, () => {}); }
    const old = lsGet(roomKey()); if (!room && old && NET.signed()) connect(old);   // приложение перезапустили, комната ещё открыта
    draw(); if ($("#app .tk-qr")) down(); else if (log().length && $("#tkEnd")) $("#tkEnd").scrollIntoView({ block: "end" });
  }
  return { view, leave() { ROOM.pen(); leave(); }, hang, drop, get busy() { return !!job; } };
})();
