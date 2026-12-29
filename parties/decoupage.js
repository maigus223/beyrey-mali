/* Partie « Découpage 2023 » : régions, cercles, communes, villages, fractions et quartiers
   avec leur code administratif. Sources : lois n°2023-005, 2023-006 et 2023-007 du 13 mars 2023. */
(function () {
  "use strict";
  var D = window.DECOUPAGE_MALI_2023;
  var esc = Site.esc, norme = Site.norme, nb = Site.nb, pluriel = Site.pluriel, lien = Site.lien, de = Site.de;
  var regions = {}, cercles = {}, communes = {}, locs = {}, bArr = {}, quartiers = {};
  var P;
  function montrer(h, t) { Site.montrer(P, h, t); }
  function ariane(parts) { return Site.ariane(P, parts); }
  function introuvable() { Site.introuvable(); }
  function nomCommune(K) { return "Commune " + (K.statut ? K.statut + " " : "") + de(K.nom); }
  function cadre(h, titre, num, compte, classe) {
    return '<li><a class="cadre' + (classe ? " " + classe : "") + '" href="' + h + '"><span class="titre">' + titre + '</span>' +
      '<span class="bas"><span class="num">' + num + '</span><span class="compte">' + compte + '</span></span></a></li>';
  }
  // Population et code postal de la même localité, seulement quand le lien est sûr
  function ailleursLoc(L) {
    var pop = Site.partie("p"), cp = Site.partie("cp"), lignes = [];
    if (pop) lignes.push(pop.resumeLien(L.code) || Site.etiquette("p") + " Population : non reliée de façon sûre - " + lien(Site.chercherNom(L.nom), "chercher « " + esc(L.nom) + " »"));
    if (cp) lignes.push(cp.resumeLien(L.code) || Site.etiquette("cp") + " Code postal : non relié de façon sûre - " + lien(Site.chercherNom(L.nom), "chercher « " + esc(L.nom) + " »"));
    return Site.ailleurs(lignes);
  }
  Site.D_TROUVER = function (code) { return locs[code] || quartiers[code] || null; };

  function indexer(tout) {
    tout.push({ type: "", nom: "District de Bamako", code: "00", k: norme("District de Bamako"), h: "#/d/bamako", chemin: "la capitale" });
    D.bamako.arrondissements.forEach(function (A) {
      bArr[A.code] = A;
      tout.push({ type: "", nom: A.nom, code: "00" + A.code, k: norme(A.nom + " Bamako"), h: "#/d/b/" + A.code, chemin: "District de Bamako" });
      A.quartiers.forEach(function (Q) {
        Q.arr = A; quartiers[Q.code] = Q;
        tout.push({ type: "", nom: Q.nom, code: Q.code, k: norme(Q.nom), h: "#/d/q/" + Q.code, chemin: A.nom + ", District de Bamako" });
      });
    });
    D.regions.forEach(function (R) {
      R.nbLoc = 0; R.nbCom = 0;
      regions[R.code] = R;
      tout.push({ type: "Région", nom: "Région de " + R.nom, code: R.code, k: norme(R.nom), h: "#/d/r/" + R.code, chemin: "" });
      R.cercles.forEach(function (C) {
        C.region = R; C.nbLoc = 0;
        cercles[C.code] = C;
        R.nbCom += C.communes.length;
        tout.push({ type: "Cercle", nom: "Cercle " + de(C.nom), code: C.code, k: norme(C.nom), h: "#/d/c/" + C.code, chemin: "Région de " + R.nom });
        C.communes.forEach(function (K) {
          K.cercle = C;
          communes[K.code] = K;
          tout.push({ type: "", nom: nomCommune(K), code: K.code, k: norme(K.nom), h: "#/d/k/" + K.code, chemin: "Cercle de " + C.nom + ", région de " + R.nom });
          K.localites.forEach(function (L) {
            L.commune = K;
            locs[L.code] = L;
            tout.push({ type: "", nom: L.nom, code: L.code, k: norme(L.nom), h: "#/d/l/" + L.code, chemin: nomCommune(K) + ", cercle de " + C.nom + ", région de " + R.nom });
          });
          C.nbLoc += K.localites.length;
        });
        R.nbLoc += C.nbLoc;
      });
    });
  }

  /* ---------- pages ---------- */
  function accueilPartie() {
    var nbC = 0, nbK = 0, nbL = 0;
    D.regions.forEach(function (R) { nbC += R.cercles.length; nbK += R.nbCom; nbL += R.nbLoc; });
    var h = '<div class="tete"><h1>Le Mali, région par région</h1>' +
      '<p class="chiffres"><span>la capitale</span><span><b>19</b> régions</span><span><b>' + nbC + '</b> cercles</span><span><b>' +
      nb(nbK) + '</b> communes</span><span><b>' + nb(nbL) + '</b> villages, fractions et quartiers</span></p></div>' +
      '<ul class="grille">' +
      cadre("#/d/bamako", "District de Bamako", "00", "7 arrondissements<br>102 quartiers", "capitale");
    D.regions.forEach(function (R) {
      h += cadre("#/d/r/" + R.code, esc(R.nom), R.code, pluriel(R.cercles.length, "cercle", "cercles"));
    });
    montrer(h + "</ul>" + carteRegions());
  }

  /* Carte des régions : l'image de l'INSTAT, sans retouche. Seuls les noms déjà imprimés
     sur la carte deviennent cliquables (positions en pixels de l'image de 1385 x 981). */
  var CARTE = [
    ["TAOUDENI", "09", 815, 259], ["KIDAL", "08", 1075, 385], ["GAO", "07", 1012, 539], ["MENAKA", "10", 1195, 534],
    ["TOMBOUCTOU", "06", 808, 562], ["MOPTI", "05", 733, 646], ["DOUENTZA", "18", 869, 638], ["BANDIAGARA", "19", 816, 678],
    ["NARA", "14", 560, 652], ["NIORO", "11", 450, 659], ["KAYES", "01", 344, 690], ["SEGOU", "04", 649, 700],
    ["KOULIKORO", "02", 541, 733], ["KITA", "12", 441, 751], ["SAN", "17", 713, 745], ["BAMAKO", "00", 541, 770],
    ["DIOILA", "13", 590, 800], ["KOUTIALA", "16", 682, 800], ["BOUGOUNI", "15", 536, 850], ["SIKASSO", "03", 645, 853],
    ["BAMAKO", "00", 161, 211]
  ];
  function carteRegions() {
    var h = '<h2>Carte des régions</h2><p class="aide">Cliquez sur le nom d\'une région pour ouvrir sa page.</p>' +
      '<div class="carte"><img src="img/carte-regions-instat.jpg" width="1385" height="981" alt="Carte des régions administratives du Mali (INSTAT, novembre 2024)">';
    CARTE.forEach(function (c) {
      var w = c[0].length * 11 + 14, ht = 24;
      var dest = c[1] === "00" ? "#/d/bamako" : "#/d/r/" + c[1];
      var nom = c[1] === "00" ? "District de Bamako" : "Région " + de(D.regions.filter(function (R) { return R.code === c[1]; })[0].nom);
      h += '<a class="zone" href="' + dest + '" title="' + esc(nom) + '" aria-label="' + esc(nom) + '" style="left:' + ((c[2] - w / 2) / 13.85).toFixed(2) + '%;top:' + ((c[3] - ht / 2) / 9.81).toFixed(2) + '%;width:' + (w / 13.85).toFixed(2) + '%;height:' + (ht / 9.81).toFixed(2) + '%"></a>';
    });
    return h + '</div><p class="aide source-bas">Source : INSTAT-Mali, « Carte des régions administratives du Mali », réalisation novembre 2024, dans le Répertoire des localités du Mali en 2023 (RGPH5), page 2. Carte reproduite sans retouche.</p>';
  }

  function pageBamako() {
    var nq = 0;
    D.bamako.arrondissements.forEach(function (A) { nq += A.quartiers.length; });
    var h = ariane([["District de Bamako"]]) +
      '<div class="tete"><h1>District de Bamako</h1>' +
      '<p class="chiffres"><span>Code administratif <b class="code">00</b></span><span>la capitale</span><span><b>7</b> arrondissements</span><span><b>' + nq + '</b> quartiers</span></p></div>' +
      '<ul class="grille large">';
    D.bamako.arrondissements.forEach(function (A) {
      h += cadre("#/d/b/" + A.code, A.nom, "00" + A.code, pluriel(A.quartiers.length, "quartier", "quartiers"));
    });
    h += '</ul><div class="deux texte-court">' +
      '<div><h2>Ce que dit la loi n°2023-005</h2><ul>' +
      '<li>Le District de Bamako est à la fois une circonscription administrative, comparable à une région, et une collectivité territoriale (article 1).</li>' +
      '<li>Il compte sept arrondissements (article 3), chacun avec un Représentant de l\'État à sa tête.</li>' +
      '<li>Pour la collectivité, l\'arrondissement est une Délégation du District, dirigée par un Délégué du District, sans personnalité morale ni autonomie financière (articles 4 et 5). Il est composé de quartiers et/ou de villages.</li>' +
      '</ul></div>' +
      '<div><h2>Les codes</h2><ul>' +
      '<li>Le District porte le code 00. Un arrondissement porte 00 suivi de son numéro, par exemple 0003 pour le Troisième Arrondissement (article 6).</li>' +
      '<li>Un quartier porte le code du District, puis celui de l\'arrondissement, puis son propre numéro : 00010002 pour BANCONI (article 6 et annexe).</li>' +
      '<li>La liste des quartiers vient de l\'annexe de la loi. Elle est mise à jour chaque année dans un répertoire tenu par le Représentant de l\'État (article 7).</li>' +
      '</ul><p>' + lien("docs/loi-2023-005.pdf", "Ouvrir la loi n°2023-005 (PDF, 15 Mo)") + '</p></div></div>';
    montrer(h, "District de Bamako");
  }

  function cadresQ(A, ici) {
    return A.quartiers.map(function (Q) {
      return '<li><a class="cadre' + (Q === ici ? ' ici" aria-current="page' : '') + '" href="#/d/q/' + Q.code + '"><span class="titre">' + esc(Q.nom) +
        (Q.note ? ' <span class="etiquette note">à savoir</span>' : "") + '</span><span class="detail code">' + Q.code + '</span></a></li>';
    }).join("");
  }

  function pageArrB(code) {
    var A = bArr[code];
    if (!A) return introuvable();
    var h = ariane([["District de Bamako", "#/d/bamako"], [A.nom]]) +
      '<div class="tete"><h1>' + A.nom + '</h1>' +
      '<p class="chiffres"><span>Code administratif <b class="code">00' + A.code + '</b></span><span>District de Bamako</span><span>' + pluriel(A.quartiers.length, "quartier", "quartiers") + '</span></p></div>' +
      '<ul class="grille serree">' + cadresQ(A, null) + '</ul>';
    montrer(h, A.nom + " de Bamako");
  }

  function pageQuartier(code) {
    var Q = quartiers[code];
    if (!Q) return introuvable();
    var A = Q.arr, c = Q.code;
    var h = ariane([["District de Bamako", "#/d/bamako"], [A.nom, "#/d/b/" + A.code], [Q.nom]]) +
      '<div class="tete"><h1>' + esc(Q.nom) + '</h1>' +
      '<p class="chiffres"><span>' + A.nom + '</span><span>District de Bamako</span></p></div>' +
      (Q.note ? '<div class="a-savoir"><b>À savoir</b><ul><li>' + esc(Q.note) + '</li></ul></div>' : "") +
      '<section class="decode deux" aria-label="Le code expliqué"><div>' +
      '<div class="morceaux">' +
      '<span class="morceau m-region"><span class="chiffres-code">00</span><span class="role">District</span></span>' +
      '<span class="morceau m-arr"><span class="chiffres-code">' + c.slice(2, 4) + '</span><span class="role">arrondissement</span></span>' +
      '<span class="morceau m-num"><span class="chiffres-code">' + c.slice(4) + '</span><span class="role">numéro</span></span>' +
      '</div>' + Site.boutonCopier(c, "code administratif") + '</div>' +
      '<dl class="decode-texte">' +
      '<dt>00 : le District</dt><dd>District de Bamako, la capitale.</dd>' +
      '<dt>00' + c.slice(2, 4) + ' : l\'arrondissement</dt><dd>' + A.nom + '.</dd>' +
      '<dt>' + c.slice(4) + ' : le numéro</dt><dd>Le rang de ' + esc(Q.nom) + ' dans la liste de l\'arrondissement (loi n°2023-005, annexe).</dd>' +
      '</dl></section>' +
      ailleursLoc(Q) +
      '<h2>Les ' + A.quartiers.length + ' quartiers du ' + A.nom + '</h2>' +
      '<ul class="grille serree">' + cadresQ(A, Q) + '</ul>';
    montrer(h, Q.nom);
    
  }

  function pageRegion(code) {
    var R = regions[code];
    if (!R) return introuvable();
    var h = ariane([["Région de " + R.nom]]) +
      '<div class="tete"><h1>Région de ' + esc(R.nom) + '</h1>' +
      '<p class="chiffres"><span>Code administratif <b class="code">' + R.code + '</b></span><span>' + pluriel(R.cercles.length, "cercle", "cercles") +
      '</span><span>' + pluriel(R.nbCom, "commune", "communes") + '</span><span>' + pluriel(R.nbLoc, "localité", "localités") + '</span></p></div><ul class="grille large">';
    R.cercles.forEach(function (C) {
      h += cadre("#/d/c/" + C.code, "Cercle " + esc(de(C.nom)), C.code, pluriel(C.communes.length, "commune", "communes"));
    });
    montrer(h + "</ul>", "Région de " + R.nom);
  }

  function pageCercle(code) {
    var C = cercles[code];
    if (!C) return introuvable();
    var R = C.region;
    var h = ariane([["Région de " + R.nom, "#/d/r/" + R.code], ["Cercle " + de(C.nom)]]) +
      '<div class="tete"><h1>Cercle ' + esc(de(C.nom)) + '</h1>' +
      '<p class="chiffres"><span>Code administratif <b class="code">' + C.code + '</b></span><span>' + pluriel(C.communes.length, "commune", "communes") +
      '</span><span>' + pluriel(C.nbLoc, "localité", "localités") + '</span></p></div><ul class="grille large">';
    C.communes.forEach(function (K) {
      h += cadre("#/d/k/" + K.code, esc(K.nom) + (K.statut === "urbaine" ? ' <span class="etiquette">urbaine</span>' : "") + (K.notes ? ' <span class="etiquette note">à savoir</span>' : ""),
        K.code, pluriel(K.localites.length, "localité", "localités"));
    });
    montrer(h + "</ul>", "Cercle " + de(C.nom));
  }

  function notesHtml(K) {
    if (!K.notes) return "";
    return '<div class="a-savoir"><b>À savoir</b><ul>' + K.notes.map(function (n) { return "<li>" + esc(n) + "</li>"; }).join("") + "</ul></div>";
  }

  function pageCommune(code) {
    var K = communes[code];
    if (!K) return introuvable();
    var C = K.cercle, R = C.region;
    var titre = nomCommune(K);
    var h = ariane([["Région de " + R.nom, "#/d/r/" + R.code], ["Cercle " + de(C.nom), "#/d/c/" + C.code], [titre]]) +
      '<div class="tete"><h1>' + esc(titre) + '</h1>' +
      '<p class="chiffres"><span>Code administratif <b class="code">' + K.code + '</b></span>' +
      (K.chef_lieu ? '<span>Chef-lieu : ' + esc(K.chef_lieu) + '</span>' : "") +
      '<span>Arrondissement ' + esc(de(K.arrondissement.nom)) + '</span>' +
      '<span>' + pluriel(K.localites.length, "localité", "localités") + '</span></p></div>' +
      notesHtml(K) +
      '<ul class="grille serree">' + cadresLoc(K, null) + '</ul>';
    montrer(h, titre);
  }

  function cadresLoc(K, ici) {
    var h = "";
    K.localites.forEach(function (L) {
      h += '<li><a class="cadre' + (L === ici ? ' ici" aria-current="page' : '') + '" href="#/d/l/' + L.code + '"><span class="titre">' + esc(L.nom) +
        '</span><span class="detail code">' + L.code + '</span></a></li>';
    });
    return h;
  }

  function pageLoc(code) {
    var L = locs[code];
    if (!L) return introuvable();
    var K = L.commune, C = K.cercle, R = C.region;
    var kNom = nomCommune(K);
    var c = L.code;
    var h = ariane([["Région de " + R.nom, "#/d/r/" + R.code], ["Cercle " + de(C.nom), "#/d/c/" + C.code], [kNom, "#/d/k/" + K.code], [L.nom]]) +
      '<div class="tete"><h1>' + esc(L.nom) + '</h1>' +
      '<p class="chiffres"><span>' + esc(kNom) + '</span><span>Cercle ' + esc(de(C.nom)) + '</span><span>Région de ' + esc(R.nom) + '</span></p></div>' +
      '<section class="decode deux" aria-label="Le code expliqué"><div>' +
      '<div class="morceaux">' +
      '<span class="morceau m-region"><span class="chiffres-code">' + c.slice(0, 2) + '</span><span class="role">région</span></span>' +
      '<span class="morceau m-cercle"><span class="chiffres-code">' + c.slice(2, 4) + '</span><span class="role">cercle</span></span>' +
      '<span class="morceau m-arr"><span class="chiffres-code">' + c.slice(4, 6) + '</span><span class="role">arrondissement</span></span>' +
      '<span class="morceau m-commune"><span class="chiffres-code">' + c.slice(6, 8) + '</span><span class="role">commune</span></span>' +
      '<span class="morceau m-num"><span class="chiffres-code">' + c.slice(8) + '</span><span class="role">numéro</span></span>' +
      '</div>' +
      Site.boutonCopier(c, "code administratif") + '</div>' +
      '<dl class="decode-texte">' +
      '<dt>' + c.slice(0, 2) + ' : la région</dt><dd>Région de ' + esc(R.nom) + '.</dd>' +
      '<dt>' + c.slice(0, 4) + ' : le cercle</dt><dd>Cercle ' + esc(de(C.nom)) + '.</dd>' +
      '<dt>' + c.slice(0, 6) + ' : l\'arrondissement</dt><dd>Arrondissement ' + esc(de(K.arrondissement.nom)) + '. Il regroupe des communes pour l\'administration de l\'État.</dd>' +
      '<dt>' + c.slice(0, 8) + ' : la commune</dt><dd>' + esc(kNom) + '. Chaque village, fraction ou quartier relève d\'une commune.</dd>' +
      '<dt>' + c.slice(8) + ' : le numéro</dt><dd>Le rang de ' + esc(L.nom) + ' dans la liste de sa commune.</dd>' +
      '</dl>' +
      '</section>' +
      ailleursLoc(L) +
      '<h2>Les ' + nb(K.localites.length) + ' localités de la ' + esc(kNom.charAt(0).toLowerCase() + kNom.slice(1)) + '</h2>' +
      '<ul class="grille serree">' + cadresLoc(K, L) + '</ul>';
    montrer(h, L.nom);
    
  }


  P = {
    id: "d", domaine: "territoire", menu: "Découpage 2023", nom: "Découpage 2023", court: "Découpage",
    bandeau: "le code administratif de chaque localité, selon les lois du 13 mars 2023.",
    resume: "Régions, cercles, communes, villages, fractions et quartiers, avec leur code administratif.",
    sourceCourte: "Lois n°2023-005, 2023-006 et 2023-007",
    preparer: function () {},
    indexer: function (ajout) {
      var tmp = []; indexer(tmp);
      tmp.forEach(function (e) { ajout({ nom: (e.type && e.type !== "Région" && e.type !== "Cercle" ? e.type + " de " : "") + e.nom, code: e.code, k: e.k, h: e.h, chemin: e.chemin, info: '<span class="code">' + e.code + '</span>' }); });
    },
    route: function (m) {
      switch (m[0]) {
        case undefined: case "": accueilPartie(); break;
        case "bamako": pageBamako(); break;
        case "b": pageArrB(m[1]); break;
        case "q": pageQuartier(m[1]); break;
        case "r": pageRegion(m[1]); break;
        case "c": pageCercle(m[1]); break;
        case "k": pageCommune(m[1]); break;
        case "l": pageLoc(m[1]); break;
        default: introuvable();
      }
    },
    // ligne affichée sur les fiches des autres parties
    resumeLien: function (code) {
      var L = Site.D_TROUVER(code);
      if (!L) return "";
      return Site.etiquette("d") + " Code administratif : " + lien(code.length === 8 ? "#/d/q/" + code : "#/d/l/" + code, '<b class="code">' + code + '</b>');
    },
    source: function () {
      var avec = [];
      D.regions.forEach(function (R) { R.cercles.forEach(function (C) { C.communes.forEach(function (K) { if (K.notes) avec.push(K); }); }); });
      return '<p>Trois lois du 13 mars 2023, adoptées par le Conseil national de Transition :</p><ul>' +
      '<li>la <b>loi n°2023-006</b> portant création des circonscriptions administratives : les régions, les cercles, les arrondissements et tous les villages, fractions et quartiers avec leur code. ' + lien("docs/loi-2023-006.pdf", "PDF, 16 Mo") + '</li>' +
      '<li>la <b>loi n°2023-007</b> portant création des collectivités territoriales : le nom de chaque commune (article 4 et liste détaillée). ' + lien("docs/loi-2023-007.pdf", "PDF, 12 Mo") + '</li>' +
      '<li>la <b>loi n°2023-005</b> portant statut particulier du District de Bamako : ses 7 arrondissements et ses 102 quartiers avec leur code (annexe). ' + lien("docs/loi-2023-005.pdf", "PDF, 15 Mo") + '</li></ul>' +
      '<p>La carte des régions est celle de l\'INSTAT (« Carte des régions administratives du Mali », réalisation novembre 2024), page 2 du Répertoire des localités du Mali en 2023 (' + lien("docs/repertoire-localites-rgph5-2023.pdf", "PDF, 13 Mo") + '). Elle est reproduite sans retouche ; seuls les noms imprimés dessus sont rendus cliquables. Elle écrit « TAOUDENI », « SEGOU » et « DIOILA » : les liens mènent aux régions de Taoudenni, Ségou et Dioïla des lois de 2023.</p>' +
      '<h2>Comment les listes ont été recopiées</h2>' +
      '<p>Les lois existent seulement sous forme de pages scannées. Chaque nom a été lu plusieurs fois et les lectures ont été comparées. Quand elles ne s\'accordaient pas, le nom a été relu directement sur l\'image de la page.</p>' +
      '<p>Les noms sont écrits <b>exactement comme dans la loi</b>, même quand l\'orthographe surprend, et même quand deux localités ont des noms presque pareils. Rien n\'est corrigé ni ajouté.</p>' +
      '<p>Une localité relève d\'abord d\'une commune. Les huit premiers chiffres de son code sont ceux de sa commune. Le chef-lieu d\'une commune n\'est indiqué que lorsque le nom donné par la loi n°2023-007 se retrouve tel quel dans la liste de ses villages.</p>' +
      '<h2>Quand deux textes ne disent pas la même chose</h2>' +
      '<p>Les deux informations sont données, chacune avec sa source. Cela concerne ' + pluriel(avec.length, "commune", "communes") + ' :</p><ul>' +
      avec.map(function (K) { return "<li>" + lien("#/d/k/" + K.code, esc(nomCommune(K)) + " (" + K.code + ")") + "</li>"; }).join("") + '</ul>' +
      '<p>Pour Bamako, la liste des quartiers a été comparée nom par nom au Répertoire des localités de l\'INSTAT (RGPH5, édition 2023) : les mêmes 102 quartiers, deux orthographes différentes, signalées sur leur page.</p>' +
      '<p>Le code 061101010011 n\'existe pas : dans le cercle de Tonka, la numérotation passe de 061101010010 à 061101010012, dans les deux lois.</p>';
    },
    fichiers: [
      ["data/decoupage-mali-2023.csv", "Une ligne par localité, avec sa région, son cercle, sa commune et son arrondissement (Excel, LibreOffice)."],
      ["data/decoupage-mali-2023.json", "L'arbre complet région › cercle › commune › localité, et Bamako : arrondissement › quartier."],
      ["docs/loi-2023-006.pdf", "Loi n°2023-006 : villages, fractions, quartiers et leurs codes (16 Mo)."],
      ["docs/loi-2023-007.pdf", "Loi n°2023-007 : les communes (12 Mo)."],
      ["docs/loi-2023-005.pdf", "Loi n°2023-005 : le District de Bamako (15 Mo)."],
      ["docs/repertoire-localites-rgph5-2023.pdf", "Répertoire des localités du Mali en 2023 (INSTAT, RGPH5), d'où vient la carte des régions (13 Mo)."]
    ]
  };
  Site.ajouter(P);
})();
