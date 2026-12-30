/* Мотивация без давления: серия дней с заморозкой, звёзды темы, серия верных ответов, сюрприз на финале, приветствия.
   Всё хранится в прогрессе (S) на телефоне и уходит в аккаунт вместе с ним (account.js, merge). */
const JOY = (() => {
  const FREEZE_MAX = 2, FREEZE_DAYS = 5;   // новая заморозка за каждые пять дней серии, в запасе не больше двух
  const day = s => { const [y, m, d] = String(s).split("-").map(Number); return Math.round(Date.UTC(y, m - 1, d) / DAY); };
  const missed = () => S.lastDay ? Math.max(0, day(today()) - day(S.lastDay) - 1) : 0;   // сколько целых дней пропущено
  const alive = () => !!S.lastDay && missed() <= S.freeze;
  const streak = () => alive() ? S.streak : 0;

  // первое занятие за день: серия растёт, пропуски закрывает заморозка
  function mark() {
    const t = today(); if (S.lastDay === t) return;
    if (alive()) {
      for (let i = missed(); i > 0; i--) { S.freeze--; S.days[dayStr(Date.now() - i * DAY)] = 2; S.saved = t; }
      S.streak++; if (S.streak % FREEZE_DAYS === 0) S.freeze = Math.min(FREEZE_MAX, S.freeze + 1);
    } else S.streak = 1;
    S.lastDay = t; S.days[t] = 1; S.best = Math.max(S.best || 0, S.streak);
    Object.keys(S.days).forEach(k => { if (day(t) - day(k) > 40) delete S.days[k]; });
  }
  // неделя: 1 занимались, 2 спасла заморозка, 0 пропуск, null ещё впереди
  function week() {
    const now = day(today()), mon = now - (new Date().getDay() + 6) % 7, last = S.lastDay ? day(S.lastDay) : -1;
    return [0, 1, 2, 3, 4, 5, 6].map(i => { const n = mon + i, d = new Date(n * DAY), k = d.getUTCFullYear() + "-" + (d.getUTCMonth() + 1) + "-" + d.getUTCDate();
      return { now: n === now, v: n > now ? null : S.days[k] || (n <= last && n > last - S.streak ? 1 : n > last && alive() && n < now ? 2 : 0) }; });
  }
  const NAMES = () => T("Пн Вт Ср Чт Пт Сб Вс").split(" ");
  function open() {
    const n = streak();
    modal(`<div class="sk"><div class="sk-n">${ICON("flame")}<b>${n}</b></div><h2>${n ? T("Дней подряд: {0}", n) : T("Серия начнётся с первого урока")}</h2>
      <div class="sk-w">${week().map((x, i) => `<div class="${x.now ? "now" : ""}"><i class="v${x.v === null ? "x" : x.v}">${x.v === 1 ? ICON("check") : x.v === 2 ? ICON("snow") : ""}</i><small>${NAMES()[i]}</small></div>`).join("")}</div>
      <div class="card sk-f">${[1, 2].map(i => `<i class="${i <= S.freeze ? "on" : ""}">${ICON("snow")}</i>`).join("")}<p><b>${T("Заморозка: {0} из {1}", S.freeze, FREEZE_MAX)}</b>${T("Пропустите день, и она сама сохранит серию. Новая появляется за каждые пять дней занятий.")}</p></div></div>`);
  }

  /* Звёзды темы: первый шаг уже сделан, дальше звезда за урок, в конце матрёшка. */
  function way(u) {
    const part = partOf(nextLesson()), cur = u.lessons.find(l => !isDone(l.id)), all = !cur, done = unitDone(u);
    return `<div class="way" role="img" aria-label="${T("Звёзд: {0} из {1}", done, u.lessons.length)}"><i class="on go">${ICON("check")}</i>${u.lessons.map(l => `<i class="${isDone(l.id) ? "on" : l === cur ? "cur" : ""}"${l === cur ? ` style="--p:${part ? Math.max(12, Math.round(part.i / part.steps.length * 100)) : 0}"` : ""}>${ICON("star")}</i>`).join("")}<i class="doll${all ? " on" : ""}">${ICON("doll")}</i></div>`;
  }
  function goal(nl) {
    const p = partOf(nl), left = nl.u.lessons.length - unitDone(nl.u);
    return p ? T("До звезды осталось заданий: {0}", p.steps.length - p.i) : left === 1 ? T("Последняя звезда, и матрёшка откроется") : T("До матрёшки осталось звёзд: {0}", left);
  }

  /* Приветствие: помнит имя, время суток, серию и паузу. Всегда тепло, без упрёков. */
  function hello() {
    const n = PEOPLE[ME].name, h = new Date().getHours(), k = streak(), gap = missed();
    if (!Object.keys(S.done).length) return T("Привет, {0}! Первый шаг уже сделан.", n);
    if (S.lastDay === today()) return S.saved === today() ? T("Заморозка сберегла серию. Отдыхать тоже нужно!") : limitHit() ? T("На сегодня вы молодец, {0}. До завтра!", n) : T("Отлично идёте, {0}! Ещё чуть-чуть?", n);
    if (gap > 1) return T("{0}, с возвращением! Всё на месте, идём дальше.", n);
    if (k > 2) return T("Уже дней подряд: {0}. Вот это да!", k);
    return h >= 5 && h < 11 ? T("Доброе утро, {0}! Начнём с малого?", n) : h >= 11 && h < 18 ? T("{0}, рад вас видеть! Пара минут, и звезда ближе.", n) : h >= 18 && h < 23 ? T("Добрый вечер, {0}! Спокойно, по чуть-чуть.", n) : T("Уже поздно, {0}. Две минуты, и спать.", n);
  }

  /* Серия верных ответов: с трёх подряд урок «загорается». */
  function combo(ok) {
    P.combo = ok ? (P.combo || 0) + 1 : 0; P.top = Math.max(P.top || 0, P.combo);
    const hot = P.combo > 2, b = $("#pCombo"); $("#player").classList.toggle("flow", hot); b.hidden = !hot;
    if (hot) { b.textContent = "×" + P.combo; if (!CALM.matches) b.animate([{ transform: "scale(1.45)" }, { transform: "none" }], { duration: 380, easing: "cubic-bezier(.2, 1.6, .4, 1)" }); }
  }
  const praise = () => P.combo > 2 ? T("{0} подряд!", P.combo) : PRAISE[Math.random() * PRAISE.length | 0];

  /* Матрёшка на финале: факт, звёзды или доброе слово. Факты не повторяются, пока не кончатся. */
  const WARM = () => [T("Вы сегодня нашли на это время. Это и есть главное."), T("Ошибки не считаются. Считается, что вы вернулись."), T("Слова уже укладываются, даже если этого не видно."), T("Говорите вслух смелее: вас поймут."), T("Маленькие шаги доводят дальше рывков.")];
  function gift() {
    const list = FACTS[MY], r = Math.random(), last = S.gift || ""; let kind = r < .5 ? "fact" : r < .8 ? "star" : "word"; if (kind === last && kind !== "fact") kind = "fact";
    S.gift = kind;
    if (kind === "star") { const n = [5, 5, 10, 10, 15, 25][Math.random() * 6 | 0]; S.xp += n; S.dayXp += n; save(); return { kind, icon: "star", h: T("Звёзды в подарок: +{0}", n), t: T("Матрёшка сегодня щедрая.") }; }
    if (kind === "word") { const w = WARM(); save(); return { kind, icon: "heart", h: VIET ? T("Дракон говорит") : T("Медведь говорит"), t: w[Math.random() * w.length | 0] }; }
    let free = list.map((_, i) => i).filter(i => !S.facts.includes(i)); if (!free.length) { S.facts = []; free = list.map((_, i) => i); }
    const i = free[Math.random() * free.length | 0]; S.facts.push(i); save();
    return { kind, icon: "bulb", h: (VIET ? T("Знаете ли вы о Вьетнаме?") : T("Знаете ли вы о России?")), t: list[i][MY === "ru" || RU_VIEW ? 0 : 1], n: T("Факт {0} из {1}", S.facts.length, list.length) };
  }
  // медведь открывает матрёшку через миг после появления итогов
  function reveal(box) {
    const g = gift(), pair = $$(".ac", box), card = $("#gift", box), at = P;
    setTimeout(() => {
      if (P !== at || !card.isConnected) return;
      SFX.play("gift"); AppCharacter.to(pair[0], "success"); AppCharacter.to(pair[1], "reward");
      card.innerHTML = `<i>${ICON(g.icon)}</i><div><b>${esc(g.h)}</b><p>${esc(g.t)}</p>${g.n ? `<small>${g.n}</small>` : ""}</div>`; card.className = "gift show " + g.kind;
    }, CALM.matches ? 0 : 900);
  }
  return { mark, streak, open, way, goal, hello, combo, praise, reveal, week, missed };
})();
