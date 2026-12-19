'use strict';
const $=s=>document.querySelector(s), esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const S={lang:localStorage.ayl||'en',user:null,fb:false,tab:'plan',step:0,D:{},sug:[],urgent:false,hosps:[],geo:null,map:null,rem:[],reps:[],
  P:{city:'',need:'',visit:'new',member:'',dept:null,hosp:null,checked:{},called:false,meds:[],notes:''}};
const T={en:{plan:'Plan a visit',meds:'Medicines',ja:'Jan Aushadhi',ask:'Ask & FAQ',me:'My space',out:'Sign out',in:'Sign in',up:'Create account',guest:'Continue as guest',google:'Continue with Google',name:'Full name',email:'Email',pass:'Password',next:'Continue',back:'Back',
 steps:['Your need','Department','Hospital','Documents','Visit guide','Report'],sample:'Sample data only. Confirm empanelment and eligibility on hospitals.pmjay.gov.in or helpline 14555. No diagnosis, prescribing, substitution or dosage advice. Not for emergencies: call 108 / 112.'},
 hi:{plan:'विजिट की तैयारी',meds:'दवाइयाँ',ja:'जन औषधि',ask:'प्रश्न और FAQ',me:'मेरा खाता',out:'साइन आउट',in:'साइन इन',up:'खाता बनाएं',guest:'अतिथि के रूप में जारी रखें',google:'Google से जारी रखें',name:'पूरा नाम',email:'ईमेल',pass:'पासवर्ड',next:'आगे बढ़ें',back:'पीछे',
 steps:['आपकी ज़रूरत','विभाग','अस्पताल','दस्तावेज़','विजिट गाइड','रिपोर्ट'],sample:'केवल सैंपल डेटा। पात्रता व एम्पैनलमेंट hospitals.pmjay.gov.in या हेल्पलाइन 14555 पर जांचें। कोई निदान, दवा सुझाव, बदलाव या खुराक सलाह नहीं। आपातकाल में 108 / 112 पर कॉल करें।'}};
const t=k=>T[S.lang][k]??T.en[k], pk=(o,k)=>S.lang==='hi'&&o[k+'Hi']?o[k+'Hi']:(o[k+'En']??o[k]), pe=o=>S.lang==='hi'?o.hi:o.en, X=(en,hi)=>S.lang==='hi'?hi:en;
const api=async(u,o)=>{const r=await fetch(u,{headers:{'Content-Type':'application/json'},...o}),j=await r.json();if(!r.ok)throw new Error(j.error||'Request failed');return j};
const toast=m=>{const e=$('#toast');e.textContent=m;e.className='show';clearTimeout(toast.t);toast.t=setTimeout(()=>e.className='',2800)};
const dist=(a,b,c,d)=>{const r=x=>x*Math.PI/180,h=Math.sin(r(c-a)/2)**2+Math.cos(r(a))*Math.cos(r(c))*Math.sin(r(d-b)/2)**2;return 12742*Math.asin(Math.sqrt(h))};
const speak=txt=>{if(!window.speechSynthesis)return toast('Read-aloud is not supported in this browser.');speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(txt);u.lang=S.lang==='hi'?'hi-IN':'en-IN';speechSynthesis.speak(u)};

/* ---------- Data store: Firestore (rules-compliant) or localStorage ---------- */
const fsx=()=>firebase.firestore(), col=c=>fsx().collection('users').doc(S.user.uid).collection(c), lk=c=>`ayr:${S.user.uid}:${c}`;
const ts=()=>firebase.firestore.FieldValue.serverTimestamp(), toD=v=>v&&v.toDate?v.toDate():new Date(v||Date.now());
const store={
 async list(c){if(S.fb){const q=await col(c).orderBy('createdAt','desc').get();return q.docs.map(d=>({id:d.id,...d.data()}))}return JSON.parse(localStorage[lk(c)]||'[]').sort((a,b)=>b.createdAt-a.createdAt)},
 async add(c,o){if(S.fb){const x=ts();return(await col(c).add({...o,createdAt:x,...(c==='reports'?{updatedAt:x}:{})})).id}const l=JSON.parse(localStorage[lk(c)]||'[]');const id='l'+Date.now();l.push({...o,id,createdAt:Date.now()});localStorage[lk(c)]=JSON.stringify(l);return id},
 async upd(c,id,o){if(c==='reports')o={...o,updatedAt:S.fb?ts():Date.now()};if(S.fb)return col(c).doc(id).update(o);const l=JSON.parse(localStorage[lk(c)]||'[]');Object.assign(l.find(x=>x.id===id)||{},o);localStorage[lk(c)]=JSON.stringify(l)},
 async del(c,id){if(S.fb)return col(c).doc(id).delete();localStorage[lk(c)]=JSON.stringify(JSON.parse(localStorage[lk(c)]||'[]').filter(x=>x.id!==id))}};

const ILL=`<svg class="ill" viewBox="0 0 360 220" aria-hidden="true"><circle cx="180" cy="110" r="96" fill="#fff" opacity=".08"/><path d="M30 190c10-40 40-60 70-62-6 34-30 56-70 62z" fill="#56702a" opacity=".7"/><rect x="20" y="190" width="320" height="6" rx="3" fill="#f3e3b0" opacity=".5"/><rect x="80" y="70" width="140" height="120" rx="10" fill="#f7f3e6"/><rect x="110" y="40" width="80" height="40" rx="8" fill="#e4ebd0"/><rect x="142" y="46" width="16" height="28" rx="3" fill="#a8321f"/><rect x="136" y="52" width="28" height="16" rx="3" fill="#a8321f"/><g fill="#56702a"><rect x="98" y="90" width="20" height="18" rx="3"/><rect x="140" y="90" width="20" height="18" rx="3"/><rect x="182" y="90" width="20" height="18" rx="3"/><rect x="98" y="120" width="20" height="18" rx="3"/><rect x="182" y="120" width="20" height="18" rx="3"/></g><rect x="138" y="140" width="24" height="50" rx="4" fill="#3b4f1c"/><g transform="rotate(-7 280 140)"><rect x="215" y="105" width="125" height="78" rx="10" fill="#b3841a"/><rect x="215" y="105" width="125" height="20" rx="10" fill="#8a5a00"/><circle cx="240" cy="150" r="11" fill="#f3e3b0"/><rect x="258" y="143" width="68" height="6" rx="3" fill="#f3e3b0"/><rect x="258" y="156" width="46" height="6" rx="3" fill="#f3e3b0" opacity=".7"/></g><circle cx="318" cy="92" r="18" fill="#56702a" stroke="#f7f3e6" stroke-width="4"/><path d="M309 92l7 7 13-14" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`;
const ICON={stethoscope:'🩺',heart:'❤️',droplet:'💧',bone:'🦴',scissors:'✂️',eye:'👁️',baby:'🤰',ribbon:'🎗️',brain:'🧠',ear:'👂',smile:'🧒'};
/* ---------- Auth ---------- */
async function boot(){
  S.cfg=await api('/api/config').catch(()=>({}));
  for(const n of['hospitals','departments','medicines','jan-aushadhi','faqs','checklist-rules','visit-guide'])S.D[n]=await api('/api/data/'+n);
  if(S.cfg.apiKey){
    for(const f of['app','auth','firestore'])await new Promise(r=>{const s=document.createElement('script');s.src=`https://www.gstatic.com/firebasejs/10.12.2/firebase-${f}-compat.js`;s.onload=r;document.head.appendChild(s)});
    firebase.initializeApp(S.cfg);S.fb=true;
    firebase.auth().onAuthStateChanged(async u=>{
      if(u){S.user={uid:u.uid,name:u.displayName||S.pendName||X('Guest','अतिथि'),email:u.email||'',anon:u.isAnonymous};
        try{const r=col('x').parent;const s=await r.get();if(!s.exists){const x=ts();await r.set({uid:u.uid,displayName:S.user.name.slice(0,80),email:u.email||'',role:'beneficiary',preferredLang:S.lang,createdAt:x,updatedAt:x})}}catch(e){console.warn(e)}
      }else S.user=null;render()});
  }else{try{S.user=JSON.parse(localStorage.ayuser||'null')}catch(e){}render()}
}
function authView(){const m=S.mode||'in';
 return `<div class="auth"><section class="l"><div class="logo"><i>+</i>Ayushman Visit Readiness</div>${ILL}<h1>${X('Walk into the hospital ready.','अस्पताल पूरी तैयारी से जाएँ।')}</h1>
 <ul class="feat"><li>${X('Find the right department and a PM-JAY listed hospital','सही विभाग और PM-JAY सूचीबद्ध अस्पताल खोजें')}</li><li>${X('Get a document checklist for your visit type','अपनी विजिट के अनुसार दस्तावेज़ सूची पाएं')}</li><li>${X('Compare branded vs Jan Aushadhi generic prices','ब्रांडेड और जन औषधि जेनेरिक दाम तुलना')}</li><li>${X('Print a one-page readiness report','एक पेज की तैयारी रिपोर्ट प्रिंट करें')}</li></ul>
 <div class="row"><button class="chip" onclick="setLang('${S.lang==='en'?'hi':'en'}')">${S.lang==='en'?'हिंदी':'English'}</button></div></section>
 <section class="r"><form onsubmit="return doAuth(event,'${m}')"><div class="tabs"><button type="button" class="${m==='in'?'on':''}" onclick="S.mode='in';render()">${t('in')}</button><button type="button" class="${m==='up'?'on':''}" onclick="S.mode='up';render()">${t('up')}</button></div>
 ${m==='up'?`<label for="an">${t('name')}</label><input id="an" required maxlength="80" autocomplete="name">`:''}
 <label for="ae">${t('email')}</label><input id="ae" type="email" required autocomplete="email"><label for="ap">${t('pass')}</label><input id="ap" type="password" minlength="6" required autocomplete="${m==='up'?'new':'current'}-password">
 <p id="aerr" class="mu" style="color:var(--rd)"></p><button class="btn" style="width:100%">${t(m)}</button>
 ${S.fb?`<button type="button" class="btn alt" style="width:100%;margin-top:.6rem" onclick="googleIn()">${t('google')}</button>`:''}
 <p class="mu" style="margin-top:1rem">${S.fb?'Firebase Auth + Firestore':X('Local demo accounts (add Firebase keys in .env for cloud sync)','लोकल डेमो खाते (क्लाउड सिंक के लिए .env में Firebase कुंजी जोड़ें)')}</p></form></section></div>`}
window.doAuth=async(e,m)=>{e.preventDefault();const em=$('#ae').value.trim(),pw=$('#ap').value,nm=$('#an')?.value.trim();$('#aerr').textContent='';
 try{if(S.fb){S.pendName=nm;const a=firebase.auth();if(m==='up'){const c=await a.createUserWithEmailAndPassword(em,pw);await c.user.updateProfile({displayName:nm});S.user.name=nm}else await a.signInWithEmailAndPassword(em,pw)}
 else{const r=await api('/api/auth/'+(m==='up'?'register':'login'),{method:'POST',body:JSON.stringify({name:nm,email:em,password:pw})});S.user=r.user;localStorage.ayuser=JSON.stringify(r.user);render()}}
 catch(x){$('#aerr').textContent=x.message.replace('Firebase: ','')}};
window.googleIn=()=>firebase.auth().signInWithPopup(new firebase.auth.GoogleAuthProvider()).catch(x=>$('#aerr').textContent=x.message);
window.signOut=()=>{if(S.fb)firebase.auth().signOut();else{localStorage.removeItem('ayuser');S.user=null;render()}};
window.setLang=l=>{S.lang=l;localStorage.ayl=l;document.documentElement.lang=l;render()};


/* ---------- Auto location ---------- */
function locBar(){const st=S.locState,n=S.near,ok=st==='ok',inR=ok&&n.d<=100;
 const msg=ok?`${X('You are in','आप यहाँ हैं')}: <b>${esc(S.place||X('your area','आपका क्षेत्र'))}</b>. `+(inR?`${X('Showing hospitals near','अस्पताल दिखा रहे हैं:')} <b>${esc(n.c)}</b>.`:`${X('No sample hospitals within 100 km. Nearest covered city is','100 किमी में कोई सैंपल अस्पताल नहीं। निकटतम शहर:')} <b>${esc(n.c)}</b> (${Math.round(n.d)} km). ${X('Choose a city to continue.','आगे बढ़ने के लिए शहर चुनें।')}`):st==='denied'?X('Location is off. Allow access or choose a city.','लोकेशन बंद है। अनुमति दें या शहर चुनें।'):X('Detecting your location…','आपका स्थान खोज रहे हैं…');
 return `<div class="loc ${inR?'ok':''}">📍 <span>${msg}</span><button class="btn sm alt" onclick="detectLoc(1)">${X('Detect again','फिर खोजें')}</button></div>`}
window.detectLoc=manual=>{
  if(!navigator.geolocation){S.locState='denied';return}
  S.locState='busy';
  navigator.geolocation.getCurrentPosition(async p=>{
    S.geo={lat:p.coords.latitude,lng:p.coords.longitude};let b=null;
    for(const h of S.D.hospitals){const d=dist(S.geo.lat,S.geo.lng,h.lat,h.lng);if(!b||d<b.d)b={d,c:h.city}}
    S.near=b;S.place='';
    try{const ac=new AbortController();setTimeout(()=>ac.abort(),5000);
      const j=await(await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=12&lat=${S.geo.lat}&lon=${S.geo.lng}&accept-language=${S.lang==='hi'?'hi':'en'}`,{signal:ac.signal})).json();
      const a=j.address||{};S.place=[a.suburb||a.village||a.town||a.city||a.county,a.state].filter(Boolean).join(', ')}catch(e){}
    S.locState='ok';
    if(b.d<=100){S.P.city=b.c;S.jc=b.c}else{S.P.city='';S.jc=null}
    if($('#n'))S.P.need=$('#n').value;if($('#m'))S.P.member=$('#m').value;
    if(S.step===2&&S.P.dept&&S.P.city)await loadH();render();if(manual)toast(X('Location updated','स्थान अपडेट हुआ'));
  },()=>{S.locState='denied';if(S.user)render()},{timeout:10000,maximumAge:600000});
};

/* ---------- Shell ---------- */
function render(){
  if(S.map){S.map.remove();S.map=null}
  if(!S.user){$('#root').innerHTML=authView();return}
  if(!S.locTried){S.locTried=1;detectLoc()}
  const tabs=['plan','meds','ja','ask','me'];
  $('#root').innerHTML=`<header class="top"><div class="bar"><div class="logo"><i>+</i>Ayushman Readiness</div><nav>${tabs.map(k=>`<a tabindex="0" class="${S.tab===k?'on':''}" onclick="S.tab='${k}';render()">${t(k)}${k==='me'?BADGE:''}</a>`).join('')}</nav>
  <button class="chip" onclick="setLang('${S.lang==='en'?'hi':'en'}')">${S.lang==='en'?'हिंदी':'English'}</button><button class="chip" onclick="signOut()">${esc(S.user.name.split(' ')[0])} · ${t('out')}</button></div></header>
  <main id="view"></main><footer>${t('sample')}</footer>`;
  ({plan:vPlan,meds:vMeds,ja:vJA,ask:vAsk,me:vMe})[S.tab]();if(Date.now()-(S.lastChk||0)>15000)checkDue();
}
const mapInit=pts=>{if(!window.L||!$('#map'))return;S.map=L.map('map').setView([pts[0].lat,pts[0].lng],12);if(S.geo)L.circleMarker([S.geo.lat,S.geo.lng],{radius:9,color:'#a8321f',fillOpacity:.6}).addTo(S.map).bindPopup(X('You are here','आप यहाँ हैं'));L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© OpenStreetMap'}).addTo(S.map);
  const g=pts.map(p=>L.marker([p.lat,p.lng]).addTo(S.map).bindPopup(`<b>${esc(p.n)}</b><br>${esc(p.s||'')}<br><a target=_blank rel=noopener href="https://www.openstreetmap.org/directions?to=${p.lat},${p.lng}">${X('Directions','रास्ता')}</a>`));if(pts.length>1)S.map.fitBounds(L.featureGroup(g).getBounds().pad(.2))};
const cities=()=>[...new Set(S.D.hospitals.map(h=>h.city))].sort();
const cityOpts=v=>cities().map(c=>`<option ${c===v?'selected':''}>${c}</option>`).join('');

/* ---------- Plan wizard ---------- */
const score=()=>{const it=cl(),req=it.filter(i=>i.required),opt=it.filter(i=>!i.required),f=a=>a.length?a.filter(i=>S.P.checked[i.id]).length/a.length:1;
  return Math.round(f(req)*65+f(opt)*10+(S.P.hosp?(S.P.hosp.status==='verified'?15:(S.P.called?15:0)):0)+(S.P.meds.length?10:5))};
const cl=()=>S.D['checklist-rules'][S.P.visit].items;
function vPlan(){const st=S.step,P=S.P;
 const path=`<div class="path" role="tablist">${t('steps').map((n,i)=>`<button class="${i<st?'done':i===st?'cur':''}" ${i>st?'disabled':''} onclick="S.step=${i};render()">${n}</button>`).join('')}</div>`;
 let b='';
 if(st===0)b=`<div class="hero">${ILL}<h1>${X('Prepare for your hospital visit','अपनी अस्पताल विजिट की तैयारी करें')}</h1><p>${X('Tell us what care you need. We suggest a department, shortlist PM-JAY hospitals and build your checklist.','बताइए कौन सी सेवा चाहिए। हम विभाग सुझाएंगे, PM-JAY अस्पताल दिखाएंगे और सूची बनाएंगे।')}</p><div class="stats"><div><b>${S.D.hospitals.length}</b>${X('hospitals','अस्पताल')}</div><div><b>${cities().length}</b>${X('cities','शहर')}</div><div><b>${S.D.medicines.length}</b>${X('medicines','दवाइयाँ')}</div><div><b>${S.D['jan-aushadhi'].length}</b>${X('Jan Aushadhi','जन औषधि')}</div></div></div>
  ${locBar()}<div class="card"><label for="c">${X('Your city','आपका शहर')}</label><select id="c"><option value="">${X('Select city','शहर चुनें')}</option>${cityOpts(P.city)}</select>
  <label for="n">${X('What care do you need? (e.g. knee pain, cataract, sugar check-up)','आपको क्या इलाज चाहिए? (जैसे घुटना दर्द, मोतियाबिंद, शुगर जांच)')}</label><textarea id="n" rows="2" maxlength="200">${esc(P.need)}</textarea>
  <label>${X('Visit type','विजिट का प्रकार')}</label><div class="grid">${Object.values(S.D['checklist-rules']).map(v=>`<label class="ck ${P.visit===v.id?'on':''}" style="margin:0"><input type="radio" name="vt" value="${v.id}" ${P.visit===v.id?'checked':''}><span><b>${pk(v,'label')}</b><br><span class="mu">${pk(v,'desc')}</span></span></label>`).join('')}</div>
  <label for="m">${X('For whom? (optional)','किसके लिए? (वैकल्पिक)')}</label><input id="m" maxlength="60" value="${esc(P.member)}">
  <div class="row" style="margin-top:1rem"><button class="btn" onclick="s0()">${t('next')}</button><button class="btn alt" onclick="S.step=1;S.sug=[];render()">${X('Browse all departments','सभी विभाग देखें')}</button></div></div>`;
 if(st===1)b=`${S.urgent?`<div class="alert"><b>${X('This may be an emergency.','यह आपातकाल हो सकता है।')}</b> ${X('Do not wait for an appointment. Call 108 or 112 now, or go to the nearest emergency department.','अपॉइंटमेंट का इंतज़ार न करें। अभी 108 या 112 पर कॉल करें या निकटतम आपातकालीन विभाग जाएँ।')}</div>`:''}
  <h2>${S.sug.length?X('Suggested for you','आपके लिए सुझाव'):X('Choose a department','विभाग चुनें')}</h2><div class="grid">${S.D.departments.sort((a,b)=>S.sug.includes(b.id)-S.sug.includes(a.id)).map(d=>`<div class="card dept"><div class="ico">${ICON[d.icon]||'🏥'}</div><h3>${pk(d,'name')}</h3><p class="mu">${pk(d,'desc')}</p>${S.sug.includes(d.id)?`<span class="badge b-ok">${X('Best match','सबसे उपयुक्त')}</span> `:''}<button class="btn sm" onclick="pickDept('${d.id}')">${X('Select','चुनें')}</button></div>`).join('')}</div>${nav()}`;
 if(st===2)b=`<div class="row sp"><h2>${X('Hospitals in','अस्पताल:')} ${esc(P.city)} · ${pk(P.dept,'name')}</h2><button class="btn alt sm" onclick="geo()">${X('Sort by my location','मेरे नज़दीक')}</button></div><div id="map"></div>
  ${S.hosps.length?`<div class="grid">${S.hosps.map(h=>`<div class="card"><h3>${esc(pk(h,'name'))}</h3><p class="mu">${esc(h.area)} · ${h.type}${h.distanceKm!=null?` · ${h.distanceKm} km`:''}</p>
  <span class="badge ${h.status==='verified'?'b-ok':'b-cf'}">${esc(pk(h,'statusLabel'))}</span><p class="mu">${esc(h.sourceNote)}</p>
  <p>🏥 ${X('Ayushman desk','आयुष्मान डेस्क')}: ${h.ayushmanDesk?esc(h.deskLocation):X('Not listed','सूचीबद्ध नहीं')}<br>🕘 ${esc(h.opdHours)}<br>📞 <a href="tel:${h.phone}">${h.phone}</a></p><button class="btn sm" onclick="pickHosp('${h.id}')">${X('Choose this hospital','यह अस्पताल चुनें')}</button></div>`).join('')}</div>`:`<div class="card">${X('No sample hospital offers this department in this city. Try another city or department.','इस शहर में इस विभाग का कोई सैंपल अस्पताल नहीं है। दूसरा शहर या विभाग चुनें।')}</div>`}${nav()}`;
 if(st===3){const it=cl(),d=it.filter(i=>P.checked[i.id]).length,h=P.hosp;
  b=`<div class="card"><div class="row sp"><h2>${pk(S.D['checklist-rules'][P.visit],'label')}</h2><button class="btn alt sm" onclick="speak(cl().map(i=>pe(i)).join('. '))">🔊 ${X('Read aloud','सुनें')}</button></div>
  <div class="bar2"><b style="width:${d/it.length*100}%"></b></div><p class="mu">${d}/${it.length} ${X('ready','तैयार')}</p>
  ${h.status!=='verified'?`<label class="ck ${P.called?'on':''}"><input type="checkbox" ${P.called?'checked':''} onchange="S.P.called=this.checked;render()"><span><b>${X('I called the hospital and confirmed empanelment','मैंने अस्पताल को कॉल कर एम्पैनलमेंट की पुष्टि की')}</b><br><span class="mu">${h.phone}</span></span></label>`:''}
  ${it.map(i=>`<label class="ck ${P.checked[i.id]?'on':''}"><input type="checkbox" ${P.checked[i.id]?'checked':''} onchange="S.P.checked['${i.id}']=this.checked;render()"><span><b>${esc(pe(i))}</b> <span class="badge ${i.required?'b-rq':'b-ok'}">${i.required?X('Required','अनिवार्य'):X('Helpful','सहायक')}</span><br><span class="mu">💡 ${esc(pk(i,'tip'))}</span></span></label>`).join('')}</div>${nav()}`}
 if(st===4)b=`<div class="tl">${S.D['visit-guide'].map(g=>`<div class="card" data-n="${g.step}"><div class="row sp"><h3>${pk(g,'title')}</h3><span class="badge b-cf">⏱ ${pk(g,'duration')}</span></div><p>${pk(g,'summary')}</p><ul>${pk(g,'actions').map(a=>`<li>${esc(a)}</li>`).join('')}</ul><p class="q">${S.lang==='hi'?g.askHi:g.askEn}</p><button class="btn alt sm" onclick="speak(${esc(JSON.stringify(pk(g,'summary')+' '+pk(g,'actions').join('. ')))})">🔊 ${X('Read aloud','सुनें')}</button></div>`).join('')}</div>${nav()}`;
 if(st===5)b=vReport();
 $('#view').innerHTML=path+b;
 if(st===2&&S.hosps.length)mapInit(S.hosps.map(h=>({lat:h.lat,lng:h.lng,n:pk(h,'name'),s:pk(h,'statusLabel')})));
}
const nav=(next=true)=>`<div class="row noprint" style="margin-top:1rem"><button class="btn alt" onclick="S.step--;render()">${t('back')}</button>${next&&S.step>2&&S.step<5||(S.step===2&&S.P.hosp)?`<button class="btn" onclick="S.step++;render()">${t('next')}</button>`:''}</div>`;
window.s0=async()=>{const P=S.P;P.city=$('#c').value;if(!P.city)return toast(X('Please choose your city.','कृपया अपना शहर चुनें।'));P.need=$('#n').value.trim();P.visit=document.querySelector('input[name=vt]:checked').value;P.member=$('#m').value.trim();
 try{const r=await api('/api/suggest?q='+encodeURIComponent(P.need));S.sug=r.ids;S.urgent=r.urgent}catch(e){S.sug=[]}S.step=1;render()};
window.pickDept=async id=>{S.P.dept=S.D.departments.find(d=>d.id===id);await loadH();S.step=2;render()};
async function loadH(){const g=S.geo?`&lat=${S.geo.lat}&lng=${S.geo.lng}`:'';S.hosps=await api(`/api/hospitals?city=${encodeURIComponent(S.P.city)}&dept=${S.P.dept.id}${g}`)}
window.geo=()=>navigator.geolocation?navigator.geolocation.getCurrentPosition(async p=>{S.geo={lat:p.coords.latitude,lng:p.coords.longitude};await loadH();render()},()=>toast(X('Location permission denied.','लोकेशन की अनुमति नहीं मिली।'))):toast('Not supported');
window.pickHosp=id=>{S.P.hosp=S.hosps.find(h=>h.id===id);S.P.called=false;S.step=3;render()};

function vReport(){const P=S.P,it=cl(),sc=score(),d=it.filter(i=>P.checked[i.id]).length,ref='AVR-'+new Date().toISOString().slice(2,10).replace(/-/g,'')+'-'+(P.hosp.id.slice(-2)+P.dept.id.slice(0,2)).toUpperCase();
 return `<div class="row noprint"><button class="btn" onclick="saveRep('${ref}')">💾 ${X('Save report','रिपोर्ट सहेजें')}</button><button class="btn alt" onclick="print()">🖨 ${X('Print / save PDF','प्रिंट / PDF')}</button><input id="rdt" type="datetime-local" value="${defDue()}" aria-label="Reminder time" style="width:auto"><button class="btn alt" onclick="addRem()">⏰ ${X('Remind me to pack documents','दस्तावेज़ रिमाइंडर')}</button><button class="btn alt" onclick="newPlan()">＋ ${X('New visit plan','नया प्लान')}</button></div>
 <div class="card noprint" style="margin-top:1rem"><label>${X('Medicines to ask the doctor about','डॉक्टर से पूछने वाली दवाइयाँ')}</label><div class="row"><select id="ms"><option value="">—</option>${S.D.medicines.map(m=>`<option>${esc(m.salt)}</option>`).join('')}</select><button class="btn sm" onclick="addMed($('#ms').value)">${X('Add','जोड़ें')}</button></div>
 <label for="nt">${X('Notes / questions for the doctor','डॉक्टर के लिए नोट्स / प्रश्न')}</label><textarea id="nt" rows="2" maxlength="500" onchange="S.P.notes=this.value">${esc(P.notes)}</textarea></div>
 <article class="card sheet" style="border:2px solid var(--ol)"><div class="row sp"><div><h2>${X('Visit Readiness Report','विजिट तैयारी रिपोर्ट')}</h2><p class="mu">${ref} · ${new Date().toLocaleDateString(S.lang==='hi'?'hi-IN':'en-IN')}${P.member?' · '+esc(P.member):''}</p></div><div class="score" style="--p:${sc}"><span>${sc}%</span></div></div>
 <p><b>${esc(pk(P.hosp,'name'))}</b> <span class="badge ${P.hosp.status==='verified'?'b-ok':'b-cf'}">${esc(pk(P.hosp,'statusLabel'))}</span><br>${esc(P.hosp.area)} · ${pk(P.dept,'name')} · ${pk(S.D['checklist-rules'][P.visit],'label')}<br>🏥 ${esc(P.hosp.deskLocation)} · 🕘 ${esc(P.hosp.opdHours)} · 📞 ${P.hosp.phone}</p>
 <h3>${X('Documents','दस्तावेज़')} (${d}/${it.length})</h3><ul style="list-style:none;padding:0">${it.map(i=>`<li>${P.checked[i.id]?'☑':'☐'} ${esc(pe(i))}${i.required?' *':''}</li>`).join('')}</ul>
 <h3>${X('Medicines to discuss','दवाइयाँ (चर्चा हेतु)')}</h3>${P.meds.length?`<ul>${P.meds.map((m,i)=>`<li>${esc(m)} <a class="noprint" onclick="S.P.meds.splice(${i},1);render()" style="cursor:pointer;color:var(--rd)">✕</a></li>`).join('')}</ul>`:'<p class="mu">—</p>'}
 <h3>${X('Next steps','अगले कदम')}</h3><ol><li>${X('Ayushman Mitra desk: verify eligibility and ask about pre-authorization.','आयुष्मान मित्र डेस्क पर पात्रता और प्री-ऑथराइजेशन पूछें।')}</li><li>${X('Ask the doctor about the follow-up date and any generic option. Never switch medicines yourself.','फॉलो-अप तारीख और जेनेरिक विकल्प पूछें। दवा स्वयं न बदलें।')}</li><li>${X('Helpline 14555 · Emergency 108 / 112','हेल्पलाइन 14555 · आपातकाल 108 / 112')}</li></ol>${P.notes?`<h3>${X('Notes','नोट्स')}</h3><p>${esc(P.notes)}</p>`:''}
 <p class="note">${t('sample')}</p></article>${nav(false)}`}
window.addMed=v=>{if(v&&!S.P.meds.includes(v)){S.P.meds.push(v);toast(X('Added to report','रिपोर्ट में जोड़ा'));if(S.step===5)render()}};
window.saveRep=async ref=>{const P=S.P,it=cl(),o={ownerId:S.user.uid,refCode:ref,city:P.city,careNeed:(P.need||'-').slice(0,200),departmentId:P.dept.id,departmentName:P.dept.nameEn,visitType:P.visit,hospitalId:P.hosp.id,hospitalName:P.hosp.name.slice(0,120),hospitalStatus:P.hosp.status==='verified'?'verified':'confirm',
  checklistCompleted:it.filter(i=>P.checked[i.id]).length,checklistTotal:it.length,checkedDocIds:Object.keys(P.checked).filter(k=>P.checked[k]).slice(0,40),medicines:P.meds.slice(0,30),readinessScore:score()};
 if(P.member)o.memberName=P.member.slice(0,60);if(P.notes)o.notes=P.notes.slice(0,500);
 try{if(P.repId){const u={...o};delete u.ownerId;await store.upd('reports',P.repId,u)}else P.repId=await store.add('reports',o);
  S.hl=S.openRep=P.repId;S.tab='me';toast(X('Report saved to My space','रिपोर्ट My space में सहेजी गई'));render()}catch(e){toast(e.message)}};
window.addRem=async()=>{const v=($('#rdt')||{}).value||defDue(),it=cl(),left=it.filter(i=>!S.P.checked[i.id]).length;
 try{await store.add('reminders',{title:(X('Pack documents for ','दस्तावेज़ रखें: ')+S.P.hosp.name).slice(0,120),category:'document',dueDate:v,notes:(left+X(' of ',' / ')+it.length+X(' documents still to arrange',' दस्तावेज़ बाकी')).slice(0,300),completed:false});toast(X('Reminder set for ','रिमाइंडर सेट: ')+fmtDue({dueDate:v}))}catch(e){toast(e.message)}};

/* ---------- Medicines + OCR ---------- */
function vMeds(){$('#view').innerHTML=`<h1>${X('Medicine price awareness','दवा मूल्य जागरूकता')}</h1><div class="note">${X('Indicative sample prices. Never switch medicines on your own; ask your doctor or pharmacist.','सांकेतिक सैंपल दाम। दवा स्वयं न बदलें; डॉक्टर या फार्मासिस्ट से पूछें।')}</div>
 <div class="card" style="margin-top:1rem"><label for="q">${X('Search medicine or condition','दवा या बीमारी खोजें')}</label><input id="q" oninput="listMeds()" placeholder="Metformin, BP, thyroid…">
 <label for="ocr">${X('Scan a prescription photo (text is read on your device; review it yourself)','पर्ची की फोटो स्कैन करें (टेक्स्ट आपके डिवाइस पर पढ़ा जाता है; स्वयं जांचें)')}</label><input id="ocr" type="file" accept="image/*" onchange="doOcr(this.files[0])"><pre id="ot" style="white-space:pre-wrap"></pre></div><div id="ml" class="grid"></div>`;listMeds()}
window.listMeds=(hl='')=>{const q=(hl||$('#q').value).toLowerCase().trim();
 $('#ml').innerHTML=S.D.medicines.filter(m=>!q||(m.salt+m.category+m.categoryHi+m.brandedExample).toLowerCase().includes(q)).map(m=>{const sv=Math.round((1-m.genericPrice/m.brandedPrice)*100);
 return `<div class="card"><h3>${esc(m.salt)}</h3><span class="badge b-ok">${esc(pk(m,'category'))}</span><p class="price">${esc(m.brandedExample)}: <s>₹${m.brandedPrice}</s><br>${esc(m.genericExample)}: <b>₹${m.genericPrice}</b></p><div class="bar2"><b style="width:${sv}%"></b></div><p class="save">${X('Indicative saving','अनुमानित बचत')} ${sv}%</p><p class="mu">${esc(m.source)}</p><button class="btn sm alt" onclick="addMed('${m.salt.replace(/'/g,"\\'")}')">${X('Add to report','रिपोर्ट में जोड़ें')}</button></div>`}).join('')||`<p>${X('No match.','कोई परिणाम नहीं।')}</p>`};
window.doOcr=async f=>{if(!f||!window.Tesseract)return;toast(X('Reading prescription…','पर्ची पढ़ रहे हैं…'));const r=await Tesseract.recognize(f,'eng');const tx=r.data.text.trim();$('#ot').textContent=tx;
 const hit=S.D.medicines.filter(m=>tx.toLowerCase().includes(m.salt.split(' ')[0].toLowerCase()));$('#ot').insertAdjacentHTML('afterend',`<p><b>${X('Possible matches (verify with your prescription):','संभावित मिलान (पर्ची से मिलाएं):')}</b> ${hit.map(m=>`<a style="cursor:pointer;color:var(--ol)" onclick="listMeds('${m.salt.split(' ')[0]}');$('#q').value='${m.salt.split(' ')[0]}'">${m.salt.split(' ')[0]}</a>`).join(', ')||'—'}</p>`)};

/* ---------- Jan Aushadhi ---------- */
function vJA(){const c=S.jc||cities()[0];$('#view').innerHTML=`<h1>${X('Jan Aushadhi outlet finder','जन औषधि केंद्र खोजें')}</h1>${locBar()}<div class="card row"><select id="jc" style="max-width:260px" onchange="S.jc=this.value;vJA()">${cityOpts(c)}</select><button class="btn alt" onclick="jaNear()">📍 ${X('Nearest to me','मेरे नज़दीक')}</button></div><div id="map"></div><div class="grid" id="jl"></div>`;jaList(S.D['jan-aushadhi'].filter(j=>j.city===c).map(j=>({...j,km:S.geo?dist(S.geo.lat,S.geo.lng,j.lat,j.lng):null})).sort((a,b)=>(a.km??0)-(b.km??0)))}
function jaList(l){if(!l.length)return;$('#jl').innerHTML=l.map(j=>`<div class="card"><h3>${esc(j.name)}</h3><p>${esc(j.address)}${j.km!=null?` · <b>${j.km.toFixed(1)} km</b>`:''}<br>🕘 ${esc(j.hours)} · 📞 <a href="tel:${j.phone}">${j.phone}</a></p><p class="mu">${esc(j.stockNote)}</p><a class="btn sm" target="_blank" rel="noopener" href="https://www.openstreetmap.org/directions?to=${j.lat},${j.lng}">${X('Directions','रास्ता')}</a></div>`).join('');mapInit(l.map(j=>({lat:j.lat,lng:j.lng,n:j.name,s:j.hours})))}
window.jaNear=()=>navigator.geolocation?navigator.geolocation.getCurrentPosition(p=>{if(S.map){S.map.remove();S.map=null}const l=S.D['jan-aushadhi'].map(j=>({...j,km:dist(p.coords.latitude,p.coords.longitude,j.lat,j.lng)})).sort((a,b)=>a.km-b.km).slice(0,5);jaList(l)},()=>toast(X('Location permission denied.','लोकेशन की अनुमति नहीं मिली।'))):0;

/* ---------- Ask & FAQ ---------- */
function vAsk(){$('#view').innerHTML=`<h1>${X('Ask about PM-JAY','PM-JAY के बारे में पूछें')}</h1><div class="card"><div class="row"><input id="aq" style="flex:1;min-width:200px" maxlength="400" placeholder="${X('e.g. Which documents do I need for surgery?','जैसे: सर्जरी के लिए कौन से दस्तावेज़ चाहिए?')}" onkeydown="if(event.key==='Enter')askQ()"><button class="btn" onclick="askQ()">${X('Ask','पूछें')}</button></div><div id="aa" aria-live="polite"></div><p class="mu">${S.cfg.llm?'AI (Groq) + curated FAQ':X('Curated FAQ answers','चुने हुए FAQ उत्तर')}. ${X('General information only.','केवल सामान्य जानकारी।')}</p></div>
 <h2>FAQ</h2>${S.D.faqs.map(f=>`<details><summary>${esc(pk(f,'q'))}</summary><p>${esc(pk(f,'a'))}</p></details>`).join('')}`}
window.askQ=async()=>{const q=$('#aq').value.trim();if(!q)return;$('#aa').innerHTML='<p class="mu">…</p>';try{const r=await api('/api/ask',{method:'POST',body:JSON.stringify({question:q,lang:S.lang})});$('#aa').innerHTML=`<div class="note" style="margin-top:.8rem">${esc(r.answer)}<br><span class="mu">${r.source}</span> <button class="btn alt sm" onclick="speak(${esc(JSON.stringify(r.answer))})">🔊</button></div>`}catch(e){$('#aa').textContent=e.message}};

/* ---------- My space ---------- */
const BADGE='<span id="rbadge" hidden style="background:#a8321f;color:#fff;border-radius:99px;padding:0 .45rem;margin-left:.35rem;font-size:.75rem"></span>';
const defDue=()=>{const d=new Date(Date.now()+36e5);d.setMinutes(d.getMinutes()-d.getTimezoneOffset());return d.toISOString().slice(0,16)};
const dueMs=r=>{const v=String(r.dueDate||'');return new Date(v.length<=10?v+'T09:00':v).getTime()};
const remState=r=>r.completed?'done':dueMs(r)<Date.now()?'over':dueMs(r)-Date.now()<864e5?'soon':'up';
const fmtDue=r=>{const v=String(r.dueDate||'');return new Date(v.length<=10?v+'T09:00':v).toLocaleString(S.lang==='hi'?'hi-IN':'en-IN',v.length<=10?{dateStyle:'medium'}:{dateStyle:'medium',timeStyle:'short'})};
const calUrl=r=>{const a=new Date(dueMs(r)),e=new Date(+a+36e5),f=d=>d.toISOString().replace(/[-:]|\.\d{3}/g,'');return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent(r.title)+'&dates='+f(a)+'/'+f(e)};
const catName=c=>({document:X('Documents','दस्तावेज़'),appointment:X('Appointment','अपॉइंटमेंट'),hospital_call:X('Hospital call','अस्पताल कॉल'),medicine:X('Medicine','दवा')})[c]||c;
async function checkDue(){
  if(!S.user)return;S.lastChk=Date.now();let l=[];try{l=await store.list('reminders')}catch(e){return}
  const due=l.filter(r=>!r.completed&&dueMs(r)<=Date.now()),seen=JSON.parse(sessionStorage.ayseen||'[]');
  due.filter(r=>!seen.includes(r.id)).forEach(r=>{toast('⏰ '+r.title);try{if(Notification.permission==='granted')new Notification('Ayushman Readiness',{body:r.title})}catch(e){}seen.push(r.id)});
  sessionStorage.ayseen=JSON.stringify(seen);const b=$('#rbadge');if(b){b.textContent=due.length||'';b.hidden=!due.length}
}
setInterval(checkDue,30000);
window.enableNotif=()=>Notification.requestPermission().then(()=>vMe());
const dtf=x=>(x&&x.toDate?x.toDate():new Date(x||Date.now())).toLocaleDateString(S.lang==='hi'?'hi-IN':'en-IN');
function repCard(r){
  const open=S.openRep===r.id,rule=S.D['checklist-rules'][r.visitType]||{items:[]},h=S.D.hospitals.find(x=>x.id===r.hospitalId)||{},md=r.medicines||[],ck=r.checkedDocIds||[];
  return `<div class="card ${open?'sheet':'noprint'}" ${S.hl===r.id?'style="outline:3px solid var(--go)"':''}>
  <div class="row sp"><b>${esc(r.hospitalName)}</b><span class="score" style="--p:${r.readinessScore};width:56px;height:56px;font-size:.95rem"><span style="width:42px;height:42px">${r.readinessScore}</span></span></div>
  <p class="mu">${esc(r.departmentName)} · ${esc(r.refCode)} · ${dtf(r.createdAt)}${r.memberName?' · '+esc(r.memberName):''}<br>${r.checklistCompleted}/${r.checklistTotal} ${X('documents ready','दस्तावेज़ तैयार')}${md.length?' · '+md.length+' '+X('medicines','दवाइयाँ'):''}</p>
  ${open?`<h3>${X('Documents','दस्तावेज़')}</h3><ul style="list-style:none;padding:0">${rule.items.map(i=>`<li>${ck.includes(i.id)?'☑':'☐'} ${esc(pe(i))}</li>`).join('')}</ul>${md.length?`<h3>${X('Medicines to discuss','दवाइयाँ (चर्चा हेतु)')}</h3><ul>${md.map(m=>`<li>${esc(m)}</li>`).join('')}</ul>`:''}${r.notes?`<h3>${X('Notes','नोट्स')}</h3><p>${esc(r.notes)}</p>`:''}${h.phone?`<p>🏥 ${esc(h.deskLocation||'')} · 🕘 ${esc(h.opdHours||'')} · 📞 ${h.phone}</p>`:''}<p class="note">${t('sample')}</p>`:''}
  <div class="row noprint"><button class="btn sm" onclick="toggleRep('${r.id}')">${open?X('Hide','छुपाएँ'):X('View','देखें')}</button>${open?`<button class="btn alt sm" onclick="print()">🖨 ${X('Print','प्रिंट')}</button>`:''}<button class="btn danger sm" onclick="delItem('reports','${r.id}')">${X('Delete','हटाएं')}</button></div></div>`}
function rItem(r){
  const lab={done:['b-ok',X('Done','पूरा')],over:['b-rq',X('Overdue','देर हो गई')],soon:['b-cf',X('Due soon','जल्द')],up:['b-ok',X('Upcoming','आगामी')]}[remState(r)];
  return `<div class="ck ${r.completed?'on':''}" style="cursor:default"><input type="checkbox" aria-label="${X('Mark done','पूरा करें')}" ${r.completed?'checked':''} onchange="togRem('${r.id}',this.checked)"><span style="flex:1"><b style="${r.completed?'text-decoration:line-through':''}">${esc(r.title)}</b><br><span class="mu">⏰ ${esc(fmtDue(r))} · ${catName(r.category)}</span> <span class="badge ${lab[0]}">${lab[1]}</span>${r.notes?`<br><span class="mu">${esc(r.notes)}</span>`:''}</span><span style="display:flex;flex-direction:column;gap:.3rem"><a class="btn alt sm" target="_blank" rel="noopener" title="Google Calendar" href="${calUrl(r)}">📅</a><button class="btn danger sm" aria-label="${X('Delete','हटाएं')}" onclick="delItem('reminders','${r.id}')">✕</button></span></div>`}
async function vMe(){
  $('#view').innerHTML='<p>…</p>';let reps=[],rem=[];
  try{[reps,rem]=await Promise.all([store.list('reports'),store.list('reminders')])}catch(e){toast(e.message)}
  rem.sort((a,b)=>(!!a.completed-!!b.completed)||dueMs(a)-dueMs(b));
  const f=S.rf||'all',shown=f==='all'?rem:rem.filter(r=>f==='done'?r.completed:!r.completed),late=rem.filter(r=>!r.completed&&dueMs(r)<Date.now()).length;
  const fl={all:X('All','सभी'),pending:X('Pending','बाकी'),done:X('Done','पूरे')};
  $('#view').innerHTML=`<h1 class="noprint">${X('Hello','नमस्ते')}, ${esc(S.user.name)}</h1><div class="grid">
  <section><h2 class="noprint">${X('Saved reports','सहेजी रिपोर्ट')} (${reps.length})</h2>${reps.map(repCard).join('')||`<div class="card mu noprint">${X('No reports yet. Plan a visit and save one.','अभी कोई रिपोर्ट नहीं। विजिट प्लान करके सहेजें।')}</div>`}</section>
  <section class="noprint"><h2>${X('Reminders','रिमाइंडर')} ${late?`<span class="badge b-rq">${late} ${X('overdue','देर')}</span>`:''}</h2>
  <div class="card"><input id="rt" maxlength="120" aria-label="${X('Reminder title','रिमाइंडर शीर्षक')}" placeholder="${X('e.g. Call hospital desk','जैसे: अस्पताल डेस्क को कॉल')}">
  <div class="row" style="margin-top:.5rem"><select id="rc" style="flex:1;min-width:130px"><option value="document">${catName('document')}</option><option value="appointment">${catName('appointment')}</option><option value="hospital_call">${catName('hospital_call')}</option><option value="medicine">${catName('medicine')}</option></select><input id="rd" type="datetime-local" value="${defDue()}" style="flex:1;min-width:190px"></div>
  <input id="rn" maxlength="300" style="margin-top:.5rem" placeholder="${X('Note (optional)','नोट (वैकल्पिक)')}"><button class="btn" style="margin-top:.6rem" onclick="newRem()">${X('Add reminder','रिमाइंडर जोड़ें')}</button></div>
  ${'Notification' in window&&Notification.permission==='default'?`<div class="note" style="margin-bottom:1rem">${X('Get an alert when a reminder is due.','रिमाइंडर का समय होने पर अलर्ट पाएँ।')} <button class="btn sm" onclick="enableNotif()">${X('Enable alerts','अलर्ट चालू करें')}</button></div>`:''}
  <div class="row" style="margin-bottom:.6rem">${Object.keys(fl).map(k=>`<button class="btn sm ${f===k?'':'alt'}" onclick="S.rf='${k}';vMe()">${fl[k]}</button>`).join('')}</div>
  ${shown.map(rItem).join('')||`<div class="card mu">${X('No reminders here. Add one above.','यहाँ कोई रिमाइंडर नहीं। ऊपर से जोड़ें।')}</div>`}</section></div>`;
  checkDue();
}
window.toggleRep=id=>{S.openRep=S.openRep===id?null:id;S.hl=null;vMe()};
window.newRem=async()=>{const ti=$('#rt').value.trim(),dv=$('#rd').value,n=$('#rn').value.trim();if(!ti)return toast(X('Enter a title.','शीर्षक लिखें।'));if(!dv)return toast(X('Pick a date and time.','तारीख और समय चुनें।'));
  const o={title:ti,category:$('#rc').value,dueDate:dv,completed:false};if(n)o.notes=n;
  try{await store.add('reminders',o);toast(X('Reminder added','रिमाइंडर जुड़ा'));vMe()}catch(e){toast(e.message)}};
window.togRem=async(id,v)=>{try{await store.upd('reminders',id,{completed:v});vMe()}catch(e){toast(e.message)}};
window.delItem=async(c,id)=>{try{await store.del(c,id);if(S.P.repId===id)S.P.repId=null;vMe()}catch(e){toast(e.message)}};
window.newPlan=()=>{S.P={city:S.P.city,need:'',visit:'new',member:'',dept:null,hosp:null,checked:{},called:false,meds:[],notes:''};S.step=0;S.tab='plan';render()};
boot();