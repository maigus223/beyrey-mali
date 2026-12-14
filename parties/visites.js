/* Compteur de visites (GoatCounter, compte « beyrey »).
   - Une visite est envoyée à chaque ouverture du site en ligne. GoatCounter ne garde
     aucune donnée personnelle et regroupe lui-même les visites d'une même personne.
   - Rien n'est envoyé quand le site est ouvert depuis l'ordinateur (file://) ni sans connexion.
   - Le pied de page affiche « Visites : aujourd'hui X - total Y ». Si GoatCounter ne répond
     pas (hors ligne), la ligne reste cachée : on n'affiche jamais un chiffre inventé. */
(function () {
  "use strict";
  var COMPTE = "https://beyrey.goatcounter.com";
  if (location.protocol !== "https:" || !navigator.onLine) return;

  // 1. Compter la visite (petite image invisible, la méthode prévue par GoatCounter)
  // Toujours le même chemin (« /beyrey-mali/ »), même si l'adresse se termine par index.html
  var CHEMIN = location.pathname.replace(/index\.html$/, "");
  var img = new Image();
  img.src = COMPTE + "/count?p=" + encodeURIComponent(CHEMIN) +
    "&t=" + encodeURIComponent(document.title) +
    "&r=" + encodeURIComponent(document.referrer) + "&rnd=" + Math.random().toString(36).slice(2);

  // 2. Lire les totaux et les afficher
  function nombre(x) { var n = parseInt(String(x).replace(/\D/g, ""), 10); return isNaN(n) ? null : n; }
  function joli(n) { return n.toLocaleString("fr-FR"); }
  function lire(url) { return fetch(url, { cache: "no-store" }).then(function (r) { if (!r.ok) throw r.status; return r.json(); }); }
  var j = new Date(), auj = j.getUTCFullYear() + "-" + ("0" + (j.getUTCMonth() + 1)).slice(-2) + "-" + ("0" + j.getUTCDate()).slice(-2);
  // On lit le compteur du chemin du site : celui de « TOTAL » chez GoatCounter n'est pas
  // mis à jour tout de suite (vérifié le 14 décembre 2026), celui du chemin l'est.
  var URL_COMPTEUR = COMPTE + "/counter/" + encodeURIComponent(CHEMIN) + ".json";
  // Sans date, GoatCounter renvoie un chiffre ancien gardé en mémoire (vu le 14 décembre 2026 :
  // « total 3 » pour « aujourd'hui 4 »). Avec une date de début, le chiffre est à jour.
  // Le total part donc du jour où le compteur a été installé : le 14 décembre 2026.
  var DEBUT = "2026-12-14";
  // GoatCounter garde aussi en mémoire chaque demande identique (« total 4 » pendant des heures
  // alors que le tableau de bord en comptait 10). On ajoute donc une date de fin lointaine qui
  // change chaque seconde (entre l'an 2100 et l'an 9000, vérifiées acceptées) : la demande est
  // nouvelle à chaque seconde et le chiffre est toujours à jour.
  var fin = new Date(Date.UTC(2100, 0, 1) + (Math.floor(Date.now() / 1000) % 2500000) * 86400000).toISOString().slice(0, 10);
  Promise.all([lire(URL_COMPTEUR + "?start=" + DEBUT + "&end=" + fin), lire(URL_COMPTEUR + "?start=" + auj + "&end=" + fin)]).then(function (r) {
    var total = nombre(r[0].count), jour = nombre(r[1].count);
    if (total === null || jour === null) return;
    function poser() {
      var p = document.getElementById("visites");
      if (!p) return setTimeout(poser, 100);
      p.textContent = "Visites : aujourd'hui " + joli(jour) + " - total " + joli(total);
      p.hidden = false;
    }
    poser();
  }).catch(function () {});
})();
