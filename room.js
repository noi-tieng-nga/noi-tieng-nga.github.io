/* Связь с комнатой по QR (server/room.js): общая для хозяина (talk.js) и гостя (guest.js).
   Пропала сеть: соединяемся снова сами. Фраза, про которую собеседник не ответил «дошла», отправляется ещё раз. */
const ROOM = (() => {
  const LANGS = ["ru", "vi", "en"], WAITS = [500, 1500, 4000, 8000, 15000];
  // метку ?demo несём с собой только на своём компьютере
  const link = code => { const u = new URL("room.html", location.href); u.search = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? location.search : ""; u.hash = code; return u.href; };

  /* key: "k.<ключ входа>" у хозяина, "g.<номер>" у гостя. on(что, данные):
     link (есть ли связь с комнатой), hi и peer (собеседник: on, lang), say (фраза), now (говорит), left (остаток), bye (комнаты больше нет: why) */
  function join(code, key, on) {
    let ws, dead = false, tries = 0, beat, timer, heard = 0, ask = null; const wait = new Map(), had = new Set();
    const raw = x => { if (!ws || ws.readyState !== 1) return false; ws.send(typeof x === "string" ? x : JSON.stringify(x)); return true; };
    const answer = (ok, x) => { const a = ask; ask = null; if (!a) return; clearTimeout(a.t); ok ? a.ok(x) : a.no(NET.fail(x)); };
    const stop = () => { dead = true; clearInterval(beat); clearTimeout(timer); answer(false, "net"); if (ws) { ws.onclose = ws.onmessage = null; try { ws.close(); } catch (e) {} } removeEventListener("online", now); document.removeEventListener("visibilitychange", back); };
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
        else if (o.t === "pass") answer(true, o); else if (o.t === "no") answer(false, o.kind);
        else if (o.t === "say") {
          if (!/^[\w-]{1,40}$/.test(o.id) || !LANGS.includes(o.from) || !LANGS.includes(o.tl) || typeof o.text !== "string" || typeof o.to !== "string") return;   // всё это писал чужой телефон
          raw({ t: "got", id: o.id }); if (!had.has(o.id)) { had.add(o.id); on("say", { id: o.id, from: o.from, tl: o.tl, text: o.text, to: o.to }); }
        } else if (o.t === "now" || o.t === "left") on(o.t, o);
      };
      me.onclose = e => {
        if (me !== ws || dead) return; if (e.code === 4001) return bye("again");   // эту же комнату открыли в другом окне
        answer(false, "net"); on("link", false); timer = setTimeout(open, WAITS[Math.min(tries++, WAITS.length - 1)]);
      };
    }
    const now = () => { if (!dead && (!ws || ws.readyState > 1)) { tries = 0; open(); } }, back = () => { if (!document.hidden) now(); };
    beat = setInterval(() => {
      if (!ws || ws.readyState !== 1) return;
      if (Date.now() - heard > 45000) { const old = ws; old.onclose = old.onmessage = null; try { old.close(); } catch (e) {} answer(false, "net"); on("link", false); return open(); }   // связь есть только на вид
      raw("ping");
    }, 20000);
    addEventListener("online", now); document.addEventListener("visibilitychange", back); open();
    return {
      stop, tell: raw,
      say: x => { const o = { t: "say", id: String(x.id), from: x.from, tl: x.tl, text: x.text, to: x.to }; wait.set(o.id, o); raw(o); },
      // пропуск на речь за счёт хозяина (только гостю)
      pass: { get: () => new Promise((ok, no) => { if (!raw({ t: "pass" })) return no(NET.fail("net")); answer(false, "net"); ask = { ok, no, t: setTimeout(() => answer(false, "net"), 12000) }; }), done: async () => { raw({ t: "done" }); } },
    };
  }
  return { LANGS, link, join };
})();
