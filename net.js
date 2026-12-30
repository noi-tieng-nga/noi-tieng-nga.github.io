/* Связь с посредником (server/worker.js). С 30.12.2026 включён всем (ALL = true). Если ALL = false, он есть только там, где сайт открыли с ?try=1
   (выключить: ?try=0), и у гостя комнаты. У остальных «Переводчик» показывает «Скоро».
   Ключ входа лежит на телефоне, у каждого профиля свой (r1_in:профиль), ключей Soniox и Gemini здесь нет. */
const NET = (() => {
  const KEY = () => "r1_in:" + ME, fail = kind => Object.assign(new Error(kind), { kind });
  const SERVER = "https://noi-posrednik.razumcnc.workers.dev", ALL = true, SITE = location.hostname === "noi-tieng-nga.github.io";
  const mine = () => { try { const t = (/[?&]try=([01])\b/.exec(location.search) || [])[1]; if (t === "1") localStorage.setItem("r1_try", "1"); if (t === "0") localStorage.removeItem("r1_try"); return localStorage.getItem("r1_try") === "1"; } catch (e) { return false; } };
  // snap: фото через посредника. Пока на нём нет ключа Gemini, фото работает по-старому, на ключе самого человека
  const N = { api: SITE && (ALL || mine() || /\/room\.html$/.test(location.pathname)) ? SERVER : "", snap: false, get photo() { return N.snap ? N.api : ""; }, fail, signed: () => !!lsGet(KEY()), key: () => lsGet(KEY()) || "", enter: key => key ? lsSet(KEY(), key) : lsDel(KEY()) };
  // kind у ошибки: net (нет связи) или код отказа посредника: auth, limit, day, all, slow, busy, setup…
  N.call = async (method, path, body, ms = 15000) => {
    let r; const mine = KEY();
    try {
      r = await fetch(N.api + path, { method, signal: AbortSignal.timeout(ms), headers: { Authorization: "Bearer " + (lsGet(mine) || ""), ...(body ? { "Content-Type": "application/json" } : {}) }, body: body && JSON.stringify(body) });
    } catch (e) { throw fail("net"); }
    const o = await r.json().catch(() => ({}));
    if (!r.ok) { if (o.error === "auth") lsDel(mine); throw fail(o.error || "busy"); }
    return o;
  };
  return N;
})();
