/* Partie « Ambassades » : les postes diplomatiques et consulaires du Mali à l'étranger et les pays
   et organisations internationales que couvre chacun, recopiés tels quels depuis le décret
   n°2012-070/P-RM du 2 février 2012 (Journal officiel n°08 du 24 février 2012). */
(function () {
  "use strict";
  var D = window.MISSIONS_MALI;
  var esc = Site.esc, lien = Site.lien, pluriel = Site.pluriel, norme = Site.norme;
  var P, parNum = {}, pays = [], orgs = [], lettres = [];

  // Clé de classement d'un pays : on saute « République », « Royaume »... pour ranger « République du Gabon » à G.
  // Le nom affiché reste celui du décret.
  var PARTICULIERS = { "Grande Jamahiriya Arabe Libyenne Populaire et Socialiste": "Libye", "Ancienne République Yougoslave de Macédoine": "Macédoine" };
  function cle(nom) {
    if (PARTICULIERS[nom]) return norme(PARTICULIERS[nom]);
    var s = nom.replace(/^(République|Royaume|Fédération|Confédération|Principauté|Sultanat|Emirat|Etat|Grand Duché|Union)\s+/, "");
    for (var i = 0; i < 4; i++) s = s.replace(/^(Fédérale|Fédérative|Démocratique|Populaire|Socialiste|Islamique|Arabe|Unie|Bolivarienne|Hachémite)\s+/, "");
    s = s.replace(/^(de la |des |du |de |d’|l’)/, "").replace(/^(l’)/, "");
    return norme(s);
  }
  function nomPoste(p) { return p.poste; }
  function avis() {
    return '<p class="avis">Liste du décret de 2012. Le décret a été modifié depuis et des ambassades ont pu ouvrir ou fermer : ' +
      'seule la modification de 2012 sur l\'UNESCO a été trouvée en ligne. Le décret ne donne ni adresse ni téléphone.</p>';
  }

  function accueilPartie() {
    var h = Site.ariane(P, []) + '<h1>Ambassades du Mali à l\'étranger</h1>' +
      '<p class="aide">' + pluriel(D.postes.length, "poste diplomatique", "postes diplomatiques") + ', ' + pluriel(D.consulats.length, "consulat", "consulats") + ' et ' + D.bureaux.length + ' bureaux, avec les pays et les organisations internationales que couvre chacun. Source : ' + esc(D.source.texte.split(" abrogeant")[0]) + '.</p>' + avis() +
      '<h2>Quel poste couvre votre pays ?</h2><p>' + lien("#/am/pays", "Liste des " + pays.length + " pays, de A à Z") + ' - ' + lien("#/am/org", "Liste des " + orgs.length + " organisations internationales") + '</p>' +
      '<h2>Postes diplomatiques (' + D.postes.length + ')</h2><ul class="grille">';
    D.postes.forEach(function (p) {
      var bas = pluriel(p.pays.length, "pays", "pays") + (p.organisations.length ? ", " + pluriel(p.organisations.length, "organisation", "organisations") : "");
      h += '<li><a class="cadre" href="#/am/p/' + p.numero + '"><span class="titre">' + esc(nomPoste(p)) + '</span><span class="bas"><span class="compte">' + esc(bas) + '</span></span></a></li>';
    });
    h += '</ul><h2>Consulats (' + D.consulats.length + ')</h2><p class="aide">Le décret donne seulement la ville.</p><ul class="ressort">' +
      D.consulats.map(function (c) { return '<li>' + esc(c.poste) + '</li>'; }).join("") + '</ul>' +
      '<h2>Bureau de coopération ou mission commerciale (' + D.bureaux.length + ')</h2><ul class="ressort">' +
      D.bureaux.map(function (b) { return '<li>' + esc(b.poste) + ' : ' + esc(b.type) + ', ' + esc(b.pays) + '</li>'; }).join("") + '</ul>' +
      '<h2>Modification trouvée</h2><ul class="ressort">' + D.modifications.map(function (m) { return '<li>' + lien(esc(m.url), esc(m.texte)) + ' (' + esc(m.journal) + ') : ' + esc(m.resume) + '</li>'; }).join("") + '</ul>';
    Site.montrer(P, h, null);
  }

  function pagePoste(n) {
    var p = parNum[n];
    if (!p) return Site.introuvable();
    var h = Site.ariane(P, [["Postes diplomatiques", "#/am/"], [p.poste]]) + '<h1>' + esc(p.poste) + '</h1>' +
      '<p class="sous-titre">Poste diplomatique n°' + p.numero + ' du décret n°2012-070/P-RM</p>' +
      '<h2>Pays couverts (' + p.pays.length + ')</h2><ul class="ressort">' + p.pays.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join("") + '</ul>';
    if (p.organisations.length) h += '<h2>Organisations internationales (' + p.organisations.length + ')</h2><ul class="ressort">' + p.organisations.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join("") + '</ul>';
    if (p.poste === "PARIS") h += '<p class="avis">' + esc(D.modifications[0].texte) + ' : ' + esc(D.modifications[0].resume) + '</p>';
    var cons = D.consulats.filter(function (c) { return c.poste === p.poste; });
    if (cons.length) h += '<p>Le décret liste aussi un consulat à ' + esc(p.poste) + '.</p>';
    h += avis();
    Site.montrer(P, h, p.poste);
  }

  function pagePays() {
    var h = Site.ariane(P, [["Pays de A à Z"]]) + '<h1>Quel poste couvre votre pays ?</h1>' +
      '<p class="aide">' + pluriel(pays.length, "pays", "pays") + ', écrits comme dans le décret et rangés par leur nom (« République du Ghana » est à G).</p>' +
      '<p class="lettres">' + lettres.map(function (L) { return '<a href="#/am/pays/' + L + '">' + L + '</a>'; }).join("") + '</p>';
    lettres.forEach(function (L) {
      h += '<h2 class="ph-lettre" id="am-' + L + '">' + L + '</h2><ul class="ressort">' +
        pays.filter(function (x) { return x.k.charAt(0) === L; }).map(function (x) {
          return '<li>' + esc(x.nom) + ' : ' + lien("#/am/p/" + x.p.numero, esc(x.p.poste)) + '</li>';
        }).join("") + '</ul>';
    });
    h += avis();
    Site.montrer(P, h, "Pays de A à Z");
  }

  function pageOrg() {
    var h = Site.ariane(P, [["Organisations internationales"]]) + '<h1>Organisations internationales</h1>' +
      '<p class="aide">Le poste du Mali qui suit chaque organisation, d\'après le décret.</p><ul class="ressort">' +
      orgs.map(function (x) { return '<li>' + esc(x.nom) + ' : ' + lien("#/am/p/" + x.p.numero, esc(x.p.poste)) + '</li>'; }).join("") + '</ul>' + avis();
    Site.montrer(P, h, "Organisations internationales");
  }

  P = {
    id: "am", domaine: "etat", menu: "Ambassades", nom: "Ambassades", court: "Amb.",
    bandeau: "ambassades et consulats du Mali à l'étranger, décret n°2012-070/P-RM.",
    resume: "Les ambassades et consulats du Mali à l'étranger, et les pays que couvre chacun.",
    sourceCourte: "SGG, décret n°2012-070",
    preparer: function () {
      D.postes.forEach(function (p) {
        parNum[p.numero] = p;
        p.pays.forEach(function (x) { pays.push({ nom: x, k: cle(x), p: p }); });
        p.organisations.forEach(function (x) { orgs.push({ nom: x, p: p }); });
      });
      pays.sort(function (a, b) { return a.k < b.k ? -1 : a.k > b.k ? 1 : 0; });
      orgs.sort(function (a, b) { return a.nom.localeCompare(b.nom, "fr", { sensitivity: "base" }); });
      pays.forEach(function (x) { var L = x.k.charAt(0); if (lettres.indexOf(L) < 0) lettres.push(L); });
    },
    indexer: function (ajout) {
      D.postes.forEach(function (p) {
        ajout({ nom: p.poste, info: "Poste diplomatique du Mali", k: norme(p.poste + " ambassade mali"), h: "#/am/p/" + p.numero, chemin: pluriel(p.pays.length, "pays couvert", "pays couverts") });
      });
      pays.forEach(function (x) {
        ajout({ nom: x.nom, info: "Poste du Mali : " + esc(x.p.poste), k: x.k + norme(x.nom + " ambassade"), h: "#/am/p/" + x.p.numero, chemin: "Pays" });
      });
      orgs.forEach(function (x) {
        ajout({ nom: x.nom, info: "Poste du Mali : " + esc(x.p.poste), k: norme(x.nom), h: "#/am/p/" + x.p.numero, chemin: "Organisation internationale" });
      });
    },
    route: function (m) {
      switch (m[0]) {
        case undefined: case "": accueilPartie(); break;
        case "p": pagePoste(m[1]); break;
        case "pays":
          pagePays();
          if (m[1]) { var e = document.getElementById("am-" + m[1]); if (e) e.scrollIntoView(); }
          break;
        case "org": pageOrg(); break;
        default: Site.introuvable();
      }
    },
    resumeLien: function () { return ""; },
    source: function () {
      return '<p>Les données viennent du ' + esc(D.source.texte) + ', publié au ' + lien(esc(D.source.url), esc(D.source.journal)) + ' (copie dans le dossier docs du site, relevée le ' + esc(D.source.releve) + ').</p>' +
        '<blockquote class="loi"><p>Article 1er : ' + esc(D.source.article1) + '</p></blockquote>' +
        '<h2>Ce qui a été fait sur la liste</h2><ul>' +
        '<li>Les noms des postes, des pays et des organisations sont recopiés mot pour mot, puis comparés une seconde fois au PDF.</li>' +
        '<li>Le décret ne dit pas quel poste est une ambassade et lequel est une mission permanente : le site ne l\'ajoute pas.</li>' +
        '<li>Pour la liste de A à Z, les pays sont rangés par leur nom sans « République », « Royaume », etc. Le nom affiché reste celui du décret.</li>' +
        '<li>Modification trouvée : ' + D.modifications.map(function (m) { return lien(esc(m.url), esc(m.texte)) + ' (' + esc(m.journal) + ')'; }).join(", ") + '. Les autres modifications du décret n\'ont pas été trouvées en ligne.</li>' +
        '<li>Le décret ne donne ni adresse, ni téléphone, ni nom d\'ambassadeur : le site n\'en ajoute pas.</li></ul>';
    },
    fichiers: [
      ["data/missions-mali.csv", "Un poste par ligne (postes diplomatiques, consulats, bureaux), avec les pays et les organisations qu'il couvre."],
      ["data/missions-mali.json", "Les mêmes données, avec l'article 1er du décret, la modification trouvée et la source."]
    ]
  };
  Site.ajouter(P);
})();
