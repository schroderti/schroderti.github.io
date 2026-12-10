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
 * an     – false blendet den Shop ganz aus.
 */
window.SILLAGE_PARTNER = {
  awin: "3182791",
  shops: [
    { id: "douglas", name: "Douglas", an: true,  netz: "awin",    mid: "10076", suche: "https://www.douglas.de/de/search?q={q}" },
    { id: "notino",  name: "Notino",  an: true,  netz: "vorlage", vorlage: "",  suche: "https://www.notino.de/search.asp?exps={q}" },
    { id: "flaconi", name: "Flaconi", an: true,  netz: "awin",    mid: "14598", suche: "https://www.flaconi.de/search/?q={q}" },
    { id: "amazon",  name: "Amazon",  an: false, netz: "tag",     tag: "",      suche: "https://www.amazon.de/s?k={q}" }
  ]
};
