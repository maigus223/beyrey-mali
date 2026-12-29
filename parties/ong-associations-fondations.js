/* Partie « ONG, associations et fondations » : les organisations publiées par cinq sources
   (PADEV-MALI, FONGIM, MaliAtlas, base pS-Eau, Journal officiel), une fiche par organisation.
   Quand plusieurs sources parlent de la même organisation, leurs informations sont réunies,
   chacune avec sa source. Rien n'est ajouté : ce qu'aucune source ne donne reste « non indiqué ». */
(function () {
  "use strict";
  var D = window.ONG_MALI;
  var esc = Site.esc, lien = Site.lien, pluriel = Site.pluriel, norme = Site.norme;
  var P, parId = {}, lettres = [], parType = {}, typesOrdre = [];
  var NOMS = { padev: "PADEV-MALI", fongim: "FONGIM", maliatlas: "MaliAtlas", pseau: "pS-Eau", jo: "Journal officiel", boa: "site de BANK OF AFRICA", padev_denom: "PADEV-MALI, page de l'association (« Dénomination »)", padev_page: "PADEV-MALI, page de l'association", onu_apropos: "Nations unies au Mali, « L'ONU au Mali »", onu_organismes: "Nations unies au Mali, « Organismes de l'ONU au Mali »" };
  var ORG = "Organismes publics et internationaux";
  var NI = "Type non indiqué";

  function lettre(o) { var c = norme(o.nom).charAt(0); return /[A-Z]/.test(c) ? c : "#"; }
  function typeDe(o) { return o.categorie === "organisme" ? ORG : (o.types.length ? o.types[0].valeur : NI); }
  function slug(t) { return norme(t).toLowerCase(); }
  function lieuCourt(o) {
    if (o.lieux.length) return o.lieux[0].valeur;
    if (o.zones.length) return o.zones.join(", ");
    return "";
  }

  function puce(o, sansType) {
    var l = lieuCourt(o), t = sansType ? (o.types.length ? o.types[0].valeur : "") : typeDe(o);
    var info = [t, l].filter(function (x) { return x; }).join(" - ");
    return '<li><a href="#/og/o/' + o.id + '">' + esc(o.nom) + (o.sigle ? ' (' + esc(o.sigle) + ')' : '') + '</a>' +
      (info ? ' <span class="long">' + esc(info) + '</span>' : '') + '</li>';
  }
  function barreLettres(L) {
    return '<p class="lettres">' + lettres.map(function (x) { return '<a href="#/og/l/' + encodeURIComponent(x) + '"' + (x === L ? ' aria-current="page"' : '') + '>' + x + '</a>'; }).join("") + '</p>';
  }

  function accueilPartie() {
    var c = D.chiffres;
    var h = Site.ariane(P, []) + '<h1>ONG, associations et fondations</h1>' +
      '<p class="aide">' + pluriel(D.organisations.length, "organisation", "organisations") + ' publiées par ' +
      'PADEV-MALI, FONGIM, MaliAtlas, la base pS-Eau, le Journal officiel et le site des Nations unies au Mali. Une fiche par organisation : quand plusieurs sources en parlent, ' +
      pluriel(c.fiches_plusieurs_sources, "fiche réunit", "fiches réunissent") + ' leurs informations, chacune avec sa source. Sources relevées le ' + esc(D.source.releve) + '.</p>' +
      '<p class="avis">' + esc(D.source.manque) + ' Journal officiel lu : ' + esc(D.source.jo_lus) + ' ; dernier numéro lu : ' + esc(D.source.jo_dernier) + '.</p>' +
      '<h2>Par type</h2><ul class="grille">';
    typesOrdre.forEach(function (t) {
      h += '<li><a class="cadre" href="#/og/t/' + slug(t) + '"><span class="titre">' + esc(t) + '</span><span class="bas"><span class="compte">' +
        pluriel(parType[t].length, "organisation", "organisations") + '</span></span></a></li>';
    });
    h += '</ul><h2>Par ordre alphabétique</h2><p class="aide">Choisissez une lettre :</p>' + barreLettres(null);
    Site.montrer(P, h, null);
  }

  function pageLettre(L) {
    L = decodeURIComponent(L || "");
    var l = D.organisations.filter(function (o) { return lettre(o) === L; });
    if (!l.length) return Site.introuvable();
    var h = Site.ariane(P, [["Lettre " + L]]) + '<h1>ONG, associations et fondations - ' + esc(L) + '</h1>' + barreLettres(L) +
      '<p class="aide">' + pluriel(l.length, "organisation", "organisations") + ', avec le type et le lieu donnés par les sources.</p>' +
      '<ul class="liste-sante ph-grille">' + l.map(puce).join("") + '</ul>';
    Site.montrer(P, h, "Lettre " + L);
  }

  function pageType(s) {
    var t = typesOrdre.filter(function (x) { return slug(x) === s; })[0];
    if (!t) return Site.introuvable();
    var l = parType[t];
    var h = Site.ariane(P, [[t]]) + '<h1>' + esc(t) + '</h1>' +
      '<p class="aide">' + pluriel(l.length, "organisation", "organisations") + '. ' + (t === ORG ?
        'Ce classement est fait par Beyrey : ce sont des organismes d\'États ou des Nations unies, pas des ONG. Les organismes de l\'ONU viennent des deux pages du site des Nations unies au Mali ; les autres viennent de la catégorie « ONGs et Organismes » de MaliAtlas. Selon la page « L\'ONU au Mali », certaines entités de l\'ONU interviennent à partir de bureaux régionaux ou sous-régionaux.' :
        'Le type est celui que donne la source' + (t === NI ? ' : ici, aucune source ne le précise.' : ' (ou le nom lui-même, quand il commence par « ONG », « Association » ou « Fondation »).')) + '</p>' +
      '<ul class="liste-sante ph-grille">' + l.map(function (o) { return puce(o, t === ORG); }).join("") + '</ul>';
    Site.montrer(P, h, t);
  }

  function fiche(id) {
    var o = parId[id];
    if (!o) return Site.introuvable();
    var L = lettre(o);
    var h = Site.ariane(P, [["Lettre " + L, "#/og/l/" + encodeURIComponent(L)], [o.nom]]) + '<h1>' + esc(o.nom) + '</h1>' +
      '<p class="sous-titre">' + esc(typeDe(o)) + '</p><dl class="fiche">';
    var rien = "Non indiqué par les sources.";
    function l(t, v) { h += '<dt>' + t + '</dt><dd>' + v + '</dd>'; }
    function avecSource(liste) { return liste.map(function (x) { return esc(x.valeur) + ' <span class="long">(' + esc(NOMS[x.source]) + ')</span>'; }).join("<br>"); }
    l("Sigle", o.sigle ? esc(o.sigle) : rien);
    l("Type", (o.types.length ? avecSource(o.types) : (o.categorie === "organisme" ? "" : rien)) + (o.categorie === "organisme" ? (o.types.length ? '<br>' : '') + 'Organisme public ou international <span class="long">(classement Beyrey)</span>' : ""));
    l("Activités", o.activites.length ? esc(o.activites.join(", ")) + ' <span class="long">(PADEV-MALI)</span>' : rien);
    l("Zones d'intervention", o.zones.length ? esc(o.zones.join(", ")) + ' <span class="long">(PADEV-MALI)</span>' : rien);
    l("Ville ou siège", o.lieux.length ? avecSource(o.lieux) : rien);
    l("Téléphone", o.telephone ? esc(o.telephone) + ' <span class="long">(MaliAtlas)</span>' : rien);
    l("Site web", o.site_web ? lien(esc(o.site_web), esc(o.site_web)) : rien);
    if (o.recepisse.length) {
      l("Récépissé", o.recepisse.map(function (r) {
        return 'n°' + esc(r.numero) + ' du ' + esc(r.date) + ', publié au ' + lien(esc(r.lien), "Journal officiel n°" + esc(r.jo));
      }).join("<br>"));
    }
    l("Sources", '<ul class="ressort">' + o.noms_sources.map(function (n) {
      return '<li>' + lien(esc(n.lien), esc(NOMS[n.source])) + ' : « ' + esc(n.valeur) + ' »</li>';
    }).join("") + '</ul>');
    h += '</dl>';
    if (o.remarque) h += '<p class="avis">' + esc(o.remarque) + '</p>';
    if (o.lieux_differents) h += '<p class="avis">Les sources ne donnent pas le même lieu. Les deux sont indiqués, chacun avec sa source.</p>';
    if (o.rapproche_par_sigle) h += '<p class="avis">Ces sources ont été réunies parce qu\'elles donnent le même nom court (sigle). L\'une d\'elles ne donne pas le nom complet : vérifiez sur la source avant de vous y fier.</p>';
    if (o.recepisse.length) h += '<p class="aide">Le but de l\'association et la composition de son bureau sont dans le Journal officiel : ils ne sont pas repris ici.</p>';
    Site.montrer(P, h, o.nom);
  }

  P = {
    id: "og", domaine: "societe", menu: "ONG", nom: "ONG, associations et fondations", court: "ONG",
    bandeau: "Annuaire tiré de six sources publiques, chaque information avec sa source.",
    resume: "Les ONG, associations, fondations et organismes publiés par PADEV-MALI, FONGIM, MaliAtlas, la base pS-Eau, le Journal officiel et les Nations unies au Mali.",
    sourceCourte: "6 sources, décembre 2026",
    preparer: function () {
      D.organisations.forEach(function (o) {
        parId[o.id] = o;
        var L = lettre(o); if (lettres.indexOf(L) < 0) lettres.push(L);
        var t = typeDe(o); (parType[t] = parType[t] || []).push(o);
      });
      lettres.sort();
      typesOrdre = Object.keys(parType).sort(function (a, b) {
        if (a === NI) return 1; if (b === NI) return -1;
        return parType[b].length - parType[a].length;
      });
    },
    indexer: function (ajout) {
      D.organisations.forEach(function (o) {
        ajout({ nom: o.nom + (o.sigle ? " (" + o.sigle + ")" : ""), info: esc(typeDe(o) + (lieuCourt(o) ? " - " + lieuCourt(o) : "")),
          k: norme(o.nom + " " + (o.sigle || "") + " " + o.noms_sources.map(function (n) { return n.valeur; }).join(" ") + " ong association fondation"),
          h: "#/og/o/" + o.id, chemin: typeDe(o) });
      });
    },
    route: function (m) {
      switch (m[0]) {
        case undefined: case "": accueilPartie(); break;
        case "l": pageLettre(m[1]); break;
        case "t": pageType(m[1]); break;
        case "o": fiche(m[1]); break;
        default: Site.introuvable();
      }
    },
    resumeLien: function () { return ""; },
    source: function () {
      var S = D.source.sources, c = D.chiffres;
      return '<p>Les fiches viennent de six sources, relevées le ' + esc(D.source.releve) + ' :</p><ul>' +
        '<li>' + lien(esc(S.padev.url), esc(S.padev.nom)) + ' : ' + pluriel(c.par_source.padev, "fiche", "fiches") + ' (nom, activités, zones d\'intervention) ;</li>' +
        '<li>' + lien(esc(S.fongim.url), esc(S.fongim.nom)) + ' : ' + pluriel(c.par_source.fongim, "ONG internationale", "ONG internationales") + ' (nom, site web) ;</li>' +
        '<li>' + lien(esc(S.maliatlas.url), esc(S.maliatlas.nom)) + ' : ' + pluriel(c.par_source.maliatlas, "fiche", "fiches") + ' (nom, ville, téléphone) ;</li>' +
        '<li>' + lien(esc(S.pseau.url), esc(S.pseau.nom)) + ' : ' + pluriel(c.pseau_lignes, "organisme", "organismes") + ' lus. La base mélange ONG, entreprises, mairies et services de l\'État, et sa liste ne donne pas le type. ' +
          'Seuls sont gardés ceux qui rejoignent une fiche d\'une autre source (' + c.pseau_fusionnees + ') et ceux dont le nom dit « Association », « ONG » ou « Fondation » (' + c.pseau_fiches_propres + ') ;</li>' +
        '<li>' + lien(esc(S.jo.url), esc(S.jo.nom)) + ' : ' + pluriel(c.par_source.jo, "récépissé", "récépissés") + ' (nom, sigle, numéro et date du récépissé, siège), relevés dans le texte des PDF : ' + esc(D.source.jo_lus) + '. Pour quelques numéros très longs, la fin du texte n\'a pas pu être lue : des récépissés peuvent y manquer.</li>' +
        '<li>' + lien(esc(S.onu_apropos.url), esc(S.onu_apropos.nom)) + ' (21 entités, avec la mention que certaines interviennent à partir de bureaux régionaux ou sous-régionaux) et ' + lien(esc(S.onu_organismes.url), esc(S.onu_organismes.nom)) + ' (26 entités). Les deux pages ne donnent pas tout à fait la même liste : chaque fiche dit quelle page la cite. Ces pages ne donnent que les sigles, sans nom complet ;</li>' +
        '<li>' + lien(esc(S.boa.url), esc(S.boa.nom)) + ' : la fiche de la Fondation BOA.</li></ul>' +
        '<h2>Ce qui a été fait sur la liste</h2><ul>' +
        '<li>Les noms sont recopiés tels que chaque source les écrit. Chaque fiche donne le nom tel qu\'il est écrit dans chacune de ses sources.</li>' +
        '<li>Pour PADEV-MALI, la liste ne donne souvent que le sigle : le nom complet est pris sur la page de chaque association, à la ligne « Dénomination » (' + c.denominations_padev + ' fiches), et cette page est citée sur la fiche.</li>' +
        '<li>Une rubrique « Organismes publics et internationaux » (' + c.organismes + ' fiches) réunit les organismes de l\'ONU et quelques organismes d\'États (GIZ, LuxDev, IRD, Corps de la Paix) que MaliAtlas range dans « ONGs et Organismes ». Ce classement est fait par Beyrey et la fiche le dit.</li>' +
        '<li>Une organisation présente dans plusieurs sources a une seule fiche (' + c.fiches_plusieurs_sources + ' fiches). Quand les sources ne donnent pas le même lieu, les deux lieux sont gardés.</li>' +
        '<li>Quand le rapprochement ne repose que sur le sigle, la fiche le signale (' + c.rapprochees_par_sigle + ' fiches).</li>' +
        '<li>Les membres des bureaux publiés au Journal officiel ne sont pas repris : ce sont des personnes privées.</li>' +
        '<li>' + esc(D.source.manque) + '</li></ul>';
    },
    fichiers: [
      ["data/ong-associations-fondations-mali.csv", "Une organisation par ligne, avec son type, ses activités, ses zones, sa ville ou son siège, son téléphone, son site web, son récépissé et ses sources."],
      ["data/ong-associations-fondations-mali.json", "Les mêmes données, avec chaque information rattachée à sa source."]
    ]
  };
  Site.ajouter(P);
})();
