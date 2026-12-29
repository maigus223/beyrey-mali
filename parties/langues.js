/* Partie « Langues officielles » : article 31 de la Constitution du 22 juillet 2023, et la liste
   des 13 langues nationales telle que le Journal officiel n°39 du 29 septembre 2017 la reprend
   de la Loi n°96-049 du 23 août 1996. Trois noms y sont mal imprimés (lettres ɔ et ŋ) : ils sont
   rétablis, et la page Sources le dit. Les autres écritures servent seulement à la recherche. */
(function () {
  "use strict";
  var D = window.LANGUES_MALI;
  var esc = Site.esc, lien = Site.lien;
  var P;

  function page() {
    var C = D.constitution, L = D.liste;
    var h = Site.ariane(P, []) + '<h1>Langues officielles du Mali</h1>' +
      '<blockquote class="loi"><p class="qui">Constitution du 22 juillet 2023, article 31</p>' +
      C.article31.map(function (p) { return '<p>« ' + esc(p) + ' »</p>'; }).join("") + '</blockquote>' +
      '<h2>Les 13 langues nationales</h2><ul class="grille langues">';
    D.langues.forEach(function (x) {
      h += '<li><div class="cadre langue"><span class="titre">' + esc(x.nom) + '</span><span class="detail">(' + esc(x.francais) + ')</span></div></li>';
    });
    h += '</ul><p class="aide source-bas">Liste : ' + esc(L.journal) + ', page ' + L.page + ', ' + lien(L.pdf, "voir le texte") +
      '. Ce Journal officiel imprime « dTgTsT », « soKoy » et « xaasongaxanKo » : la police n\'avait pas les lettres ɔ et ŋ. ' +
      'Article 31 : ' + lien(C.url, esc(C.journal)) + '. Les écritures créées pour ces langues sont recensées sur ' + lien("https://windila.org", "windila.org") + '.</p>';
    Site.montrer(P, h, "Langues officielles");
  }

  P = {
    id: "lg", domaine: "territoire", menu: "Langues", nom: "Langues officielles", court: "Langue",
    bandeau: "Constitution du 22 juillet 2023 et Journal officiel du 29 septembre 2017.",
    resume: "Les 13 langues nationales, devenues langues officielles avec la Constitution de 2023 ; le français est la langue de travail.",
    sourceCourte: "Constitution de 2023, article 31",
    preparer: function () {},
    indexer: function (ajout) {
      D.langues.forEach(function (x) {
        ajout({ nom: x.nom + " (" + x.francais + ")", info: "langue officielle", k: Site.norme([x.nom].concat(x.autres).join(" ")), h: "#/lg/", chemin: "Langue nationale et officielle" });
      });
    },
    route: function (m) { if (!m[0]) page(); else Site.introuvable(); },
    resumeLien: function () { return ""; },
    source: function () {
      return '<p>L\'article 31 est recopié de la ' + esc(D.constitution.texte.replace(", article 31", "")) + ', publiée au ' + lien(D.constitution.url, esc(D.constitution.journal)) + ', page 4 (' + lien("docs/journal-officiel-2023-13-sp.pdf", "PDF dans le dossier docs, 0,5 Mo") + ').</p>' +
        '<p>La liste des 13 langues vient du ' + esc(D.liste.texte) + ', publié au ' + lien(D.liste.pdf, esc(D.liste.journal)) + ', page ' + D.liste.page + '. Les noms sont recopiés tels qu\'ils y sont écrits, avec leur nom français entre parenthèses.</p>' +
        '<h2>Trois noms rétablis</h2><ul>' + D.langues.filter(function (x) { return x.imprime; }).map(function (x) {
          return '<li>le Journal officiel imprime « ' + esc(x.imprime) + ' » : le site affiche « ' + esc(x.nom) + ' »</li>';
        }).join("") + '</ul><p>La police utilisée pour ce Journal officiel n\'avait pas les lettres ɔ et ŋ : elles ont été remplacées par T et K à l\'impression. Seules ces lettres ont été rétablies ; toutes les autres sont celles du texte.</p>' +
        '<p>La recherche trouve aussi chaque langue sous d\'autres écritures courantes (par exemple « sɔnɔy », « tămašăyt », « dogosso »). Ces écritures ne sont pas affichées comme officielles.</p>' +
        '<p>Une loi organique sur l\'emploi des langues officielles a été adoptée par le Conseil national de Transition, mais elle n\'est pas encore publiée au Journal officiel. Elle sera ajoutée quand elle le sera.</p>';
    },
    fichiers: [
      ["data/langues-mali.csv", "Les 13 langues nationales, avec leur nom français et la façon dont le Journal officiel les imprime."],
      ["data/langues-mali.json", "Les mêmes langues, avec l'article 31 de la Constitution et les sources."],
      ["docs/journal-officiel-2023-13-sp.pdf", "Le Journal officiel spécial n°13 du 22 juillet 2023, où se trouve la Constitution (article 31 page 4)."],
      ["docs/journal-officiel-2017-39.pdf", "Le Journal officiel n°39 du 29 septembre 2017, où se trouve la liste (page 1528)."]
    ]
  };
  Site.ajouter(P);
})();
