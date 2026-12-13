/* Partie « Pharmacies » : les pharmacies de l'annuaire du Ministère de la Santé et du
   Développement Social (filtre « Pharmacies »), rangées par ordre alphabétique.
   Les noms, adresses, téléphones et horaires sont recopiés tels quels. */
(function () {
  "use strict";
  var D = window.PHARMACIES_MALI, DEC = window.DECOUPAGE_MALI_2023;
  var esc = Site.esc, lien = Site.lien, pluriel = Site.pluriel;
  var P, parId = {}, parRegion = {};

  function nomRegion(code) {
    if (code === "00") return "District de Bamako";
    var r = DEC.regions.filter(function (x) { return x.code === code; })[0];
    return r ? "Région " + Site.de(r.nom) : code;
  }
  function ordreRegions() { return ["00"].concat(DEC.regions.map(function (r) { return r.code; })); }
  // Première lettre sans accent, pour la rangée A, B, C…
  function lettre(nom) {
    var n = Site.norme(nom.replace(/^(la |le |l')?pharmacie\s*/i, ""));
    return n ? n.charAt(0) : "#";
  }
  function telephone(t) {
    if (!t) return "Aucun numéro indiqué par le Ministère.";
    if (t.replace(/\D/g, "") === "36061") return "Pas de numéro propre indiqué : le Ministère renvoie au " + lien("tel:36061", "Numéro vert Santé 36061") + ".";
    return t.split("/").map(function (n) { return lien("tel:" + n.replace(/[^\d+]/g, ""), esc(n.trim())); }).join(" ou ");
  }

  function accueilPartie() {
    var h = Site.ariane(P, []) + '<h1>Pharmacies</h1>' +
      '<p class="aide">' + pluriel(D.pharmacies.length, "pharmacie publiée", "pharmacies publiées") + ' par le Ministère, relevées le ' + esc(D.source.releve) + '. La liste du Ministère n\'est pas complète.</p><ul class="grille sept">';
    ordreRegions().forEach(function (c) {
      var n = (parRegion[c] || []).length;
      if (!n) return;
      h += '<li><a class="cadre" href="#/ph/r/' + c + '"><span class="titre">' + esc(nomRegion(c)) + '</span><span class="bas"><span class="compte">' + pluriel(n, "pharmacie", "pharmacies") + '</span></span></a></li>';
    });
    h += '</ul><p class="aide">Les autres régions n\'ont encore aucune pharmacie dans la liste du Ministère.</p>';
    Site.montrer(P, h, null);
  }

  function pageRegion(code) {
    var liste = parRegion[code];
    if (!liste) return Site.introuvable();
    var groupes = {}, ordre = [];
    liste.forEach(function (e) { var l = lettre(e.nom); if (!groupes[l]) { groupes[l] = []; ordre.push(l); } groupes[l].push(e); });
    ordre.sort();
    function cle(nom) { return Site.norme(nom.replace(/^(la |le |l')?pharmacie\s*/i, "")); }
    ordre.forEach(function (l) { groupes[l].sort(function (x, y) { return cle(x.nom) < cle(y.nom) ? -1 : cle(x.nom) > cle(y.nom) ? 1 : 0; }); });
    var h = Site.ariane(P, [[nomRegion(code)]]) + '<h1>Pharmacies - ' + esc(nomRegion(code)) + '</h1>' +
      '<p class="aide">' + pluriel(liste.length, "pharmacie", "pharmacies") + ', par ordre alphabétique (sans compter le mot « Pharmacie »).</p>';
    if (ordre.length > 1) h += '<p class="lettres">' + ordre.map(function (l) { return '<a href="#/ph/r/' + code + '/' + l + '">' + l + '</a>'; }).join("") + '</p>';
    // une section par lettre, sur toute la largeur : un clic sur une lettre l'amène en haut de l'écran
    ordre.forEach(function (l) {
      h += '<section class="ph-lettre" id="lettre-' + l + '"><h2 class="groupe">' + l + '</h2><ul class="liste-sante ph-grille">' + groupes[l].map(function (e) {
        return '<li><a href="#/ph/e/' + e.id + '">' + esc(e.nom) + '</a>' + (e.lieu ? ' <span class="long">' + esc(e.lieu) + '</span>' : '') + '</li>';
      }).join("") + '</ul></section>';
    });
    Site.montrer(P, h, "Pharmacies - " + nomRegion(code));
  }

  function fiche(id) {
    var e = parId[id];
    if (!e) return Site.introuvable();
    var h = Site.ariane(P, [[nomRegion(e.region), "#/ph/r/" + e.region], [e.nom]]) +
      '<h1>' + esc(e.nom) + '</h1>' + (e.description ? '<p class="sous-titre">' + esc(e.description) + '</p>' : '') +
      '<dl class="fiche"><dt>Région</dt><dd>' + esc(nomRegion(e.region)) + '</dd>' +
      '<dt>Adresse</dt><dd>' + (e.lieu ? esc(e.lieu) : "Non indiquée par le Ministère.") + '</dd>' +
      '<dt>Téléphone</dt><dd>' + telephone(e.telephone) + '</dd>' +
      '<dt>Horaires</dt><dd>' + (e.horaires ? esc(e.horaires) + (e.note ? ' <span class="note-petite">(' + esc(e.note) + ')</span>' : '') : "Non indiqués par le Ministère.") + '</dd></dl>' +
      '<p class="aide source-bas">Source : ' + esc(D.source.auteur) + ', ' + lien(D.source.url, "annuaire sanitaire") + ', relevé le ' + esc(D.source.releve) + '.</p>';
    Site.montrer(P, h, e.nom);
  }

  P = {
    id: "ph", nom: "Pharmacies", court: "Pharmacie",
    bandeau: "pharmacies de l'annuaire du Ministère de la Santé et du Développement Social, relevé le " + D.source.releve + ".",
    resume: "Les pharmacies publiées par le Ministère, par ordre alphabétique : adresse, téléphone, horaires.",
    sourceCourte: "Ministère de la Santé, annuaire sanitaire",
    preparer: function () {
      D.pharmacies.forEach(function (e) { parId[e.id] = e; (parRegion[e.region] = parRegion[e.region] || []).push(e); });
    },
    indexer: function (ajout) {
      D.pharmacies.forEach(function (e) {
        ajout({ nom: e.nom, info: e.telephone && e.telephone.replace(/\D/g, "") !== "36061" ? esc(e.telephone) : "Pharmacie", k: Site.norme(e.nom + " " + e.description), h: "#/ph/e/" + e.id, chemin: (e.lieu ? e.lieu + ", " : "") + nomRegion(e.region) });
      });
    },
    route: function (m) {
      switch (m[0]) {
        case undefined: case "": accueilPartie(); break;
        case "r":
          pageRegion(m[1]);
          if (m[2]) { var c = document.getElementById("lettre-" + m[2]); if (c) c.scrollIntoView(); }
          break;
        case "e": fiche(m[1]); break;
        default: Site.introuvable();
      }
    },
    resumeLien: function () { return ""; },
    source: function () {
      return '<p>La liste vient de la page « ' + lien(D.source.url, esc(D.source.page)) + ' » du ' + esc(D.source.auteur) + ', relevée le ' + esc(D.source.releve) +
        ' (' + D.source.nombre + ' pharmacies). Les noms, adresses, téléphones et horaires sont recopiés tels que le Ministère les écrit. Le Ministère complète sa liste au fil du temps : elle n\'est pas complète.</p>' +
        '<h2>Ce qui a été fait sur la liste</h2><ul>' +
        '<li>Deux fiches ne sont pas affichées, car ' + esc(D.non_affichees.raison) + ' : ' + D.non_affichees.noms.map(esc).join(" et ") + '.</li>' +
        '<li>Pour la Pharmacie Sahel, le Ministère a écrit l\'horaire dans la case du téléphone : le site l\'affiche comme horaire.</li>' +
        '<li>Les pharmacies sont rangées par ordre alphabétique, sans compter le mot « Pharmacie ».</li></ul>';
    },
    fichiers: [
      ["data/pharmacies-mali.csv", "Une pharmacie par ligne, avec sa région, son adresse, son téléphone et ses horaires."],
      ["data/pharmacies-mali.json", "Les mêmes pharmacies, avec la source."]
    ]
  };
  Site.ajouter(P);
})();
