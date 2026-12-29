/* Beyrey - le Mali en données - le noyau commun à toutes les parties du site.
   Chaque partie (découpage, population, codes postaux...) est un fichier du dossier « parties »
   qui s'inscrit avec Site.ajouter({...}). L'accueil, la recherche, la page Source et la page
   Télécharger se construisent seuls à partir des parties inscrites : pour ajouter une partie,
   il suffit d'ajouter son fichier de données et son fichier de pages dans index.html. */
(function () {
  "use strict";

  var Site = window.Site = { parties: [], index: [] };
  var vue, champ;

  /* ---------- petits outils partagés ---------- */
  Site.esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  // « Ségou », « SEGOU », « segou » et « Sé-gou » donnent tous « SEGOU » ; ɔ, ŋ, ɛ et ɲ comptent comme o, n, e et ny
  Site.norme = function (s) {
    return String(s).replace(/[ɔƆ]/g, "o").replace(/[ŋŊ]/g, "n").replace(/[ɛƐ]/g, "e").replace(/[ɲƝ]/g, "ny").normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  };
  Site.nb = function (n) { return n.toLocaleString("fr-FR"); };
  Site.pluriel = function (n, un, plusieurs) { return Site.nb(n) + " " + (n > 1 ? plusieurs : un); };
  Site.lien = function (h, t) { return '<a href="' + h + '">' + t + "</a>"; };
  // « de » devient « d' » devant une voyelle, comme dans les lois
  Site.de = function (nom) { return /^[AEIOUYÀÂÉÈÊÎÏÔÛ]/i.test(nom) ? "d'" + nom : "de " + nom; };

  Site.ajouter = function (partie) { Site.parties.push(partie); };

  /* Les domaines : chaque partie dit le sien (domaine: "...") dans son fichier ; l'accueil,
     les pages de domaine et le menu se rangent tout seuls. Un domaine inconnu va dans « Autres ». */
  Site.DOMAINES = [
    { id: "territoire", nom: "Territoire et population" },
    { id: "sante", nom: "Santé et secours" },
    { id: "etat", nom: "État et institutions" },
    { id: "education", nom: "Éducation" },
    { id: "societe", nom: "Économie et société" }
  ];
  var AUTRES = { id: "autres", nom: "Autres" };
  Site.domaineDe = function (p) { return Site.DOMAINES.filter(function (d) { return d.id === p.domaine; })[0] || AUTRES; };
  Site.partiesDu = function (d) { return Site.parties.filter(function (p) { return Site.domaineDe(p) === d; }); };
  function domainesUtiles() { return Site.DOMAINES.concat([AUTRES]).filter(function (d) { return Site.partiesDu(d).length; }); }
  Site.partie = function (id) { return Site.parties.filter(function (p) { return p.id === id; })[0]; };

  Site.ariane = function (partie, parts) {
    var h = '<nav class="ariane" aria-label="Vous êtes ici">' + Site.lien("#/", "Accueil");
    if (partie) { var d = Site.domaineDe(partie); h += '<span class="sep" aria-hidden="true">›</span>' + Site.lien("#/domaine/" + d.id, d.nom); }
    if (partie) h += '<span class="sep" aria-hidden="true">›</span>' + (parts.length ? Site.lien("#/" + partie.id + "/", partie.nom) : partie.nom);
    parts.forEach(function (p) {
      h += '<span class="sep" aria-hidden="true">›</span>' + (p[1] ? Site.lien(p[1], Site.esc(p[0])) : Site.esc(p[0]));
    });
    return h + "</nav>";
  };

  // Affiche une page. La couleur du bandeau suit la partie : on sait toujours où l'on est.
  Site.montrer = function (partie, html, titre) {
    document.body.className = partie ? "partie-" + partie.id : "accueil";
    var b = document.getElementById("bandeau-partie");
    if (partie) { b.innerHTML = '<b>' + partie.nom + '</b> - ' + partie.bandeau; b.hidden = false; }
    else b.hidden = true;
    vue.innerHTML = html;
    document.title = (titre ? titre + " - " : "") + (partie ? partie.nom + " - " : "") + "Beyrey - le Mali en données";
    window.scrollTo(0, 0);
  };

  /* Bouton Copier : brun foncé tout de suite, puis retour à sa couleur en 5 secondes.
     La méthode par « textarea » marche même quand le fichier est ouvert par double-clic. */
  Site.boutonCopier = function (code, quoi) {
    return '<button class="copier" type="button" data-code="' + code + '" data-quoi="' + quoi + '">Copier le ' + quoi + ' ' + code + '</button>' +
      '<p class="aide" id="copie-etat" role="status"></p>';
  };
  // Copie un texte ; marche aussi quand le fichier est ouvert par double-clic
  Site.copierTexte = function (texte, reussi, rate) {
    var t = document.createElement("textarea"); t.value = texte; t.setAttribute("readonly", "");
    t.style.position = "fixed"; t.style.opacity = "0"; document.body.appendChild(t); t.select();
    var ok = false; try { ok = document.execCommand("copy"); } catch (e) {}
    document.body.removeChild(t);
    if (ok) reussi();
    else if (navigator.clipboard) navigator.clipboard.writeText(texte).then(reussi, rate);
    else rate();
  };
  function activerCopie() {
    var bouton = vue.querySelector(".copier");
    if (!bouton) return;
    var c = bouton.getAttribute("data-code"), quoi = bouton.getAttribute("data-quoi"), retour;
    bouton.addEventListener("click", function () {
      var etat = document.getElementById("copie-etat");
      function reussi() {
        clearTimeout(retour);
        bouton.classList.add("copie");
        bouton.textContent = quoi.charAt(0).toUpperCase() + quoi.slice(1) + " " + c + " copié";
        etat.textContent = "";
        setTimeout(function () { bouton.classList.remove("copie"); }, 50);
        retour = setTimeout(function () { bouton.textContent = "Copier le " + quoi + " " + c; }, 5050);
      }
      function rate() { etat.textContent = "La copie n'a pas marché : sélectionnez le code à la main."; }
      var t = document.createElement("textarea"); t.value = c; t.setAttribute("readonly", "");
      t.style.position = "fixed"; t.style.opacity = "0"; document.body.appendChild(t); t.select();
      var ok = false; try { ok = document.execCommand("copy"); } catch (e) {}
      document.body.removeChild(t);
      if (ok) reussi();
      else if (navigator.clipboard) navigator.clipboard.writeText(c).then(reussi, rate);
      else rate();
    });
  }

  /* Encadré « Dans les autres parties » sur la fiche d'une localité */
  Site.ailleurs = function (lignes) {
    lignes = lignes.filter(Boolean);
    if (!lignes.length) return "";
    return '<div class="ailleurs"><h2>Dans les autres parties du site</h2><ul>' + lignes.map(function (l) { return "<li>" + l + "</li>"; }).join("") + "</ul></div>";
  };
  Site.etiquette = function (id) {
    var p = Site.partie(id);
    return '<span class="pastille pastille-' + id + '">' + p.court + '</span>';
  };

  /* ---------- pages communes ---------- */
  function cadrePartie(p) {
    return '<li><a class="cadre-partie partie-' + p.id + '" href="#/' + p.id + '/"><span class="nom-partie">' + p.nom + '</span>' +
      '<span class="resume">' + p.resume + '</span><span class="source-partie">' + p.sourceCourte + '</span></a></li>';
  }
  function accueil() {
    var h = '<div class="tete"><h1>Beyrey - le Mali en données</h1>' +
      '<p class="chiffres"><span>Beyrey veut dire « connaissance, savoir » en songhay. Des données publiques sur le Mali, chacune avec sa source.</span></p></div>' +
      '<p class="aide">Choisissez un domaine, puis une partie.</p><ul class="grille domaines">';
    domainesUtiles().forEach(function (d) {
      var l = Site.partiesDu(d);
      h += '<li><a class="cadre-domaine dom-' + d.id + '" href="#/domaine/' + d.id + '"><span class="nom-domaine">' + d.nom + '</span>' +
        '<span class="liste-domaine">' + l.map(function (p) { return p.menu || p.nom; }).join(" - ") + '</span>' +
        '<span class="compte-domaine">' + Site.pluriel(l.length, "partie", "parties") + '</span></a></li>';
    });
    h += '</ul><p class="aide">Utilisez la recherche en haut : elle cherche dans toutes les parties à la fois.</p>';
    Site.montrer(null, h);
  }
  function pageDomaine(id) {
    var d = domainesUtiles().filter(function (x) { return x.id === id; })[0];
    if (!d) return introuvable();
    var l = Site.partiesDu(d), h = Site.ariane(null, [[d.nom]]) + '<h1>' + d.nom + '</h1><p class="aide">' + Site.pluriel(l.length, "partie", "parties") + '.</p><ul class="grille parties">';
    l.forEach(function (p) { h += cadrePartie(p); });
    Site.montrer(null, h + '</ul>', d.nom);
    // La page prend la couleur de son domaine (bandeau du haut, liens, bande sous le menu)
    document.body.className = "domaine-" + d.id;
    var b = document.getElementById("bandeau-partie");
    b.innerHTML = '<b>' + d.nom + '</b> - ' + l.map(function (p) { return p.menu || p.nom; }).join(", "); b.hidden = false;
  }
  // Menu du haut (et menu à trois traits) : les parties rangées sous leur domaine
  function menu() {
    var n = document.getElementById("menu-parties");
    if (!n) return;
    n.innerHTML = domainesUtiles().map(function (d) {
      return '<div class="menu-groupe"><a class="menu-domaine dom-' + d.id + '" href="#/domaine/' + d.id + '">' + d.nom + '</a>' +
        Site.partiesDu(d).map(function (p) { return '<a href="#/' + p.id + '/">' + (p.menu || p.nom) + '</a>'; }).join("") + '</div>';
    }).join("");
  }

  function pageSource() {
    var h = Site.ariane(null, [["Sources"]]) + '<div class="texte"><h1>D\'où viennent les données</h1>' +
      '<p><b>Le nom.</b> Beyrey veut dire « connaissance, savoir » en songhay, langue nationale du Mali. Ce site n\'est pas un site de l\'État : il rassemble des données publiques sur le Mali, recopiées à partir de leurs sources, qui sont toutes citées ci-dessous.</p>' +
      '<p>Chaque partie du site a sa propre source. Les noms et les chiffres sont recopiés exactement comme dans la source, sans correction ni ajout. Quand deux sources ne disent pas la même chose, les deux informations sont données, chacune avec sa source.</p>';
    Site.parties.forEach(function (p) { h += '<h2 class="titre-partie partie-' + p.id + '">' + p.nom + '</h2>' + p.source(); });
    h += '<h2>Les liens entre les parties</h2><p>Sur la fiche d\'une localité, les informations des autres parties ne s\'affichent que lorsque le lien est sûr :</p><ul>' +
      '<li>population et code administratif : le nom de la localité se retrouve exactement, dans la même commune, dans les deux sources ;</li>' +
      '<li>code postal : la localité est la seule de ce nom dans tout le pays, dans les deux sources, et ses anciennes et nouvelles régions correspondent.</li></ul>' +
      '<p>Sinon, un lien permet de chercher ce nom dans l\'autre partie.</p>' +
      '<h2>Le compteur de visites</h2><p>Le nombre de visites affiché en bas de page vient de ' + Site.lien("https://www.goatcounter.com", "GoatCounter") + ', un service de statistiques qui ne collecte aucune donnée personnelle et ne dépose aucun cookie. Une visite est comptée quand le site est ouvert en ligne ; GoatCounter regroupe lui-même les visites d\'une même personne. Sans connexion, rien n\'est envoyé et le compteur ne s\'affiche pas.</p>' +
      '<h2>Signaler une erreur</h2><p>Écrivez à ' + Site.lien("mailto:gwokmt2q@duck.com", "gwokmt2q@duck.com") + ' en donnant le nom de la localité, sa commune et la partie du site.</p></div>';
    Site.montrer(null, h, "Sources");
  }

  function pageTelecharger() {
    var h = Site.ariane(null, [["Télécharger"]]) + '<div class="texte"><h1>Télécharger les données</h1><p>Les mêmes données que sur le site, libres de réutilisation, en citant leur source.</p>' +
      '<table><thead><tr><th>Fichier</th><th>Contenu</th></tr></thead><tbody>';
    Site.parties.forEach(function (p) {
      p.fichiers.forEach(function (f) { h += '<tr><td>' + Site.lien(f[0], f[0].split("/").pop()) + '</td><td>' + Site.etiquette(p.id) + ' ' + f[1] + '</td></tr>'; });
    });
    h += '</tbody></table></div>';
    Site.montrer(null, h, "Télécharger");
  }

  function introuvable() {
    Site.montrer(null, '<h1>Cette page n\'existe pas</h1><p>Le lien est peut-être incomplet. ' + Site.lien("#/", "Revenir à l'accueil") + ' ou utilisez la recherche.</p>');
  }
  Site.introuvable = introuvable;

  /* ---------- recherche dans toutes les parties ---------- */
  function chercher(q) {
    var k = Site.norme(q);
    if (!k) return route();
    var estCode = /^[0-9]+$/.test(k);
    var debut = [], dedans = [];
    Site.index.forEach(function (e) {
      if (estCode) { if (e.code && e.code.indexOf(k) === 0) debut.push(e); }
      else if (e.k.indexOf(k) === 0) debut.push(e);
      else if (k.length > 2 && e.k.indexOf(k) > 0) dedans.push(e);
    });
    // Plusieurs mots (« tribunal gao ») : on trouve aussi les fiches qui les contiennent tous, dans n'importe quel ordre
    var mots = String(q).split(/\s+/).map(Site.norme).filter(function (m) { return m.length > 1; }), tous = [];
    if (!estCode && mots.length > 1) Site.index.forEach(function (e) {
      if (debut.indexOf(e) < 0 && dedans.indexOf(e) < 0 && mots.every(function (m) { return e.k.indexOf(m) >= 0; })) tous.push(e);
    });
    var res = debut.concat(dedans, tous);
    document.body.className = "accueil";
    document.getElementById("bandeau-partie").hidden = true;
    var h = '<h1 class="resultat-titre">' + (res.length ? Site.pluriel(res.length, "résultat", "résultats") + ' pour « ' + Site.esc(q) + ' »' : 'Aucun résultat pour « ' + Site.esc(q) + ' »') + '</h1>';
    if (!res.length) h += '<p>Essayez une partie du nom seulement, ou les premiers chiffres d\'un code.</p>';
    else {
      h += '<ul class="liste">' + res.map(function (e) {
        return '<li><a href="' + e.h + '">' + Site.etiquette(e.partie) + '<span class="nom">' + Site.esc(e.nom) +
          (e.chemin ? '<span class="chemin">' + Site.esc(e.chemin) + '</span>' : "") + '</span><span class="info">' + e.info + '</span></a></li>';
      }).join("") + '</ul>';
    }
    vue.innerHTML = h;
  }
  // Une autre partie peut ouvrir la recherche sur un nom (« chercher ce nom dans les codes postaux »)
  Site.chercherNom = function (nom) { return "#/chercher/" + encodeURIComponent(nom); };

  /* ---------- adresses ---------- */
  function route() {
    var m = location.hash.replace(/^#\/?/, "").split("/").map(decodeURIComponent);
    if (m[0] === "") return accueil();
    if (m[0] === "source") return pageSource();
    if (m[0] === "telecharger") return pageTelecharger();
    if (m[0] === "domaine") return pageDomaine(m[1]);
    if (m[0] === "chercher") { champ.value = m[1] || ""; return chercher(champ.value); }
    var p = Site.partie(m[0]);
    if (!p) return introuvable();
    p.route(m.slice(1));
    activerCopie();
  }

  // Bas de page, partie droite : lue dans data/partenaires.js (rien à changer ici pour ajouter un site)
  function piedDroite() {
    var z = document.getElementById("pied-droite"), P = window.PARTENAIRES, esc = Site.esc;
    if (!z || !P) return;
    function bloc(titre, l) {
      if (!l || !l.length) return "";
      return '<p><span class="titre-pied">' + titre + '</span> ' + l.map(function (x) {
        return '<a href="' + esc(x.adresse) + '" style="color:' + esc(x.couleur || "#1A1A1A") + '">' + esc(x.nom) + '</a>';
      }).join(" - ") + '</p>';
    }
    z.innerHTML = bloc("Du même auteur :", P.memeAuteur) + bloc("Partenaires :", P.partenaires);
  }
  // Téléphone : le menu des parties est rangé derrière le bouton à trois traits
  function menuTelephone() {
    var b = document.getElementById("menu-bouton"), entete = document.querySelector(".bandeau");
    if (!b || !entete) return;
    function ouvrir(oui) { entete.classList.toggle("menu-ouvert", oui); b.setAttribute("aria-expanded", oui ? "true" : "false"); }
    b.addEventListener("click", function () { ouvrir(!entete.classList.contains("menu-ouvert")); });
    window.addEventListener("hashchange", function () { ouvrir(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") ouvrir(false); });
  }
  Site.demarrer = function () {
    piedDroite();
    menu();
    menuTelephone();
    vue = document.getElementById("vue");
    champ = document.getElementById("q");
    Site.LIENS = window.LIENS_LOCALITES || { d2p: {}, p2d: {}, d2cp: {}, cp2d: {} };
    Site.parties.forEach(function (p) {
      p.preparer();
      p.indexer(function (e) { e.partie = p.id; Site.index.push(e); });
    });
    var minuteur;
    champ.addEventListener("input", function () {
      clearTimeout(minuteur);
      minuteur = setTimeout(function () { chercher(champ.value); }, 200);
    });
    window.addEventListener("hashchange", function () {
      if (location.hash.indexOf("#/chercher/") !== 0) champ.value = "";
      route(); vue.focus({ preventScroll: true });
    });
    route();
    if ("serviceWorker" in navigator && location.protocol !== "file:") {
      navigator.serviceWorker.register("sw.js").then(function () {
        var e = document.getElementById("etat-hors-ligne");
        if (e) e.textContent = "Ce site reste disponible sans connexion après votre première visite.";
      }).catch(function () {});
    }
  };
})();
