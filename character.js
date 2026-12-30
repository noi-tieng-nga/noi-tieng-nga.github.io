/* Персонажи: медведь (русский) и дракон (вьетнамский). Картинки: assets/characters, делает tools/characters.py.
   AppCharacter({ type: "bear" | "dragon", state: "idle" | "success" | "error" | "listening" | "reward", size, small }) → html.
   size — рост в пикселях; без него рост задаёт место в style.css (переменная --ac). small — картинка для роста до 140 px.
   Позы друг в друга не растворяются: рисунки разные, и персонаж двоился бы. Живёт одна картинка, движется она сама.
   AppCharacter.poke(элемент) — нажали: пружинит и ойкает. AppCharacter.to(элемент, state) — сменить позу под вспышкой (финал).
   Движения в style.css, раздел «персонажи». */
// что говорят, когда их трогают; записи делает tools/voice_gen.py. Последнее — если не отстают
const CRY = { bear: ["Ой!", "Ух!", "Ого!", "Щекотно!"], dragon: ["Ối!", "Á!", "Ủa?", "Nhột quá!"] };
const AppCharacter = (() => {
  const POSE = { idle: "idle", success: "success", error: "error", listening: "listen", reward: "reward" };
  // открытая матрёшка есть только у медведя, дракон на финале радуется
  const file = (type, state, small) => `assets/characters/${type}_${type === "dragon" && state === "reward" ? "success" : POSE[state]}${small ? "-s" : ""}.webp`;
  const make = ({ type, state = "idle", size, small }) => `<span class="ac ac-${type} is-${state}" data-ac="${type}"${small ? " data-small" : ""}${size ? ` style="--ac:${size}px"` : ""} aria-hidden="true"><i class="ac-glow"></i><i class="ac-shadow"></i><span class="ac-b"><span class="ac-w"><img src="${file(type, state, small)}" alt="" draggable="false" decoding="sync"></span></span></span>`;
  // вдвоём: дракон слева, медведь справа
  make.pair = (dragon = "idle", bear = "idle") => `<div class="ac-pair">${make({ type: "dragon", state: dragon })}${make({ type: "bear", state: bear })}</div>`;
  const ready = src => { const i = new Image(); i.src = src; return i.decode().then(() => i, () => i); };
  make.warm = (type, small) => Promise.all(Object.keys(POSE).map(s => ready(file(type, s, small))));

  /* Движения одной картинкой, от лап. Кадр: [доля времени, сжатие по ширине, по высоте, наклон, поворот, подъём].
     Первого и последнего кадра нет: движение само начинается с того положения, где персонаж сейчас, и в дыхание возвращается без скачка. */
  const MOVES = {
    wobble: [760, [.14, 1.09, .89, 0, 0, 0], [.32, .94, 1.075, 0, 0, 0], [.5, 1.045, .955, 0, 0, 0], [.68, .98, 1.022, 0, 0, 0], [.84, 1.008, .992, 0, 0, 0]],
    jelly: [820, [.12, 1.05, .93, 5, 0, 0], [.28, .98, 1.03, -7, 0, 0], [.45, 1.02, .98, 4.5, 0, 0], [.62, .995, 1.01, -2.5, 0, 0], [.8, 1, 1, 1, 0, 0]],
    shiver: [700, [.1, 1.04, .95, 0, -3.5, 0], [.24, .99, 1.02, 0, 3.5, 0], [.38, 1.01, .99, 0, -2.6, 0], [.53, 1, 1.01, 0, 2, 0], [.7, 1, 1, 0, -1.1, 0], [.86, 1, 1, 0, .4, 0]],
    hop: [860, [.16, 1.08, .88, 0, 0, 0], [.4, .95, 1.07, 0, 0, -9], [.5, .97, 1.045, 0, 0, -10], [.66, 1.07, .92, 0, 0, 0], [.81, .985, 1.02, 0, 0, 0], [.92, 1.004, .996, 0, 0, 0]]
  };
  make.move = (el, name) => {
    const box = el.querySelector(".ac-b"), sh = el.querySelector(".ac-shadow"), [ms, ...K] = MOVES[name], ease = "cubic-bezier(.4, 0, .4, 1)";
    const now = getComputedStyle(box).transform, busy = el.acMove && el.acMove.some(a => a.playState === "running"), from = busy ? [{ offset: 0, transform: now, easing: ease }] : [{ offset: 0, easing: ease }];
    if (busy) el.acMove.forEach(a => a.cancel());
    el.acMove = [
      box.animate([...from, ...K.map(([o, x, y, k, r, up]) => ({ offset: o, transform: `translateY(${up}%) rotate(${r}deg) skewX(${k}deg) scale(${x}, ${y})`, easing: ease })), { offset: 1 }], ms),
      sh.animate([{ offset: 0 }, ...K.map(([o, x, , , , up]) => ({ offset: o, transform: `translateX(-50%) scale(${up ? 1 + up / 34 : 1 + (x - 1) * 1.3})`, opacity: up ? 1 + up / 22 : 1 })), { offset: 1 }], ms)
    ];
  };
  // нажали в точку x, y (доли картинки): мягкое тело (soft.js), а где его нет — одно из движений выше; каждый раз другой возглас; после трёх подряд — «Щекотно!»
  let last = "", voice;
  make.poke = (el, x = .5, y = .6) => {
    const t = Date.now(), type = el.dataset.ac, C = CRY[type]; el.acN = t - (el.acT || 0) < 2500 ? (el.acN || 0) + 1 : 0; el.acT = t;
    const many = el.acN > 2, names = Object.keys(MOVES).filter(k => k !== last), text = many ? C[3] : C[el.acN]; last = many ? "jelly" : names[Math.random() * names.length | 0]; if (many) el.acN = -1;
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches && !SOFT.poke(el, x, y, many ? 1.35 : 1)) make.move(el, last);
    if (S.sound) {   // записанный голос чуть выше и быстрее: выходит мультяшно
      const url = VOX.file(type === "bear" ? "b" : "d", text); voice = voice || new Audio();
      if (url) { voice.pause(); voice.src = url; voice.preservesPitch = voice.webkitPreservesPitch = voice.mozPreservesPitch = false; voice.playbackRate = type === "bear" ? 1.22 : 1.38; voice.play().catch(() => {}); }
    }
    return text;
  };
  // сменить позу: присел, под вспышкой сменилась картинка, выпрямился. Полупрозрачных двойников нет
  make.to = async (el, state) => {
    if (!el) return;
    if (el.acSoft) el.acSoft.end();
    const run = el.acRun = (el.acRun || 0) + 1, box = el.querySelector(".ac-b"), src = file(el.dataset.ac, state, "small" in el.dataset), img = await ready(src), live = () => run === el.acRun && el.isConnected;
    if (!live()) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, put = () => { img.alt = ""; img.draggable = false; box.firstChild.replaceChildren(img); el.className = `ac ac-${el.dataset.ac} is-${state}`; };
    if (calm) return put();
    await box.animate([{}, { transform: "scale(1.08, .88)" }], { duration: 190, easing: "cubic-bezier(.3, 0, .6, 1)", fill: "forwards" }).finished.catch(() => {}); if (!live()) return;
    const fl = document.createElement("i"); fl.className = "ac-flash"; el.append(fl); setTimeout(() => fl.remove(), 700);
    put(); box.getAnimations().forEach(a => { if (!(a instanceof CSSAnimation)) a.cancel(); });
    box.animate([{ transform: "scale(1.08, .88)" }, { offset: .3, transform: "scale(.95, 1.07)" }, { offset: .56, transform: "scale(1.03, .97)" }, { offset: .8, transform: "scale(.992, 1.01)" }, {}], { duration: 780, easing: "ease-in-out" });
  };
  return make;
})();
