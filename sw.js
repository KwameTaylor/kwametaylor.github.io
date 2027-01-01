/* The site's service worker: a small script the browser keeps running beside the site. It saves a copy
   of every page on the visitor's device, so the site still opens with no signal. That matters most for
   people who added the site to their phone's home screen.

   How it behaves:
   - With a connection it always asks the network first, so visitors get the newest version. The saved
     copy is only used when the network fails, or takes longer than five seconds.
   - With no signal it serves the saved copy. A page that was never saved gets offline.html.
   - It only touches this site's own pages and the assets folder. Other projects that live under the
     same address, and other websites, are left alone.

   When you add a page, add it to PAGES below. tests/check.js reminds you if you forget.

   The name of the saved set ends in a fingerprint of every page, style, and script. node tests/check.js --stamp
   writes it. When it changes, browsers save a whole new set and drop the old one, so a page saved last month is
   never opened with this month's scripts. */
var CACHE = "kwame-site-1540bd2c";
var PAGES = ["/", "/services.html", "/projects.html", "/design.html", "/about.html", "/contact.html", "/one-million-households.html", "/payment-automation-rollout.html", "/usaid-morocco-compliance-recovery.html", "/signature-policy-rollout.html", "/ai-prompt-library.html", "/offline-field-surveys.html", "/this-website.html", "/thanks.html", "/404.html", "/offline.html"];
var FILES = [
  "/favicon.svg", "/apple-touch-icon.png", "/site.webmanifest", "/humans.txt",
  "/assets/img/icon-192.png", "/assets/img/icon-512.png", "/assets/img/portrait-480.webp", "/assets/img/portrait.webp", "/assets/img/card/front.webp", "/assets/img/card/front-icon.webp",
  "/assets/fonts/newsreader-latin.woff2", "/assets/fonts/newsreader-italic-latin.woff2"
];
var WAIT = 5000;

/* Copies are filed by address without the ?v= code, so a new version replaces the old one */
var keyOf = function (url) { var u = new URL(url, self.location.origin); return u.origin + (u.pathname === "/index.html" ? "/" : u.pathname); };
var mine = function (u) { return u.origin === self.location.origin && u.pathname !== "/sw.js" && (/^\/[^/]*$/.test(u.pathname) || u.pathname.indexOf("/assets/") === 0); };
var good = function (res) { return res && res.ok && res.type === "basic" && !res.redirected; };

self.addEventListener("install", function (event) {
  event.waitUntil(caches.open(CACHE).then(function (cache) {
    /* a file that fails to save is skipped, so one missing file never blocks the rest */
    var save = function (url) {
      return fetch(url, { cache: "no-cache" }).then(function (res) { return good(res) ? cache.put(keyOf(url), res.clone()).then(function () { return res; }) : null; }).catch(function () { return null; });
    };
    return Promise.all(FILES.map(save).concat(Promise.all(PAGES.map(save)).then(function (saved) {
      /* the stylesheet and scripts are read from the pages that load them, so neither they nor their ?v= codes need listing here */
      return Promise.all(saved.map(function (res) { return res ? res.text() : ""; }));
    }).then(function (pages) {
      var found = [], re = /(?:href|src)="\/?(assets\/(?:css|js)\/[^"]+)"/g, m;
      while ((m = re.exec(pages.join("\n")))) if (found.indexOf("/" + m[1]) < 0) found.push("/" + m[1]);
      return Promise.all(found.map(save));
    })));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (event) {
  event.waitUntil(caches.keys().then(function (names) {
    return Promise.all(names.filter(function (n) { return n.indexOf("kwame-site-") === 0 && n !== CACHE; }).map(function (n) { return caches.delete(n); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener("fetch", function (event) {
  var req = event.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (!mine(url)) return;
  event.respondWith(caches.open(CACHE).then(function (cache) {
    var key = keyOf(req.url);
    return cache.match(key).then(function (copy) {
      var fresh = fetch(req).then(function (res) { if (good(res)) cache.put(key, res.clone()); return res; });
      /* fonts never change under the same name, so a saved one is used straight away */
      if (copy && url.pathname.indexOf("/assets/fonts/") === 0) { fresh.catch(function () {}); return copy; }
      if (!copy) {
        return fresh.catch(function () {
          if (req.mode !== "navigate") return Response.error();
          return cache.match(keyOf("/offline.html")).then(function (page) { return page || Response.error(); });
        });
      }
      var slow = new Promise(function (resolve) { setTimeout(function () { resolve(copy); }, WAIT); });
      return Promise.race([fresh, slow]).catch(function () { return copy; });
    });
  }));
});
