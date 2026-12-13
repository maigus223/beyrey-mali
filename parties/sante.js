/* Partie « Structures de santé » : l'annuaire publié par le Ministère de la Santé et du
   Développement Social (page « Annuaire sanitaire et services du Ministère »).
   Les noms sont recopiés tels quels ; seule l'orthographe de quelques noms de région est corrigée
   pour ranger chaque établissement dans sa région du découpage 2023 (liste sur la page Sources).
   Pas de carte : certaines positions du Ministère sont approximatives. */
(function () {
  "use strict";
  var D = window.SANTE_MALI, DEC = window.DECOUPAGE_MALI_2023;
  var esc = Site.esc, lien = Site.lien, nb = Site.nb, pluriel = Site.pluriel;
  var P, parId = {}, parRegion = {};
  var TYPES = [
    ["hopital", "Hôpital", "Hôpitaux"],
    ["clinique", "Clinique", "Cliniques"],
    ["csref", "Centre de santé de référence", "Centres de santé de référence"],
    ["cscom", "Centre de santé communautaire", "Centres de santé communautaires"],
    ["laboratoire", "Laboratoire", "Laboratoires"],
    ["autre", "Autre", "Autres"],
    ["service", "Service du Ministère", "Services du Ministère"]
  ];
  function typeNom(t, plur) { var x = TYPES.filter(function (y) { return y[0] === t; })[0]; return x ? x[plur ? 2 : 1] : t; }
  function nomRegion(code) {
    if (code === "00") return "District de Bamako";
    var r = DEC.regions.filter(function (x) { return x.code === code; })[0];
    return r ? "Région " + Site.de(r.nom) : code;
  }
  function lienRegionDecoupage(code) { return code === "00" ? "#/d/bamako" : "#/d/r/" + code; }
  function ordreRegions() { return ["00"].concat(DEC.regions.map(function (r) { return r.code; })); }

  // Le numéro 36061 est le Numéro vert Santé, pas celui de l'établissement
  function telephone(t) {
    if (!t) return "Aucun numéro indiqué par le Ministère.";
    if (t.replace(/\D/g, "") === "36061") return "Pas de numéro propre indiqué : le Ministère renvoie au " + lien("tel:36061", "Numéro vert Santé 36061") + ".";
    return t.split("/").map(function (n) {
      var c = n.replace(/[^\d+]/g, "");
      return lien("tel:" + c, esc(n.trim()));
    }).join(" ou ");
  }

  function accueilPartie() {
    var h = Site.ariane(P, []) + '<h1>Structures de santé</h1>' +
      '<p class="aide">' + pluriel(D.etablissements.length, "établissement", "établissements") + ' publiés par le Ministère, relevés le ' + esc(D.source.releve) + '. La liste du Ministère n\'est pas complète : beaucoup de centres de santé n\'y figurent pas encore.</p>' +
      '<ul class="grille sept">';
    ordreRegions().forEach(function (c) {
      var n = (parRegion[c] || []).length;
      h += '<li>' + (n ? '<a class="cadre" href="#/s/r/' + c + '">' : '<span class="cadre vide-region">') +
        '<span class="titre">' + esc(nomRegion(c)) + '</span><span class="bas"><span class="compte">' +
        (n ? pluriel(n, "établissement", "établissements") : "aucun dans la liste") + '</span></span>' + (n ? '</a>' : '</span>') + '</li>';
    });
    h += '</ul><p class="aide">En cours d\'achèvement, selon le Ministère : ' + esc(D.noms_officiels.en_cours) + '.</p>';
    Site.montrer(P, h, null);
  }

  function pageRegion(code) {
    var liste = parRegion[code];
    if (!liste) return Site.introuvable();
    var h = Site.ariane(P, [[nomRegion(code)]]) + '<h1>' + esc(nomRegion(code)) + '</h1>' +
      '<p class="aide">' + pluriel(liste.length, "établissement", "établissements") + ' dans la liste du Ministère. ' +
      lien(lienRegionDecoupage(code), "Voir le découpage de cette région") + '.</p>';
    h += '<div class="colonnes-sante">';
    TYPES.forEach(function (t) {
      var l = liste.filter(function (e) { return e.type === t[0]; });
      if (!l.length) return;
      // les pharmacies sont nombreuses : rangées par ordre alphabétique
      if (t[0] === "pharmacie") l = l.slice().sort(function (a, b) { return a.nom.localeCompare(b.nom, "fr", { sensitivity: "base" }); });
      h += '<h2 class="groupe">' + t[2] + ' (' + l.length + ')</h2><ul class="liste-sante">';
      l.forEach(function (e) {
        h += '<li><a href="#/s/e/' + e.id + '">' + esc(e.nom) + '</a>' + (/^[A-Z]{2,}$/.test(e.nom) && e.description ? ' <span class="long">' + esc(e.description) + '</span>' : '') + (e.urgence ? ' <span class="urg">urgences</span>' : '') + '</li>';
      });
      h += '</ul>';
    });
    h += '</div>';
    Site.montrer(P, h, nomRegion(code));
  }

  function fiche(id) {
    var e = parId[id];
    if (!e) return Site.introuvable();
    var h = Site.ariane(P, [[nomRegion(e.region), "#/s/r/" + e.region], [e.nom]]) +
      '<h1>' + esc(e.nom) + '</h1>' + (e.description ? '<p class="sous-titre">' + esc(e.description) + '</p>' : '') +
      '<dl class="fiche">' +
      '<dt>Type</dt><dd>' + typeNom(e.type) + '</dd>' +
      '<dt>Région</dt><dd>' + lien(lienRegionDecoupage(e.region), esc(nomRegion(e.region))) + '</dd>' +
      (e.lieu ? '<dt>Adresse</dt><dd>' + esc(e.lieu) + '</dd>' : '') +
      '<dt>Téléphone</dt><dd>' + telephone(e.telephone) + '</dd>' +
      (e.horaires ? '<dt>Horaires</dt><dd>' + esc(e.horaires) + (e.note ? ' <span class="note-petite">(' + esc(e.note) + ')</span>' : '') + '</dd>' : '') +
      '<dt>Urgences</dt><dd>' + (e.urgence ? "Oui, selon le Ministère" : "Non indiqué") + '</dd>' +
      '</dl>';
    if (e.services.length) h += '<h2>Services indiqués par le Ministère</h2><p class="services">' + e.services.map(esc).join(" · ") + '</p>';
    h += '<p class="aide source-bas">Source : ' + esc(D.source.auteur) + ', ' + lien(D.source.url, "annuaire sanitaire") + ', relevé le ' + esc(D.source.releve) + '.</p>';
    Site.montrer(P, h, e.nom);
  }

  P = {
    id: "s", nom: "Structures de santé", court: "Santé",
    bandeau: "annuaire publié par le Ministère de la Santé et du Développement Social, relevé le " + D.source.releve + ".",
    resume: "Hôpitaux, cliniques, centres de santé et services du Ministère, région par région : adresse, téléphone, urgences. Les pharmacies ont leur propre partie.",
    sourceCourte: "Ministère de la Santé, annuaire sanitaire",
    preparer: function () {
      D.etablissements.forEach(function (e) {
        parId[e.id] = e;
        (parRegion[e.region] = parRegion[e.region] || []).push(e);
      });
    },
    indexer: function (ajout) {
      D.etablissements.forEach(function (e) {
        ajout({ nom: e.nom, info: typeNom(e.type), k: Site.norme(e.nom + " " + (e.nom_annuaire || "") + " " + e.description), h: "#/s/e/" + e.id, chemin: (e.lieu ? e.lieu + ", " : "") + nomRegion(e.region) });
      });
    },
    route: function (m) {
      switch (m[0]) {
        case undefined: case "": accueilPartie(); break;
        case "r": pageRegion(m[1]); break;
        case "e": fiche(m[1]); break;
        default: Site.introuvable();
      }
    },
    resumeLien: function () { return ""; },
    source: function () {
      var cor = D.corrections_region.map(function (x) { return "<li>« " + esc(x[0]) + " » est rangé dans « " + esc(x[1]) + " »</li>"; }).join("");
      return '<p>La liste vient de la page « ' + lien(D.source.url, esc(D.source.page)) + ' » du ' + esc(D.source.auteur) + ', relevée le ' + esc(D.source.releve) +
        ' (' + D.source.nombre + ' établissements). Les noms, adresses, téléphones, horaires et services sont recopiés tels que le Ministère les écrit. Le Ministère complète sa liste au fil du temps : elle n\'est pas complète.</p>' +
        '<h2>Ce qui a été fait sur la liste</h2><ul>' +
        '<li>Pour beaucoup d\'établissements, le Ministère indique le 36061 : c\'est le Numéro vert Santé, pas le numéro de l\'établissement. Le site l\'écrit clairement.</li>' +
        '<li>Quelques noms de région sont mal écrits dans la liste du Ministère. Pour ranger chaque établissement dans sa région du découpage 2023 :<ul>' + cor + '</ul></li>' +
        '<li>Pas de carte : le Ministère indique lui-même que certaines positions sont approximatives.</li>' +
        '<li>Les pharmacies de cet annuaire sont dans la partie « Pharmacies ».</li>' +
        '<li>Les hôpitaux portent leur nom officiel, celui de la page « ' + lien(D.noms_officiels.url, esc(D.noms_officiels.page)) + ' » du Ministère (' + esc(D.noms_officiels.publication) + '). L\'annuaire les écrivait autrement ; la recherche trouve les deux noms :<ul>' +
        D.noms_officiels.remplacements.map(function (x) { return '<li>« ' + esc(x[0]) + ' » devient « ' + esc(x[1]) + ' »</li>'; }).join("") + '</ul></li></ul>';
    },
    fichiers: [
      ["data/sante-mali.csv", "Un établissement par ligne, avec son type, sa région, son adresse, son téléphone et ses services."],
      ["data/sante-mali.json", "Les mêmes établissements, avec la source et les corrections de noms de région."]
    ]
  };
  Site.ajouter(P);
})();
