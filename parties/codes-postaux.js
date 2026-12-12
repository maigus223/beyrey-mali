/* Partie « Codes postaux » : le code postal de chaque localité, commune par commune,
   selon l'ancien découpage (avant 2023). Source : fichier de Mahamadou Issiaka MAIGA, d'après codepostalmonde.com. */
(function () {
  "use strict";
  var D = window.CODES_POSTAUX_MALI;
  var esc = Site.esc, norme = Site.norme, nb = Site.nb, pluriel = Site.pluriel, lien = Site.lien;
  var P;
  function ariane(parts) { return Site.ariane(P, parts); }
  function montrer(h, t) { Site.montrer(P, h, t); }
  function introuvable() { Site.introuvable(); }
  function timbre(code) {
    return code ? '<span class="timbre">' + code + '</span>' : '<span class="timbre vide">sans code</span>';
  }
  // « Commune 1 » à Bamako reste « Commune 1 », sinon « Commune de X »
  function nomK(K) { return /^commune\b/i.test(K.nom) ? K.nom : "Commune de " + K.nom; }
  function codeDe(K, L) { return L && "code" in L ? L.code : K.code; }


  function trouver(id) {
    var p = String(id || "").split(".").map(Number), R = D.regions[p[0]];
    if (!R) return {};
    var C = p.length > 1 ? R.cercles[p[1]] : null;
    var K = C && p.length > 2 ? C.communes[p[2]] : null;
    return { R: R, C: C, K: K };
  }
  // Code administratif et population de la même localité, seulement quand le lien est sûr
  function ailleursCP(id, L) {
    var codeD = Site.LIENS.cp2d[id], dP = Site.partie("d"), pP = Site.partie("p"), lignes = [];
    if (dP) lignes.push(codeD ? dP.resumeLien(codeD) : Site.etiquette("d") + " Code administratif : non relié de façon sûre - " + lien(Site.chercherNom(L.nom), "chercher « " + esc(L.nom) + " »"));
    if (pP) lignes.push((codeD && pP.resumeLien(codeD)) || Site.etiquette("p") + " Population : non reliée de façon sûre - " + lien(Site.chercherNom(L.nom), "chercher « " + esc(L.nom) + " »"));
    return Site.ailleurs(lignes);
  }
  function indexer(ajout) {
    D.regions.forEach(function (R, i) {
      R.id = String(i); R.nbLoc = 0; R.nbCom = 0;
      R.cercles.forEach(function (C, j) {
        C.id = i + "." + j; C.region = R; C.nbLoc = 0;
        R.nbCom += C.communes.length;
        C.communes.forEach(function (K, k) {
          K.id = C.id + "." + k; K.cercle = C;
          var chemin = R.bamako ? R.nom : "Cercle de " + C.nom + ", " + R.nom;
          ajout({ nom: nomK(K), code: K.code || "", info: timbre(K.code), k: norme(K.nom), h: "#/cp/k/" + K.id, chemin: chemin, commune: true });
          K.localites.forEach(function (L, n) {
            ajout({ nom: L.nom, code: codeDe(K, L) || "", info: timbre(codeDe(K, L)), k: norme(L.nom), h: "#/cp/k/" + K.id + "/" + n, chemin: nomK(K) + ", " + chemin });
          });
          C.nbLoc += K.localites.length;
        });
        R.nbLoc += C.nbLoc;
      });
    });
  }
  function trouver(id) {
    var p = String(id || "").split(".").map(Number), R = D.regions[p[0]];
    if (!R) return {};
    var C = p.length > 1 ? R.cercles[p[1]] : null;
    var K = C && p.length > 2 ? C.communes[p[2]] : null;
    return { R: R, C: C, K: K };
  }

  function cadre(h, titre, gauche, droite, classe) {
    return '<li><a class="cadre' + (classe ? " " + classe : "") + '" href="' + h + '"><span class="titre">' + titre + '</span>' +
      '<span class="bas"><span>' + gauche + '</span><span>' + droite + '</span></span></a></li>';
  }

  /* ---------- pages ---------- */
  function accueilPartie() {
    var nbK = 0, nbL = 0, nbC = 0;
    D.regions.forEach(function (R) { nbK += R.nbCom; nbL += R.nbLoc; if (!R.bamako) nbC += R.cercles.length; });
    var h = '<div class="tete"><h1>Trouver un code postal au Mali</h1>' +
      '<p class="chiffres"><span><b>' + nb(nbK) + '</b> communes</span><span><b>' + nb(nbL) + '</b> villages, fractions et quartiers</span><span>un code postal par commune</span></p></div>' +
      '<ul class="grille">';
    D.regions.forEach(function (R) {
      h += cadre("#/cp/r/" + R.id, esc(R.nom), R.bamako ? pluriel(R.nbCom, "commune", "communes") : pluriel(R.cercles.length, "cercle", "cercles"),
        pluriel(R.nbLoc, "localité", "localités"), R.bamako ? "bamako" : "");
    });
    montrer(h + "</ul>");
  }

  function pageRegion(id) {
    var t = trouver(id), R = t.R;
    if (!R || t.C) return introuvable();
    if (R.bamako) return pageCercle(R.id + ".0", true);
    var h = ariane([[R.nom]]) + '<div class="tete"><h1>' + esc(R.nom) + '</h1>' +
      '<p class="chiffres"><span>' + pluriel(R.cercles.length, "cercle", "cercles") + '</span><span>' + pluriel(R.nbCom, "commune", "communes") +
      '</span><span>' + pluriel(R.nbLoc, "localité", "localités") + '</span></p></div><ul class="grille">';
    R.cercles.forEach(function (C) {
      h += cadre("#/cp/c/" + C.id, "Cercle de " + esc(C.nom), pluriel(C.communes.length, "commune", "communes"), pluriel(C.nbLoc, "localité", "localités"));
    });
    montrer(h + "</ul>", R.nom);
  }

  function pageCercle(id, bamako) {
    var t = trouver(id), C = t.C, R = t.R;
    if (!C || t.K) return introuvable();
    var titre = R.bamako ? R.nom : "Cercle de " + C.nom;
    var h = ariane(R.bamako ? [[R.nom]] : [[R.nom, "#/cp/r/" + R.id], [titre]]) +
      '<div class="tete"><h1>' + esc(titre) + '</h1>' +
      '<p class="chiffres"><span>' + pluriel(C.communes.length, "commune", "communes") + '</span><span>' + pluriel(C.nbLoc, "localité", "localités") + '</span></p></div>' +
      '<ul class="grille' + (C.communes.length > 20 ? ' dense' : '') + '">';
    C.communes.forEach(function (K) {
      h += cadre("#/cp/k/" + K.id, esc(K.nom), timbre(K.code), pluriel(K.localites.length, "localité", "localités"));
    });
    montrer(h + "</ul>", titre);
  }

  function pageCommune(id, n) {
    var t = trouver(id), K = t.K, C = t.C, R = t.R;
    if (!K) return introuvable();
    var ici = n !== undefined ? K.localites[Number(n)] : null;
    var parts = R.bamako ? [[R.nom, "#/cp/r/" + R.id]] : [[R.nom, "#/cp/r/" + R.id], ["Cercle de " + C.nom, "#/cp/c/" + C.id]];
    parts.push(ici ? [nomK(K), "#/cp/k/" + K.id] : [nomK(K)]);
    if (ici) parts.push([ici.nom]);
    var code = codeDe(K, ici);
    var notes = [];
    if (K.note) notes.push(K.note);
    if (!K.code) notes.push("Le fichier source ne donne pas de code postal pour cette commune.");
    else if (ici && !code) notes.push("Le fichier source ne donne pas de code postal pour " + ici.nom + ".");
    var h = ariane(parts) +
      '<div class="tete"><h1>' + esc(ici ? ici.nom : nomK(K)) + '</h1>' +
      '<p class="chiffres">' + (ici ? '<span>' + esc(nomK(K)) + '</span>' : "") +
      (R.bamako ? "" : '<span>Cercle de ' + esc(C.nom) + '</span>') + '<span>' + esc(R.nom) + '</span></p></div>' +
      '<div class="grand-timbre">' + timbre(code) +
      (code ? Site.boutonCopier(code, "code postal") : "") +
      '<span>' + (ici ? "Code postal de " + esc(ici.nom) : "Code postal de toutes les localités de la commune") + '</span></div>' +
      (notes.length ? '<div class="a-savoir"><b>À savoir</b><ul>' + notes.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul></div>" : "") +
      (ici ? ailleursCP(K.id + "." + n, ici) : "") +
      '<h2>Les ' + pluriel(K.localites.length, "localité", "localités") + ' de la ' + esc(nomK(K).charAt(0).toLowerCase() + nomK(K).slice(1)) + '</h2><ul class="grille serree">';
    K.localites.forEach(function (L, i) {
      var c = codeDe(K, L);
      h += '<li><a class="cadre' + (L === ici ? ' ici" aria-current="page' : '') + '" href="#/cp/k/' + K.id + "/" + i + '"><span class="titre">' + esc(L.nom) + '</span>' +
        (c !== K.code ? timbre(c) : "") + '</a></li>';
    });
    montrer(h + "</ul>", ici ? ici.nom : nomK(K));
  }


  P = {
    id: "cp", nom: "Codes postaux", court: "Code postal",
    bandeau: "répartition selon l'ancien découpage administratif (avant 2023).",
    resume: "Le code postal de chaque village, fraction et quartier, commune par commune (ancien découpage).",
    sourceCourte: "D'après codepostalmonde.com",
    preparer: function () {},
    indexer: function (ajout) { indexer(ajout); },
    route: function (m) {
      switch (m[0]) {
        case undefined: case "": accueilPartie(); break;
        case "r": pageRegion(m[1]); break;
        case "c": pageCercle(m[1]); break;
        case "k": pageCommune(m[1], m[2]); break;
        default: introuvable();
      }
    },
    // ligne affichée sur les fiches des autres parties (à partir du code administratif)
    resumeLien: function (codeD) {
      var id = Site.LIENS.d2cp[codeD];
      if (!id) return "";
      var p = id.split("."), t = trouver(p.slice(0, 3).join(".")), L = t.K.localites[Number(p[3])];
      var c = codeDe(t.K, L);
      return Site.etiquette("cp") + " Code postal : " + lien("#/cp/k/" + p.slice(0, 3).join(".") + "/" + p[3], c ? timbre(c) : "sans code") + " (commune de " + esc(t.K.nom) + ", ancien découpage)";
    },
    source: function () {
      var cor = (D.corrections || []).map(function (x) { return "<li>« " + esc(x[0]) + " » est affiché « " + esc(x[1]) + " »</li>"; }).join("");
      return '<p>Les codes postaux ont été relevés sur le site ' + lien("https://www.codepostalmonde.com/mali/", "codepostalmonde.com") +
      ', puis enregistrés et classés par Mahamadou Issiaka MAIGA. Ce n\'est pas une publication officielle de l\'Office National des Postes (ONP).</p>' +
      '<h2>Comment lire un code</h2><ul>' +
      '<li>Toutes les localités d\'une même commune ont le même code postal à 5 chiffres.</li>' +
      '<li>Le premier chiffre indique la région : 1 Kayes, 2 Koulikoro, 3 Sikasso, 4 Ségou, 5 Mopti, 6 Tombouctou, 7 Gao, 8 Kidal, 9 Bamako.</li>' +
      '<li>La répartition suit l\'ancien découpage administratif, d\'avant la réorganisation de 2023. Un village peut donc se trouver ici dans une région ou un cercle qui a changé depuis.</li></ul>' +
      '<h2>Ce qui a été fait sur le fichier</h2><ul>' +
      '<li>Les noms sont écrits exactement comme dans le fichier source.</li>' +
      (cor ? '<li>Seule exception : dans quelques noms, le code avait été collé au nom par erreur de saisie. Le code reste dans sa colonne, et le nom est affiché sans lui :<ul>' + cor + '</ul></li>' : "") +
      '<li>Quand le fichier ne donne pas de code, le site l\'indique (« sans code ») et n\'en invente aucun.</li></ul>';
    },
    fichiers: [
      ["data/codes-postaux-mali.csv", "Une ligne par localité, avec son code postal, sa commune, son cercle et sa région (ancien découpage)."],
      ["data/codes-postaux-mali.json", "L'arbre région › cercle › commune › localité."]
    ]
  };
  Site.ajouter(P);
})();
