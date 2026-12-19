/* Sillage – Kaufen-Knopf (App, Duftseiten, Ratgeber).
 *
 * Tims Wunsch (18.12.2026): pro Duft genau EIN Kaufen-Knopf, eine Anzeige, beim Partnershop, der ihm am meisten bringt
 * und den Duft sicher führt. Die Wahl trifft werkzeuge/preise_holen.py einmal am Tag aus den offiziellen Awin-Listen;
 * die Dateien liegen in https://schroderti.github.io/sillage-preise/0.json … 63.json (App, Webseite und iPhone-App laden von dort).
 * fuelle(wurzel): füllt jedes <div data-pv="Duft-ID" hidden> darin. Ohne Angebot, ohne Netz oder bei Preisen älter
 * als 3 Tage bleibt der Kasten leer und versteckt; Elemente mit class "k1-alt" in seinem Umfeld bleiben dann stehen.
 */
window.SillagePreise=(()=>{
  const BASIS=window.SILLAGE_PREISE_URL||"https://schroderti.github.io/sillage-preise/", ALT=3*864e5, lager={};
  const en=()=>/^en/.test(document.documentElement.lang);
  const euro=c=>en()?"€"+(c/100).toFixed(2):(c/100).toLocaleString("de-DE",{minimumFractionDigits:2,maximumFractionDigits:2})+" €";
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const teil=id=>{let n=0; for(let i=0;i<id.length;i++) n+=id.charCodeAt(i); return n%64;};
  function laden(id){
    const u=BASIS+teil(id)+".json";
    return lager[u]||(lager[u]=fetch(u,{cache:"no-cache"}).then(r=>r.ok?r.json():null).catch(()=>null).then(j=>{ if(!j) delete lager[u]; return j; }));
  }
  const ml=m=>(en()?String(m):String(m).replace(".",","))+" ml";
  const link=(j,shop,p)=>`https://www.awin1.com/pclick.php?p=${encodeURIComponent(p)}&a=${encodeURIComponent(j.a)}&m=${encodeURIComponent(j.s[shop][1])}`;
  const shopName=(j,shop)=>j.s[shop][0].replace(/ \(Proben\)$/,"");
  // Aufbau wie eine Produktseite (Tims Wunsch 19.12.2026): Preis, ein Kaufen-Knopf, darunter die Probe. Kennzeichnung (Tims Wahl „B“):
  // Sternchen am Knopf und unten auf der Seite eine kleine Zeile „*Partnerlink …“ (fussnote).
  function kasten(j,o,pr){
    let h="";
    if(o){
      const [shop,p,cent,menge,versand]=o;
      h+=cent&&menge?`<div class="k1-preis"><b>${euro(cent)}</b><span>${ml(menge)}</span></div><p class="k1-info"><span>${versand==null?"zzgl. Versand":versand?`+ ${euro(versand)} Versand`:"Versand kostenlos"}</span><span>${euro(Math.round(cent/menge*100))} je 100 ml</span></p>`
        :`<p class="k1-info"><span>Größen und Preis im Shop</span></p>`;
      h+=`<a class="k1-btn" href="${esc(link(j,shop,p))}" target="_blank" rel="sponsored noopener">Kaufen bei ${esc(shopName(j,shop))}*</a>`;
    }
    if(pr&&j.s.scento) h+=`<div class="k1-probe"><p>Erst mal testen?</p><a class="k1-btn k1-btn2" href="${esc(link(j,"scento",pr[0]))}" target="_blank" rel="sponsored noopener">Probe ab ${ml(pr[1])} bei ${esc(shopName(j,"scento"))}*</a></div>`;
    return h;
  }
  function fussnote(wurzel,j,mitPreis){
    const ort=wurzel&&wurzel!==document?wurzel:(document.querySelector("main")||document.body);
    let f=ort.querySelector(".k1-fn");
    if(!f){ f=document.createElement("p"); f.className="k1-fn"; ort.appendChild(f); }
    const st=new Date(j.stand).toLocaleDateString("de-DE",{day:"2-digit",month:"2-digit",year:"numeric"});
    if(!f.dataset.preis||mitPreis) f.innerHTML=`<span>*Partnerlink: Wir erhalten ggf. eine Provision, der Preis bleibt gleich.</span>${mitPreis?` <span>Preise inkl. MwSt., Stand ${st}, es gilt der Preis im Shop.</span>`:""}`;
    if(mitPreis) f.dataset.preis="1";
  }
  async function eins(box,wurzel){
    const id=box.dataset.pv, j=await laden(id);
    if(!j||!box.isConnected||!(Date.now()-Date.parse(j.stand)<ALT)) return;
    let o=j.d[id]; if(o&&!j.s[o[0]]) o=null;
    const pr=box.closest("[data-ohne-probe]")?null:(j.p&&j.p[id])||null;
    if(!o&&!pr) return;
    box.innerHTML=kasten(j,o,pr); box.hidden=false;
    const um=box.closest("[data-k1]")||box.parentElement; if(o) um.querySelectorAll(".k1-alt").forEach(x=>x.hidden=true);
    for(let u=box.closest("[data-k1]");u;u=u.parentElement&&u.parentElement.closest("[data-k1]")) u.hidden=false;   // auch äußere Kästen zeigen
    fussnote(wurzel,j,!!(o&&o[2]));
  }
  function fuelle(wurzel){ (wurzel||document).querySelectorAll("[data-pv]").forEach(b=>eins(b,wurzel)); }
  // aktuelles Angebot eines Dufts für Merkliste/Preisalarm: {cent, ml, shop, stand} oder null
  async function angebot(id){
    const j=await laden(id), o=j&&j.d[id];
    if(!o||!j.s[o[0]]||!o[2]||!(Date.now()-Date.parse(j.stand)<ALT)) return null;
    return {cent:o[2], ml:o[3]||null, shop:j.s[o[0]][0].replace(/ \(Proben\)$/,""), stand:j.stand};
  }
  return {fuelle, angebot, euro};
})();

/* Sillage – Merkliste und Preisalarm (Tims Wunsch 19.12.2026), kostenlos und ohne Konto.
 *
 * Gespeichert wird nur auf dem Gerät (localStorage "sillageMerk"): [{id, n: Name, b: Marke, t: gemerkt am, c: Preis in Cent
 * beim Merken, ml: Größe dazu, g: zuletzt gemeldeter Preis}]. Webseite (Duft- und Ratgeberseiten, /merkliste/) und App
 * (Wunschliste) nutzen dieselbe Liste. Preisalarm: Beim nächsten Besuch vergleicht die Seite den heutigen Preis aus dem
 * täglichen Abruf (7:10 Uhr) mit dem Preis beim Merken. Billiger = gleiche Größe, mindestens 1 € und 3 % günstiger.
 */
window.SillageMerk=(()=>{
  const K="sillageMerk", P=window.SillagePreise;
  const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const lies=()=>{try{const l=JSON.parse(localStorage.getItem(K)||"null"); return Array.isArray(l)?l.filter(x=>x&&x.id):null;}catch(_){return null;}};
  const alle=()=>lies()||[];
  const schreib=l=>{try{localStorage.setItem(K,JSON.stringify(l));}catch(_){} try{dispatchEvent(new Event("sillagemerk"));}catch(_){}};
  const hat=id=>alle().some(x=>x.id===id);
  async function preisMerken(id){
    const o=await P.angebot(id); if(!o) return false;
    const l=alle(), x=l.find(x=>x.id===id); if(x&&x.c==null){x.c=o.cent; x.ml=o.ml; x.sh=o.shop; schreib(l); return true;} return false;
  }
  function dazu(id,n,b){ const l=alle(); if(l.some(x=>x.id===id)) return Promise.resolve(false); l.unshift({id,n,b,t:Date.now()}); schreib(l); return preisMerken(id); }
  function weg(id){ schreib(alle().filter(x=>x.id!==id)); }
  // für die App: ihre Wunschliste [{id,n,b}] übernehmen, gemerkte Preise bleiben erhalten
  function setze(eintraege){
    const alt=new Map(alle().map(x=>[x.id,x]));
    const l=eintraege.map(e=>Object.assign({t:Date.now()},alt.get(e.id)||{},e));
    if(JSON.stringify(l)!==JSON.stringify(alle())) schreib(l);
    l.filter(x=>x.c==null).slice(0,40).forEach(x=>preisMerken(x.id));
  }
  // Stand eines gemerkten Dufts: {x, neu: Angebot, billiger: Cent gespart} (neu null ohne aktuelles Angebot)
  async function stand(x){
    const neu=await P.angebot(x.id);
    const gleich=neu&&(x.ml!=null&&neu.ml!=null?x.ml===neu.ml:x.ml==null&&neu.ml==null&&!!x.sh&&x.sh===neu.shop);
    const billiger=neu&&x.c&&gleich&&x.c-neu.cent>=100&&neu.cent<=x.c*.97?x.c-neu.cent:0;
    return {x,neu,billiger};
  }
  const billigere=async()=>(await Promise.all(alle().filter(x=>x.c).map(stand))).filter(s=>s.billiger);
  const datum=t=>new Date(t).toLocaleDateString("de-DE",{day:"numeric",month:"numeric"});
  const satz=s=>`${esc(s.x.n)} kostet jetzt ${P.euro(s.neu.cent)} statt ${P.euro(s.x.c)}${s.x.t?` (gemerkt am ${datum(s.x.t)})`:""}.`;
  // einmal je neuem Preis melden
  function gemeldet(liste){ const l=alle(); let n=0; liste.forEach(s=>{const x=l.find(y=>y.id===s.x.id); if(x&&x.g!==s.neu.cent){x.g=s.neu.cent;n++;}}); if(n) schreib(l); }
  const neueMeldungen=async()=>(await billigere()).filter(s=>s.x.g!==s.neu.cent);

  /* ---------- Webseite (Duft-, Ratgeber-, Markenseiten, /merkliste/) ---------- */
  const HERZ='<svg viewBox="0 0 26 24" width="20" height="20" aria-hidden="true"><path d="M13 20.6C6.4 16 1.6 12.2 1.6 7.2 1.6 4.1 4 1.6 7.2 1.6c2.4 0 4.4 1.3 5.8 3.4 1.4-2.1 3.4-3.4 5.8-3.4 3.2 0 5.6 2.5 5.6 5.6 0 5-4.8 8.8-11.4 13.4z"/></svg>';
  function knopf(b){
    const an=hat(b.dataset.merk), kurz=b.classList.contains("mk-mini");
    b.setAttribute("aria-pressed",an);
    if(kurz) b.setAttribute("aria-label",`${b.dataset.n?b.dataset.n+" ":""}merken`); else b.removeAttribute("aria-label");
    b.innerHTML=HERZ+(kurz?"":`<span>${an?"Gemerkt":"Merken"}</span>`);
  }
  function zahl(){ const n=alle().length; document.querySelectorAll(".mk-zahl").forEach(z=>{z.textContent=n?String(n):""; z.hidden=!n;}); }
  async function hinweise(){   // auf der Duftseite: „billiger geworden“ beim gemerkten Duft
    for(const h of document.querySelectorAll("[data-merk-info]")){
      const x=alle().find(y=>y.id===h.dataset.merkInfo);
      if(!x){h.hidden=true; continue;}
      const s=await stand(x);
      h.innerHTML=s.billiger?`<b>Preisalarm:</b> ${satz(s)} Du sparst ${P.euro(s.billiger)}.`
        :`Gemerkt${x.t?` am ${datum(x.t)}`:""}${x.c?` für ${P.euro(x.c)}`:""}. Wird der Duft billiger, siehst du es hier, auf deiner <a href="/merkliste/">Merkliste</a> und in der App.`;
      h.classList.toggle("mk-gut",!!s.billiger); h.hidden=false;
      if(s.billiger) gemeldet([s]);
    }
  }
  async function banner(){   // auf allen anderen Seiten: kurzer Hinweis, wenn ein gemerkter Duft billiger wurde
    if(document.querySelector("[data-merkliste],[data-merk-info]")) return;
    const l=await neueMeldungen(); if(!l.length) return;
    const m=document.querySelector("main"); if(!m) return;
    const d=document.createElement("div"); d.className="mk-banner";
    d.innerHTML=`<p role="alert"><b>Preisalarm:</b> ${l.length===1?satz(l[0]):`${l.length} Düfte auf deiner Merkliste sind billiger geworden.`}</p><a href="/merkliste/">Zur Merkliste</a><button type="button" aria-label="Hinweis schließen">×</button>`;
    d.querySelector("button").onclick=()=>d.remove();
    m.prepend(d); gemeldet(l);
  }
  async function liste_(box){   // /merkliste/
    const l=alle();
    if(!l.length){ box.innerHTML='<p class="mk-leer">Noch nichts gemerkt. Tippe auf einer Duftseite oder in einem Ratgeber auf <b>Merken</b>. Wir merken uns den Preis und zeigen dir hier, wenn er fällt.</p><p><a class="gross" href="/duefte/">Düfte ansehen</a></p>'; return; }
    const st=await Promise.all(l.map(stand));
    box.innerHTML=`<p class="klein">${l.length} ${l.length===1?"Duft":"Düfte"} gemerkt${st.some(s=>s.billiger)?` · <b class="mk-gut-t">${st.filter(s=>s.billiger).length} billiger geworden</b>`:""}</p><ul class="mk-liste">`+
      st.sort((a,b)=>b.billiger-a.billiger).map(s=>`<li class="rg-duft${s.billiger?" mk-billiger":""}">
<div class="rg-kopf"><div class="rg-name"><h2><a href="/duft/${encodeURIComponent(s.x.id)}/">${esc(s.x.n||s.x.id)}</a></h2><p>${esc(s.x.b||"")}</p></div>
<button type="button" class="mk mk-mini" data-merk="${esc(s.x.id)}" data-n="${esc(s.x.n)}" data-b="${esc(s.x.b)}"></button></div>
${s.billiger?`<p class="mk-info mk-gut"><b>Preisalarm:</b> ${satz(s)} Du sparst ${P.euro(s.billiger)}.</p>`:s.x.c?`<p class="klein">Gemerkt am ${datum(s.x.t)} für ${P.euro(s.x.c)}${s.neu?`, heute ${P.euro(s.neu.cent)}`:""}.</p>`:s.x.t?`<p class="klein">Gemerkt am ${datum(s.x.t)}.</p>`:""}
<div data-k1 hidden><div class="k1" data-pv="${esc(s.x.id)}" hidden></div></div></li>`).join("")+"</ul>";
    gemeldet(st.filter(s=>s.billiger));
    box.querySelectorAll("[data-merk]").forEach(knopf); P.fuelle(box);
  }
  function seite(){
    document.addEventListener("click",e=>{
      const b=e.target.closest("[data-merk]"); if(!b) return;
      const id=b.dataset.merk;
      const liste=b.closest("[data-merkliste]");
      if(hat(id)){ weg(id); if(liste){ b.closest("li").remove(); if(!alle().length) liste_(liste); } }
      else dazu(id,b.dataset.n,b.dataset.b).then(hinweise);
      document.querySelectorAll(`[data-merk="${CSS.escape(id)}"]`).forEach(knopf); zahl(); hinweise();
    });
    document.querySelectorAll("[data-merk]").forEach(b=>{knopf(b); b.hidden=false;});
    document.querySelectorAll(".mk-js").forEach(x=>x.hidden=false);
    zahl(); hinweise(); banner();
    const box=document.querySelector("[data-merkliste]"); if(box) liste_(box);
    // fehlende Preise nachholen (z. B. beim Merken kein Netz), danach Hinweise neu zeichnen
    Promise.all(alle().filter(x=>x.c==null).slice(0,40).map(x=>preisMerken(x.id))).then(r=>{ if(r.some(Boolean)){ hinweise(); if(box) liste_(box);} });
    addEventListener("storage",e=>{if(e.key===K){document.querySelectorAll("[data-merk]").forEach(knopf); zahl(); hinweise(); if(box) liste_(box);}});
  }
  return {alle, ids:()=>{const l=lies(); return l&&l.map(x=>x.id);}, hat, dazu, weg, setze, stand, billigere, neueMeldungen, gemeldet, satz, seite};
})();
