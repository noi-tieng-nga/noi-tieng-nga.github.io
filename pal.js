/* Второй персонаж. Ведёт урок хозяин (HERO), а друг — такой же ученик: кто учит вьетнамский, встречает Медведя, кто русский — Дракона.
   Он ошибается чаще человека и смеётся над собой, а не над ним: чужая ошибка снимает неловкость со своей.
   Заглядывает редко, поэтому не надоедает: в уроке не больше трёх раз и не чаще чем через четыре задания, на главном раз за открытие.
   PAL.miss(задание, ответ), PAL.combo(), PAL.hide() — шторка урока; PAL.step(список) — «проверьте друга»; PAL.scene(блок) — вдвоём на главном. */
const PAL = (() => {
  const TYPE = VIET ? "bear" : "dragon", MAX = 3, GAP = 4;
  const L = PAL_SAYS[MY];   // реплики в facts.js
  // по кругу в случайном порядке: пока не прозвучали все, ничего не повторяется
  const bag = {}, next = k => { if (!bag[k] || !bag[k].length) bag[k] = shuffle(L[k]); return bag[k].pop(); };
  const put = (t, a, b) => t.replace("{0}", a).replace("{1}", b);
  let el = null, timers = [];
  const later = (f, ms) => timers.push(setTimeout(f, ms));
  function hide() { timers.forEach(clearTimeout); timers = []; if (el) { el.remove(); el = null; } }

  /* Выглядывает из-за шторки с разбором: шторка непрозрачная и лежит выше, поэтому видны только голова и лапа. */
  function peek(state, text) {
    const at = P, i = P.i, sh = $("#sheet"); P.palN = (P.palN || 0) + 1; P.palAt = i;
    later(() => {
      if (P !== at || P.i !== i || !sh.classList.contains("show")) return;
      el = document.createElement("div"); el.className = "pal"; el.style.bottom = sh.offsetHeight + "px";
      el.innerHTML = `<p class="say" role="status">${esc(text)}</p><div class="pal-c">${AppCharacter({ type: TYPE, state })}</div>`;
      sh.before(el); const me = el, ac = $(".ac", el);
      later(() => { SOFT.poke(ac, .2, .35, .5); }, CALM.matches ? 1e6 : 430);
      later(() => { const host = $("#sheet .ac"); if (host && !CALM.matches) SOFT.poke(host, .8, .4, .5); }, 1150);   // хозяин оборачивается на друга
      later(() => { me.classList.add("bye"); later(() => { if (el === me) hide(); }, 340); }, 5200);
    }, 620);
  }
  // на совсем низком экране он закрыл бы саму фразу
  const free = gap => innerHeight >= 600 && (P.palN || 0) < MAX && (P.palAt === undefined || P.i - P.palAt >= gap) && !document.body.classList.contains("kb-on");
  function miss(st, sel) {
    if (!free(GAP) || st.mode === "pal") return;
    const it = st.item || {}, short = s => s && s.length < 34, r = Math.random();
    const k = st.mode === "vi2ru" && short(sel) && r < .5 ? "said" : it.t && short(it.ru) && r > .8 ? "note" : "miss";
    peek("error", put(next(k), sel, it.ru));
  }
  function combo() { if (P.combo === 5 && free(2)) peek("success", next("combo")); }

  /* «Проверьте друга»: он уверенно говорит, что значит фраза, а человек решает, прав ли он. Объяснять другому — лучший способ запомнить. */
  function step(list) {
    if (list.length < 3) return [];
    const it = pick(list, 1)[0], lie = Math.random() < .65, said = lie ? pick(list.filter(x => x.vi !== it.vi), 1)[0].vi : it.vi, O = [T("Да, верно"), T("Нет, ошибка")];
    return [{ type: "choice", mode: "pal", item: it, said, options: O, answer: O[+(said !== it.vi)] }];
  }
  const ask = st => `<div class="kicker">${VIET ? T("Медведь проверяет себя. Он прав?") : T("Дракон проверяет себя. Он прав?")}</div>
    <div class="palq">${AppCharacter({ type: TYPE })}<p class="say">${T("«{0}» значит «{1}», да?", `<b>${esc(st.item.ru)}</b>`, `<b>${esc(st.said)}</b>`)}</p></div>${audioBtns(st.item.ru)}`;
  function told(st, ok) {
    const lied = st.said !== st.item.vi, ac = $(".palq .ac"), say = $(".palq .say"); if (!ac) return;
    say.textContent = next(ok ? (lied ? "caught" : "proud") : lied ? "both" : "doubt"); say.classList.add("new");
    if (!CALM.matches) SOFT.poke(ac, .5, .55, lied ? 1.2 : .9);
  }

  /* Вдвоём на главном: друг выглядывает из-за края экрана, они обмениваются парой слов, и он уходит. */
  let scenes = 0;
  function scene(meet) {
    const done = Object.keys(S.done).length; if (!meet || !done || S.tab !== "home" || (scenes && done < scenes + 3)) return;
    scenes = done; const say = $(".say", meet), was = say.textContent, on = () => meet.isConnected && !document.body.classList.contains("in-player");
    const talk = (t, pal) => { if (!on() || say.dataset.was !== undefined) return; say.textContent = t; say.classList.toggle("pal-says", pal); say.classList.remove("new"); void say.offsetWidth; say.classList.add("new"); };
    setTimeout(() => {
      if (!on()) return;
      const [a, b] = next("home"), box = document.createElement("div"); box.className = "pal-home"; box.innerHTML = AppCharacter({ type: TYPE }); meet.append(box);
      const steps = [[500, () => { talk(a, true); if (!CALM.matches) SOFT.poke($(".ac", box), .3, .4, .5); }], [4300, () => { talk(b, false); if (!CALM.matches) SOFT.poke($("#pet .ac"), .75, .45, .6); }], [7900, () => { talk(was, false); box.classList.add("bye"); }], [8400, () => box.remove()]];
      steps.forEach(([ms, f]) => setTimeout(() => on() && f(), ms));
    }, 1600);
  }
  return { TYPE, miss, combo, hide, step, ask, told, scene, lines: L };
})();
