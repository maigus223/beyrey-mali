/* Partie « Population » : population de chaque localité (hommes, femmes, total, milieu).
   Source : Répertoire des localités du Mali en 2023, RGPH5, INSTAT, janvier 2026.
   Pour une nouvelle édition : remplacer data/population-mali.js, l'année se met à jour seule. */
(function () {
  "use strict";
  var D = window.POPULATION_MALI;
  var esc = Site.esc, norme = Site.norme, nb = Site.nb, pluriel = Site.pluriel, lien = Site.lien, de = Site.de;
  var A = D.annee, P;
  function hab(n) { return nb(n) + " hab."; }
  function nomR(R) { return R.bamako ? R.nom : "Région " + de(R.nom); }
  function nomC(C) { return "Cercle " + de(C.nom); }
  function nomK(K, R) { return R.bamako ? K.nom.charAt(0) + K.nom.slice(1).toLowerCase() : "Commune " + de(K.nom); }
  function milieu(ur) { return ur === "U" ? "urbain" : ur === "R" ? "rural" : ""; }

  function ariane(parts) { return Site.ariane(P, parts); }
  function montrer(html, titre) { Site.montrer(P, html, titre); }
  function introuvable() { Site.introuvable(); }
  function cadre(h, titre, pop, droite, classe) {
    return '<li><a class="cadre' + (classe ? " " + classe : "") + '" href="' + h + '"><span class="titre">' + titre + '</span>' +
      '<span class="bas"><span class="pop">' + nb(pop) + '</span><span>' + droite + '</span></span></a></li>';
  }
  function grandChiffre(o, quoi) {
    return '<div class="grand"><div class="total"><small>Population en ' + A + (quoi ? " - " + quoi : "") + '</small>' + nb(o.t) + ' habitants</div>' +
      '<div class="detail">' + nb(o.h) + ' hommes · ' + nb(o.f) + ' femmes</div></div>';
  }

  function indexer(ajout) {
    D.regions.forEach(function (R, i) {
      R.id = String(i);
      R.cercles.forEach(function (C, j) {
        C.id = i + "." + j; C.region = R;
        if (!R.bamako) ajout({ nom: nomC(C), info: nb(C.t) + ' hab.', k: norme(C.nom), h: "#/p/c/" + C.id, chemin: nomR(R) });
        C.communes.forEach(function (K, k) {
          K.id = C.id + "." + k; K.cercle = C;
          var cheminK = R.bamako ? R.nom : nomC(C) + ", " + nomR(R);
          ajout({ nom: nomK(K, R), info: nb(K.t) + ' hab.', k: norme(K.nom), h: "#/p/k/" + K.id, chemin: cheminK });
          K.localites.forEach(function (L, n) {
            L.id = K.id + "." + n; L.commune = K;
            ajout({ nom: L.nom, info: nb(L.t) + ' hab.', k: norme(L.nom), h: "#/p/l/" + L.id, chemin: nomK(K, R) + ", " + cheminK });
          });
        });
      });
      ajout({ nom: nomR(R), info: nb(R.t) + ' hab.', k: norme(R.nom), h: "#/p/r/" + R.id, chemin: "" });
    });
  }
  function trouver(id) {
    var p = String(id || "").split(".").map(Number), o = {};
    o.R = D.regions[p[0]];
    if (o.R && p.length > 1) o.C = o.R.cercles[p[1]];
    if (o.C && p.length > 2) o.K = o.C.communes[p[2]];
    if (o.K && p.length > 3) o.L = o.K.localites[p[3]];
    return o;
  }

  /* ---------- pages ---------- */
  function accueilPartie() {
    // totaux nationaux tels que publiés par l'INSTAT (ligne « MALI » du répertoire)
    var t = D.mali.t, h = D.mali.h, f = D.mali.f, n = D.mali.n;
    var html = '<div class="tete"><h1>Le Mali compte ' + nb(t) + ' habitants en ' + A + '</h1>' +
      '<p class="chiffres"><span>' + nb(h) + ' hommes</span><span>' + nb(f) + ' femmes</span><span>' + nb(n) + ' villages, fractions et quartiers</span></p></div><ul class="grille">';
    var liste = D.regions.slice().sort(function (a, b) { return (b.bamako ? 1 : 0) - (a.bamako ? 1 : 0); });
    liste.forEach(function (R) {
      html += cadre("#/p/r/" + R.id, esc(R.bamako ? R.nom : R.nom), R.t, pluriel(R.n, "localité", "localités"), R.bamako ? "capitale" : "");
    });
    montrer(html + "</ul>");
  }

  function pageRegion(id) {
    var o = trouver(id), R = o.R;
    if (!R || o.C) return introuvable();
    if (R.bamako) return pageCercle(R.id + ".0");
    var h = ariane([[nomR(R)]]) + '<div class="tete"><h1>' + esc(nomR(R)) + '</h1></div>' + grandChiffre(R) +
      '<ul class="grille">';
    R.cercles.forEach(function (C) { h += cadre("#/p/c/" + C.id, esc(nomC(C)), C.t, pluriel(C.communes.length, "commune", "communes")); });
    montrer(h + "</ul>", nomR(R));
  }

  function pageCercle(id) {
    var o = trouver(id), C = o.C, R = o.R;
    if (!C || o.K) return introuvable();
    var titre = R.bamako ? R.nom : nomC(C), src = R.bamako ? R : C;
    var h = ariane(R.bamako ? [[R.nom]] : [[nomR(R), "#/p/r/" + R.id], [titre]]) +
      '<div class="tete"><h1>' + esc(titre) + '</h1></div>' + grandChiffre(src) +
      '<ul class="grille' + (C.communes.length > 20 ? " dense" : "") + '">';
    C.communes.forEach(function (K) {
      h += cadre("#/p/k/" + K.id, esc(R.bamako ? nomK(K, R) : K.nom) + (K.ur === "U" ? ' <span class="etiquette">urbaine</span>' : ""), K.t, pluriel(K.localites.length, "localité", "localités"));
    });
    montrer(h + "</ul>", titre);
  }

  function cadresLoc(K, ici) {
    var dense = K.localites.length > 20;
    return '<ul class="grille' + (dense ? " dense" : "") + '">' + K.localites.map(function (L) {
      return '<li><a class="cadre' + (L === ici ? ' ici" aria-current="page' : '') + '" href="#/p/l/' + L.id + '"><span class="titre">' + esc(L.nom) + '</span>' +
        '<span class="bas"><span class="pop">' + nb(L.t) + '</span><span>' + milieu(L.ur) + '</span></span></a></li>';
    }).join("") + "</ul>";
  }

  function pageCommune(id) {
    var o = trouver(id), K = o.K, C = o.C, R = o.R;
    if (!K || o.L) return introuvable();
    var titre = nomK(K, R);
    var parts = R.bamako ? [[R.nom, "#/p/r/" + R.id], [titre]] : [[nomR(R), "#/p/r/" + R.id], [nomC(C), "#/p/c/" + C.id], [titre]];
    var h = ariane(parts) + '<div class="tete"><h1>' + esc(titre) + '</h1>' +
      '<p class="chiffres">' + (R.bamako ? "<span>" + esc(R.nom) + "</span>" : "<span>" + esc(nomC(C)) + "</span><span>" + esc(nomR(R)) + "</span>") +
      (K.ur ? "<span>milieu " + milieu(K.ur) + "</span>" : "") + '</p></div>' + grandChiffre(K) +
      (K.note ? '<div class="a-savoir"><b>À savoir</b> : ' + esc(K.note) + '</div>' : "") +
      '<h2>Les ' + pluriel(K.localites.length, "localité", "localités") + '</h2>' + cadresLoc(K, null);
    montrer(h, titre);
  }

  function pageLoc(id) {
    var o = trouver(id), L = o.L, K = o.K, C = o.C, R = o.R;
    if (!L) return introuvable();
    var kNom = nomK(K, R);
    var parts = R.bamako ? [[R.nom, "#/p/r/" + R.id], [kNom, "#/p/k/" + K.id], [L.nom]] : [[nomR(R), "#/p/r/" + R.id], [nomC(C), "#/p/c/" + C.id], [kNom, "#/p/k/" + K.id], [L.nom]];
    var fiche = '<dl class="fiche">';
    if (R.bamako) {
      fiche += '<dt>Arrondissement</dt><dd>' + lien("#/p/k/" + K.id, esc(kNom)) + '</dd><dt>District</dt><dd>' + lien("#/p/r/" + R.id, esc(R.nom)) + '</dd>';
    } else {
      fiche += '<dt>Commune</dt><dd>' + lien("#/p/k/" + K.id, esc(K.nom)) + '</dd>' +
        '<dt>Arrondissement</dt><dd>' + (L.arr ? "Arrondissement " + esc(de(L.arr)) + " (selon la loi n°2023-006)" : "non indiqué : le répertoire de l'INSTAT ne le donne pas, et ce nom n'a pas été retrouvé tel quel dans la loi n°2023-006") + '</dd>' +
        '<dt>Cercle</dt><dd>' + lien("#/p/c/" + C.id, esc(C.nom)) + '</dd>' +
        '<dt>Région</dt><dd>' + lien("#/p/r/" + R.id, esc(R.nom)) + '</dd>';
    }
    fiche += (L.ur ? '<dt>Milieu</dt><dd>' + milieu(L.ur) + '</dd>' : "") +
      '<dt>Année des chiffres</dt><dd>' + A + ' (estimation de l\'INSTAT publiée en ' + esc(D.publication) + ')</dd></dl>';
    var codeD = Site.LIENS.p2d[L.id];
    var dP = Site.partie("d"), cpP = Site.partie("cp");
    var autres = Site.ailleurs([
      dP ? (codeD ? dP.resumeLien(codeD) : Site.etiquette("d") + " Code administratif : non relié de façon sûre - " + lien(Site.chercherNom(L.nom), "chercher « " + esc(L.nom) + " »")) : "",
      cpP ? ((codeD && cpP.resumeLien(codeD)) || Site.etiquette("cp") + " Code postal : non relié de façon sûre - " + lien(Site.chercherNom(L.nom), "chercher « " + esc(L.nom) + " »")) : ""
    ]);
    var h = ariane(parts) + '<div class="tete"><h1>' + esc(L.nom) + '</h1></div>' + grandChiffre(L) + fiche + autres +
      '<h2>Les ' + pluriel(K.localites.length, "localité", "localités") + ' de la ' + esc(kNom.charAt(0).toLowerCase() + kNom.slice(1)) + '</h2>' + cadresLoc(K, L);
    montrer(h, L.nom);
  }


  P = {
    id: "p", nom: "Population", court: "Population",
    bandeau: "estimations pour l'année " + A + ", INSTAT, Répertoire des localités (RGPH5), publié en " + D.publication + ".",
    resume: "La population de chaque village, fraction et quartier : hommes, femmes, total, urbain ou rural (année " + A + ").",
    sourceCourte: "INSTAT, RGPH5, publié en " + D.publication,
    preparer: function () {},
    indexer: function (ajout) { indexer(ajout); },
    route: function (m) {
      switch (m[0]) {
        case undefined: case "": accueilPartie(); break;
        case "r": pageRegion(m[1]); break;
        case "c": pageCercle(m[1]); break;
        case "k": pageCommune(m[1]); break;
        case "l": pageLoc(m[1]); break;
        default: introuvable();
      }
    },
    // ligne affichée sur la fiche d'une localité de la partie Découpage (code administratif)
    resumeLien: function (codeD) {
      var id = Site.LIENS.d2p[codeD];
      if (!id) return "";
      var L = trouver(id).L;
      return Site.etiquette("p") + " Population en " + A + " : " + lien("#/p/l/" + id, "<b>" + nb(L.t) + " habitants</b>") + " (" + nb(L.h) + " hommes, " + nb(L.f) + " femmes)";
    },
    source: function () {
      return '<p>Toutes les populations viennent du <b>Répertoire des localités du Mali en ' + A + ' (villages, fractions et quartiers)</b>, publié en ' + esc(D.publication) +
      ' par l\'Institut National de la Statistique (INSTAT) et son Bureau Central du Recensement, à partir du 5e Recensement Général de la Population et de l\'Habitat (RGPH5, 2022).</p>' +
      '<h2>Ce qu\'il faut savoir</h2><ul>' +
      '<li>Ce sont des <b>estimations pour l\'année ' + A + '</b>, calculées par l\'INSTAT avec les projections de la Direction Nationale de la Population. Elles changent d\'une édition à l\'autre.</li>' +
      '<li>Le répertoire précise que les petits écarts entre la somme des localités et le total d\'une commune viennent des arrondis : ce ne sont pas des erreurs.</li>' +
      '<li>Une localité créée après le recensement de 2022 et absente du répertoire est comptée avec sa localité d\'origine.</li>' +
      '<li>Toutes les localités d\'une même commune ont le même milieu (urbain ou rural), celui de la commune.</li>' +
      '<li>Le répertoire annonce ' + nb(D.mali.n) + ' localités au total, mais en liste deux de moins : les communes de Dialafara et de Massigui annoncent chacune une localité de plus que leur liste. Leurs totaux de population, eux, correspondent. Ces deux communes portent une note.</li></ul>' +
      '<h2>Comment le répertoire a été recopié</h2><ul>' +
      '<li>Les noms et les chiffres sont recopiés exactement comme dans le répertoire.</li>' +
      '<li>Chaque total a été recalculé : pour chaque commune, chaque cercle et chaque région, la somme des parties correspond au total publié, à l\'arrondi près.</li>' +
      '<li>L\'arrondissement n\'est pas donné par le répertoire. Il est ajouté seulement quand le nom de la localité se retrouve exactement, dans la même commune, dans la loi n°2023-006 du 13 mars 2023.</li></ul>';
    },
    fichiers: [
      ["data/population-mali.csv", "Une ligne par localité : hommes, femmes, total, milieu, commune, arrondissement, cercle, région, année."],
      ["data/population-mali.json", "L'arbre région › cercle › commune › localité avec tous les totaux."]
    ]
  };
  Site.POP_TROUVER = trouver;
  Site.ajouter(P);
})();
