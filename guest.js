/* Страница гостя: открыл камерой QR-код и говорит. Без приложения, входа и курса. Разговор живёт, пока открыта страница. */
(() => {
  const TEXT = {
    ru: { name: "Русский", hi: "Поговорим?", how: "Вы говорите на своём языке, собеседник слышит перевод. И наоборот.", lang: "На каком языке вы говорите?", start: "Начать разговор", tap: "Нажмите и говорите", open: "Включаю микрофон…", hear: "Слушаю. Нажмите, когда закончите", wait: "Перевожу…", sec: "Осталось секунд: ", stop: "Закончить", again: "Послушать", big: "Показать крупно", now: "Собеседник говорит…", away: "Собеседник не на связи. Подождите немного.", link: "Соединяюсь…", on: "Собеседник на связи",
      edit: "Исправить", ed: { now: "Исправляете фразу", rub: "Удалить", no: "Отмена" }, edited: "исправлено", write: "Написать сообщение", send: "Отправить", texts: "Сообщения на сегодня закончились. Говорить можно.",
      note: "Перевод делает программа, она может ошибиться. Речь переводит сервис Soniox, сообщения Cloudflare. Разговор никто не записывает.", novoice: "На этом телефоне нет голоса для вашего языка, поэтому перевод только текстом.", other: "Сменить язык",
      end: "Разговор закончен", gone: "Эта комната уже закрыта. Попросите показать новый код.", full: "В этой комнате уже разговаривают двое.", spent: "Минуты перевода у собеседника закончились.", twice: "Разговор открыт в другом окне.", want: "Хотите так же? Бесплатно", app: "Открыть приложение",
      err: { denied: "Телефон не даёт микрофон. Разрешите его этому сайту в настройках браузера.", nomic: "Микрофон не включился. Откройте страницу в Chrome или Safari.", empty: "Ничего не расслышал. Поднесите телефон ближе и скажите ещё раз.", net: "Нет связи. Проверьте интернет и попробуйте ещё раз.", host: "Собеседник не на связи. Подождите немного.", slow: "Слишком часто. Подождите минуту.", busy: "Сервис сейчас занят. Попробуйте ещё раз через минуту." } },
    vi: { name: "Tiếng Việt", hi: "Mình nói chuyện nhé?", how: "Bạn nói tiếng của mình, người kia nghe bản dịch. Và ngược lại.", lang: "Bạn nói tiếng gì?", start: "Bắt đầu nói chuyện", tap: "Bấm rồi nói", open: "Đang bật micro…", hear: "Đang nghe. Nói xong thì bấm", wait: "Đang dịch…", sec: "Còn số giây: ", stop: "Xong", again: "Nghe lại", big: "Xem chữ to", now: "Người kia đang nói…", away: "Người kia mất kết nối. Bạn chờ một chút.", link: "Đang kết nối…", on: "Đã kết nối với người kia",
      edit: "Sửa", ed: { now: "Đang sửa câu", rub: "Xóa", no: "Hủy" }, edited: "đã sửa", write: "Nhắn tin", send: "Gửi", texts: "Hôm nay đã hết lượt nhắn tin. Bạn vẫn nói được.",
      note: "Bản dịch do máy làm nên có thể sai. Lời nói do dịch vụ Soniox dịch, tin nhắn do Cloudflare dịch. Không ai ghi lại cuộc nói chuyện.", novoice: "Điện thoại này không có giọng đọc tiếng của bạn, nên bản dịch chỉ hiện bằng chữ.", other: "Đổi ngôn ngữ",
      end: "Cuộc nói chuyện đã kết thúc", gone: "Phòng này đã đóng. Bạn nhờ người kia đưa mã mới nhé.", full: "Phòng này đã đủ hai người.", spent: "Người kia đã dùng hết số phút dịch.", twice: "Cuộc nói chuyện đang mở ở cửa sổ khác.", want: "Bạn cũng muốn có? Miễn phí", app: "Mở ứng dụng",
      err: { denied: "Điện thoại chưa cho dùng micro. Hãy cho phép trang này trong cài đặt trình duyệt.", nomic: "Không bật được micro. Hãy mở trang bằng Chrome hoặc Safari.", empty: "Chưa nghe rõ. Bạn đưa điện thoại lại gần và nói lại nhé.", net: "Mất mạng. Bạn kiểm tra mạng rồi thử lại nhé.", host: "Người kia mất kết nối. Bạn chờ một chút.", slow: "Nhanh quá. Bạn chờ một phút nhé.", busy: "Dịch vụ đang bận. Một phút nữa bạn thử lại nhé." } },
    en: { name: "English", hi: "Shall we talk?", how: "You speak your language, the other person hears the translation. And the other way round.", lang: "Which language do you speak?", start: "Start talking", tap: "Tap and speak", open: "Turning the microphone on…", hear: "Listening. Tap when you finish", wait: "Translating…", sec: "Seconds left: ", stop: "Finish", again: "Play again", big: "Show in large text", now: "The other person is speaking…", away: "The other person is offline. Please wait a moment.", link: "Connecting…", on: "The other person is here",
      edit: "Edit", ed: { now: "Editing your phrase", rub: "Delete", no: "Cancel" }, edited: "edited", write: "Write a message", send: "Send", texts: "No more messages for today. You can still speak.",
      note: "The translation is made by a program and can be wrong. Speech is translated by Soniox, messages by Cloudflare. Nobody records the conversation.", novoice: "This phone has no voice for your language, so the translation is text only.", other: "Change language",
      end: "The conversation is over", gone: "This room is closed. Please ask for a new code.", full: "Two people are already talking in this room.", spent: "The other person has run out of translation minutes.", twice: "The conversation is open in another window.", want: "Want this too? It is free", app: "Open the app",
      err: { denied: "The phone does not allow the microphone. Please allow it for this site in the browser settings.", nomic: "The microphone did not turn on. Please open the page in Chrome or Safari.", empty: "I could not hear you. Bring the phone closer and try again.", net: "No connection. Check the internet and try again.", host: "The other person is offline. Please wait a moment.", slow: "Too fast. Please wait a minute.", busy: "The service is busy. Try again in a minute." } },
  };
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const code = location.hash.slice(1), phone = (navigator.languages || [navigator.language]).map(l => l.slice(0, 2)).filter(l => TEXT[l]);
  let my = phone[0] || "en", host = "", step = "", talk = null, linked = false, there = false, speaking = false, list = [], job = null, phase = "", sec = 99, now = null, err = "", ended = 0, big = null, late = null, lock = null, sent = [];
  const t = k => TEXT[my][k];
  // номер гостя живёт, пока открыта вкладка: после обновления страницы это тот же гость
  const gid = (() => { let x = ""; try { x = sessionStorage.getItem("r1_gid") || ""; } catch (e) {} if (!/^[0-9a-f]{32}$/.test(x)) { x = [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, "0")).join(""); try { sessionStorage.setItem("r1_gid", x); } catch (e) {} } return x; })();

  function end(why) {
    if (job) { job.done.catch(() => {}); job.cancel(); job = null; } if (talk) talk.stop(); talk = null; LIVE.quiet(); ROOM.pen(null); step = "end"; if (lock) lock.release().catch(() => {});
    const text = { full: t("full"), limit: t("spent"), day: t("spent"), all: t("spent"), again: t("twice"), gone: t("gone") }[why] || "";
    document.documentElement.lang = my;
    $("#app").innerHTML = `<div class="tk g-hi"><h1>${t("end")}</h1>${text ? `<p class="g-why">${text}</p>` : ""}${why === "again" ? "" : `<div class="card"><h2>${t("want")}</h2><p class="muted">${t("how")}</p><a class="btn primary" href="./">${t("app")}</a></div>`}</div>`;
  }
  function hello() {
    ROOM.pen(); step = "hi"; const langs = ROOM.LANGS.filter(l => l !== host); if (!langs.includes(my)) my = phone.find(l => langs.includes(l)) || (langs.includes("en") ? "en" : langs[0]);
    document.documentElement.lang = my;
    $("#app").innerHTML = `<div class="tk g-hi"><h1>${t("hi")}</h1><p class="g-why">${t("how")}</p><p class="muted">${t("lang")}</p>
      <div class="g-l">${langs.map(l => `<button class="btn ${l === my ? "on" : ""}" data-l="${l}" lang="${l}" aria-pressed="${l === my}">${TEXT[l].name}</button>`).join("")}</div>
      <button class="btn primary big" id="gGo">${t("start")}</button><p class="muted small">${t("note")}</p></div>`;
    $$("[data-l]").forEach(b => b.onclick = () => { my = b.dataset.l; hello(); });
    $("#gGo").onclick = async () => {
      LIVE.wake(); talk.tell({ t: "lang", lang: my }); draw(); down();
      try { lock = await navigator.wakeLock.request("screen"); } catch (e) {}   // экран не гаснет посреди разговора
    };
  }

  const speak = x => { LIVE.quiet(); LIVE.say(x.to, x.tl); };
  function heard(x) {
    if (x.re) {   // хозяин поправил или убрал свою фразу
      list = ROOM.amend(list, x, y => y.me); if (late && late.id === x.re) late = x.text ? { ...late, text: x.text, to: x.to } : null; else if (!x.text) LIVE.quiet();
      speaking = false; if (step === "talk") draw(); return;
    }
    list.push(x); list = list.slice(-100); speaking = false; if (step !== "talk") return; draw(); down();
    if (x.w) { try { navigator.vibrate(60); } catch (e) {} } else if (job) late = x; else speak(x);   // пока человек говорит, чужой голос попал бы в микрофон
  }
  let count = 0;
  const say = (x, re) => talk.say({ id: "gw" + Date.now() + "-" + ++count, from: x.from, tl: x.tl, text: x.text, to: x.to, w: 1, re });
  function rub(id) { const x = list.find(y => y.id === id); if (!x) return; list = list.filter(y => y !== x); say({ ...x, text: "", to: "" }, id); draw(); }
  async function write(text, undo, re) {
    const old = re && list.find(y => y.id === re); if (re && (!old || old.text === text)) return;
    err = ""; const m = { re, id: "gw" + Date.now() + "-" + ++count, from: my, tl: host, text, to: "" }; sent.push(m); draw(); down();
    try { const r = await talk.write(m.id, text), x = { id: m.id, from: r.from, tl: r.tl, text, to: r.to, w: 1, me: 1 }; sent = sent.filter(y => y !== m); if (!talk) return;
      if (re) { list = list.map(y => y.id === re ? { ...y, ...x, id: re, e: 1 } : y); say(x, re); } else { list.push(x); talk.say(x); } }
    catch (e) { sent = sent.filter(y => y !== m); err = e.kind; undo(); }
    if (step === "talk") { draw(); down(); }
  }
  async function run() {
    LIVE.quiet(); LIVE.wake(); err = ""; now = null; sec = 99; phase = "open"; late = null;
    const me = job = LIVE.start({ a: my, b: host, force: my, pass: talk.pass, on: (what, x) => {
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
      const x = { id: "g" + Date.now(), from: r.from, tl: r.tl, text: r.text, to: r.to, me: 1 }; list.push(x); talk.say(x);
    } catch (e) { if (me !== job) return; err = e.kind; }
    job = null; phase = ""; now = null; ended = Date.now(); talk.tell({ t: "now", on: false }); draw(); down(); if (late) speak(late); late = null;
  }
  const tap = () => { if (!job) { if (Date.now() - ended > 700 && there && linked) run(); } else if (phase === "open") { const j = job; job = null; phase = ""; j.done.catch(() => {}); j.cancel(); talk.tell({ t: "now", on: false }); draw(); } else if (phase !== "wait") job.stop(); };

  const down = () => { const x = $("#tkEnd"); if (x) x.scrollIntoView({ block: "end" }); };
  const ok = x => x.e ? ` <small>· ${t("edited")}</small>` : "";
  const row = (x, live) => `<div class="tk-i ${x.from === my ? "me" : ""} ${live ? "live" : ""}" data-id="${live ? "" : x.id}">${x.from === my ? `<p class="ph-src" lang="${x.from}">${esc(x.text)}${ok(x)}</p><p class="ph-to" lang="${x.tl}">${esc(x.to) || "…"}</p>` : `<p class="ph-to" lang="${x.tl}">${esc(x.to)}</p><p class="ph-src" lang="${x.from}">${esc(x.text)}${ok(x)}</p>`}
    ${live ? "" : `<div class="tk-b"><button class="ph-s" data-hear>${ICON("sound")}${t("again")}</button><button class="ph-s" data-big>${t("big")}</button>${x.me && x.from === my && x.tl === host && there && linked && !job ? `<button class="ph-s" data-edit>${ICON("edit")}${t("edit")}</button>` : ""}</div>`}</div>`;
  function drawNow() { const el = $("#gNow"); if (!el) return; el.innerHTML = now && now.text ? row(now, true) : speaking && !job ? `<p class="g-now">${t("now")}</p>` : ""; down(); }
  function drawMic() {
    const m = $("#gMic"); if (!m) return; const off = !job && (!there || !linked);
    m.className = "tk-mic " + phase; m.disabled = phase === "wait" || off; m.setAttribute("aria-label", phase && phase !== "wait" ? t("stop") : t("tap"));
    $("#gSay").textContent = !linked ? t("link") : off ? t("away") : !phase ? t("tap") : phase === "open" ? t("open") : phase === "wait" ? t("wait") : sec <= 10 ? t("sec") + sec : t("hear");
  }
  function draw() {
    step = "talk"; document.documentElement.lang = my;
    $("#app").innerHTML = `<div class="tk"><div class="tk-room"><b class="${there && linked ? "on" : ""}">${!linked ? t("link") : there ? t("on") : t("away")}</b>${job ? "" : `<button class="link" id="gLang">${t("other")}</button>`}</div>
      ${list.map(x => { const s = sent.find(y => y.re === x.id); return s ? row(s, true) : row(x); }).join("")}${sent.filter(x => !x.re).map(x => row(x, true)).join("")}<div id="gNow" aria-live="polite"></div>
      ${err ? `<div class="card" role="alert"><p>${err === "texts" ? t("texts") : t("err")[err] || t("err").busy}</p></div>` : ""}<div id="tkEnd"></div>
      <p class="muted small">${t("note")}${LIVE.mute(my) ? " " + t("novoice") : ""}</p>
      <div class="tk-bar"><button id="gMic">${ICON("mic")}</button><p id="gSay" role="status"></p></div></div>
      ${big ? `<div class="modal"><div class="m-card"><button class="p-x m-x" id="gX" aria-label="✕">✕</button><div class="m-body"><p class="tk-big" lang="${big.tl}">${esc(big.to)}</p><p class="muted" lang="${big.from}">${esc(big.text)}</p></div></div></div>` : ""}`;
    ROOM.pen(there && linked && !job && !big && { hint: t("write"), label: t("send"), send: write, del: rub, ed: t("ed") });
    drawMic(); drawNow(); $("#gMic").onclick = tap; if ($("#gLang")) $("#gLang").onclick = hello;
    const of = b => list.find(x => x.id === b.closest(".tk-i").dataset.id);
    $$("[data-hear]").forEach(b => b.onclick = () => speak(of(b))); $$("[data-edit]").forEach(b => b.onclick = () => { const x = of(b); ROOM.edit(x.id, x.text); }); $$("[data-big]").forEach(b => b.onclick = () => { big = of(b); draw(); });
    if (big) $("#gX").onclick = () => { big = null; draw(); };
  }

  if (!/^[\w-]{20}$/.test(code) || !NET.api) return end("gone");
  $("#app").innerHTML = `<div class="tk g-hi"><p class="g-why">${t("link")}</p></div>`;
  talk = ROOM.join(code, "g." + gid, (what, x) => {
    if (what === "bye") return end(x.why);
    if (what === "link") { linked = x; if (!x) speaking = false; }
    if (what === "hi") { host = x.host; there = x.on; if (step === "talk") talk.tell({ t: "lang", lang: my }); else if (!step) return hello(); }
    if (what === "peer") { there = x.on; if (!there) speaking = false; }
    if (what === "now") { speaking = x.on; if (step === "talk") drawNow(); return; }
    if (what === "say") return heard(x);
    if (step === "talk") draw();
  });
  // навели камеру на другой код в той же вкладке
  addEventListener("hashchange", () => location.reload());
  document.addEventListener("visibilitychange", () => { if (document.hidden && job && phase !== "wait") job.stop(); });
})();
