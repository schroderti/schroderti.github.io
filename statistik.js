/* Sillage – Besucherstatistik der Webseite (GoatCounter, ohne Cookies). Nur im Pages-Build, nie in der iPhone-App.
   Wird von pages_bauen.py eingebaut. Gezählt werden Seitenaufrufe und Klicks auf Shop-Links, siehe Datenschutz. */
(function () {
  var KONTO = "sillage", SHOPS = {"14598": "Flaconi", "31081": "top Parfümerie", "126331": "Parfivo", "131715": "Scento (Proben)", "14336": "OTTO", "129677": "Cosmetière", "13643": "Kastner & Öhler", "84317": "Parfumdreams", "14868": "Pieper", "66754": "Schuback", "35457": "Parfümerie CB", "7624": "Lookfantastic", "73127": "Parfumgroup"}, HOST = "schroderti.github.io", AUS = "sillage-nicht-zaehlen";
  var q = new URLSearchParams(location.search), aus = false;
  try {
    if (q.has("nicht-zaehlen")) {
      localStorage.setItem(AUS, "1");
      alert("Erledigt: In diesem Browser wirst du nicht mehr mitgezählt.\n\nDone: this browser is no longer counted.");
    }
    aus = localStorage.getItem(AUS) === "1";
  } catch (e) {
    aus = q.has("nicht-zaehlen");
    if (aus) alert("Dein Browser lässt das Merken nicht zu (z. B. privater Modus): Nur dieser Aufruf wird nicht gezählt.\n\nYour browser does not allow remembering this (e.g. private mode): only this visit is not counted.");
  }
  if (aus || navigator.webdriver || navigator.globalPrivacyControl || navigator.doNotTrack === "1") return;
  if (location.hostname !== HOST && !window.SILLAGE_STATISTIK_TEST) return;

  function sende(p) {
    var u = "https://" + KONTO + ".goatcounter.com/count?" + new URLSearchParams(p) + "&rnd=" + Math.random().toString(36).slice(2, 8);
    try { fetch(u, { mode: "no-cors", keepalive: true, credentials: "omit", referrerPolicy: "no-referrer", cache: "no-store" }).catch(function () {}); } catch (e) {}
  }

  // Seitenaufruf: nur der Pfad (ohne ?… und #…), Herkunft nur als Domain
  var seite = { p: location.pathname.replace(/index\.html$/, ""), t: document.title }, her = "";
  try { var r = new URL(document.referrer); if (r.hostname !== HOST) her = r.origin; } catch (e) {}
  if (her) seite.r = her;
  // Kampagnen-Kürzel für eigene Links, z. B. https://schroderti.github.io/?utm_source=tiktok
  if (q.get("utm_source")) seite.q = "utm_source=" + encodeURIComponent(q.get("utm_source").slice(0, 40));
  sende(seite);

  // Klick auf einen Shop-Link: welcher Shop, Partnerlink oder normaler Link, auf welcher Seite
  function klick(e) {
    if (e.type === "auxclick" && e.button !== 1) return;
    var a = e.target.closest && e.target.closest("a[href^='http']"); if (!a) return;
    var u; try { u = new URL(a.href); } catch (x) { return; }
    var awin = /(^|\.)awin1\.com$/.test(u.hostname), partner = awin || /\bsponsored\b/.test(a.rel);
    if (!partner && !a.classList.contains("kauf-b") && !/Im Shop ansehen|View in shop/.test(a.textContent)) return;
    var shop = awin && SHOPS[u.searchParams.get("awinmid") || u.searchParams.get("m")];
    if (!shop) { try { shop = new URL((awin && u.searchParams.get("ued")) || a.href).hostname.replace(/^www\./, ""); } catch (x) { shop = "unbekannt"; } }
    sende({ p: (partner ? "Partnerlink: " : "Shop-Link: ") + shop, t: "Klick auf " + shop, e: "1", r: "https://" + HOST + seite.p });
  }
  document.addEventListener("click", klick, true);
  document.addEventListener("auxclick", klick, true);
})();
