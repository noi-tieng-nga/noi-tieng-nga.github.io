/* Связь с посредником (server/worker.js). Адреса пока нет, он появится на этапе Б: без него «Переводчик» показывает «Скоро».
   Ключ входа лежит на телефоне, у каждого профиля свой (r1_in:профиль), ключей Soniox и Gemini здесь нет. */
const NET = (() => {
  const KEY = () => "r1_in:" + ME, fail = kind => Object.assign(new Error(kind), { kind });
  const N = { api: "", fail, signed: () => !!lsGet(KEY()), key: () => lsGet(KEY()) || "", enter: key => key ? lsSet(KEY(), key) : lsDel(KEY()) };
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
