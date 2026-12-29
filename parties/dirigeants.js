/* Partie « Dirigeants » : les Chefs d'État, les Premiers ministres et les présidents de l'Assemblée
   nationale (puis du Conseil National de Transition) du Mali depuis 1960. Noms, titres et dates
   recopiés tels quels depuis les pages officielles de la Présidence, de la Primature et de
   l'Assemblée nationale, et depuis le Journal officiel ; quelques dates viennent de la presse,
   signalées comme telles. */
(function () {
  "use strict";
  var D = window.DIRIGEANTS_MALI, S = D.sources;
  var esc = Site.esc, lien = Site.lien, norme = Site.norme;
  var P;

  function sources(e) {
    return '<p class="aide dg-src">Sources : ' + e.sources.map(function (k) {
      if (k === "presse") return 'presse, ' + lien(esc(e.presse.url), esc(e.presse.titre)) + ' (aucun texte officiel trouvé en ligne)';
      return S[k].url ? lien(esc(S[k].url), esc(S[k].titre)) : esc(S[k].titre);
    }).join(" ; ") + '</p>';
  }
  function ligne(label, val) { return val ? '<li><b>' + label + ' :</b> ' + esc(val) + '</li>' : ""; }
  function fiche(e, n, corps) {
    return '<li class="dg-fiche' + (e.actuel ? ' dg-actuel' : '') + '"><span class="dg-num">' + n + '</span><div><h3>' + esc(e.nom) + (e.actuel ? ' <span class="dg-encours">en fonction</span>' : '') + '</h3><ul>' + corps + '</ul>' +
      (e.note ? '<p>' + esc(e.note) + '</p>' : '') + sources(e) + '</div></li>';
  }

  function accueilPartie() {
    var h = Site.ariane(P, []) + '<h1>Dirigeants du Mali depuis 1960</h1>' +
      '<p class="aide">Les Chefs d\'État, les Premiers ministres et les présidents de l\'Assemblée nationale, de l\'indépendance à aujourd\'hui, d\'après les pages officielles de la Présidence, de la Primature et de l\'Assemblée nationale, et le Journal officiel.</p>' +
      '<ul class="grille">' +
      '<li><a class="cadre" href="#/dg/p"><span class="titre">Chefs d\'État</span><span class="bas"><span class="compte">' + D.presidents.length + ' noms, de 1960 à aujourd\'hui</span></span></a></li>' +
      '<li><a class="cadre" href="#/dg/pm"><span class="titre">Premiers ministres</span><span class="bas"><span class="compte">' + D.premiers_ministres.length + ' nominations, de 1960 à aujourd\'hui</span></span></a></li>' +
      '<li><a class="cadre" href="#/dg/an"><span class="titre">Présidents de l\'Assemblée nationale</span><span class="bas"><span class="compte">' + D.assemblee.length + ' noms, puis le Conseil National de Transition</span></span></a></li></ul>' +
      '<p class="avis">Les dates sont écrites comme chaque source les donne : parfois l\'année seulement, parfois le jour. Quand deux sources officielles ne disent pas la même chose, les deux sont affichées.</p>';
    Site.montrer(P, h, null);
  }

  function pagePresidents() {
    var h = Site.ariane(P, [["Chefs d'État"]]) + '<h1>Chefs d\'État</h1>' +
      '<p class="aide">Dans l\'ordre de la liste « Les anciens Chefs d\'État du Mali » de la Présidence, puis le Chef de l\'État en fonction. La Présidence ne met pas dans cette liste les périodes de transition de 1991-1992 et de mars-avril 2012 : le site ne les ajoute pas.</p><ol class="dg-liste">';
    D.presidents.forEach(function (e, i) {
      h += fiche(e, i + 1, ligne("Titre", e.titre) + ligne("Période", e.periode) + ligne("Début", e.debut_detail) + ligne("Fin", e.fin_detail) + ligne("Naissance", e.naissance) + ligne("Décès", e.deces));
    });
    Site.montrer(P, h + '</ol>', "Chefs d'État");
  }

  function pagePM() {
    var h = Site.ariane(P, [["Premiers ministres"]]) + '<h1>Premiers ministres</h1>' +
      '<p class="aide">Jusqu\'en 2015 : dates et parti d\'après l\'ancienne page de la Primature. Depuis 2015 : le décret de nomination publié au Journal officiel. Quand la page actuelle de la Primature écrit le nom autrement, cette écriture est donnée aussi.</p>' +
      '<p class="aide">Poste de Premier ministre aboli : ' + D.postes_abolis.map(function (a) { return "de " + esc(a.de) + " à " + esc(a.a); }).join(", ") + ' (ancienne page de la Primature).' + (D.postes_abolis_remarque ? ' ' + esc(D.postes_abolis_remarque) : '') + '</p><ol class="dg-liste">';
    D.premiers_ministres.forEach(function (e, i) {
      h += fiche(e, i + 1, ligne("Titre", e.titre) + ligne("Début", e.debut) + ligne("Fin", e.fin) + ligne("Parti", e.parti) + ligne("Nomination", e.decret) + ligne("Écrit sur primature.ml (2026)", e.nom_primature_2026 && e.nom_primature_2026 !== e.nom ? e.nom_primature_2026 : ""));
    });
    Site.montrer(P, h + '</ol>', "Premiers ministres");
  }

  function pageAN() {
    var h = Site.ariane(P, [["Présidents de l'Assemblée nationale"]]) + '<h1>Présidents de l\'Assemblée nationale</h1>' +
      '<p class="aide">Jusqu\'en 2013 : d\'après la page « Anciens présidents » de l\'Assemblée nationale. Il n\'y a pas de président entre les législatures 1961-1967 et 1979-1985 dans cette liste.</p><ol class="dg-liste">';
    D.assemblee.forEach(function (e, i) {
      h += fiche(e, i + 1, ligne("Titre", e.titre) + ligne("Période", e.periode));
    });
    h += '</ol><h2>Conseil National de Transition</h2><ol class="dg-liste">';
    D.cnt.forEach(function (e, i) { h += fiche(e, i + 1, ligne("Titre", e.titre) + ligne("Période", e.periode)); });
    Site.montrer(P, h + '</ol>', "Présidents de l'Assemblée nationale");
  }

  P = {
    id: "dg", domaine: "etat", menu: "Dirigeants", nom: "Dirigeants", court: "Dir.",
    bandeau: "Chefs d'État, Premiers ministres et présidents de l'Assemblée nationale depuis 1960.",
    resume: "Les Chefs d'État, Premiers ministres et présidents de l'Assemblée nationale du Mali depuis 1960.",
    sourceCourte: "Présidence, Primature, Assemblée, JO",
    preparer: function () {},
    indexer: function (ajout) {
      D.presidents.forEach(function (e) { ajout({ nom: e.nom, info: "Chef de l'État", k: norme(e.nom + " president chef d etat"), h: "#/dg/p", chemin: e.periode }); });
      D.premiers_ministres.forEach(function (e) { ajout({ nom: e.nom, info: e.homonyme ? "Premier ministre (homonyme du Président de 1960)" : "Premier ministre", k: norme(e.nom + " " + (e.nom_primature_2026 || "") + " premier ministre"), h: "#/dg/pm", chemin: e.debut || e.decret }); });
      D.assemblee.concat(D.cnt).forEach(function (e) { ajout({ nom: e.nom, info: e.titre && e.titre.indexOf("CNT") >= 0 ? "Président du CNT" : "Président de l'Assemblée nationale", k: norme(e.nom + " president assemblee nationale"), h: "#/dg/an", chemin: e.periode }); });
    },
    route: function (m) {
      switch (m[0]) {
        case undefined: case "": accueilPartie(); break;
        case "p": pagePresidents(); break;
        case "pm": pagePM(); break;
        case "an": pageAN(); break;
        default: Site.introuvable();
      }
    },
    resumeLien: function () { return ""; },
    source: function () {
      return '<p>Données relevées le ' + esc(D.releve) + ' :</p><ul>' + Object.keys(S).filter(function (k) { return k !== "presse"; }).map(function (k) {
        return '<li>' + (S[k].url ? lien(esc(S[k].url), esc(S[k].titre)) : esc(S[k].titre)) + ' : ' + esc(S[k].note) + '.</li>';
      }).join("") + '</ul><h2>Ce qui a été fait</h2><ul>' +
        '<li>Les noms, titres et dates sont recopiés tels que chaque source les écrit ; les différences entre sources sont gardées et affichées.</li>' +
        '<li>Cinq dates n\'ont pas de texte officiel en ligne : l\'élection d\'Issaka Sidibé (2014), celle de Moussa Timbiné (2020), celle de Malick Diaw à la tête du CNT (2020), la décision de la Cour constitutionnelle du 28 mai 2021 et le décès d\'Ibrahim Boubacar Keïta (16 janvier 2022). Elles viennent de la presse, nommée sur chaque fiche.</li>' +
        '<li>Les sites koulouba.ml, primature.gov.ml et assemblee-nationale.ml ne s\'ouvrent pas ou bloquent les visiteurs : leurs pages officielles ont été lues par leurs copies sur archive.org.</li>' +
        '<li>Le site ne donne pas d\'avis et ne qualifie pas les périodes : il recopie ce que disent les sources.</li></ul>';
    },
    fichiers: [
      ["data/dirigeants-mali.csv", "Une ligne par personne et par fonction, avec dates, parti, décret, naissance, décès et sources."],
      ["data/dirigeants-mali.json", "Les mêmes données, avec le détail de chaque source."]
    ]
  };
  Site.ajouter(P);
})();
