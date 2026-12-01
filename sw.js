/* 离线缓存策略：
   - 核心壳（导航页 / app.js / styles.css）network-first：在线优先拉取最新并回填缓存，离线回退缓存，避免发版后被旧缓存钉住。
   - 其余运行时 GET 资源 cache-first 兜底。
   数据仍存于浏览器 localStorage，SW 只缓存页面壳与静态脚本/样式。 */
const CACHE = "gjp-erp-pwa-v5.1.3";
const CORE = /(index\.html|app\.js|styles\.css|manifest\.webmanifest|icon\.(svg|png))(\?|$)/;
const ASSETS = ["./", "./index.html", "./app.js", "./styles.css", "./manifest.webmanifest", "./icon.svg", "./icon-192.png", "./icon-512.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())
      .catch(() => {})
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

function cachePut(req, res) {
  const url = new URL(req.url);
  if (res && res.ok && url.origin === self.location.origin) {
    const copy = res.clone();
    caches.open(CACHE).then((cache) => cache.put(req, copy));
  }
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  const sameOrigin = url.origin === self.location.origin;
  const isCore = sameOrigin && (req.mode === "navigate" || CORE.test(url.pathname));

  if (isCore) {
    /* network-first：在线拿最新并回填缓存，失败再回缓存 / 应用壳 */
    event.respondWith(
      fetch(req, { cache: "no-cache" })
        .then((res) => { cachePut(req, res); return res; })
        .catch(() => caches.match(req).then((hit) => hit || caches.match("./index.html")))
    );
  } else {
    /* cache-first 兜底运行时资源 */
    event.respondWith(
      caches
        .match(req)
        .then((hit) => hit || fetch(req)
          .then((res) => { cachePut(req, res); return res; })
          .catch(() => caches.match("./index.html")))
    );
  }
});
