/* Partie « Pharmacies » : les pharmacies de l'annuaire du Ministère de la Santé et du
   Développement Social (filtre « Pharmacies »), rangées par ordre alphabétique.
   Les noms, adresses, téléphones et horaires sont recopiés tels quels. */
(function () {
  "use strict";
  var D = window.PHARMACIES_MALI, O = window.PHARMACIES_OSM_MALI, DEC = window.DECOUPAGE_MALI_2023;
  var esc = Site.esc, lien = Site.lien, pluriel = Site.pluriel;
  var P, parId = {}, parRegion = {}, osmId = {}, osmRegion = {}, sansLieu = [];
  // Les quatre groupes, chacun dans son coin, dans cet ordre
  var GROUPES = [["pharmacie", "Pharmacies"], ["depot", "Dépôts de médicaments"], ["pharmacopee", "Pharmacopées"], ["veterinaire", "Pharmacies vétérinaires"]];
  function cleOsm(id) { return id; }
  // Horaires d'OpenStreetMap : on traduit seulement les abréviations (jours, mois, « off », « 24/7 »)
  function horairesOsm(h) {
    if (!h) return "";
    if (h.trim() === "24/7") return "24 h sur 24, 7 jours sur 7";
    var J = { Mo: "lundi", Tu: "mardi", We: "mercredi", Th: "jeudi", Fr: "vendredi", Sa: "samedi", Su: "dimanche", PH: "jours fériés" };
    var M = { Jan: "janvier", Feb: "février", Mar: "mars", Apr: "avril", May: "mai", Jun: "juin", Jul: "juillet", Aug: "août", Sep: "septembre", Oct: "octobre", Nov: "novembre", Dec: "décembre" };
    return h.replace(/\b(Mo|Tu|We|Th|Fr|Sa|Su|PH)\b/g, function (m) { return J[m]; })
      .replace(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/g, function (m) { return M[m]; })
      .replace(/\boff\b/g, "fermé").replace(/;\s*/g, " ; ");
  }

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
    var h = Site.ariane(P, []) + '<h1>Pharmacies, dépôts, pharmacopées et pharmacies vétérinaires</h1>' +
      '<p class="aide">Deux sources : la liste du Ministère de la Santé (' + D.pharmacies.length + ' pharmacies, surtout à Bamako) et la carte collaborative OpenStreetMap (' + O.lieux.length + ' lieux). Aucune des deux n\'est complète : appelez avant de vous déplacer.</p><ul class="grille sept">';
    ordreRegions().forEach(function (c) {
      var n = (parRegion[c] || []).length + (osmRegion[c] || []).length;
      if (!n) return;
      h += '<li><a class="cadre" href="#/ph/r/' + c + '"><span class="titre">' + esc(nomRegion(c)) + '</span><span class="bas"><span class="compte">' + pluriel(n, "lieu", "lieux") + '</span></span></a></li>';
    });
    if (sansLieu.length) h += '<li><a class="cadre" href="#/ph/x"><span class="titre">Lieu non déterminé</span><span class="bas"><span class="compte">' + pluriel(sansLieu.length, "lieu", "lieux") + '</span></span></a></li>';
    h += '</ul><p class="aide">Les régions absentes n\'ont encore aucun lieu dans ces deux sources.</p>';
    Site.montrer(P, h, null);
  }

  function puceOsm(e) {
    var info = [];
    if (e.localite) info.push(esc(e.localite));
    if (e.telephone) info.push(esc(e.telephone));
    return '<li><a href="#/ph/o/' + e.id + '">' + esc(e.nom) + '</a>' + (info.length ? ' <span class="long">' + info.join(" - ") + '</span>' : '') + '</li>';
  }
  function triNom(a, b) { var x = Site.norme(a.nom.replace(/^(la |le |l')?pharmacie\s*/i, "")), y = Site.norme(b.nom.replace(/^(la |le |l')?pharmacie\s*/i, "")); return x < y ? -1 : x > y ? 1 : 0; }
  function groupesOsm(liste, niveau) {
    var h = "";
    GROUPES.forEach(function (g) {
      var l = liste.filter(function (e) { return e.type === g[0]; }).sort(triNom);
      if (!l.length) return;
      h += '<h' + niveau + ' class="groupe">' + g[1] + ' (' + l.length + ')</h' + niveau + '><ul class="liste-sante ph-grille">' + l.map(puceOsm).join("") + '</ul>';
    });
    return h;
  }

  function pageRegion(code) {
    var liste = (parRegion[code] || []).map(function (e) { return { nom: e.nom, lien: "#/ph/e/" + e.id, info: e.lieu, type: "pharmacie" }; });
    var osm = osmRegion[code] || [];
    if (!liste.length && !osm.length) return Site.introuvable();
    var total = liste.length + osm.length;
    var h = Site.ariane(P, [[nomRegion(code)]]) + '<h1>Pharmacies - ' + esc(nomRegion(code)) + '</h1>' +
      '<p class="aide">' + pluriel(total, "lieu", "lieux") + '. ' + (liste.length ? liste.length + ' de la liste du Ministère, ' : '') + osm.length + ' d\'OpenStreetMap.</p>';
    if (code === "00") {
      // Bamako : toutes les pharmacies ensemble, par lettre ; puis les autres groupes
      var ph = liste.concat(osm.filter(function (e) { return e.type === "pharmacie"; }).map(function (e) { return { nom: e.nom, lien: "#/ph/o/" + e.id, info: [e.localite, e.commune].filter(Boolean).join(", "), type: "pharmacie" }; }));
      var groupes = {}, ordre = [];
      ph.forEach(function (e) { var l = lettre(e.nom); if (!groupes[l]) { groupes[l] = []; ordre.push(l); } groupes[l].push(e); });
      ordre.sort(); ordre.forEach(function (l) { groupes[l].sort(triNom); });
      h += '<h2 class="groupe">Pharmacies (' + ph.length + ')</h2>';
      if (ordre.length > 1) h += '<p class="lettres">' + ordre.map(function (l) { return '<a href="#/ph/r/' + code + '/' + l + '">' + l + '</a>'; }).join("") + '</p>';
      ordre.forEach(function (l) {
        h += '<section class="ph-lettre" id="lettre-' + l + '"><h3 class="groupe">' + l + '</h3><ul class="liste-sante ph-grille">' + groupes[l].map(function (e) {
          return '<li><a href="' + e.lien + '">' + esc(e.nom) + '</a>' + (e.info ? ' <span class="long">' + esc(e.info) + '</span>' : '') + '</li>';
        }).join("") + '</ul></section>';
      });
      h += groupesOsm(osm.filter(function (e) { return e.type !== "pharmacie"; }), 2);
    } else {
      if (liste.length) h += '<h2 class="groupe">Liste du Ministère (' + liste.length + ')</h2><ul class="liste-sante ph-grille">' + liste.sort(triNom).map(function (e) { return '<li><a href="' + e.lien + '">' + esc(e.nom) + '</a>' + (e.info ? ' <span class="long">' + esc(e.info) + '</span>' : '') + '</li>'; }).join("") + '</ul>';
      // par cercle, puis par commune, dans l'ordre du découpage
      var reg = DEC.regions.filter(function (r) { return r.code === code; })[0];
      (reg ? reg.cercles : []).forEach(function (ce) {
        var dansCercle = osm.filter(function (e) { return e.cercle_code === ce.code; });
        if (!dansCercle.length) return;
        h += '<h2>Cercle ' + esc(Site.de(ce.nom)) + '</h2>';
        ce.communes.forEach(function (co) {
          var l = dansCercle.filter(function (e) { return e.commune_code === co.code; });
          if (!l.length) return;
          h += '<h3>Commune ' + esc(Site.de(co.nom)) + '</h3>' + groupesOsm(l, 4);
        });
      });
    }
    Site.montrer(P, h, "Pharmacies - " + nomRegion(code));
  }

  function pageSansLieu() {
    var h = Site.ariane(P, [["Lieu non déterminé"]]) + '<h1>Lieu non déterminé</h1>' +
      '<p class="aide">Pour ces ' + sansLieu.length + ' lieux, la carte ne permet pas de savoir avec certitude dans quelle commune ils se trouvent. Le lien « carte » de chaque fiche montre l\'endroit exact.</p>' + groupesOsm(sansLieu, 2);
    Site.montrer(P, h, "Lieu non déterminé");
  }

  function ficheOsm(id) {
    var e = osmId[id];
    if (!e) return Site.introuvable();
    var groupe = GROUPES.filter(function (g) { return g[0] === e.type; })[0][1];
    var ar = e.region ? [[nomRegion(e.region), "#/ph/r/" + e.region], [e.nom]] : [["Lieu non déterminé", "#/ph/x"], [e.nom]];
    var h = Site.ariane(P, ar) + '<h1>' + esc(e.nom) + '</h1><p class="sous-titre">' + esc(groupe) + '</p><dl class="fiche">';
    if (e.region) {
      h += '<dt>Région</dt><dd>' + esc(nomRegion(e.region)) + '</dd>';
      if (e.region !== "00") h += '<dt>Cercle</dt><dd>' + esc(e.cercle) + '</dd>';
      h += '<dt>' + (e.region === "00" ? "Arrondissement" : "Commune") + '</dt><dd>' + esc(e.commune) + '</dd>';
      if (e.localite) h += '<dt>Quartier ou village</dt><dd>' + esc(e.localite) + '</dd>';
    } else h += '<dt>Lieu</dt><dd>Non déterminé : voir la carte.</dd>';
    if (e.rue) h += '<dt>Adresse</dt><dd>' + esc(e.rue) + '</dd>';
    h += '<dt>Téléphone</dt><dd>' + (e.telephone ? telephone(e.telephone) : "Non indiqué sur la carte.") + '</dd>';
    h += '<dt>Horaires</dt><dd>' + (e.horaires ? esc(horairesOsm(e.horaires)) : "Non indiqués sur la carte.") + '</dd>';
    if (e.verifie_le) h += '<dt>Vérifié sur place le</dt><dd>' + esc(e.verifie_le) + '</dd>';
    h += '<dt>Carte</dt><dd>' + lien(e.osm, "Voir l'endroit sur OpenStreetMap") + '</dd></dl>' +
      '<p class="aide source-bas">Source : ' + esc(O.source.attribution) + ', licence ODbL, données du ' + esc(O.source.releve) + '. Carte collaborative, non officielle et sans date : appelez avant de vous déplacer.</p>';
    Site.montrer(P, h, e.nom);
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
    id: "ph", domaine: "sante", menu: "Pharmacies", nom: "Pharmacies", court: "Pharmacie",
    bandeau: "pharmacies du Ministère de la Santé et lieux de la carte OpenStreetMap, relevés le " + O.source.releve + ".",
    resume: "Pharmacies, dépôts de médicaments, pharmacopées et pharmacies vétérinaires, par région, cercle et commune.",
    sourceCourte: "Ministère de la Santé et OpenStreetMap",
    preparer: function () {
      D.pharmacies.forEach(function (e) { parId[e.id] = e; (parRegion[e.region] = parRegion[e.region] || []).push(e); });
      O.lieux.forEach(function (e) { osmId[e.id] = e; if (e.region) (osmRegion[e.region] = osmRegion[e.region] || []).push(e); else sansLieu.push(e); });
    },
    indexer: function (ajout) {
      D.pharmacies.forEach(function (e) {
        ajout({ nom: e.nom, info: e.telephone && e.telephone.replace(/\D/g, "") !== "36061" ? esc(e.telephone) : "Pharmacie", k: Site.norme(e.nom + " " + e.description), h: "#/ph/e/" + e.id, chemin: (e.lieu ? e.lieu + ", " : "") + nomRegion(e.region) });
      });
      O.lieux.forEach(function (e) {
        var g = GROUPES.filter(function (x) { return x[0] === e.type; })[0][1];
        ajout({ nom: e.nom, info: e.telephone ? esc(e.telephone) : esc(g), k: Site.norme(e.nom + " " + (e.localite || "") + " " + (e.commune || "") + " " + (e.cercle || "") + " " + g), h: "#/ph/o/" + e.id, chemin: e.region ? [e.localite, e.commune, nomRegion(e.region)].filter(Boolean).join(", ") : "Lieu non déterminé" });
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
        case "o": ficheOsm(m[1]); break;
        case "x": pageSansLieu(); break;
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
        '<li>Les pharmacies sont rangées par ordre alphabétique, sans compter le mot « Pharmacie ».</li></ul>' +
        '<h2>OpenStreetMap</h2><p>Les autres lieux viennent d\'' + lien("https://www.openstreetmap.org", "OpenStreetMap") + ', la carte libre et collaborative du monde, remplie par ses utilisateurs : ' + esc(O.source.attribution) + ', ' + lien(O.source.licence_url, "licence ODbL") + '. Données relevées le ' + esc(O.source.releve) + '. Ce n\'est pas une liste officielle, et un lieu fermé peut y rester : appelez avant de vous déplacer.</p>' +
        '<h3>Ce qui a été fait sur ces données</h3><ul>' +
        '<li><b>Le groupe</b> vient seulement du nom, tel qu\'il est écrit : « dépôt » donne les dépôts de médicaments, « pharmacopée » les pharmacopées, « vétérinaire », « Pharmavet » ou « Veto » les pharmacies vétérinaires ; tout le reste est rangé avec les pharmacies.</li>' +
        '<li><b>Le lieu</b> vient de la position sur la carte : la ville la plus proche (10 km autour des grandes villes, 6 km autour des villes moyennes, 15 km autour de Bamako), puis le quartier ou le village le plus proche dont le nom se trouve dans cette commune du découpage 2023. Sans ville proche, un chef-lieu de commune du même nom à moins de 3 km. Quand ce n\'est pas sûr, le lieu est classé « Lieu non déterminé » plutôt que deviné.</li>' +
        '<li><b>Les noms, téléphones et horaires</b> sont recopiés tels quels ; pour les horaires, seules les abréviations anglaises des jours et des mois sont traduites.</li>' +
        '<li><b>Pas repris :</b> ' + O.exclus.sans_nom + ' points sans nom (on ne peut pas les trouver) ; « ' + O.exclus.noms.map(esc).join(" » et « ") + ' », qui ne sont pas des officines ; ' + esc(O.exclus.cabinets_veterinaires) + '.</li>' +
        '<li><b>Doublons :</b> ' + O.doublons_retires.length + ' points portant le même nom à moins de 300 m d\'un autre n\'apparaissent qu\'une fois.</li>' +
        '<li><b>À Bamako,</b> ' + O.deja_dans_la_liste_du_ministere.length + ' points ayant le même nom qu\'une pharmacie de la liste du Ministère ne sont pas répétés : la fiche du Ministère suffit.</li></ul>';
    },
    fichiers: [
      ["data/pharmacies-mali.csv", "Une pharmacie par ligne, avec sa région, son adresse, son téléphone et ses horaires."],
      ["data/pharmacies-mali.json", "Les mêmes pharmacies, avec la source."],
      ["data/pharmacies-osm-mali.csv", "Les lieux d'OpenStreetMap : pharmacies, dépôts, pharmacopées et pharmacies vétérinaires, avec leur commune et leur position. © les contributeurs d'OpenStreetMap, licence ODbL."],
      ["data/pharmacies-osm-mali.json", "Les mêmes lieux, avec la méthode de classement. Licence ODbL."]
    ]
  };
  Site.ajouter(P);
})();
