/* Одна фраза переводчика: микрофон → пропуск у посредника → поток Soniox → текст и перевод.
   Звук идёт в Soniox напрямую. Пока связь открывается, он копится, поэтому говорить можно сразу после нажатия. */
const LIVE = (() => {
  const fail = NET.fail, QUIET = 12000, TAIL = 8000;   // молчит 12 секунд: останавливаемся сами; ответа нет 8 секунд после конца: берём, что есть

  /* ---------- голос телефона на любом из трёх языков ---------- */
  const TAG = { ru: "ru-RU", vi: "vi-VN", en: "en-US" }, TTS = "speechSynthesis" in window;
  const voices = l => TTS ? speechSynthesis.getVoices().filter(v => v.lang.toLowerCase().replace("_", "-").startsWith(l)) : [];
  const mute = l => !TTS || (speechSynthesis.getVoices().length > 0 && !voices(l).length);
  if (TTS) speechSynthesis.getVoices();   // список приходит не сразу, просим заранее
  let held;   // без ссылки Chrome может оборвать фразу
  // done: договорил. Событие конца приходит не на каждом телефоне, поэтому ещё и смотрим сами
  function say(text, l, name, done) {
    if (mute(l)) return false;
    const u = held = new SpeechSynthesisUtterance(text), list = voices(l), v = list.find(x => x.name === name) || list.find(x => /natural|online|google|premium|enhanced/i.test(x.name)) || list[0];
    u.lang = v ? v.lang : TAG[l]; if (v) u.voice = v;
    if (done) {
      const t0 = Date.now(); let on = true; const fin = () => { if (on) { on = false; clearInterval(look); done(); } };
      const look = setInterval(() => { const ms = Date.now() - t0; if ((ms > 900 && !speechSynthesis.speaking && !speechSynthesis.pending) || ms > 4000 + text.length * 150) fin(); }, 200);
      u.onend = u.onerror = fin;
    }
    speechSynthesis.speak(u); return true;
  }
  const quiet = () => { if (TTS) speechSynthesis.cancel(); };
  const wake = () => { if (TTS) speechSynthesis.speak(new SpeechSynthesisUtterance("")); };   // iPhone разрешает голос только после нажатия: разрешаем заранее

  /* ---------- волна вокруг микрофона: дышит в тишине, растёт от голоса ---------- */
  const calm = matchMedia("(prefers-reduced-motion: reduce)"); let wv = null;   // кто просил меньше движения, видит простой круг из style.css
  function wave(m, x) {
    if (!m) return; x = Math.min(1, x * 6); m.style.setProperty("--loud", x.toFixed(2)); if (calm.matches || !m.classList.contains("hear")) return;
    if (!wv || wv.m !== m) {
      const c = document.createElement("canvas"), k = Math.min(3, devicePixelRatio || 1), css = getComputedStyle(m), old = wv; if (old) old.c.remove();
      c.className = "tk-wave"; c.width = c.height = 104 * k; c.setAttribute("aria-hidden", "true"); m.prepend(c);
      wv = { m, c, g: c.getContext("2d"), k, v: old ? old.v : 0, s: old ? old.s : 0, t: performance.now(), bad: css.getPropertyValue("--bad-c"), line: css.getPropertyValue("--accent-c") };
      if (!old) requestAnimationFrame(paint);
    }
    wv.to = Math.pow(x, .7); wv.came = performance.now();
  }
  function paint(now) {
    const o = wv, { m, c, g, k } = o, dt = Math.min(100, Math.max(0, now - o.t)), hear = m.isConnected && m.classList.contains("hear"), to = hear && now - o.came < 500 ? o.to : 0, t = now / 1000;
    o.t = now; o.v += (to - o.v) * (1 - Math.exp(-dt / (to > o.v ? 60 : 240))); o.s += ((hear ? 1 : 0) - o.s) * (1 - Math.exp(-dt / 120));   // растёт быстро, опадает мягко
    if (!m.isConnected || (!hear && o.s < .03)) { c.remove(); wv = null; return; }
    g.setTransform(k, 0, 0, k, 52 * k, 52 * k); g.clearRect(-52, -52, 104, 104);
    for (let i = 2; i >= 0; i--) {
      const base = 33 + o.s * (2.5 + i * .8 + .8 * Math.sin(t * 1.7 - i)) + o.v * (2.5 + i * 2.2), wob = .5 + o.v * 2.8; g.beginPath();
      for (let j = 0; j <= 72; j++) { const a = j * Math.PI / 36, r = Math.min(48, base + wob * (Math.sin(a * 2 + t * (1.9 + i * .5) + i * 2) + .7 * Math.sin(a * 3 - t * (2.6 - i * .4) + i) + .15 * Math.sin(a * 5 + t * 3.1)) / 1.5); g[j ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); }
      g.closePath(); g.fillStyle = `rgba(${o.bad}, ${(o.s * [.42, .26, .15][i]).toFixed(3)})`; g.fill();
      if (i === 2) { g.strokeStyle = `rgba(${o.line}, ${(o.s * (.18 + o.v * .5)).toFixed(3)})`; g.lineWidth = 1; g.stroke(); }
    }
    g.globalCompositeOperation = "destination-out"; g.beginPath(); g.arc(0, 0, 33.5, 0, 7); g.fillStyle = "#000"; g.fill(); g.globalCompositeOperation = "source-over";
    requestAnimationFrame(paint);
  }

  async function mic(ac, onFrame) {
    let stream, node, src;
    const off = () => { if (stream) stream.getTracks().forEach(t => t.stop()); if (ac.state !== "closed") ac.close().catch(() => {}); };
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
      // Firefox не соединяет микрофон с чужой частотой: тогда берём родную, Soniox принимает любую
      try { src = ac.createMediaStreamSource(stream); } catch (e) { ac.close().catch(() => {}); ac = new AudioContext(); src = ac.createMediaStreamSource(stream); }
      await ac.audioWorklet.addModule("mic.js"); ac.resume().catch(() => {});
      node = new AudioWorkletNode(ac, "mic"); src.connect(node); node.connect(ac.destination);   // на выходе тишина, но без выхода Safari узел не крутит
    } catch (e) { off(); throw fail(e.name === "NotAllowedError" || e.name === "SecurityError" ? "denied" : "nomic"); }
    let ended; const end = new Promise(r => ended = r);
    node.port.onmessage = e => e.data.end ? ended() : onFrame(e.data.pcm, e.data.loud);
    return { rate: ac.sampleRate, off, wake: () => { if (ac.state !== "running" && ac.state !== "closed") ac.resume().catch(() => {}); }, stop: async () => { node.port.postMessage("end"); await Promise.race([end, new Promise(r => setTimeout(r, 400))]); off(); } };
  }

  // Готовые слова копятся, неготовые каждый раз приходят заново
  function reader(a, b, force, ad) {
    let fin = [], now = []; const own = (to, tl) => tl === "vi" && ad ? WHO.fix(to, ad) : to;   // ad: выбранные «я» и «ты» для вьетнамского (who.js)
    return {
      add(tokens) { now = []; (tokens || []).forEach(t => { if (!/^<\w+>$/.test(t.text)) (t.is_final ? fin : now).push(t); }); },
      get() {
        const all = fin.concat(now), said = all.filter(t => t.translation_status !== "translation"), sum = {};
        said.forEach(t => { if (t.language === a || t.language === b) sum[t.language] = (sum[t.language] || 0) + t.text.length; });
        const from = force || ((sum[b] || 0) > (sum[a] || 0) ? b : a);
        const tl = from === a ? b : a; return { from, tl, text: said.map(t => t.text).join("").trim(), to: own(all.filter(t => t.translation_status === "translation").map(t => t.text).join("").trim(), tl) };
      },
      // в одну запись попали оба языка: делим на реплики. Не сошлось с переводом: одна общая, ничего не теряем
      parts() {
        const all = fin.concat(now), cut = tr => all.filter(t => (t.translation_status === "translation") === tr).reduce((r, t) => { const x = r.at(-1); if (x && (x.l === t.language || !t.language)) x.t += t.text; else r.push({ l: t.language, t: t.text }); return r; }, []);
        const s = cut(false), t = cut(true), whole = x => [a, b].includes(x.l) && x.t.trim().length > 2;
        return s.length > 1 && s.length === t.length && s.every((x, i) => whole(x) && whole(t[i]) && x.l !== t[i].l) ? s.map((x, i) => ({ from: x.l, tl: t[i].l, text: x.t.trim(), to: own(t[i].t.trim(), t[i].l) })) : [this.get()];
      },
    };
  }

  /* o: a и b — пара языков; force — язык известен (человек поправил); sound — { frames, rate }: перевести уже записанное, без микрофона;
     feed — { frames, rate, past }: звук приносит разговор (chat ниже) через push, а фраза кончается сама, когда человек замолчал;
     pass — кто выдаёт пропуск: { get, done }, без него посредник; в комнате гость берёт пропуск у хозяина;
     ad — слова «я» и «ты» для перевода на вьетнамский (WHO.side того, кто говорит не по-вьетнамски);
     on(что, данные): text, loud, sec (осталось секунд), wait (микрофон закрыт), left (остаток у посредника).
     Возвращает { stop, cancel, done }. done: { from, tl, text, to, sound } или ошибка с kind, а если звук есть, то и с sound. */
  function start(o) {
    const R = reader(o.a, o.b, o.force, o.ad), frames = o.sound ? o.sound.frames : o.feed ? o.feed.frames : [], on = o.on || (() => {});
    const give = o.pass || { get: () => NET.call("POST", "/api/pass", o.feed ? { sec: 30 } : undefined), done: id => NET.call("POST", "/api/pass/done", { id }) };
    let rate = (o.sound || o.feed || { rate: 16000 }).rate, m, ws, pass, ready = false, sent = 0, closed = !!o.sound, eos = false, over = false, stopping = false, heard = Date.now(), last = "", settle;
    const timers = [], later = (f, ms) => timers.push(setTimeout(f, ms));
    const result = new Promise((ok, no) => settle = { ok, no });
    const end = kind => {
      if (over) return; over = true;
      timers.forEach(clearTimeout); clearInterval(tick); if (m) m.off();
      if (ws) { ws.onmessage = ws.onclose = ws.onerror = null; try { ws.close(); } catch (e) {} }
      if (pass) give.done(pass.id).then(x => x && on("left", x), () => {});   // не сообщили: посредник спишет весь пропуск
      const r = R.get(), sound = frames.length ? { frames, rate } : null;
      // связь пропала в самом конце, а перевод уже пришёл: отдаём его
      if (r.text && r.to && (!kind || (eos && kind === "net"))) return settle.ok({ ...r, sound, parts: R.parts() });
      settle.no(Object.assign(fail(kind || "empty"), { sound }));
    };
    const pump = () => {
      if (!ready || over) return;
      while (sent < frames.length) ws.send(frames[sent++]);
      if (closed && !eos) { eos = true; ws.send(""); later(() => end("net"), TAIL); }   // пустая строка: конец речи
    };
    const stop = async () => { if (stopping || over || o.sound) return; stopping = true; on("wait"); if (m) await m.stop(); closed = true; pump(); };
    const tick = setInterval(() => {
      if (!stopping && !o.sound && (o.feed ? ready : m) && Date.now() - heard > (o.feed ? 3500 : QUIET)) stop();
      if (ready && !stopping) on("sec", Math.max(0, Math.round(pass.sec - 2 - (Date.now() - pass.at) / 1000)));
    }, 500);
    // Soniox отметил конец фразы. Но бывает пауза внутри неё («Дорого! А за сто?»): ждём, пока и микрофон стихнет. В шуме он не стихает: тогда хватит полутора секунд без новых слов
    let paused = 0, voice = 0;
    const calm = () => { if (paused && (Date.now() - voice > 800 || Date.now() - paused > 1500)) stop(); };
    const connect = () => {
      ws = new WebSocket(pass.url, ["soniox-api-key", pass.key]); ws.binaryType = "arraybuffer";
      later(() => { if (!ready) end("net"); }, 10000);
      ws.onopen = () => {
        if (over) return;
        const hints = o.force ? [o.force] : [o.a, o.b], ad = [o.a, o.b].includes("vi") ? WHO.hint(o.ad) : null;
        ws.send(JSON.stringify({
          model: pass.model, audio_format: "pcm_s16le", sample_rate: rate, num_channels: 1, language_hints: hints, language_hints_strict: true, enable_language_identification: true,
          translation: o.force ? { type: "one_way", target_language: o.force === o.a ? o.b : o.a } : { type: "two_way", language_a: o.a, language_b: o.b },
          ...(o.feed ? { enable_endpoint_detection: true, max_endpoint_delay_ms: 1500 } : {}),
          ...(o.feed || ad ? { context: { general: [{ key: "topic", value: "live conversation of two people" }, ...(ad ? ad.general : [])], ...(ad ? { translation_terms: ad.translation_terms } : {}), ...(o.feed && o.feed.past.length ? { text: "Previous lines:\n" + o.feed.past.map(x => x.text.slice(0, 200)).join("\n") } : {}) } } : {}),
        }));
        ready = true; pass.at = heard = Date.now(); later(stop, (pass.sec - 2) * 1000); pump();
      };
      ws.onmessage = e => {
        let j; try { j = JSON.parse(e.data); } catch (x) { return; }
        if (j.error_code || j.error_type) return end("busy");
        if (j.tokens) { R.add(j.tokens); const r = R.get(); if (r.text !== last) { last = r.text; heard = Date.now(); } on("text", r); if (o.feed && r.text && j.tokens.length) { paused = j.tokens.at(-1).text === "<end>" ? Date.now() : 0; calm(); } }
        if (j.finished) end();
      };
      ws.onerror = ws.onclose = () => end("net");
    };
    // звук создаётся прямо в нажатии, иначе iPhone его не включит
    let ac; if (!o.sound && !o.feed) try { ac = new AudioContext({ sampleRate: 16000 }); } catch (e) { try { ac = new AudioContext(); } catch (x) {} }
    (async () => {
      if (!o.sound && !o.feed) {
        if (!ac || !ac.audioWorklet || !navigator.mediaDevices) throw fail("nomic");
        const got = await mic(ac, (pcm, loud) => { frames.push(pcm); on("loud", loud); pump(); });
        if (over) return got.off();
        m = got; rate = m.rate; heard = Date.now(); on("go");
        if (stopping) { await m.stop(); closed = true; }   // отпустили раньше, чем включился микрофон
      }
      const p = await give.get();
      if (over) return give.done(p.id).catch(() => {});
      pass = p; connect();
    })().catch(e => end(e.kind || "busy"));
    return { stop, cancel: () => end("off"), done: result, get open() { return !stopping && !over; }, get words() { return !!last; }, push(pcm, hot) { if (!stopping && !over) { frames.push(pcm); if (hot) voice = Date.now(); pump(); calm(); } } };
  }

  /* Разговор: одно нажатие, дальше говорят оба. Микрофон открыт всё время, но пропуск и минуты берутся, только когда слышен голос:
     громче обычного шума. Замолчали: фраза переведена и звучит. Ответить можно сразу:
     - заговорили, пока фраза ещё переводится: звук копится, перевод прочтём, когда замолчат;
     - заговорили поверх чтения: чтение замолкает, и мы слушаем. Говорит тот же человек: прерванное потом прочтём снова.
     Свой голос из динамика отличаем по громкости (echo, меряем первые полторы секунды и уточняем на каждой фразе) и по словам (mine).
     say(фраза, готово) читает вслух и вернёт false, если нечем; mute() — вслух не читать. on: state (hear, wait, say), said (список реплик), text, loud, left.
     done: "quiet", если две минуты тишины, иначе ошибка с kind. */
  const IDLE = 120000, words = s => s.toLowerCase().normalize("NFC").match(/[\p{L}\p{N}]+/gu) || [];
  const echoOf = (x, y) => { if (!y || x.from !== y.tl) return false; const a = words(x.text), b = new Set(words(y.to)); return a.length > 0 && a.filter(w => b.has(w)).length >= a.length * .7; };
  function chat(o) {
    let m, cur = null, ring = [], hits = [], floor = .004, boost = 1, boostAt = 0, over = false, leaving = false, came = Date.now(), lastOk = Date.now(), lock = null, settle;
    let queue = [], tts = false, own = [], echo = 0, strikes = 0, cut = null, spoke = null, past = (o.past || []).slice(-6);   // queue: что ещё прочесть вслух; own и echo: как громко телефон слышит сам себя, 0 ещё не знаем; strikes: сколько раз перебил сам себя
    const done = new Promise((ok, no) => settle = { ok, no }), on = o.on, nap = ms => new Promise(r => setTimeout(r, ms));
    const end = x => {
      if (over) return; over = true; clearInterval(tick); if (cur) cur.cancel(); if (cut) cut(true); if (m) m.off(); if (lock) lock.release().catch(() => {});
      x && x.kind ? settle.no(x) : settle.ok(x || "");
    };
    const talking = n => hits.filter(Boolean).length > n;
    const frame = (pcm, loud) => {
      came = Date.now(); if (over) return; on("loud", tts ? 0 : loud);
      if (cur && cur.open) { louds.push(loud); if (loud < floor) learn(loud); const hot = loud > level(); hits.push(hot); if (hits.length > 5) hits.shift(); return cur.push(pcm, hot); }
      if (tts) { own.push(loud); if (!echo && own.length > 15) echo = Math.max(.004, ...own); } else learn(loud);
      const base = level();
      ring.push(pcm); hits.push(loud > (tts ? Math.max(base, echo && strikes < 3 ? echo * 1.6 : 9) : base)); if (hits.length > 5) hits.shift();
      if (cur) { if (ring.length > 40) ring.shift(); return; }   // прошлая фраза ещё переводится, а говорят уже следующую: не теряем
      if (tts ? talking(3) : !leaving && talking(2)) { if (tts) { if (cut && !leaving) cut(false); } else if (idle) phrase(); }
      else while (ring.length > 8) ring.shift();   // 0,8 с до голоса: начало слова не срезано
    };
    const level = () => Math.max(.008, Math.min(floor * 2.5, floor + .03)) * (Date.now() - boostAt < 20000 ? boost : 1);   // громче этого: голос
    const learn = loud => { floor += (Math.min(loud, .05) - floor) * (loud < floor ? .3 : .04); };   // привыкаем к шуму вокруг. Пока говорят, порог только опускаем: иначе свой же голос сочтём шумом
    let louds = [], idle = true;   // louds: громкость этой фразы, кадр за кадром; idle: между фразами: ничего не переводим и не читаем
    async function phrase(held = [], broke = false) {   // held: ещё не прочитано вслух; broke: первую из них перебили
      idle = false; const from = ring; ring = []; hits = []; louds = [];
      const j = cur = start({ a: o.a, b: o.b, ad: o.ad, pass: o.pass, feed: { frames: from, rate: m.rate, past }, on: (what, x) => { if (what === "wait") { if (j.words) on("state", "wait"); } else if (what === "text" || what === "left") on(what, x); } });
      on("state", "hear");
      try {
        const r = await j.done; if (over) return; cur = null;
        const parts = r.parts.filter(x => x.text && x.to && !echoOf(x, spoke));
        if (parts.length) {
          boost = 1; lastOk = Date.now(); past = [...past, ...parts].slice(-6); on("said", parts);
          queue = [...(broke && parts[0].from !== held[0].from ? held.slice(1) : held), ...parts];   // ответил другой человек: он уже понял, прерванное не повторяем
        } else { queue = held; if (broke) strikes++; on("state", "hear"); }   // перебил сам себя: больше так не слушаем
      } catch (e) {
        if (over) return; cur = null; if (e.kind !== "empty") return end(e);
        queue = held; if (broke) strikes++; boost = Math.min(2, boost * 1.4); boostAt = Date.now();   // это был шум, а не речь: запоминаем его громкость и недолго ждём звук погромче
        hits = []; if (louds.length > 10) floor = Math.min(.05, louds.sort((x, y) => x - y)[louds.length >> 1]);
        on("state", "hear");
      }
      next();
    }
    // после фразы: кто-то уже говорит, значит слушаем дальше; иначе читаем накопленное
    async function next() {
      if (!leaving && hits.length > 1 && hits.slice(-2).every(Boolean)) return phrase(queue.splice(0));
      if (o.mute && o.mute()) queue = [];   // перевод только на экране: микрофон слушает без перерыва
      if (queue.length) {
        tts = true; ring = []; hits = []; on("state", "say"); let whole = true;
        while (queue.length && whole && !over) { spoke = queue[0]; own = []; whole = await new Promise(ok => { cut = ok; if (!o.say(spoke, () => ok(true))) ok(true); }); cut = null; if (!whole) break; queue.shift(); if (own.length > 8) { const p = Math.max(.004, ...own); echo = echo ? Math.min(p, echo * 1.2) : p; } }   // тише прежнего верим сразу: в прошлый раз мог говорить человек
        if (over) return;
        if (!whole) { quiet(); tts = false; return phrase(queue.splice(0), true); }
        await nap(250); if (over) return;   // хвост своего голоса в комнате
        tts = false; ring = []; hits = []; lastOk = Date.now();
      }
      if (leaving) return end(); hits = []; idle = true; on("state", "hear");
    }
    const tick = setInterval(() => {
      if (!m) return; m.wake(); if (idle && (Date.now() - lastOk > IDLE || Date.now() - came > 8000)) end("quiet");   // звука нет совсем: микрофон забрал звонок
    }, 1000);
    const stop = () => { if (cur && !leaving) { leaving = true; cur.stop(); } else { if (tts) quiet(); end(); } };
    let ac; try { ac = new AudioContext({ sampleRate: 16000 }); } catch (e) { try { ac = new AudioContext(); } catch (x) {} }
    (async () => {
      if (!ac || !ac.audioWorklet || !navigator.mediaDevices) throw fail("nomic");
      const got = await mic(ac, (pcm, loud) => { if (m) frame(pcm, loud); }); if (over) return got.off();
      m = got; came = lastOk = Date.now(); on("state", "hear");
      if (navigator.wakeLock) navigator.wakeLock.request("screen").then(l => over ? l.release() : lock = l).catch(() => {});   // экран не гаснет, пока говорят
    })().catch(e => end(e.kind ? e : fail("nomic")));
    return { stop, cancel: () => { if (tts) quiet(); end(fail("off")); }, done, chat: true };
  }
  return { start, chat, reader, say, mute, quiet, wake, wave };
})();
