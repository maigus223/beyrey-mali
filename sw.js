/* Garde le site sur le téléphone pour l'utiliser sans connexion.
   Changez VERSION à chaque mise à jour : les téléphones prendront la nouvelle version.
   Les PDF des lois ne sont pas gardés d'avance (trop lourds) : ils s'ouvrent quand on est connecté. */
var VERSION = "beyrey-v1.15.2";
var FICHIERS = [
  "./", "index.html", "style.css", "img/carte-regions-instat.jpg", "manifest.webmanifest",
  "parties/visites.js", "parties/noyau.js", "parties/decoupage.js", "parties/population.js", "parties/codes-postaux.js", "parties/urgences.js", "parties/jours-feries.js", "parties/sante.js", "parties/pharmacies.js", "parties/banques.js", "parties/ecoles.js", "parties/langues.js", "parties/tribunaux.js", "parties/enseignement-superieur.js", "parties/ambassades.js", "parties/medias.js", "parties/dirigeants.js", "parties/ong-associations-fondations.js", "parties/sites-officiels.js",
  "data/decoupage-mali-2023.js", "data/population-mali.js", "data/codes-postaux-mali.js", "data/liens.js", "data/partenaires.js", "data/urgences-mali.js", "data/jours-feries-mali.js", "data/sante-mali.js", "data/cscom-mali.js", "data/pharmacies-mali.js", "data/pharmacies-osm-mali.js", "data/banques-mali.js", "data/ecoles-mali.js", "data/langues-mali.js", "data/tribunaux-mali.js", "data/enseignement-superieur-mali.js", "data/missions-mali.js", "data/medias-mali.js", "data/dirigeants-mali.js", "data/ong-associations-fondations-mali.js", "data/sites-officiels-mali.js",
  "fonts/atkinson-hyperlegible-latin-400-normal.woff2", "fonts/atkinson-hyperlegible-latin-700-normal.woff2",
  "icons/icon-192.png", "icons/icon-512.png"
];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(FICHIERS); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  e.respondWith(caches.match(e.request).then(function (r) { return r || fetch(e.request); }));
});
