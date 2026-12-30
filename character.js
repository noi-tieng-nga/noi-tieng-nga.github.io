/* Персонажи: медведь (русский) и дракон (вьетнамский). Картинки: assets/characters, делает tools/characters.py.
   AppCharacter({ type: "bear" | "dragon", state: "idle" | "success" | "error" | "listening" | "reward", size, small }) → html.
   size — рост в пикселях; без него рост задаёт место в style.css (переменная --ac). small — картинка для роста до 140 px.
   AppCharacter.to(элемент, state) — мягко сменить позу. Движения в style.css, раздел «персонажи». */
const AppCharacter = (() => {
  const POSE = { idle: "idle", success: "success", error: "error", listening: "listen", reward: "reward" };
  // открытая матрёшка есть только у медведя, дракон на финале радуется
  const file = (type, state, small) => `assets/characters/${type}_${type === "dragon" && state === "reward" ? "success" : POSE[state]}${small ? "-s" : ""}.webp`;
  const make = ({ type, state = "idle", size, small }) => `<span class="ac ac-${type} is-${state}" data-ac="${type}"${small ? " data-small" : ""}${size ? ` style="--ac:${size}px"` : ""} aria-hidden="true"><i class="ac-glow"></i><i class="ac-shadow"></i><span class="ac-b"><img src="${file(type, state, small)}" alt="" draggable="false" decoding="sync"></span></span>`;
  // вдвоём: дракон слева, медведь справа
  make.pair = (dragon = "idle", bear = "idle") => `<div class="ac-pair">${make({ type: "dragon", state: dragon })}${make({ type: "bear", state: bear })}</div>`;
  // заранее раскодировать, чтобы поза сменилась без мигания
  const ready = src => { const i = new Image(); i.src = src; return i.decode().then(() => i, () => i); };
  make.warm = (type, small) => Promise.all(Object.keys(POSE).map(s => ready(file(type, s, small))));
  make.to = async (el, state) => {
    if (!el) return;
    const run = el.acRun = (el.acRun || 0) + 1, box = el.querySelector(".ac-b"), src = file(el.dataset.ac, state, "small" in el.dataset);
    const img = await ready(src); if (run !== el.acRun || !el.isConnected) return;
    const old = [...box.children], same = old.length === 1 && old[0].getAttribute("src") === src;
    el.className = `ac ac-${el.dataset.ac}`; void box.offsetWidth; el.classList.add("is-" + state);   // то же движение можно повторить
    if (same) return;
    // новая поза проявляется поверх старой, старая уходит вслед: силуэт ни на миг не просвечивает
    img.alt = ""; img.draggable = false; img.className = "ac-in"; box.append(img); old.forEach(x => x.className = "ac-out");
    setTimeout(() => { old.forEach(x => x.remove()); img.className = ""; }, 340);
  };
  return make;
})();
