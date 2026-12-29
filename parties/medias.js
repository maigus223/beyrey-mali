/* Partie « Médias » : radios, télévisions et distributeurs autorisés au Mali, recopiés tels quels
   depuis les répertoires de la Haute Autorité de la Communication (HAC), et les radios, télévisions
   et le distributeur retenus par sa décision du 3 juillet 2025. */
(function () {
  "use strict";
  var D = window.MEDIAS_MALI, S = D.source, DEC = D.decision_2025;
  var esc = Site.esc, lien = Site.lien, pluriel = Site.pluriel, norme = Site.norme;
  var P, parZone = {}, nbRadios = 0, nbTeles = 0;

  // Noms de zone écrits par la HAC en capitales : affichage lisible, le nom reste reconnaissable
  var JOLIS = { BAMAKO: "Bamako", KAYES: "Kayes", KOULIKORO: "Koulikoro", SIKASSO: "Sikasso", SEGOU: "Ségou", MOPTI: "Mopti", TOMBOUCTOU: "Tombouctou", GAO: "Gao", MENAKA: "Ménaka", KIDAL: "Kidal" };
  function joli(z) { return JOLIS[z] || z; }
  function cleZone(z) { return norme(z).toLowerCase(); }

  function avis() {
    return '<p class="avis">Listes publiées par la HAC sur son site, recopiées telles quelles (fautes comprises). ' +
      'Elles peuvent être en retard : la liste des télévisions date de mai 2023, et les radios et télévisions retenues en juillet 2025 n\'y figurent pas encore (voir ' + lien("#/md/2025", "les autorisations de 2025") + ').</p>';
  }
  function tableau(entetes, lignes) {
    return '<div class="defile"><table class="tableau texte"><thead><tr>' + entetes.map(function (e) { return '<th>' + e + '</th>'; }).join("") +
      '</tr></thead><tbody>' + lignes.map(function (l) { return '<tr>' + l.map(function (c, i) { return '<td data-titre="' + entetes[i] + '">' + (c === "" ? "-" : esc(c)) + '</td>'; }).join("") + '</tr>'; }).join("") + '</tbody></table></div>';
  }

  function accueilPartie() {
    var h = Site.ariane(P, []) + '<h1>Médias autorisés au Mali</h1>' +
      '<p class="aide">' + pluriel(nbRadios, "radio", "radios") + ', ' + pluriel(nbTeles, "télévision", "télévisions") + ' et ' + D.distributeurs.length + ' distributeurs dans les répertoires de la Haute Autorité de la Communication (HAC).</p>' + avis() +
      '<h2>Radios par zone (' + nbRadios + ')</h2><p class="aide">Répertoire des radios mis à jour par la HAC le ' + esc(S.radios.mise_a_jour) + '.</p><ul class="grille">';
    D.radios.forEach(function (z) {
      h += '<li><a class="cadre" href="#/md/r/' + cleZone(z.zone) + '"><span class="titre">' + esc(joli(z.zone)) + '</span><span class="bas"><span class="compte">' +
        (z.radios.length ? pluriel(z.radios.length, "radio", "radios") : "Zone annoncée par la HAC, sans radio dans la liste") + '</span></span></a></li>';
    });
    h += '</ul><h2>Radios internationales (' + D.radios_internationales.length + ')</h2>' +
      tableau(["Nom", "Convention"], D.radios_internationales.map(function (r) { return [r.nom, r.convention]; })) +
      '<h2>Télévisions et distributeurs</h2><ul class="grille">' +
      '<li><a class="cadre" href="#/md/t"><span class="titre">Télévisions</span><span class="bas"><span class="compte">' + nbTeles + ' télévisions, liste du ' + esc(S.televisions.mise_a_jour) + '</span></span></a></li>' +
      '<li><a class="cadre" href="#/md/d"><span class="titre">Distributeurs</span><span class="bas"><span class="compte">' + D.distributeurs.length + ' distributeurs (bouquets), liste du ' + esc(S.distributeurs.mise_a_jour) + '</span></span></a></li>' +
      '<li><a class="cadre" href="#/md/2025"><span class="titre">Autorisations de 2025</span><span class="bas"><span class="compte">' + DEC.radios.length + ' radios, ' + DEC.televisions.length + ' télévisions et ' + DEC.distributeurs.length + ' distributeur retenus le 3 juillet 2025</span></span></a></li></ul>';
    Site.montrer(P, h, null);
  }

  function pageZone(cle) {
    var z = parZone[cle];
    if (!z) return Site.introuvable();
    var h = Site.ariane(P, [["Radios de la zone " + joli(z.zone)]]) + '<h1>Radios de la zone ' + esc(joli(z.zone)) + '</h1>' +
      '<p class="aide">« ' + esc(z.titre_hac) + ' » dans le répertoire de la HAC (mis à jour le ' + esc(S.radios.mise_a_jour) + '). Le nom de la radio est souvent suivi de sa localité.</p>';
    if (!z.radios.length) h += '<p>La HAC annonce cette zone dans son répertoire, mais aucune radio n\'y est écrite.</p>';
    else h += tableau(["N°", "Nom de la radio", "Type", "Fréquence", "Convention"], z.radios.map(function (r) { return [r.numero, r.nom, r.typologie, r.frequence, r.convention]; }));
    h += avis();
    Site.montrer(P, h, "Radios de la zone " + joli(z.zone));
  }

  function pageTeles() {
    var h = Site.ariane(P, [["Télévisions"]]) + '<h1>Télévisions</h1><p class="aide">Répertoire des télévisions de la HAC, mis à jour le ' + esc(S.televisions.mise_a_jour) + '. La HAC ne donne ni chaîne ni fréquence.</p>';
    D.televisions.forEach(function (z) {
      h += '<h2>' + esc(joli(z.zone)) + ' (' + z.televisions.length + ')</h2>' + tableau(["N°", "Télévision", "Type"], z.televisions.map(function (t) { return [t.numero, t.nom, t.typologie]; }));
    });
    h += avis();
    Site.montrer(P, h, "Télévisions");
  }

  function pageDistrib() {
    var h = Site.ariane(P, [["Distributeurs"]]) + '<h1>Distributeurs</h1><p class="aide">Les sociétés autorisées à vendre des bouquets de chaînes, d\'après le répertoire de la HAC mis à jour le ' + esc(S.distributeurs.mise_a_jour) + '.</p>' +
      tableau(["N°", "Nom", "Convention"], D.distributeurs.map(function (d) { return [String(d.numero), d.nom, d.convention]; })) + avis();
    Site.montrer(P, h, "Distributeurs");
  }

  function page2025() {
    var regions = [];
    DEC.radios.forEach(function (r) { if (regions.indexOf(r.region) < 0) regions.push(r.region); });
    var h = Site.ariane(P, [["Autorisations de 2025"]]) + '<h1>Radios et télévisions retenues en 2025</h1>' +
      '<p class="aide">' + esc(DEC.texte) + '.</p>' +
      '<p class="aide">Le nom et la localité sont écrits comme dans la décision, dans la même case.</p><p class="avis">Ces radios et télévisions sont retenues : d\'après l\'article 3 de la décision, chacune doit encore signer son autorisation d\'exploitation et sa convention avec la HAC. ' + esc(DEC.sans_candidat) + '</p>' +
      '<h2>Radios (' + DEC.radios.length + ')</h2>';
    regions.forEach(function (rg) {
      var l = DEC.radios.filter(function (r) { return r.region === rg; });
      h += '<h3>' + esc(rg) + ' (' + l.length + ')</h3>' + tableau(["N°", "Radio et localité", "Type"], l.map(function (r) { return [String(r.numero), (r.nom + " " + r.localite).trim(), r.typologie]; }));
    });
    h += '<h2>Télévisions (' + DEC.televisions.length + ')</h2>' + tableau(["N°", "Télévision et localité", "Zone de service", "Type"], DEC.televisions.map(function (t) { return [String(t.numero), (t.nom + " " + t.localite).trim(), t.region, t.typologie]; })) +
      '<h2>Distributeur (' + DEC.distributeurs.length + ')</h2>' + tableau(["N°", "Nom du service", "Mode de distribution", "Zone de service"], DEC.distributeurs.map(function (d) { return [String(d.numero), d.nom, d.mode, d.region]; })) +
      '<p class="aide">La décision donne aussi le nom et le téléphone de chaque promoteur : ce sont des numéros de personnes, le site ne les recopie pas.</p>';
    Site.montrer(P, h, "Autorisations de 2025");
  }

  P = {
    id: "md", domaine: "societe", menu: "Médias", nom: "Médias", court: "Médias",
    bandeau: "radios, télévisions et distributeurs autorisés, répertoires de la HAC.",
    resume: "Les radios, télévisions et distributeurs autorisés par la Haute Autorité de la Communication.",
    sourceCourte: "HAC, répertoires des médias",
    preparer: function () {
      D.radios.forEach(function (z) { parZone[cleZone(z.zone)] = z; nbRadios += z.radios.length; });
      D.televisions.forEach(function (z) { nbTeles += z.televisions.length; });
    },
    indexer: function (ajout) {
      D.radios.forEach(function (z) {
        z.radios.forEach(function (r) {
          ajout({ nom: r.nom, info: "Radio, zone " + esc(joli(z.zone)), k: norme(r.nom + " radio"), h: "#/md/r/" + cleZone(z.zone), chemin: r.frequence ? "Fréquence " + r.frequence : "Radio" });
        });
      });
      D.televisions.forEach(function (z) {
        z.televisions.forEach(function (t) { ajout({ nom: t.nom, info: "Télévision, " + esc(joli(z.zone)), k: norme(t.nom + " television"), h: "#/md/t", chemin: "Télévision" }); });
      });
      D.distributeurs.forEach(function (d) { ajout({ nom: d.nom, info: "Distributeur de chaînes", k: norme(d.nom), h: "#/md/d", chemin: "Distributeur" }); });
      DEC.radios.forEach(function (r) { ajout({ nom: r.nom + (r.localite ? " " + r.localite : ""), info: "Radio retenue en 2025", k: norme(r.nom + " " + r.localite + " radio"), h: "#/md/2025", chemin: r.region }); });
      DEC.televisions.forEach(function (t) { ajout({ nom: t.nom + (t.localite ? " " + t.localite : ""), info: "Télévision retenue en 2025", k: norme(t.nom + " " + t.localite + " television"), h: "#/md/2025", chemin: t.region }); });
    },
    route: function (m) {
      switch (m[0]) {
        case undefined: case "": accueilPartie(); break;
        case "r": pageZone(m[1]); break;
        case "t": pageTeles(); break;
        case "d": pageDistrib(); break;
        case "2025": page2025(); break;
        default: Site.introuvable();
      }
    },
    resumeLien: function () { return ""; },
    source: function () {
      return '<p>Les listes viennent du « Répertoire des médias » de la Haute Autorité de la Communication (HAC), relevé le ' + esc(S.releve) + ' :</p><ul>' +
        '<li>' + lien(esc(S.radios.url), esc(S.radios.titre)) + ' (page mise à jour le ' + esc(S.radios.mise_a_jour) + ')</li>' +
        '<li>' + lien(esc(S.televisions.url), esc(S.televisions.titre)) + ' (page mise à jour le ' + esc(S.televisions.mise_a_jour) + ')</li>' +
        '<li>' + lien(esc(S.distributeurs.url), esc(S.distributeurs.titre)) + ' (page mise à jour le ' + esc(S.distributeurs.mise_a_jour) + ')</li></ul>' +
        '<p>Les autorisations de 2025 viennent de la ' + lien(esc(DEC.url), esc(DEC.texte)) + ' (copie dans le dossier docs du site).</p>' +
        '<h2>Ce qui a été fait sur les listes</h2><ul>' +
        '<li>Les noms, types, fréquences et conventions sont recopiés tels quels, fautes comprises (« 105 z », « N°du 31/01/2020 »...). La copie a été comparée par programme aux pages de la HAC : elles sont identiques.</li>' +
        '<li>La HAC annonce une zone Kidal dans son répertoire des radios, sans aucune radio : le site l\'affiche ainsi.</li>' +
        '<li>La décision de 2025 est un document scanné : sa liste a été recopiée à la main, page par page, et ses totaux (94 radios, 14 télévisions, 1 distributeur) ont été vérifiés.</li>' +
        '<li>La décision donne le nom et le téléphone des promoteurs : ce sont des numéros de personnes, le site ne les recopie pas.</li>' +
        '<li>Les retraits ou suspensions décidés par la HAC après la mise à jour de ses répertoires n\'y figurent pas forcément.</li></ul>';
    },
    fichiers: [
      ["data/medias-mali.csv", "Une radio, télévision ou distributeur par ligne, avec sa liste, sa zone, son type, sa fréquence et sa convention."],
      ["data/medias-mali.json", "Les mêmes données, rangées par liste et par zone, avec les sources."]
    ]
  };
  Site.ajouter(P);
})();
