'use strict';
const $=s=>document.querySelector(s),app=$('#app');
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem('malta.'+k))??d}catch(e){return d}};
const set=(k,v)=>{try{localStorage.setItem('malta.'+k,JSON.stringify(v))}catch(e){}};
const I=(p,f)=>`<svg viewBox="0 0 24 24" aria-hidden="true" fill="${f?'currentColor':'none'}" stroke="${f?'none':'currentColor'}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const ic={play:I('<path d="M7 4v16l13-8z"/>',1),pause:I('<path d="M6 4h4v16H6zM14 4h4v16h-4z"/>',1),next:I('<path d="M5 5v14l10-7zM16 5h3v14h-3z"/>',1),prev:I('<path d="M19 5v14L9 12zM5 5h3v14H5z"/>',1),x:I('<path d="M6 6l12 12M18 6L6 18"/>'),go:I('<path d="M3 11l18-8-8 18-2-8z"/>'),plan:I('<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>'),map:I('<path d="M12 21s7-6.5 7-12a7 7 0 10-14 0c0 5.500 7 12 7 12z"/><circle cx="12" cy="9" r="2.500"/>'),wx:I('<circle cx="8" cy="8" r="3.500"/><path d="M8 1.500V3M1.500 8H3M3.400 3.400l1 1M12.600 3.400l-1 1M8 20h9a4 4 0 000-8 5.500 5.500 0 00-10.500 2A3 3 0 008 20z"/>'),game:I('<path d="M8 4h8v6a4 4 0 01-8 0zM8 6H4c0 3 1.500 5 4 5M16 6h4c0 3-1.500 5-4 5M12 14v4M8 21h8"/>'),more:I('<path d="M4 6h16M4 12h16M4 18h16"/>'),food:I('<path d="M6 3v7a2 2 0 004 0V3M8 12v9M17 3c-2 1-3 4-3 7h3zm0 0v18"/>')};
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
const route=c=>'https://www.google.com/maps/dir/?api=1&travelmode=transit&destination='+encodeURIComponent(c);
const eat=c=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent('restauracje '+c);
const ext=(h,t,c='')=>`<a class="btn ${c}" target="_blank" rel="noopener" href="${esc(h)}">${t}</a>`;
let toastT;function toast(h,ms=6000){$('#toast').innerHTML=h;$('#toast').style.display='block';clearTimeout(toastT);toastT=setTimeout(()=>$('#toast').style.display='none',ms)}

/* ---------- lektor ---------- */
const syn=window.speechSynthesis;let tr=null,run=0,lock=null;
if(syn)syn.getVoices();
async function wake(on){try{if(on&&!lock&&navigator.wakeLock)lock=await navigator.wakeLock.request('screen');else if(!on&&lock){await lock.release();lock=null}}catch(e){}}
function chapters(id){const p=D.P[id];return get('teen',false)?[['Wersja dla młodzieży',p.k]]:p.r}
function speak(){const me=++run;syn.cancel();const c=tr.ch[tr.i],s=(c[0]+'. '+c[1]).match(/[^.!?:]+[.!?:]*/g).map(x=>x.trim()).filter(Boolean);
 tr.paused=false;ui();let j=tr.s||0;
 const next=()=>{if(me!==run)return;tr.s=j;if(j>=s.length){tr.s=0;if(tr.i<tr.ch.length-1){tr.i++;speak()}else stop();return}
  const u=new SpeechSynthesisUtterance(s[j++]);u.lang='pl-PL';u.rate=.96;const v=syn.getVoices().find(x=>/^pl/i.test(x.lang));if(v)u.voice=v;
  u.onend=next;u.onerror=e=>{if(me!==run||/interrupted|canceled/.test(e.error))return;stop();toast('Telefon nie chce czytać na głos. Otwórz stronę w Chrome albo Safari i sprawdź, czy w ustawieniach jest polski głos.')};syn.speak(u)};
 next();wake(true)}
function play(id,i=0){if(!syn){toast('Ta przeglądarka nie umie czytać na głos. Otwórz stronę w Chrome albo Safari.');return}tr={id,ch:chapters(id),i,s:0};speak()}
function stop(){run++;if(syn)syn.cancel();tr=null;wake(false);ui()}
function ui(){const p=$('#player');p.style.display=tr?'flex':'none';document.querySelectorAll('.ch').forEach((e,i)=>e.classList.toggle('play',!!tr&&tr.id===open&&tr.i===i));if(!tr)return;$('#ptit').textContent=D.P[tr.id].n;$('#psub').textContent=tr.ch[tr.i][0];$('#pplay').innerHTML=tr.paused?ic.play:ic.pause;$('#pplay').ariaLabel=tr.paused?'Odtwarzaj':'Pauza'}
$('#pprev').innerHTML=ic.prev;$('#pnext').innerHTML=ic.next;$('#pstop').innerHTML=ic.x;
$('#pplay').onclick=()=>{if(tr.paused){tr.s=Math.max(0,tr.s);speak()}else{tr.s=Math.max(0,tr.s||0);run++;syn.cancel();tr.paused=true;wake(false);ui()}};
$('#pnext').onclick=()=>{if(tr.i<tr.ch.length-1){tr.i++;tr.s=0;speak()}};$('#pprev').onclick=()=>{tr.i=Math.max(0,tr.i-1);tr.s=0;speak()};$('#pstop').onclick=stop;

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
function dayWx(i){if(!wx)return null;const d=D.DNI[i],q=wx.a[PN.indexOf(d[4])];if(!q)return null;const n=q.daily.time.indexOf(d[0]);if(n<0||q.daily.temperature_2m_max[n]==null)return null;const g=k=>q.daily[k][n];
 const o={c:g('weather_code'),hi:Math.round(g('temperature_2m_max')),lo:Math.round(g('temperature_2m_min')),p:g('precipitation_probability_max')??0,mm:g('precipitation_sum')??0,g:Math.round(g('wind_gusts_10m_max')??0),q,d:d[0]};
 const lead=diff(d[0],malta().d);let sp=0;if(wx.m){const x=wx.m.time.indexOf(d[0]);const v=['ecmwf_ifs025','icon_seamless','gfs_seamless'].map(k=>wx.m['temperature_2m_max_'+k]?.[x]).filter(z=>z!=null),r=['ecmwf_ifs025','icon_seamless','gfs_seamless'].map(k=>wx.m['precipitation_sum_'+k]?.[x]).filter(z=>z!=null);if(v.length>1)sp+=Math.max(...v)-Math.min(...v)>3?1:0;if(r.length>1&&Math.max(...r)>3&&Math.min(...r)<.5)sp++}
 o.conf=lead<=2&&!sp?'pewna':lead<=5&&sp<2?'dość pewna':lead<=9?'orientacyjna':'bardzo wstępna';
 if(wx.s){const x=wx.s.time.indexOf(d[0]);if(x>=0)o.w=wx.s.wave_height_max[x]}
 o.bad=o.g>=60||o.mm>=8||(d[4]==='Gozo'&&o.w>=2);return o}
function wear(o){const t=[];t.push(o.hi>=18?'T-shirt i bluza':o.hi>=14?'bluza i wiatrówka':'ciepły sweter i kurtka');if(o.g>=45)t.push('coś na głowę, bo mocno wieje');if(o.p>=50)t.push('peleryna, parasol wiatr połamie');if(o.p<30&&o.c<3)t.push('okulary i krem z filtrem');return t.join(', ')}

/* ---------- punkty ---------- */
const pts=()=>{const g=get('game',{});return Object.values(g).reduce((s,x)=>s+(x.here?10:0)+(x.task?20:0)+Object.values(x.q||{}).filter(Boolean).length*5,0)};
const mark=(id,k,v)=>{const g=get('game',{});g[id]=g[id]||{};if(k==='q'){g[id].q=g[id].q||{};if(!(v[0] in g[id].q))g[id].q[v[0]]=v[1]}else g[id][k]=v;set('game',g)};

/* ---------- GPS ---------- */
let pos=null,watch=null,told={};
const dist=(a,b)=>{const r=Math.PI/180,x=(b[1]-a[1])*r*Math.cos((a[0]+b[0])/2*r),y=(b[0]-a[0])*r;return Math.hypot(x,y)*6371};
const km=x=>x<1?Math.round(x*100)*10+' m':x.toFixed(1).replace('.',',')+' km';
function gps(){if(!navigator.geolocation){toast('Ten telefon nie udostępnia lokalizacji.');return}if(watch!==null){navigator.geolocation.clearWatch(watch);watch=null;pos=null;render();return}
 watch=navigator.geolocation.watchPosition(p=>{const first=!pos;pos=[p.coords.latitude,p.coords.longitude];meUpd(first);
  for(const id in D.P)if(!told[id]&&dist(pos,D.P[id].ll)<.15){told[id]=1;toast(`Jesteście przy: <b>${esc(D.P[id].n)}</b>. Posłuchacie?<br><button class="yel" data-play="${id}">${ic.play} Słuchaj</button> <button data-open="${id}">Otwórz</button>`,20000);break}},
 ()=>{watch=null;pos=null;toast('Brak dostępu do lokalizacji. Zezwól na nią w ustawieniach przeglądarki. Lokalizacja działa tylko na stronie z własnym adresem, nie w podglądzie.');if(tab==='map')render()},{enableHighAccuracy:true,maximumAge:15000});render()}
let map=null,me=null;
function meUpd(first){if(tab==='map'&&map&&!open){if(!me)me=L.marker(pos,{icon:L.divIcon({className:'',html:'<div class="me"></div>',iconSize:[20,20]})}).addTo(map);me.setLatLng(pos);if(first)map.setView(pos,14);near()}}
function near(){const e=$('#near');if(!e)return;e.innerHTML=pos?'<h2>Najbliżej Was</h2>'+Object.keys(D.P).map(k=>[k,dist(pos,D.P[k].ll)]).sort((a,b)=>a[1]-b[1]).slice(0,4).map(([k,d])=>`<button class="near" data-open="${k}"><span>${D.P[k].n}</span><b>${km(d)}</b></button>`).join(''):''}
function drawMap(){if(!window.L)return;map=L.map('map',{zoomControl:false,attributionControl:true}).setView([35.94,14.38],10);L.control.zoom({position:'bottomright'}).addTo(map);map.attributionControl.setPrefix('');
 L.geoJSON(D.GEO,{style:{color:'#b48a45',weight:1,fillColor:'#ecd7a8',fillOpacity:1},interactive:false}).addTo(map);
 L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© autorzy OpenStreetMap'}).addTo(map);
 const dp=mapDay<0?null:D.DNI[mapDay][5].filter(x=>x[3]).map(x=>x[3]),show=dp||Object.keys(D.P),ll=[];
 show.forEach((k,i)=>{const p=D.P[k];ll.push(p.ll);L.marker(p.ll,{icon:L.divIcon({className:'',html:`<div class="pin ${!dp&&D.DOD.includes(k)?'o':''}">${dp?i+1:''}</div>`,iconSize:[34,34],iconAnchor:[17,17]}),title:p.n}).addTo(map).bindPopup(`<b>${p.n}</b><br>${p.s}<br><button class="yel" data-open="${k}">Otwórz</button>`)});
 if(dp&&ll.length>1)L.polyline(ll,{color:'#d3222a',weight:4,dashArray:'2 9'}).addTo(map);
 if(ll.length>1)map.fitBounds(ll,{padding:[45,45],maxZoom:16});else map.setView(ll[0]||[35.94,14.38],ll.length?15:10);
 if(pos)meUpd(false);near()}

/* ---------- widoki ---------- */
const m0=malta(),t0=D.DNI.findIndex(x=>x[0]===m0.d);
let tab='plan',day=Math.max(0,t0),open=null,mapDay=t0,back=0,wday=Math.max(0,t0);
const daybar=(a,cur,all)=>`<div class="days">${all?`<button data-${a}="-1" class="${cur<0?'on':''}"><b>∗</b>całość</button>`:''}${D.DNI.map((x,i)=>`<button data-${a}="${i}" class="${i===cur?'on':''}">${x[1]}<b>${+x[0].slice(8)}</b></button>`).join('')}</div>`;
const V={
plan(){const n=malta(),d=D.DNI[day],w=dayWx(day),left=diff(D.DNI[0][0],n.d);let cur=-1;if(n.d===d[0])d[5].forEach((r,i)=>{if(r[0]<=n.t)cur=i});
 const hk=d[5].map(x=>x[3]).filter(Boolean).pop()||'mdina2';
 return `<div class="pic hero">${pic(day===7?'valletta2':hk,1280)}${eye}<div class="over"><p>${left>0?`Malta 2027, do wylotu ${left} ${left===1?'dzień':'dni'}`:'Malta 2027'}</p><h1>${d[2]}</h1><p>${d[3]}</p></div></div><div class="hull"></div>${daybar('day',day)}
 <div class="pad">${w?`<button class="box" style="width:100%;margin:0 0 18px;justify-content:flex-start;text-align:left" data-tab="wx">${W[wk(w.c)]}<span>${w.hi}°, ${wn(w.c)}, porywy ${w.g} km/h. ${w.bad?'Zajrzyjcie do planu B.':'Ubiór: '+wear(w)+'.'}</span></button>`:''}</div>
 <ol class="tl">${d[5].map((r,i)=>{const p=r[3]&&D.P[r[3]];return `<li class="${i===cur?'now':''}"><time>${r[0]}</time><div class="x">${i===cur?'<span class="tag">Teraz</span> ':i===cur+1&&cur>=0?'<span class="tag" style="background:var(--blue)">Następne</span> ':''}${p?`<div class="stop"><button class="pic" data-open="${r[3]}" aria-label="Otwórz: ${p.n}">${pic(r[3])}<span class="over"><h3>${p.n}</h3>${p.s}</span></button><div class="row"><button class="yel" data-play="${r[3]}">${ic.play} Słuchaj</button><button data-open="${r[3]}">Przewodnik</button>${ext(route(p.c),ic.go+' Prowadź')}</div></div>${r[2]?`<p class="mut">${r[2]}</p>`:''}`:`<b>${r[1]}</b>${r[2]?`<div class="mut">${r[2]}</div>`:''}`}</div></li>`}).join('')}</ol>
 <div class="pad"><div class="box"><h3>Plan B</h3>${d[6]}</div><div class="box"><h3>Zachód słońca: ${D.SUN[day]}</h3>Najładniejsze światło jest pół godziny wcześniej.</div>
 <h2>Dziennik dnia</h2><textarea id="note" data-note="${day}" placeholder="Co dziś było najlepsze? Kto się zgubił?">${esc(get('note'+day,''))}</textarea><div class="row" style="margin-top:8px"><button data-copy="1">Kopiuj dziennik całego wyjazdu</button></div><p class="mut">Notatki zapisują się tylko w tym telefonie.</p></div>`},
map(){return `${daybar('mday',mapDay,1)}<div id="map"></div><div class="pad"><div class="row" style="margin-top:12px"><button class="${watch!==null?'':'yel'}" data-gps="1">${ic.map} ${watch!==null?'Wyłącz lokalizację':'Pokaż, gdzie jesteśmy'}</button></div><p class="mut">Po włączeniu przewodnik sam się odezwie, gdy podejdziecie do atrakcji. Czerwona linia pokazuje kolejność zwiedzania, a nie drogę.</p><div id="near"></div></div>`},
wx(){const o=dayWx(wday),q=wx&&wx.a[0].current,first=new Date(Date.parse(D.DNI[0][0])-15*864e5);
 let h=q?`<div class="now-w"><p>Teraz w Mellieħie</p><div class="lt"><span class="t">${Math.round(q.temperature_2m)}°</span>${W[wk(q.weather_code)]}</div><p>${wn(q.weather_code)}, odczuwalna ${Math.round(q.apparent_temperature)}°</p><p>Wiatr ${Math.round(q.wind_speed_10m)} km/h, porywy ${Math.round(q.wind_gusts_10m)} km/h</p><p>Pobrano ${new Date(wx.at).toLocaleString('pl-PL',{day:'numeric',month:'numeric',hour:'2-digit',minute:'2-digit'})}</p></div><div class="hull"></div>`:`<div class="now-w"><h1>Pogoda</h1><p>${wxErr?'Nie udało się pobrać prognozy. Sprawdź internet i odśwież.':'Pobieram prognozę…'}</p></div><div class="hull"></div>`;
 h+=`<div class="pad"><h2>Dni wyjazdu</h2>`;
 h+=D.DNI.map((d,i)=>{const w=dayWx(i);return `<div class="wd" data-wday="${i}"><span><b>${+d[0].slice(8)}</b> ${d[1]}</span>${w?W[wk(w.c)]:'<span></span>'}<span>${d[2]}<small>${w?`deszcz ${w.p}%, porywy ${w.g} km/h${w.w!=null&&d[4]==='Gozo'?`, fala ${w.w.toFixed(1).replace('.',',')} m`:''}. Prognoza ${w.conf}.`:'zwykle ok. 15° w dzień, 9° w nocy'}</small>${w&&w.bad?'<span class="tag">Rozważcie plan B</span>':''}</span><b>${w?`${w.hi}°`:''}</b></div>`}).join('');
 if(o){const s=o.q.hourly,a=s.time.findIndex(t=>t===o.d+'T08:00');h+=`<h2>Godzina po godzinie: ${D.DNI[wday][2]}</h2><div class="hrs">${s.time.slice(a,a+13).map((t,i)=>`<div>${t.slice(11,16)}${W[wk(s.weather_code[a+i])]}<b>${Math.round(s.temperature_2m[a+i])}°</b>${s.precipitation_probability[a+i]??0}%</div>`).join('')}</div><div class="box"><h3>Jak się ubrać</h3>${wear(o)}.</div>`}
 else h+=`<div class="box"><h3>Prognoza na wyjazd</h3>Pierwszy dzień pojawi się tu około ${first.getUTCDate()}.${String(first.getUTCMonth()+1).padStart(2,'0')}, bo wcześniej prognozy są wróżeniem z fusów. Najpewniejsza jest na 2–3 dni przed.</div>`;
 h+=`<p>Porównujemy trzy modele: europejski, niemiecki i amerykański. Gdy się różnią, prognoza dostaje niższą ocenę.</p><div class="row"><button data-wxr="1">Odśwież</button>${ext('https://www.maltairport.com/weather/','Maltańska służba pogodowa')}</div><h2>Rady na lutową Maltę</h2>${D.RADY.map(([a,b])=>`<p><b>${a}.</b> ${b}</p>`).join('')}</div>`;return h},
game(){const g=get('game',{}),p=pts(),rk=p>=400?'Wielki Mistrz':p>=250?'Komandor':p>=120?'Rycerz':p>=40?'Giermek':'Nowicjusz';
 return `<div class="now-w"><p>Gra terenowa</p><div class="lt"><span class="t">${p}</span><h2 style="margin:0">${rk}</h2></div><p>Dotarcie na miejsce 10, zadanie 20, dobra odpowiedź 5 punktów.</p></div><div class="hull"></div><div class="pad">${Object.keys(D.P).map(k=>{const x=g[k]||{},s=(x.here?10:0)+(x.task?20:0)+Object.values(x.q||{}).filter(Boolean).length*5;return `<button class="near" data-open="${k}" data-to="gra"><span style="text-align:left"><b>${D.P[k].n}</b><br><span class="mut">${D.P[k].w}</span></span><b>${s}/40</b></button>`}).join('')}<p class="mut">Każdy zbiera punkty na swoim telefonie. Wieczorem przy kolacji porównujecie wyniki.</p><button data-reset="1">Wyzeruj punkty</button></div>`},
more(){const c=D.KOSZT,pk=get('pak',[]);return `<div class="pad"><h2>Na wolny czas</h2>${D.DOD.map(k=>`<div class="stop" style="margin-bottom:14px"><button class="pic" data-open="${k}">${pic(k)}<span class="over"><h3>${D.P[k].n}</h3>${D.P[k].s}</span></button></div>`).join('')}
 <h2>Co zjeść</h2><ul class="list">${D.DAN.map(([a,b])=>`<li><b>${a}</b>: ${b}</li>`).join('')}</ul>
 <h2>Bilety na cały tydzień</h2><table><tr><th>Euro</th><th>Dorosły</th><th>14–17</th><th>12</th><th>10</th></tr>${c.map(r=>`<tr>${r.map(x=>`<td>${typeof x==='number'?String(x.toFixed(2)).replace('.00','').replace('.',','):x}</td>`).join('')}</tr>`).join('')}</table><p class="mut">Cena promu dla nastolatków i zniżki w Cytadeli do sprawdzenia na miejscu, liczone ostrożnie. Podatek pobytowy: 8 € za noc od osoby 18+. Bez obiadów i trybun.</p>
 <h2>Autobusy</h2><p>Karta Explore Flex na 7 dni: 27 €. Dziecięca (4–10 lat): 7 €, bez linii TD. Kupcie je w poniedziałek 1 lutego, będą ważne do niedzieli. Aktualne godziny pokazuje aplikacja Tallinja.</p>
 <h2>Ważne numery</h2><p><b>Alarmowy:</b> <a href="tel:112">112</a></p><p><b>Biuro podróży EXIM:</b> <a href="tel:+48323492735">+48 32 349 27 35</a></p><p><b>Ubezpieczenie ERGO:</b> <a href="tel:+48583091100">+48 58 309 11 00</a></p><p>Wydatki grupy wpisujemy w Splitce.</p>
 <h2>Do spakowania</h2>${D.PAK.map((x,i)=>`<label class="ck"><input type="checkbox" data-pak="${i}" ${pk.includes(i)?'checked':''}>${x}</label>`).join('')}
 <h2>Autorzy zdjęć</h2><p class="cr mut">Wikimedia Commons, licencje na stronach zdjęć: ${Object.values(D.F).map(f=>`<a target="_blank" rel="noopener" href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(f.f)}">${esc(f.a)}</a>`).join(', ')}. Mapa: autorzy OpenStreetMap. Pogoda: Open-Meteo.</p></div>`}
};
function detail(id){const p=D.P[id],teen=get('teen',false),g=get('game',{})[id]||{},f=D.F[id];
 return `<div class="pic hero"><button class="back" data-back="1">Wróć</button>${pic(id,1280)}<div class="over"><h1>${p.n}</h1><p>${p.s}</p></div></div><div class="hull"></div>
 <dl class="facts"><div><dt>Bilet</dt><dd>${p.b}</dd></div><div><dt>Czas zwiedzania</dt><dd>${p.t}</dd></div></dl>
 <div class="pad"><div class="row" style="margin-top:16px"><button class="yel" data-play="${id}">${ic.play} Słuchaj całości</button>${ext(route(p.c),ic.go+' Prowadź','blue')}${ext(eat(p.c),ic.food+' Gdzie zjeść')}</div>
 <div class="seg"><button data-teen="0" class="${teen?'':'on'}">Pełna opowieść</button><button data-teen="1" class="${teen?'on':''}">Dla młodzieży</button></div>
 ${chapters(id).map(([t,x],i)=>`<article class="ch"><header><h3>${t}</h3><button data-play="${id}" data-i="${i}" aria-label="Słuchaj: ${t}">${ic.play}</button></header><p>${x}</p></article>`).join('')}
 <h2>Tego nie przegapcie</h2><ul class="list">${p.m.map(x=>`<li>${x}</li>`).join('')}</ul>
 <div class="box"><h3>Rada przewodnika</h3>${p.tip}</div><div class="box"><h3>Najlepsze zdjęcie</h3>${p.f}</div>
 <div class="box game" id="gra"><h3>Gra terenowa</h3><p>${p.w}</p><div class="row"><button data-here="${id}" class="${g.here?'done':''}">${g.here?'Byliśmy tu, +10':'Jesteśmy na miejscu'}</button><button data-task="${id}" class="${g.task?'done':''}">${g.task?'Zadanie zrobione, +20':'Zadanie wykonane'}</button></div></div>
 ${p.q.map(([q,o,ok],i)=>`<div class="box q"><h3>${q}</h3>${o.map((x,j)=>`<button data-q="${id}|${i}|${j===ok?1:0}" class="${g.q&&i in g.q&&j===ok?'good':''}">${x}</button>`).join('')}</div>`).join('')}
 ${f?`<p class="cr mut">Zdjęcie: ${esc(f.a)}, Wikimedia Commons</p>`:''}</div>`}
function render(){if(map){map.remove();map=null;me=null}
 app.innerHTML=open?detail(open):V[tab]();if(tab==='map'&&!open)drawMap();
 $('#nav').innerHTML=[['plan','Plan',ic.plan],['map','Mapa',ic.map],['wx','Pogoda',ic.wx],['game','Gra',ic.game],['more','Więcej',ic.more]].map(([k,n,i])=>`<button data-tab="${k}" class="${k===tab?'on':''}">${i}${n}</button>`).join('');
 document.querySelectorAll('.days .on').forEach(b=>b.parentNode.scrollLeft=b.offsetLeft-b.parentNode.clientWidth/2+30);ui()}
const keep=()=>{const y=scrollY;render();scrollTo(0,y)};
let resetArm=0;
document.addEventListener('click',e=>{const b=e.target.closest('[data-tab],[data-day],[data-mday],[data-wday],[data-open],[data-back],[data-play],[data-teen],[data-here],[data-task],[data-q],[data-gps],[data-wxr],[data-copy],[data-reset]');if(!b)return;const x=b.dataset;
 if(x.tab){tab=x.tab;open=null;render();scrollTo(0,0);loadWx()}
 else if(x.day){day=+x.day;keep()}else if(x.mday){mapDay=+x.mday;render()}else if(x.wday){wday=+x.wday;keep()}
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
document.addEventListener('input',e=>{if(e.target.dataset.note)set('note'+e.target.dataset.note,e.target.value)});
document.addEventListener('change',e=>{const i=e.target.dataset.pak;if(i===undefined)return;const d=get('pak',[]);set('pak',e.target.checked?[...d,+i]:d.filter(v=>v!==+i))});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){lock=null;if(tr&&!tr.paused)wake(true);const n=$('#note');if(document.activeElement!==n)loadWx()}});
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
V.more=()=>more0().replace('<div class="pad">','<div class="pad">'+boxInst(0));
addEventListener('beforeinstallprompt',e=>{e.preventDefault();inst=e});
addEventListener('appinstalled',()=>{set('bezinst',1);keep();toast('Gotowe, ikona jest na telefonie.')});
document.addEventListener('click',e=>{const b=e.target.closest('[data-inst]');if(!b)return;
 if(b.dataset.inst==='0'){set('bezinst',1);keep();return}
 if(inst){inst.prompt();inst=null;return}
 toast(/iPhone|iPad/.test(navigator.userAgent)?'Na iPhonie: otwórz stronę w Safari, naciśnij Udostępnij (kwadrat ze strzałką), a potem „Do ekranu początkowego”.':'Otwórz menu przeglądarki (trzy kropki) i wybierz „Zainstaluj aplikację” albo „Dodaj do ekranu głównego”.',12000)});
render();
