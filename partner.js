/* Sillage – Partnerlinks („Kaufen bei …“ in den Duft-Details)
 *
 * NUR HIER werden die Partner-IDs eingetragen. Danach einmal die App bauen, fertig.
 * Solange ein Feld leer ist, ist der Link ein ganz normaler Shop-Link ohne Provision und ohne „Anzeige“.
 * Sobald eine ID drinsteht, wird der Link automatisch zum Partnerlink und in der App mit „Anzeige“ gekennzeichnet.
 *
 * awin   – Publisher-ID aus dem Awin-Konto (Zahl oben rechts im Awin-Dashboard, z. B. "1234567").
 *          Gilt für alle Shops mit netz:"awin". Zusätzlich muss der Shop das Konto im Awin-Programm angenommen haben,
 *          sonst bitte bei dem Shop an:false lassen oder die ID weglassen.
 * vorlage – für Shops ohne Awin (z. B. Notino über CJ): der fertige Deeplink aus dem Partnerkonto,
 *          an der Stelle der Ziel-Adresse steht {url}. Beispiel CJ: "https://www.anrdoezrs.net/click-123456-789012?url={url}"
 * tag    – Amazon-PartnerNet-Tracking-ID (z. B. "sillage-21").
 * netz:"keins" – normaler Shop-Link ohne Provision und ohne „Anzeige“ (z. B. nach Ablehnung).
 * an     – false blendet den Shop ganz aus. Erst auf true stellen, wenn der Shop das Konto in Awin angenommen hat.
 * direkt – Shops, auf die die Duft-Datenbank schon direkt verlinkt („Im Shop ansehen“). Ist der Eintrag an,
 *          wird dieser Link zum Awin-Partnerlink und bekommt „Anzeige“.
 */
window.SILLAGE_PARTNER = {
  awin: "3182791",
  shops: [
    { id: "douglas", name: "Douglas", an: true,  netz: "keins",   /* Awin 10076 hat am 10.12.2026 abgelehnt → normaler Link */ suche: "https://www.douglas.de/de/search?q={q}" },
    { id: "notino",  name: "Notino",  an: true,  netz: "vorlage", vorlage: "",  suche: "https://www.notino.de/search.asp?exps={q}" },
    { id: "flaconi", name: "Flaconi", an: true,  netz: "keins", /* Awin 14598 noch pending (13.12.) → nach Zusage netz:"awin" */ mid: "14598", suche: "https://www.flaconi.de/search/?q={q}" },
    { id: "topparfuemerie", name: "top Parfümerie", an: true, /* Awin-Willkommensmail 14.12.2026 */ netz: "awin", mid: "31081", suche: "https://www.topparfuemerie.de/catalogsearch/result/?q={q}" },
    { id: "parfivo", name: "Parfivo", an: true, /* Awin-Zusage 14.12.2026 */ netz: "awin", mid: "126331", suche: "https://parfivo.de/search?q={q}" },
    /* Scento (Awin 131715) angenommen 14.12., aber keine Suchseite → noch nicht eingebaut */
    { id: "parfumdreams", name: "Parfumdreams", an: false, netz: "awin", mid: "84317", suche: "https://www.parfumdreams.de/?m=5&search={q}" },
    { id: "pieper",  name: "Pieper",  an: false, netz: "awin",    mid: "14868", suche: "https://www.pieper.de/search?sSearch={q}" },
    { id: "schuback", name: "Schuback", an: true, /* Awin-Zusage 13.12.2026 */ netz: "awin", mid: "66754", suche: "https://www.schuback-parfuemerien.de/catalogsearch/result/?q={q}" },
    { id: "cb",      name: "Parfümerie CB", an: false, netz: "awin", mid: "35457", suche: "https://www.parfuemerie-cb.de/search?search={q}" },
    { id: "lookfantastic", name: "Lookfantastic", an: false, netz: "awin", mid: "7624", suche: "https://www.lookfantastic.de/search/?q={q}" },
    { id: "amazon",  name: "Amazon",  an: false, netz: "tag",     tag: "",      suche: "https://www.amazon.de/s?k={q}" }
  ],
  direkt: [
    { domain: "www.parfumgroup.de", name: "Parfumgroup", an: false, mid: "73127" }
  ]
};
