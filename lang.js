/* Какой язык учим. MY (кто держит телефон) определяет text.js: "vi" — вьетнамка учит русский, "ru" — русский учит вьетнамский.
   Каркас один на оба курса: в app.js поле ru это фраза, которую учат, vi — перевод на родной язык, hint — как прочитать. */
const VIET = MY === "ru";
const LANG = VIET ? { tag: "vi-VN", re: /^vi([-_]|$)/i, good: /Natural|Google|HoaiMy|Linh/i, main: "d", file: "tieng-viet" }
  : { tag: "ru-RU", re: /^ru([-_]|$)/i, good: /Natural|Google|Milena|Svetlana/i, main: "b", file: "tieng-nga" };

/* числа по-вьетнамски, как говорят на юге: ngàn, lẻ, mốt, lăm */
const VN = "không một hai ba bốn năm sáu bảy tám chín".split(" ");
function viWords(n) {
  const two = (n, deep) => { const t = n / 10 | 0, o = n % 10; return !t ? (deep && o ? "lẻ " : "") + (o || !deep ? VN[o] : "") : (t > 1 ? VN[t] + " mươi" : "mười") + (!o ? "" : " " + (o === 1 && t > 1 ? "mốt" : o === 5 ? "lăm" : VN[o])); };
  const three = (n, deep) => n > 99 || deep ? (VN[n / 100 | 0] + " trăm " + two(n % 100, true)).trim() : two(n);
  if (n < 1000) return three(n);
  const out = [], m = n / 1e6 | 0, t = n % 1e6 / 1000 | 0, r = n % 1000;
  if (m) out.push(viWords(m) + " triệu"); if (t) out.push(three(t, !!m) + " ngàn"); if (r) out.push(three(r, true));
  return out.join(" ");
}

/* мелодия слога: 0 ровно, 1 вверх (á), 2 вниз (à), 3 нырок (ả и ã, на юге это одно и то же), 4 коротко и низко (ạ) */
const MARK = { "\u0301": 1, "\u0300": 2, "\u0309": 3, "\u0303": 3, "\u0323": 4 };
const toneOf = w => MARK[(w.normalize("NFD").match(/[\u0300\u0301\u0303\u0309\u0323]/) || [])[0]] || 0;
const noTone = t => t.normalize("NFD").replace(/[\u0300\u0301\u0303\u0309\u0323]/g, "").normalize("NFC");
const CURVE = ["M3 8H25", "M3 11C12 11 20 9 25 3", "M3 5C10 6 18 10 25 14", "M3 7C7 16 14 16 25 4", "M6 11C10 12 14 14 18 15"];
const curve = k => `<svg class="tn" viewBox="0 0 28 18" aria-hidden="true"><path d="${CURVE[k]}"/></svg>`;
/* === только в приложении === */
// телефон пишет услышанное цифрами: 7h30, 1 kg, 50.000, 090, 1,5 triệu. Возвращаем словами, как их говорят
const heardVi = t => t.toLowerCase().replace(/(\d)[.](?=\d{3})/g, "$1").replace(/(\d+)\s*(?:h|g|:|giờ)\s*(\d+)/g, "$1 giờ $2").replace(/(\d+)\s*h(?![\p{L}])/gu, "$1 giờ")
  .replace(/(\d+)\s*(?:kg|kí|ki)(?![\p{L}])/gu, "$1 ký").replace(/(\d+),5/g, "$1 rưỡi").replace(/(^|\D)(0\d+)/g, (_, a, n) => a + [...n].map(d => VN[d]).join(" "))
  .replace(/\d+/g, n => viWords(+n)).replace(/nghìn/g, "ngàn").replace(/giờ ba mươi(?= |$)/g, "$& rưỡi").replace(/trăm năm mươi/g, "$& rưỡi");
// по-русски то же самое: «10%», «3:00», «100 руб», «wi-fi». Лишние формы слова сравнению не мешают
const heardRu = t => t.replace(/%/g, " процентов процента процент").replace(/(\d+):00/g, "$1 часа часов час").replace(/wi-?fi/gi, "вайфай").replace(/(^|\s)руб(?=[.\s]|$)/gi, "$1рублей");
// подсказка с линией голоса над каждым слогом; в русском курсе это просто строка
const reading = (text, hint) => {
  if (!VIET) return esc(hint);
  const w = text.trim().split(/\s+/), h = String(hint).trim().split(/\s+/);
  return w.length !== h.length ? esc(hint) : `<span class="mel">${w.map((x, i) => `<span>${curve(toneOf(x))}${esc(h[i])}</span>`).join("")}</span>`;
};
// слово в один слог и числа распознавание не узнаёт даже у диктора (проверка tools/test/hear.js): их не оцениваем, а записываем и сравниваем на слух
const NUMBER = VIET ? /^(?:(?:không|một|hai|ba|bốn|năm|sáu|bảy|tám|chín|mười|mươi|trăm|ngàn|triệu|lẻ|mốt|lăm)(?: |$))+$/
  : /^(?:(?:ноль|один|два|две|три|четыре|пять|шесть|семь|восемь|девять|десять|сорок|девяносто|сто|двести|триста|четыреста|тысяч[аи]?|миллион|[а-я]+(?:дцать|десят)|(?:пять|шесть|семь|восемь|девять)сот)(?: |$))+$/;
const tooShort = t => { const s = t.toLowerCase().replace(/\u0301/g, "").replace(/ё/g, "е").replace(/[.,!?]/g, "").trim(); return NUMBER.test(s) || (VIET ? !/\s/.test(s) : (s.match(/[аеиоуыэюя]/g) || []).length < 2); };
const LINES = { ask: "Куда пошёл голос?", hint: "Послушайте и выберите линию голоса" };
// путник учит мужские формы. Кто вошёл, известно уже при открытии страницы; у другого профиля форма другая, и страница открывается заново (enter в app.js)
const MAN = !VIET && (() => { try { const p = JSON.parse(localStorage.getItem("r1_people") || "{}")[localStorage.getItem("r1_me")]; return !!p && !p.f; } catch (e) { return false; } })();
// Медведь говорит мужским голосом, поэтому «устала» и «рада» произносит женский
const SHE = VIET ? /^$/ : new RegExp("(^|\\s)(" + MALE.map(m => m[0].replace(/\u0301/g, "")).join("|") + ")(?=[\\s.,!?]|$)", "i");
if (MAN) { COURSE.splice(0, COURSE.length, ...COURSE.map(asMan)); SOS.say = SOS.say.map(manly); }
// курс вьетнамского кладём на место русского: дальше приложение одинаковое
if (VIET) {
  const put = (to, from) => { Object.keys(to).forEach(k => delete to[k]); Object.assign(to, from); };
  COURSE.splice(0, COURSE.length, ...VI_COURSE); NUMS.splice(0, NUMS.length, ...VI_NUMS);
  put(STORIES, VI_STORIES); put(CAST, VI_CAST); put(MEMO, VI_MEMO); put(SOS, VI_SOS);
}
