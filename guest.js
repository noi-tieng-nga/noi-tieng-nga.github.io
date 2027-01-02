/* Страница гостя: открыл камерой QR-код и говорит. Без приложения, входа и курса. Разговор хранится на этом телефоне (r1_g:код), список комнат в r1_guest: его видит и приложение (talk.js). */
(() => {
  const TEXT = {
    ru: { name: "Русский", hi: "Поговорим?", how: "Вы говорите на своём языке, собеседник слышит перевод. И наоборот.", lang: "На каком языке вы говорите?", start: "Начать разговор", tap: "Нажмите и говорите", open: "Включаю микрофон…", hear: "Слушаю. Нажмите, когда закончите", wait: "Перевожу…", sec: "Осталось секунд: ", stop: "Закончить", again: "Послушать", big: "Показать крупно", now: "Собеседник говорит…", away: "Собеседник не на связи. Подождите немного.", link: "Соединяюсь…", on: "Собеседник на связи",
      edit: "Исправить", ed: { now: "Исправляете фразу", rub: "Удалить", no: "Отмена" }, edited: "исправлено", write: "Написать сообщение", send: "Отправить", texts: "Сообщения на сегодня закончились. Говорить можно.",
      note: "Перевод делает программа, она может ошибиться. Речь переводит сервис Soniox, сообщения Cloudflare. Разговор хранится на ваших телефонах. Если собеседник не в сети, сообщение ждёт его на сервере до 7 дней и потом стирается.", novoice: "На этом телефоне нет голоса для вашего языка, поэтому перевод только текстом.", other: "Сменить язык",
      end: "Разговор закончен", gone: "Эта комната уже закрыта. Попросите показать новый код.", full: "Слишком много открытых окон. Закройте лишние и попробуйте снова.", spent: "Минуты перевода у собеседника закончились. Писать можно.", twice: "Разговор открыт в другом окне.", back: "Вернуться сюда", kicked: "Собеседник освободил место в комнате. Войти можно снова.", taken: "Место в комнате уже занято. Если это вы открыли её в другом браузере, войдите здесь: там разговор закроется.", take: "Это я, войти здесь", off: "Не в сети", offsay: "Не в сети. Можно написать.", orig: "Оригинал", bell: "Сообщить, когда вам напишут?", yes: "Включить", nope: "Не надо", rooms: "Комнаты", want: "Хотите так же? Бесплатно", app: "Открыть приложение",
      err: { denied: "Телефон не даёт микрофон. Разрешите его этому сайту в настройках браузера.", nomic: "Микрофон не включился. Откройте страницу в Chrome или Safari.", empty: "Ничего не расслышал. Поднесите телефон ближе и скажите ещё раз.", net: "Нет связи. Проверьте интернет и попробуйте ещё раз.", host: "Собеседник не на связи. Подождите немного.", slow: "Слишком часто. Подождите минуту.", busy: "Сервис сейчас занят. Попробуйте ещё раз через минуту." } },
    vi: { name: "Tiếng Việt", hi: "Mình nói chuyện nhé?", how: "Bạn nói tiếng của mình, người kia nghe bản dịch. Và ngược lại.", lang: "Bạn nói tiếng gì?", start: "Bắt đầu nói chuyện", tap: "Bấm rồi nói", open: "Đang bật micro…", hear: "Đang nghe. Nói xong thì bấm", wait: "Đang dịch…", sec: "Còn số giây: ", stop: "Xong", again: "Nghe lại", big: "Xem chữ to", now: "Người kia đang nói…", away: "Người kia mất kết nối. Bạn chờ một chút.", link: "Đang kết nối…", on: "Đã kết nối với người kia",
      edit: "Sửa", ed: { now: "Đang sửa câu", rub: "Xóa", no: "Hủy" }, edited: "đã sửa", write: "Nhắn tin", send: "Gửi", texts: "Hôm nay đã hết lượt nhắn tin. Bạn vẫn nói được.",
      note: "Bản dịch do máy làm nên có thể sai. Lời nói do dịch vụ Soniox dịch, tin nhắn do Cloudflare dịch. Cuộc nói chuyện lưu trên điện thoại của hai bạn. Nếu người kia không có mạng, tin nhắn chờ trên máy chủ tối đa 7 ngày rồi bị xóa.", novoice: "Điện thoại này không có giọng đọc tiếng của bạn, nên bản dịch chỉ hiện bằng chữ.", other: "Đổi ngôn ngữ",
      end: "Cuộc nói chuyện đã kết thúc", gone: "Phòng này đã đóng. Bạn nhờ người kia đưa mã mới nhé.", full: "Có quá nhiều cửa sổ đang mở. Bạn đóng bớt rồi thử lại nhé.", spent: "Người kia đã dùng hết số phút dịch. Bạn vẫn nhắn tin được.", twice: "Cuộc nói chuyện đang mở ở cửa sổ khác.", back: "Quay lại đây", kicked: "Người kia đã giải phóng chỗ trong phòng. Bạn có thể vào lại.", taken: "Phòng này đã có người. Nếu chính bạn đang mở ở trình duyệt khác, hãy vào từ đây: bên kia sẽ tự đóng.", take: "Là mình đây, vào tiếp", off: "Không có mạng", offsay: "Không có mạng. Vẫn nhắn tin được.", orig: "Câu gốc", bell: "Báo cho bạn khi có tin nhắn mới nhé?", yes: "Bật", nope: "Không cần", rooms: "Các phòng", want: "Bạn cũng muốn có? Miễn phí", app: "Mở ứng dụng",
      err: { denied: "Điện thoại chưa cho dùng micro. Hãy cho phép trang này trong cài đặt trình duyệt.", nomic: "Không bật được micro. Hãy mở trang bằng Chrome hoặc Safari.", empty: "Chưa nghe rõ. Bạn đưa điện thoại lại gần và nói lại nhé.", net: "Mất mạng. Bạn kiểm tra mạng rồi thử lại nhé.", host: "Người kia mất kết nối. Bạn chờ một chút.", slow: "Nhanh quá. Bạn chờ một phút nhé.", busy: "Dịch vụ đang bận. Một phút nữa bạn thử lại nhé." } },
    en: { name: "English", hi: "Shall we talk?", how: "You speak your language, the other person hears the translation. And the other way round.", lang: "Which language do you speak?", start: "Start talking", tap: "Tap and speak", open: "Turning the microphone on…", hear: "Listening. Tap when you finish", wait: "Translating…", sec: "Seconds left: ", stop: "Finish", again: "Play again", big: "Show in large text", now: "The other person is speaking…", away: "The other person is offline. Please wait a moment.", link: "Connecting…", on: "The other person is here",
      edit: "Edit", ed: { now: "Editing your phrase", rub: "Delete", no: "Cancel" }, edited: "edited", write: "Write a message", send: "Send", texts: "No more messages for today. You can still speak.",
      note: "The translation is made by a program and can be wrong. Speech is translated by Soniox, messages by Cloudflare. The conversation is kept on your phones. If the other person is offline, the message waits on the server for up to 7 days and is then erased.", novoice: "This phone has no voice for your language, so the translation is text only.", other: "Change language",
      end: "The conversation is over", gone: "This room is closed. Please ask for a new code.", full: "Too many open windows. Close some and try again.", spent: "The other person has run out of translation minutes. You can still write.", twice: "The conversation is open in another window.", back: "Come back here", kicked: "The other person freed the seat in this room. You can enter again.", taken: "The seat in this room is taken. If it is you in another browser, enter here: the conversation there will close.", take: "It is me, enter here", off: "Offline", offsay: "Offline. You can write.", orig: "Original", bell: "Tell you when a message arrives?", yes: "Turn on", nope: "No, thanks", rooms: "Rooms", want: "Want this too? It is free", app: "Open the app",
      err: { denied: "The phone does not allow the microphone. Please allow it for this site in the browser settings.", nomic: "The microphone did not turn on. Please open the page in Chrome or Safari.", empty: "I could not hear you. Bring the phone closer and try again.", net: "No connection. Check the internet and try again.", host: "The other person is offline. Please wait a moment.", slow: "Too fast. Please wait a minute.", busy: "The service is busy. Try again in a minute." } },
  };
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const code = location.hash.slice(1), phone = (navigator.languages || [navigator.language]).map(l => l.slice(0, 2)).filter(l => TEXT[l]);
  let my = phone[0] || "en", host = "", step = "", talk = null, linked = false, there = false, speaking = false, list = [], job = null, phase = "", sec = 99, now = null, err = "", ended = 0, big = null, late = null, lock = null, sent = [], seat = "", key = "", joined = false, known = false;   // joined: место в комнате за нами, known: в этой комнате уже были
  const t = k => TEXT[my][k];
  const get = (k, no) => { try { return JSON.parse(localStorage.getItem(k)) || no; } catch (e) { return no; } }, put = (k, x) => { try { localStorage.setItem(k, JSON.stringify(x)); } catch (e) {} }, SHORT = { ru: "РУ", vi: "VIỆT", en: "EN" };
  // номер гостя лежит в этом браузере: закрыл страницу и открыл ссылку снова, и это тот же гость
  const gid = (() => { let x = get("r1_gid", ""); if (!/^[0-9a-f]{32}$/.test(x)) { x = [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, "0")).join(""); put("r1_gid", x); } return x; })();
  const LOG = "r1_g:" + code, was = () => get("r1_guest", {})[code], keep = () => { list = list.slice(-200); put(LOG, list); }, note = o => { const all = get("r1_guest", {}); all[code] = { name: "", ...all[code], ...o }; put("r1_guest", all); };
  const fromApp = (() => { try { return sessionStorage.getItem("r1_app") === "1"; } catch (e) { return false; } })() || matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;   // пришли из списка комнат в приложении
  const APP = () => { const u = new URL("./", location.href); u.search = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? location.search : ""; u.searchParams.set("room", ""); u.hash = ""; return u.href; };

  /* К кому обращаемся (who.js): выбор для этой комнаты в r1_guest, пол гостя один раз в r1_gf. Если на телефоне есть приложение, пол берём из профиля */
  const viet = () => [my, host].includes("vi"), me = get("r1_people", {})[(() => { try { return localStorage.getItem("r1_me"); } catch (e) { return ""; } })()];
  let pick = null, then = null, sex = me ? !!me.f : get("r1_gf", undefined), asked = false;   // pick: окно выбора открыто, null закрыто
  const who = () => (was() || {}).ad || "", need = () => viet() && !WHO.known(who()), look = k => ({ l: my, k, f: sex, ask: !me });
  const form = mine => viet() ? WHO.side(who(), !!sex, false, mine) : null;
  function askWho(next) { pick = who(); then = next || null; draw(); }
  function picked() { if (pick !== "x" && (!WHO.good(pick) || typeof sex !== "boolean")) return draw(); note({ ad: pick }); pick = null; const f = then; then = null; draw(); if (f) f(); }
  const sheet = () => pick === null ? "" : `<div class="modal"><div class="m-card"><button class="p-x m-x" id="gNo" aria-label="✕">✕</button><div class="m-body ${WHO.good(pick) && typeof sex !== "boolean" ? "ad-need" : ""}">${WHO.html(look(pick))}</div></div></div>`;

  function end(why) {
    if (job) { job.done.catch(() => {}); job.cancel(); job = null; } if (talk) talk.stop(); talk = null; LIVE.quiet(); ROOM.pen(null); step = "end"; if (["gone", "closed", "old"].includes(why) && was()) note({ gone: 1 }); if (lock) lock.release().catch(() => {});
    const text = { full: t("full"), limit: t("spent"), day: t("spent"), all: t("spent"), again: t("twice"), kicked: t("kicked"), gone: t("gone") }[why] || "", back = ["again", "kicked", "full"].includes(why);
    document.documentElement.lang = my;
    $("#app").innerHTML = `<div class="tk g-hi"><h1>${t("end")}</h1>${text ? `<p class="g-why">${text}</p>` : ""}${back ? `<button class="btn primary big" id="gBack">${t("back")}</button>` : `<div class="card"><h2>${t("want")}</h2><p class="muted">${t("how")}</p><a class="btn primary" href="${esc(APP())}">${t("app")}</a></div>`}</div>`;
    if (back) $("#gBack").onclick = () => location.reload();
  }
  function hello() {
    ROOM.pen(); step = "hi"; const langs = ROOM.LANGS.filter(l => l !== host); if (!langs.includes(my)) my = phone.find(l => langs.includes(l)) || (langs.includes("en") ? "en" : langs[0]);
    document.documentElement.lang = my;
    const busy = seat === "busy" && !joined;
    $("#app").innerHTML = `<div class="tk g-hi"><h1>${t("hi")}</h1><p class="g-why">${busy ? t("taken") : t("how")}</p><p class="muted">${t("lang")}</p>
      <div class="g-l">${langs.map(l => `<button class="btn ${l === my ? "on" : ""}" data-l="${l}" lang="${l}" aria-pressed="${l === my}">${TEXT[l].name}</button>`).join("")}</div>
      <button class="btn primary big" id="gGo">${busy ? t("take") : t("start")}</button><p class="muted small">${t("note")}</p></div>`;
    $$("[data-l]").forEach(b => b.onclick = () => { my = b.dataset.l; hello(); });
    // до этого нажатия место в комнате не занято: ссылку можно открыть где угодно и просто посмотреть
    $("#gGo").onclick = async () => {
      LIVE.wake(); talk.enter(my, busy); if (joined) { note({ my }); draw(); down(); }
      try { lock = await navigator.wakeLock.request("screen"); } catch (e) {}   // экран не гаснет посреди разговора
    };
  }

  const speak = x => { LIVE.quiet(); LIVE.say(x.to, x.tl); };
  function heard(x) {
    if (!x.re && list.some(y => y.id === x.id)) return;
    if (x.re) {   // хозяин поправил или убрал свою фразу
      list = ROOM.amend(list, x, y => y.me); if (late && late.id === x.re) late = x.text ? { ...late, text: x.text, to: x.to } : null; else if (!x.text) LIVE.quiet();
      speaking = false; keep(); if (step === "talk") draw(); return;
    }
    list.push(x); keep(); speaking = false; if (step !== "talk") return; draw(); down();
    if (document.hidden) return;
    if (x.w) { try { navigator.vibrate(60); } catch (e) {} } else if (job) late = x; else speak(x);   // пока человек говорит, чужой голос попал бы в микрофон
  }
  let count = 0;
  const say = (x, re) => talk.say({ id: "gw" + Date.now() + "-" + ++count, from: x.from, tl: x.tl, text: x.text, to: x.to, w: 1, re });
  function rub(id) { const x = list.find(y => y.id === id); if (!x) return; list = list.filter(y => y !== x); keep(); say({ ...x, text: "", to: "" }, id); draw(); }
  async function write(text, undo, re) {
    const old = re && list.find(y => y.id === re); if (re && (!old || old.text === text)) return;
    if (need()) { undo(); return askWho(); } err = ""; const m = { re, id: "gw" + Date.now() + "-" + ++count, from: my, tl: host, text, to: "" }; sent.push(m); draw(); down();
    try { const r = await talk.write(m.id, text, ROOM.before(list, my, re), form(true)), x = { id: m.id, from: r.from, tl: r.tl, text, to: r.to, w: 1, me: 1 }; sent = sent.filter(y => y !== m); if (!talk) return;
      if (re) { list = list.map(y => y.id === re ? { ...y, ...x, id: re, e: 1 } : y); say(x, re); } else { list.push(x); talk.say(x); } keep(); }
    catch (e) { sent = sent.filter(y => y !== m); err = e.kind; undo(); }
    if (step === "talk") { draw(); down(); }
  }
  async function run() {
    LIVE.quiet(); LIVE.wake(); err = ""; now = null; sec = 99; phase = "open"; late = null;
    const me = job = LIVE.start({ a: my, b: host, force: my, ad: form(my !== "vi"), pass: talk.pass, on: (what, x) => {
      if (me !== job) return;
      if (what === "go") { if (phase === "open") phase = "hear"; drawMic(); }
      else if (what === "wait") { phase = "wait"; drawMic(); }
      else if (what === "loud") { const m = $("#gMic"); if (m) m.style.setProperty("--loud", Math.min(1, x * 6).toFixed(2)); }
      else if (what === "sec") { if (x !== sec) { sec = x; drawMic(); } }
      else if (what === "text") { now = x; drawNow(); }
    } });
    talk.tell({ t: "now", on: true }); draw();
    try {
      const r = await me.done; if (me !== job) return;
      const x = { id: "g" + Date.now(), from: r.from, tl: r.tl, text: r.text, to: r.to, me: 1 }; list.push(x); keep(); talk.say(x);
    } catch (e) { if (me !== job) return; err = e.kind; }
    job = null; phase = ""; now = null; ended = Date.now(); talk.tell({ t: "now", on: false }); draw(); down(); if (late) speak(late); late = null;
  }
  const tap = () => { if (!job) { if (Date.now() - ended > 700 && there && linked && joined) need() ? askWho(run) : run(); } else if (phase === "open") { const j = job; job = null; phase = ""; j.done.catch(() => {}); j.cancel(); talk.tell({ t: "now", on: false }); draw(); } else if (phase !== "wait") job.stop(); };

  const down = () => { const x = $("#tkEnd"); if (x) x.scrollIntoView({ block: "end" }); };
  const ok = x => x.e ? ` <small>· ${t("edited")}</small>` : "";
  const src = (x, more = "") => `<p class="ph-src" lang="${x.from}">${more}${esc(x.text)}`, SAY = `data-hear>${ICON("sound")}`;
  // своё: что сказал и как перевелось. Чужое: перевод, а исходные слова по кнопке
  const row = (x, live) => { const me = live ? x.from === my : !!x.me; return `<div class="tk-i ${me ? "me" : ""} ${live ? "live" : ROOM.isOpen(x)}" data-id="${live ? "" : esc(x.id)}">${me ? `${src(x)}${ok(x)}</p><p class="ph-to" lang="${x.tl}">${esc(x.to) || "…"}</p>` : `<p class="ph-to" lang="${x.tl}">${esc(x.to)}${ok(x)}</p>${live ? "" : ROOM.orig(x, `${src(x, `<i>${SHORT[x.from]}</i>`)}</p>`)}`}
    ${live ? "" : `<div class="tk-b">${me ? "" : ROOM.origBtn(x, SHORT[x.from], t("orig"))}<button class="ph-s" ${SAY}${t("again")}</button><button class="ph-s" data-big>${t("big")}</button>${x.me && me && x.tl === host && linked && joined && !job ? `<button class="ph-s" data-edit>${ICON("edit")}${t("edit")}</button>` : ""}</div>`}</div>`; };
  function drawNow() { const el = $("#gNow"); if (!el) return; el.innerHTML = now && now.text ? row(now, true) : speaking && !job ? `<p class="g-now">${t("now")}</p>` : ""; down(); }
  function drawMic() {
    const m = $("#gMic"); if (!m) return; const off = !job && (!there || !linked || !joined);
    m.className = "tk-mic " + phase; m.disabled = phase === "wait" || off; m.setAttribute("aria-label", phase && phase !== "wait" ? t("stop") : t("tap"));
    $("#gSay").textContent = !linked || !joined ? t("link") : off ? t("offsay") : !phase ? t("tap") : phase === "open" ? t("open") : phase === "wait" ? t("wait") : sec <= 10 ? t("sec") + sec : t("hear");
  }
  // спрашиваем один раз и только того, кто уже что-то написал
  const bell = () => key && !job && ROOM.bell.state() === "default" && !get("r1_bell", 0) && list.some(x => x.me);
  function draw() {
    step = "talk"; document.documentElement.lang = my;
    $("#app").innerHTML = `<div class="tk"><div class="tk-room">${fromApp ? `<a class="tk-ic" href="${esc(APP())}" aria-label="${t("rooms")}">${ICON("back")}</a>` : ""}<b class="${there && linked ? "on" : ""}">${!linked ? t("link") : there ? t("on") : t("off")}</b>${job ? "" : `<button class="link" id="gLang">${t("other")}</button>`}</div>
      ${list.map(x => { const s = sent.find(y => y.re === x.id); return s ? row(s, true) : row(x); }).join("")}${sent.filter(x => !x.re).map(x => row(x, true)).join("")}<div id="gNow" aria-live="polite"></div>
      ${err ? `<div class="card" role="alert"><p>${err === "texts" ? t("texts") : ["limit", "day", "all"].includes(err) ? t("spent") : t("err")[err] || t("err").busy}</p></div>` : ""}
      ${bell() ? `<div class="card tk-bell"><p>${t("bell")}</p><div><button class="btn" id="gBell">${t("yes")}</button><button class="link" id="gNope">${t("nope")}</button></div></div>` : ""}<div id="tkEnd"></div>
      <p class="muted small">${t("note")}${LIVE.mute(my) ? " " + t("novoice") : ""}</p>
      <div class="tk-bar"><div class="tk-st ${viet() && !job ? "ad" : ""}">${viet() && !job ? WHO.chip(look(who())) : ""}<p id="gSay" role="status"></p></div><button id="gMic">${ICON("mic")}</button></div></div>
      ${big ? `<div class="modal"><div class="m-card"><button class="p-x m-x" id="gX" aria-label="✕">✕</button><div class="m-body"><p class="tk-big" lang="${big.tl}">${esc(big.to)}</p><p class="muted" lang="${big.from}">${esc(big.text)}</p></div></div></div>` : sheet()}`;
    ROOM.origBind(); if ($("#adOpen")) $("#adOpen").onclick = () => askWho();
    $$("[data-ad]").forEach(b => b.onclick = () => { pick = b.dataset.ad; picked(); }); $$("[data-adme]").forEach(b => b.onclick = () => { sex = b.dataset.adme === "f"; put("r1_gf", sex); picked(); }); if ($("#gNo")) $("#gNo").onclick = () => { pick = then = null; draw(); }; if ($("#gBell")) { $("#gBell").onclick = async () => { const yes = await ROOM.bell.ask(); put("r1_bell", 1); draw(); if (yes) ROOM.bell.sync(talk, key); }; $("#gNope").onclick = () => { put("r1_bell", 1); draw(); }; }
    ROOM.pen(linked && joined && !job && !big && pick === null && { hint: t("write"), label: t("send"), send: write, del: rub, ed: t("ed") });
    drawMic(); drawNow(); $("#gMic").onclick = tap; if ($("#gLang")) $("#gLang").onclick = hello;
    const of = b => list.find(x => x.id === b.closest(".tk-i").dataset.id);
    $$("[data-hear]").forEach(b => b.onclick = () => speak(of(b))); $$("[data-edit]").forEach(b => b.onclick = () => { const x = of(b); ROOM.edit(x.id, x.text); }); $$("[data-big]").forEach(b => b.onclick = () => { big = of(b); draw(); });
    if (big) $("#gX").onclick = () => { big = null; draw(); };
  }

  if (!/^[\w-]{20}$/.test(code) || !NET.api) return end("gone");
  $("#app").innerHTML = `<div class="tk g-hi"><p class="g-why">${t("link")}</p></div>`;
  { const o = was(); if (o && TEXT[o.my]) { my = o.my; known = true; } list = get(LOG, []); if (!Array.isArray(list)) list = []; }
  talk = ROOM.join(code, "g." + gid, (what, x) => {
    if (what === "bye") return end(x.why);
    if (what === "link") { linked = x; if (!x) speaking = joined = false; }
    if (what === "hi") {
      host = x.host; there = x.on; seat = x.seat; key = x.key || "";
      // уже был в этой комнате с этого телефона: заходит сразу, если место не занял другой
      if (known && my !== host && seat !== "busy") talk.enter(my); else return hello();
    }
    if (what === "busy") { seat = "busy"; return hello(); }
    if (what === "in") { joined = known = true; seat = ""; note({ my, host, at: Date.now(), gone: 0 }); ROOM.bell.sync(talk, key); draw(); down(); if (need() && !asked) { asked = true; askWho(); } return; }
    if (what === "peer") { there = x.on; if (!there) speaking = false; }
    if (what === "now") { speaking = x.on; if (step === "talk") drawNow(); return; }
    if (what === "say") return heard(x);
    if (step === "talk") draw();
  });
  // навели камеру на другой код в той же вкладке
  addEventListener("hashchange", () => location.reload());
  document.addEventListener("visibilitychange", () => { if (document.hidden && job && phase !== "wait") job.stop(); });
})();
