/* Связь с комнатой по QR (server/room.js): общая для хозяина (talk.js) и гостя (guest.js).
   Пропала сеть: соединяемся снова сами. Фраза, про которую собеседник не ответил «дошла», отправляется ещё раз. */
const ROOM = (() => {
  const LANGS = ["ru", "vi", "en"], WAITS = [500, 1500, 4000, 8000, 15000];
  // метку ?demo несём с собой только на своём компьютере
  const link = code => { const u = new URL("room.html", location.href); u.search = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? location.search : ""; u.hash = code; return u.href; };

  /* key: "k.<ключ входа>" у хозяина, "g.<номер>" у гостя. on(что, данные):
     link (есть ли связь с комнатой), hi и peer (собеседник: on, lang), say (фраза), now (говорит), left (остаток), bye (комнаты больше нет: why) */
  function join(code, key, on) {
    let ws, dead = false, tries = 0, beat, timer, heard = 0, ask = null; const wait = new Map(), had = new Set(), texts = new Map();
    const raw = x => { if (!ws || ws.readyState !== 1) return false; ws.send(typeof x === "string" ? x : JSON.stringify(x)); return true; };
    const answer = (ok, x) => { const a = ask; ask = null; if (!a) return; clearTimeout(a.t); ok ? a.ok(x) : a.no(NET.fail(x)); };
    // ответ на написанное: перевод или почему не вышло. Без id: связь пропала, отвечаем всем
    const wrote = (id, o) => { for (const [k, a] of [...texts]) if (id === undefined || k === id) { texts.delete(k); clearTimeout(a.t); o ? a.ok(o) : a.no(NET.fail("net")); } };
    const stop = () => { wrote(); dead = true; clearInterval(beat); clearTimeout(timer); answer(false, "net"); if (ws) { ws.onclose = ws.onmessage = null; try { ws.close(); } catch (e) {} } removeEventListener("online", now); document.removeEventListener("visibilitychange", back); };
    const bye = why => { if (!dead) { stop(); on("bye", { why }); } };
    function open() {
      if (dead) return; clearTimeout(timer);
      const me = ws = new WebSocket((NET.api || location.origin).replace(/^http/, "ws") + "/api/room/" + code, ["noi", key]); heard = Date.now();
      me.onmessage = e => {
        heard = Date.now(); if (e.data === "pong") return;
        let o; try { o = JSON.parse(e.data); } catch (x) { return; }
        if (o.t === "bye") return bye(o.why);
        if (o.t === "hi") { tries = 0; on("link", true); }
        if (o.t === "hi" || o.t === "peer") { on(o.t, o); if (o.on) wait.forEach(raw); }
        else if (o.t === "got") wait.delete(o.id);
        else if (o.t === "text") { const a = texts.get(o.id); if (o.no && a) { texts.delete(o.id); clearTimeout(a.t); a.no(NET.fail(o.no)); } else if (typeof o.to === "string") wrote(o.id, o); }
        else if (o.t === "pass") answer(true, o); else if (o.t === "no") answer(false, o.kind);
        else if (o.t === "say") {
          if (!/^[\w-]{1,40}$/.test(o.id) || !LANGS.includes(o.from) || !LANGS.includes(o.tl) || typeof o.text !== "string" || typeof o.to !== "string") return;   // всё это писал чужой телефон
          raw({ t: "got", id: o.id }); const re = typeof o.re === "string" && /^[\w-]{1,40}$/.test(o.re) ? { re: o.re } : {};
          if (!had.has(o.id)) { had.add(o.id); on("say", { id: o.id, from: o.from, tl: o.tl, text: o.text, to: o.to, ...(o.w ? { w: 1 } : {}), ...re }); }
        } else if (o.t === "now" || o.t === "left") on(o.t, o);
      };
      me.onclose = e => {
        if (me !== ws || dead) return; if (e.code === 4001) return bye("again");   // эту же комнату открыли в другом окне
        answer(false, "net"); wrote(); on("link", false); timer = setTimeout(open, WAITS[Math.min(tries++, WAITS.length - 1)]);
      };
    }
    const now = () => { if (!dead && (!ws || ws.readyState > 1)) { tries = 0; open(); } }, back = () => { if (!document.hidden) now(); };
    beat = setInterval(() => {
      if (!ws || ws.readyState !== 1) return;
      if (Date.now() - heard > 45000) { const old = ws; old.onclose = old.onmessage = null; try { old.close(); } catch (e) {} answer(false, "net"); wrote(); on("link", false); return open(); }   // связь есть только на вид
      raw("ping");
    }, 20000);
    addEventListener("online", now); document.addEventListener("visibilitychange", back); open();
    return {
      stop, tell: raw,
      say: x => { const o = { t: "say", id: String(x.id), from: x.from, tl: x.tl, text: x.text, to: x.to, ...(x.w ? { w: 1 } : {}), ...(x.re ? { re: x.re } : {}) }; wait.set(o.id, o); raw(o); },
      // перевести написанное: вернёт { from, tl, text, to }
      write: (id, text) => new Promise((ok, no) => { if (!raw({ t: "text", id, text })) return no(NET.fail("net")); texts.set(id, { ok, no, t: setTimeout(() => { texts.delete(id); no(NET.fail("busy")); }, 20000) }); }),
      // пропуск на речь за счёт хозяина (только гостю)
      pass: { get: () => new Promise((ok, no) => { if (!raw({ t: "pass" })) return no(NET.fail("net")); answer(false, "net"); ask = { ok, no, t: setTimeout(() => answer(false, "net"), 12000) }; }), done: async () => { raw({ t: "done" }); } },
    };
  }
  /* Строка «Написать»: одна на страницу и живёт вне #app, поэтому новая фраза в ленте не закрывает клавиатуру и не стирает набранное.
     send(текст, вернуть): не отправилось, вернуть() кладёт текст обратно в строку */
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
        box.send(text, () => { if (x) { if (!id) box.start(x, text); } else if (!id && !i.value) i.value = text; }, x);
      };
    }
    const [ed, i, b] = box.children; box.send = o.send; box.del = o.del; ["now", "rub", "no"].forEach((k, n) => { ed.children[n].textContent = o.ed[k]; }); i.placeholder = o.hint; i.setAttribute("aria-label", o.hint); b.setAttribute("aria-label", o.label); box.hidden = false; document.body.classList.add("pen"); box.on();
  }
  // собеседник исправил свою фразу или убрал её. mine(x): это моя, чужой телефон её не трогает
  function amend(list, x, mine) {
    const at = list.findIndex(y => String(y.id) === x.re && !mine(y)), { re, ...y } = x;
    if (!x.text) return list.filter((_, i) => i !== at);
    if (at < 0) return list.some(z => String(z.id) === re) ? list : [...list, { ...y, id: re }];
    return list.map((z, i) => i === at ? { ...z, ...y, id: z.id, e: 1 } : z);
  }
  return { LANGS, link, join, pen, amend, edit: (id, text) => box && !box.hidden && box.start(id, text) };
})();
