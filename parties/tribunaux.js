/* Partie « Tribunaux » : les cours et tribunaux du Mali et le ressort de chacun, recopiés tels quels
   depuis le décret n°2011-580/P-RM du 13 septembre 2011 (version consolidée du SGG au 20 avril 2019).
   Les communes sont celles d'avant le découpage de 2023, écrites comme dans le décret. */
(function () {
  "use strict";
  var D = window.TRIBUNAUX_MALI;
  var esc = Site.esc, lien = Site.lien, pluriel = Site.pluriel, norme = Site.norme;
  var P, parId = {};
  // Ordre et titres des groupes, dans l'ordre des articles du décret
  var TYPES = [
    ["CA", "Cours d'Appel", "Article 2"],
    ["CAA", "Cours Administratives d'Appel", "Article 3"],
    ["TGI", "Tribunaux de Grande Instance", "Article 4"],
    ["TI", "Tribunaux d'instance", "Article 5"],
    ["TC", "Tribunaux de Commerce", "Article 6"],
    ["TT", "Tribunaux du Travail", "Article 7"],
    ["TA", "Tribunaux Administratifs", "Article 9"]
  ];

  function avisDecoupage() {
    return '<p class="avis">Les communes sont celles d\'avant le découpage administratif de 2023, écrites comme dans le décret. ' + esc(D.source.loi_2024) + '</p>';
  }
  // Début du ressort, pour la carte de l'accueil (le texte entier est sur la page de la juridiction)
  function court(j) {
    var r = j.ressort.join(" ").replace(/\s*[;:.]\s*$/, "");
    return r.length > 70 ? r.slice(0, 70).replace(/[\s,]+\S*$/, "") + "…" : r;
  }
  // La cour d'appel dont dépend le parquet général (article 10 : même ordre que l'article 2)
  function courAppel(nomParquet) {
    var i = D.parquets_generaux.map(function (p) { return p.nom; }).indexOf(nomParquet);
    return D.juridictions.filter(function (j) { return j.type === "CA"; })[i];
  }
  function ressort(j) {
    return '<ul class="ressort">' + j.ressort.map(function (r) { return '<li>' + esc(r) + '</li>'; }).join("") + '</ul>';
  }

  function accueilPartie() {
    var h = Site.ariane(P, []) + '<h1>Tribunaux et cours</h1>' +
      '<p class="aide">' + pluriel(D.juridictions.length, "juridiction", "juridictions") + ' et le ressort de chacune (les régions, cercles ou communes qu\'elle couvre). Pour savoir quel tribunal couvre votre commune, tapez son nom dans la recherche en haut. Source : ' + esc(D.source.texte.split(" fixant")[0]) + ', ' + esc(D.source.version.charAt(0).toLowerCase() + D.source.version.slice(1)) + '.</p>' +
      avisDecoupage();
    TYPES.forEach(function (t) {
      var l = D.juridictions.filter(function (j) { return j.type === t[0]; });
      h += '<h2>' + esc(t[1]) + ' (' + l.length + ')</h2><ul class="grille">';
      l.forEach(function (j) {
        h += '<li><a class="cadre" href="#/tr/j/' + j.id + '"><span class="titre">' + esc(j.nom) + '</span><span class="bas"><span class="compte">' + esc(court(j)) + '</span></span></a></li>';
      });
      h += '</ul>';
    });
    h += '<h2>Dans le même décret</h2><ul class="grille">' +
      '<li><a class="cadre" href="#/tr/parquets"><span class="titre">Parquets généraux</span><span class="bas"><span class="compte">Article 10</span></span></a></li>' +
      '<li><a class="cadre" href="#/tr/textes"><span class="titre">Autres articles</span><span class="bas"><span class="compte">Articles 1, 8, 11, 12 et 13</span></span></a></li>' +
      '<li><a class="cadre" href="#/tr/ecarts"><span class="titre">Écarts dans le texte du décret</span><span class="bas"><span class="compte">' + pluriel(D.remarques.length, "remarque", "remarques") + '</span></span></a></li></ul>';
    Site.montrer(P, h, null);
  }

  function pageJuridiction(id) {
    var j = parId[id];
    if (!j) return Site.introuvable();
    var t = TYPES.filter(function (x) { return x[0] === j.type; })[0];
    var h = Site.ariane(P, [[t[1], "#/tr/"], [j.nom]]) + '<h1>' + esc(j.nom) + '</h1>' +
      '<p class="sous-titre">' + esc(j.type_nom) + ' - article ' + esc(j.article) + ' du décret</p>' +
      '<h2>Ressort</h2>' + ressort(j) + avisDecoupage();
    if (j.parquet_general) {
      var ca = courAppel(j.parquet_general);
      h += '<h2>Rattachement</h2><p>Le parquet de ce tribunal est rattaché au ' + lien("#/tr/parquets", esc(j.parquet_general)) + ' (article 10 du décret)' + (ca ? ' : voir ' + lien("#/tr/j/" + ca.id, esc(ca.nom)) : '') + '.</p>';
    }
    if (j.type === "CA") {
      var p = D.parquets_generaux.filter(function (x) { return courAppel(x.nom) === j; })[0];
      var l = p ? D.juridictions.filter(function (x) { return x.parquet_general === p.nom; }) : [];
      if (l.length) h += '<h2>Tribunaux rattachés à son parquet général (' + l.length + ')</h2><p class="aide">D\'après l\'article 10 du décret.</p><ul class="ressort">' +
        l.map(function (x) { return '<li>' + lien("#/tr/j/" + x.id, esc(x.nom)) + '</li>'; }).join("") + '</ul>';
    }
    if (j.remarques) h += '<h2>À noter dans le texte du décret</h2><ul>' + j.remarques.map(function (i) { return '<li>' + esc(D.remarques[i]) + '</li>'; }).join("") + '</ul>';
    if (j.type === "CAA") h += '<p class="aide">' + esc(D.textes.cour_admin_bamako) + ' (article 12 du décret)</p>';
    h += '<p class="aide">L\'adresse et le téléphone de la juridiction ne sont pas dans le décret.</p>';
    Site.montrer(P, h, j.nom);
  }

  function pageParquets() {
    var h = Site.ariane(P, [["Parquets généraux"]]) + '<h1>Parquets généraux</h1>' +
      '<p class="sous-titre">Article 10 du décret</p><blockquote class="loi"><p>' + esc(D.textes.article10) + '</p></blockquote>';
    D.parquets_generaux.forEach(function (p) {
      h += '<h2>' + esc(p.nom) + '</h2><ul class="ressort">' + p.texte.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join("") + '</ul>';
    });
    h += '<p class="sous-titre">Article 11</p><blockquote class="loi"><p>' + esc(D.textes.article11) + '</p></blockquote>';
    Site.montrer(P, h, "Parquets généraux");
  }

  function pageTextes() {
    function art(titre, texte) { return '<h2>' + esc(titre) + '</h2><blockquote class="loi"><p>' + esc(texte) + '</p></blockquote>'; }
    var h = Site.ariane(P, [["Autres articles"]]) + '<h1>Autres articles du décret</h1>' +
      art("Article 1", D.textes.article1) +
      art("Article 8", D.textes.article8) +
      art("Article 11", D.textes.article11) +
      '<h2>' + esc(D.textes.article12_titre) + '</h2><blockquote class="loi"><p>' + esc(D.textes.article12) + '</p><p>' + esc(D.textes.cour_admin_bamako) + '</p></blockquote>' +
      art("Article 13", D.textes.article13) +
      '<p class="aide">Les articles 2 à 7 et 9 donnent le ressort de chaque juridiction (voir ' + lien("#/tr/", "la liste") + ') ; l\'article 10 donne les ' + lien("#/tr/parquets", "parquets généraux") + '.</p>';
    Site.montrer(P, h, "Autres articles");
  }

  function pageEcarts() {
    var h = Site.ariane(P, [["Écarts dans le texte du décret"]]) + '<h1>Écarts dans le texte du décret</h1>' +
      '<p class="aide">Le site recopie le décret sans le corriger. Voici les endroits où le texte se contredit ou semble contenir une faute de frappe.</p><ul>' +
      D.remarques.map(function (r) { return '<li>' + esc(r) + '</li>'; }).join("") + '</ul>';
    Site.montrer(P, h, "Écarts");
  }

  P = {
    id: "tr", domaine: "etat", menu: "Tribunaux", nom: "Tribunaux", court: "Tribunal",
    bandeau: "cours et tribunaux du Mali et leur ressort, décret n°2011-580/P-RM (version de 2019).",
    resume: "Les cours d'appel et les tribunaux du Mali, et les communes que couvre chacun.",
    sourceCourte: "SGG, décret n°2011-580",
    preparer: function () { D.juridictions.forEach(function (j) { parId[j.id] = j; }); },
    indexer: function (ajout) {
      D.juridictions.forEach(function (j) {
        ajout({ nom: j.nom, info: esc(j.type_nom), k: norme(j.nom + " tribunal " + j.ressort.join(" ")), h: "#/tr/j/" + j.id, chemin: court(j) });
      });
    },
    route: function (m) {
      switch (m[0]) {
        case undefined: case "": accueilPartie(); break;
        case "j": pageJuridiction(m[1]); break;
        case "parquets": pageParquets(); break;
        case "textes": pageTextes(); break;
        case "ecarts": pageEcarts(); break;
        default: Site.introuvable();
      }
    },
    resumeLien: function () { return ""; },
    source: function () {
      return '<p>Les données viennent du ' + esc(D.source.texte.charAt(0).toLowerCase() + D.source.texte.slice(1)) + ', publié par le ' + esc(D.source.auteur) + ' : ' + lien(D.source.url, esc(D.source.version)) + ' (PDF de 10 pages, relevé le ' + esc(D.source.releve) + ').</p>' +
        '<h2>Ce qui a été fait sur la liste</h2><ul>' +
        '<li>Le nom et le ressort de chaque juridiction sont recopiés mot pour mot, avec la ponctuation du décret, puis comparés une seconde fois au PDF.</li>' +
        '<li>Les communes sont celles d\'avant le découpage de 2023 : le site ne les remplace pas par les nouvelles.</li>' +
        '<li>Le décret ne donne ni adresse ni téléphone : le site n\'en ajoute pas.</li>' +
        '<li>Pour chaque Tribunal de Grande Instance et chaque Tribunal d\'instance, la colonne « parquet_general » reprend le parquet général que l\'article 10 lui donne. Sur la page d\'une cour d\'appel, le site liste les tribunaux rattachés à son parquet général.</li>' +
        '<li>' + esc(D.source.loi_2024) + '</li>' +
        '<li>Les endroits où le décret se contredit ou semble contenir une faute de frappe sont laissés tels quels et listés sur la page ' + lien("#/tr/ecarts", "Écarts dans le texte du décret") + '.</li></ul>';
    },
    fichiers: [
      ["data/tribunaux-mali.csv", "Une juridiction par ligne, avec son type, l'article du décret et son ressort."],
      ["data/tribunaux-mali.json", "Les mêmes données, avec les parquets généraux, les autres articles du décret et la source."]
    ]
  };
  Site.ajouter(P);
})();
