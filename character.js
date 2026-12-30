/* Персонажи: медведь (русский) и дракон (вьетнамский). Картинки: assets/characters, делает tools/characters.py.
   AppCharacter({ type: "bear" | "dragon", state: "idle" | "success" | "error" | "listening" | "reward", size }) → html.
   size — рост в пикселях; без него рост задаёт место в style.css (переменная --ac). Движения там же, раздел «персонажи». */
const AppCharacter = (() => {
  const POSE = { idle: "idle", success: "success", error: "error", listening: "listen", reward: "reward" };
  // открытая матрёшка есть только у медведя, дракон на финале радуется
  const file = (type, state) => `assets/characters/${type}_${type === "dragon" && state === "reward" ? "success" : POSE[state]}.webp`;
  const make = ({ type, state = "idle", size }) => `<span class="ac ac-${type} is-${state}"${size ? ` style="--ac:${size}px"` : ""} aria-hidden="true"><i class="ac-glow"></i><i class="ac-shadow"></i><img src="${file(type, state)}" alt="" draggable="false" decoding="sync"></span>`;
  // вдвоём: дракон слева, медведь справа
  make.pair = (dragon = "idle", bear = "idle") => `<div class="ac-pair">${make({ type: "dragon", state: dragon })}${make({ type: "bear", state: bear })}</div>`;
  // раскодировать заранее, чтобы поза сменилась без мигания
  make.warm = type => Promise.all(Object.keys(POSE).map(s => { const i = new Image(); i.src = file(type, s); return i.decode().catch(() => {}); }));
  return make;
})();
