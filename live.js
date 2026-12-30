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
  function say(text, l, name) {
    if (mute(l)) return false;
    const u = held = new SpeechSynthesisUtterance(text), list = voices(l), v = list.find(x => x.name === name) || list.find(x => /natural|online|google|premium|enhanced/i.test(x.name)) || list[0];
    u.lang = v ? v.lang : TAG[l]; if (v) u.voice = v; speechSynthesis.speak(u); return true;
  }
  const quiet = () => { if (TTS) speechSynthesis.cancel(); };
  const wake = () => { if (TTS) speechSynthesis.speak(new SpeechSynthesisUtterance("")); };   // iPhone разрешает голос только после нажатия: разрешаем заранее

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
    return { rate: ac.sampleRate, off, stop: async () => { node.port.postMessage("end"); await Promise.race([end, new Promise(r => setTimeout(r, 400))]); off(); } };
  }

  // Готовые слова копятся, неготовые каждый раз приходят заново
  function reader(a, b, force) {
    let fin = [], now = [];
    return {
      add(tokens) { now = []; (tokens || []).forEach(t => { if (!/^<\w+>$/.test(t.text)) (t.is_final ? fin : now).push(t); }); },
      get() {
        const all = fin.concat(now), said = all.filter(t => t.translation_status !== "translation"), sum = {};
        said.forEach(t => { if (t.language === a || t.language === b) sum[t.language] = (sum[t.language] || 0) + t.text.length; });
        const from = force || ((sum[b] || 0) > (sum[a] || 0) ? b : a);
        return { from, tl: from === a ? b : a, text: said.map(t => t.text).join("").trim(), to: all.filter(t => t.translation_status === "translation").map(t => t.text).join("").trim() };
      },
    };
  }

  /* o: a и b — пара языков; force — язык известен (человек поправил); sound — { frames, rate }: перевести уже записанное, без микрофона;
     pass — кто выдаёт пропуск: { get, done }, без него посредник; в комнате гость берёт пропуск у хозяина;
     on(что, данные): text, loud, sec (осталось секунд), wait (микрофон закрыт), left (остаток у посредника).
     Возвращает { stop, cancel, done }. done: { from, tl, text, to, sound } или ошибка с kind, а если звук есть, то и с sound. */
  function start(o) {
    const R = reader(o.a, o.b, o.force), frames = o.sound ? o.sound.frames : [], on = o.on || (() => {});
    const give = o.pass || { get: () => NET.call("POST", "/api/pass"), done: id => NET.call("POST", "/api/pass/done", { id }) };
    let rate = o.sound ? o.sound.rate : 16000, m, ws, pass, ready = false, sent = 0, closed = !!o.sound, eos = false, over = false, stopping = false, heard = Date.now(), last = "", settle;
    const timers = [], later = (f, ms) => timers.push(setTimeout(f, ms));
    const result = new Promise((ok, no) => settle = { ok, no });
    const end = kind => {
      if (over) return; over = true;
      timers.forEach(clearTimeout); clearInterval(tick); if (m) m.off();
      if (ws) { ws.onmessage = ws.onclose = ws.onerror = null; try { ws.close(); } catch (e) {} }
      if (pass) give.done(pass.id).then(x => x && on("left", x), () => {});   // не сообщили: посредник спишет весь пропуск
      const r = R.get(), sound = frames.length ? { frames, rate } : null;
      // связь пропала в самом конце, а перевод уже пришёл: отдаём его
      if (r.text && r.to && (!kind || (eos && kind === "net"))) return settle.ok({ ...r, sound });
      settle.no(Object.assign(fail(kind || "empty"), { sound }));
    };
    const pump = () => {
      if (!ready || over) return;
      while (sent < frames.length) ws.send(frames[sent++]);
      if (closed && !eos) { eos = true; ws.send(""); later(() => end("net"), TAIL); }   // пустая строка: конец речи
    };
    const stop = async () => { if (stopping || over || o.sound) return; stopping = true; on("wait"); if (m) await m.stop(); closed = true; pump(); };
    const tick = setInterval(() => {
      if (!stopping && !o.sound && m && Date.now() - heard > QUIET) stop();
      if (ready && !stopping) on("sec", Math.max(0, Math.round(pass.sec - 2 - (Date.now() - pass.at) / 1000)));
    }, 500);
    const connect = () => {
      ws = new WebSocket(pass.url, ["soniox-api-key", pass.key]); ws.binaryType = "arraybuffer";
      later(() => { if (!ready) end("net"); }, 10000);
      ws.onopen = () => {
        if (over) return;
        const hints = o.force ? [o.force] : [o.a, o.b];
        ws.send(JSON.stringify({
          model: pass.model, audio_format: "pcm_s16le", sample_rate: rate, num_channels: 1, language_hints: hints, language_hints_strict: true, enable_language_identification: true,
          translation: o.force ? { type: "one_way", target_language: o.force === o.a ? o.b : o.a } : { type: "two_way", language_a: o.a, language_b: o.b },
        }));
        ready = true; pass.at = Date.now(); later(stop, (pass.sec - 2) * 1000); pump();
      };
      ws.onmessage = e => {
        let j; try { j = JSON.parse(e.data); } catch (x) { return; }
        if (j.error_code || j.error_type) return end("busy");
        if (j.tokens) { R.add(j.tokens); const r = R.get(); if (r.text !== last) { last = r.text; heard = Date.now(); } on("text", r); }
        if (j.finished) end();
      };
      ws.onerror = ws.onclose = () => end("net");
    };
    // звук создаётся прямо в нажатии, иначе iPhone его не включит
    let ac; if (!o.sound) try { ac = new AudioContext({ sampleRate: 16000 }); } catch (e) { try { ac = new AudioContext(); } catch (x) {} }
    (async () => {
      if (!o.sound) {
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
    return { stop, cancel: () => end("off"), done: result };
  }
  return { start, reader, say, mute, quiet, wake };
})();
