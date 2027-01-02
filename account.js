/* Аккаунт: вход через Google или Яндекс, прогресс в аккаунте, выход и удаление.
   Вход свой у каждого профиля на телефоне. Курс работает и без входа, он нужен только «Переводчику», «Фото» и чтобы не потерять прогресс.
   Номера приложений (ID) открытые, это не ключи. Пока в net.js нет адреса посредника, ничего из этого не показывается. */
const ACC = (() => {
  const ID = { google: "1019152486856-elnong1so1v06bctamm77qs2tnk723b5.apps.googleusercontent.com", yandex: "be1c92510f7842429ae7db39b10f41ef", turnstile: "0x4AAAAAAHJK-ufUTlAqz7Ml" }, YA = "r1_ya";
  const syncKey = () => "r1_sync:" + ME, course = () => VIET ? "vi" : "ru";
  const script = src => new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.async = true; s.onload = ok; s.onerror = () => no(NET.fail("net")); document.head.append(s); });
  const once = {}, need = src => once[src] = once[src] || script(src).catch(e => { delete once[src]; throw e; });

  const rnd = () => [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, "0")).join("");
  function away(url, o) {
    const state = rnd(); lsSet(YA, JSON.stringify({ state, me: ME, at: Date.now(), nonce: o.nonce || "" }));
    location.href = url + "?" + new URLSearchParams({ ...o, redirect_uri: location.origin + location.pathname, state });
  }

  /* ---------- кто пускает. Для проверки подменяется в tools/demo.js ---------- */
  const BY = {
    // В браузере Google рисует свою кнопку сам и отдаёт подписанный пропуск прямо на страницу.
    // В установленном приложении его окошко часто не может вернуть ответ, поэтому там уходим на страницу Google и обратно, как с Яндексом
    async google(el, done) {
      if (matchMedia("(display-mode: standalone)").matches || navigator.standalone === true) {
        el.innerHTML = `<button class="btn">${T("Войти через Google")}</button>`;
        el.firstChild.onclick = () => { if (!busy) away("https://accounts.google.com/o/oauth2/v2/auth", { response_type: "id_token", scope: "openid email", client_id: ID.google, nonce: rnd(), prompt: "select_account" }); };
        return;
      }
      await need("https://accounts.google.com/gsi/client?hl=" + MY);
      google.accounts.id.initialize({ client_id: ID.google, callback: r => done(r.credential) });
      google.accounts.id.renderButton(el, { theme: "outline", size: "large", shape: "pill", text: "signin_with", locale: MY, width: Math.min(320, el.clientWidth || 320) });
    },
    // Яндекс уводит на свою страницу и возвращает обратно с пропуском в адресе, дальше back()
    yandex() { away("https://oauth.yandex.ru/authorize", { response_type: "token", client_id: ID.yandex }); },
    // проверка «не робот» от Cloudflare: обычно проходит сама, без картинок
    async human(el) {
      await need("https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit");
      return new Promise((ok, no) => turnstile.render(el, { sitekey: ID.turnstile, language: MY, callback: ok, "error-callback": () => { no(NET.fail("robot")); return true; } }));
    },
  };
  const OWN = { ...BY }, can = k => ID[k] || BY[k] !== OWN[k];   // без номера приложения кнопки входа нет
  const WHY = k => ({ net: T("Нет связи. Проверьте интернет и попробуйте ещё раз."), robot: T("Проверка «не робот» не прошла. Обновите страницу и попробуйте ещё раз."), "use-yandex": T("Из России можно войти только через Яндекс."), slow: T("Слишком часто. Подождите минуту.") })[k] || T("Войти не получилось. Попробуйте ещё раз.");

  let busy = false, err = "";
  async function login(by, token, el, after) {
    if (busy) return; busy = true; err = ""; const who = ME, say = t => { const p = $("#accSay"); if (p) p.textContent = t; };
    say(T("Входим…"));
    try {
      const r = await NET.call("POST", "/api/login", { by, token, turnstile: await BY.human(el), my: MY, learn: course() });
      if (ME !== who) return;
      NET.enter(r.key); lsDel(syncKey()); toast(T("Вы вошли")); after(r); sync();
    } catch (e) { err = WHY(e.kind); say(err); } finally { busy = false; }
  }
  // карточка входа: why объясняет, зачем он здесь нужен
  const card = why => `<div class="card acc" id="acc"><h2>${T("Войдите в аккаунт")}</h2><p class="muted">${why}</p>
    ${(MY === "ru" ? ["yandex", "google"] : ["google", "yandex"]).filter(can).map(k => k === "google" ? `<div id="accG"></div>` : `<button class="btn" id="accY">${T("Войти через Яндекс")}</button>`).join("")}
    <div id="accT"></div><p id="accSay" role="status">${err}</p><p class="muted small">${T("Мы храним почту, прогресс и сколько минут осталось. Снимки и звук не храним, сообщения только до доставки. Аккаунт можно удалить в профиле.")} <a href="privacy.html" target="_blank" rel="noopener">${T("Подробнее о данных")}</a></p></div>`;
  function bind(after) {
    if (!$("#acc")) return; err = "";
    if ($("#accY")) $("#accY").onclick = () => { if (!busy) BY.yandex(t => login("yandex", t, $("#accT"), after)); };
    if ($("#accG")) BY.google($("#accG"), t => login("google", t, $("#accT"), after)).catch(e => { const p = $("#accSay"); if (p) p.textContent = WHY(e.kind); });
  }
  // вернулись от Яндекса или Google: пропуск в адресной строке сразу убираем, чужой или старый ответ не принимаем
  function back() {
    if (!/[#&](access_token|id_token|error)=/.test(location.hash)) return;
    const h = new URLSearchParams(location.hash.slice(1)); let w = null; try { w = JSON.parse(lsGet(YA)); } catch (e) {}
    history.replaceState(history.state, "", location.pathname + location.search); lsDel(YA);
    if (!w || !ME || w.me !== ME || h.get("state") !== w.state || Date.now() - w.at > 6e5) return;
    go("me"); const gt = w.nonce ? h.get("id_token") : "", token = gt || (w.nonce ? "" : h.get("access_token"));
    if (gt) { let n = ""; try { n = JSON.parse(atob(gt.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))).nonce; } catch (e) {} if (n !== w.nonce) return; }
    if (token) login(gt ? "google" : "yandex", token, $("#accT"), () => render()); else { const p = $("#accSay"); if (p) p.textContent = WHY(); }
  }

  /* ---------- прогресс ---------- */
  // Настройки этого телефона и открытый экран в аккаунт не уходят
  const LOCAL = ["tab", "open", "voice", "vox", "rate", "updatedAt", "pair"];
  const pack = s => { const o = { ...s }; LOCAL.forEach(k => delete o[k]); return JSON.stringify(o); };
  const mark = t => { let h = 5381; for (let i = 0; i < t.length; i++) h = (h * 33 ^ t.charCodeAt(i)) >>> 0; return t.length + ":" + h; };
  const meta = () => { try { return JSON.parse(lsGet(syncKey())) || {}; } catch (e) { return {}; } };
  /* Занимались на двух телефонах: ничего не теряем. Уроки складываются, у слова остаётся дальняя ступень,
     серия дней берётся с того телефона, где занимались позже. */
  function merge(a, b) {
    const later = (x, y) => (y.updatedAt || 0) > (x.updatedAt || 0) ? y : x, dayNum = s => { const [y, m, d] = String(s.lastDay || "0-0-0").split("-").map(Number); return y * 372 + m * 31 + d; };
    const out = { ...later(a, b) }, run = dayNum(b) > dayNum(a) || (dayNum(b) === dayNum(a) && b.streak > a.streak) ? b : a;
    ["streak", "lastDay", "freeze", "saved"].forEach(k => out[k] = run[k]);
    out.days = { ...a.days }; Object.entries(b.days || {}).forEach(([k, v]) => { out.days[k] = Math.min(v, out.days[k] || v); });   // занятие (1) важнее заморозки (2)
    out.facts = [...new Set([...(a.facts || []), ...(b.facts || [])])];
    ["xp", "best"].forEach(k => out[k] = Math.max(a[k] || 0, b[k] || 0));
    if (a.day === b.day) out.dayXp = Math.max(a.dayXp || 0, b.dayXp || 0); else Object.assign(out, { day: run.day, dayXp: run.dayXp });
    if (a.newDay === b.newDay) out.newIds = [...new Set([...a.newIds, ...b.newIds])]; else Object.assign(out, { newDay: run.newDay, newIds: run.newIds });
    out.done = { ...a.done }; Object.entries(b.done).forEach(([k, x]) => { const y = out.done[k]; out.done[k] = y ? { best: Math.max(x.best || 0, y.best || 0), at: Math.min(x.at || y.at, y.at || x.at) } : x; });
    out.srs = { ...a.srs }; Object.entries(b.srs).forEach(([k, x]) => { const y = out.srs[k]; if (!y || x.s > y.s || (x.s === y.s && x.due > y.due)) out.srs[k] = x; });
    out.mine = { ...a.mine, ...b.mine }; out.seenIntro = a.seenIntro || b.seenIntro;
    return out;
  }
  const own = s => { const o = {}; LOCAL.forEach(k => { if (k in s) o[k] = s[k]; }); return o; };
  let running = null, timer;
  // Возвращает "ok", "off" (не вошли) или вид ошибки. Во время урока прогресс под человеком не меняем
  const sync = () => running = running || work().catch(e => e.kind || "busy").finally(() => { running = null; });
  async function work() {
    if (!NET.api || !ME || !NET.signed()) return "off";
    const who = ME, m = meta();
    const put = (base, text) => lsSet(syncKey(), JSON.stringify({ base, mark: mark(text), at: Date.now() }));
    const take = (r, clean) => {   // на сервере версия новее нашей
      const theirs = JSON.parse(r.data), next = revive({ ...(clean ? { ...fresh(), ...theirs } : merge(S, { ...fresh(), ...theirs })), ...own(S) });
      S = next; topUp(); save();
    };
    let r = await NET.call("GET", "/api/progress?course=" + course()); if (ME !== who) return "off";
    if (P) return later(), "ok";
    let base = r.at;
    if (r.data && r.at !== m.base) { take(r, m.mark === mark(pack(S))); render(); }
    for (let i = 0; i < 4; i++) {
      const text = pack(S);
      if (base && base === m.base && mark(text) === m.mark) return "ok";   // с прошлого раза ничего не менялось
      if (base && r.data === text) { put(base, text); return "ok"; }
      const x = await NET.call("PUT", "/api/progress", { course: course(), data: text, base }); if (ME !== who) return "off";
      if (x.saved) { put(x.at, text); return "ok"; }
      if (P) return later(), "ok";
      take(x, false); base = x.at; render();   // пока отправляли, записал другой телефон
    }
    return "busy";
  }
  const later = (ms = 30000) => { clearTimeout(timer); timer = setTimeout(sync, ms); };
  const touch = () => { if (NET.api && ME && NET.signed()) later(); };   // после каждого сохранения, но не чаще раза в полминуты
  addEventListener("online", () => touch());
  addEventListener("visibilitychange", () => { if (document.hidden && ME && NET.api && NET.signed()) sync(); });

  /* ---------- профиль ---------- */
  const place = () => NET.api && NET.signed() ? T("Прогресс сохраняется в аккаунте") : T("Прогресс хранится на этом телефоне");
  const mine = () => !NET.api ? "" : !NET.signed() ? card(T("Прогресс не пропадёт, если сменить телефон, и откроется переводчик.")) :
    `<div class="card set acc"><p><b id="accMail"></b></p><p class="muted" id="accLeft"></p><button class="btn" id="accOut">${T("Выйти из аккаунта")}</button></div>`;
  // удаление спрятано к другим удалениям, чтобы не нажать его случайно
  const wipe = () => NET.api && NET.signed() ? `<button class="btn danger" id="accDel">${T("Удалить аккаунт")}</button>` : "";
  function bindMe() {
    bind(() => render()); if (!$("#accOut")) return;
    NET.call("GET", "/api/me").then(x => { if (!$("#accMail")) return; $("#accMail").textContent = x.email || T("Вы вошли"); $("#accLeft").textContent = T("Осталось: {0} мин разговора, {1} снимков", Math.ceil(x.speech / 60), x.photo) + (x.until ? ". " + T("Оплачено до {0}", new Date(x.until).toLocaleDateString(MY)) : ""); }, e => { if (e.kind === "auth" && S.tab === "me") render(); });
    const leave = () => { NET.enter(""); lsDel(syncKey()); clearTimeout(timer); render(); };
    $("#accOut").onclick = async () => { TALK.drop(); await sync(); await NET.call("POST", "/api/logout").catch(() => {}); leave(); };
    $("#accDel").onclick = () => { if (confirm(T("Удалить аккаунт? Почта и прогресс в нём сотрутся, это нельзя отменить. Прогресс на этом телефоне останется."))) NET.call("DELETE", "/api/me").then(leave, () => toast(T("Нет связи. Проверьте интернет и попробуйте ещё раз."))); };
  }
  return { BY, card, bind, back, sync, touch, merge, place, mine, wipe, bindMe };
})();
