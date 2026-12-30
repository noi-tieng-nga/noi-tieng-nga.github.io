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
          raw({ t: "got", id: o.id }); if (!had.has(o.id)) { had.add(o.id); on("say", { id: o.id, from: o.from, tl: o.tl, text: o.text, to: o.to, ...(o.w ? { w: 1 } : {}) }); }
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
      say: x => { const o = { t: "say", id: String(x.id), from: x.from, tl: x.tl, text: x.text, to: x.to, ...(x.w ? { w: 1 } : {}) }; wait.set(o.id, o); raw(o); },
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
    if (!o) { if (box) { box.hidden = true; box.firstChild.blur(); document.body.classList.remove("pen", "typing"); } return; }
    if (!box) {
      box = document.createElement("form"); box.className = "tk-w";
      box.innerHTML = `<input id="tkText" maxlength="500" autocomplete="off" enterkeyhint="send"><button id="tkSend">${ICON("send")}</button>`; document.body.append(box);
      const [i, b] = box.children, vv = window.visualViewport;
      const lift = () => { if (!vv) return; document.documentElement.style.setProperty("--kb", Math.max(0, Math.round(innerHeight - vv.height - vv.offsetTop)) + "px"); };   // клавиатура закрывает низ экрана
      const last = () => { const e = document.querySelector("#tkEnd"); if (e && document.activeElement === i) e.scrollIntoView({ block: "end" }); };   // последняя фраза остаётся над клавиатурой
      if (vv) { vv.addEventListener("resize", () => { lift(); last(); }); vv.addEventListener("scroll", lift); }
      i.onfocus = () => document.body.classList.add("typing"); i.onblur = () => document.body.classList.remove("typing");
      b.onpointerdown = e => e.preventDefault();   // клавиатура остаётся открытой
      box.onsubmit = e => { e.preventDefault(); const text = i.value.trim(); if (!text) return; i.value = ""; box.send(text, () => { if (!i.value) i.value = text; }); };
    }
    const [i, b] = box.children; box.send = o.send; i.placeholder = o.hint; i.setAttribute("aria-label", o.hint); b.setAttribute("aria-label", o.label); box.hidden = false; document.body.classList.add("pen");
  }
  return { LANGS, link, join, pen };
})();
