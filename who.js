/* К кому обращаемся. Во вьетнамском «я» и «ты» зависят от возраста и пола: старшему anh или chị, младшему em.
   Выбор хозяина телефона: ключ из возраста и пола собеседника, например "om" (старше, мужчина), "x" — не знаю, "" — ещё не спрашивали.
   Общий файл приложения (talk.js) и страницы гостя (guest.js), слова берут live.js и server/worker.js. */
const WHO = (() => {
  const TEXT = {
    ru: { h: "К кому обращаетесь?", why: "Во вьетнамском «я» и «ты» зависят от возраста.", m: "Мужчина", f: "Женщина", e: "Намного старше", o: "Старше", p: "Ровесник", y: "Младше", k: "Ребёнок", x: "Не знаю, говорить нейтрально", to: "Кому?", pick: "выберите", no: "нейтрально", i: "Вы:", im: "мужчина", if: "женщина" },
    vi: { h: "Bạn đang nói với ai?", why: "Để bản dịch xưng hô cho đúng.", m: "Nam", f: "Nữ", e: "Lớn hơn nhiều", o: "Lớn hơn", p: "Bằng tuổi", y: "Nhỏ hơn", k: "Trẻ em", x: "Không rõ, cứ nói trung tính", to: "Với ai?", pick: "chọn", no: "trung tính", i: "Bạn là:", im: "nam", if: "nữ" },
    en: { h: "Who are you talking to?", why: "In Vietnamese, “I” and “you” depend on age.", m: "Man", f: "Woman", e: "Much older", o: "Older", p: "Same age", y: "Younger", k: "Child", x: "Not sure, keep it neutral", to: "To whom?", pick: "choose", no: "neutral", i: "You are:", im: "a man", if: "a woman" },
  };
  const AGES = ["e", "o", "p", "y", "k"], good = k => /^[eopyk][mf]$/.test(k || "");
  // слова хозяина: [как он называет себя, как собеседника]. f — хозяин женщина, north — северный говор
  const words = (k, f, north) => good(k) ? { e: [north ? "cháu" : "con", k[1] === "f" ? "cô" : "chú"], o: ["em", k[1] === "f" ? "chị" : "anh"], p: ["mình", "bạn"], y: [f ? "chị" : "anh", "em"], k: [f ? "cô" : "chú", north ? "cháu" : "con"] }[k[0]] : null;
  // кто говорит сейчас: слова и пол говорящего и слушающего, на «вы» или на «ты». mine — говорит хозяин телефона
  function side(k, f, north, mine) {
    const w = words(k, f, north); if (!w) return null; const his = k[1] === "f", up = k[0] === "e" || k[0] === "o", low = k[0] === "y" || k[0] === "k";
    return mine ? { i: w[0], u: w[1], f: f ? 1 : 0, uf: his ? 1 : 0, v: up ? 1 : 0 } : { i: w[1], u: w[0], f: his ? 1 : 0, uf: f ? 1 : 0, v: low ? 1 : 0 };
  }

  /* Подстраховка: в готовом вьетнамском переводе нейтральные tôi, mình, bạn меняем на выбранные слова. «Друг» (bạn bè, người bạn, bạn của tôi) и «мы» (chúng tôi) не трогаем */
  const AFTER = new Set("bè gái trai thân học đời của cùng cũ mới đồng tôi mình ấy hữu".split(" ")), BEFORE = new Set("người các những nhiều mấy một hai ba vài làm kết thành tình có đôi nhóm là".split(" ")), SELF = new Set("một tự chính của chúng nhà người bọn tụi".split(" "));
  const like = (was, w) => was[0] !== was[0].toLowerCase() ? w[0].toUpperCase() + w.slice(1) : w;
  function fix(text, s) {
    if (!s || !text || s.u === "bạn") return text;
    const p = text.split(/([\p{L}\p{M}]+)/u), low = i => (p[i] || "").toLowerCase(), near = (i, d) => /^\s+$/.test(p[i + d] || "") ? low(i + 2 * d) : "";   // слова стоят на нечётных местах; через запятую уже не соседи
    const us = /(?<!\p{L})mình(?!\p{L}).*(?<!\p{L})(nhé|nha|thôi|đi)[\s.!?]*$/iu.test(text) && !/(?<!\p{L})bạn(?!\p{L})/iu.test(text);   // «Mình đi nhé»: это «пойдём», а не «я»
    const out = p.slice();
    for (let i = 1; i < p.length; i += 2) {
      const x = low(i);
      if (x === "tôi" && !["chúng", "bọn", "tụi"].includes(near(i, -1))) out[i] = like(p[i], s.i);
      else if (x === "mình" && !us && !SELF.has(near(i, -1))) out[i] = like(p[i], s.i);
      else if (x === "bạn" && !AFTER.has(near(i, 1)) && !BEFORE.has(near(i, -1))) out[i] = like(p[i], s.u);
    }
    return out.join("");
  }
  // подсказка Soniox: слова «я» и «ты» и кто с кем говорит
  function hint(s) {
    if (!s) return null; const pair = (list, w) => list.map(x => ({ source: x, target: w }));
    return { general: [{ key: "Vietnamese forms of address", value: `the speaker of the other language calls themself "${s.i}" and calls the Vietnamese listener "${s.u}"; the Vietnamese speaker calls themself "${s.u}" and the listener "${s.i}"` },
      { key: "People", value: `the Vietnamese speaker is a ${s.uf ? "woman" : "man"}, the other speaker is a ${s.f ? "woman" : "man"}` }],
      translation_terms: [...pair(["я", "мне", "меня", "I", "me"], s.i), ...pair(["ты", "вы", "вас", "вам", "тебя", "тебе", "you"], s.u), ...pair(["здравствуйте", "привет", "hello"], "chào " + s.u), ...pair(["спасибо", "thank you"], "cảm ơn " + s.u)] };
  }

  const gap = l => TEXT[l] || TEXT.en;
  /* окно выбора. o: { l — язык надписей, k — что выбрано, f — хозяин женщина, north, ask — спросить и пол хозяина (у гостя его не знаем) } */
  function html(o) {
    const t = gap(o.l), tile = (a, g) => { const k = a + g, w = words(k, o.f, o.north); return `<button data-ad="${k}" class="${o.k === k ? "on" : ""}" aria-pressed="${o.k === k}" aria-label="${t[a]}, ${t[g]}: ${w[1]}" lang="vi">${w[1]}</button>`; };
    return `<h2>${t.h}</h2><p class="muted ad-why">${t.why}</p>
      ${o.ask ? `<div class="ad-me"><span>${t.i}</span><div class="seg">${["m", "f"].map(g => `<button data-adme="${g}" class="${o.f === (g === "f") ? "on" : ""}" aria-pressed="${o.f === (g === "f")}">${t["i" + g]}</button>`).join("")}</div></div>` : ""}
      <div class="ad-g"><i></i><b>${t.m}</b><b>${t.f}</b>${AGES.map(a => `<span>${t[a]}</span>${tile(a, "m")}${tile(a, "f")}`).join("")}</div>
      <button class="btn ad-x" data-ad="x">${t.x}</button>`;
  }
  // плашка рядом с микрофоном: всегда видно, к кому обращаемся, нажал — поменял
  function chip(o) {
    const t = gap(o.l), w = words(o.k, o.f, o.north);
    return `<button class="tk-ad ${w || o.k === "x" ? "" : "ask"}" id="adOpen" aria-label="${t.h} ${w ? `${t[o.k[0]]}, ${t[o.k[1]]}: ${w[1]}` : ""}"><span>${w ? t[o.k[0]] : t.to}</span><b lang="${w ? "vi" : o.l}">${w ? w[1] : o.k === "x" ? t.no : t.pick}</b></button>`;
  }
  return { html, chip, side, fix, hint, words, good, known: k => k === "x" || good(k) };
})();
if (typeof module !== "undefined") module.exports = WHO;
