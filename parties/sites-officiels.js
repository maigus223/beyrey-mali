/* Partie « Sites officiels de l'État » : les sites web de la Présidence, de la Primature, des institutions
   et des ministères du gouvernement nommé par le décret n°2026-0062/PT-RM du 12 février 2026 (modifié le
   4 mai 2026), avec, sous chacun, les services qui en dépendent. Un service est rangé sous un ministère
   seulement si un texte officiel ou un site officiel le dit. Chaque adresse a été ouverte le jour du relevé :
   ce qui n'a pas pu être ouvert est marqué « non vérifié », ce qui est mort ou douteux « site non trouvé ». */
(function () {
  "use strict";
  var D = window.SITES_OFFICIELS_MALI, S = D.sources;
  var esc = Site.esc, lien = Site.lien, pluriel = Site.pluriel, norme = Site.norme;
  var P, parId = {};
  var CAT = [
    ["institution", "Institutions de la République", "La Présidence, la Primature et les institutions que nomme l'article 36 de la Constitution du 22 juillet 2023 (pendant la Transition, le Conseil National de Transition tient le rôle du Parlement)."],
    ["ministere", "Gouvernement : les ministères", "Dans l'ordre du décret n°2026-0062/PT-RM du 12 février 2026 portant nomination des membres du Gouvernement, modifié le 4 mai 2026."],
    ["autorites", "Autorités administratives indépendantes", ""],
    ["autres", "Autres sites publics", ""]
  ];
  var ETAT = { verifie: "vérifié", non_verifie: "non vérifié", non_trouve: "site non trouvé" };

  function court(u) { return u.replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/$/, ""); }
  function badge(x) { var e = typeof x === "string" ? x : x.etat; return '<span class="so-etat so-' + e + '">' + esc(typeof x === "string" ? (ETAT[e] || "") : (e === "panne" ? x.etat_texte : ETAT[e])) + '</span>'; }
  function etatTexte(x) { return x.etat === "panne" ? x.etat_texte : ETAT[x.etat]; }
  function constat(x) {
    var qui = x.par ? ", " + x.par : "";
    return '<p class="so-constat">' + (x.etat === "non_trouve" && !x.par ? "" : "Constaté le " + esc(D.releve) + esc(qui) + " : ") + esc(x.constat) + ".</p>";
  }
  // L'adresse : un lien seulement si la page a été ouverte et vérifiée
  function adresse(x) {
    if (x.etat === "verifie") return lien(esc(x.url), esc(court(x.url)));
    if (x.etat === "non_verifie" || x.etat === "panne") return '<span class="so-adresse">' + esc(court(x.url)) + '</span>';
    return "";
  }
  function sourceLien(k) { return lien(esc(S[k].url), esc(S[k].titre)); }
  function rattachement(r) {
    if (!r.source) return '<p class="so-ratt">Ministère de tutelle : ' + esc(r.texte) + '.</p>';
    var src = S[r.source] ? sourceLien(r.source) : (r.url ? lien(esc(r.url), esc(court(r.url))) : "site du service");
    return '<p class="so-ratt">Rattachement : ' + esc(r.texte) + ' <span class="long">(source : ' + src + ')</span></p>';
  }
  function services(g) { return g.services.length ? pluriel(g.services.length, "service avec site", "services avec site") : "aucun service avec site"; }
  function compte(g) {
    var p = [];
    if (g.site.etat) p.push("site : " + etatTexte(g.site));
    p.push(g.services.length ? pluriel(g.services.length, "service avec site", "services avec site") : "aucun service avec site");
    return p.join(" - ");
  }

  function accueilPartie() {
    var c = D.chiffres;
    var h = Site.ariane(P, []) + '<h1>Sites officiels de l\'État</h1>' +
      '<p class="aide">Les sites web de la Présidence, de la Primature, des institutions, des ' + c.ministeres + ' départements du Gouvernement (27 ministères et le ministre délégué chargé des Réformes politiques) et des autorités indépendantes, avec sous chacun les services qui en dépendent. Les adresses ont été ouvertes une par une le ' + esc(D.releve) + '.</p>' +
      '<p class="avis">Liste non complète : seuls les services pour lesquels un site a été trouvé sont donnés, et les sites de l\'État changent souvent. Vérifiez l\'adresse avant de vous y fier.</p>' +
      '<ul class="so-legende"><li>' + badge("verifie") + ' la page a été ouverte le ' + esc(D.releve) + ' et elle dit être cet organisme (' + c.verifies + ')</li>' +
      (c.en_panne ? '<li><span class="so-etat so-panne">ne s\'ouvre pas</span> le site ne s\'ouvre pas : ce qui s\'affiche est écrit (par exemple « compte d\'hébergement suspendu »), et l\'adresse est donnée sans lien (' + c.en_panne + ')</li>' : '') +
      (c.non_verifies ? '<li>' + badge("non_verifie") + ' adresse trouvée, mais le site n\'a pas pu être ouvert ce jour-là : elle est donnée sans lien (' + c.non_verifies + ')</li>' : '') +
      '<li>' + badge("non_trouve") + ' aucun site trouvé, ou adresse morte ou douteuse (' + c.non_trouves + ')</li></ul>';
    CAT.forEach(function (t) {
      var l = D.groupes.filter(function (g) { return g.categorie === t[0]; });
      h += '<h2 class="so-titre-cat so-cat-' + t[0] + '">' + esc(t[1]) + (l.length > 1 ? ' (' + l.length + ')' : '') + '</h2>' + (t[2] ? '<p class="aide">' + esc(t[2]) + '</p>' : '') + '<ul class="grille">';
      l.forEach(function (g) {
        h += '<li><a class="cadre so-cat-' + g.categorie + '" href="#/so/g/' + g.id + '"><span class="titre">' + esc(g.nom) + '</span><span class="bas"><span class="compte">' + (g.site.etat ? badge(g.site) + ' ' : '') + esc(services(g)) + '</span></span></a></li>';
      });
      h += '</ul>';
    });
    Site.montrer(P, h, null);
  }

  function ligneService(s) {
    return '<li class="so-service"><h3>' + esc(s.nom) + (s.sigle ? ' <span class="long">(' + esc(s.sigle) + ')</span>' : '') + '</h3>' +
      '<p>' + badge(s) + ' ' + adresse(s) + '</p>' + constat(s) +
      rattachement(s.rattachement) + '</li>';
  }

  function pageGroupe(id) {
    var g = parId[id];
    if (!g) return Site.introuvable();
    var cat = CAT.filter(function (t) { return t[0] === g.categorie; })[0];
    var h = Site.ariane(P, [[g.nom]]) + '<h1>' + esc(g.nom) + '</h1><p class="sous-titre">' + esc(cat[1]) + '</p>';
    if (g.site.etat) {
      h += '<h2>Site officiel</h2><div class="so-site"><p>' + badge(g.site) + ' ' + adresse(g.site) + '</p>' + constat(g.site) +
        (g.source_groupe ? '<p class="so-ratt">Source : ' + sourceLien(g.source_groupe) + '</p>' : '') + '</div>';
    }
    if (g.categorie === "ministere" || g.categorie === "institution") h += '<h2>Services qui en dépendent, avec un site (' + g.services.length + ')</h2>';
    else h += '<h2>Liste (' + g.services.length + ')</h2>';
    h += g.services.length ? '<ul class="so-services">' + g.services.map(ligneService).join("") + '</ul>' : '<p>Aucun service avec un site propre n\'a été trouvé.</p>';
    if (g.remarques.length) h += '<h2>À savoir</h2><ul>' + g.remarques.map(function (r) { return '<li>' + esc(r) + '</li>'; }).join("") + '</ul>';
    Site.montrer(P, h, g.nom);
  }

  P = {
    id: "so", domaine: "etat", menu: "Sites de l'État", nom: "Sites officiels de l'État", court: "Sites",
    bandeau: "les sites de la Présidence, de la Primature, des institutions et des ministères, avec leurs services, vérifiés le " + D.releve + ".",
    resume: "Les sites web de la Présidence, de la Primature, des institutions et de chaque ministère, avec les services qui dépendent de chacun.",
    sourceCourte: "Journal officiel, sites vérifiés le " + D.releve,
    preparer: function () { D.groupes.forEach(function (g) { parId[g.id] = g; }); },
    indexer: function (ajout) {
      D.groupes.forEach(function (g) {
        ajout({ nom: g.nom, info: esc(g.site.etat ? "Site : " + etatTexte(g.site) : "Sites officiels"), k: norme(g.nom + " site officiel " + (g.site.url || "")), h: "#/so/g/" + g.id, chemin: compte(g) });
        g.services.forEach(function (s) {
          ajout({ nom: s.nom + (s.sigle ? " (" + s.sigle + ")" : ""), info: esc("Site : " + etatTexte(s)), k: norme(s.nom + " " + s.sigle + " " + s.url + " site"), h: "#/so/g/" + g.id, chemin: g.nom });
        });
      });
    },
    route: function (m) {
      switch (m[0]) {
        case undefined: case "": accueilPartie(); break;
        case "g": pageGroupe(m[1]); break;
        default: Site.introuvable();
      }
    },
    resumeLien: function () { return ""; },
    source: function () {
      return '<p>Les groupes et les rattachements viennent de ces textes officiels :</p><ul>' +
        ["dec62", "dec255", "dec469", "const", "loi2022", "dec2018", "koulouba_ai", "koulouba_sr"].map(function (k) { return '<li>' + sourceLien(k) + '</li>'; }).join("") + '</ul>' +
        '<p>Pour les services que ces textes ne permettent pas de ranger, la source est le site du service ou du ministère lui-même : elle est donnée sur chaque fiche.</p>' +
        '<h2>Ce qui a été fait</h2><ul>' +
        '<li>La liste des ministères est celle du décret n°2026-0062/PT-RM du 12 février 2026. Les numéros spéciaux du Journal officiel parus jusqu\'au 14 décembre 2026 ont été lus : seuls les décrets du 4 mai 2026 sur la Défense la modifient.</li>' +
        '<li>Chaque adresse a été ouverte le ' + esc(D.releve) + '. Une adresse est donnée comme lien seulement si la page s\'est ouverte et dit être cet organisme. Quand un site ne s\'ouvrait pas, il a été ouvert une seconde fois le même jour, depuis un autre ordinateur, avec une capture d\'écran : si la page s\'ouvre, le lien est donné ; sinon, ce qui s\'affiche est écrit (compte d\'hébergement suspendu, erreur du site, adresse introuvable, pas de réponse) et l\'adresse est donnée sans lien. Une adresse morte, en maintenance, piratée ou reprise par un autre site n\'est pas donnée : « site non trouvé ».</li>' +
        '<li>Un service est rangé sous un ministère seulement si un texte officiel ou un site officiel le dit. Le décret n°2026-0469/PM-RM du 4 août 2026 a pu être lu jusqu\'au début de la partie du ministère de l\'Entrepreneuriat national ; pour les ministères suivants, les rattachements viennent des sites eux-mêmes.</li>' +
        '<li>Quand deux sources ne disent pas la même chose (deux adresses, deux ministères), les deux sont données dans « À savoir ».</li>' +
        '<li>Les pages Facebook et autres réseaux ne sont pas données : seulement des sites web.</li>' +
        '<li>Les ambassades, les universités et les structures de santé ne sont pas répétées ici : elles ont leur propre partie.</li></ul>';
    },
    fichiers: [
      ["data/sites-officiels-mali.csv", "Une ligne par site (groupe ou service), avec son état le jour du relevé, ce qui a été constaté et la source du rattachement."],
      ["data/sites-officiels-mali.json", "Les mêmes données, avec les remarques de chaque groupe et le détail des sources."]
    ]
  };
  Site.ajouter(P);
})();
