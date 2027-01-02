/* Связь с комнатой по QR (server/room.js): общая для хозяина (talk.js) и гостя (guest.js).
   Пропала сеть: соединяемся снова сами. Фраза, про которую комната не ответила «у меня» (kept), лежит на телефоне и отправляется снова, даже после перезапуска.
   Написанное (send) доходит сразу, с пометкой p (ещё не переведено), перевод догоняет под тем же номером. f: 1 не перевелось, 2 не отправлено. */
const ROOM = (() => {
  const LANGS = ["ru", "vi", "en"], WAITS = [500, 1500, 4000, 8000, 15000];
  // метку ?demo несём с собой только на своём компьютере
  const link = code => { const u = new URL("room.html", location.href); u.search = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? location.search : ""; u.hash = code; return u.href; };

  /* key: "k.<ключ входа>" у хозяина, "g.<номер>" у гостя. on(что, данные):
     link (есть ли связь с комнатой), hi и peer (собеседник: on, lang), in (гость вошёл), busy (его место занято), say (фраза), ready (перевод своей догнал: to, f или no), now (говорит), left (остаток), bye (комнаты больше нет: why) */
  function join(code, key, on) {
    let ws, v = 2, late = new Set(), dead = false, tries = 0, beat, timer, heard = 0, ask = null; const had = new Set(), texts = new Map(), OUT = "r1_out:" + key[0] + ":" + code;
    let wait = new Map(); try { wait = new Map(JSON.parse(localStorage.getItem(OUT) || "[]").map(o => [o.id, o])); } catch (e) {}
    const hold = () => { try { wait.size ? localStorage.setItem(OUT, JSON.stringify([...wait.values()])) : localStorage.removeItem(OUT); } catch (e) {} }, sent = id => { if (wait.delete(id)) hold(); };
    const named = o => o.tl === "vi" && o.ad ? WHO.fix(o.to, o.ad) : o.to;   // выбранные автором «я» и «ты»
    const raw = x => { if (!ws || ws.readyState !== 1) return false; ws.send(typeof x === "string" ? x : JSON.stringify(x)); return true; };
    let flying = false;   // просьба о пропуске ушла, ответа ещё нет: передумали и нажали снова, второй раз не просим
    const answer = (ok, x) => { const a = ask; ask = null; if (!a) return ok && raw({ t: "done" }); clearTimeout(a.t); ok ? a.ok(x) : a.no(NET.fail(x)); };
    // ответ на написанное: перевод или почему не вышло. Без id: связь пропала, отвечаем всем
    const wrote = (id, o) => { for (const [k, a] of [...texts]) if (id === undefined || k === id) { texts.delete(k); clearTimeout(a.t); o ? a.ok(o) : a.no(NET.fail("net")); } };
    const stop = () => { wrote(); dead = true; clearInterval(beat); clearTimeout(timer); answer(false, "net"); if (ws) { ws.onclose = ws.onmessage = null; try { ws.close(); } catch (e) {} } removeEventListener("online", now); document.removeEventListener("visibilitychange", back); };
    const bye = why => { if (dead) return; stop(); if (["gone", "closed", "old"].includes(why)) { wait.clear(); hold(); } on("bye", { why }); };
    const here = () => raw({ t: "here", on: document.hidden ? 0 : 1 });   // не смотрит в комнату: пусть комната пришлёт уведомление
    function open() {
      if (dead) return; clearTimeout(timer);
      const me = ws = new WebSocket((NET.api || location.origin).replace(/^http/, "ws") + "/api/room/" + code + "?v=2", ["noi", key]); heard = Date.now();
      me.onmessage = e => {
        heard = Date.now(); if (e.data === "pong") return;
        let o; try { o = JSON.parse(e.data); } catch (x) { return; }
        if (o.t === "bye") return bye(o.why);
        if (o.t === "hi") { tries = 0; v = o.v || 1; on("link", true); }
        if (o.t === "in" || (o.t === "hi" && key[0] === "k")) { if (document.hidden) here(); wait.forEach(raw); }
        if (o.t === "hi" || o.t === "peer" || o.t === "in" || o.t === "busy") on(o.t, o);
        else if (o.t === "got" || o.t === "kept") sent(o.id);
        else if (o.t === "text") { const a = texts.get(o.id); if (o.no && a) { texts.delete(o.id); clearTimeout(a.t); a.no(NET.fail(o.no)); } else if (typeof o.to === "string") wrote(o.id, o); }
        else if (o.t === "pass" || o.t === "no") { flying = false; answer(o.t === "pass", o.t === "pass" ? o : o.kind); }
        else if (o.t === "say") {
          if (!/^[\w-]{1,40}$/.test(o.id) || !LANGS.includes(o.from) || !LANGS.includes(o.tl) || typeof o.text !== "string" || typeof o.to !== "string") return;   // всё это писал чужой телефон
          const to = named(o), re = typeof o.re === "string" && /^[\w-]{1,40}$/.test(o.re) ? { re: o.re } : {};
          const k = o.p ? o.id + ":p" : o.id;
          if (!had.has(k) && !had.has(o.id)) { had.add(k); on("say", { id: o.id, from: o.from, tl: o.tl, text: o.text, to, ...(o.w ? { w: 1 } : {}), ...(o.p ? { p: 1 } : {}), ...(o.f ? { f: 1 } : {}), ...re }); }
          raw({ t: "got", id: o.id, ...(o.p ? { p: 1 } : {}) });   // сначала записали у себя, потом комната её сотрёт
        } else if (o.t === "ready") {
          sent(o.id); on("ready", { id: o.id, to: typeof o.to === "string" ? named(o) : "", ...(o.f ? { f: 1 } : {}), ...(o.no ? { no: o.no } : {}) }); if (!o.no) raw({ t: "got", id: o.id });
        } else if (o.t === "now" || o.t === "left") on(o.t, o);
      };
      me.onclose = e => {
        if (me !== ws || dead) return; flying = false; if (e.code === 4001) return bye("again");   // эту же комнату открыли в другом окне
        answer(false, "net"); wrote(); on("link", false); timer = setTimeout(open, WAITS[Math.min(tries++, WAITS.length - 1)]);
      };
    }
    const now = () => { if (!dead && (!ws || ws.readyState > 1)) { tries = 0; open(); } }, back = () => { here(); if (!document.hidden) now(); };
    beat = setInterval(() => {
      if (!ws || ws.readyState !== 1) return;
      if (Date.now() - heard > 45000) { const old = ws; old.onclose = old.onmessage = null; try { old.close(); } catch (e) {} flying = false; answer(false, "net"); wrote(); on("link", false); return open(); }   // связь есть только на вид
      raw("ping"); wait.forEach((o, id) => late.has(id) && raw(o)); late = new Set(wait.keys());   // комната так и не ответила «у меня»: ещё раз, дважды она не примет
    }, 20000);
    addEventListener("online", now); document.addEventListener("visibilitychange", back); open();
    return {
      stop, tell: raw, get fast() { return v > 1; },
      // написанное: доставить сразу, перевод придёт как ready
      send: (id, text, ctx, ad) => { const o = { t: "send", id, text, ctx, ...(ad ? { ad } : {}) }; wait.set(id, o); hold(); raw(o); },
      say: x => { const o = { t: "say", id: String(x.id), from: x.from, tl: x.tl, text: x.text, to: x.to, ...(x.w ? { w: 1 } : {}), ...(x.re ? { re: x.re } : {}) }; wait.set(o.id, o); hold(); raw(o); },
      // гость занимает место. take: забрать его у другого браузера
      enter: (lang, take) => raw({ t: "lang", lang, ...(take ? { take: 1 } : {}) }),
      // перевести написанное: вернёт { from, tl, text, to }. ctx: прежние фразы, чтобы перевод понял, о чём речь; ad: кто кому пишет (WHO.side)
      write: (id, text, ctx, ad) => new Promise((ok, no) => { if (!raw({ t: "text", id, text, ctx, ...(ad ? { ad } : {}) })) return no(NET.fail("net")); texts.set(id, { ok, no, t: setTimeout(() => { texts.delete(id); no(NET.fail("busy")); }, 25000) }); }).then(x => x.tl === "vi" && ad ? { ...x, to: WHO.fix(x.to, ad) } : x),
      // пропуск на речь за счёт хозяина (только гостю)
      pass: { get: () => new Promise((ok, no) => { if (!flying && !raw({ t: "pass" })) return no(NET.fail("net")); flying = true; answer(false, "net"); ask = { ok, no, t: setTimeout(() => { flying = false; answer(false, "net"); }, 8000) }; }), done: async (id, why) => { raw({ t: "done", ...(why ? { why } : {}) }); } },
    };
  }
  /* Строка «Написать»: одна на страницу и живёт вне #app, поэтому новая фраза в ленте не закрывает клавиатуру и не стирает набранное.
     send(текст, вернуть): не отправилось, вернуть() кладёт текст обратно в строку и говорит, вышло ли */
  let box = null;
  function pen(o) {
    if (!o) {   // null: комнаты больше нет, набранное не нужно
      if (box) { box.hidden = true; box.querySelector("input").blur(); if (o === null) { box.stop(); box.querySelector("input").value = ""; } document.body.classList.remove("pen", "typing", "editing"); } return;
    }
    if (!box) {
      box = document.createElement("form"); box.className = "tk-w";
      box.innerHTML = `<p id="tkEd" hidden><b></b><button type="button" id="tkDel"></button><button type="button" id="tkNo"></button></p><input id="tkText" maxlength="500" autocomplete="off" enterkeyhint="send"><button id="tkSend">${ICON("send")}</button>`; document.body.append(box);
      const [ed, i, b] = box.children, vv = window.visualViewport;
      const lift = () => { if (!vv) return; document.documentElement.style.setProperty("--kb", Math.max(0, Math.round(innerHeight - vv.height - vv.offsetTop)) + "px"); };   // клавиатура закрывает низ экрана
      const last = () => { const e = document.querySelector("#tkEnd"); if (e && document.activeElement === i) e.scrollIntoView({ block: "end" }); };   // последняя фраза остаётся над клавиатурой
      if (vv) { vv.addEventListener("resize", () => { lift(); last(); }); vv.addEventListener("scroll", lift); }
      i.onfocus = () => document.body.classList.add("typing"); i.onblur = () => document.body.classList.remove("typing");
      b.onpointerdown = e => e.preventDefault();   // клавиатура остаётся открытой
      // исправляем фразу id: недописанное сообщение ждёт и потом возвращается
      let id = "", draft = "";
      box.start = (x, text) => { if (!id) draft = i.value; id = x; i.value = text; ed.hidden = false; document.body.classList.add("editing"); i.focus(); };
      box.stop = () => { if (!id) return; id = ""; i.value = draft; draft = ""; ed.hidden = true; document.body.classList.remove("editing"); };
      box.on = () => document.body.classList.toggle("editing", !!id);
      ed.children[1].onclick = () => { const x = id; box.stop(); i.blur(); box.del(x); }; ed.children[2].onclick = () => { box.stop(); i.blur(); };
      box.onsubmit = e => {
        e.preventDefault(); const text = i.value.trim(), x = id; if (!text) return;
        if (x) box.stop(); else i.value = "";
        box.send(text, () => { if (x) { if (!id) box.start(x, text); } else if (!id && !i.value) { i.value = text; return true; } }, x);
      };
    }
    const [ed, i, b] = box.children; box.send = o.send; box.del = o.del; ["now", "rub", "no"].forEach((k, n) => { ed.children[n].textContent = o.ed[k]; }); i.placeholder = o.hint; i.setAttribute("aria-label", o.hint); b.setAttribute("aria-label", o.label); box.hidden = false; document.body.classList.add("pen"); box.on();
  }
  // собеседник исправил свою фразу или убрал её. mine(x): это моя, чужой телефон её не трогает
  function amend(list, x, mine) {
    const at = list.findIndex(y => String(y.id) === x.re && !mine(y)), { re, ...y } = x;
    if (!x.text) return list.filter((_, i) => i !== at);
    if (at < 0) return list.some(z => String(z.id) === re) ? list : [...list, { ...y, id: re }];
    return list.map((z, i) => i === at ? { ...z, ...y, id: z.id, p: 0, f: y.f || 0, e: z.text === y.text ? z.e : 1 } : z);
  }
  // перевод догнал фразу, которая уже в ленте. Нечего менять: null
  const catchUp = (list, x) => { const i = list.findIndex(y => String(y.id) === x.id); return i < 0 || !list[i].p || x.p ? null : list.map((y, n) => n === i ? { ...y, to: x.to, p: 0, f: x.f || 0 } : y); };
  // перевода уже не будет: фразу не удержали и на сервере
  const late = x => Date.now() - (+(/\d{13}/.exec(x.id) || [])[0] || Date.now()) > 7 * 864e5, waits = x => !!x.p && !late(x);
  // последние фразы до фразы id (или до конца): что нужно переводчику, чтобы понять новую
  const before = (list, my, id) => { const at = id ? list.findIndex(x => String(x.id) === id) : -1; return (at < 0 ? list : list.slice(0, at)).slice(-8).map(x => ({ me: x.from === my ? 1 : 0, text: String(x.text).slice(0, 200) })); };

  /* Оригинал под переводом: в ленте виден перевод, исходные слова раскрываются кнопкой. Что открыто, помним до закрытия страницы */
  const opened = new Set(), esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const orig = (x, html) => `<div class="tk-o"><div>${html}</div></div>`, isOpen = x => opened.has(String(x.id)) ? "orig" : "";
  /* Сообщение в переписке: крупно то, что человек читает на своём языке, мелко и тише второй язык. Нажали на сообщение: оригинал и остальные кнопки */
  const line = (x, me, note, hear, more, say) => { const no = !x.to && (waits(x) ? say.p : x.f === 2 ? say.no : say.f); return `<div class="tk-i ${me ? "me" : ""} ${isOpen(x)}" data-id="${esc(x.id)}"><div class="ch-t" data-orig role="button" tabindex="0" aria-expanded="${opened.has(String(x.id))}">${me ? `<p class="ph-src" lang="${x.from}">${esc(x.text)}${note}</p><p class="ph-to" lang="${x.tl}">${no ? waits(x) ? "…" : no : esc(x.to)}</p>` : no ? `<p class="ph-to" lang="${x.from}">${esc(x.text)}${note} <small>· ${no}</small></p>` : `<p class="ph-to" lang="${x.tl}">${esc(x.to)}${note}</p>${orig(x, `<p class="ph-src" lang="${x.from}">${esc(x.text)}</p>`)}`}</div>${no ? "" : `<button class="ch-s" data-hear aria-label="${hear}">${ICON("sound")}</button>`}<div class="tk-b tk-x">${more}</div></div>`; };
  function origBind() {
    document.querySelectorAll("#app [data-orig]").forEach(b => { b.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); b.click(); } }; b.onclick = () => { if (String(getSelection())) return; const h = document.querySelector("#app .ch-tip"); if (h) h.remove(); try { localStorage.setItem("r1_tap", "1"); } catch (e) {} const i = b.closest(".tk-i"), on = i.classList.toggle("orig"); on ? opened.add(i.dataset.id) : opened.delete(i.dataset.id); b.setAttribute("aria-expanded", on); }; });
  }
  // подсказка про нажатие живёт до первого нажатия
  const tip = text => { try { if (localStorage.getItem("r1_tap")) return ""; } catch (e) {} return `<p class="ch-tip">${text}</p>`; };

  /* Уведомления о новых сообщениях (sw.js, server/push.js). На iPhone браузер даёт их только приложению с экрана «Домой», тогда can() ложно и мы о них не спрашиваем */
  const bell = (() => {
    const can = () => "Notification" in window && "PushManager" in window && "serviceWorker" in navigator, un64 = s => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
    const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); let end = "", got = null;
    async function take(key) {
      await navigator.serviceWorker.register("sw.js"); const reg = await navigator.serviceWorker.ready; let s = await reg.pushManager.getSubscription();
      if (s && s.options.applicationServerKey && b64(s.options.applicationServerKey) !== key) { await s.unsubscribe(); s = null; }
      s = s || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: un64(key) }); const j = s.toJSON(); end = j.endpoint; return { endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth };
    }
    const state = () => !can() ? "" : Notification.permission;   // "": нельзя, default: ещё не спрашивали, granted, denied
    // сообщаем комнате адрес этого телефона
    const sync = async (link, key) => { if (state() !== "granted" || !key) return false; try { link.tell({ t: "sub", sub: await (got = got || take(key)) }); return true; } catch (e) { got = null; return false; } };
    // спрашиваем при входе, пока человек не решил; «Позже» откладывает до завтра. Запретил в телефоне: один раз говорим, где включить
    const due = () => { const s = state(), d = new Date().toDateString(); try { const was = localStorage.getItem("r1_bell"); if (s === "default" ? was === d : s !== "denied" || was === "no") return ""; localStorage.setItem("r1_bell", s === "denied" ? "no" : d); return s; } catch (e) { return ""; } };
    return { state, sync, due, ask: async () => { try { return await Notification.requestPermission() === "granted"; } catch (e) { return false; } }, off: link => { if (end) link.tell({ t: "sub", off: end }); } };
  })();
  return { LANGS, link, join, pen, amend, catchUp, waits, before, line, tip, origBind, bell, edit: (id, text) => box && !box.hidden && box.start(id, text) };
})();
