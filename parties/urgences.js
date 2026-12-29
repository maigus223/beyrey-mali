/* Partie « Numéros d'urgence » : les numéros publiés par le Ministère de la Santé et du
   Développement Social (page « Numéros d'urgence », publiée le 29 juin 2026).
   Seuls les numéros de cette page officielle sont affichés : aucun numéro d'une autre source. */
(function () {
  "use strict";
  var D = window.URGENCES_MALI;
  var esc = Site.esc, lien = Site.lien;
  var P;
  // « 80 00 12 01 » s'appelle « 80001201 »
  function tel(n) { return "tel:" + n.replace(/\s/g, ""); }

  function page() {
    var h = Site.ariane(P, []) + '<h1>Numéros d\'urgence</h1>' +
      '<p class="aide">Sur téléphone, touchez un numéro pour appeler. Sur ordinateur, le bouton « Copier » garde le numéro en mémoire.</p>' +
      '<ul class="grille urgences">';
    D.courts.forEach(function (c) {
      h += '<li><div class="cadre urgence"><a class="numero" href="' + tel(c.numero) + '">' + c.numero + '</a>' +
        '<span class="haut"><span class="titre">' + esc(c.service) + '</span><button class="copier petit" type="button" data-numero="' + c.numero + '">Copier</button></span>' +
        '<span class="detail">' + esc(c.pour) + '</span></div></li>';
    });
    h += '</ul><h2>Autres contacts utiles</h2><ul class="grille autres-contacts">';
    D.autres.forEach(function (a) {
      h += '<li><div class="cadre contact"><span class="titre">' + esc(a.service) + '</span><span class="numeros">' +
        a.numeros.map(function (n) { return '<a href="' + tel(n) + '">' + n + '</a>'; }).join(" ou ") + '</span></div></li>';
    });
    h += '</ul><p class="aide source-bas">Source : ' + esc(D.source.auteur) + ', page « ' + lien(D.source.url, esc(D.source.page)) +
      ' » publiée le ' + esc(D.source.publication) + '.</p>';
    Site.montrer(P, h, "Numéros d'urgence");
    Array.prototype.forEach.call(document.querySelectorAll("button[data-numero]"), function (b) {
      var n = b.getAttribute("data-numero"), retour;
      b.addEventListener("click", function () {
        Site.copierTexte(n, function () {
          clearTimeout(retour);
          b.classList.add("copie"); b.textContent = n + " copié";
          setTimeout(function () { b.classList.remove("copie"); }, 50);
          retour = setTimeout(function () { b.textContent = "Copier"; }, 5050);
        }, function () { b.textContent = "Sélectionnez le numéro à la main"; });
      });
    });
  }

  P = {
    id: "u", domaine: "sante", menu: "Urgences", nom: "Numéros d'urgence", court: "Urgence",
    bandeau: "numéros publiés par le Ministère de la Santé et du Développement Social le " + D.source.publication + ".",
    resume: "Protection civile, Police, Gendarmerie, Gestion des crises, Garde nationale et Numéro vert Santé : qui appeler, et pour quoi.",
    sourceCourte: "Ministère de la Santé, " + D.source.publication,
    preparer: function () {},
    indexer: function (ajout) {
      D.courts.forEach(function (c) {
        ajout({ nom: c.service, code: c.numero, info: '<b>' + c.numero + '</b>', k: Site.norme(c.service), h: "#/u/", chemin: "Numéro d'urgence" });
      });
      D.autres.forEach(function (a) {
        ajout({ nom: a.service, code: a.numeros[0].replace(/\s/g, ""), info: '<b>' + a.numeros.join(" ou ") + '</b>', k: Site.norme(a.service), h: "#/u/", chemin: "Autre contact utile" });
      });
    },
    route: function (m) { if (!m[0]) page(); else Site.introuvable(); },
    resumeLien: function () { return ""; },
    source: function () {
      return '<p>Les numéros viennent de la page « ' + lien(D.source.url, esc(D.source.page)) + ' » du site du ' + esc(D.source.auteur) +
        ', publiée le ' + esc(D.source.publication) + ' et consultée le ' + esc(D.source.consulte) + '. Les numéros et les explications sont recopiés tels quels.</p>' +
        '<p>Des sites étrangers (conseils aux voyageurs) donnent d\'autres numéros. Ils ne sont pas repris ici : pour une urgence, seule la source malienne officielle est affichée.</p>';
    },
    fichiers: [
      ["data/urgences-mali.csv", "Un numéro par ligne, avec le service et ce pour quoi on l'appelle."],
      ["data/urgences-mali.json", "Les mêmes numéros, avec leur source."]
    ]
  };
  Site.ajouter(P);
})();
