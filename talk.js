/* Вкладка «Переводчик», в ней два режима. «Переводчик»: один телефон на двоих, одна кнопка микрофона, лента в r1_talk:профиль.
   Там же разговор без рук (S.flow): нажали один раз, дальше телефон сам слышит, кто заговорил (LIVE.chat).
   «Комнаты»: у каждого свой телефон (room.js, server/room.js). Список в r1_rooms:профиль, разговор каждой в r1_rl:профиль:код.
   Когда вкладку хоть раз открыли, на связи все комнаты, даже если на экране сам переводчик. Звук не сохраняется. */
const TALK = (() => {
  const SHORT = { ru: "РУ", vi: "VIỆT", en: "EN" }, KEEP = 100, KEEP_ROOM = 200;
  const NAME = l => ({ ru: T("Русский"), vi: T("Вьетнамский"), en: T("Английский") })[l], SAID = l => ({ ru: T("Это был русский"), vi: T("Это был вьетнамский"), en: T("Это был английский") })[l];
  const PAIRS = [["ru", "vi"], ["ru", "en"], ["vi", "en"]].sort((x, y) => y.includes(MY) - x.includes(MY));
  let job = null, turn = 0, phase = "", sec = 99, now = null, err = "", again = null, sound = null, left = null, asked = "", ended = 0, voice = 0;   // sound — звук последней фразы, только в памяти; voice: номер фразы, которая сейчас звучит

  const read = (k, no) => { try { const x = JSON.parse(lsGet(k)); return x && Array.isArray(x) === Array.isArray(no) ? x : no; } catch (e) { return no; } };
  // room это комната на экране. Нет её, значит обычный переводчик, и лента у него своя
  const logKey = r => r ? `r1_rl:${r.me}:${r.code}` : "r1_talk:" + ME;
  const log = (r = room) => read(logKey(r), []);
  const keep = (list, r = room) => lsSet(logKey(r), JSON.stringify(list.slice(r ? -KEEP_ROOM : -KEEP)));
  const pair = () => room ? [room.my, room.lang || PAIRS[0].find(l => l !== room.my) || "vi"] : PAIRS.find(p => p.join() === S.pair) || PAIRS[0];

  let voices = 0;
  function speak(text, l) { if (LIVE.mute(l)) return false; hush(); const n = voice = ++voices; if (!LIVE.say(text, l, S.voice, () => { if (voice === n) { voice = 0; drawMic(); } })) voice = 0; drawMic(); return true; }

  const WHY = k => ({
    denied: T("Телефон не даёт микрофон. Разрешите его этому сайту в настройках браузера."), nomic: T("Микрофон не включился. Откройте сайт в Chrome или Safari."),
    empty: T("Ничего не расслышал. Поднесите телефон ближе и скажите ещё раз."), net: T("Нет связи. Проверьте интернет и попробуйте ещё раз."),
    limit: T("Ваши минуты перевода закончились."), day: T("На сегодня вы наговорили всё, что можно. Продолжим завтра."), all: T("На сегодня перевод закончился у всех. Продолжим завтра."),
    slow: T("Слишком часто. Подождите минуту."), texts: T("Сообщения на сегодня закончились. Говорить можно."), auth: T("Войдите в аккаунт ещё раз."), rooms: T("Комнат уже десять. Удалите ненужную и создайте новую."),
  })[k] || T("Сервис сейчас занят. Попробуйте ещё раз через минуту.");

  /* ---------- комнаты ---------- */
  // Каждый говорит в свой телефон на своём языке, перевод звучит у собеседника. Минуты обоих списываются здесь
  let room = null, opening = false, want = "", asking = false, last = "", penOf = "";   // last: комната, из которой ушли в переводчик; penOf: чья недописанная строка
  const all = new Map();   // комнаты на связи, код → { me, code, name, my, lang, link, on (собеседник на связи), up (есть связь с комнатой), now (собеседник говорит), late, sent, key, dead }
  const listKey = () => "r1_rooms:" + ME, infos = () => read(listKey(), []);   // [{ code, name, my, lang, at, n (не прочитано), gone }]
  const setInfo = (code, o) => lsSet(listKey(), JSON.stringify(infos().map(x => x.code === code ? { ...x, ...o } : x)));
  const nameOf = x => x.name || T("Собеседник"), unread = () => infos().reduce((s, x) => s + (x.n || 0), 0);
  const inRooms = () => S.tk === "rooms", seen = r => room === r && S.tab === "talk" && !document.hidden;
  // на экране эта комната: рисуем её. На экране список: рисуем его. Иначе только число у кнопки «Комнаты»
  function fresh(r, end) { if (S.tab !== "talk") return; if (room === r) { draw(); if (end) down(); } else if (inRooms() && !room) draw(); else drawDot(); }

  function connect(info) {
    const r = { me: ME, code: info.code, name: info.name, my: info.my, lang: info.lang || "", on: false, up: false, now: false, late: null, sent: [], key: "", dead: "" }; all.set(r.code, r);
    r.link = ROOM.join(r.code, "k." + NET.key(), (what, x) => {
      if (all.get(r.code) !== r) return;
      if (r.me !== ME) return drop();   // профиль сменили
      if (what === "bye") {
        r.up = r.on = r.now = false; r.dead = x.why === "again" ? "again" : "gone"; if (room === r) leave();
        if (x.why === "auth") { drop(); NET.call("GET", "/api/me").catch(e => { err = e.kind; }).then(() => { if (S.tab === "talk") draw(); }); return; }
        if (r.dead === "gone") { setInfo(r.code, { gone: 1 }); keep(log(r).map(y => y.p ? { ...y, p: 0, f: 1 } : y), r); }
      }
      else if (what === "link") { r.up = x; if (!x) r.on = r.now = false; }
      else if (what === "hi" || what === "peer") {
        r.on = x.on; if (x.lang && x.lang !== r.lang) { r.lang = x.lang; setInfo(r.code, { lang: x.lang }); } if (!x.on) r.now = false;
        if (what === "hi") { r.key = x.key || ""; ROOM.bell.sync(r.link, r.key); }
        if (x.moved && seen(r)) toast(T("Собеседник вошёл с другого браузера"));
      }
      else if (what === "now") { r.now = x.on; if (room === r && S.tab === "talk") drawNow(); return; }
      else if (what === "left") { left = { ...left, speech: x.speech }; if (S.tab === "talk") drawLeft(); return; }
      else if (what === "ready") {
        const list = log(r), undo = backs.get(x.id); backs.delete(x.id); if (x.no && !list.some(y => String(y.id) === x.id && y.p)) return;
        // не приняли: текст обратно в строку, а если она занята или открыта другая комната, фраза остаётся с пометкой
        if (x.no) { const back = undo && seen(r) && undo(); if (seen(r)) err = x.no; keep(back ? list.filter(y => String(y.id) !== x.id) : list.map(y => String(y.id) === x.id ? { ...y, p: 0, f: 2 } : y), r); return fresh(r, true); }
        const now = ROOM.catchUp(list, x); if (!now) return; keep(now, r); return fresh(r, String(list.at(-1).id) === x.id);
      }
      else if (what === "say") {
        r.now = false; const list = log(r);
        if (list.some(y => String(y.id) === x.id)) { const now = ROOM.catchUp(list, x); if (!now) return; keep(now, r); return fresh(r, String(list.at(-1).id) === x.id); }   // перевод догнал: второй раз не звеним и не считаем
        if (x.re) {   // собеседник поправил или убрал свою фразу: вслух не повторяем
          keep(ROOM.amend(list, x, y => y.from === r.my), r); if (r.late && r.late.id === x.re) r.late = x.text ? { ...r.late, text: x.text, to: x.to } : null; else if (!x.text && room === r) hush();
          return fresh(r);
        }
        keep([...list, x], r); if (room === r) sound = null;
        if (!seen(r)) { setInfo(r.code, { n: ((infos().find(y => y.code === r.code) || {}).n || 0) + 1 }); if (!document.hidden) toast(T("{0}: новое сообщение", nameOf(r))); return fresh(r, true); }
        if (x.w) { try { navigator.vibrate(60); } catch (e) {} }   // написанное не читаем вслух: для этого есть «Послушать»
        else if (job) r.late = x; else speak(x.to, x.tl);   // пока человек говорит, чужой голос попал бы в микрофон
      }
      fresh(r, what === "say" || what === "peer");
    });
    return r;
  }
  // отключиться от всех: вышли из аккаунта или сменили профиль. Комнаты остаются, а этот телефон о них больше не звенит
  function drop() { ROOM.pen(null); all.forEach(r => { ROOM.bell.off(r.link); r.link.stop(); }); all.clear(); room = null; asked = last = penOf = ""; }
  const linkAll = () => infos().forEach(x => { if (!x.gone && !all.has(x.code)) connect(x); });
  // первый раз на этой вкладке под этим аккаунтом
  function begin() {
    if ([...all.values()].some(r => r.me !== ME)) drop();
    if (!NET.signed() || asked === ME) return;
    asked = ME; room = null; sound = null; err = ""; again = null; left = null; lsDel("r1_room:" + ME);   // так запоминалась единственная комната до rus-v23
    NET.call("GET", "/api/me").then(x => { left = x; drawLeft(); }, () => {}); sync();
  }
  // список на сервере главнее: комнату могли создать, назвать или удалить на другом телефоне
  async function sync() {
    if (asking || !NET.signed()) return; asking = true; const who = ME, t0 = Date.now();
    try {
      const x = await NET.call("GET", "/api/rooms"); if (ME !== who || !Array.isArray(x.rooms)) return;
      const have = infos(), next = have.map(o => { const s = x.rooms.find(y => y.code === o.code); return s ? { ...o, name: s.name, gone: 0 } : o.at > t0 ? o : { ...o, gone: 1 }; });
      x.rooms.forEach(s => { if (!have.some(o => o.code === s.code)) next.push({ code: s.code, name: s.name, my: s.my, lang: "", at: s.at, n: 0 }); });
      lsSet(listKey(), JSON.stringify(next)); next.forEach(o => { const r = all.get(o.code); if (r) r.name = o.name; }); linkAll();
    } catch (e) {} finally { asking = false; }
    if (want) { const c = want; want = ""; if (infos().some(x => x.code === c)) return open(c); }
    if (S.tab === "talk" && inRooms() && !job) draw();
  }
  // показать комнату. Открыта на другом телефоне: раз человек нажал здесь, разговор переходит сюда
  function show(code) {
    leave(); hush(); const info = infos().find(x => x.code === code); if (!info) return; let r = all.get(code);
    if (!info.gone && (!r || r.dead)) r = connect(info);
    if (penOf !== code) { ROOM.pen(null); penOf = code; }
    room = r || { me: ME, code, name: info.name, my: info.my, lang: info.lang || "", sent: [], dead: "gone" }; S.tk = "rooms"; save(); setInfo(code, { n: 0 }); sound = null; again = null; err = "";
  }
  function open(code) {
    if (!ME || !NET.signed()) return; begin(); $("#modal").hidden = true;
    if (infos().some(x => x.code === code)) { show(code); go("talk"); return down(); }
    toList(); want = code; S.tk = "rooms"; go("talk"); sync();   // комнату создали на другом телефоне: сначала узнаём список
  }
  function toList() { leave(); hush(); ROOM.pen(); room = null; err = ""; last = ""; }
  function mode(m) {
    if (inRooms() === (m === "rooms")) { if (room) { toList(); draw(); scrollTo(0, 0); } return; }
    leave(); hush(); ROOM.pen(); const c = room ? room.code : last; room = null; S.tk = m; save(); sound = null; again = null; err = ""; last = c;
    if (m === "rooms" && c && infos().some(x => x.code === c)) show(c);   // вернулись туда же, откуда ушли
    draw(); if (room || m === "solo") down(); else scrollTo(0, 0);
  }
  async function create(name) {
    if (opening) return; opening = true; err = ""; LIVE.wake(); const who = ME;
    try { const x = await NET.call("POST", "/api/room", { my: MY, name }); if (ME !== who) return; lsSet(listKey(), JSON.stringify([...infos(), { code: x.code, name: x.name || name, my: MY, lang: "", at: Date.now(), n: 0 }])); show(x.code); }
    catch (e) { toList(); err = e.kind; S.tk = "rooms"; } finally { opening = false; if (S.tab === "talk") { draw(); down(); } }
  }
  const noNet = () => toast(T("Нет связи. Проверьте интернет и попробуйте ещё раз."));
  function forget(code) {
    const r = all.get(code); if (room && room.code === code) toList(); if (r) { all.delete(code); r.link.stop(); }
    lsSet(listKey(), JSON.stringify(infos().filter(x => x.code !== code))); [logKey({ me: ME, code }), "r1_out:k:" + code].forEach(lsDel); if (S.tab === "talk") draw();
  }

  /* ---------- комнаты, куда позвали меня (guest.js) ---------- */
  const guests = () => read("r1_guest", {});
  function setGuest(code, o) { const x = guests(); if (o) x[code] = { ...x[code], ...o }; else { delete x[code]; ["r1_g:", "r1_out:g:"].forEach(k => lsDel(k + code)); } lsSet("r1_guest", JSON.stringify(x)); }
  function visit(code) { leave(); try { sessionStorage.setItem("r1_app", "1"); } catch (e) {} location.href = ROOM.link(code); }
  function byLink() {
    modal(`<h2>${T("Войти по ссылке")}</h2><p class="muted">${T("Вставьте ссылку, которую вам прислал собеседник.")}</p><input class="tk-in" id="rmLink" inputmode="url" autocomplete="off" aria-label="${T("Ссылка на комнату")}" placeholder="room.html#…"><button class="btn primary" id="rmGo">${T("Войти")}</button>`);
    $("#rmGo").onclick = () => { const m = /(?:^|#)([\w-]{20})$/.exec($("#rmLink").value.trim()); if (!m) return toast(T("Это не ссылка на комнату")); $("#modal").hidden = true; infos().some(x => x.code === m[1] && !x.gone) ? open(m[1]) : visit(m[1]); };
  }

  const nameIn = v => `<input class="tk-in" id="rmName" maxlength="40" autocomplete="off" enterkeyhint="done" aria-label="${T("Имя собеседника")}" placeholder="${T("Имя собеседника")}" value="${esc(v).replace(/"/g, "&quot;")}">`;
  function newRoom() {
    modal(`<h2>${T("Новая комната")}</h2><p class="muted">${T("С кем будете говорить? Имя видите только вы.")}</p>${nameIn("")}<button class="btn primary" id="rmNew">${T("Создать")}</button>`);
    const make = () => { $("#modal").hidden = true; create($("#rmName").value.trim()); }; $("#rmNew").onclick = make; $("#rmName").onkeydown = e => { if (e.key === "Enter") make(); };
  }
  function menu(code, guest) {
    const x = guest ? { code, ...guests()[code] } : infos().find(y => y.code === code), r = all.get(code), shut = () => { $("#modal").hidden = true; }; if (!x) return;
    modal(`<h2>${esc(nameOf(x))}</h2>${nameIn(x.name || "")}<button class="btn primary" id="rmSave">${T("Сохранить имя")}</button>
      <div class="tk-mn">${!guest && !x.gone && ["default", "denied"].includes(ROOM.bell.state()) ? `<button class="btn" id="rmBell">${T("Включить уведомления")}</button>` : ""}${!guest && !x.gone && x.lang ? `<button class="btn" id="rmKick">${T("Освободить место")}</button>` : ""}<button class="btn" id="rmWipe">${T("Стереть разговор")}</button><button class="btn danger" id="rmDel">${guest ? T("Убрать из списка") : T("Удалить комнату")}</button></div>`);
    const on = (id, f) => { const b = $(id); if (b) b.onclick = f; };
    on("#rmSave", async () => {
      const name = $("#rmName").value.replace(/\s+/g, " ").trim(); shut(); if (name === (x.name || "")) return;
      if (guest) setGuest(code, { name });
      else {
        if (!x.gone) try { await NET.call("PUT", "/api/room/" + code, { name }); } catch (e) { return noNet(); }
        setInfo(code, { name }); if (r) r.name = name; if (room && room.code === code) room.name = name;
      }
      if (S.tab === "talk") draw();
    });
    on("#rmBell", () => { shut(); askBell(true); });
    on("#rmKick", () => { if (!confirm(T("Освободить место? Собеседник выйдет, а войти снова можно по той же ссылке."))) return; shut(); if (r && r.up && r.link.tell({ t: "kick" })) toast(T("Место свободно")); else noNet(); });
    on("#rmWipe", () => { if (!confirm(T("Стереть весь разговор? Это нельзя отменить."))) return; shut(); hush(); lsDel(guest ? "r1_g:" + code : logKey({ me: ME, code })); if (S.tab === "talk") draw(); });
    on("#rmDel", async () => {
      if (!confirm(guest ? T("Убрать комнату из списка? Разговор на этом телефоне сотрётся.") : T("Удалить комнату? Разговор сотрётся, и собеседник больше не войдёт."))) return; shut();
      if (guest) { setGuest(code); return draw(); }
      if (!x.gone) try { await NET.call("DELETE", "/api/room/" + code); } catch (e) { return noNet(); }   // не удалилась: гость ещё может говорить за ваш счёт
      forget(code);
    });
  }
  /* Уведомления: вопрос при входе в приложение и при входе в комнату, пока человек не ответил. Системное окно телефон даёт только по нажатию */
  const BELL = { default: () => `<h2>${T("Включить уведомления?")}</h2><p class="muted">${T("Только для активных диалогов: сообщим, когда вам напишут в открытой комнате. Рекламы и напоминаний не будет.")}</p><button class="btn primary" id="blYes">${T("Включить")}</button><button class="link bl-no" id="blNo">${T("Позже")}</button>`,
    denied: () => `<h2>${T("Уведомления выключены в телефоне")}</h2><p class="muted">${T("Чтобы узнавать о новых сообщениях в ваших комнатах, откройте настройки телефона, найдите это приложение или браузер и разрешите уведомления.")}</p><button class="btn primary" id="blNo">${T("Понятно")}</button>` };
  function askBell(force) {
    if (!NET.api || !$("#modal").hidden) return; const s = force ? ROOM.bell.state() : ROOM.bell.due(); if (!BELL[s]) return;
    modal(BELL[s]()); const shut = () => { $("#modal").hidden = true; if (S.tab === "talk") draw(); }; $("#blNo").onclick = shut; if ($("#blYes")) $("#blYes").onclick = async () => { await bellOn(); shut(); };
  }
  async function bellOn() {
    const yes = await ROOM.bell.ask(); if (yes) { all.forEach(r => { if (r.up) ROOM.bell.sync(r.link, r.key); }); ring(); }
    toast(yes ? T("Уведомления включены") : T("Уведомления запрещены в настройках браузера"));
  }
  // разрешение есть: подключаем комнаты сразу при запуске, чтобы каждая знала адрес этого телефона
  const ring = () => { if (NET.api && NET.signed() && ROOM.bell.state() === "granted" && infos().some(x => !x.gone)) { begin(); linkAll(); } };
  let count = 0; const backs = new Map();   // как вернуть в строку текст, который не приняли
  const mine = x => !!room && x.from === room.my && x.tl === room.lang;   // свою фразу в открытой комнате можно исправить
  function rub(id) {
    const r = room, x = log().find(y => String(y.id) === id); if (!r || !x) return;
    keep(log().filter(y => y !== x && String(y.id) !== id)); r.link.say({ id: "w" + Date.now() + "-" + ++count, from: x.from, tl: x.tl, text: "", to: "", w: 1, re: id }); hush(); draw(); toast(T("Фраза удалена"));
  }
  async function write(text, undo, re) {
    const r = room; if (!r) return undo(); if (need()) { undo(); return askWho(); } err = ""; const old = re && log().find(y => String(y.id) === re); if (re && (!old || (old.text === text && old.to))) return;
    const m = { id: "w" + Date.now() + "-" + ++count, text, re }, ctx = ROOM.before(log(r), r.my, re);
    if (!re && r.link.fast) { sound = null; backs.set(m.id, undo); keep([...log(r), { id: m.id, from: r.my, tl: r.lang, text, to: "", w: 1, p: 1 }], r); r.link.send(m.id, text, ctx, WHO.side(who(), woman(), north(), true)); return fresh(r, true); }
    r.sent.push(m); draw(); down();
    try {
      const x = await r.link.write(m.id, text, ctx, WHO.side(who(), woman(), north(), true)); r.sent = r.sent.filter(y => y !== m); if (all.get(r.code) !== r || r.me !== ME) return;
      const item = { id: m.id, from: x.from, tl: x.tl, text, to: x.to, w: 1 }; sound = null;
      keep(re ? log(r).map(y => String(y.id) === re ? { ...y, ...item, id: y.id, f: 0, e: y.text === text ? y.e : 1 } : y) : [...log(r), item], r); r.link.say(re ? { ...item, re } : item);
    } catch (e) { r.sent = r.sent.filter(y => y !== m); if (room !== r) return; err = e.kind; undo(); }
    fresh(r, true);
  }
  async function share() {
    const url = ROOM.link(room.code);
    try { if (navigator.share) await navigator.share({ url }); else { await navigator.clipboard.writeText(url); toast(T("Ссылка скопирована")); } } catch (e) {}
  }
  const qrCard = () => `<div class="card tk-qr">${QR.svg(ROOM.link(room.code))}<p>${T("Пусть собеседник наведёт камеру телефона. Приложение и вход ему не нужны.")}</p><button class="btn" data-share>${T("Отправить ссылку")}</button></div>`;

  /* ---------- к кому обращаемся (who.js) ---------- */
  // В переводчике люди меняются: после трёх часов тишины спрашиваем снова. В комнате собеседник один, выбор лежит при ней
  const AD = () => "r1_ad:" + ME, viet = () => pair().includes("vi"), woman = () => !!(PEOPLE[ME] || {}).f, north = () => !VIET && REGION === "b";
  const who = () => {
    if (room) return (infos().find(x => x.code === room.code) || {}).ad || "";
    const x = read(AD(), {}), l = log().at(-1); return x.k && Date.now() - Math.max(x.at || 0, l ? +l.id || 0 : 0) < 3 * 36e5 ? x.k : "";
  };
  const need = () => viet() && !WHO.known(who()), look = k => ({ l: MY, k, f: woman(), north: north() });
  // «я» и «ты» для того, кто говорит не по-вьетнамски: это хозяин телефона или собеседник
  const form = () => viet() ? WHO.side(who(), woman(), north(), room ? room.my !== "vi" : MY !== "vi") : null;
  function askWho(then) {
    const r = room; modal(WHO.html(look(who() || (r ? "" : read(AD(), {}).k))));
    $$("#mBody [data-ad]").forEach(b => b.onclick = () => {
      $("#modal").hidden = true; if (room !== r) return; const k = b.dataset.ad;
      if (r) setInfo(r.code, { ad: k }); else lsSet(AD(), JSON.stringify({ k, at: Date.now() }));
      if (then) then(); else draw();
    });
  }

  /* ---------- одна фраза ---------- */
  async function run(o) {
    const me = ++turn, [a, b] = pair();
    voice = 0; hush(); err = ""; again = null; now = null; sec = 99; phase = o.sound ? "wait" : "open";
    if (!o.sound) LIVE.wake();
    const R = room; if (R) { R.late = null; R.link.tell({ t: "now", on: true }); }
    const quit = () => { if (!R) return; R.link.tell({ t: "now", on: false }); if (R.late) { speak(R.late.to, R.late.tl); R.late = null; } };
    job = LIVE.start({ a, b, ad: form(), ...(R ? { force: R.my } : {}), ...o, on: (what, x) => {
      if (what === "left") { left = x; if (S.tab === "talk") drawLeft(); return; }
      if (me !== turn) return;
      if (what === "go") { if (phase === "open") phase = "hear"; drawMic(); }
      else if (what === "wait") { phase = "wait"; drawMic(); }
      else if (what === "loud") LIVE.wave($("#tkMic"), x);
      else if (what === "sec") { if (x !== sec) { sec = x; drawMic(); } }
      else if (what === "text") { now = x; drawNow(); }
    } });
    draw();
    try {
      const r = await job.done; if (me !== turn) return;
      sound = r.sound; const item = { id: o.id || Date.now(), from: r.from, tl: r.tl, text: r.text, to: r.to }, list = log(), at = list.findIndex(x => x.id === item.id);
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
  /* ---------- разговор без рук ---------- */
  async function flow() {
    const me = ++turn, [a, b] = pair(); let told = false, n = 0;
    voice = 0; hush(); err = ""; again = null; now = null; sound = null; sec = 99; phase = "open"; LIVE.wake();
    job = LIVE.chat({ a, b, ad: form(), mute: () => !!S.flowQuiet, past: log().slice(-6).filter(x => Date.now() - x.id < 3600000),
      say: (x, ok) => { if (me !== turn || document.hidden) return false; if (!LIVE.mute(x.tl)) return LIVE.say(x.to, x.tl, S.voice, ok); if (!told) toast(T("На телефоне нет голоса для этого языка. Покажите фразу крупно.")); told = true; return false; },
      on: (what, x) => {
        if (what === "left") { left = x; if (S.tab === "talk") drawLeft(); return; }
        if (me !== turn) return;
        if (what === "state") { if (phase === "open") LIVE.buzz(40); phase = x; if (x === "hear") { now = null; drawNow(true); } drawMic(); }
        else if (what === "loud") LIVE.wave($("#tkMic"), x);
        else if (what === "text") { now = x; drawNow(); }
        else if (what === "said") { keep([...log(), ...x.map(y => ({ id: Date.now() + n++, ...y }))]); now = null; draw(); down(); }
      } });
    draw(); down();
    let why = ""; try { why = await job.done; } catch (e) { if (me !== turn) return; err = e.kind; if (e.sound && ["net", "busy", "slow"].includes(e.kind)) again = { sound: e.sound }; }
    if (me !== turn) return;
    job = null; phase = ""; now = null; ended = Date.now(); draw(); down(); if (why === "quiet") toast(T("Долго тихо, разговор остановлен."));
  }
  const ready = () => !room || (room.up && room.on && !!room.lang), canWrite = () => !!room && room.up && !!room.lang;   // писать можно и тому, кого нет: прочтёт, когда зайдёт
  const begun = () => { if (ready() && !job) S.flow && !room ? flow() : run({}); };
  const tap = () => { if (job && job.chat && phase !== "open") job.stop(); else if (!job) { if (Date.now() - ended > 700 && ready()) need() ? askWho(begun) : begun(); } else if (phase === "open") { leave(); draw(); } else if (phase !== "wait") job.stop(); };   // микрофон ещё не включился: просто отменяем
  function leave() { if (!job && !phase) return; turn++; const j = job; job = null; phase = ""; now = null; if (room) room.link.tell({ t: "now", on: false }); if (j) { j.done.catch(() => {}); j.cancel(); } }
  addEventListener("visibilitychange", () => { if (document.hidden && job) job.stop(); });   // свернули приложение: микрофон не держим

  /* ---------- экран ---------- */
  const down = () => { const c = $("#app .tk-qr"); if (c) return c.scrollIntoView({ block: "start" }); const x = $("#tkEnd"); if (x) x.scrollIntoView({ block: "end", behavior: CALM.matches ? "auto" : "smooth" }); };
  const src = (x, l) => `<p class="ph-src" lang="${l}"><i>${SHORT[l] || ""}</i>${esc(x.text)}`, edited = x => x.e ? ` <small>· ${T("исправлено")}</small>` : "";
  const wide = new Set();   // у каких фраз раскрыто «ещё»
  const wait = x => `<div class="tk-i me live"><p class="ph-src" lang="${room.my}">${esc(x.text)}</p><p class="ph-to">…</p></div>`;
  const bubble = (x, last) => `<div class="tk-i ${x.from === pair()[0] ? "me" : ""} ${wide.has(String(x.id)) ? "wide" : ""}" data-id="${esc(x.id)}">${src(x, x.from)}</p><p class="ph-to" lang="${x.tl}">${esc(x.to)}</p>
    <div class="tk-b"><button class="ph-s" data-hear>${ICON("sound")}${T("Послушать")}</button><button class="ph-s tk-dots" data-dots aria-expanded="${wide.has(String(x.id))}" aria-label="${T("Ещё")}">${ICON("more")}</button>${last && sound && !job && pair().includes(x.from) && pair().includes(x.tl) ? `<button class="ph-s" data-fix="${x.tl}">${SAID(x.tl)}</button>` : ""}</div>
    <div class="tk-b tk-x"><button class="ph-s" data-big>${T("Показать крупно")}</button>${learnBtn(x.from, x.text, x.tl, x.to)}</div></div>`;
  // переписка в комнате: мельче и без кнопок, они появляются по нажатию на сообщение (room.js)
  const chat = x => { const s = room.sent.find(y => y.re === String(x.id)); return s ? wait(s) : ROOM.line(x, x.from === room.my, edited(x), T("Послушать"), `<button class="ph-s" data-big>${T("Показать крупно")}</button>${x.to ? learnBtn(x.from, x.text, x.tl, x.to) : ""}${mine(x) && !ROOM.waits(x) && canWrite() && !job ? `<button class="ph-s" data-edit>${ICON("edit")}${T("Исправить")}</button>` : ""}`, { p: T("переводится…"), f: T("не перевелось"), no: T("не отправлено") }); };
  function drawNow(still) {
    const el = $("#tkNow"); if (!el) return;
    el.innerHTML = now && now.text ? `<div class="tk-i live ${now.from === pair()[0] ? "me" : ""}"><p class="ph-src" lang="${now.from}"><i>${SHORT[now.from]}</i>${esc(now.text)}</p><p class="ph-to" lang="${now.tl}">${esc(now.to) || "…"}</p></div>` : room && room.now && !job ? `<p class="g-now">${T("Собеседник говорит…")}</p>` : "";
    if (!still) down();
  }
  function drawMic() {
    const m = $("#tkMic"); if (!m) return;
    const st = job ? phase : voice ? "say" : "", chat = !!job && !!job.chat, p = pair(), ls = room ? [room.my] : p.includes(MY) ? [MY, p.find(l => l !== MY)] : p, off = !job && !ready();
    LIVE.show(m, $("#tkSay"), st, ls, off && (room.up ? T("Не в сети. Можно написать.") : T("Соединяюсь…")));
    m.disabled = (phase === "wait" && !chat) || off; m.setAttribute("aria-label", phase && (phase !== "wait" || chat) ? T("Закончить") : T("Говорить"));
    $("#tkHow").textContent = !job ? "" : chat && st === "hear" ? T("Слушаю обоих. Нажмите, чтобы закончить") : chat && st === "say" ? T("Читаю перевод…") : LIVE.hint(ls[0], st, sec);
    const h = $("#tkHow2"); if (h) h.textContent = job && !chat && ls[1] ? LIVE.hint(ls[1], st, sec) : "";
  }
  function drawLeft() { const el = $("#tkLeft"); if (el && left) el.textContent = left.speech > 0 ? T("Осталось минут: {0}", Math.ceil(left.speech / 60)) : T("Ваши минуты перевода закончились."); }
  const dot = () => { const n = unread(); return n ? `<i class="tk-n">${n > 99 ? "99+" : n}</i>` : ""; };
  function drawDot() { const el = $("#tkRooms"); if (el) el.innerHTML = T("Комнаты") + dot(); }
  const tab = (k, name, id) => `<button data-mode="${k}" id="${id}" class="${(k === "rooms") === inRooms() ? "on" : ""}" aria-pressed="${(k === "rooms") === inRooms()}">${name}</button>`;
  const modes = () => `<div class="seg tk-md">${tab("solo", T("Переводчик"), "tkSolo")}${tab("rooms", T("Комнаты") + dot(), "tkRooms")}</div>`;
  const state = () => room.dead === "again" ? T("Разговор открыт на другом экране") : room.dead ? T("Комната закрыта") : !room.up ? T("Соединяюсь…") : room.on ? T("На связи") + " · " + SHORT[room.lang] : room.lang ? T("Не в сети") : T("Ждём собеседника");
  const why = p => err ? `<div class="card" role="alert"><p>${WHY(err)}</p>${again ? `<button class="btn primary" id="tkAgain">${T("Попробовать ещё раз")}</button>` : ""}${["limit", "day", "all", "busy"].includes(err) ? `<a class="btn" href="https://translate.google.com/?sl=auto&tl=${p.find(l => l !== MY)}" target="_blank" rel="noopener">${T("Открыть Google Переводчик")}</a>` : ""}</div>` : "";
  const rowOf = (x, guest, said) => { const r = !guest && all.get(x.code); return `<div class="tk-rm"><button data-${guest ? "guest" : "room"}="${x.code}"><b>${esc(nameOf(x))}</b><small class="${r && r.on ? "on" : ""}">${x.gone ? T("Комната закрыта") : said ? esc(said) : guest ? T("Вас сюда позвали") : T("Пока пусто")}</small></button>${x.n ? `<i class="tk-n">${x.n}</i>` : ""}<button class="tk-ic" data-more="${x.code}" ${guest ? "data-g" : ""} aria-label="${T("Настройки комнаты")}">${ICON("more")}</button></div>`; };
  function guestRows() {
    const list = Object.entries(guests()).filter(([c]) => /^[\w-]{20}$/.test(c)).sort((a, b) => (b[1].at || 0) - (a[1].at || 0));
    return list.length ? `<h3 class="tk-h">${T("Куда вас позвали")}</h3>` + list.map(([code, x]) => { const l = read("r1_g:" + code, []).at(-1); return rowOf({ ...x, code, n: 0 }, true, l && (l.me ? l.text : l.to || l.text)); }).join("") : "";
  }
  function bindRows() {
    $$("[data-mode]").forEach(b => b.onclick = () => mode(b.dataset.mode)); $$("[data-room]").forEach(b => b.onclick = () => { show(b.dataset.room); draw(); down(); });
    $$("[data-guest]").forEach(b => b.onclick = () => visit(b.dataset.guest)); $$("[data-more]").forEach(b => b.onclick = () => menu(b.dataset.more, "g" in b.dataset));
    const l = $("#rmBy"); if (l) l.onclick = byLink;
  }
  function drawRooms() {
    const rows = infos().map(x => ({ x, l: log({ me: ME, code: x.code }).at(-1) })).sort((a, b) => (b.x.n || 0) - (a.x.n || 0) || b.x.at - a.x.at).map(({ x, l }) => rowOf(x, false, l && (l.from === x.my ? l.text : l.to || l.text))).join(""), his = guestRows();
    $("#app").innerHTML = `<div class="tk list"><div class="tk-top">${modes()}</div>${why(PAIRS[0])}
      ${rows || his ? "" : `<div class="card"><h2>${T("Разговор на двух телефонах")}</h2><p class="muted">${T("Создайте комнату и отправьте собеседнику ссылку. Каждый говорит или пишет на своём языке, приложение ему не нужно.")}</p></div>`}
      ${rows}<button class="btn primary big" id="rmAdd">${T("Новая комната")}</button>${his}<button class="btn" id="rmBy">${T("Войти по ссылке")}</button>
      <p class="muted small">${T("Разговор хранится на телефонах. Недоставленное сообщение ждёт на сервере до 7 дней и потом стирается.")}</p></div>`;
    ROOM.pen(); $("#rmAdd").onclick = newRoom; bindRows();
  }
  const NOTE = () => `<p class="muted small">${T("Перевод делает программа, она может ошибиться. Лекарства, документы и деньги проверяйте у человека.")} ${room ? T("Речь переводит сервис Soniox, сообщения Cloudflare. Разговор хранится на телефонах, недоставленное ждёт на сервере до 7 дней.") : T("Речь переводит сервис Soniox. Разговор хранится только на этом телефоне.")}</p>`;
  function draw() {
    if (S.tab !== "talk" || !ME) return;
    if (!NET.signed()) {
      drop();
      $("#app").innerHTML = `<div class="tk list"><h1>${T("Переводчик")}</h1>${ACC.card(T("Говорите, телефон переводит вслух. Первые минуты бесплатно, вход нужен, чтобы их считать."))}${guestRows()}<button class="btn" id="rmBy">${T("Войти по ссылке")}</button></div>`; bindRows();
      return ACC.bind(r => { begin(); left = r; if (S.tab === "talk") draw(); });
    }
    if (inRooms() && !room) return drawRooms();
    const list = log(), p = pair(), dead = room ? room.dead : "", alone = room && !room.lang;
    $("#app").innerHTML = `<div class="tk ${room ? "chat" : ""}"><div class="tk-top">${modes()}
      ${room ? `<div class="tk-room"><button class="tk-ic" id="tkBack" aria-label="${T("Комнаты")}">${ICON("back")}</button><div><b>${esc(nameOf(room))}</b><small class="${ready() ? "on" : ""}">${state()}</small></div><button class="tk-ic" id="tkMore" aria-label="${T("Настройки комнаты")}">${ICON("more")}</button></div>` : ""}</div>
      ${room ? "" : `<div class="seg">${PAIRS.map(x => `<button data-pair="${x}" class="${x === p ? "on" : ""}" aria-pressed="${x === p}" aria-label="${x.map(NAME).join(", ")}" ${job ? "disabled" : ""}>${x.map(l => SHORT[l]).join(" ↔ ")}</button>`).join("")}</div>
      <div class="seg tk-fl">${[["", T("По одной фразе")], ["1", T("Разговор")]].map(([k, name]) => `<button data-flow="${k}" class="${!!k === !!S.flow ? "on" : ""}" aria-pressed="${!!k === !!S.flow}" ${job ? "disabled" : ""}>${name}</button>`).join("")}</div>`}
      ${list.length || job || err || room ? "" : `<div class="card"><h2>${T("Говорите, телефон переводит")}</h2><p class="muted">${S.flow ? T("Положите телефон между собой и нажмите кнопку один раз. Говорите по очереди: замолчали, и перевод звучит вслух. В шумном месте держите телефон ближе к тому, кто говорит.") : T("Нажмите кнопку. Экран обвело зелёным: говорите. Замолчали, и перевод прозвучит вслух. Собеседник отвечает так же.")}</p></div>`}
      ${room ? NOTE() : ""}
      ${list.map((x, i) => room ? chat(x) : bubble(x, i === list.length - 1)).join("")}${room ? room.sent.filter(x => !x.re).map(wait).join("") + (list.some(x => x.from !== room.my) ? ROOM.tip(T("Нажмите на сообщение: там оригинал и другие кнопки")) : "") : ""}<div id="tkNow" aria-live="polite"></div>
      ${why(p)}
      ${dead === "again" ? `<div class="card"><p>${T("Разговор открыт на другом экране")}</p><button class="btn primary" id="tkHere">${T("Продолжить здесь")}</button></div>` : alone && !dead ? qrCard() : ""}<div id="tkEnd"></div>
      ${room ? "" : NOTE()}
      ${list.length && !room ? `<p class="ph-f"><button class="link" id="tkClear">${T("Стереть разговор")}</button></p>` : ""}
      ${room && (alone || dead) && !job ? "" : `<div class="tk-bar"><p id="tkSay" role="status"></p><div class="tk-st ${viet() && !job ? "ad" : ""}">${viet() && !job ? WHO.chip(look(who())) : ""}<p id="tkHow"></p><small id="tkLeft"></small></div><button id="tkMic">${ICON("mic")}</button>${job ? job.chat ? `<button class="tk-call ${S.flowQuiet ? "off" : ""}" id="tkVoice" aria-pressed="${!S.flowQuiet}">${ICON("sound")}<span>${S.flowQuiet ? T("Без звука") : T("Со звуком")}</span></button>` : room ? "" : `<p class="tk-how2" id="tkHow2"></p>` : `<button class="tk-call" id="tkCall">${ICON("qr")}<span>${room ? T("Код") : T("Позвать")}</span></button>`}</div>`}</div>`;
    ROOM.pen(canWrite() && !job && { hint: T("Написать сообщение"), label: T("Отправить"), send: write, del: rub, ed: { now: T("Исправляете фразу"), rub: T("Удалить"), no: T("Отмена") } });
    bindRows(); ROOM.origBind();
    drawMic(); drawLeft(); drawNow();
    const on = (id, f) => { const b = $(id); if (b) b.onclick = f; }, item = b => log().find(x => String(x.id) === b.closest(".tk-i").dataset.id);
    on("#tkCall", () => { if (!room) return newRoom(); modal(qrCard()); $("#mBody [data-share]").onclick = share; }); on("[data-share]", share);
    on("#tkBack", () => { toList(); draw(); scrollTo(0, 0); }); on("#tkMore", () => menu(room.code));
    on("#tkHere", () => { infos().forEach(x => { const r = all.get(x.code); if (r && r.dead === "again") connect(x); }); show(room.code); draw(); down(); });
    on("#tkMic", tap); on("#adOpen", () => askWho()); on("#tkAgain", () => again && run(again));
    on("#tkClear", () => { if (confirm(T("Стереть весь разговор? Это нельзя отменить."))) { hush(); leave(); lsDel(logKey()); sound = null; err = ""; draw(); } });
    $$("[data-pair]").forEach(b => b.onclick = () => { S.pair = b.dataset.pair; sound = null; err = ""; again = null; save(); draw(); });
    on("#tkVoice", () => { S.flowQuiet = S.flowQuiet ? 0 : 1; save(); if (S.flowQuiet) hush(); draw(); toast(S.flowQuiet ? T("Перевод только на экране. Можно говорить без пауз.") : T("Перевод снова звучит вслух.")); });
    $$("[data-flow]").forEach(b => b.onclick = () => { S.flow = b.dataset.flow ? 1 : 0; err = ""; again = null; save(); draw(); });
    $$("[data-hear]").forEach(b => b.onclick = () => { const x = item(b); if (!speak(x.to, x.tl)) toast(T("На телефоне нет голоса для этого языка. Покажите фразу крупно.")); });
    $$("[data-dots]").forEach(b => b.onclick = () => { const i = b.closest(".tk-i"), on = i.classList.toggle("wide"); on ? wide.add(i.dataset.id) : wide.delete(i.dataset.id); b.setAttribute("aria-expanded", on); });
    if (room && room.lang && !dead && !room.asked && !job && $("#modal").hidden && need()) { room.asked = 1; askWho(); } else if (room && !dead && !job) askBell();   // вошли в комнату: сначала выбираем, к кому обращаемся
    $$("[data-big]").forEach(b => b.onclick = () => { const x = item(b); modal(`<p class="tk-big" lang="${x.to ? x.tl : x.from}">${esc(x.to || x.text)}</p>${x.to ? `<p class="muted" lang="${x.from}">${esc(x.text)}</p>` : ""}`); });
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
    begin(); if (NET.signed()) linkAll();
    if (room) setInfo(room.code, { n: 0 });
    draw(); if ($("#app .tk-qr")) down(); else if ((room || !inRooms()) && log().length && $("#tkEnd")) $("#tkEnd").scrollIntoView({ block: "end" });
  }
  // открыли по уведомлению или вернулись из комнаты, куда позвали: ./?room=код или ./?room=
  function arrive() {
    const u = new URL(location.href), c = u.searchParams.get("room"); if (c === null || !NET.api) return;
    u.searchParams.delete("room"); history.replaceState(history.state, "", u.href);
    if (/^[\w-]{20}$/.test(c) && NET.signed()) return open(c);
    toList(); S.tk = "rooms"; go("talk");
  }
  // приложение открыли: подключаем комнаты и, если ещё не решено, спрашиваем про уведомления
  const wake = () => { ring(); askBell(); };
  if ("serviceWorker" in navigator) navigator.serviceWorker.addEventListener("message", e => { if (e.data && /^[\w-]{20}$/.test(e.data.room)) open(e.data.room); });
  addEventListener("visibilitychange", () => { if (!document.hidden && room && S.tab === "talk") { setInfo(room.code, { n: 0 }); drawDot(); } });
  return { view, leave() { ROOM.pen(); leave(); }, drop, arrive, wake, open, get deep() { return !!room; }, up() { toList(); draw(); scrollTo(0, 0); }, get busy() { return !!job; } };
})();
