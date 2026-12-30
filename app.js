'use strict';
const $=s=>document.querySelector(s),app=$('#app');
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem('malta.'+k))??d}catch(e){return d}};
const set=(k,v)=>{try{localStorage.setItem('malta.'+k,JSON.stringify(v))}catch(e){}};
const I=(p,f)=>`<svg viewBox="0 0 24 24" aria-hidden="true" fill="${f?'currentColor':'none'}" stroke="${f?'none':'currentColor'}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const ic={ksi:I('<path d="M12 6c-2-1.500-5-2-9-2v14c4 0 7 .5 9 2 2-1.500 5-2 9-2V4c-4 0-7 .5-9 2zM12 6v14"/>'),ok:I('<path d="M5 12.500l4.500 4.500L19 7"/>'),play:I('<path d="M7 4v16l13-8z"/>',1),pause:I('<path d="M6 4h4v16H6zM14 4h4v16h-4z"/>',1),next:I('<path d="M5 5v14l10-7zM16 5h3v14h-3z"/>',1),prev:I('<path d="M19 5v14L9 12zM5 5h3v14H5z"/>',1),x:I('<path d="M6 6l12 12M18 6L6 18"/>'),go:I('<path d="M3 11l18-8-8 18-2-8z"/>'),plan:I('<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>'),map:I('<path d="M12 21s7-6.5 7-12a7 7 0 10-14 0c0 5.500 7 12 7 12z"/><circle cx="12" cy="9" r="2.500"/>'),wx:I('<circle cx="8" cy="8" r="3.500"/><path d="M8 1.500V3M1.500 8H3M3.400 3.400l1 1M12.600 3.400l-1 1M8 20h9a4 4 0 000-8 5.500 5.500 0 00-10.500 2A3 3 0 008 20z"/>'),game:I('<path d="M8 4h8v6a4 4 0 01-8 0zM8 6H4c0 3 1.500 5 4 5M16 6h4c0 3-1.500 5-4 5M12 14v4M8 21h8"/>'),bag:I('<rect x="4" y="8" width="16" height="12" rx="2"/><path d="M9 8V5a1 1 0 011-1h4a1 1 0 011 1v3M9 12v4M15 12v4"/>'),more:I('<path d="M4 6h16M4 12h16M4 18h16"/>'),food:I('<path d="M6 3v7a2 2 0 004 0V3M8 12v9M17 3c-2 1-3 4-3 7h3zm0 0v18"/>')};
/* pogoda: ikony */
const W={sun:I('<circle cx="12" cy="12" r="4.500"/><path d="M12 2v2.500M12 19.500V22M2 12h2.500M19.500 12H22M5 5l1.700 1.700M17.300 17.300L19 19M19 5l-1.700 1.700M6.700 17.300L5 19"/>'),part:ic.wx,cloud:I('<path d="M7 19h10a4.500 4.500 0 000-9 6 6 0 00-11.500 2A3.500 3.500 0 007 19z"/>'),rain:I('<path d="M7 15h10a4 4 0 000-8 6 6 0 00-11.500 2A3 3 0 007 15zM8 18l-1 3M12 18l-1 3M16 18l-1 3"/>'),storm:I('<path d="M7 14h10a4 4 0 000-8 6 6 0 00-11.500 2A3 3 0 007 14zM12 14l-2 4h4l-2 4"/>')};
const wk=c=>c>=95?'storm':c>=51?'rain':c>=45||c===3?'cloud':c===2||c===1?'part':'sun';
const wn=c=>c>=95?'burza':c>=80?'przelotny deszcz':c>=61?'deszcz':c>=51?'mżawka':c>=45?'mgła':c===3?'pochmurno':c===2?'częściowe zachmurzenie':c===1?'przeważnie słonecznie':'słonecznie';
/* data na Malcie */
function malta(){const p=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Malta',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).map(x=>[x.type,x.value]));return{d:`${p.year}-${p.month}-${p.day}`,t:`${p.hour}:${p.minute}`}}
const diff=(a,b)=>Math.round((Date.parse(a)-Date.parse(b))/864e5);
/* obrazek: rysunek, a na nim zdjęcie z Wikimedia, jeśli się wczyta */
const scene=`<svg class="sc" viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="400" height="300" fill="#6db7e8"/><circle cx="320" cy="60" r="28" fill="#ffd24a"/><path d="M0 190h60v-28h34v-22h26v22h30v-40q32-46 64 0v40h26v-34l12-22 12 22v34h40v-16h44v44h52v60H0z" fill="#e9c987"/><path d="M150 122q32-46 64 0z" fill="#d8b06a"/><rect y="200" width="400" height="100" fill="#0b4aa2"/><path d="M0 214q25-8 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0v6H0z" fill="#2f7fd0"/><path d="M110 226q70 20 150-8l-14 34q-62 14-118 0z" fill="#ffc21a"/><path d="M118 240q66 14 134-6l-6 14q-62 14-118 0z" fill="#d3222a"/><circle cx="232" cy="230" r="6" fill="#fff"/><circle cx="233" cy="230" r="3" fill="#14233a"/></svg>`;
const wm=(f,w)=>'https://commons.wikimedia.org/wiki/Special:FilePath/'+encodeURIComponent(f)+'?width='+w;
const pic=(k,w=960)=>scene+(D.F[k]?`<img src="${esc(wm(D.F[k].f,w))}" alt="${esc(D.P[k]?.n||'Malta')}" loading="lazy">`:'');
document.addEventListener('error',e=>{if(e.target.tagName==='IMG'&&e.target.closest('.pic'))e.target.remove()},true);
const eye='<svg class="eye" viewBox="0 0 80 50" aria-hidden="true"><path d="M3 27Q36-8 77 22 44 52 3 27z" fill="#fff" stroke="#14233a" stroke-width="4"/><circle cx="42" cy="23" r="12" fill="#0b4aa2"/><circle cx="42" cy="23" r="5" fill="#14233a"/><path d="M3 14Q36-18 77 10" transform="translate(0 6)" fill="none" stroke="#d3222a" stroke-width="5"/></svg>';
const route=c=>'https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(c);
const eat=c=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent('restauracje '+c);
const ext=(h,t,c='')=>`<a class="btn ${c}" target="_blank" rel="noopener" href="${esc(h)}">${t}</a>`;
let toastT;function toast(h,ms=6000){$('#toast').innerHTML=h;$('#toast').style.display='block';clearTimeout(toastT);toastT=setTimeout(()=>$('#toast').style.display='none',ms)}

/* ---------- lektor ---------- */
const syn=window.speechSynthesis;let tr=null,run=0,lock=null;
if(syn)syn.getVoices();
async function wake(on){try{if(on&&!lock&&navigator.wakeLock)lock=await navigator.wakeLock.request('screen');else if(!on&&lock){await lock.release();lock=null}}catch(e){}}
function chapters(id){const p=D.P[id];return get('teen',false)&&p.k?[['Wersja dla młodzieży',p.k,id+'-m']]:p.r.map((x,i)=>[x[0],x[1],id+'-'+(i+1)])}
/* nagrania lektorki; gdy nagrania brak, czyta głos z telefonu */
const au=new Audio(),cisza='data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=',bl={};
const getAu=n=>bl[n]??=fetch('glos-'+n+'.mp3').then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>URL.createObjectURL(b)).catch(e=>{delete bl[n];throw e});
const koniec=()=>{tr.s=0;if(tr.i<tr.ch.length-1){tr.i++;speak()}else stop()};
au.onended=()=>{if(tr&&tr.rec)koniec()};
async function speak(){const me=++run,n=tr.ch[tr.i][2];if(syn)syn.cancel();au.pause();tr.paused=false;tr.rec=false;ui();
 if(D.AUD[n])try{const u=await getAu(n);if(me!==run)return;tr.rec=true;au.src=u;await au.play();
  if('mediaSession'in navigator){navigator.mediaSession.metadata=new MediaMetadata({title:tr.ch[tr.i][0],artist:D.P[tr.id].n,album:'Malta 2027',artwork:[{src:'icon.png',sizes:'512x512',type:'image/png'}]});const h=(a,f)=>{try{navigator.mediaSession.setActionHandler(a,f)}catch(e){}};h('play',()=>$('#pplay').click());h('pause',()=>$('#pplay').click());h('nexttrack',()=>$('#pnext').click());h('previoustrack',()=>$('#pprev').click())}
  const nx=tr.ch[tr.i+1];if(nx&&D.AUD[nx[2]])getAu(nx[2]).catch(()=>{});wake(true);return}catch(e){if(me!==run)return;tr.rec=false}
 if(!syn){stop();toast('Nie udało się odtworzyć nagrania. Sprawdź internet.');return}
 czytaj(me)}
function czytaj(me){const c=tr.ch[tr.i],s=(c[0]+'. '+c[1]).match(/[^.!?:]+[.!?:]*/g).map(x=>x.trim()).filter(Boolean);
 let j=tr.s||0;
 const next=()=>{if(me!==run)return;tr.s=j;if(j>=s.length){koniec();return}
  const u=new SpeechSynthesisUtterance(s[j++]);u.lang='pl-PL';u.rate=.96;const v=syn.getVoices().find(x=>/^pl/i.test(x.lang));if(v)u.voice=v;
  u.onend=next;u.onerror=e=>{if(me!==run||/interrupted|canceled/.test(e.error))return;stop();toast('Telefon nie chce czytać na głos. Otwórz stronę w Chrome albo Safari i sprawdź, czy w ustawieniach jest polski głos.')};syn.speak(u)};
 next();wake(true)}
function play(id,i=0){au.src=cisza;au.play().catch(()=>{});tr={id,ch:chapters(id),i,s:0};speak()}
function stop(){run++;if(syn)syn.cancel();au.pause();tr=null;wake(false);ui()}
function ui(){const p=$('#player');p.style.display=tr?'flex':'none';document.querySelectorAll('.ch').forEach((e,i)=>e.classList.toggle('play',!!tr&&tr.id===open&&tr.i===i));if(!tr)return;$('#ptit').textContent=D.P[tr.id].n;$('#psub').textContent=tr.ch[tr.i][0];$('#pplay').innerHTML=tr.paused?ic.play:ic.pause;$('#pplay').ariaLabel=tr.paused?'Odtwarzaj':'Pauza'}
$('#pprev').innerHTML=ic.prev;$('#pnext').innerHTML=ic.next;$('#pstop').innerHTML=ic.x;
$('#pplay').onclick=()=>{if(!tr)return;if(tr.rec){tr.paused=!tr.paused;if(tr.paused)au.pause();else au.play();wake(!tr.paused);ui();return}if(tr.paused){tr.s=Math.max(0,tr.s);speak()}else{tr.s=Math.max(0,tr.s||0);run++;syn.cancel();tr.paused=true;wake(false);ui()}};
$('#pnext').onclick=()=>{if(tr&&tr.i<tr.ch.length-1){tr.i++;tr.s=0;speak()}};$('#pprev').onclick=()=>{if(!tr)return;tr.i=Math.max(0,tr.i-1);tr.s=0;speak()};$('#pstop').onclick=stop;


/* ---------- układanie dnia ---------- */
const DN={1:'poniedziałki',2:'wtorki',3:'środy',4:'czwartki',5:'piątki',6:'soboty',7:'niedziele'},wdn=d=>{const x=new Date(d+'T12:00:00Z').getUTCDay();return x||7};
const mi=t=>+t.slice(0,2)*60+ +t.slice(3),go=m=>{m=Math.round(m);return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')},do5=m=>Math.ceil(m/5)*5;
const cz=m=>m<60?m+' min':Math.floor(m/60)+' godz.'+(m%60?' '+m%60+' min':'');
let zam=get('zam',[0,1,2,3,4,5,6,7]);if(!Array.isArray(zam)||[...zam].sort().join()!=='0,1,2,3,4,5,6,7')zam=[0,1,2,3,4,5,6,7];
const wyb0=n=>{const p=D.PR[n],o=(get('wyb',{})||{})[n]||{},all=p.pl.map(x=>x[0]);const ord=(o.o||[]).filter(k=>all.includes(k));return{o:[...ord,...all.filter(k=>!ord.includes(k))],on:Array.isArray(o.on)?o.on.filter(k=>all.includes(k)):p.pl.filter(x=>x[2]).map(x=>x[0]),m:o.m||{},x:o.x||[],z:o.z||{},a:o.a||{},s:o.s||''}};
const zapisz=(n,v)=>{const w=get('wyb',{});if(v)w[n]=v;else delete w[n];set('wyb',w);ukladaj()};
/* ile minut wystarczy z zewnątrz; 0 = można pominąć */
const ZEW={angelo:20,gozo:60,wieza:20,popeye:40,mosta:10,palac:10,elmo:15,vilhena:10,inkwizytor:5,katakumby:0};
const ile=(n,k,v)=>v.z&&v.z[k]?v.m['z:'+k]||ZEW[k]:v.m[k]||D.PR[n].pl.find(x=>x[0]===k)[1];
const otw=(k,d)=>{const o=D.OTW[k];return !o||o[0].includes(wdn(d))};
function droga(a,b){const za=D.ZON[a],zb=D.ZON[b],km=dist(D.P[a].ll,D.P[b].ll)*1.35;
 if((za==='trzy')!==(zb==='trzy')&&(za==='val'||zb==='val'))return[30,'autobusem na karcie albo płatnym promem'];
 if((za==='sli')!==(zb==='sli')&&(za==='val'||zb==='val'))return[30,'autobusem na karcie albo płatnym promem'];
 if((a==='gardjola')!==(b==='gardjola')&&za==='trzy'&&zb==='trzy')return[20,'spacerem wokół mariny'];
 if((za==='armier')!==(zb==='armier'))return[20,'taksówką'];
 if((za==='comino')!==(zb==='comino'))return[60,'łodzią, z czekaniem'];
 if(km<=1.9||(za==='mx'&&zb==='mx'))return[Math.max(5,do5(km/4.2*60)),'spacerem'];
 return[do5(15+km/18*60),'autobusem, z czekaniem']}
/* n = program, d = data, v = wybór; zwraca listę [godzina, tytuł, uwaga, miejsce, dodatki] */
function plan(n,d,v){const p=D.PR[n],R=(p.pre||[]).map(x=>[x[0],x[1],x[2],null,{}]),W=[];let t=mi(v.s||p.s),prev=null,fx=p.fix.filter(f=>!v.x.includes(f[0])).map(f=>{const g=[...f];g[2]=v.m['f:'+f[0]]||f[2];return g});
 const L=v.o.filter(k=>v.on.includes(k)&&(v.z&&v.z[k]||otw(k,d)));
 const hop=k=>{const q=droga(prev,k);return/^autobus/.test(q[1])?[jazda(prev,k,q[0]),q[1]]:q};
 const wroc=()=>jazda(prev,'hotel',D.STR[D.ZON[prev]][1]);
 const stale=f=>{if(f[0]==='bas'&&prev&&D.STR[D.ZON[prev]][1]>20){t=do5(t);const s=wroc();R.push([go(t),'Powrót do hotelu',`Ok. ${cz(s)} razem z czekaniem`,null,{bus:1,z:prev,do:'hotel',od:t}]);t+=s;prev=null}t=do5(Math.max(t,mi(f[1])));if(f[0]==='skl'){const a=t;t+=jazda('hotel','sklep',15)+f[2];const e=do5(t);R.push([go(a),f[3],f[4],null,{k:go(e),f:'skl',bus:1,z:'hotel',do:'sklep',od:a}]);t=e;R.push([go(e),'Powrót z zakupami','Z tego samego przystanku, kilka minut jazdy',null,{bus:1,z:'sklep',do:'hotel',od:e}]);t+=jazda('sklep','hotel',15);return}const wTrasie=n===2&&f[0]==='ob'&&prev&&D.ZON[prev]!=='gozo';R.push([go(t),wTrasie?'Obiad na trasie':f[3],wTrasie?'Weźcie kanapki albo zjedzcie po drodze':f[4],null,{k:go(t+f[2]),f:f[0]}]);t+=f[2]};
 const dt=wdn(d),jazda=(a,b,min)=>{const c=busOK(a,b)&&pierwszy(a,b,do5(t),dt);return c?c.arr-t:min};
 L.forEach((k,i)=>{const du=ile(n,k,v),s=D.STR[D.ZON[k]];let tr;
  if(!prev&&p.hot){R.push([go(t),s[0],[s[2],p.n].filter(Boolean).join('. '),null,{bus:1,z:'hotel',do:k,od:t}]);tr=[/utobus/.test(s[0])?jazda('hotel',k,s[1]):s[1],'']}else if(!prev)tr=[0,''];else tr=hop(k);
  while(fx.length&&t+tr[0]+du/2>mi(fx[0][1])+25){stale(fx.shift());if(prev)tr=hop(k)}
  let a=do5(t+tr[0]),o=v.z&&v.z[k]?null:D.OTW[k],w='';
  if(o&&a<mi(o[1]))a=mi(o[1]);
  if(o&&a>mi(o[2]))w=`Ostatnie wejście zwykle o ${o[2].replace(/^0/,'')}. Przesuńcie to miejsce wcześniej.`;
  let e=a+du,ev=k==='coral'?'Tylko taksówką, autobus tu nie dojeżdża. Brak barierek. Trzymajcie się kilku kroków od krawędzi, przy silnym wietrze pomińcie.':k==='peters'?'Tylko przy spokojnym morzu i suchej skale.':k==='sanap'?'Brak barierek, przy silnym wietrze pomińcie.':'';
  if((k==='barrakka'||k==='bateria')&&wdn(d)<7)for(const s of[720,960])if(a<=s&&s-a<=60){e=Math.max(e,s+10);ev='Zdążycie na strzał z armat o '+go(s)+'.';break}
  if(k==='golden'){const z=mi(D.SUN[D.DATY.findIndex(x=>x[0]===d)]||'17:30');if(a<=z&&z-a<=150){e=Math.max(e,z+5);ev='Zostajecie na zachód słońca o '+go(z)+'.'}}
  if(w)W.push(D.P[k].n);
  R.push([go(a),D.P[k].n,ev,k,{k:go(e),tr:tr[0]&&prev?tr:null,z:prev,od:t,w}]);t=e;prev=k});
 while(fx.length)stale(fx.shift());
 let kon=t;
 if(p.hot&&prev){const r=t=do5(t),s=wroc();kon=r+s;if(kon-r>20||n!==7)R.push([go(r),'Powrót do hotelu',`Ok. ${cz(s)} razem z czekaniem`,null,{bus:1,z:prev,do:'hotel',od:r}])}
 else if(prev)kon=t+D.STR[D.ZON[prev]][1];
 if(p.kon){R.push([p.kon[1],p.kon[2],p.kon[3],null,{}])}
 else R.push([go(Math.max(do5(kon),1080)),'Obiadokolacja w hotelu','',null,{}]);
 const lim=p.kon?mi(p.kon[0]):1115;
 return{R,L,T:L.filter(k=>!(v.z&&v.z[k])),kon:do5(kon),poz:kon>lim,lim,W}}
const dzien=i=>{const n=zam[i],v=wyb0(n);return{n,v,d:D.DATY[i][0],...plan(n,D.DATY[i][0],v)}};
let PD=[];
function ukladaj(){PD=D.DATY.map((_,i)=>dzien(i));D.DNI=D.DATY.map((x,i)=>{const p=D.PR[zam[i]];return[x[0],x[1],p.t,p.g,p.w,PD[i].R,p.b]})}
const ceny=l=>l.reduce((s,k)=>{const c=D.CEN[k];if(c){for(let i=0;i<4;i++)s[i]+=c[i];if(c[4])s[4]=1}return s},[0,0,0,0,0]);
const eur=x=>x.toFixed(2).replace('.00','').replace('.',',')+' €';
/* dla kogo liczyć bilety; kolumny cen: dorosły, 13–17, 12, 6–11 lat */
const sklad=()=>{const s=get('sklad',null);if(s&&Array.isArray(s.k))return s;const r=BAG.r[get('bagrodz',-1)];return r?{a:2,k:[...r.k]}:null};
const kol=w=>w>=18?0:w>=13?1:w===12?2:3;
const suma=c=>{const s=sklad();return s?s.a*c[0]+s.k.reduce((x,w)=>x+c[kol(w)],0):c[0]};
const bus=()=>{const r=D.KOSZT[0].slice(1),s=sklad();return s?s.a*r[0]+s.k.reduce((x,w)=>x+(w<=10?r[3]:r[0]),0):r[0]};
const prom=D.KOSZT[1].slice(1),naGozo=l=>l.some(k=>/^g(ozo|z|w)/.test(D.ZON[k]));
const rach=(l,g=l)=>[...l.filter(k=>D.CEN[k]).map(k=>[D.P[k].n,suma(D.CEN[k]),D.CEN[k][4]]),...(naGozo(g)?[['Prom na Gozo w obie strony',suma(prom),0]]:[])];
const osoby=(n,j,k,w)=>n+' '+(n===1?j:n%10>1&&n%10<5&&(n%100<12||n%100>14)?k:w);
const kogo=()=>{const s=sklad();return s?osoby(s.a,'dorosły','dorosłych','dorosłych')+(s.k.length?' + '+osoby(s.k.length,'dziecko','dzieci','dzieci'):''):'dorosły'};
let skOpen=false;
document.addEventListener('click',e=>{if(!e.target.closest('[data-rodz]'))return;tab='plan';open=null;edyt=false;skOpen=true;render();$('.sum').scrollIntoView({block:'start'});scrollBy(0,-12)});
function skPanel(l,g=l){const s=sklad()||{a:1,k:[]},gr={a:8,k:BAG.r.flatMap(r=>r.k)},ten=x=>JSON.stringify([x.a,[...x.k].sort()])===JSON.stringify([s.a,[...s.k].sort()]),R=rach(l,g),razem=R.reduce((x,r)=>x+r[1],0),W=[...new Set(PD.flatMap(x=>x.L))],tyg=rach([...new Set(PD.flatMap(x=>x.T))],W).reduce((x,r)=>x+r[1],0),tax=56*s.a;
 return `<div class="box skl"><h3>Dla kogo liczyć?</h3><div class="row">${BAG.r.map((r,i)=>`<button data-sk="r${i}" class="${ten({a:2,k:r.k})?'blue':''}"><span>${r.n}<small>dzieci: ${r.k.join(' i ')} lat</small></span></button>`).join('')}<button data-sk="g" class="${ten(gr)?'blue':''}">Cała grupa, 15 osób</button></div>
 <div class="skw"><b>Dorośli</b><button data-sk="a-" aria-label="Mniej dorosłych" ${s.a<=1?'disabled':''}>−</button><b>${s.a}</b><button data-sk="a+" aria-label="Więcej dorosłych">+</button></div>
 ${s.k.map((w,i)=>`<div class="skw"><b>Dziecko ${i+1}</b><select data-skw="${i}" aria-label="Wiek dziecka ${i+1}">${Array.from({length:12},(_,j)=>j+6).map(x=>`<option value="${x}" ${x===w?'selected':''}>${x} lat</option>`).join('')}</select><button data-sk="x${i}">Usuń</button></div>`).join('')}
 <button class="szer" data-sk="k+">Dodaj dziecko</button>
 <h3>Ten dzień</h3>${R.length?`<table>${R.map(r=>`<tr><td>${r[0]}${r[2]?' *':''}</td><td>${eur(r[1])}</td></tr>`).join('')}<tr><td>Razem, ${kogo()}</td><td>${eur(razem)}</td></tr></table>`:'<p>Wszystko w tym dniu jest za darmo.</p>'}
 <h3>Cały wyjazd</h3><table><tr><td>Bilety i prom</td><td>${eur(tyg)}</td></tr><tr><td>Karty autobusowe na 7 dni</td><td>${eur(bus())}</td></tr><tr><td>Podatek pobytowy, dorośli</td><td>${eur(tax)}</td></tr><tr><td>Razem, ${kogo()}</td><td>${eur(tyg+bus()+tax)}</td></tr></table>
 <p class="mut">Bez jedzenia i pamiątek. Gwiazdka to cena orientacyjna. Ustawienie działa we wszystkich dniach i zapisuje się w tym telefonie.</p><button class="yel szer" data-sk="ok">Gotowe</button></div>`}
document.addEventListener('click',e=>{const b=e.target.closest('[data-sk]');if(!b||b.disabled)return;const x=b.dataset.sk,s=sklad()||{a:1,k:[]};
 if(x==='otw')skOpen=!skOpen;else if(x==='ok'){skOpen=false;if(!get('sklad',null))set('sklad',s)}
 else{if(x==='g'){s.a=8;s.k=BAG.r.flatMap(r=>r.k)}else if(x==='a-')s.a=Math.max(1,s.a-1);else if(x==='a+')s.a=Math.min(20,s.a+1);else if(x==='k+')s.k.push(10);else if(x[0]==='x')s.k.splice(+x.slice(1),1);else{s.a=2;s.k=[...BAG.r[+x.slice(1)].k]}set('sklad',s)}
 keep()});
document.addEventListener('change',e=>{const i=e.target.dataset.skw;if(i===undefined)return;const s=sklad();s.k[+i]=+e.target.value;set('sklad',s);keep()});
const gdzie=k=>PD.map((x,i)=>x.L.includes(k)?i:-1).filter(i=>i>=0);
const moze=k=>D.DATY.map((_,i)=>i).filter(i=>D.PR[zam[i]].pl.some(x=>x[0]===k));
const NIE=['coral','browar','comino','wiezamarii','nadur','fontanella','merchants','manoel'];
/* cofa to, co przełącznik dorzucił i usunął */
function cofnij(v,k){const x=v.a[k];if(!x)return;v.on=[...v.on.filter(y=>!x.d.includes(y)),...x.u.filter(y=>!v.on.includes(y))];delete v.a[k];delete v.z[k];if(!Object.values(v.a).some(y=>y.s))v.s=''}
/* dobiera darmowe miejsca do wolnego czasu: najpierw perełki */
function dobierz(i,v,cel){const n=zam[i],d=D.DATY[i][0],pl=D.PR[n].pl,et=k=>({p:0,w:1,c:2})[pl.find(x=>x[0]===k)[3]],inne=PD.flatMap((q,j)=>j===i?[]:q.L),add=[];let s=v.s;
 for(let r=0;r<4;r++){const te=plan(n,d,v);if(te.kon>=cel-10&&r)break;let naj=null;
  for(const g of s?[s]:['',...(mi(D.PR[n].s)>480?['08:00']:[])])for(const k of v.o){if(v.on.includes(k)||D.CEN[k]||NIE.includes(k)||inne.includes(k)||!otw(k,d)||(k==='wiezienie'||k==='schronmosta'))continue;
   const w={...v,s:g,on:[...v.on,k]},q=plan(n,d,w);if(q.poz||q.W.length>te.W.length||!q.L.includes(k))continue;
   const zach=x=>x.R.some(y=>/zachód/.test(y[2]||'')),oc=et(k)*1000+(g?200:0)+(/plus/.test(D.P[k].t)?300:0)+(zach(te)&&!zach(q)?5000:0)+q.kon/10;if(!naj||oc<naj.oc)naj={k,g,oc}}
  if(!naj)break;v.on=[...v.on,naj.k];v.s=naj.g;s=naj.g;add.push(naj.k)}
 return add}
function zewn(i,k){const n=zam[i],v=wyb0(n),byl=PD[i].kon,s0=v.s;
 if(v.a[k]){cofnij(v,k);zapisz(n,v);toast(`${D.P[k].n}: wchodzicie do środka. Wrócił poprzedni plan.`,4000);return}
 const u=k==='gozo'&&v.on.includes('wiezienie')?['wiezienie']:ZEW[k]===0?[k]:[];v.on=v.on.filter(y=>!u.includes(y));if(ZEW[k])v.z[k]=1;
 const d=dobierz(i,v,byl);v.a[k]={d,u,s:v.s!==s0};zapisz(n,v);
 toast(`<b>${D.P[k].n}</b>: ${ZEW[k]?'tylko z zewnątrz, 0 €':'pominięte'}.<br>${d.length?'Dorzucone: <b>'+d.map(y=>D.P[y].n).join(', ')+'</b>.':'W zwolnionym czasie nic darmowego się nie mieści, macie luźniejszy dzień.'}${v.s!==s0?' Wychodzicie o '+v.s.replace(/^0/,'')+'.':''} Koniec dnia o ${go(PD[i].kon)}.`,9000)}
const zewBtn=(i,k)=>{if(!(k in ZEW))return'';const v=PD[i].v,on=!!v.a[k];return `<button data-zew="${i}|${k}" class="caly">${on?'Jednak wejdziemy do środka':ZEW[k]?'Tylko z zewnątrz':'Pomiń, podziemia są też w Grocie'}</button>`};
document.addEventListener('click',e=>{const b=e.target.closest('[data-zew]');if(!b)return;const[i,k]=b.dataset.zew.split('|');zewn(+i,k);keep()});
function przel(i,k){const n=zam[i],v=wyb0(n);if(v.a[k]){const bylo=v.on.includes(k);cofnij(v,k);if(bylo)v.on=v.on.filter(x=>x!==k);else if(!v.on.includes(k))v.on.push(k);zapisz(n,v);return}v.on=v.on.includes(k)?v.on.filter(x=>x!==k):[...v.on,k];zapisz(n,v)}
/* przesunięcie tylko względem miejsc wybranych */
function rusz(i,k,s){const n=zam[i],v=wyb0(n),L=PD[i].L,j=L.indexOf(k),z=L[j+s];if(!z)return;const a=v.o.indexOf(k),b=v.o.indexOf(z);v.o[a]=z;v.o[b]=k;zapisz(n,v)}
function proba(i,k){const n=zam[i],v=wyb0(n);v.on=[...v.on,k];return plan(n,D.DATY[i][0],v)}
function deszcz(i){const n=zam[i],v=wyb0(n),d=D.DATY[i][0];v.on=[];for(const k of v.o){if(!D.DACH.includes(k)||!otw(k,d))continue;v.on.push(k);const r=plan(n,d,v);if(r.poz||r.W.length)v.on.pop()}
 if(!v.on.length){toast('W tym dniu nie ma niczego pod dachem w pobliżu. Zajrzyjcie do planu B.',4000);return}zapisz(n,v);toast('Ułożone: same miejsca pod dachem.',3000)}
/* plan w linku dla grupy */
/* linki grupy: tylko w telefonie i w linku z planem, nie w kodzie */
const WZOR={splitka:/^https:\/\/rachunki\.expo\.app\/\S+$/,album:/^https:\/\/(photos\.app\.goo\.gl|photos\.google\.com)\/\S+$/,rozl:/^https:\/\/rachunki\.expo\.app\/(?!group\/)\S*?[\/=]([A-Za-z0-9_-]{16,})\/?$/};
function czysteLinki(l){const o={};for(const k in WZOR)if(typeof l?.[k]==='string'&&WZOR[k].test(l[k]))o[k]=l[k];return o}
const linki=()=>czysteLinki(get('linki',{}));
const kod=()=>btoa(JSON.stringify({z:zam,w:get('wyb',{}),l:{...linki(),rozl:undefined}})).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
function odkoduj(s){try{const o=JSON.parse(atob(s.replace(/-/g,'+').replace(/_/g,'/')));if(!Array.isArray(o.z)||[...o.z].sort().join()!=='0,1,2,3,4,5,6,7'||typeof o.w!=='object')return null;
 const w={};for(const n in o.w){if(!D.PR[n])continue;const al=D.PR[n].pl.map(x=>x[0]),q=o.w[n]||{},f=l=>Array.isArray(l)?l.filter(k=>al.includes(k)):[];w[n]={o:f(q.o),on:f(q.on),m:{},x:Array.isArray(q.x)?q.x.filter(x=>x==='ob'||x==='par'||x==='zam'||x==='bas'||x==='skl'):[],z:{},a:{},s:/^(0[7-9]|1[0-2]):[0-5]\d$/.test(q.s)?q.s:''};for(const k in q.z||{})if(al.includes(k)&&ZEW[k])w[n].z[k]=1;for(const k in q.a||{})if(al.includes(k)&&k in ZEW&&q.a[k])w[n].a[k]={d:f(q.a[k].d),u:f(q.a[k].u),s:!!q.a[k].s};for(const k in q.m||{})if((al.includes(k)||k.startsWith('z:')&&al.includes(k.slice(2))||D.PR[n].fix.some(f=>'f:'+f[0]===k))&&+q.m[k]>=5&&+q.m[k]<=300)w[n].m[k]=+q.m[k]}
 return{z:o.z,w,l:czysteLinki(o.l)}}catch(e){return null}}

/* ---------- pogoda ---------- */
const PL={'Mellieħa':[35.96,14.35],'Valletta':[35.9,14.51],'Gozo':[36.05,14.22],'Mdina':[35.885,14.4],'Marsaxlokk':[35.84,14.54]},PN=Object.keys(PL);
let wx=get('wx',null),wxErr=false,wxBusy=false;
async function loadWx(force){if(wxBusy||(!force&&wx&&Date.now()-wx.at<18e5))return;wxBusy=true;
 const la=PN.map(k=>PL[k][0]).join(),lo=PN.map(k=>PL[k][1]).join(),B='https://api.open-meteo.com/v1/forecast?timezone=Europe%2FMalta&forecast_days=16&wind_speed_unit=kmh';
 const j=async u=>{const r=await fetch(u);if(!r.ok)throw 0;return r.json()};
 try{const a=await j(`${B}&latitude=${la}&longitude=${lo}&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,wind_gusts_10m&hourly=temperature_2m,precipitation_probability,weather_code,wind_gusts_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,precipitation_probability_max,precipitation_sum,wind_gusts_10m_max,sunset`);
  let m=null,s=null;
  try{m=(await j(`${B}&latitude=35.96&longitude=14.35&daily=temperature_2m_max,precipitation_sum,wind_gusts_10m_max&models=ecmwf_ifs025,icon_seamless,gfs_seamless`)).daily}catch(e){}
  try{s=(await j('https://marine-api.open-meteo.com/v1/marine?latitude=36.01&longitude=14.31&daily=wave_height_max&timezone=Europe%2FMalta&forecast_days=8')).daily}catch(e){}
  wx={at:Date.now(),a,m,s};wxErr=false;set('wx',wx)}catch(e){wxErr=true}
 wxBusy=false;if(!open&&(tab==='wx'||tab==='plan'))render()}
const dayWx=i=>wxAt(D.DNI[i][4],D.DNI[i][0]);
function wxAt(gdz,dt){if(!wx)return null;const d=[dt,,,,gdz],q=wx.a[PN.indexOf(d[4])];if(!q)return null;const n=q.daily.time.indexOf(d[0]);if(n<0||q.daily.temperature_2m_max[n]==null)return null;const g=k=>q.daily[k][n];
 const o={c:g('weather_code'),hi:Math.round(g('temperature_2m_max')),lo:Math.round(g('temperature_2m_min')),p:g('precipitation_probability_max')??0,mm:g('precipitation_sum')??0,g:Math.round(g('wind_gusts_10m_max')??0),q,d:d[0]};
 const lead=diff(d[0],malta().d);let sp=0;if(wx.m){const x=wx.m.time.indexOf(d[0]);const v=['ecmwf_ifs025','icon_seamless','gfs_seamless'].map(k=>wx.m['temperature_2m_max_'+k]?.[x]).filter(z=>z!=null),r=['ecmwf_ifs025','icon_seamless','gfs_seamless'].map(k=>wx.m['precipitation_sum_'+k]?.[x]).filter(z=>z!=null);if(v.length>1)sp+=Math.max(...v)-Math.min(...v)>3?1:0;if(r.length>1&&Math.max(...r)>3&&Math.min(...r)<.5)sp++}
 o.conf=lead<=2&&!sp?'pewna':lead<=5&&sp<2?'dość pewna':lead<=9?'orientacyjna':'bardzo wstępna';
 if(wx.s){const x=wx.s.time.indexOf(d[0]);if(x>=0)o.w=wx.s.wave_height_max[x]}
 o.bad=o.g>=60||o.mm>=8||(d[4]==='Gozo'&&o.w>=2);return o}
/* doradca: która kolejność dni najlepiej pasuje do prognozy */
const DWOR={1:.6,2:1.2,3:.35,4:1.1,5:.8};
const MOD=['ecmwf_ifs025','icon_seamless','gfs_seamless'];
/* średnia z prognozy głównej i trzech modeli */
function sred(o,d){const x=wx.m?wx.m.time.indexOf(d):-1,f=(k,g)=>{const v=x<0?[]:MOD.map(m=>wx.m[k+'_'+m]?.[x]).filter(z=>z!=null);return{s:[g,...v].reduce((a,b)=>a+b,0)/(v.length+1),n:v.length,v}};const r=f('precipitation_sum',o.mm),w=f('wind_gusts_10m_max',o.g);return{mm:r.s,g:Math.round(w.s),n:Math.max(r.n,w.n),de:r.v.filter(z=>z>=1).length,nd:r.n}}
function zle(n,i){const d=D.DATY[i][0],o0=wxAt(D.PR[n].w,d);if(!o0)return null;const o={...o0,...sred(o0,d)};
 let z=Math.min(3,o.mm/4)+Math.min(4,Math.max(0,(o.g-38)/9))+o.p/100;z*=DWOR[n]||1;if(n===2&&o.w!=null)z+=o.w>=2?6:o.w>=1.5?2:0;
 const v=wyb0(n);return z+2.5*v.on.filter(k=>!v.z[k]&&!otw(k,d)).length}
function doradz(){const S=zam.map((n,i)=>i).filter(i=>D.PR[zam[i]].z&&D.DATY[i][0]>=malta().d),N=S.map(i=>zam[i]);if(S.length<2)return null;
 const K={};for(const n of N)for(const i of S){const z=zle(n,i);if(z===null)return null;K[n+'|'+i]=z}
 const ko=l=>l.reduce((s,n,j)=>s+K[n+'|'+S[j]]+(n===N[j]?0:.35),0);let naj=N,mn=ko(N);const teraz=mn;
 (function per(r,l){if(!r.length){const c=ko(l);if(c<mn-1e-9){mn=c;naj=l}return}r.forEach((n,j)=>per([...r.slice(0,j),...r.slice(j+1)],[...l,n]))})(N,[]);
 const lead=diff(D.DATY[S[S.length-1]][0],malta().d);return{S,N,naj,zysk:teraz-mn,lead}}
function doradca(){const r=doradz();if(!r)return `<div class="box"><h3>Doradca kolejności dni</h3><p>Gdy pojawi się prognoza na wszystkie dni, aplikacja sprawdzi tu deszcz, wiatr, fale na Gozo i godziny otwarcia, a potem podpowie, które dni zamienić. Najlepiej zajrzyjcie 3–5 dni przed wyjazdem.</p></div>`;
 const pew=r.lead>9?'Prognoza jest jeszcze bardzo wstępna, sprawdźcie ponownie 3–5 dni przed wyjazdem.':r.lead>5?'Końcówka tygodnia jest jeszcze niepewna, zajrzyjcie znowu za dzień lub dwa.':'Prognoza jest już dość pewna.';
 if(r.zysk<1.2)return `<div class="box"><h3>Doradca kolejności dni</h3><p><b>Zostawcie kolejność bez zmian.</b> Pasuje do prognozy. ${pew}</p></div>`;
 return `<div class="box"><h3>Doradca kolejności dni</h3><p><b>Lepiej zmienić kolejność.</b> ${pew}</p><table class="dor">${r.S.map((i,j)=>{const n=r.naj[j],o=wxAt(D.PR[n].w,D.DATY[i][0]),q=sred(o,D.DATY[i][0]);return `<tr><td><b>${D.DATY[i][1]} ${+D.DATY[i][0].slice(8)}: ${D.PR[n].t}</b>${n!==r.N[j]?' <span class="tag">zmiana</span>':''}<br><span class="mut">${q.nd?`deszcz przewiduje ${q.de} z ${q.nd} modeli`:`deszcz ${o.p}%`}, porywy ok. ${q.g} km/h. Prognoza ${o.conf}.</span></td></tr>`}).join('')}</table><div class="row" style="margin-top:12px"><button class="yel" data-dorad="1">Ustaw tę kolejność</button></div><p class="mut">Liczymy średnią z prognozy głównej i trzech modeli: europejskiego, niemieckiego i amerykańskiego. Potem wyślijcie plan grupie z zakładki Plan, żeby wszyscy mieli to samo.</p></div>`}
document.addEventListener('click',e=>{if(!e.target.closest('[data-dorad]'))return;const r=doradz();if(!r)return;r.S.forEach((i,j)=>zam[i]=r.naj[j]);set('zam',zam);ukladaj();keep();toast('Kolejność dni zmieniona. Teraz wyślijcie plan grupie: Plan, a tam „Wyślij plan grupie”.',6000)});
function wear(o){const t=[];t.push(o.hi>=18?'T-shirt i bluza':o.hi>=14?'bluza i wiatrówka':'ciepły sweter i kurtka');if(o.g>=45)t.push('coś na głowę, bo mocno wieje');if(o.p>=50)t.push('peleryna, parasol wiatr połamie');if(o.p<30&&o.c<3)t.push('okulary i krem z filtrem');return t.join(', ')}

/* ---------- punkty ---------- */
const pts=()=>{const g=get('game',{});return Object.values(g).reduce((s,x)=>s+(x.here?10:0)+(x.task?20:0)+Object.values(x.q||{}).filter(Boolean).length*5,0)};
const mark=(id,k,v)=>{const g=get('game',{});g[id]=g[id]||{};if(k==='q'){g[id].q=g[id].q||{};if(!(v[0] in g[id].q))g[id].q[v[0]]=v[1]}else g[id][k]=v;set('game',g)};

/* ---------- GPS ---------- */
let pos=null,watch=null,told={};
function dist(a,b){const r=Math.PI/180,x=(b[1]-a[1])*r*Math.cos((a[0]+b[0])/2*r),y=(b[0]-a[0])*r;return Math.hypot(x,y)*6371}
const km=x=>x<1?Math.round(x*100)*10+' m':x.toFixed(1).replace('.',',')+' km';
function gps(){if(!navigator.geolocation){toast('Ten telefon nie udostępnia lokalizacji.');return}if(watch!==null){navigator.geolocation.clearWatch(watch);watch=null;pos=null;render();return}
 watch=navigator.geolocation.watchPosition(p=>{const first=!pos;pos=[p.coords.latitude,p.coords.longitude];meUpd(first);
  for(const id in D.P)if(!told[id]&&dist(pos,D.P[id].ll)<.15){told[id]=1;toast(`Jesteście przy: <b>${esc(D.P[id].n)}</b>. Posłuchacie?<br><button class="yel" data-play="${id}">${ic.play} Słuchaj</button> <button data-open="${id}">Otwórz</button> ${byBtn(id)}`,20000);break}},
 ()=>{watch=null;pos=null;toast('Brak dostępu do lokalizacji. Zezwól na nią w ustawieniach przeglądarki. Lokalizacja działa tylko na stronie z własnym adresem, nie w podglądzie.');if(tab==='map')render()},{enableHighAccuracy:true,maximumAge:15000});render()}
let map=null,me=null;
function meUpd(first){if(tab==='map'&&map&&!open){if(!me)me=L.marker(pos,{icon:L.divIcon({className:'',html:'<div class="me"></div>',iconSize:[20,20]})}).addTo(map);me.setLatLng(pos);if(first)map.setView(pos,14);near()}}
function near(){const e=$('#near');if(!e)return;e.innerHTML=pos?'<h2>Najbliżej Was</h2>'+Object.keys(D.P).map(k=>[k,dist(pos,D.P[k].ll)]).sort((a,b)=>a[1]-b[1]).slice(0,4).map(([k,d])=>`<button class="near" data-open="${k}"><span>${D.P[k].n}</span><b>${km(d)}</b></button>`).join(''):''}
let pins={};
const bylo=k=>!!(get('game',{})[k]||{}).here;
const ikona=(k,nr)=>L.divIcon({className:'',html:`<div class="pin ${nr?'':'o'} ${bylo(k)?'byl':''}">${bylo(k)?'✓':nr||''}</div>`,iconSize:[34,34],iconAnchor:[17,17]});
const byBtn=k=>`<button data-bylo="${k}" class="${bylo(k)?'zal':''}">${bylo(k)?'Odwiedzone ✓':'Byliśmy tu'}</button>`;
document.addEventListener('click',e=>{const b=e.target.closest('[data-bylo]');if(!b)return;const k=b.dataset.bylo;mark(k,'here',!bylo(k));
 if(tab==='map'&&!open){if(pins[k]){pins[k].setIcon(ikona(k,pins[k].nr));pins[k].setPopupContent(pins[k].dym())}const l=$('#licz');if(l)l.textContent=licz();document.querySelectorAll('[data-pokaz="'+k+'"] .pin').forEach(q=>{q.classList.toggle('byl',bylo(k));q.textContent=bylo(k)?'✓':pins[k]?.nr||''})}else keep();
 if($('#toast').contains(b))$('#toast').style.display='none'});
const licz=()=>{const l=mapDay<0?Object.keys(D.P):PD[mapDay].L;return `Odwiedzone: ${l.filter(bylo).length} z ${l.length}`};
function drawMap(){if(!window.L)return;pins={};map=L.map('map',{zoomControl:false,attributionControl:true}).setView([35.94,14.38],10);L.control.zoom({position:'bottomright'}).addTo(map);map.attributionControl.setPrefix('');
 L.geoJSON(D.GEO,{style:{color:'#b48a45',weight:1,fillColor:'#ecd7a8',fillOpacity:1},interactive:false}).addTo(map);
 L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© autorzy OpenStreetMap'}).addTo(map);
 const dp=mapDay<0?null:PD[mapDay].L,ob=dp?D.PR[zam[mapDay]].pl.map(x=>x[0]).filter(k=>!dp.includes(k)):Object.keys(D.P),ll=[];
 const pin=(k,nr)=>{const p=D.P[k];pins[k]=L.marker(p.ll,{zIndexOffset:nr?500:0,icon:ikona(k,nr),title:p.n}).addTo(map);pins[k].nr=nr;pins[k].dym=()=>`<b>${p.n}</b><br>${p.s}<br><button class="yel" data-open="${k}">Otwórz</button>${dp?` <button data-tog="${mapDay}|${k}">${nr?'Usuń z dnia':'Dodaj do dnia'}</button>`:''} ${byBtn(k)}`;pins[k].bindPopup(pins[k].dym());if(nr||!dp)pins[k].bindTooltip((nr?nr+'. ':'')+p.n,{permanent:true,direction:'right',offset:[nr?12:8,0],className:'nazwa'})};
 ob.forEach(k=>pin(k,0));(dp||[]).forEach((k,i)=>{pin(k,i+1);ll.push(D.P[k].ll)});
 if(ll.length>1)L.polyline(ll,{color:'#d3222a',weight:4,dashArray:'2 9'}).addTo(map);
 const wid=dp?ll:Object.values(D.P).map(p=>p.ll);
 if(wid.length>1)map.fitBounds(wid,{padding:[45,45],maxZoom:16});else map.setView(wid[0]||[35.94,14.38],wid.length?15:10);
 map.on('zoomend moveend',nazwy);setTimeout(nazwy,60);
 if(pos)meUpd(false);near()}
/* chowa podpisy, które by na siebie wchodziły */
function nazwy(){if(!map)return;const z=Object.values(pins).map(q=>q.getElement()?.querySelector('.pin')?.getBoundingClientRect()).filter(Boolean);const L0=mapDay<0?Object.keys(pins):PD[mapDay].L;for(const k of L0){const e=pins[k]?.getTooltip()?.getElement();if(!e)continue;e.style.visibility='';const b=e.getBoundingClientRect(),m=$('#map').getBoundingClientRect(),zle=b.right>m.right+6||z.some(q=>b.left<q.right&&b.right>q.left&&b.top<q.bottom&&b.bottom>q.top);if(zle)e.style.visibility='hidden';else z.push(b)}}
function pokaz(k){if(!pins[k])return;$('#map').scrollIntoView({block:'start',behavior:'smooth'});map.setView(D.P[k].ll,Math.max(16,map.getZoom()));pins[k].openPopup()}

/* ---------- rozkład jazdy: oficjalne godziny zapisane w rozklad.js ---------- */
const BS=BUS.S,hotelLL=BUS.H,sklepLL=[35.95495,14.37107],busLL=k=>k==='hotel'?hotelLL:k==='sklep'?sklepLL:D.P[k].ll,busN=k=>k==='hotel'?'hotel':k==='sklep'?'sklep':D.P[k].n;
const pieszo=(a,b)=>Math.ceil(dist(a,b)*1.3/4.2*60);
const PROM=60,przyCirk=c=>dist([BS[c][1],BS[c][2]],[35.9885,14.3288])<.5,przyMg=c=>dist([BS[c][1],BS[c][2]],[36.0255,14.2955])<.5;
let bLin=null,bOb=null;const busDz={},pPam={};
function pierwszy(a,b,t,dt){const id=[a,b,t,dt].join();return pPam[id]===undefined?pPam[id]=szukaj(busLL(a),busLL(b),t,dt):pPam[id]}
function busLinie(){if(bLin)return bLin;
 bLin=BUS.L.map(l=>{const p=l[3].map(x=>{let s=0;return x.split(' ').map(y=>y==='-'?null:(s+=+y))});return{n:l[0],d:l[1],s:l[2].split(' '),k:l[4].split(' ').map(x=>{const[a,b]=x.split(':');return[+a,p[+(b||0)]]})}});
 const ids=Object.keys(BS);bOb={};for(const a of ids)bOb[a]=ids.filter(b=>b!==a&&dist([BS[a][1],BS[a][2]],[BS[b][1],BS[b][2]])<.35).map(b=>[b,pieszo([BS[a][1],BS[a][2]],[BS[b][1],BS[b][2]])+2,0]);
 const A=ids.filter(przyCirk),B=ids.filter(przyMg);for(const a of A)for(const b of B){bOb[a].push([b,PROM,1]);bOb[b].push([a,PROM,1])}
 return bLin}
/* woda w portach: nie wolno liczyć przejścia pieszo na drugi brzeg */
const brzeg=(a,o)=>a>35.86&&a<35.8925&&o>14.5125?'trzy':a>35.8925&&a<35.9025&&o>14.503&&o<14.522&&!(a<35.8935&&o>14.516)?'val':a>=35.902&&a<35.92&&o>14.5?'sli':'';
const bliPam={};
const blisko=ll=>bliPam[ll]??=blisko0(ll);
const blisko0=ll=>{const b0=brzeg(...ll),x=Object.keys(BS).filter(c=>{const b=brzeg(BS[c][1],BS[c][2]);return!b0||b===b0||!b&&b0!=='trzy'}).map(c=>[c,dist(ll,[BS[c][1],BS[c][2]])]).sort((a,b)=>a[1]-b[1]);return x.filter(z=>z[1]<Math.max(ll===hotelLL?.45:b0==='sli'?.95:.65,x[0][1]+.3)).map(z=>[z[0],pieszo(ll,[BS[z[0]][1],BS[z[0]][2]])])};
/* szuka połączenia od godziny t; dt = dzień tygodnia 1-7 */
function szukaj(A,B,t,dt){const lin=busDz[dt]??=busLinie().filter(l=>l.d.includes(dt)),cel=Object.fromEntries(blisko(B)),best={},R=[{}];
 for(const[c,w]of blisko(A)){best[c]=t+w;R[0][c]={t:t+w,w}}
 for(let r=1;r<=4;r++){const pr=R[r-1],no={};
  for(const l of lin){let tr=null,od=-1;
   for(let i=0;i<l.s.length;i++){const c=l.s[i];
    if(tr&&tr[1][i]!==null){const a=tr[0]+tr[1][i];if(a<(best[c]??1e9)){best[c]=a;no[c]={t:a,l:l.n,od:l.s[od],dep:tr[0]+tr[1][od],r:r-1}}}
    const q=pr[c];if(q){const min=q.t+(r>1&&q.l?2:0);if(!tr||tr[1][i]===null||min<tr[0]+tr[1][i])for(const x of l.k)if(x[1][i]!==null&&x[0]+x[1][i]>=min){if(!tr||tr[1][i]===null||x[0]+x[1][i]<tr[0]+tr[1][i]){tr=x;od=i}break}}
   }}
  for(const c of Object.keys(no)){const z=no[c];if(!z.l)continue;for(const[b,w,f]of bOb[c]){const a=z.t+w;if(a<(best[b]??1e9)){best[b]=a;no[b]={t:a,z:c,f,w,r}}}}
  R.push(no)}
 let w=null;for(let r=1;r<=4;r++)for(const c in R[r])if(c in cel&&R[r][c].l){const a=R[r][c].t+cel[c];if(!w||a+10*(r-1)<w.o)w={o:a+10*(r-1),a,c,r}}
 if(!w)return null;
 const E=[];let c=w.c,r=w.r,z=R[r][c],dojscie=0;
 for(let g=0;g<12;g++){if(z.l){E.unshift({l:z.l,od:z.od,dep:z.dep,do:c,arr:z.t});c=z.od;r=z.r;z=R[r][c];if(!r&&!z.l&&!z.z){dojscie=z.w;break}}else if(z.z){E.unshift({pie:z.w,prom:z.f,od:z.z,do:c});c=z.z;z=R[r][c]}else break}
 return{E,arr:w.a,wyj:E[0].dep-dojscie,doj:dojscie,kon:cel[w.c]}}
const bPam={};
function polaczenia(a,b,t,dt){const id=[a,b,t,dt].join();if(bPam[id])return bPam[id];const o=[];let s=t;
 for(let i=0;i<7&&o.length<3;i++){const x=szukaj(busLL(a),busLL(b),s,dt);if(!x)break;const p=o[o.length-1];if(p&&x.arr<=p.arr+1)o[o.length-1]=x;else o.push(x);s=x.wyj+1}
 return bPam[id]=o.slice(0,3)}
/* ostatni wyjazd, po którym da się jeszcze wrócić przed 23:30 */
function ostatni(a,b,dt){let lo=null;for(let t=1380;t>=960;t-=30){const x=polaczenia(a,b,t,dt).filter(y=>y.arr<=1410);if(x.length){lo=x[x.length-1];break}}return lo}
const hm=m=>{m=((Math.round(m)%1440)+1440)%1440;return Math.floor(m/60)+':'+String(m%60).padStart(2,'0')};
const przyst=c=>BS[c][0].replace(/ \d$/,'');
const nazwaL=l=>l==='X300'?'X300':l;
const zywo=c=>'https://service-information.publictransport.com.mt/timetable?bus_stop='+c;
const busOK=(a,b)=>a&&b&&a!==b&&![a,b].some(k=>k!=='hotel'&&['comino','armier'].includes(D.ZON[k]));
let bOtw={},widCur=-1;
function busBox(i,z,k,t,cur,pl){if(!busOK(z,k))return'';const d=D.DATY[i][0],dt=wdn(d),n=malta(),dzis=n.d===d,ter=mi(n.t),zyw=dzis&&cur;const t0=t;if(zyw)t=Math.max(ter,t-60);
 const P=polaczenia(z,k,t,dt),id=i+'|'+z+'|'+k;if(!P.length)return`<div class="bus"><p>Po tej godzinie nie ma już autobusu. Zostaje taksówka.</p></div>`;
 const x=P[0],b=x.E.filter(e=>e.l),f=b[0],n2=P.slice(1).map(y=>`${y.E.find(e=>e.l).l} o ${hm(y.E.find(e=>e.l).dep)}`),os=k==='hotel'?ostatni(z,k,dt):null,za=zyw?f.dep-ter:null,op=get('spoz',{})[id+'|'+f.dep];
 const sp=op!==undefined?` <em class="${op>0?'nie':'tak'}">${op>0?'+'+op+' min':op<0?op+' min':'punktualnie'}</em>`:'';
 return `<details class="bus" data-bus="${id}" data-bp="${[i,z,k,t0,cur?1:0,pl||0].join('|')}" ${bOtw[id]?'open':''}><summary><b class="nr">${f.l}</b> <b>o ${hm(f.dep)}</b>${sp}${za!==null?`, za ${cz(Math.max(0,za))}`:`, na miejscu ${hm(x.arr)}`}</summary>
 ${!zyw&&pl&&x.arr-pl>=10?`<p class="nie2">To ok. ${do5(x.arr-pl)} min później niż w planie.</p>`:''}<ol>${x.doj>1?`<li>Pieszo ok. ${x.doj} min do przystanku ${przyst(f.od)}, wyjdźcie o ${hm(x.wyj)}</li>`:''}${x.E.map(e=>e.l?`<li><b class="nr">${e.l}</b> ${hm(e.dep)} ${przyst(e.od)}, wysiadacie ${hm(e.arr)} ${przyst(e.do)}</li>`:e.prom?`<li>Prom, razem z czekaniem ok. godziny</li>`:e.pie>3?`<li>Przejście na przystanek ${przyst(e.do)}, ok. ${e.pie} min</li>`:'').join('')}${x.kon>1?`<li>Pieszo ok. ${x.kon} min do celu, na miejscu ok. ${hm(x.arr)}</li>`:''}</ol>
 ${n2.length?`<p><b>Następne:</b> ${n2.join(', ')}</p>`:''}${os?`<p><b>Ostatni sensowny powrót:</b> ${os.E.find(e=>e.l).l} o ${hm(os.E.find(e=>e.l).dep)}, w hotelu ok. ${hm(os.arr)}</p>`:''}
 <div class="inne" data-inne="${id}">${bOtw[id]?inneBusy(i,z,k):''}</div><div class="row">${ext(zywo(f.od),'Na żywo')}</div>
 <label class="spoz">Przyjedzie o <input type="time" data-spoz="${id}|${f.dep}" value="${op!==undefined?go(f.dep+op):''}"></label><p class="mut"><b>Uwaga:</b> od 4 stycznia do 12 lutego przewoźnik zapowiada objazdy linii 41, 42, 49, 221, 222 i 250. Autobus może jechać inną trasą i dłużej. Przystanek ma numer ${f.od}. Wpiszcie godzinę z „Na żywo”, a policzymy opóźnienie. Nie wysyłajcie SMS-ów na numer z tabliczki (5061 1010), to numer o podwyższonej opłacie. Rozkład pobrany ${+BUS.od.slice(8)}.${BUS.od.slice(5,7)}.${BUS.od.slice(0,4)}.</p></details>`}
/* minuty odliczają się same */
let bNow='';
setInterval(()=>{if(document.hidden||tab!=='plan'||open)return;const n=malta(),d=D.DNI[day];if(n.d!==d[0]||n.t===bNow)return;bNow=n.t;let c=-1;d[5].forEach((r,i)=>{if(r[0]<=n.t)c=i});
 const pisze=document.activeElement?.matches?.('input,select');if(pisze||edyt)return;if(c!==widCur){keep();return}
 document.querySelectorAll('[data-bp]').forEach(e=>{const[i,z,k,t,cu,pl]=e.dataset.bp.split('|');if(+cu)e.outerHTML=busBox(+i,z,k,+t,true,+pl)})},5000);
/* ręczny czas miejsca: wybór minut i dopasowanie do innego autobusu */
const domyslny=(n,k)=>k.startsWith('f:')?D.PR[n].fix.find(f=>f[0]===k.slice(2))[2]:k.startsWith('z:')?ZEW[k.slice(2)]:D.PR[n].pl.find(x=>x[0]===k)[1];
const klucz=(v,k)=>k.startsWith('f:')?k:v.z[k]?'z:'+k:k;
const nazwaK=(n,k)=>k.startsWith('f:')?D.PR[n].fix.find(f=>f[0]===k.slice(2))[3]:D.P[k.replace(/^z:/,'')].n;
function czasSel(i,k){const q=PD[i],m=klucz(q.v,k),du=q.v.m[m]||domyslny(q.n,m),l=[...new Set([...Array.from({length:12},(_,j)=>j*5+5),75,90,105,120,135,150,180,210,240,du])].sort((a,b)=>a-b);
 return `<label class="czas"><span>Czas</span> <select data-czas="${i}|${m}" aria-label="Ile czasu: ${nazwaK(q.n,m)}">${l.map(x=>`<option value="${x}" ${x===du?'selected':''}>${x>=120&&x%30===0?String(x/60).replace('.',',')+' godz.':x+' min'}</option>`).join('')}</select></label>`}
function ustawCzas(i,m,x){const n=zam[i],v=wyb0(n);if(m==='s')v.s=x;else if(x===domyslny(n,m))delete v.m[m];else v.m[m]=x;zapisz(n,v)}
document.addEventListener('change',e=>{const s=e.target.dataset?.czas;if(!s)return;const[i,m]=s.split('|');ustawCzas(+i,m,+e.target.value);keep();if(PD[i].poz)toast(`Teraz wrócicie dopiero o ${go(PD[i].kon)}. Skróćcie coś jeszcze.`,5000)});
function znajdzBus(R,z,k){return R.findIndex(r=>{const x=r[4]||{};return x.z===z&&(x.do||r[3])===k})}
function odjazd(R,j,dt){const x=R[j][4],c=pierwszy(x.z,x.do||R[j][3],do5(x.od),dt);return c&&{dep:c.E.find(e=>e.l).dep,l:c.E.find(e=>e.l).l,arr:c.arr}}
function inneBusy(i,z,k){const q=PD[i],n=q.n,d=D.DATY[i][0],dt=wdn(d),j=znajdzBus(q.R,z,k);if(j<0)return'';const teraz=odjazd(q.R,j,dt);if(!teraz||z==='sklep'||k==='sklep')return'';
 let m,du;if(z==='hotel'){m='s';du=mi(q.v.s||D.PR[n].s)}else{const p=q.R[j-1];if(!p)return'';m=p[3]?klucz(q.v,p[3]):p[4]?.f?'f:'+p[4].f:null;if(!m)return'';du=q.v.m[m]||domyslny(n,m)}
 const o=new Map();for(const s of[-1,1])for(let x=5;x<=70;x+=5){const y=du+s*x;if(m==='s'?y<420||y>780:y<10||y>240)break;const v={...q.v,m:{...q.v.m}};if(m==='s')v.s=go(y);else v.m[m]=y;const w=plan(n,d,v),a=znajdzBus(w.R,z,k);if(a<0)continue;const b=odjazd(w.R,a,dt);if(!b||[teraz,...o.values()].some(c=>Math.abs(c.dep-b.dep)<4&&c.l===b.l||c.arr===b.arr)||Math.sign(b.dep-teraz.dep)!==s)continue;o.set(b.dep,{...b,x:s*x,y:m==='s'?go(y):y,kon:w.kon,poz:w.poz})}
 const l=[...o.values()].sort((a,b)=>a.dep-b.dep),w=l.filter(b=>b.dep<teraz.dep).slice(-2),p=l.filter(b=>b.dep>teraz.dep).slice(0,2);if(!w.length&&!p.length)return'';
 return `<p><b>Wolicie inny autobus?</b></p>${[...w,...p].map(b=>`<button data-inny="${i}|${m}|${b.y}"><b class="nr">${b.l}</b><span><b>${hm(b.dep)}</b>, ${m==='s'?`wyjście z hotelu ok. ${b.y.replace(/^0/,'')}`:`${nazwaK(n,m)} ${b.x<0?'krócej':'dłużej'} o ${cz(Math.abs(b.x))}`}<small>${b.poz?'<em class="nie">dzień skończy się o '+go(b.kon)+'</em>':'koniec dnia '+go(b.kon)}</small></span></button>`).join('')}`}
document.addEventListener('click',e=>{const b=e.target.closest('[data-inny]');if(!b)return;const[i,m,x]=b.dataset.inny.split('|');zCofaniem(+i,()=>ustawCzas(+i,m,m==='s'?x:+x),'Godziny przeliczone.');});
/* zmiana z możliwością cofnięcia */
let cofka=null;
function zCofaniem(i,f,txt){cofka=JSON.stringify(get('wyb',{}));f();keep();toast(`${typeof txt==='function'?txt():txt} Koniec dnia o ${go(PD[i].kon)}.<br><button class="yel" data-cofka="1">Cofnij</button>`,9000)}
document.addEventListener('click',e=>{if(!e.target.closest('[data-cofka]')||!cofka)return;set('wyb',JSON.parse(cofka));cofka=null;ukladaj();keep();toast('Cofnięte.',2500)});
/* wciska miejsce: skraca po 5 minut to, co najmniej na tym traci, najwyżej do 60% czasu */
function wcisnij(i,k){const q=PD[i],n=q.n,d=D.DATY[i][0],v={...q.v,on:[...q.v.on,k],m:{...q.v.m}},cz0={};
 for(let r=0;r<80;r++){const w=plan(n,d,v);if(!w.poz&&w.W.length<=q.W.length&&w.L.includes(k)){/* oddaje minuty, które okazały się niepotrzebne */for(const m of Object.keys(cz0).sort((a,b)=>(cz0[b]-v.m[b])-(cz0[a]-v.m[a])))while(v.m[m]<cz0[m]){v.m[m]+=5;const y=plan(n,d,v);if(y.poz||y.W.length>q.W.length){v.m[m]-=5;break}}for(const m in cz0)if(v.m[m]===cz0[m]&&q.v.m[m]===undefined)delete v.m[m];return{v,skr:Object.keys(cz0).map(m=>[m,cz0[m]-(v.m[m]||cz0[m])]).filter(x=>x[1]>0)}}
  let naj=null;for(const m of[...w.L.map(x=>klucz(v,x)),...D.PR[n].fix.filter(f=>f[0]==='ob'&&!v.x.includes('ob')).map(()=>'f:ob')]){if(m==='karnawal'||m==='golden')continue;const p=domyslny(n,m),t=v.m[m]||p,min=m==='f:ob'?45:Math.max(15,p*.6);if(t-5<min)continue;const o=t/p;if(!naj||o>naj.o)naj={m,t,o}}
  if(!naj)return null;cz0[naj.m]??=naj.t;v.m[naj.m]=naj.t-5}
 return null}
document.addEventListener('click',e=>{const b=e.target.closest('[data-wcisnij]');if(!b)return;const[i,k]=b.dataset.wcisnij.split('|'),r=wcisnij(+i,k);
 if(!r){toast(`${D.P[k].n}: nie zmieści się nawet po skróceniu innych miejsc. Odznaczcie coś najpierw.`,6000);return}
 zCofaniem(+i,()=>zapisz(zam[+i],r.v),`<b>${D.P[k].n}</b> jest w planie.${r.skr.length?'<br>Krócej: '+r.skr.map(([m,x])=>nazwaK(zam[+i],m)+' o '+x+' min').join(', ')+'.':''}`)});
document.addEventListener('toggle',e=>{const k=e.target.dataset?.bus;if(k){bOtw[k]=e.target.open;const w=e.target.querySelector('[data-inne]');if(w&&e.target.open&&!w.innerHTML)w.innerHTML=inneBusy(...k.split('|').map((x,i)=>i?x:+x))}},true);
document.addEventListener('change',e=>{const s=e.target.dataset?.spoz;if(!s)return;const o=get('spoz',{}),dep=+s.split('|').pop();if(e.target.value){let r=mi(e.target.value)-dep%1440;if(r<-720)r+=1440;o[s]=r}else delete o[s];set('spoz',o);keep()});
ukladaj();
/* ---------- widoki ---------- */
const m0=malta(),t0=D.DNI.findIndex(x=>x[0]===m0.d);
let tab='plan',day=Math.max(0,t0),open=null,mapDay=t0,back=0,wday=Math.max(0,t0);
const daybar=(a,cur,all)=>`<div class="days">${all?`<button data-${a}="-1" class="${cur<0?'on':''}"><b>∗</b>całość</button>`:''}${D.DNI.map((x,i)=>`<button data-${a}="${i}" class="${i===cur?'on':''}">${x[1]}<b>${+x[0].slice(8)}</b></button>`).join('')}</div>`;
let edyt=false,fil='';
const FIL=[['','Wszystkie'],['z','Zmieszczą się'],['w','Warto'],['p','Perełki'],['d','Pod dachem'],['g','Gratis']];
function pasuje(i,k){if(!fil)return true;if(fil==='z'){if(!otw(k,D.DATY[i][0]))return false;const r=proba(i,k);return !r.poz&&r.W.length<=PD[i].W.length}if(fil==='d')return D.DACH.includes(k);if(fil==='g')return !D.CEN[k];return D.PR[zam[i]].pl.find(x=>x[0]===k)[3]===fil}
const trasa=l=>'https://www.google.com/maps/dir/?api=1&travelmode='+(new Set(l.map(k=>D.ZON[k])).size===1?'walking':'transit')+'&origin='+encodeURIComponent(D.P[l[0]].c)+'&destination='+encodeURIComponent(D.P[l[l.length-1]].c)+(l.length>2?'&waypoints='+encodeURIComponent(l.slice(1,-1).slice(0,8).map(k=>D.P[k].c).join('|')):'');
/* jeden wiersz z polem wyboru */
function wiersz(i,k){const q=PD[i],p=D.P[k],d=D.DATY[i][0],on=q.v.on.includes(k),op=!!q.v.z[k]||otw(k,d),et=D.PR[q.n].pl.find(x=>x[0]===k)[3],c=D.CEN[k],min=ile(q.n,k,q.v),j=q.L.indexOf(k);let st='';
 const in2=gdzie(k).filter(x=>x!==i);
 if(!op)st=`<em class="nie">Zamknięte w ${DN[wdn(d)]}</em>`;else if(!on){const r=proba(i,k);st=r.poz?`<em class="nie">Za ciasno, koniec o ${go(r.kon)}</em>`:r.W.length>q.W.length?'<em class="nie">Godziny otwarcia się nie zgrają</em>':`<em class="tak">Zmieści się, koniec o ${go(r.kon)}</em>`}
 return `<div class="wr ${on&&op?'on':''}"><label><input type="checkbox" data-wyb="${i}|${k}" ${on&&op?'checked':''} ${op?'':'disabled'}><span class="pic mini">${pic(k,320)}</span><span><b>${p.n}</b><small>${cz(min)}, ${q.v.z[k]?'z zewnątrz, gratis':c?(c[4]?'ok. ':'')+eur(suma(c))+(sklad()?' za wszystkich':''):'gratis'}${et==='w'?', warto':et==='p'?', <mark>perełka</mark>':''}${D.DACH.includes(k)?', pod dachem':''}${in2.length?`, macie to w planie: ${in2.map(x=>D.DATY[x][1]).join(', ')}`:''}</small>${st}</span></label>${on&&op&&edyt?`<div class="ster"><button data-rusz="${i}|${k}|-1" ${j===0?'disabled':''}>Wcześniej</button><button data-rusz="${i}|${k}|1" ${j===q.L.length-1?'disabled':''}>Później</button><button data-min="${i}|${k}|-15" ${min<=20?'disabled':''} aria-label="Skróć o 15 minut">−15 min</button><button data-min="${i}|${k}|15" ${min>=240?'disabled':''} aria-label="Wydłuż o 15 minut">+15 min</button></div>`:`<button class="inf" data-open="${k}">Opis</button>`}${!on&&op&&/Za ciasno|nie zgrają/.test(st)?`<button class="wcis" data-wcisnij="${i}|${k}">Wciśnij, skracając inne miejsca</button>`:''}</div>`}
function wybor(i){const q=PD[i],on=q.L,off=q.v.o.filter(k=>!on.includes(k)),F=D.PR[q.n].fix;return `<div class="wybor"><h3>W planie</h3>${on.map(k=>wiersz(i,k)).join('')||'<p class="mut">Nic nie zaznaczone. Dzień wolny też jest dobry.</p>'}${F.map(f=>`<div class="wr ${q.v.x.includes(f[0])?'':'on'}"><label><input type="checkbox" data-stale="${i}|${f[0]}" ${q.v.x.includes(f[0])?'':'checked'}><span><b>${f[3]}</b><small>${cz(f[2])}, ok. ${f[1]}</small></span></label></div>`).join('')}${off.length?`<h3>Do wyboru</h3><div class="filtr">${FIL.map(([k,n])=>`<button data-fil="${k}" class="${fil===k?'on':''}">${n}</button>`).join('')}</div>${off.filter(k=>pasuje(i,k)).map(k=>wiersz(i,k)).join('')||'<p class="mut">Tu nic nie pasuje. Wybierzcie inny filtr.</p>'}`:''}<button class="yel szer" data-edyt="1">Gotowe, pokaż plan</button></div>`}
const sklepik=([n,a,o,q])=>`<div class="box"><h3>${n}</h3><p><b>${a}</b><br>${o}</p><div class="row">${ext('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q+', Malta'),'Mapa i godziny')}</div></div>`;
const V={
plan(){const n=malta(),d=D.DNI[day],w=dayWx(day),left=diff(D.DNI[0][0],n.d),q=PD[day];let cur=-1;if(n.d===d[0])d[5].forEach((r,i)=>{if(r[0]<=n.t)cur=i});widCur=cur;
 const hk=q.L[1]||q.L[0]||'mdina2',P=D.PR[q.n],c=ceny(q.T),dz=rach(q.T,q.L).reduce((s,r)=>s+r[1],0),no=q.v.o.filter(k=>!q.L.includes(k)),ran=k=>otw(k,d[0])?({p:0,w:1})[P.pl.find(x=>x[0]===k)[3]]??2:9;
 return `<div class="pic hero">${pic(day===7?'valletta2':hk,1280)}${eye}<div class="over"><p>${left>0?`Malta 2027, do wylotu ${left} ${left===1?'dzień':'dni'}`:'Malta 2027'}</p><h1>${d[2]}</h1><p>${d[3]}</p></div></div><div class="hull"></div>${daybar('day',day)}
 <div class="pad">${w?`<button class="box" style="width:100%;margin:0 0 14px;justify-content:flex-start;text-align:left" data-tab="wx">${W[wk(w.c)]}<span>${w.hi}°, ${wn(w.c)}, porywy ${w.g} km/h. ${w.bad?'Zajrzyjcie do planu B.':'Ubiór: '+wear(w)+'.'}</span></button>`:''}
 <div class="sum ${q.poz?'zle':''}"><div><b>${q.L.length}</b>${q.L.length===1?'miejsce':q.L.length>1&&q.L.length<5?'miejsca':'miejsc'}</div><div><b>${go(q.kon)}</b>${P.hot?'z powrotem':'koniec'}</div><button data-sk="otw" aria-expanded="${skOpen}"><b>${c[4]?'ok. ':''}${eur(dz)}</b>${kogo()}<u>${skOpen?'zwiń':sklad()?'zmień':'ustaw rodzinę'}</u></button></div>${skOpen?skPanel(q.T,q.L):''}
 ${q.poz?`<p class="alarm">Dzień jest za długi, ${P.kon?'spóźnicie się na transfer':'wrócicie dobrze po 18:00'}. Odznaczcie coś albo skróćcie.</p>`:''}${q.W.length?`<p class="alarm">Za późno na: ${q.W.join(', ')}. Przesuńcie to wyżej na liście.</p>`:''}
 <button class="yel szer" data-edyt="1" aria-expanded="${edyt}">${edyt?'Gotowe, pokaż plan':'Wybierz miejsca na ten dzień'}</button>
 ${edyt?wybor(day):''}</div>
 <ol class="tl">${d[5].map((r,i)=>{const p=r[3]&&D.P[r[3]],x=r[4]||{};return `${x.tr?`<li class="dr"><span></span><div class="x">${(/^autobus/.test(x.tr[1])&&busBox(day,x.z,r[3],x.od,n.d===d[0]&&i===cur+1,mi(r[0])))||`${x.tr[1]} ok. ${x.tr[0]} min`}</div></li>`:''}<li class="${i===cur?'now':''}"><time>${r[0]}</time><div class="x">${i===cur?'<span class="tag">Teraz</span> ':i===cur+1&&cur>=0?'<span class="tag" style="background:var(--blue)">Następne</span> ':''}${p?`<div class="stop"><button class="pic" data-open="${r[3]}" aria-label="Otwórz: ${p.n}">${pic(r[3])}<span class="over"><h3>${p.n}</h3>${p.s}<br>${q.v.z[r[3]]?'z zewnątrz':'zwiedzanie'} do ${x.k}</span></button><div class="row male"><button class="yel" data-play="${r[3]}">${ic.play}Słuchaj</button><button data-open="${r[3]}">${ic.ksi}Opis</button>${ext(route(p.c),ic.go+'Prowadź')}<button data-bylo="${r[3]}" class="${bylo(r[3])?'zal':''}" aria-pressed="${bylo(r[3])}">${ic.ok}Byliśmy</button>${czasSel(day,r[3])}${zewBtn(day,r[3])}</div></div><p class="zob"><b>Zobaczcie:</b> ${p.m.join(', ')}.</p><p class="zob"><b>Zadanie:</b> ${p.w}</p>${r[2]?`<p class="mut">${r[2]}</p>`:''}${x.w?`<p class="alarm">${x.w}</p>`:''}`:`<b>${r[1]}</b>${r[2]?`<div class="mut">${r[2]}</div>`:''}${x.f?czasSel(day,'f:'+x.f):''}${x.do&&/utobus|Powrót|Zakupy/.test(r[1])?busBox(day,x.z,x.do,x.od,n.d===d[0]&&(i===cur||i===cur+1),x.do==='hotel'?0:mi(d[5][i+1][0])):''}`}</div></li>`}).join('')}</ol>
 <div class="pad">${no.length&&!edyt?`<h2>Co jeszcze w okolicy</h2><p class="mut">Dodajcie jednym dotknięciem, godziny ułożą się same.</p>${[...no].sort((p,q)=>ran(p)-ran(q)).slice(0,6).map(k=>wiersz(day,k)).join('')}${no.length>6?`<button class="szer" data-edyt="1">Pokaż wszystkie, jeszcze ${no.length-6}</button>`:''}`:''}
 <div class="box"><h3>Plan B</h3><p>${d[6]}</p><div class="row"><button data-deszcz="${day}">Ułóż dzień na deszcz</button>${get('wyb',{})[q.n]?`<button data-przywroc="${q.n}">Przywróć plan przewodnika</button>`:''}</div>
 ${P.z?`<label class="zam">Zamień ten dzień z innym<select data-zamien="${day}"><option value="">wybierz dzień</option>${D.DATY.map((x,i)=>i!==day&&D.PR[zam[i]].z?`<option value="${i}">${x[1]} ${+x[0].slice(8)}: ${D.PR[zam[i]].t}</option>`:'').join('')}</select></label>`:''}</div>
 <div class="box"><h3>Ten sam plan dla całej grupy</h3><p>Zmiany widać tylko w tym telefonie. Wyślijcie link, a reszta wczyta dokładnie ten plan.</p><button data-wyslij="1">Wyślij plan grupie</button></div>
 <div class="box"><h3>Zachód słońca: ${D.SUN[day]}</h3>Najładniejsze światło jest pół godziny wcześniej.</div>
 <h2>Dziennik dnia</h2><textarea id="note" data-note="${day}" placeholder="Co dziś było najlepsze? Kto się zgubił?">${esc(get('note'+day,''))}</textarea><div class="row" style="margin-top:8px"><button data-copy="1">Kopiuj dziennik całego wyjazdu</button></div><p class="mut">Notatki zapisują się tylko w tym telefonie.</p></div>`},
map(){const q=mapDay<0?null:PD[mapDay];return `${daybar('mday',mapDay,1)}<div id="map" class="${q?'niska':''}"></div><div class="pad"><p class="leg"><b id="licz">${licz()}</b><span><i class="pin byl">✓</i> byliśmy</span><span><i class="pin">1</i> w planie</span><span><i class="pin o"></i> do wyboru</span></p>${q?`<h2>${D.PR[q.n].t}</h2><ol class="lista">${q.R.map(r=>{const k=r[3],x=r[4]||{},nr=k?q.L.indexOf(k)+1:0;return k?`<li class="m"><time>${r[0]}</time><button data-pokaz="${k}"><span class="pin ${bylo(k)?'byl':''}">${bylo(k)?'✓':nr}</span><span><b>${D.P[k].n}</b><small>do ${x.k}${x.tr?`, dojście ${x.tr[1]} ${x.tr[0]} min`:''}</small></span></button><button data-play="${k}" aria-label="Słuchaj: ${D.P[k].n}" class="ik">${ic.play}</button></li>`:`<li><time>${r[0]}</time><span class="mut">${r[1]}</span></li>`}).join('')}</ol>
 <div class="row">${q.L.length>1?ext(trasa(q.L),ic.go+' Cała trasa w Mapach Google'):''}<button data-doplanu="${mapDay}">Zmień miejsca</button></div><p class="mut">Szare kropki to miejsca, które możecie jeszcze dodać. Przerywana linia pokazuje kolejność, a nie drogę.</p>`:''}
 <div class="row" style="margin-top:12px"><button class="${watch!==null?'':'yel'}" data-gps="1">${ic.map} ${watch!==null?'Wyłącz lokalizację':'Pokaż, gdzie jesteśmy'}</button></div><p class="mut">Po włączeniu przewodnik sam się odezwie, gdy podejdziecie do atrakcji.</p><div id="near"></div></div>`},
wx(){const o=dayWx(wday),q=wx&&wx.a[0].current,first=new Date(Date.parse(D.DNI[0][0])-15*864e5);
 let h=q?`<div class="now-w"><p>Teraz w Mellieħie</p><div class="lt"><span class="t">${Math.round(q.temperature_2m)}°</span>${W[wk(q.weather_code)]}</div><p>${wn(q.weather_code)}, odczuwalna ${Math.round(q.apparent_temperature)}°</p><p>Wiatr ${Math.round(q.wind_speed_10m)} km/h, porywy ${Math.round(q.wind_gusts_10m)} km/h</p><p>Pobrano ${new Date(wx.at).toLocaleString('pl-PL',{day:'numeric',month:'numeric',hour:'2-digit',minute:'2-digit'})}</p></div><div class="hull"></div>`:`<div class="now-w"><h1>Pogoda</h1><p>${wxErr?'Nie udało się pobrać prognozy. Sprawdź internet i odśwież.':'Pobieram prognozę…'}</p></div><div class="hull"></div>`;
 h+=`<div class="pad"><h2>Dni wyjazdu</h2>`;
 h+=D.DNI.map((d,i)=>{const w=dayWx(i);return `<div class="wd" data-wday="${i}"><span><b>${+d[0].slice(8)}</b> ${d[1]}</span>${w?W[wk(w.c)]:'<span></span>'}<span>${d[2]}<small>${w?`deszcz ${w.p}%, porywy ${w.g} km/h${w.w!=null&&d[4]==='Gozo'?`, fala ${w.w.toFixed(1).replace('.',',')} m`:''}. Prognoza ${w.conf}.`:'zwykle ok. 15° w dzień, 9° w nocy'}</small>${w&&w.bad?'<span class="tag">Rozważcie plan B</span>':''}</span><b>${w?`${w.hi}°`:''}</b></div>`}).join('');
 if(o){const s=o.q.hourly,a=s.time.findIndex(t=>t===o.d+'T08:00');h+=`<h2>Godzina po godzinie: ${D.DNI[wday][2]}</h2><div class="hrs">${s.time.slice(a,a+13).map((t,i)=>`<div>${t.slice(11,16)}${W[wk(s.weather_code[a+i])]}<b>${Math.round(s.temperature_2m[a+i])}°</b>${s.precipitation_probability[a+i]??0}%</div>`).join('')}</div><div class="box"><h3>Jak się ubrać</h3>${wear(o)}.</div>`}
 else h+=`<div class="box"><h3>Prognoza na wyjazd</h3>Pierwszy dzień pojawi się tu około ${first.getUTCDate()}.${String(first.getUTCMonth()+1).padStart(2,'0')}, bo wcześniej prognozy są wróżeniem z fusów. Najpewniejsza jest na 2–3 dni przed.</div>`;
 h+=doradca()+`<p>Porównujemy trzy modele: europejski, niemiecki i amerykański. Gdy się różnią, prognoza dostaje niższą ocenę.</p><div class="row"><button data-wxr="1">Odśwież</button>${ext('https://www.maltairport.com/weather/','Maltańska służba pogodowa')}</div><h2>Rady na lutową Maltę</h2>${D.RADY.map(([a,b])=>`<p><b>${a}.</b> ${b}</p>`).join('')}</div>`;return h},
game(){const g=get('game',{}),p=pts(),rk=p>=400?'Wielki Mistrz':p>=250?'Komandor':p>=120?'Rycerz':p>=40?'Giermek':'Nowicjusz';
 return `<div class="now-w"><p>Gra terenowa</p><div class="lt"><span class="t">${p}</span><h2 style="margin:0">${rk}</h2></div><p>Dotarcie na miejsce 10, zadanie 20, dobra odpowiedź 5 punktów.</p></div><div class="hull"></div><div class="pad">${[...new Set([...PD.flatMap(x=>x.L),...Object.keys(g)])].filter(k=>D.P[k]).map(k=>{const x=g[k]||{},s=(x.here?10:0)+(x.task?20:0)+Object.values(x.q||{}).filter(Boolean).length*5;return `<button class="near" data-open="${k}" data-to="gra"><span style="text-align:left"><b>${D.P[k].n}</b><br><span class="mut">${D.P[k].w}</span></span><b>${s}/40</b></button>`}).join('')}<p class="mut">Lista pokazuje miejsca z Waszego planu. Dodacie nowe miejsce, pojawi się nowe zadanie.</p><p class="mut">Każdy zbiera punkty na swoim telefonie. Wieczorem przy kolacji porównujecie wyniki.</p><button data-reset="1">Wyzeruj punkty</button></div>`},
more(){const wsz=[...new Set(PD.flatMap(x=>x.L))],tn=x=>{const y=D.CEN[x];return[D.P[x].n+(y[4]?' *':''),...y.slice(0,4)]},c0=[...D.KOSZT.filter(r=>r[0]!=='Prom na Gozo'||wsz.some(k=>/^g(ozo|z|w)/.test(D.ZON[k]))),...[...new Set(PD.flatMap(x=>x.T))].filter(k=>D.CEN[k]&&k!=='wiezienie').map(tn)],c=[...c0,['Razem',...[1,2,3,4].map(i=>c0.reduce((s,r)=>s+r[i],0))]],wol=Object.keys(D.P).filter(k=>!wsz.includes(k)&&!D.PER.includes(k));return `<div class="pad"><h2>Perełki poza szlakiem</h2><div class="siatka">${D.PER.map(k=>`<button data-open="${k}"><span class="pic">${pic(k,480)}</span><b>${D.P[k].n}</b></button>`).join('')}</div><h2>Poza planem</h2><p class="mut">Tych miejsc nie macie jeszcze w żadnym dniu. Otwórzcie i dodajcie.</p><div class="siatka">${wol.map(k=>`<button data-open="${k}"><span class="pic">${pic(k,480)}</span><b>${D.P[k].n}</b></button>`).join('')}</div>
 <h2>Lotnisko i autobusy</h2>${D.LOT.map(([a,b])=>`<p><b>${a}:</b> ${b}</p>`).join('')}
 <h2>Co zjeść</h2><ul class="list">${D.DAN.map(([a,b])=>`<li><b>${a}</b>: ${b}</li>`).join('')}</ul>
 <h2>Kanapki z tuńczykiem</h2>${KAN.map(sklepik).join('')}
 <h2>Zakupy i coś na wieczór</h2>${SKL.map(sklepik).join('')}${CNK.map(([n,o,l])=>`<div class="box"><h3>${n}</h3><p class="mut">${o}</p><table class="cnk">${l.map(([p,c])=>`<tr><td>${p}</td><td>${c}</td></tr>`).join('')}</table></div>`).join('')}<p><b>Co wybrać:</b></p><ul class="list">${PIC.map(([a,b])=>`<li><b>${a}</b>: ${b}</li>`).join('')}</ul><p class="mut">Alkohol kupią tylko osoby od 17 lat, weźcie dokument. Do puszek i butelek doliczana jest mała kaucja. Butelki do domu tylko w walizce nadawanej, 20 kg na rodzinę. Godziny otwarcia sprawdźcie na mapie.</p>
 <h2>Bilety na cały tydzień</h2><button class="szer" data-rodz="1">Policz dla swojej rodziny</button><table><tr><th>Euro</th><th>Dorosły</th><th>14–17</th><th>12</th><th>10</th></tr>${c.map(r=>`<tr>${r.map(x=>`<td>${typeof x==='number'?String(x.toFixed(2)).replace('.00','').replace('.',','):x}</td>`).join('')}</tr>`).join('')}</table><p class="mut">Tabela liczy tylko miejsca z Waszego planu. Gwiazdka oznacza cenę orientacyjną. Prom na Gozo kosztuje 11 €, a dzieci od 3 do 12 lat płacą 7 €. Podatek pobytowy: 8 € za noc od osoby 18+, razem 56 € za 7 nocy. Bez obiadów i trybun.</p>
 <h2>Zniżki i darmowe wejścia</h2>${ZNI.map(([a,b])=>`<p><b>${a}:</b> ${b}</p>`).join('')}
 <h2>Autobusy</h2><p>Karta Explore Flex na 7 dni: 27 €. Dziecięca (4–10 lat): 7 €, bez linii TD. Explore Flex rusza przy pierwszym przyłożeniu i działa 168 godzin, więc kupujemy ją w niedzielę na lotnisku i starcza do niedzieli wylotu, do tej samej godziny. Aktualne godziny pokazuje aplikacja Tallinja.</p><p><b>Objazdy:</b> Od 4 stycznia do 12 lutego przewoźnik zapowiada objazdy linii 41, 42, 49, 221, 222 i 250. Autobus może jechać inną trasą i dłużej.</p>
 <h2>Hotel</h2><p><b>db Seabank Resort + Spa</b>, Marfa Road, Mellieħa, MLH 9063. Telefon: <a href="tel:+35622891000">+356 2289 1000</a></p>
 <h2>Ważne numery</h2><p><b>Alarmowy:</b> <a href="tel:112">112</a></p><p><b>Biuro podróży EXIM:</b> <a href="tel:+48323492735">+48 32 349 27 35</a></p><p><b>Ubezpieczenie ERGO:</b> <a href="tel:+48583091100">+48 58 309 11 00</a></p><p>Wydatki grupy wpisujemy w Splitce.</p>
 <h2>Do spakowania</h2><button class="yel szer" data-tab="bag">Otwórz listę dla Waszej rodziny</button>
 <h2>Autorzy zdjęć</h2><p class="cr mut">Wikimedia Commons, licencje na stronach zdjęć: ${Object.values(D.F).map((f,i)=>`<a target="_blank" rel="noopener" href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(f.f)}">${f.a?esc(f.a):'zdjęcie '+(i+1)}</a>`).join(', ')}. Mapa: autorzy OpenStreetMap. Pogoda: Open-Meteo. Głos: Karolina, ElevenLabs (elevenlabs.io).</p></div>`}
};
/* ---------- hotel ---------- */
ic.hotel='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 19V5M3 15h18v4M21 15v-3a3 3 0 0 0-3-3h-7v6"/><circle cx="7" cy="11" r="1.8"/></svg>';
V.hotel=()=>`<div class="now-w"><p>Nasz hotel</p><h1>db Seabank</h1><p>Marfa Road, Mellieħa. Telefon: <a href="tel:+35622891000" style="color:inherit">+356 2289 1000</a></p></div><div class="hull"></div><div class="pad">
 <h2>Posiłki (HB+)</h2><ul class="list"><li>31.01 pierwszy posiłek to kolacja.</li><li>07.02 ostatni posiłek to śniadanie.</li><li>Śniadanie i kolacja w formie bufetu.</li><li>Napoje do kolacji są w cenie. Które dokładnie, EXIM jeszcze sprawdza.</li><li>Napoje w barach i poza posiłkami są płatne.</li><li>Godziny: śniadanie 7:30–10:00, kolacja 18:00–22:00 (wg biura Itaka). Potwierdźcie przy zameldowaniu.</li></ul>
 <h2>Basen kryty i SPA</h2><ul class="list"><li><b>7:00–9:00:</b> tylko dorośli</li><li><b>9:00–12:00:</b> wszyscy</li><li><b>12:00–15:00:</b> tylko dorośli</li><li><b>od 15:00:</b> wszyscy</li><li>Basen kryty jest bezpłatny, woda ma około 25–29°C.</li><li>Strefa SPA jest płatna.</li><li>Jest też płytki basen dla małych dzieci, mniej więcej do 5 lat.</li></ul>
 <h2>Pokój</h2><ul class="list"><li>Prośbę o pokoje obok siebie EXIM wysłał do hotelu.</li><li>Jest czajnik z zestawem do kawy i herbaty.</li><li>Gniazdka mogą pasować do polskich wtyczek, ale opinie są sprzeczne. Weźcie jedną przejściówkę.</li><li>Od strony morza biegnie ruchliwa ulica. Jeśli chcecie ciszej, poproście o stronę od basenu.</li><li>Przystanek autobusowy i sklep spożywczy są tuż obok.</li></ul>
 <h2>Pieniądze</h2><ul class="list"><li>Kaucja: zwykle jej nie pobierają, ale przygotujcie 50 € na osobę powyżej 16 lat. Można gotówką.</li><li>Opłata pobytowa: 8 € za noc od osoby 18+, płatna w hotelu lub przy rezerwacji.</li></ul>
 <h2>Dokumenty i lot</h2><ul class="list"><li>Danych w rezerwacji nie trzeba uzupełniać.</li><li>Odprawę robi EXIM. Dokumenty przyjdą około 20 godzin przed wylotem, można je pokazać z telefonu.</li><li>Miejsca obok siebie w samolocie są za dopłatą. Bez niej będą losowe.</li></ul>
 <h2>Transfer</h2><ul class="list"><li>Firma: MTS Robert Arrigo. Na lotnisku szukajcie jej punktu, jego położenie będzie w dokumentach.</li><li>Czas przejazdu zależy od liczby hoteli po drodze.</li><li>Godzinę powrotu potwierdzą około 2 dni przed wylotem.</li></ul>
 <h2>Parking w Pyrzowicach</h2><ul class="list"><li>Grand Parking, Zubrza 3b, 42-625 Pyrzowice.</li><li>Od 31.01 godz. 3:00 do 8.02 godz. 2:30. Opłacony.</li><li>Przyjazd: zostawiamy auto, załatwiamy formalności i bus wiezie nas na lotnisko.</li><li>Powrót: po odebraniu wszystkich bagaży dzwonimy po busa.</li><li><a href="https://www.google.com/maps/dir/?api=1&destination=Grand+Parking%2C+Zubrza+3b%2C+42-625+Pyrzowice" target="_blank" rel="noopener">Prowadź na parking</a></li><li><a href="tel:+48728756111">Zadzwoń po busa: 728 756 111</a></li></ul>
 <h2>Rozbieżności, sprawdźcie na miejscu</h2><ul class="list"><li><b>Dzieci na basenie:</b> <b>EXIM pisze, że kryty basen dla dzieci jest czynny 8:00–20:00. Godziny wyżej mają przerwy tylko dla dorosłych.</b></li><li><b>Jacuzzi: 27.12 EXIM pisał, że przy krytym basenie jest bezpłatne. 29.12, że nie ma takiej informacji, a w strefie SPA byłoby płatne.</b></li><li><b>Napoje do kolacji: EXIM wymieniał raz wodę, herbatę, kawę i soki, raz wino, wodę i napoje gazowane. Itaka podaje też piwo.</b></li><li><b>Kolacja: Itaka podaje do 22:00, osoba będąca tam w listopadzie 2025 do 21:30.</b></li><li><b>Kaucja: w umowie około 50 € za osobę, teraz EXIM pisze o osobach powyżej 16 lat i że zwykle jej nie ma.</b></li><li><b>Sauna i jacuzzi: ktoś dostał odpowiedź, że od 16 lat. EXIM na to nie odpowiedział.</b></li></ul></div>`;

/* ---------- bagaż ---------- */
let kto=get('bagkto',0);
const bagL=f=>[...BAG.r[f].o.map((o,j)=>['o'+j,o[0],[['Do plecaka',o[1],'p'],['Na siebie do samolotu',o[3],'n'],['Do wspólnej walizki',o[2],'s']]]),['w','Wspólne',[['Wspólne rzeczy do walizki',BAG.w,'w']]],['t','Przed wyjazdem',[['Do zrobienia przed wyjazdem',BAG.t,'t']]]];
V.bag=()=>{const f=get('bagrodz',-1),wyb=`<div class="row bagr">${BAG.r.map((r,i)=>`<button data-bagr="${i}" class="${i===f?'blue':''}"><span>${r.n}<small>dzieci: ${r.o.slice(2).map(o=>o[0].match(/\d+/)[0]+' lat').join(' i ')}</small></span></button>`).join('')}</div>`;
 const gora=(a,b)=>`<div class="now-w"><p>Co zabrać</p><h1>${a}</h1><p>${b}</p></div><div class="hull"></div>`;
 if(!BAG.r[f])return gora('Bagaż','Wybierzcie swoją rodzinę, a lista ułoży się sama.')+`<div class="pad"><h2>Która rodzina?</h2>${wyb}</div>`;
 const L=bagL(f),z=get('bag',{})[f]||{},il=x=>{const a=x[2].flatMap(s=>s[1].map((_,i)=>x[0]+s[2]+i));return[a.filter(k=>z[k]).length,a.length]},su=L.map(il).reduce((s,x)=>[s[0]+x[0],s[1]+x[1]],[0,0]),n=BAG.r[f].o.length,k=L[Math.min(kto,L.length-1)];
 return gora(BAG.r[f].n,`Spakowane i zrobione: <b>${su[0]} z ${su[1]}</b>`)+`<div class="pad"><div class="box"><h3>Ile możecie zabrać</h3><p><b>1 walizka do 20 kg na całą rodzinę.</b> Sama walizka waży 3–4 kg, więc na osobę wychodzi ok. ${n===3?5:4} kg ubrań.</p><p><b>${n} plecaki po 40 × 30 × 20 cm, do 10 kg każdy.</b> Mieszczą się pod fotelem. Większa torba oznacza dopłatę przy bramce.</p></div>
 <div class="filtr bagk">${L.map((x,i)=>{const q=il(x);return `<button data-bagk="${i}" class="${x===k?'on':''}">${x[1]} ${q[0]===q[1]?'✓':q[0]+'/'+q[1]}</button>`}).join('')}</div>
 ${k[2].map(s=>`<h2>${s[0]}</h2>${s[1].map((x,i)=>{const id=k[0]+s[2]+i;return `<label class="ck"><input type="checkbox" data-bag="${id}" ${z[id]?'checked':''}><span>${Array.isArray(x)?`<b>${x[0]}.</b> ${x[1]}`:x}</span></label>`}).join('')}`).join('')}
 <h2>Moje dodatkowe rzeczy</h2><textarea data-bagn="${f}|${k[0]}" aria-label="Dodatkowe rzeczy" placeholder="Dopiszcie, o czym jeszcze pamiętać">${esc(get('bagn'+f+k[0],''))}</textarea>
 <div class="box"><h3>Czego nie pakować do walizki</h3><p>Powerbanków, leków stałych, dokumentów, pieniędzy i elektroniki. Trzymajcie je w plecaku, a powerbanku nie używajcie w samolocie.</p></div>
 <h2>Zmień rodzinę</h2>${wyb}<p class="mut">Zaznaczenia zapisują się tylko w tym telefonie.</p></div>`};
document.addEventListener('click',e=>{const b=e.target.closest('[data-bagr],[data-bagk]');if(!b)return;const x=b.dataset;if(x.bagr){set('bagrodz',+x.bagr);kto=0;set('bagkto',0);render();scrollTo(0,0)}else{kto=+x.bagk;set('bagkto',kto);keep()}});
document.addEventListener('change',e=>{const k=e.target.dataset.bag;if(!k)return;const f=get('bagrodz',0),b=get('bag',{});b[f]=b[f]||{};if(e.target.checked)b[f][k]=1;else delete b[f][k];set('bag',b);keep()});
document.addEventListener('input',e=>{const k=e.target.dataset.bagn;if(k)set('bagn'+k.replace('|',''),e.target.value)});
function detail(id){const p=D.P[id],teen=get('teen',false),g=get('game',{})[id]||{},f=D.F[id];
 return `<div class="pic hero"><button class="back" data-back="1">Wróć</button>${pic(id,1280)}<div class="over"><h1>${p.n}</h1><p>${p.s}</p></div></div><div class="hull"></div>
 <dl class="facts"><div><dt>Bilet</dt><dd>${p.b}</dd></div><div><dt>Czas zwiedzania</dt><dd>${p.t}</dd></div></dl>
 <div class="pad"><div class="row" style="margin-top:16px"><button class="yel" data-play="${id}">${ic.play} Słuchaj całości</button>${ext(route(p.c),ic.go+' Prowadź','blue')}${ext(eat(p.c),ic.food+' Gdzie zjeść')}</div>
 ${moze(id).length?`<div class="box"><h3>W którym dniu?</h3><div class="row dnie">${moze(id).map(i=>{const o=otw(id,D.DATY[i][0]),j=PD[i].L.includes(id);return `<button data-tog="${i}|${id}" ${o?'':'disabled'} class="${j?'blue':''}">${D.DATY[i][1]} ${+D.DATY[i][0].slice(8)}: ${!o?'zamknięte':j?'w planie':'dodaj'}</button>`}).join('')}</div></div>`:''}
 ${p.k?'':'<!--'}<div class="seg"><button data-teen="0" class="${teen?'':'on'}">Pełna opowieść</button><button data-teen="1" class="${teen?'on':''}">Dla młodzieży</button></div>${p.k?'':'-->'}
 ${chapters(id).map(([t,x],i)=>`<article class="ch"><header><h3>${t}</h3><button data-play="${id}" data-i="${i}" aria-label="Słuchaj: ${t}">${ic.play}</button></header><p>${x}</p></article>`).join('')}
 ${p.z?`<h2>Czy wiecie, że…</h2><ul class="list">${p.z.map(x=>`<li>${x}</li>`).join('')}</ul>`:''}
 <h2>Tego nie przegapcie</h2><ul class="list">${p.m.map(x=>`<li>${x}</li>`).join('')}</ul>
 <div class="box"><h3>Rada przewodnika</h3>${p.tip}</div><div class="box"><h3>Najlepsze zdjęcie</h3>${p.f}</div>
 <div class="box game" id="gra"><h3>Gra terenowa</h3><p>${p.w}</p><div class="row"><button data-here="${id}" class="${g.here?'done':''}">${g.here?'Byliśmy tu, +10':'Jesteśmy na miejscu'}</button><button data-task="${id}" class="${g.task?'done':''}">${g.task?'Zadanie zrobione, +20':'Zadanie wykonane'}</button></div></div>
 ${p.q.map(([q,o,ok],i)=>`<div class="box q"><h3>${q}</h3>${o.map((x,j)=>`<button data-q="${id}|${i}|${j===ok?1:0}" class="${g.q&&i in g.q&&j===ok?'good':''}">${x}</button>`).join('')}</div>`).join('')}
 ${f?`<p class="cr mut">Zdjęcie: <a target="_blank" rel="noopener" href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(f.f)}">${f.a?esc(f.a)+', ':'autor i licencja na '}Wikimedia Commons</a></p>`:''}</div>`}
function render(){if(map){map.remove();map=null;me=null}
 app.innerHTML=open?detail(open):V[tab]();if(tab==='map'&&!open)drawMap();
 $('#nav').innerHTML=[['plan','Plan',ic.plan],['map','Mapa',ic.map],['wx','Pogoda',ic.wx],['game','Gra',ic.game],['bag','Bagaż',ic.bag],['hotel','Hotel',ic.hotel],['more','Więcej',ic.more]].map(([k,n,i])=>`<button data-tab="${k}" class="${k===tab?'on':''}">${i}${n}</button>`).join('');
 document.querySelectorAll('.days .on').forEach(b=>b.parentNode.scrollLeft=b.offsetLeft-b.parentNode.clientWidth/2+30);ui()}
const keep=()=>{const y=scrollY;render();scrollTo(0,y)};
let resetArm=0;
document.addEventListener('click',e=>{const b=e.target.closest('[data-tab],[data-day],[data-mday],[data-wday],[data-open],[data-back],[data-play],[data-teen],[data-here],[data-task],[data-q],[data-gps],[data-wxr],[data-copy],[data-reset]');if(!b)return;const x=b.dataset;
 if(x.tab){tab=x.tab;open=null;render();scrollTo(0,0);loadWx()}
 else if(x.day){day=+x.day;edyt=false;keep()}else if(x.mday){mapDay=+x.mday;render()}else if(x.wday){wday=+x.wday;keep()}
 else if(x.open){if(!open)back=scrollY;open=x.open;$('#toast').style.display='none';render();if(x.to)$('#'+x.to).scrollIntoView({block:'center'});else scrollTo(0,0)}
 else if(x.back){open=null;render();scrollTo(0,back)}
 else if(x.play){$('#toast').style.display='none';play(x.play,+(x.i||0))}
 else if(x.teen){set('teen',x.teen==='1');if(tr)stop();keep()}
 else if(x.here||x.task){const id=x.here||x.task,k=x.here?'here':'task',g=get('game',{})[id]||{};mark(id,k,!g[k]);keep()}
 else if(x.q){const [id,i,ok]=x.q.split('|');mark(id,'q',[i,ok==='1']);keep();if(ok==='0')toast('Pudło! Poprawna odpowiedź jest na zielono.',3000)}
 else if(x.gps)gps();else if(x.wxr){loadWx(true);toast('Odświeżam prognozę.',2000)}
 else if(x.copy){const t=D.DNI.map((d,i)=>{const n=get('note'+i,'');return n?`${d[1]} ${+d[0].slice(8)}.${d[0].slice(5,7)}, ${d[2]}\n${n}`:''}).filter(Boolean).join('\n\n');if(!t){toast('Dziennik jest jeszcze pusty.',3000);return}navigator.clipboard.writeText(t).then(()=>toast('Skopiowane. Wklejcie na grupę albo do dokumentu.',3000),()=>toast('Nie udało się skopiować. Zaznacz tekst palcem.',4000))}
 else if(x.reset){if(Date.now()-resetArm<4000){set('game',{});render()}else{resetArm=Date.now();b.textContent='Naciśnij jeszcze raz, aby wyzerować'}}
});
document.addEventListener('click',e=>{const b=e.target.closest('[data-fil],[data-edyt],[data-tog],[data-rusz],[data-min],[data-deszcz],[data-przywroc],[data-wyslij],[data-pokaz],[data-doplanu],[data-wczytaj]');if(!b||b.disabled)return;const x=b.dataset;
 if(x.fil!==undefined){fil=x.fil;keep()}
 else if(x.edyt){edyt=!edyt;render();$('.sum').scrollIntoView({block:'start'});scrollBy(0,-12)}
 else if(x.tog){const[i,k]=x.tog.split('|'),byl=PD[i].L.includes(k);przel(+i,k);keep();const q=PD[i];toast(byl?`Usunięte: ${D.P[k].n}.`:`Dodane: ${D.P[k].n}, ${D.DATY[i][1]}. Koniec dnia o ${go(q.kon)}.${q.poz?' <b>To za dużo na jeden dzień.</b>':''}`,3500)}
 else if(x.rusz){const[i,k,s]=x.rusz.split('|');rusz(+i,k,+s);keep()}
 else if(x.min){const[i,k,s]=x.min.split('|'),n=zam[i],v=wyb0(n);v.m[k]=Math.min(240,Math.max(15,ile(n,k,v)+ +s));zapisz(n,v);keep()}
 else if(x.deszcz){deszcz(+x.deszcz);keep()}
 else if(x.przywroc){zapisz(+x.przywroc,null);keep();toast('Wrócił plan przewodnika.',2500)}
 else if(x.pokaz)pokaz(x.pokaz)
 else if(x.doplanu){day=+x.doplanu;tab='plan';edyt=true;render();$('.sum').scrollIntoView({block:'start'});scrollBy(0,-12)}
 else if(x.wyslij){const u=location.origin+location.pathname+'#plan='+kod(),z=()=>navigator.clipboard.writeText(u).then(()=>toast('Link skopiowany. Wklejcie go na grupę.',3500),()=>toast('Skopiujcie ten link:<br><small style="word-break:break-all">'+u+'</small>',20000));if(navigator.share)navigator.share({title:'Malta 2027',text:'Nasz plan na Maltę. Otwórz i naciśnij „Wczytaj”:',url:u}).catch(e=>{if(e.name!=='AbortError')z()});else z()}
 else if(x.wczytaj){if(x.wczytaj==='1'&&cudzy){zam=cudzy.z;set('zam',zam);set('wyb',cudzy.w);ukladaj();set('linki',{...linki(),...cudzy.l})}cudzy=null;$('#toast').style.display='none';history.replaceState(null,'',location.pathname);render()}
});
let cudzy=null;
function zLinku(){const m=location.hash.match(/^#plan=(.+)/);if(!m)return;cudzy=odkoduj(m[1]);if(!cudzy){toast('Ten link z planem jest uszkodzony. Poproście o nowy.',5000);return}toast('Ktoś z grupy wysłał Wam plan. Wczytać go zamiast obecnego?<br><button class="yel" data-wczytaj="1">Wczytaj</button> <button data-wczytaj="0">Zostaw mój</button>',6e5)}
addEventListener('hashchange',zLinku);setTimeout(zLinku,300);
document.addEventListener('change',e=>{const x=e.target.dataset;
 if(x.wyb){const[i,k]=x.wyb.split('|');przel(+i,k);keep()}
 else if(x.stale){const[i,f]=x.stale.split('|'),n=zam[i],v=wyb0(n);v.x=v.x.includes(f)?v.x.filter(y=>y!==f):[...v.x,f];zapisz(n,v);keep()}
 else if(x.zamien&&e.target.value!==''){const i=+x.zamien,j=+e.target.value;[zam[i],zam[j]]=[zam[j],zam[i]];set('zam',zam);ukladaj();day=j;render();scrollTo(0,0);toast(`Zamienione. ${D.DNI[j][2]} jest teraz ${D.DNI[j][1]} ${+D.DNI[j][0].slice(8)}.${PD[j].v.on.some(k=>!otw(k,D.DATY[j][0]))||PD[i].v.on.some(k=>!otw(k,D.DATY[i][0]))?' Coś jest wtedy zamknięte i wypadło z planu, sprawdźcie listę.':''}`,7000)}});
document.addEventListener('input',e=>{if(e.target.dataset.note)set('note'+e.target.dataset.note,e.target.value)});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){lock=null;if(tr&&!tr.paused)wake(true);const n=$('#note');if(document.activeElement!==n)loadWx()}});
/* ---------- wydatki i zdjęcia grupy ---------- */
const more2=V.more;
V.more=()=>{const l=linki(),P=[['splitka','Wydatki wyjazdu','Link do grupy w Splitce'],['album','Zdjęcia z Malty','Link do albumu w Google Zdjęciach']];
 const box=`<div class="box"><h3>Wspólne wydatki i zdjęcia</h3><div class="row"><button class="blue" data-tab="rozl">${l.rozl?'Kto komu ile':'Odblokuj rozliczenia'}</button>${P.map(([k,n])=>l[k]?ext(l[k],n,'yel'):'').join('')}</div><details ${l.splitka||l.album?'':'open'}><summary>Wklej lub zmień linki</summary>${P.map(([k,,o])=>`<label class="pole">${o} <input type="url" data-link="${k}" value="${esc(l[k]||'')}" placeholder="https://…"></label>`).join('')}<p class="mut">Potem w zakładce Plan naciśnijcie „Wyślij plan grupie”, a reszta dostanie też linki.</p></details></div>`;
 return more2().replace('<div class="pad">',()=>'<div class="pad">'+box)};
document.addEventListener('change',e=>{const k=e.target.dataset?.link;if(!k)return;const v=e.target.value.trim(),l=linki();
 if(!v)delete l[k];else if(WZOR[k].test(v))l[k]=v;else{toast('To nie wygląda na właściwy link. Skopiuj go jeszcze raz.',5000);return}
 set('linki',l);keep()});
/* ---------- kamery na żywo: numer to program dnia z D.PR, więc zamiana dni ich nie psuje ---------- */
const KAM={0:[['Mellieħa, kościół i Comino','malta/mellieha/mellieha-church',1007]],
1:[['Valletta, plac św. Jerzego','malta/valletta/st-george-square-valletta',1211],['Valletta i zatoka','malta/valletta/valletta',4479],['Wejście do Wielkiego Portu','malta/valletta/grand-harbour-entrance',4000],['Fontanna Trytona','malta/floriana/the-triton-fountain',189]],
2:[['Ċirkewwa, zatoka przy promie','malta/cirkewwa/cirkewwa-bay',755],['Ċirkewwa, dworzec autobusowy','malta/cirkewwa/ferry-terminal-bus',438],['Gozo, port Mġarr','gozo/mgarr/mgarr',1045]],
3:[['Rotunda w Moście, wnętrze','malta/mosta/rotunda-mosta',1080]],
4:[['Popeye Village','malta/mellieha/popeye-village',76],['Golden Bay','malta/mellieha/golden-bay',786]],
5:[['Marsaxlokk, promenada','malta/marsaxlokk/marsaxlokk-harbour',213],['Marsaxlokk, port','malta/marsaxlokk/marsaxlokk-seaside-promenade',261],['Wied iż-Żurrieq, przy Blue Grotto','malta/qrendi/wied-iz-zurrieq',254]],
6:[['Valletta, plac św. Jerzego','malta/valletta/st-george-square-valletta',1211],['Sliema i zatoka St Julian’s','malta/sliema/sliema-waters-edge',356],['Zatoka Spinola','malta/st-julians/spinola-bay',142]],
7:[['Buġibba','malta/bugibba/st-pauls-bay',5304],['Golden Bay','malta/mellieha/golden-bay',786]]};
/* obrazek z oficjalnego kodu „Osadź” SkylineWebcams, dotknięcie otwiera transmisję; ?t= odświeża go co 5 minut */
const kamery=i=>{const k=KAM[zam[i]]||[],t=Math.floor(Date.now()/3e5);return k.length?`<h2>Kamery na żywo: ${D.DNI[i][2]}</h2><div class="kam">${k.map(([n,u,o])=>`<a target="_blank" rel="noopener" href="https://www.skylinewebcams.com/pl/webcam/malta/${u}.html"><img loading="lazy" alt="" src="https://embed.skylinewebcams.com/img/${o}.jpg?t=${t}" onerror="this.remove()"><b>${n}</b></a>`).join('')}</div><p class="mut">Dotknijcie zdjęcia, żeby zobaczyć obraz na żywo na stronie SkylineWebcams. Potrzebny internet.</p>`:''};
const wxK=V.wx;V.wx=()=>{const h=wxK();return h.replace('<div class="box"><h3>Doradca kolejności',m=>kamery(wday)+m)};
/* ---------- rozliczenia ze Splitki: tylko podgląd, klucz grupy jest w linku, nie w kodzie ---------- */
const SPL='https://cmvrlvzhbwgxlelrqvgr.supabase.co/rest/v1/rpc/group_link_view',SPK='sb_publishable_kdYqqUPKrqkLdY74UzmQIg_jP7uln-a';
/* te same zasady co w Splitce (src/lib/split.ts), żeby kwoty zgadzały się co do grosza */
function naWalute(b){const k=+b.rate||1;if(k===1)return b;const cel=Math.round(b.total*k),f=xs=>{const raw=xs.map(x=>x[1]*k),c=raw.map(Math.floor),r=cel-c.reduce((s,v)=>s+v,0);raw.map((v,i)=>({i,u:v-c[i]})).filter(x=>xs[x.i][1]!==0).sort((a,b)=>b.u-a.u).slice(0,Math.max(0,r)).forEach(x=>c[x.i]++);return xs.map((x,i)=>[x[0],c[i]])};return{...b,payers:f(b.payers),shares:f(b.shares)}}
/* jak w Splitce: każdy oddaje temu, kto za niego zapłacił, a wzajemne długi dwóch osób się znoszą */
function rozlicz(g){const n=g.members.length,s=Array(n).fill(0),dl=s.map(()=>Array(n).fill(0)),o=[];
 g.bills.map(naWalute).forEach(b=>{const x=Array(n).fill(0);b.payers.forEach(([m,a])=>x[m]+=a);b.shares.forEach(([m,a])=>x[m]-=a);x.forEach((v,m)=>s[m]+=v);
  const d=[],w=[];x.forEach((v,m)=>{if(v<0)d.push([m,-v]);else if(v>0)w.push([m,v])});d.sort((p,q)=>q[1]-p[1]);w.sort((p,q)=>q[1]-p[1]);
  for(let i=0,j=0;i<d.length&&j<w.length;){const a=Math.min(d[i][1],w[j][1]);dl[d[i][0]][w[j][0]]+=a;d[i][1]-=a;w[j][1]-=a;if(!d[i][1])i++;if(!w[j][1])j++}});
 g.payments.forEach(p=>{if(p.status==='confirmed'){s[p.from]+=p.amount;s[p.to]-=p.amount;dl[p.from][p.to]-=p.amount}});
 for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const v=dl[i][j]-dl[j][i];if(v)o.push(v>0?{from:i,to:j,amount:v}:{from:j,to:i,amount:-v})}
 return{saldo:s,kto:o.sort((p,q)=>q.amount-p.amount),razem:g.bills.reduce((x,b)=>x+Math.round(b.total*(+b.rate||1)),0)}}
const kw=(c,w)=>(c/100).toFixed(2).replace('.',',').replace(/\B(?=(\d{3})+,)/g,'\u00a0')+'\u00a0'+esc(w==='PLN'?'zł':w==='EUR'?'€':w);
/* link do rozliczeń jest tu tylko zaszyfrowany; otwiera go kod podany grupie (narzedzia/kod-rozliczen.mjs) */
const ZAM={s:'J2Xe8pupQDFZytugSBz8Yg==',i:'S6T+KGYiB4NgK5mi',d:'t4EHTl9MBgtmy8OHMBdt0WMiW9tbGrmRisqL4SCmfUl98ty3y8Z0R5nKXuM2AnCV0ix7fD6AL94Ercx/3eG2CDf/MlxFTgG8bNi9jQ=='};
async function odblokuj(kod){const b=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0)),k=await crypto.subtle.importKey('raw',new TextEncoder().encode(kod),'PBKDF2',false,['deriveKey']),a=await crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:b(ZAM.s),iterations:1e6},k,{name:'AES-GCM',length:256},false,['decrypt']);
 return new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b(ZAM.i)},a,b(ZAM.d)))}
document.addEventListener('submit',async e=>{if(!e.target.matches('#odbl'))return;e.preventDefault();const p=e.target.querySelector('input'),g=e.target.querySelector('button'),kod=p.value.toUpperCase().replace(/[^A-Z0-9]/g,'');if(!kod)return;
 g.disabled=true;g.textContent='Sprawdzam…';try{const u=await odblokuj(kod);if(!WZOR.rozl.test(u))throw 0;set('linki',{...linki(),rozl:u});rozlS='';render();scrollTo(0,0);loadRozl()}catch(x){g.disabled=false;g.textContent='Odblokuj';toast('Ten kod nie pasuje. Sprawdźcie go i wpiszcie jeszcze raz.',5000)}});
const kluczZ=l=>(l.match(WZOR.rozl)||[])[1];
function zeSplitki(d){const nr={};d.members.forEach((m,i)=>nr[m.id]=i);const l=xs=>xs.filter(x=>x.member_id in nr).map(x=>[nr[x.member_id],x.amount_cents]);
 return{currency:d.currency,members:d.members.map(m=>m.name),bills:d.bills.map(b=>({title:b.title,date:b.spent_on,total:b.total_cents,currency:b.currency,rate:b.fx_rate,payers:l(b.payers),shares:l(b.shares)})),payments:d.payments.map(p=>({from:nr[p.from_member],to:nr[p.to_member],amount:p.amount_cents,status:p.status}))}}
let rozlS='';
async function loadRozl(){const l=linki().rozl;if(!l){set('rozl',null);return}
 const klucz=kluczZ(l),pokaz=s=>{rozlS=s;if(tab==='rozl'&&!open)keep()};pokaz('Pobieram ze Splitki…');
 try{const r=await fetch(SPL,{method:'POST',headers:{apikey:SPK,'Content-Type':'application/json'},body:JSON.stringify({p_token:klucz}),signal:AbortSignal.timeout(12000)});if(!r.ok)throw 0;const d=await r.json(),g=d&&zeSplitki(d);
  if(!g){set('rozl',null);const n=linki();delete n.rozl;set('linki',n);pokaz('Ten kod już nie działa. Poproście o nowy.');return}
  set('rozl',{klucz,g,t:Date.now()});pokaz('')}catch(e){pokaz('Nie udało się połączyć ze Splitką.')}}
V.rozl=()=>{const l=linki(),z=get('rozl',null),ok=z&&l.rozl&&z.klucz===kluczZ(l.rozl),os=x=>esc(ok&&z.g.members[x]||'?');
 let h=`<div class="pad"><div class="row" style="margin:14px 0"><button data-tab="more">Wróć</button>${l.rozl?'<button data-rozl="1">Odśwież</button>':''}</div><h1>Rozliczenia</h1>${rozlS?`<p class="mut">${rozlS}${ok?' Poniżej ostatnio pobrane dane.':''}</p>`:''}`;
 if(!l.rozl)h+='<form id="odbl" class="box"><h3>Wpiszcie kod grupy</h3><p>Wystarczy raz, telefon go zapamięta.</p><label class="pole">Kod <input autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="20" placeholder="XXXX-XXXX"></label><button class="yel">Odblokuj</button></form>';
 if(ok){const g=z.g,w=g.currency,q=rozlicz(g),t=new Date(z.t);
  h+=`<div class="box"><h3>Kto komu ile</h3>${q.kto.length?`<ul class="rozl">${q.kto.map(x=>`<li><span><b>${os(x.from)}</b> oddaje <b>${os(x.to)}</b></span><b>${kw(x.amount,w)}</b></li>`).join('')}</ul>`:`<p>${g.bills.length?'Wszyscy są rozliczeni.':'Nie ma jeszcze żadnych wydatków.'}</p>`}</div>
  <h2>Wydatki, razem ${kw(q.razem,w)}</h2>${g.bills.length?`<ul class="rozl">${g.bills.map(b=>`<li><span><b>${esc(b.title)}</b><small>${+b.date.slice(8)}.${b.date.slice(5,7)}, ${b.payers.length>1?'płacą':'płaci'} ${b.payers.map(p=>os(p[0])).join(', ')}, na ${b.shares.filter(s=>s[1]).length} os.</small></span><b>${kw(b.total,b.currency)}</b></li>`).join('')}</ul>`:''}
  <p class="mut">Stan z ${t.getDate()}.${String(t.getMonth()+1).padStart(2,'0')}, godz. ${String(t.getHours()).padStart(2,'0')}:${String(t.getMinutes()).padStart(2,'0')}. Tu tylko podgląd, wydatki dodaje się w Splitce. Spłaty odliczają się po potwierdzeniu przez odbiorcę.</p>`}
 return h+`<div class="row">${l.splitka?ext(l.splitka,'Dodaj wydatek w Splitce','yel'):''}</div></div>`};
document.addEventListener('click',e=>{if(e.target.closest('[data-tab="rozl"],[data-rozl]'))loadRozl()});
render();loadWx();
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});

/* rysunek wyspy pod mapą, nie na niej */
const geo0=L.geoJSON;
L.geoJSON=(g,o)=>geo0(g,{...o,pane:'tlo'});
L.Map.addInitHook(function(){this.createPane('tlo').style.zIndex=100});
/* instalacja na telefonie */
let inst=null;
const zainst=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
const boxInst=x=>zainst||self!==top?'':`<div class="box"><h3>Zainstaluj na telefonie</h3><p>Ikona na ekranie i plan dostępny także bez internetu.</p><div class="row"><button class="yel" data-inst="1">Zainstaluj</button>${x?'<button data-inst="0">Nie teraz</button>':''}</div></div>`;
const plan0=V.plan,more0=V.more;
V.plan=()=>get('bezinst',0)?plan0():plan0().replace('<div class="pad">','<div class="pad">'+boxInst(1));
V.more=()=>more0().replace('<div class="pad">','<div class="pad">'+boxInst(0)+`<div class="box"><h3>Nagrania bez internetu</h3><p>Pobierz je w hotelu przez Wi-Fi, razem ok. ${Math.max(1,Math.round(Object.values(D.AUD).reduce((a,b)=>a+b,0)*8/1000))} MB.</p><div class="row"><button class="yel" id="pobierz">Pobierz wszystkie</button></div></div>`);
document.addEventListener('click',async e=>{const b=e.target.closest('#pobierz');if(!b||b.disabled)return;b.disabled=true;let i=0,z=0;const k=Object.keys(D.AUD);for(const n of k){try{const r=await fetch('glos-'+n+'.mp3');if(!r.ok)throw 0;await r.blob()}catch(x){z++}b.textContent=`Pobrano ${++i-z} z ${k.length}`}b.disabled=false;b.textContent=z?`Brakuje ${z}, spróbuj ponownie`:'Gotowe, działa bez internetu'});
addEventListener('beforeinstallprompt',e=>{e.preventDefault();inst=e});
addEventListener('appinstalled',()=>{set('bezinst',1);keep();toast('Gotowe, ikona jest na telefonie.')});
document.addEventListener('click',e=>{const b=e.target.closest('[data-inst]');if(!b)return;
 if(b.dataset.inst==='0'){set('bezinst',1);keep();return}
 if(inst){inst.prompt();inst=null;return}
 toast(/iPhone|iPad/.test(navigator.userAgent)?'Na iPhonie: otwórz stronę w Safari, naciśnij Udostępnij (kwadrat ze strzałką), a potem „Do ekranu początkowego”.':'Otwórz menu przeglądarki (trzy kropki) i wybierz „Zainstaluj aplikację” albo „Dodaj do ekranu głównego”.',12000)});
/* zakładka Więcej: krótkie menu, każdy dział osobno */
const DZ=[['jazda','Dojazd i autobusy','Lotnisko, karta, taksówki, objazdy',['Lotnisko i autobusy','Autobusy']],
['jedz','Jedzenie i zakupy','Co zjeść, kanapki, sklepy, ceny',['Co zjeść','Kanapki z tuńczykiem','Zakupy i coś na wieczór']],
['bilety','Bilety i zniżki','Ceny dla rodziny, darmowe wejścia',['Bilety na cały tydzień','Zniżki i darmowe wejścia']],
['miejsca','Więcej miejsc','Perełki i miejsca poza planem',['Perełki poza szlakiem','Poza planem']],
['numery','Ważne numery','112, hotel, biuro podróży, ubezpieczenie',['Ważne numery','Hotel']],
['apka','Aplikacja','Instalacja, nagrania bez internetu, autorzy zdjęć',['Zainstaluj na telefonie','Nagrania bez internetu','Autorzy zdjęć']]];
let dzial=null;const more9=V.more;
V.more=()=>{const t=document.createElement('template');t.innerHTML=more9();const sek={};let n='';
 for(const e of [...t.content.querySelector('.pad').children]){if(e.tagName==='H2')n=e.textContent;else if(e.matches('.box')&&!n){sek[e.querySelector('h3').textContent]=e.outerHTML;continue}sek[n]=(sek[n]||'')+e.outerHTML}
 const znane=DZ.flatMap(d=>d[3]),reszta=Object.keys(sek).filter(k=>!znane.includes(k)&&k!=='Wspólne wydatki i zdjęcia'&&k!=='Do spakowania'),d=DZ.find(x=>x[0]===dzial);
 if(d)return `<div class="pad"><div class="row" style="margin:14px 0"><button data-dzial="">Wróć</button></div><h1>${d[1]}</h1>${[...d[3],...(d[0]==='apka'?reszta:[])].map(k=>sek[k]||'').join('')}</div>`;
 return `<div class="pad"><h1 style="margin:18px 0 4px">Więcej</h1>${(sek['Wspólne wydatki i zdjęcia']||'').replace(/<details open(="")?>/,'<details>')}<div class="menu">${DZ.map(x=>`<button data-dzial="${x[0]}"><b>${x[1]}</b><small>${x[2]}</small></button>`).join('')}</div></div>`};
let menuY=0;
document.addEventListener('click',e=>{const b=e.target.closest('[data-dzial]');if(!b)return;if(b.dataset.dzial)menuY=scrollY;dzial=b.dataset.dzial||null;render();scrollTo(0,dzial?0:menuY)});
document.addEventListener('click',e=>{if(e.target.closest('[data-tab]'))dzial=null},true);
render();
