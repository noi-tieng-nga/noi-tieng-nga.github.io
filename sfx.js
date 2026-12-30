/* Звуки интерфейса: считаются на лету (Web Audio), файлов нет. SFX.play("tap" | "ok" | "bad" | "gift" | "star", n).
   n — сколько верных подряд: звон поднимается по ступеням. Выключаются в профиле (S.sound). Поверх голоса и микрофона не звучат. */
const SFX = (() => {
  let ac;
  const wake = () => { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume().catch(() => {}); return ac; };
  // один тон: мягкое начало, затухание; to — куда съезжает высота
  function tone(f, at, len, vol, { type = "sine", to } = {}) {
    const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + at;
    o.type = type; o.frequency.setValueAtTime(f, s); if (to) o.frequency.exponentialRampToValueAtTime(to, s + len);
    g.gain.setValueAtTime(.0001, s); g.gain.exponentialRampToValueAtTime(vol, s + .006); g.gain.exponentialRampToValueAtTime(.0001, s + len);
    o.connect(g).connect(ac.destination); o.start(s); o.stop(s + len + .02);
  }
  // стеклянный звон: к тону добавлены два тихих обертона, как у колокольчика
  const bell = (f, at, vol = .09, len = .7) => { tone(f, at, len, vol); tone(f * 2.76, at, len * .45, vol * .22); tone(f * 5.4, at, len * .2, vol * .08); };
  // стук дерева: короткий шум через узкий фильтр
  function wood(at) {
    const n = ac.sampleRate * .06 | 0, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3;
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; f.type = "bandpass"; f.frequency.value = 900; f.Q.value = 3; g.gain.value = .5;
    s.connect(f).connect(g).connect(ac.destination); s.start(ac.currentTime + at);
  }
  const UP = [0, 0, 2, 4, 5, 7, 9, 11, 12], step = n => 2 ** (UP[Math.min(n, 8)] / 12);   // до-мажор: каждая верная подряд на ступень выше
  const S_ = {
    tap: () => tone(520, 0, .05, .035, { to: 340 }),
    ok: n => { const k = step(n || 1); bell(1046.5 * k, 0); bell(1318.5 * k, .08, .08); if (n > 2) bell(1568 * k, .16, .07); },
    bad: () => { tone(220, 0, .22, .11, { to: 196 }); tone(174.6, .12, .34, .1, { to: 164.8 }); },
    star: () => { bell(1568, 0, .07); bell(2093, .09, .06); },
    gift: () => { wood(0); wood(.13); [784, 988, 1175, 1568, 1976].forEach((f, i) => bell(f, .3 + i * .075, .065, .9)); }
  };
  const BUZZ = { tap: 0, ok: 12, bad: 40, star: 12, gift: [14, 60, 22] };
  function play(name, n) {
    if (!S.sound) return;
    try { wake(); S_[name](n); } catch (e) {}
    const touched = !navigator.userActivation || navigator.userActivation.hasBeenActive;
    if (BUZZ[name] && navigator.vibrate && touched) try { navigator.vibrate(BUZZ[name]); } catch (e) {}
  }
  // тихий щелчок на любую кнопку, кроме тех, что сами звучат или слушают
  addEventListener("click", e => {
    const b = e.target.closest && e.target.closest("button, a.btn, label.btn, .tg, .unit-h, .rev-mini");
    if (b && !b.closest("#pet, .st-line, .aud, .exs, .abc, .pair, .wlist, #tkMic, .mic, [data-say], [data-slow], [data-all], [data-side], [data-bi]") && !VOX.on() && !(typeof ACT !== "undefined" && ACT.busy && ACT.busy())) play("tap");
  }, true);
  return { play };
})();
