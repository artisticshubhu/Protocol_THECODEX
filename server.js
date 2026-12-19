require('dotenv').config();
const express=require('express'),cors=require('cors'),fs=require('fs'),path=require('path'),bcrypt=require('bcryptjs'),jwt=require('jsonwebtoken');
const app=express(); app.use(cors()); app.use(express.json({limit:'100kb'}));
const D=path.join(__dirname,'data'), SECRET=process.env.JWT_SECRET||'dev-secret', UF=path.join(D,'users.db.json');
const J=n=>JSON.parse(fs.readFileSync(path.join(D,n+'.json'),'utf8'));
const NAMES=['hospitals','departments','medicines','jan-aushadhi','faqs','checklist-rules','visit-guide'];
const users=()=>fs.existsSync(UF)?JSON.parse(fs.readFileSync(UF,'utf8')):[];
const sign=u=>({token:jwt.sign({uid:u.uid},SECRET,{expiresIn:'7d'}),user:{uid:u.uid,name:u.name,email:u.email}});
const km=(a,b,c,d)=>{const r=x=>x*Math.PI/180,h=Math.sin(r(c-a)/2)**2+Math.cos(r(a))*Math.cos(r(c))*Math.sin(r(d-b)/2)**2;return 12742*Math.asin(Math.sqrt(h))};

app.get('/api/config',(q,r)=>r.json({apiKey:process.env.FIREBASE_API_KEY||'',authDomain:process.env.FIREBASE_AUTH_DOMAIN,projectId:process.env.FIREBASE_PROJECT_ID,storageBucket:process.env.FIREBASE_STORAGE_BUCKET,messagingSenderId:process.env.FIREBASE_MESSAGING_SENDER_ID,appId:process.env.FIREBASE_APP_ID,llm:!!process.env.GROQ_API_KEY}));
app.get('/api/data/:n',(q,r)=>NAMES.includes(q.params.n)?r.json(J(q.params.n)):r.status(404).json({error:'Not found'}));

// Department suggestion: keyword scoring (EN + Hindi)
app.get('/api/suggest',(q,r)=>{
  const s=String(q.query.q||'').toLowerCase();
  const out=J('departments').map(d=>({id:d.id,score:d.keywords.filter(k=>s.includes(k.toLowerCase())).length})).filter(x=>x.score).sort((a,b)=>b.score-a.score).slice(0,3);
  const urgent=/chest pain|bleeding|can'?t breathe|breathless|unconscious|stroke|seizure|सीने में दर्द|सांस|बेहोश|लकवा|खून/.test(s);
  r.json({ids:out.map(x=>x.id),urgent});
});
// Hospital shortlist by city + specialty, verified first, then distance
app.get('/api/hospitals',(q,r)=>{
  const {city,dept,lat,lng}=q.query; const la=parseFloat(lat),ln=parseFloat(lng);
  let l=J('hospitals').filter(h=>(!city||h.city===city)&&(!dept||h.specialties.includes(dept)));
  l=l.map(h=>({...h,distanceKm:isNaN(la)?null:+km(la,ln,h.lat,h.lng).toFixed(1)}));
  l.sort((a,b)=>(b.status==='verified')-(a.status==='verified')||(a.distanceKm??0)-(b.distanceKm??0));
  r.json(l);
});
// Local (non-Firebase) accounts so the app also works with zero cloud setup
app.post('/api/auth/register',async(q,r)=>{
  const {name,email,password}=q.body||{}; if(!name||!/^\S+@\S+\.\S+$/.test(email||'')||(password||'').length<6)return r.status(400).json({error:'Enter a name, valid email and a password of 6+ characters.'});
  const us=users(); if(us.some(u=>u.email===email.toLowerCase()))return r.status(409).json({error:'This email is already registered. Sign in instead.'});
  const u={uid:'u'+Date.now().toString(36),name:name.slice(0,80),email:email.toLowerCase(),hash:await bcrypt.hash(password,10)};
  us.push(u); fs.writeFileSync(UF,JSON.stringify(us,null,1)); r.json(sign(u));
});
app.post('/api/auth/login',async(q,r)=>{
  const {email,password}=q.body||{}; const u=users().find(x=>x.email===String(email||'').toLowerCase());
  if(!u||!(await bcrypt.compare(password||'',u.hash)))return r.status(401).json({error:'Email or password is incorrect.'}); r.json(sign(u));
});
// Scheme Q&A: Groq LLM when key is set, otherwise best-matching curated FAQ
app.post('/api/ask',async(q,r)=>{
  const question=String((q.body||{}).question||'').slice(0,400), hi=(q.body||{}).lang==='hi'; if(!question)return r.status(400).json({error:'Ask a question first.'});
  const faqs=J('faqs'), w=question.toLowerCase().split(/\W+/).filter(x=>x.length>2);
  const best=faqs.map(f=>({f,s:w.filter(x=>(f.qEn+f.aEn+f.qHi).toLowerCase().includes(x)).length})).sort((a,b)=>b.s-a.s)[0];
  if(process.env.GROQ_API_KEY){
    try{
      const ctx=faqs.map(f=>`Q: ${f.qEn}\nA: ${f.aEn}`).join('\n');
      const res=await fetch('https://api.groq.com/openai/v1/chat/completions',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+process.env.GROQ_API_KEY},body:JSON.stringify({model:process.env.GROQ_MODEL||'llama-3.1-8b-instant',temperature:.2,max_tokens:350,messages:[
        {role:'system',content:`You answer questions about Ayushman Bharat PM-JAY hospital visit preparation. Reply in ${hi?'Hindi':'English'}, in under 120 words, simple language. Use this reference:\n${ctx}\nRules: never diagnose, prescribe, substitute medicines or advise dosage; never guarantee coverage; for emergencies say call 108/112; point to helpline 14555 for eligibility. If unsure, say so.`},{role:'user',content:question}]})});
      const j=await res.json(); const a=j.choices&&j.choices[0].message.content; if(a)return r.json({answer:a,source:'Groq AI'});
    }catch(e){}
  }
  r.json({answer:best&&best.s?(hi?best.f.aHi:best.f.aEn):(hi?'इसका उत्तर मेरे पास नहीं है। कृपया हेल्पलाइन 14555 पर कॉल करें।':'I do not have an answer for that. Please call helpline 14555.'),source:'Curated FAQ'});
});
app.use(express.static(path.join(__dirname,'public')));
app.get('*',(q,r)=>r.sendFile(path.join(__dirname,'public','index.html')));
app.listen(process.env.PORT||3000,()=>console.log('Running on http://localhost:'+(process.env.PORT||3000)));
