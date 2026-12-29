/* Partie « Jours fériés » : les fêtes légales fixées par la loi n°05-040 du 22 juillet 2005
   (Journal officiel n°25 du 10 septembre 2005, pages 965-966).
   Les fêtes religieuses n'ont pas de date ici : elles changent chaque année. */
(function () {
  "use strict";
  var D = window.JOURS_FERIES_MALI;
  var esc = Site.esc, lien = Site.lien;
  var P;

  function page() {
    var fixes = D.fetes.filter(function (f) { return f.date; }).sort(function (a, b) { return a.mois - b.mois || a.jour - b.jour; });
    var variables = D.fetes.filter(function (f) { return !f.date; });
    var h = Site.ariane(P, []) + '<h1>Jours fériés</h1>' +
      '<p class="aide">Les fêtes légales du Mali, avec les mots exacts de la loi.</p><div class="deux-feries"><section><h2>À date fixe</h2><ul class="liste">';
    fixes.forEach(function (f) {
      h += '<li><span class="ligne"><span class="date-ferie">' + esc(f.date) + '</span><span class="nom">' + esc(f.nom) + '</span></span></li>';
    });
    h += '</ul></section><section><h2>À date variable chaque année</h2><ul class="liste">';
    variables.forEach(function (f) {
      h += '<li><span class="ligne"><span class="nom">' + esc(f.nom) + '</span></span></li>';
    });
    h += '</ul><div class="a-savoir"><b>Ce que dit aussi la loi</b><ul>' +
      '<li>Le Gouvernement peut déclarer férié le jour ouvrable qui suit certaines fêtes légales (article 2).</li>' +
      '<li>Les fêtes légales et les jours déclarés fériés sont chômés et payés (article 3).</li></ul></div></section></div>' +
      '<p class="aide source-bas">Source : loi n°05-040 du 22 juillet 2005, ' + lien(D.source.pdf, esc(D.source.journal)) + ', pages ' + D.source.pages + '.</p>';
    Site.montrer(P, h, "Jours fériés");
  }

  P = {
    id: "jf", domaine: "etat", menu: "Jours fériés", nom: "Jours fériés", court: "Jour férié",
    bandeau: "fêtes légales fixées par la loi n°05-040 du 22 juillet 2005.",
    resume: "Les 11 fêtes légales du Mali : 7 à date fixe et 4 dont la date change chaque année.",
    sourceCourte: "Loi n°05-040 du 22 juillet 2005",
    preparer: function () {},
    indexer: function (ajout) {
      D.fetes.forEach(function (f) {
        ajout({ nom: f.nom, info: f.date ? '<b>' + esc(f.date) + '</b>' : "date variable", k: Site.norme(f.nom), h: "#/jf/", chemin: "Fête légale" });
      });
    },
    route: function (m) { if (!m[0]) page(); else Site.introuvable(); },
    resumeLien: function () { return ""; },
    source: function () {
      return '<p>La liste vient de la ' + esc(D.source.texte) + ', adoptée par l\'Assemblée nationale le ' + esc(D.source.adoption) + ' et publiée au ' +
        lien(D.source.pdf, esc(D.source.journal)) + ', pages ' + D.source.pages + '. Les noms des fêtes sont recopiés tels qu\'ils sont écrits dans la loi. Sur la page, les fêtes à date fixe sont rangées dans l\'ordre du calendrier.</p>' +
        '<p>Les dates des fêtes religieuses (Maouloud, Ramadan, Tabaski, Lundi de Pâques) changent chaque année : le site n\'en donne aucune tant qu\'il n\'a pas de liste officielle de l\'année.</p>';
    },
    fichiers: [
      ["data/jours-feries-mali.csv", "Les 11 fêtes légales, dans l'ordre de la loi, avec leur date quand elle est fixe."],
      ["data/jours-feries-mali.json", "Les mêmes fêtes, avec les articles 2 et 3 de la loi et la source."],
      ["docs/journal-officiel-2005-25.pdf", "Le Journal officiel n°25 du 10 septembre 2005, où se trouve la loi (pages 965-966)."]
    ]
  };
  Site.ajouter(P);
})();
