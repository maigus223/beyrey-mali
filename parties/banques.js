/* Partie « Banques » : la BCEAO, les banques et les établissements financiers agréés au Mali,
   avec leur siège et leurs agences. Noms, adresses, numéros et horaires recopiés tels quels
   depuis l'annuaire BCEAO 2025 (et le site de la BNDA pour ses agences). */
(function () {
  "use strict";
  var D = window.BANQUES_MALI, DEC = window.DECOUPAGE_MALI_2023;
  var esc = Site.esc, lien = Site.lien, pluriel = Site.pluriel, norme = Site.norme;
  var P, parId = {}, etabs = [], parCle = {}, parRegion = {};
  var CATEGORIES = ["Banque centrale", "Banque", "Établissement financier à caractère bancaire", "Établissement de paiement", "Établissement de monnaie électronique"];
  var TITRES = { "Banque centrale": "Banque centrale", "Banque": "Banques", "Établissement financier à caractère bancaire": "Établissements financiers à caractère bancaire", "Établissement de paiement": "Établissements de paiement", "Établissement de monnaie électronique": "Établissements de monnaie électronique" };
  // Écarts relevés dans l'annuaire BCEAO 2025 lui-même (vérifiés sur le PDF)
  var NOTES = {
    "BAM": "L'annuaire BCEAO 2025 (page 193) annonce 14 agences à Bamako mais n'écrit que 12 noms ; le dernier, « Sébénikoro Quinzambougou - Badalabougou », est écrit sans virgules, on ne peut donc pas savoir s'il s'agit d'une, deux ou trois agences. Le total de 22 guichets permanents qu'il donne correspond aux 14 agences annoncées à Bamako, aux 7 en province et au bureau « Diaspora en Côte d'Ivoire ».",
    "BOA-MALI": "L'annuaire BCEAO 2025 (page 181) annonce 29 guichets permanents mais en nomme 32 : 17 à Bamako, 14 en province et le bureau de proximité de Sadiola.",
    "BCI-MALI-SA": "L'annuaire BCEAO 2025 (page 194) l'appelle « Banque pour le Commerce et l'Industrie du Mali - BCI-MALI-SA »."
  };
  var SANS_REGION = "x";

  function cleEtab(s) { return norme(s).toLowerCase(); }
  function nomRegion(code) {
    if (code === "00") return "District de Bamako";
    if (code === SANS_REGION) return "Région non indiquée par la source";
    var r = DEC.regions.filter(function (x) { return x.code === code; })[0];
    return r ? "Région " + Site.de(r.nom) : code;
  }
  function ordreRegions() { return ["00"].concat(DEC.regions.map(function (r) { return r.code; })).concat([SANS_REGION]); }
  function telephones(t) {
    if (!t) return "";
    return t.split("/").map(function (n) {
      var c = n.replace(/[^\d+]/g, "");
      if (c.charAt(0) !== "+" && c.length === 8) c = "+223" + c;
      return lien("tel:" + c, esc(n.trim()));
    }).join(" ou ");
  }
  function region(e) { return e.region || SANS_REGION; }
  function place(e) {
    var p = [];
    if (e.quartier) p.push("quartier " + e.quartier);
    if (e.arrondissement_bamako) p.push(e.arrondissement_bamako);
    if (e.commune) p.push("commune " + e.commune);
    if (e.cercle) p.push("cercle " + e.cercle);
    return p.join(", ");
  }
  function lignes(e, siege) {
    var h = '<dl class="fiche">';
    function l(t, v) { if (v) h += '<dt>' + t + '</dt><dd>' + v + '</dd>'; }
    l("Adresse", e.lieu ? esc(e.lieu) : (siege ? "" : "Non indiquée par la source."));
    l("Placement", esc(place(e)));
    l("Région", esc(nomRegion(region(e))));
    l("Téléphone", telephones(e.telephone));
    l("Fax", e.fax ? esc(e.fax) : "");
    l("E-mail", e.email ? e.email.split(/\s*[,\/]\s*/).map(function (m) { return lien("mailto:" + m, esc(m)); }).join(" ou ") : "");
    l("Site web", e.site_web ? lien("https://" + e.site_web.replace(/^https?:\/\//, ""), esc(e.site_web)) : "");
    l("Horaires", e.horaires ? esc(e.horaires) : "");
    l("Services", e.services ? esc(e.services) : "");
    l("Remarque", e.remarque ? esc(e.remarque) : "");
    l("Source", esc(e.source));
    return h + '</dl>';
  }
  function puce(e, avecEtab) {
    var info = [];
    if (e.lieu) info.push(esc(e.lieu)); else if (place(e)) info.push(esc(place(e)));
    if (e.telephone) info.push(esc(e.telephone));
    return '<li><a href="#/bq/a/' + e.id + '">' + (avecEtab ? esc(e.sigle) + ' - ' : '') + esc(e.nom) + '</a>' + (info.length ? ' <span class="long">' + info.join(" - ") + '</span>' : '') + '</li>';
  }

  function accueilPartie() {
    var nbAg = D.etablissements.filter(function (e) { return e.type === "agence"; }).length;
    var h = Site.ariane(P, []) + '<h1>Banques et établissements financiers</h1>' +
      '<p class="aide">' + etabs.length + ' établissements agréés par la BCEAO au Mali et ' + nbAg + ' agences, avec le siège de chacun. Source : annuaire BCEAO 2025, liste BCEAO au 29 juin 2026 et site de la BNDA.</p>';
    CATEGORIES.forEach(function (cat) {
      var l = etabs.filter(function (E) { return E.categorie === cat; });
      if (!l.length) return;
      h += '<h2>' + esc(TITRES[cat]) + '</h2><ul class="grille">';
      l.forEach(function (E) {
        var n = E.agences.length;
        h += '<li><a class="cadre" href="#/bq/b/' + E.cle + '"><span class="titre">' + esc(E.nom) + '</span><span class="bas"><span class="code">' + esc(E.sigle) + '</span><span class="compte">' + (n ? pluriel(n, "agence", "agences") : (E.siege && E.siege.lieu ? "siège à Bamako" : "coordonnées non publiées")) + '</span></span></a></li>';
      });
      h += '</ul>';
    });
    h += '<h2>Par région</h2><ul class="grille sept">';
    ordreRegions().forEach(function (c) {
      var n = (parRegion[c] || []).length;
      if (!n) return;
      h += '<li><a class="cadre" href="#/bq/r/' + c + '"><span class="titre">' + esc(nomRegion(c)) + '</span><span class="bas"><span class="compte">' + pluriel(n, "adresse", "adresses") + '</span></span></a></li>';
    });
    Site.montrer(P, h + '</ul>', null);
  }

  function pageEtab(cle) {
    var E = parCle[cle];
    if (!E) return Site.introuvable();
    var h = Site.ariane(P, [[E.nom]]) + '<h1>' + esc(E.nom) + '</h1>' +
      '<p class="sous-titre">' + esc(E.sigle) + ' - ' + esc(E.categorie) + (E.numero ? ' - numéro BCEAO ' + esc(E.numero) : '') + '</p>';
    if (NOTES[E.sigle]) h += '<p class="avis">' + esc(NOTES[E.sigle]) + '</p>';
    if (E.siege) {
      h += '<h2>Siège</h2>' + (E.siege.lieu || E.siege.telephone ? lignes(E.siege, true) :
        '<p>Agréé par la BCEAO, coordonnées non publiées dans l\'annuaire BCEAO 2025.</p>' + (E.siege.remarque ? '<p class="aide">' + esc(E.siege.remarque) + '</p>' : ''));
    }
    if (E.agences.length) {
      h += '<h2>' + pluriel(E.agences.length, "agence", "agences") + '</h2>';
      ordreRegions().forEach(function (c) {
        var l = E.agences.filter(function (e) { return region(e) === c; });
        if (!l.length) return;
        h += '<h3 class="groupe">' + esc(nomRegion(c)) + ' (' + l.length + ')</h3><ul class="liste-sante ph-grille">' + l.map(function (e) { return puce(e, false); }).join("") + '</ul>';
      });
    }
    Site.montrer(P, h, E.nom);
  }

  function pageRegion(code) {
    var liste = parRegion[code];
    if (!liste) return Site.introuvable();
    var h = Site.ariane(P, [[nomRegion(code)]]) + '<h1>Banques - ' + esc(nomRegion(code)) + '</h1>' +
      '<p class="aide">' + pluriel(liste.length, "adresse", "adresses") + ' (sièges et agences), par établissement.</p>';
    if (code === SANS_REGION) h += '<p class="avis">La source donne seulement le nom de ces agences ; il ne correspond sans doute possible à aucune commune ni aucun cercle du découpage 2023. Le site ne les place donc pas lui-même.</p>';
    etabs.forEach(function (E) {
      var l = liste.filter(function (e) { return e.sigle === E.sigle; });
      if (!l.length) return;
      h += '<h2 class="groupe"><a href="#/bq/b/' + E.cle + '">' + esc(E.nom) + '</a> (' + l.length + ')</h2><ul class="liste-sante ph-grille">' + l.map(function (e) { return puce(e, false); }).join("") + '</ul>';
    });
    Site.montrer(P, h, nomRegion(code));
  }

  function fiche(id) {
    var e = parId[id];
    if (!e) return Site.introuvable();
    var E = parCle[cleEtab(e.sigle)];
    var titre = e.type === "siège" ? "Siège - " + e.etablissement : e.nom;
    var h = Site.ariane(P, [[E.nom, "#/bq/b/" + E.cle], [titre]]) + '<h1>' + esc(titre) + '</h1>' +
      '<p class="sous-titre">' + (e.type === "siège" ? "" : "Agence - " + esc(e.etablissement) + ' (' + esc(e.sigle) + ')') + '</p>' + lignes(e, false) +
      '<p class="aide">Pour les autres agences de cette banque, voir ' + lien("#/bq/b/" + E.cle, esc(E.nom)) + '.</p>';
    Site.montrer(P, h, titre);
  }

  P = {
    id: "bq", domaine: "societe", menu: "Banques", nom: "Banques", court: "Banque",
    bandeau: "banques et établissements financiers agréés par la BCEAO, annuaire BCEAO 2025.",
    resume: "La BCEAO, les banques et les établissements financiers du Mali : siège, agences, téléphones, horaires.",
    sourceCourte: "BCEAO, annuaire 2025",
    preparer: function () {
      D.etablissements.forEach(function (e) {
        parId[e.id] = e;
        var k = cleEtab(e.sigle), E = parCle[k];
        if (!E) { E = parCle[k] = { cle: k, sigle: e.sigle, nom: e.etablissement, categorie: e.categorie, numero: e.numero_annuaire || e.numero_liste_bceao || "", siege: null, agences: [] }; etabs.push(E); }
        if (e.type === "siège") E.siege = e; else E.agences.push(e);
        if (e.type !== "siège" || e.lieu) (parRegion[region(e)] = parRegion[region(e)] || []).push(e);
      });
    },
    indexer: function (ajout) {
      etabs.forEach(function (E) { ajout({ nom: E.nom, info: esc(E.sigle), k: norme(E.nom + " " + E.sigle + " banque"), h: "#/bq/b/" + E.cle, chemin: E.categorie }); });
      D.etablissements.forEach(function (e) {
        if (e.type === "siège") return;
        ajout({ nom: e.sigle + " - " + e.nom, info: e.telephone ? esc(e.telephone) : "Agence", k: norme(e.sigle + " " + e.etablissement + " " + e.nom + " " + (e.quartier || "") + " " + (e.commune || "") + " banque agence"), h: "#/bq/a/" + e.id, chemin: nomRegion(region(e)) });
      });
    },
    route: function (m) {
      switch (m[0]) {
        case undefined: case "": accueilPartie(); break;
        case "b": pageEtab(m[1]); break;
        case "r": pageRegion(m[1]); break;
        case "a": fiche(m[1]); break;
        default: Site.introuvable();
      }
    },
    resumeLien: function () { return ""; },
    source: function () {
      return '<p>Les données viennent de la Banque Centrale des États de l\'Afrique de l\'Ouest (BCEAO) :</p><ul>' +
        '<li>l\'' + lien(D.source.url, "Annuaire des banques, établissements financiers à caractère bancaire et compagnies financières de l'UMOA 2025") + ' (' + lien("docs/annuaire-bceao-2025.pdf", "PDF dans le dossier docs, 2 Mo") + '), partie Mali : siège, numéros et horaires de chaque établissement, et liste de ses agences ;</li>' +
        '<li>la liste des établissements agréés au Mali au 29 juin 2026, pour les deux établissements de paiement et les deux établissements de monnaie électronique, absents de l\'annuaire ;</li>' +
        '<li>le ' + lien(D.source.url_bnda, "site de la BNDA") + ' (pages Agences et Contactez-nous), pour l\'adresse, le téléphone et les services de ses agences.</li></ul>' +
        '<h2>Ce qui a été fait sur la liste</h2><ul>' +
        '<li>Chaque siège et chaque agence ont été comparés au PDF de l\'annuaire, page par page : les noms, numéros et horaires sont recopiés tels que la source les écrit.</li>' +
        '<li>L\'annuaire ne donne pour la plupart des agences que leur nom et la ville : le site n\'ajoute ni adresse ni numéro qui ne serait pas dans une source.</li>' +
        '<li>Une agence est placée dans une commune, un cercle ou un quartier du découpage 2023 seulement quand son nom y correspond sans doute possible. Neuf agences ou établissements restent sous « Région non indiquée par la source ».</li>' +
        '<li>Quand l\'annuaire et le site de la BNDA ne disent pas la même chose, les deux sont gardés dans la remarque de l\'agence.</li>' +
        '<li>Écarts de l\'annuaire lui-même, signalés sur la page de l\'établissement : la Banque Atlantique (14 agences annoncées à Bamako, 12 noms écrits) et Bank Of Africa (29 guichets annoncés, 32 nommés).</li></ul>';
    },
    fichiers: [
      ["data/banques-mali.csv", "Un siège ou une agence par ligne, avec l'établissement, la région, l'adresse, les numéros, les horaires et la source."],
      ["data/banques-mali.json", "Les mêmes données, avec la source."],
      ["docs/annuaire-bceao-2025.pdf", "L'annuaire BCEAO 2025 des banques et établissements financiers de l'UMOA ; partie Mali (2 Mo)."]
    ]
  };
  Site.ajouter(P);
})();
