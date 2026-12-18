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
  function kasten(j,o){
    const [shop,p,cent,menge,versand]=o, name=j.s[shop][0].replace(/ \(Proben\)$/,""), probe=shop==="scento";
    const url=`https://www.awin1.com/pclick.php?p=${encodeURIComponent(p)}&a=${encodeURIComponent(j.a)}&m=${encodeURIComponent(j.s[shop][1])}`;
    const preis=cent&&menge?`<p class="k1-preis"><b>${euro(cent)}</b><span>${ml(menge)} · ${versand==null?"zzgl. Versand":versand?`+ ${euro(versand)} Versand`:"Versand kostenlos"}</span><span>${euro(Math.round(cent/menge*100))} je 100 ml</span></p>`
      :`<p class="k1-preis"><span>${probe?"Proben ab 2 ml, Preise im Shop":"Größen und Preis im Shop"}</span></p>`;
    return preis+`<a class="k1-btn" href="${esc(url)}" target="_blank" rel="sponsored noopener">${probe?"Probe kaufen bei":"Kaufen bei"} ${esc(name)}</a>
      <p class="k1-h"><span class="anz">Anzeige</span> <span>Partnerlink: Kaufst du darüber, bekommt Sillage eine Provision. Dein Preis bleibt gleich.${cent?` Preis inkl. MwSt., Stand ${new Date(j.stand).toLocaleDateString("de-DE",{day:"2-digit",month:"2-digit",year:"numeric"})}, es gilt der Preis im Shop.`:""}</span></p>`;
  }
  async function eins(box){
    const id=box.dataset.pv, j=await laden(id), o=j&&j.d[id];
    if(!o||!j.s[o[0]]||!box.isConnected||!(Date.now()-Date.parse(j.stand)<ALT)) return;
    box.innerHTML=kasten(j,o); box.hidden=false;
    const um=box.closest("[data-k1]")||box.parentElement; um.querySelectorAll(".k1-alt").forEach(x=>x.hidden=true);
    for(let u=box.closest("[data-k1]");u;u=u.parentElement&&u.parentElement.closest("[data-k1]")) u.hidden=false;   // auch äußere Kästen zeigen
  }
  function fuelle(wurzel){ (wurzel||document).querySelectorAll("[data-pv]").forEach(eins); }
  return {fuelle};
})();
