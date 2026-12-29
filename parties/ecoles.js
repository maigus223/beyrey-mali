/* Partie « Écoles » : nombre d'écoles par académie d'enseignement, par ordre (préscolaire,
   fondamental 1, fondamental 2, secondaire) et par statut (public, privé, communautaire).
   Source : portail du Ministère de l'Éducation nationale (Cellule de Planification et de
   Statistique). Le Ministère ne dit pas de quelle année sont les chiffres. */
(function () {
  "use strict";
  var D = window.ECOLES_MALI, DEC = window.DECOUPAGE_MALI_2023;
  var esc = Site.esc, lien = Site.lien, nb = Site.nb;
  var P, parId = {};

  function nomRegion(code) {
    if (code === "00") return "District de Bamako";
    var r = DEC.regions.filter(function (x) { return x.code === code; })[0];
    return r ? "Région " + Site.de(r.nom) : code;
  }
  function lienRegion(code) { return code === "00" ? "#/d/bamako" : "#/d/r/" + code; }
  function titre(a) { var l = D.noms_longs[a.nom]; return a.nom + (l ? " (" + l + ")" : ""); }
  function total(a) { return a.ordres.reduce(function (s, o) { return s + o.total; }, 0); }

  // Tableau ordre x statut ; si le total du Ministère dépasse la somme des statuts, on le dit
  function tableau(ordres) {
    var h = '<div class="defile"><table class="tableau"><thead><tr><th>Ordre</th><th>Public</th><th>Privé</th><th>Communautaire</th><th>Total donné par le Ministère</th></tr></thead><tbody>';
    var notes = [];
    ordres.forEach(function (o) {
      var somme = o.public + o.prive + o.communautaire;
      h += '<tr><th>' + o.ordre + '</th><td>' + nb(o.public) + '</td><td>' + nb(o.prive) + '</td><td>' + nb(o.communautaire) + '</td><td><b>' + nb(o.total) + '</b>' + (somme !== o.total ? ' *' : '') + '</td></tr>';
      if (somme !== o.total) notes.push(o.ordre + ' : le total (' + nb(o.total) + ') est plus grand que public + privé + communautaire (' + nb(somme) + ') ; ' + nb(o.total - somme) + ' écoles sans statut indiqué.');
    });
    h += '</tbody></table></div>';
    if (notes.length) h += '<p class="aide">* ' + notes.map(esc).join(" ") + '</p>';
    return h;
  }

  function accueilPartie() {
    var h = Site.ariane(P, []) + '<h1>Écoles</h1>' +
      '<p class="aide">Nombre d\'écoles par académie d\'enseignement, relevé le ' + esc(D.source.releve) + ' sur le portail du Ministère. Année des chiffres : ' + esc(D.source.annee) + '.</p>' +
      '<h2>Tout le Mali</h2>' + tableau(D.national) + '<h2>Les ' + D.academies.length + ' académies d\'enseignement</h2><ul class="grille sept">';
    D.academies.forEach(function (a) {
      h += '<li><a class="cadre" href="#/ec/a/' + a.id + '"><span class="titre">' + esc(titre(a)) + '</span><span class="bas"><span>' + (a.region ? esc(nomRegion(a.region)) : "région non indiquée") + '</span><span class="compte">' + nb(total(a)) + ' écoles</span></span></a></li>';
    });
    h += '</ul>';
    Site.montrer(P, h, null);
  }

  function pageAcademie(id) {
    var a = parId[id];
    if (!a) return Site.introuvable();
    var h = Site.ariane(P, [["Académie " + titre(a)]]) + '<h1>Académie ' + esc(titre(a)) + '</h1>' +
      '<p class="aide">' + (a.region ? 'Région selon le Ministère : ' + lien(lienRegion(a.region), esc(nomRegion(a.region))) + '.' : 'Le Ministère n\'indique pas de région pour cette académie.') +
      ' Année des chiffres : ' + esc(D.source.annee) + '.</p>' + tableau(a.ordres) +
      (total(a) === 0 ? '<p class="aide">Le Ministère affiche 0 école pour cette académie.</p>' : '') +
      '<p class="aide source-bas">Source : ' + esc(D.source.auteur) + ', ' + lien(D.source.url, esc(D.source.page)) + ', relevé le ' + esc(D.source.releve) + '.</p>';
    Site.montrer(P, h, "Académie " + titre(a));
  }

  P = {
    id: "ec", domaine: "education", menu: "Écoles", nom: "Écoles", court: "Écoles",
    bandeau: "nombre d'écoles par académie, portail du Ministère de l'Éducation nationale, relevé le " + D.source.releve + ".",
    resume: "Nombre d'écoles dans chaque académie d'enseignement : préscolaire, fondamental, secondaire ; public, privé, communautaire.",
    sourceCourte: "Ministère de l'Éducation nationale",
    preparer: function () { D.academies.forEach(function (a) { parId[a.id] = a; }); },
    indexer: function (ajout) {
      D.academies.forEach(function (a) {
        ajout({ nom: "Académie " + titre(a), info: nb(total(a)) + " écoles", k: Site.norme("academie " + a.nom + " " + (D.noms_longs[a.nom] || "")), h: "#/ec/a/" + a.id, chemin: a.region ? nomRegion(a.region) : "Académie d'enseignement" });
      });
    },
    route: function (m) {
      switch (m[0]) {
        case undefined: case "": accueilPartie(); break;
        case "a": pageAcademie(m[1]); break;
        default: Site.introuvable();
      }
    },
    resumeLien: function () { return ""; },
    source: function () {
      return '<p>Les chiffres viennent de la page « ' + lien(D.source.url, esc(D.source.page)) + ' » du portail du ' + esc(D.source.auteur) + ', relevée le ' + esc(D.source.releve) + '. Le Ministère ne précise pas l\'année de ces chiffres. Ce sont des nombres d\'écoles, pas d\'élèves.</p>' +
        '<h2>Ce qui a été fait sur les chiffres</h2><ul>' +
        '<li>Les chiffres et les noms des académies sont recopiés tels quels. Les sigles du Ministère sont écrits en toutes lettres : PU = public, PR = privé, COM = communautaire.</li>' +
        '<li>« BKO-RD » et « BKO-RG » sont les deux académies de Bamako, rive droite et rive gauche du fleuve.</li>' +
        '<li>Pour le secondaire, dans cinq académies (BKO-RD, BKO-RG, GAO, KALABANCORO, KATI) et pour tout le Mali, le total donné par le Ministère est plus grand que la somme public + privé + communautaire. Le site montre les deux chiffres et l\'écart.</li>' +
        '<li>Le Ministère affiche 0 école pour les académies BASSIKOUNOU et EXTERIEUR, et n\'indique pas de région pour EXTERIEUR.</li>' +
        '<li>Les dates d\'examens 2026-2027 seront ajoutées quand le Ministère les publiera.</li></ul>';
    },
    fichiers: [
      ["data/ecoles-mali.csv", "Une ligne par académie et par ordre d'enseignement, avec le nombre d'écoles publiques, privées et communautaires."],
      ["data/ecoles-mali.json", "Les mêmes chiffres, avec les totaux pour tout le Mali et la source."]
    ]
  };
  Site.ajouter(P);
})();
