/* Sillage – Duft-Quiz: 7 kurze Fragen → „Signatur-Duft“ aus der Duft-Datenbank, mit Bild zum Teilen und Kauf-Links.
   Wird nach dem Hauptskript in index.html geladen und nutzt dessen Funktionen (flacon, setTone, …).
   Öffnen: quizStart()  ·  Link von außen: /?quiz=1 oder mit erster Antwort /?quiz=meer (Seite /quiz/, werkzeuge/quiz_seite.py).
   Die Auswahl hängt nie davon ab, ob es für einen Duft einen Partnerlink gibt. Englische Texte: i18n/quiz-en.txt */
const QUIZ_LINK="https://schroderti.github.io/"+(EN?"?quiz=1":"quiz/");   // die Seite /quiz/ gibt es nur auf Deutsch
/* Orte: passende Duftnoten (halb = zählt nur halb) und Duftfamilien, typ = Name des Duft-Typs im Ergebnis */
const QUIZ_ORT={
  meer:{typ:"Meeresbrise",n:/meer(?!rettich)|salz(?!ig|karamell)|aquat|ozon|mineral|alge|seetang|\bmarin|treibholz|ambra\b|wassernoten|wassermelone|wasserlilie|seerose|lotus/i,halb:/bergamott|zitron|limett|grapefruit|yuzu|minze/i,f:["Aquatisch"]},
  wald:{typ:"Waldspaziergang",n:/zeder|vetiver|moos|kiefer|tanne|fichte|zypresse|wacholder|guajak|papyrus|patchouli|salbei|rosmarin|galbanum|birke/i,f:["Holzig","Aromatisch"]},
  garten:{typ:"Blütengarten",n:/(?<!zist)rose(?!nholz|npfeffer)|jasmin|maiglöck|iris|veilchen|lilie|magnolie|gardenie|freesie|tuberose|orangenblüte|neroli|ylang|blüte|blume|hyazinth|mimose/i,f:["Blumig"]},
  cafe:{typ:"Café-Moment",n:/vanill|karamell|pralin|honig|kakao|schokolad|kaffee|mandel|tonka|zucker|milch|marshmallow|toffee|pistazie|haselnuss/i,f:["Süß"]},
  kamin:{typ:"Kaminabend",n:/tabak|leder|rauch|weihrauch|oud|agarholz|\brum\b|whisk|cognac|zimt|nelke|safran|birkenteer|myrrhe|benzoe|labdanum/i,f:["Leder","Oud","Würzig"]},
  markt:{typ:"Sommerfrucht",n:/apfel|birne|pfirsich|aprikose|pflaume|himbeer|erdbeer|johannis|cassis|brombeer|kirsch|litschi|mango|ananas|melone|feige|kokos|passionsfrucht|maracuja|mandarine|granatapfel/i,f:["Fruchtig"]}
};
/* Was man nicht mag: t = Satz im Ergebnis, wenn der Duft nichts davon hat */
const QUIZ_NEIN={
  suess:{n:/vanill|karamell|pralin|honig|kakao|schoko|kaffee|mandel|tonka|zucker|milch|marshmallow|toffee|pistazie|haselnuss|süß|suess|lakritz|sahne|dattel|ahorn|eiscreme|kokos|benzoe|nougat|kuchen|keks|sirup|creme|gourmand/i,f:["Süß","Gourmand"],t:"Ohne süße Noten"},
  blumig:{n:/rose|jasmin|maiglöck|iris|orris|veilchen|lilie|magnolie|gardenie|freesie|tuberose|neroli|ylang|blüte|blume|blumig|hyazinth|mimose|geranie|orchidee|osmanthus|flieder|narzisse|heliotrop|frangipani|lotus|päonie|kamelie|champaca/i,f:["Blumig","Weiße Blüten"],t:"Ohne blumige Noten"},
  rauch:{n:/tabak|leder|rauch|smok|weihrauch|olibanum|oud|agarholz|birkenteer|teer\b|guajak|myrrhe|cade|räucher/i,f:["Leder","Oud","Rauchig","Tabak"],t:"Ohne Rauch, Leder und Oud"}
};
const QUIZ=[
  {k:"ort",t:"Wo fühlst du dich am wohlsten?",o:[["meer","Am Meer","wasser"],["wald","Im Wald","tree"],["garten","Im Blumengarten","blume"],["cafe","Im gemütlichen Café","cup"],["kamin","Abends am Kaminfeuer","flame"],["markt","Auf dem Obstmarkt","frucht"]]},
  {k:"mood",t:"Wie soll dein Duft wirken?",o:MOOD},
  {k:"sea",t:"Welche Jahreszeit magst du am liebsten?",o:[["0","Frühling","leaf"],["1","Sommer","sun"],["2","Herbst","rain"],["3","Winter","snow"]]},
  {k:"stark",t:"Wie stark darf dein Duft sein?",ein:1,o:[["2","Dezent, nur aus der Nähe","moschus"],["3","Gut wahrnehmbar","spark"],["4.3","Kräftig, man merkt sofort, dass ich da bin","bolt"]]},
  {k:"nein",t:"Was magst du gar nicht?",ohne:{cafe:"suess",garten:"blumig",kamin:"rauch"},o:[["suess","Süßes","suess"],["blumig","Blumiges","blume"],["rauch","Rauch und Leder","rauch"],["-","Ich bin für alles offen","check"]]},
  {k:"gen",t:"Welche Düfte sollen dabei sein?",o:[["H","Herren","crown"],["D","Damen","heart"],["U","Nur Unisex","swap"],["A","Alle","spark"]]},
  {k:"geld",t:"Wie viel darf der Flakon kosten?",o:[["50","Bis 50 €","bag"],["100","Bis 100 €","bag"],["200","Bis 200 €","bag"],["9999","Egal","spark"]]}
];
let quizA={}, quizNr=0, quizErg=null, quizBusy=false;
const quizNoten=p=>[...p.top,...p.heart,...p.base];
const quizHatNein=(p,no)=>quizNoten(p).some(n=>no.n.test(n))||p.fam.some(f=>no.f.includes(f));   // Note oder Duftfamilie, die man nicht mag
/* nur bekannte Düfte mit echten Duftnoten und Preis, damit man das Ergebnis auch findet und kaufen kann (keine Öle, Minis, Tester, Pröbchen) */
let quizPool_=null;
const quizPool=()=>quizPool_||(quizPool_=DB_POOL().filter(p=>p.pop>=.5&&(p.ml?p.ml>=30:p.price>=15)&&!/\b(oil|mini|tester|megaspritzer|set|refill)\b/i.test(p.id+" "+p.name)&&p.price!=null&&p.top.length&&p.heart.length&&p.base.length));
function quizPunkte(p,a){
  const N=quizNoten(p), ort=QUIZ_ORT[a.ort], anteil=re=>N.filter(n=>re.test(n)).length/N.length;
  const wOrt=Math.min(1,(anteil(ort.n)+(ort.halb?anteil(ort.halb)/2:0))/.28)*.75+(p.fam.some(f=>ort.f.includes(f))?.25:0);
  const wStark=Math.max(0,1-Math.abs((p.weight+p.proj)/2-a.stark)/2);
  let s=3*wOrt+2*p.mood[a.mood]+1.6*p.sea[+a.sea]+1.2*wStark+.5*p.pop+(a.gen!=="A"&&p.g===a.gen?.5:0)+(Object.hasOwn(CHECKED,p.id)?.5:0);   // CHECKED = von Hand geprüfte Klassiker
  const no=QUIZ_NEIN[a.nein]; if(no&&quizHatNein(p,no)) s-=10+5*anteil(no.n);   // Unerwünschtes nur, wenn es sonst nichts gibt
  return s;
}
function quizFinden(a){
  const L=quizPool().filter(p=>p.price<=+a.geld&&(a.gen==="A"||p.g===a.gen||(p.g==="U"&&a.gen!=="U"))).map(p=>({p,s:quizPunkte(p,a)})).sort((x,y)=>y.s-x.s);
  // Platz 2 und 3 von anderen Marken, damit es echte Alternativen sind
  const out=[]; for(const {p} of L){ if(out.length===3) break; if(!out.some(q=>q.brand===p.brand)) out.push(p); }
  return out;
}
function quizGruende(p,a){
  const o=[], paar=(x,y)=>`<span>${x}</span> <span>${y}</span>`, ort=QUIZ_ORT[a.ort], N=quizNoten(p), hits=[...N.filter(n=>ort.n.test(n)),...N.filter(n=>ort.halb&&ort.halb.test(n))];
  if(hits.length) o.push(paar("Dein Lieblingsort als Duft:",[...new Set(hits)].slice(0,3).join(", ")));
  if(p.mood[a.mood]>=.6) o.push(paar("Wirkung:",MOOD.find(m=>m[0]===a.mood)[1]));
  if(p.sea[+a.sea]>=.6) o.push(`Typisch für den ${SEAS[+a.sea]}`);
  const no=QUIZ_NEIN[a.nein]; if(no&&!quizHatNein(p,no)) o.push(no.t);
  o.push(`Hält etwa ${lonH(p.lon)} Stunden`);
  return o;
}
function quizStart(erste){
  quizA={}; quizNr=0; quizErg=null;
  if(erste&&Object.hasOwn(QUIZ_ORT,erste)){ quizA.ort=erste; quizNr=1; }
  const sh=$("#sheet"); sh.setAttribute("aria-label","Duft-Quiz"); quizFrage(); $("#phone").classList.add("open");
}
const quizFokus=()=>{ const h=$("#quizH"); if(h) setTimeout(()=>h.isConnected&&h.focus({preventScroll:true}),90); };
function quizFrage(){
  const q=QUIZ[quizNr], sh=$("#sheet"); quizBusy=false; sh.classList.add("plain"); setTone(sh,null);
  sh.innerHTML=closeBtn+`<div class="quiz enter"><div class="qz-zeile"><span>Frage</span> <span>${quizNr+1} / ${QUIZ.length}</span></div>
    <div class="qz-bar" aria-hidden="true"><i style="width:${(quizNr+1)/QUIZ.length*100}%"></i></div>
    <h2 class="h1" id="quizH" tabindex="-1">${q.t}</h2>
    <div class="grid${q.ein?" qz-ein":""}">${q.o.filter(o=>!q.ohne||q.ohne[quizA.ort]!==o[0]).map(([v,l,ic])=>`<button type="button" class="opt" data-quiz="${v}" aria-pressed="${quizA[q.k]===v}">${svg(ic)}<span>${l}</span></button>`).join("")}</div>
    ${quizNr?`<button type="button" class="tlink" id="quizZurueck">Eine Frage zurück</button>`:`<p class="sub">Sieben kurze Fragen, dann kennst du deinen Signatur-Duft: den Duft, an dem man dich erkennt.</p>`}</div>`;
  $("#closeSheet").onclick=closeSheet; sh.scrollTop=0; quizFokus();
  const z=$("#quizZurueck"); if(z) z.onclick=()=>{ quizNr--; quizFrage(); };
  sh.querySelectorAll("[data-quiz]").forEach(b=>b.onclick=()=>{ if(quizBusy) return; quizBusy=true; haptic();
    quizA[q.k]=b.dataset.quiz; sh.querySelectorAll("[data-quiz]").forEach(x=>x.setAttribute("aria-pressed",x===b));
    setTimeout(()=>{ if(!b.isConnected){quizBusy=false;return;} if(quizNr<QUIZ.length-1){quizNr++; quizFrage();} else {quizErg=quizFinden(quizA); if(!quizErg.length){ toast("Dazu haben wir keinen passenden Duft"); quizFrage(); return; } haptic("erfolg"); quizErgebnis();} },REDUCED()?0:220); });
}
function quizErgebnis(){
  const [p,...rest]=quizErg, a=quizA, sh=$("#sheet"); sh.classList.remove("plain"); setTone(sh,p); sh.style.setProperty("--c1",p.c[0]);
  const wunsch=()=>S.wish.includes(p.id)?"Von der Wunschliste nehmen":"Auf die Wunschliste", hab=owned().some(q=>dkey(q)===dkey(p));
  sh.innerHTML=`<div class="grab"></div><button class="close" id="closeSheet" aria-label="Schließen">✕</button>
   <div class="quiz enter"><h2 class="qz-titel" id="quizH" tabindex="-1">Dein Signatur-Duft</h2><p class="qz-typ"><span>Dein Duft-Typ:</span> <b>${QUIZ_ORT[a.ort].typ}</b></p>
   <div class="stage">${flacon(p,220)}</div>
   <div class="prod"><p class="brand">${p.brand}</p><h2>${woerter(p.name,true)}</h2><p class="conc">${p.conc}</p></div>
   <button type="button" class="btn" id="quizTeilen">Ergebnis teilen</button></div>
   <div class="blk"><h3>Darum passt er zu dir</h3>${reasonsHTML(quizGruende(p,a))}</div>
   ${hab?`<p class="sub">Den hast du schon im Schrank. Gute Wahl!</p>`:`<div class="blk k1" data-k1><div data-pv="${p.id}" hidden></div><div class="k1-alt"><div class="k1-preis"><b>${euroC(p.price)}</b>${p.ml?`<span>${p.ml} ml</span>`:""}</div><p class="k1-info"><span>Preis ungefähr, kann sich ändern.</span></p></div></div>`}
   ${hab?`<div class="blk k1" data-k1 data-ohne-probe hidden><h3>Nachkaufen</h3><div data-pv="${p.id}" hidden></div></div>`:""}
   ${hab?"":`<button type="button" class="btn line" id="quizWunsch">${wunsch()}</button>`}
   <button type="button" class="btn line" data-open="${p.id}">Alle Details</button>
   ${rest.length?`<div class="blk"><h3>Auch nah dran</h3><ul class="flist">${rest.map(q=>`<li><button type="button" class="frow" data-open="${q.id}"><span class="fth">${flacon(q,56)}</span><span class="fn"><b>${q.name}</b><small>${q.brand}</small></span><span class="kp">${euroC(q.price)}</span></button></li>`).join("")}</ul></div>`:""}
   <button type="button" class="tlink" id="quizNeu">Quiz neu starten</button>`;
  $("#closeSheet").onclick=closeSheet; sh.scrollTop=0; quizFokus();
  if(window.SillagePreise) SillagePreise.fuelle(sh);
  $("#quizTeilen").onclick=e=>quizTeilen(p,QUIZ_ORT[a.ort].typ,e.currentTarget);
  $("#quizNeu").onclick=()=>quizStart();
  const w=$("#quizWunsch"); if(w) w.onclick=()=>{ toggleWish(p.id); w.textContent=wunsch(); };
}
/* ---------- Bild zum Teilen (1080×1350) ---------- */
async function quizBild(p,typ){
  const B=1080,H=1350,cv=document.createElement("canvas"); cv.width=B; cv.height=H; const x=cv.getContext("2d");
  try{await Promise.all([document.fonts.load('80px "DM Serif Display"'),document.fonts.load('500 32px "Mona Sans"')]);}catch(_){}
  const serif='"DM Serif Display", Georgia, serif', sans='"Mona Sans", -apple-system, sans-serif', mitte=B/2;
  const passend=(t,gr,art,max)=>{ t=T(t); do{ x.font=art(gr); gr-=2; }while(x.measureText(t).width>max&&gr>26); };
  x.fillStyle="#0b1424"; x.fillRect(0,0,B,H);
  const licht=x.createRadialGradient(mitte,560,40,mitte,560,620); licht.addColorStop(0,p.c[0]+"b0"); licht.addColorStop(.55,p.c[0]+"30"); licht.addColorStop(1,p.c[0]+"00");
  x.fillStyle=licht; x.fillRect(0,0,B,H);
  x.textAlign="center"; x.fillStyle="#ffffff"; passend("Mein Signatur-Duft",84,g=>`${g}px ${serif}`,940); x.fillText("Mein Signatur-Duft",mitte,150);
  x.fillStyle="#e2c27a"; x.font=`600 36px ${sans}`; x.fillText(typ,mitte,214);
  // Flakon: eigenes Foto, 3D-Modell oder gezeichnet – keine Shop-Fotos, weil das Bild öffentlich geteilt wird (BILDRECHTE.md)
  const laden=src=>new Promise(r=>{const i=new Image(); i.onload=()=>r(i); i.onerror=()=>r(null); i.src=src;});
  let im=null, src=FOTO[p.id]||(DREI[p.id]?await F3D.bild(p.id).catch(()=>null):null); if(src) im=await laden(src);
  if(!im) im=await laden("data:image/svg+xml;charset=utf-8,"+encodeURIComponent(flaconSvg(p,1000).replace("<svg ",'<svg xmlns="http://www.w3.org/2000/svg" ').replace(/ role="img" aria-label="[^"]*"/,"")));
  if(im){ const s=Math.min(560/im.naturalWidth,570/im.naturalHeight), w=im.naturalWidth*s, h=im.naturalHeight*s; x.drawImage(im,mitte-w/2,850-h,w,h); }
  // Marke und Name nie übersetzen (T() lässt Duftnamen und Marken unverändert)
  x.fillStyle="#c3cde0"; passend(p.brand,36,g=>`600 ${g}px ${sans}`,940); x.fillText(p.brand,mitte,930);
  x.fillStyle="#ffffff"; passend(p.name,96,g=>`${g}px ${serif}`,960); x.fillText(p.name,mitte,1025);
  const noten=[...new Set(keyNotes(p))].join(" · "); x.fillStyle="#c3cde0"; passend(noten,36,g=>`500 ${g}px ${sans}`,960); x.fillText(noten,mitte,1092);
  x.fillStyle="#e2c27a"; x.fillRect(mitte-40,1146,80,3);
  x.fillStyle="#ffffff"; passend("Welcher Duft passt zu dir?",42,g=>`600 ${g}px ${sans}`,960); x.fillText("Welcher Duft passt zu dir?",mitte,1220);
  x.fillStyle="#e2c27a"; x.font=`500 34px ${sans}`; x.fillText(QUIZ_LINK.replace(/^https:\/\/|\/$/g,""),mitte,1274);
  return new Promise((ok,no)=>cv.toBlob(b=>b?ok(b):no(new Error("kein Bild")),"image/png"));
}
async function quizTeilen(p,typ,knopf){
  if(knopf.disabled) return; knopf.disabled=true; toast("Bild wird erstellt …");
  try{
    let blob; try{blob=await quizBild(p,typ);}catch(_){toast("Das Bild ließ sich gerade nicht erstellen. Bitte versuch es noch einmal.");return;}
    const f=new File([blob],"mein-signatur-duft.png",{type:"image/png"}), titel=T("Mein Signatur-Duft");
    const text=`${titel}: ${p.name} (${p.brand}). ${T("Welcher Duft passt zu dir?")} ${QUIZ_LINK}`;
    if(navigator.canShare&&navigator.canShare({files:[f]})){
      try{await navigator.share({files:[f],title:titel,text}); return;}catch(e){ if(e&&e.name==="AbortError") return; }   // sonst: Bild speichern
    }
    const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download=f.name; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),3000); toast("Bild gespeichert");
  } finally{ knopf.disabled=false; }
}
document.addEventListener("click",e=>{ if(e.target.closest("[data-quizstart]")) quizStart(); });
