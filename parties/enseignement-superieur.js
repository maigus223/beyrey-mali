/* Partie « Enseignement supérieur » : universités publiques, grandes écoles et instituts publics,
   et établissements privés d'enseignement supérieur, recopiés tels quels depuis le site de la
   Direction Générale de l'Enseignement Supérieur et de la Recherche Scientifique (DGESRS). */
(function () {
  "use strict";
  var D = window.ENSEIGNEMENT_SUP_MALI;
  var esc = Site.esc, lien = Site.lien, pluriel = Site.pluriel, norme = Site.norme;
  var P, parId = {}, publics = [], ecoles = [], prives = [], lettres = [];
  var UP = "Université publique", GE = "Grande école ou institut public", PR = "Établissement privé";

  function lettre(e) { return norme(e.nom).charAt(0) || "#"; }
  function siteWeb(e) { return e.site_web ? lien(esc(e.site_web), esc(e.site_web)) : ""; }

  function accueilPartie() {
    var h = Site.ariane(P, []) + '<h1>Enseignement supérieur</h1>' +
      '<p class="aide">' + pluriel(publics.length, "université publique", "universités publiques") + ', ' + pluriel(ecoles.length, "grande école ou institut public", "grandes écoles et instituts publics") + ' et ' + pluriel(prives.length, "établissement privé", "établissements privés") + ', tels que la DGESRS les publie. Source relevée le ' + esc(D.source.releve) + '.</p>' +
      '<p class="avis">' + esc(D.source.manque) + ' Les centres de formation professionnelle n\'y sont pas : aucune liste officielle n\'a été trouvée en ligne.</p>';
    function grille(titre, l) {
      h += '<h2>' + esc(titre) + ' (' + l.length + ')</h2><ul class="grille">';
      l.forEach(function (e) {
        h += '<li><a class="cadre" href="#/es/e/' + e.id + '"><span class="titre">' + esc(e.nom) + '</span><span class="bas"><span class="compte">' + (e.site_web ? esc(e.site_web.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")) : "Site web non indiqué") + '</span></span></a></li>';
      });
      h += '</ul>';
    }
    grille("Universités publiques", publics);
    grille("Grandes écoles et instituts publics", ecoles);
    h += '<h2>Établissements privés (' + prives.length + ')</h2><p class="aide">Par ordre alphabétique. Choisissez une lettre :</p><p class="lettres">' +
      lettres.map(function (L) { return '<a href="#/es/l/' + L + '">' + L + '</a>'; }).join("") + '</p>';
    Site.montrer(P, h, null);
  }

  function puce(e) {
    return '<li><a href="#/es/e/' + e.id + '">' + esc(e.nom) + '</a>' + (e.localisation ? ' <span class="long">' + esc(e.localisation) + '</span>' : '') + '</li>';
  }
  function pageLettre(L) {
    var l = prives.filter(function (e) { return lettre(e) === L; });
    if (!l.length) return Site.introuvable();
    var h = Site.ariane(P, [["Établissements privés - " + L]]) + '<h1>Établissements privés - ' + esc(L) + '</h1>' +
      '<p class="lettres">' + lettres.map(function (x) { return '<a href="#/es/l/' + x + '"' + (x === L ? ' aria-current="page"' : '') + '>' + x + '</a>'; }).join("") + '</p>' +
      '<p class="aide">' + pluriel(l.length, "établissement", "établissements") + ', avec le lieu donné par la DGESRS.</p>' +
      '<ul class="liste-sante ph-grille">' + l.map(puce).join("") + '</ul>';
    Site.montrer(P, h, "Établissements privés - " + L);
  }

  function fiche(id) {
    var e = parId[id];
    if (!e) return Site.introuvable();
    var retour = e.type === PR ? ["Établissements privés - " + lettre(e), "#/es/l/" + lettre(e)] : [e.type === UP ? "Universités publiques" : "Grandes écoles et instituts publics", "#/es/"];
    var h = Site.ariane(P, [retour, [e.nom]]) + '<h1>' + esc(e.nom) + '</h1><p class="sous-titre">' + esc(e.type) + '</p><dl class="fiche">';
    function l(t, v) { h += '<dt>' + t + '</dt><dd>' + v + '</dd>'; }
    var rien = "Non indiqué par la source.";
    if (e.type === PR) {
      l("Lieu", e.localisation ? esc(e.localisation) : rien);
      l("Création", e.creation ? esc(e.creation) : rien);
      l("Ouverture", e.ouverture ? esc(e.ouverture) : rien);
    } else {
      l("Site web", siteWeb(e) || rien);
      l("Ville", rien);
    }
    l("Adresse et téléphone", rien);
    l("Source", lien(esc(D.source.pages[e.type]), "DGESRS, page « " + esc(e.type === UP ? "Universités publiques" : e.type === GE ? "Grandes écoles et instituts publics" : "Établissements privés d'enseignement supérieur") + " »") + ', relevée le ' + esc(D.source.releve));
    h += '</dl>';
    if (e.type === PR && e.localisation && /^Décision/.test(e.localisation)) h += '<p class="avis">Dans la colonne du lieu, la DGESRS a écrit le numéro de la décision de création. Le site le recopie tel quel.</p>';
    Site.montrer(P, h, e.nom);
  }

  P = {
    id: "es", domaine: "education", menu: "Universités", nom: "Enseignement supérieur", court: "Sup.",
    bandeau: "universités, grandes écoles et établissements privés, liste de la DGESRS.",
    resume: "Les universités publiques, les grandes écoles et les établissements privés d'enseignement supérieur du Mali.",
    sourceCourte: "DGESRS, décembre 2026",
    preparer: function () {
      D.etablissements.forEach(function (e) {
        parId[e.id] = e;
        if (e.type === UP) publics.push(e); else if (e.type === GE) ecoles.push(e); else prives.push(e);
      });
      function ordre(a, b) { return a.nom.localeCompare(b.nom, "fr", { sensitivity: "base" }); }
      publics.sort(ordre); ecoles.sort(ordre); prives.sort(ordre);
      prives.forEach(function (e) { var L = lettre(e); if (lettres.indexOf(L) < 0) lettres.push(L); });
      lettres.sort();
    },
    indexer: function (ajout) {
      D.etablissements.forEach(function (e) {
        ajout({ nom: e.nom, info: esc(e.localisation || e.type), k: norme(e.nom + " " + (e.localisation || "") + " universite ecole"), h: "#/es/e/" + e.id, chemin: e.type });
      });
    },
    route: function (m) {
      switch (m[0]) {
        case undefined: case "": accueilPartie(); break;
        case "l": pageLettre(m[1]); break;
        case "e": fiche(m[1]); break;
        default: Site.introuvable();
      }
    },
    resumeLien: function () { return ""; },
    source: function () {
      return '<p>Les données viennent du site de la ' + esc(D.source.auteur) + ', relevé le ' + esc(D.source.releve) + ' :</p><ul>' +
        '<li>' + lien(esc(D.source.pages[UP]), "Universités publiques") + ' : le nom et, pour une partie, l\'adresse du site web ;</li>' +
        '<li>' + lien(esc(D.source.pages[GE]), "Grandes écoles et instituts publics") + ' : le nom et, pour une partie, l\'adresse du site web ;</li>' +
        '<li>' + lien(esc(D.source.pages[PR]), "Établissements privés d'enseignement supérieur") + ' : le nom, le lieu, l\'acte de création et l\'acte d\'ouverture.</li></ul>' +
        '<h2>Ce qui a été fait sur la liste</h2><ul>' +
        '<li>Chaque ligne est recopiée telle que la DGESRS l\'écrit, fautes comprises, puis comparée une seconde fois à la page.</li>' +
        '<li>' + esc(D.source.manque) + ' Le site n\'ajoute rien qui ne serait pas dans la source.</li>' +
        '<li>Les centres de formation professionnelle ne sont pas dans cette partie : aucune liste officielle n\'a été trouvée en ligne.</li></ul>';
    },
    fichiers: [
      ["data/enseignement-superieur-mali.csv", "Un établissement par ligne, avec son type, son site web ou son lieu, ses actes de création et d'ouverture, et la page source."],
      ["data/enseignement-superieur-mali.json", "Les mêmes données, avec la source."]
    ]
  };
  Site.ajouter(P);
})();
