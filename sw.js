// Офлайн-кэш курса. При изменении файлов курса увеличьте версию.
const CACHE = "rus-v35";
const FILES = ["./", "index.html", "style.css", "text.js", "icons.js", "art.js", "character.js", "soft.js", "voice.js", "course.js", "numbers.js", "stories.js", "vi-course.js", "vi-numbers.js", "vi-stories.js", "lang.js", "vox.js", "sfx.js", "facts.js", "joy.js", "pal.js", "act.js", "photo.js", "net.js", "account.js", "mic.js", "who.js", "live.js", "qr.js", "room.js", "talk.js", "app.js", "pwa.js", "room.html", "guest.js", "icons/a-48.png", "icons/a-192.png", "icons/a-512.png", "icons/a-mask-512.png", "icons/a-apple-180.png", "manifest.webmanifest", "manifest-ru.webmanifest"];

// Картинки меняются редко, поэтому лежат отдельно и при обновлении приложения заново не качаются. Поменяли картинку — увеличьте версию.
const ART = "rus-img-3";
const PICS = ["bear_idle", "bear_success", "bear_error", "bear_listen", "bear_reward", "dragon_idle", "dragon_success", "dragon_error", "dragon_listen"].flatMap(k => ["", "-s"].map(x => "assets/characters/" + k + x + ".webp"));
// Записи голоса: слово сохраняется, когда прозвучало впервые или когда открыт его урок. Перезаписали голос — увеличьте версию.
const VOICE = "rus-voice-2", KEEP = [ART, VOICE];
const pics = () => caches.open(ART).then(c => Promise.all(PICS.map(u => c.match(u).then(r => r || c.add(u)))));

self.addEventListener("install", e => {
  e.waitUntil(Promise.all([caches.open(CACHE).then(c => c.addAll(FILES.map(u => new Request(u, { cache: "reload" })))), pics()]).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith("rus-") && k !== CACHE && !KEEP.includes(k)).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Chrome иногда держит новую версию «в ожидании», хотя skipWaiting уже был: страница просит ещё раз
self.addEventListener("message", e => { if (e.data === "swap") self.skipWaiting(); });
// Файлы приложения сразу из памяти телефона: открывается мгновенно при любой связи, и все файлы одной версии.
// Новая версия ставится целиком в фоне (Chrome и Safari сами сверяют sw.js при открытии), потом страница перезагружается (app.js, swap).
// Остальное сначала из сети; молчит дольше 4 секунд или её нет: из памяти.
const OWN = new Set(FILES.map(u => new URL(u, self.registration.scope).pathname));
self.addEventListener("fetch", e => {
  const req = e.request;
  // «Поделиться» снимком из галереи или мессенджера: кладём его в кэш и открываем приложение, дальше photo.js
  if (req.method === "POST" && new URL(req.url).searchParams.has("share")) return e.respondWith((async () => {
    try { const f = (await req.formData()).get("img"); if (f && f.size) await (await caches.open("rus-share")).put("shared", new Response(f, { headers: { "Content-Type": f.type || "image/jpeg" } })); } catch (x) {}
    return Response.redirect("./?shared", 303);
  })());
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  if (/\/assets\/characters\/[^/]+\.webp$/.test(new URL(req.url).pathname)) return e.respondWith(caches.match(req, { ignoreSearch: true }).then(r => r || fetch(req)));
  if (/\/assets\/audio\/.+\.mp3$/.test(new URL(req.url).pathname)) return e.respondWith(caches.open(VOICE).then(c => c.match(req, { ignoreSearch: true }).then(r => r || fetch(req).then(n => { if (n.ok) c.put(req, n.clone()); return n; }))));
  if (OWN.has(new URL(req.url).pathname)) return e.respondWith(caches.open(CACHE).then(c => c.match(req, { ignoreSearch: true })).then(r => r || fetch(req, { cache: "no-cache" })));
  e.respondWith(new Promise(resolve => {
    let done = false;
    const fromCache = () => caches.match(req, { ignoreSearch: true });
    const timer = setTimeout(() => fromCache().then(r => { if (r && !done) { done = true; resolve(r); } }), 4000);
    // no-cache: GitHub разрешает 10 минут брать файл из памяти телефона, а нам нужен свежий; не изменился — придёт короткое «304»
    fetch(req, { cache: "no-cache" }).then(r => {
      if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      if (!done) { done = true; clearTimeout(timer); resolve(r); }
    }).catch(() => fromCache().then(r => { if (!done) { done = true; clearTimeout(timer); resolve(r || Response.error()); } }));
  }));
});

// Уведомление из комнаты (server/push.js): внутри { room, host, l }. Текста сообщения там нет, он ждёт в самой комнате
const NEWS = { ru: ["Новое сообщение", "Нажмите, чтобы открыть разговор"], vi: ["Tin nhắn mới", "Bấm để mở cuộc nói chuyện"], en: ["New message", "Tap to open the conversation"] };
const isRoom = u => /\/room\.html$/.test(new URL(u).pathname), pages = () => self.clients.matchAll({ type: "window", includeUncontrolled: true });
self.addEventListener("push", e => {
  e.waitUntil((async () => {
    let o = {}; try { o = e.data.json(); } catch (x) {} if (!/^[\w-]{20}$/.test(o.room)) o = {};
    const [title, body] = NEWS[o.l] || NEWS.en;
    await self.registration.showNotification(title, { body, icon: "icons/a-192.png", badge: "icons/a-48.png", tag: "room-" + (o.room || ""), renotify: true, lang: o.l, data: { room: o.room || "", host: o.host ? 1 : 0 } });
  })());
});
self.addEventListener("notificationclick", e => {
  e.notification.close(); const { room = "", host } = e.notification.data || {};
  e.waitUntil((async () => {
    const all = await pages();
    // гостю: страница этой комнаты, хозяину: приложение, где бы оно ни стояло
    const page = all.find(c => host ? !isRoom(c.url) && !/\/privacy\.html$/.test(new URL(c.url).pathname) : isRoom(c.url) && new URL(c.url).hash === "#" + room);
    if (page) { if (host && room) page.postMessage({ room }); return page.focus(); }
    return self.clients.openWindow(new URL(host ? "./?room=" + room : room ? "room.html#" + room : "./", self.registration.scope).href);
  })());
});
