/* Partie « Structures de santé » : l'annuaire publié par le Ministère de la Santé et du
   Développement Social (page « Annuaire sanitaire et services du Ministère »).
   Les noms sont recopiés tels quels ; seule l'orthographe de quelques noms de région est corrigée
   pour ranger chaque établissement dans sa région du découpage 2023 (liste sur la page Sources).
   Pas de carte : certaines positions du Ministère sont approximatives. */
(function () {
  "use strict";
  var D = window.SANTE_MALI, DEC = window.DECOUPAGE_MALI_2023, CS = window.CSCOM_MALI;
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
    h += '</ul><p class="aide">En cours d\'achèvement, selon le Ministère : ' + esc(D.noms_officiels.en_cours) + '.</p>' +
      '<h2>Centres de santé communautaires (CSCOM)</h2>' +
      '<p>' + nb(CS.total_atlas) + ' CSCOM recensés par l\'Atlas de la DNAT (2025) ; ' + nb(dernier().cscom) + ' CSCOM fonctionnels en ' + dernier().annee + ' selon les Comptes de la santé. ' +
      lien("#/s/cscom", "Voir les CSCOM par région et leur évolution") + '.</p>';
    Site.montrer(P, h, null);
  }

  function pageRegion(code) {
    var liste = parRegion[code];
    if (!liste) return Site.introuvable();
    var h = Site.ariane(P, [[nomRegion(code)]]) + '<h1>' + esc(nomRegion(code)) + '</h1>' +
      '<p class="aide">' + pluriel(liste.length, "établissement", "établissements") + ' dans la liste du Ministère. ' +
      lien(lienRegionDecoupage(code), "Voir le découpage de cette région") + '.</p>';
    var rc = cscomRegion(code);
    if (rc) h += '<p class="avis"><b>' + nb(rc.cscom) + ' CSCOM</b> (centres de santé communautaires) dans ' + (code === "00" ? "le District" : "la région") + ' selon l\'' + lien(CS.source.atlas.pdf, "Atlas de la DNAT") + ' (carte « 1er contact », page ' + rc.page_pdf_atlas + ' du PDF). ' + lien("#/s/cscom", "Tous les CSCOM par région") + '.</p>';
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

  /* ---------- CSCOM : chiffres de l'Atlas de la DNAT et des Comptes de la santé ---------- */
  function dernier() { return CS.fonctionnels[CS.fonctionnels.length - 1]; }
  function cscomRegion(code) { return CS.regions.filter(function (r) { return r.code === code; })[0]; }
  function pageCscom() {
    var A = CS.source.atlas, C = CS.source.comptes;
    var h = Site.ariane(P, [["Centres de santé communautaires (CSCOM)"]]) + '<h1>Centres de santé communautaires (CSCOM)</h1>' +
      '<p>Les CSCOM sont les centres de santé de premier niveau, créés et gérés par les associations de santé communautaire. Deux documents officiels récents les comptent, et leurs chiffres ne sont pas les mêmes :</p><ul>' +
      '<li><b>' + nb(CS.total_atlas) + ' CSCOM</b> recensés par l\'' + esc(A.titre) + ' (DNAT, réalisation ' + esc(A.realisation) + '), page ' + A.total_page + ' du ' + lien(A.pdf, "PDF") + '. Ses cartes indiquent comme données : ' + esc(A.donnees.replace(" (indiqué sur les cartes)", "")) + '. L\'Atlas prévient lui-même, page 2, que ses données « ne sont pas exhaustives ».</li>' +
      '<li><b>' + nb(dernier().cscom) + ' CSCOM fonctionnels en ' + dernier().annee + '</b> selon les ' + esc(C.titre) + ' (' + esc(C.date) + '), ' + esc(C.tableau) + ', page ' + C.page_pdf + ' du ' + lien(C.pdf, "PDF") + '.</li></ul>' +
      '<p>L\'écart vient de ce qui est compté : l\'Atlas compte les CSCOM qu\'il a pu cartographier, avec des données de 2022 qui ne couvrent pas tout le territoire ; les Comptes de la santé comptent les CSCOM qui fonctionnent, d\'après le système d\'information sanitaire de 2024.</p>' +
      '<div class="deux"><div><h2>Par région, selon l\'Atlas de la DNAT</h2><div class="defile"><table class="tableau"><thead><tr><th>Région</th><th>CSCOM</th></tr></thead><tbody>';
    CS.regions.forEach(function (r) {
      var nom = r.code === "00" ? "District de Bamako" : "Région " + Site.de(r.nom);
      var n = (parRegion[r.code] || []).length;
      h += '<tr><td>' + (n ? lien("#/s/r/" + r.code, esc(nom)) : esc(nom)) + '</td><td class="nombre">' + nb(r.cscom) + '</td></tr>';
    });
    h += '<tr class="total"><td>Total</td><td class="nombre">' + nb(CS.total_atlas) + '</td></tr></tbody></table></div>' +
      '<p class="aide">Chiffre lu sur la légende de la carte « 1er contact » de chaque région. Leur somme donne bien le total de l\'Atlas, ' + nb(CS.total_atlas) + '.</p></div>' +
      '<div><h2>CSCOM fonctionnels, selon les Comptes de la santé</h2><div class="defile"><table class="tableau"><thead><tr><th>Année</th><th>CSCOM fonctionnels</th></tr></thead><tbody>';
    CS.fonctionnels.forEach(function (x) { h += '<tr><td>' + x.annee + '</td><td class="nombre">' + nb(x.cscom) + '</td></tr>'; });
    h += '</tbody></table></div><p class="aide">Source du tableau dans le document : SLIS 2024.</p></div></div>' +
      '<p class="aide">Aucune source officielle accessible ne donne encore la liste des CSCOM avec leur nom et leur adresse. Les CSCOM déjà publiés par le Ministère sont dans les pages des régions.</p>';
    Site.montrer(P, h, "Centres de santé communautaires (CSCOM)");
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
    id: "s", domaine: "sante", menu: "Santé", nom: "Structures de santé", court: "Santé",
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
        case "cscom": pageCscom(); break;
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
        D.noms_officiels.remplacements.map(function (x) { return '<li>« ' + esc(x[0]) + ' » devient « ' + esc(x[1]) + ' »</li>'; }).join("") + '</ul></li></ul>' +
        '<h2>Les chiffres des CSCOM</h2><ul>' +
        '<li>' + esc(CS.source.atlas.auteur) + ', « ' + esc(CS.source.atlas.titre) + ' », réalisation ' + esc(CS.source.atlas.realisation) + ' : ' + lien(CS.source.atlas.pdf, "PDF dans le dossier docs (19 Mo)") + ', ' + lien(CS.source.atlas.url, "PDF sur le site de la DNAT") + '. Total national page ' + CS.source.atlas.total_page + ' ; nombre par région lu sur la légende de la carte « 1er contact » de chaque région.</li>' +
        '<li>' + esc(CS.source.comptes.auteur) + ', « ' + esc(CS.source.comptes.titre) + ' », ' + esc(CS.source.comptes.date) + ', document certifié ' + esc(CS.source.comptes.reference) + ' : ' + lien(CS.source.comptes.pdf, "PDF dans le dossier docs (2 Mo)") + ', ' + lien(CS.source.comptes.url, "PDF sur le site du Ministère") + '. ' + esc(CS.source.comptes.tableau) + ', page ' + CS.source.comptes.page_pdf + ' du PDF.</li></ul>';
    },
    fichiers: [
      ["data/sante-mali.csv", "Un établissement par ligne, avec son type, sa région, son adresse, son téléphone et ses services."],
      ["data/sante-mali.json", "Les mêmes établissements, avec la source et les corrections de noms de région."],
      ["data/cscom-mali.csv", "Le nombre de CSCOM par région selon l'Atlas de la DNAT."],
      ["data/cscom-mali.json", "Les mêmes chiffres, avec l'évolution nationale 2019-2024 et les sources."],
      ["docs/atlas-infrastructures-sanitaires-dnat-2025.pdf", "L'Atlas des infrastructures sanitaires de la DNAT (19 Mo)."],
      ["docs/comptes-de-la-sante-2024.pdf", "Les Comptes de la santé du Mali, édition 2024 (2 Mo)."]
    ]
  };
  Site.ajouter(P);
})();
