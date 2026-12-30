/* Роль в диалоге: приложение говорит за одного героя, человек вслух отвечает за другого. Сначала видит русский текст, потом по памяти.
   ACT.roles(story) — кого можно сыграть; ACT.play(unit) — сыграть отдельно от урока; ACT.pick(темы) — какой диалог предложить на главном.
   Речь слушает распознавание телефона. Где его нет (iPhone со значка, нет интернета), человек записывает себя и сравнивает с образцом.
   Запись остаётся в памяти страницы и пропадает со следующей репликой. */
const ACT = (() => {
  // герои диалогов: CAST в stories.js — портрет, голос и имя по-вьетнамски
  const name = w => RU_VIEW && !VIET ? w : CAST[w].vi, face = w => ART.badge(name(w));
  function roles(s) {
    const n = {}; if (s) s.lines.forEach(l => { if (l.who) n[l.who] = (n[l.who] || 0) + 1; });
    const k = Object.keys(n), he = w => !!CAST[w].man, man = ME && PEOPLE[ME] && !PEOPLE[ME].f;
    // мужчине первой предлагаем мужскую роль
    return k.length > 1 ? k.filter(x => n[x] > 1).sort((a, b) => man ? he(b) - he(a) : 0) : [];
  }

  /* сравнение сказанного с фразой: ударения и ё не важны, имена не считаем — их распознают как попало */
  // телефон пишет услышанные числа цифрами: «100 рублей»
  const ONE = " один два три четыре пять шесть семь восемь девять десять одиннадцать двенадцать тринадцать четырнадцать пятнадцать шестнадцать семнадцать восемнадцать девятнадцать".split(" "), TEN = "  двадцать тридцать сорок пятьдесят шестьдесят семьдесят восемьдесят девяносто".split(" "), HUN = " сто двести триста четыреста пятьсот шестьсот семьсот восемьсот девятьсот".split(" ");
  const digits = n => n > 999 ? big(n) : [HUN[n / 100 | 0], n % 100 < 20 ? ONE[n % 100] : TEN[n % 100 / 10 | 0] + " " + ONE[n % 10]].join(" ").trim();
  const big = n => [[1e6, "миллион", "миллиона", "миллионов"], [1e3, "тысяча", "тысячи", "тысяч"]].reduce((o, [d, a, b, c]) => { const k = n / d | 0; n %= d; const w = k % 100 > 10 && k % 100 < 20 ? c : k % 10 === 1 ? a : k % 10 > 1 && k % 10 < 5 ? b : c; return k ? o.concat(k > 1 ? (d === 1e3 ? digits(k).replace(/два$/, "две").replace(/один$/, "одна") : digits(k)) : [], w) : o; }, []).concat(n ? digits(n) : []).join(" ");
  const plain = t => norm(VIET ? heardVi(t) : heardRu(t)).replace(/(\d) (?=000)/g, "$1").replace(/\d+/g, n => digits(+n)).replace(/[-“”]/g, " ").split(/\s+/).filter(Boolean);
  function match(ru, alts) {
    const toks = ru.split(/\s+/).map(w => ({ p: plain(w), name: !!CAST[w.replace(/[^\p{L}]/gu, "")] }));
    let best = { score: 0, heard: alts[0] || "", hit: toks.map(() => false) };
    alts.forEach(a => {
      const h = new Set(plain(a)), hit = toks.map(t => !t.p.length || t.name || t.p.every(x => h.has(x))), need = toks.filter(t => t.p.length && !t.name);
      const score = need.length ? need.filter(t => hit[toks.indexOf(t)]).length / need.length : 1;
      if (score > best.score) best = { score, heard: a, hit };
    });
    return best;
  }

  let R = null;
  const REC_OK = !!(window.MediaRecorder && navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
  // sr — телефон сам понимает речь; rec — записать себя и сравнить; none — просто вслух
  const howTo = () => !S.speakEx && !S.noSR ? "none" : SR && !S.noSR ? "sr" : REC_OK ? "rec" : "none";
  const HELP = { sr: T("Нажмите на микрофон и скажите"), rec: T("Нажмите, скажите и нажмите ещё раз: послушаете себя и образец"), none: T("Скажите вслух и нажмите «Дальше»") };

  function open(body, st) {
    const u = UNIT[st.uid], was = (S.role || {})[st.uid];
    R = { u, s: st.story, body, how: howTo(), pays: !was || was.day !== today(), phase: "who", run: 0 };
    body.innerHTML = `<div class="kicker">${T("Ваша очередь говорить")}</div><h2 class="p-h">${T("Сыграйте роль")}</h2>
      <p class="act-p">${T("Приложение говорит за одного героя, вы вслух отвечаете за другого. Кем будете?")}</p>
      <div class="act-who">${roles(R.s).map(r => `<button data-r="${esc(r)}">${face(r)}<b>${esc(name(r))}</b></button>`).join("")}</div>`;
    $$(".act-who button", body).forEach(b => b.onclick = () => start(b.dataset.r, false));
    setGo(P.mode === "role" ? T("Закрыть") : T("Пропустить"), true);
  }
  function start(me, mem) {
    Object.assign(R, { me, mem, i: 0, said: 0, phase: "play", total: R.s.lines.filter(l => l.who === me).length });
    R.body.innerHTML = `<div class="kicker">${esc(R.s.title)} · ${mem ? T("по памяти") : T("с текстом")}</div><div class="act-log" id="aLog"></div><div class="act-me" id="aMe"></div>`;
    R.body.scrollTop = 0; step();
  }
  function bubble(l, mine, ok) {
    const b = document.createElement("button");
    b.className = "act-b" + (mine ? " me" : l.who ? "" : " nar");
    b.innerHTML = `${!mine && l.who ? face(l.who) : ""}<span><b>${esc(l.ru)}</b><i>${esc(l.hint)}</i><small>${esc(l.vi)}</small></span>${ok ? ICON("check") : ""}`;
    b.onclick = () => { if (R && R.phase === "play" && !R.skip) say(l.ru, false, null, l.who); };
    $("#aLog").append(b);
    if (!CALM.matches) b.animate([{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }], { duration: 220, easing: "ease-out" });
  }
  const down = () => R.body.scrollTo({ top: R.body.scrollHeight, behavior: CALM.matches ? "auto" : "smooth" });
  function step() {
    const l = R.s.lines[R.i], run = ++R.run; R.skip = null; R.busy = false;
    if (P.mode === "role") $("#pFill").style.transform = `scaleX(${R.i / R.s.lines.length})`;
    if (!l) return end();
    if (l.who === R.me) return myLine(l);
    $("#aMe").innerHTML = ""; bubble(l); down(); setGo(T("Дальше"), true);
    let t; const nx = () => { clearTimeout(t); if (R && R.run === run) { R.i++; step(); } };
    R.skip = nx; t = setTimeout(nx, 2500 + l.ru.length * 170);   // звук мог не открыться: диалог не должен застрять
    say(l.ru, false, i => { if (i === -1) { clearTimeout(t); t = setTimeout(nx, 250); } }, l.who);
  }
  function myLine(l, note) {
    R.tries = 0; R.ok = false; const seen = !R.mem;
    $("#aMe").innerHTML = `<div class="act-vi">${esc(l.vi)}</div><div class="act-ru" id="aRu" ${seen ? "" : "hidden"}>${l.ru.split(/\s+/).map(w => `<span>${esc(w)}</span>`).join(" ")}</div><div class="ipa" id="aSnd" ${seen ? "" : "hidden"}>${reading(l.ru, l.hint)}</div>
      ${seen ? "" : `<button class="link" id="aHint">${T("Подсказка")}</button>`}
      <div class="act-row"><button class="round sm" id="aEar" aria-label="${T("Как это звучит")}" ${seen ? "" : "hidden"}>${ICON("sound")}</button>${R.how === "none" ? "" : `<button class="mic" id="aMic" aria-label="${T("Говорить")}">${ICON("mic")}</button>`}</div>
      <div class="mic-out" id="aOut">${note || HELP[R.how]}</div>`;
    const h = $("#aHint"); if (h) h.onclick = () => show();
    $("#aEar").onclick = () => { if (!R.busy && !TAPE) say(l.ru, false, null, l.who); };
    const m = $("#aMic"); if (m) m.onclick = () => R.how === "sr" ? listen(l) : record(l);
    setGo(T("Дальше"), true); down();
  }
  function show() { $("#aRu").hidden = $("#aSnd").hidden = false; $("#aEar").hidden = false; const h = $("#aHint"); if (h) h.remove(); }
  function good() { if (R.ok) return; R.ok = true; R.said++; if (R.pays && !R.mem) P.spoke = (P.spoke || 0) + 1; }
  function commit() { const l = R.s.lines[R.i]; quiet(); bubble(l, true, R.ok); $("#aMe").innerHTML = ""; R.i++; step(); }

  function change(l, how, note) { if (R.how === how) return; R.how = how; R.busy = false; myLine(l, note); }
  function listen(l) {
    if (R.busy) return; hush();
    const run = R.run, still = () => R && R.run === run && $("#aOut"), out = $("#aOut"), mic = $("#aMic");
    const other = REC_OK ? "rec" : "none", why = REC_OK ? T("Телефон не распознаёт речь. Запишите себя и сравните с образцом") : T("Телефон не распознаёт речь.") + " " + HELP.none;
    try {
      const r = new SR(); R.sr = r; R.busy = true; r.lang = LANG.tag; r.interimResults = false; r.maxAlternatives = 10;
      mic.classList.add("on"); out.textContent = T("Слушаю…"); out.className = "mic-out";
      r.onresult = e => {
        if (!still()) return;
        const m = match(l.ru, [...e.results[0]].map(a => a.transcript));
        if (m.score >= .6) {
          show(); $$("#aRu span").forEach((x, i) => x.className = m.hit[i] ? "ok" : "no");
          good(); beep(true); out.textContent = m.score === 1 ? T("Отлично!") : T("Хорошо! Подчёркнутое слово прозвучало нечётко"); out.className = "mic-out good";
          setTimeout(() => { if (still()) commit(); }, m.score === 1 ? 900 : 1900);
        } else {
          if (++R.tries > 1 || !R.mem) { show(); $$("#aRu span").forEach((x, i) => x.className = m.hit[i] ? "ok" : "no"); }
          out.textContent = `${T("Услышал: «{0}».", m.heard)} ${R.tries > 1 ? T("Можно идти дальше") : T("Попробуйте ещё раз, медленнее")}`;
        }
      };
      r.onerror = e => {
        if (!still()) return; R.busy = false;
        if (e.error === "service-not-allowed") { S.noSR = 1; save(); change(l, other, why); }
        else if (e.error === "network" || e.error === "language-not-supported") change(l, other, why);
        else if (e.error === "not-allowed" || e.error === "audio-capture") change(l, "none", T("Микрофон закрыт.") + " " + HELP.none);
        else out.textContent = T("Ничего не услышал. Нажмите и скажите ещё раз");
      };
      r.onend = () => { if (R && R.sr === r) { R.sr = null; R.busy = false; } mic.classList.remove("on"); if (still() && out.textContent === T("Слушаю…")) out.textContent = T("Ничего не услышал. Нажмите и скажите ещё раз"); };
      r.start();
    } catch (e) { R.busy = false; change(l, other, why); }
  }
  function record(l) {
    const run = R.run;
    tape({ ru: l.ru, who: l.who, out: $("#aOut"), mic: $("#aMic"), still: () => R && R.run === run && $("#aOut"),
      done: () => { good(); show(); }, deny: () => change(l, "none", T("Микрофон закрыт.") + " " + HELP.none) });
  }
  /* записать себя и сравнить с образцом: в роли и в задании «Скажите вслух». Второе нажатие заканчивает запись */
  let TAPE = null, tapeUrl = "";
  async function tape({ ru, who, out, mic, still, done, deny, limit = 9000 }) {
    if (TAPE) return TAPE.rec && TAPE.rec.state === "recording" && TAPE.rec.stop();
    const me = TAPE = {}; hush(); mineOff();
    let ms;
    try { ms = await navigator.mediaDevices.getUserMedia({ audio: true }); }
    catch (e) { if (TAPE === me) { TAPE = null; if (still()) deny(); } return; }
    if (TAPE !== me || !still()) { if (TAPE === me) TAPE = null; return ms.getTracks().forEach(t => t.stop()); }
    const r = me.rec = new MediaRecorder(ms), bits = []; r.ondataavailable = e => bits.push(e.data);
    const stop = setTimeout(() => r.state === "recording" && r.stop(), limit);
    r.onstop = () => {
      clearTimeout(stop); ms.getTracks().forEach(t => t.stop()); mic.classList.remove("on");
      if (TAPE !== me) return; TAPE = null; if (!still()) return;
      if (tapeUrl) URL.revokeObjectURL(tapeUrl); const url = tapeUrl = URL.createObjectURL(new Blob(bits, { type: r.mimeType }));
      done();
      out.innerHTML = `<span class="act-cmp"><button class="btn" id="aYou">${ICON("sound")} ${T("Вы")}</button><button class="btn" id="aIt">${ICON("sound")} ${T("Образец")}</button></span>`;
      const sample = () => say(ru, false, null, who);
      $("#aYou").onclick = () => { hush(); mineAt(url); }; $("#aIt").onclick = () => { mineOff(); sample(); };
      mineAt(url, () => { if (still()) sample(); });
    };
    r.start(); mic.classList.add("on"); out.textContent = T("Говорите. Закончили — нажмите ещё раз"); out.className = "mic-out";
  }
  function tapeOff() {
    mineOff(); const t = TAPE; TAPE = null; if (t && t.rec && t.rec.state === "recording") try { t.rec.stop(); } catch (e) {}
    if (tapeUrl) { URL.revokeObjectURL(tapeUrl); tapeUrl = ""; }
  }
  let own = null;
  const mineOff = () => { if (own) { own.onended = null; own.pause(); own = null; } };
  function mineAt(url, then) { mineOff(); own = new Audio(url); own.onended = then || null; own.play().catch(() => then && then()); }

  function end() {
    R.phase = "end"; R.skip = null;
    const all = S.role || (S.role = {}), prev = all[R.u.id] || {}; all[R.u.id] = { day: today(), at: Date.now(), n: (prev.n || 0) + 1 }; save();
    const heard = R.how !== "none", rs = roles(R.s), other = rs.find(r => r !== R.me);
    R.body.innerHTML = `<div class="result act-end">${AppCharacter.pair("success", "reward")}<h2>${R.mem ? T("Сыграно по памяти") : T("Роль сыграна")}</h2>
      <p>${!heard ? T("Весь диалог пройден.") : R.said ? T("Вслух сказано реплик: {0} из {1}.", R.said, R.total) : T("Свои реплики вы пока прочитали.")} ${R.mem ? "" : R.said || !heard ? T("Попробуйте то же самое, не глядя в русский текст.") : T("Теперь скажите их вслух: так запоминается лучше.")}</p>
      ${R.mem ? "" : R.said || !heard ? `<button class="btn primary big" id="aMem">${T("Теперь по памяти")}</button>` : `<button class="btn primary big" id="aRe">${T("Сыграть вслух")}</button>`}
      ${other ? `<button class="btn" id="aSwap">${T("Сыграть за героя «{0}»", esc(name(other)))}</button>` : ""}</div>`;
    const m = $("#aMem"), w = $("#aSwap"); if (m) m.onclick = () => start(R.me, true); const re = $("#aRe"); if (re) re.onclick = () => start(R.me, false); if (w) w.onclick = () => start(other, false);
    if (P.mode === "role") $("#pFill").style.transform = "scaleX(1)";
    R.body.scrollTop = 0; setGo(T("Готово"), true);
  }
  function quiet() {
    hush(); tapeOff(); if (!R) return;
    if (R.sr) { const r = R.sr; R.sr = null; try { r.abort(); } catch (e) {} }
    R.busy = false;
  }
  return {
    roles, name, match, open, tape, REC_OK, HELP,
    // нажали нижнюю кнопку: true — ведём диалог дальше, false — роль закончена или пропущена
    next() { if (!R || R.phase !== "play") return false; if (R.skip) { const f = R.skip; hush(); f(); } else commit(); return true; },
    stop() { tapeOff(); if (!R) return; R.run++; quiet(); R = null; },
    step: u => ({ type: "role", uid: u.id, story: u.story }),
    play(u) { P = { mode: "role", lesson: u.lessons.find(l => l.kind === "story"), steps: [ACT.step(u)], i: 0, correct: 0, total: 0 }; openPlayer(); },
    can: u => !!u.story && isDone(u.id + "-d") && roles(u.story).length > 0,
    // сначала то, что ещё не играли (самое свежее), потом то, что играли давно
    pick(list) { const at = u => ((S.role || {})[u.id] || {}).at || 0; return list.filter(u => ACT.can(u)).reverse().sort((a, b) => at(a) - at(b))[0]; }
  };
})();
