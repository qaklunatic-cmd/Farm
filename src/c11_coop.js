
/* ================= CO-OP (v1.0.0.2): up to 4 players share one island through Firebase Realtime Database =================
   Database layout (matches the security rules in the guide):
     island/<CODE>/meta                 { host, at }
     island/<CODE>/slots/0..3           one record per player present: { uid, n(name), s(sex), x,y,z,f, b(base clip), ts, a(act), as, ao, at }
     island/<CODE>/edits/b<index>       block id of every changed block
     island/<CODE>/world/farms/f<i>     "crop|plantedAt|regrow"
     island/<CODE>/world/felled/t<id>   time a tree was felled
     island/<CODE>/world/{ranch,build,xmas}   JSON strings
     island/<CODE>/world/sky            { e, k, u }  (day epoch, weather, weather end) - written by the player in the lowest slot
   Everything that is NOT in this list (bag, coins, XP, tools, forage) stays personal and is saved locally per island code. */
const FB_CFG={apiKey:"AIzaSyA6QyrDKSKbLbYGluwaU6u3VM0KsGsjZjg",authDomain:"little-island-fc90e.firebaseapp.com",projectId:"little-island-fc90e",storageBucket:"little-island-fc90e.firebasestorage.app",messagingSenderId:"782065928829",appId:"1:782065928829:web:47dcd73fd65c799478ff14"};
const FB_DB_URL='';          // normally empty: the game finds the database address itself. If it cannot, paste the address shown at the top of the Realtime Database page here.
const SLOTCOL=['#e5533f','#3d8fd9','#e0a82e','#7a5cc4'];
const CODE_CH='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const COOP={code:COOPCODE.length===6?COOPCODE:'',on:false,db:null,uid:null,slot:-1,slotRef:null,applying:0,leader:true,actSeq:0,initial:true,online:true,
  q:{edits:new Set(),farms:new Set(),felled:new Set()},last:{},rp:{},players:{},pendFarm:new Map(),snap:null,sendT:0,flushT:0,blobT:0,unstickT:0,lastSent:'',skyKey:''};
const genCode=()=>{ const a=new Uint32Array(6); crypto.getRandomValues(a); let s=''; for(const v of a) s+=CODE_CH[v%CODE_CH.length]; return s; };
const cleanCode=s=>String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6);
const withTimeout=(p,ms,msg)=>new Promise((ok,no)=>{ const t=setTimeout(()=>no(new Error(msg)),ms); p.then(v=>{ clearTimeout(t); ok(v); },e=>{ clearTimeout(t); no(e); }); });
const fetchT=(u,ms)=>{ const c=new AbortController(), t=setTimeout(()=>c.abort(),ms); return fetch(u,{signal:c.signal,cache:'no-store'}).finally(()=>clearTimeout(t)); };
function loadScript(src){ return new Promise((ok,no)=>{ const s=document.createElement('script'); s.src=src; s.onload=ok; s.onerror=()=>no(new Error('Không tải được '+src)); document.head.appendChild(s); }); }

/* ---------- friendly error text ---------- */
function fbErr(e){ const c=String((e&&e.code)||''), m=String((e&&e.message)||e||'');
  if(/operation-not-allowed|admin-restricted/.test(c)) return 'Firebase chưa bật đăng nhập ẩn danh. Vào Build → Authentication → Sign-in method → Anonymous → Enable → Save.';
  if(/PERMISSION_DENIED|permission_denied/i.test(c+m)) return 'Firebase từ chối truy cập. Kiểm tra mục Rules của Realtime Database đã dán đúng và bấm Publish chưa.';
  if(/network|Failed to fetch|Không tải được/i.test(c+m)) return 'Không kết nối được Firebase. Kiểm tra mạng, và mở game bằng link GitHub Pages (không phải khung xem thử).';
  return m||'Có lỗi khi kết nối co-op.'; }

/* ---------- Firebase start-up ---------- */
let fbP=null;
async function findDbUrl(){ if(FB_DB_URL) return FB_DB_URL; try{ const s=localStorage.getItem('li-fb-url'); if(s) return s; }catch(e){}
  const pid=FB_CFG.projectId, list=[`https://${pid}-default-rtdb.asia-southeast1.firebasedatabase.app`,`https://${pid}-default-rtdb.firebaseio.com`,`https://${pid}-default-rtdb.europe-west1.firebasedatabase.app`];
  for(const u of list){ try{ const r=await fetchT(u+'/.json?shallow=true',4500); if(r.status!==404){ try{ localStorage.setItem('li-fb-url',u); }catch(e){} return u; } }catch(e){} }
  return list[0]; }
function fbInit(){ return fbP||(fbP=(async()=>{
  if(!window.firebase){ await loadScript('vendor/firebase-app-compat.js'); await loadScript('vendor/firebase-auth-compat.js'); await loadScript('vendor/firebase-database-compat.js'); }
  const url=await findDbUrl();
  const app=firebase.apps.length?firebase.app():firebase.initializeApp(Object.assign({},FB_CFG,{databaseURL:url}));
  const cred=await withTimeout(firebase.auth().signInAnonymously(),15000,'Không kết nối được Firebase (đăng nhập quá lâu).');
  COOP.uid=cred.user.uid; COOP.db=firebase.database(app); return COOP.db; })().catch(e=>{ fbP=null; throw e; })); }
const R=p=>COOP.db.ref('island/'+COOP.code+(p?'/'+p:''));
const RC=(code,p)=>COOP.db.ref('island/'+code+(p?'/'+p:''));

/* ---------- what the world looks like, as the database stores it ---------- */
const farmStr=f=>`${f.c}|${f.at||0}|${f.re?1:0}`;
const farmParse=s=>{ const p=String(s).split('|'); return CROP[p[0]] ? {c:p[0],at:+p[1]||0,re:p[2]==='1'} : null; };
const blobRanch=()=>{ const r=ranchSave(); return JSON.stringify(r?{a:r.a,p:r.p}:null); };
const blobBuild=()=>JSON.stringify(bldSave());
const blobXmas=()=>JSON.stringify(xmasList);
const BLOBS=[['ranch',blobRanch],['build',blobBuild],['xmas',blobXmas]];
function worldSnap(){ const ed={}, fa={}, fe={}; for(const [i,t] of edits) ed['b'+i]=t; for(const [i,f] of farms) fa['f'+i]=farmStr(f); for(const [id,at] of felled) fe['t'+id]=Math.round(at);
  return {edits:ed,farms:fa,felled:fe,ranch:blobRanch(),build:blobBuild(),xmas:blobXmas(),sky:{e:skyEpoch,k:wx.k,u:Math.round(wx.until)}}; }
async function pushWorld(code,sn){ const ent=Object.entries(sn.edits);
  for(let k=0;k<ent.length;k+=2500) await RC(code,'edits').update(Object.fromEntries(ent.slice(k,k+2500)));
  const fa=Object.entries(sn.farms), fe=Object.entries(sn.felled), w={ranch:sn.ranch,build:sn.build,xmas:sn.xmas,sky:sn.sky};
  for(const [k,v] of fa) w['farms/'+k]=v; for(const [k,v] of fe) w['felled/'+k]=v;
  await RC(code,'world').update(w); }

/* ---------- create / join (from the solo game, before the page reloads into co-op mode) ---------- */
async function coopCreate(say){
  if(island!=='home') throw new Error('Hãy về đảo nhà trước khi tạo đảo co-op.');
  say('Đang kết nối Firebase…'); await fbInit();
  let code='', ok=false;
  for(let t=0;t<8 && !ok;t++){ code=genCode();
    const r=await withTimeout(RC(code,'meta').transaction(c=>c===null?{host:COOP.uid,at:Date.now()}:undefined,undefined,false),15000,'Không ghi được vào cơ sở dữ liệu. Kiểm tra Rules và databaseURL.'); ok=r.committed; }
  if(!ok) throw new Error('Không tạo được mã đảo, thử lại nhé.');
  say('Đang đưa đảo của bạn lên mạng…'); saveNow();
  await withTimeout(pushWorld(code,worldSnap()),60000,'Tải đảo lên quá lâu, kiểm tra mạng.');
  try{ localStorage.setItem('little-island-coop-'+code,localStorage.getItem(SKEY)||JSON.stringify(serialize())); }catch(e){}
  return code; }
async function coopCheck(code,say){
  say('Đang kết nối Firebase…'); await fbInit();
  const m=await withTimeout(RC(code,'meta').once('value'),15000,'Không đọc được cơ sở dữ liệu. Kiểm tra databaseURL và Rules.');
  if(!m.val()) throw new Error('Không tìm thấy đảo '+code+'. Kiểm tra lại mã nhé.');
  const sl=(await withTimeout(RC(code,'slots').once('value'),15000,'Không đọc được danh sách người chơi.')).val()||{};
  if([0,1,2,3].every(n=>sl[n] && sl[n].uid!==COOP.uid)) throw new Error('Đảo '+code+' đã đủ 4 người.');
  return true; }
const goCoop=code=>{ location.href=location.pathname+'?dao='+code; };
const leaveCoop=()=>{ try{ if(COOP.slotRef) COOP.slotRef.remove(); }catch(e){} setTimeout(()=>{ location.href=location.pathname; },120); };

/* ---------- boot in co-op mode: sign in, take a seat, download the island ---------- */
const meNow=()=>({uid:COOP.uid,n:PC.name||'Bạn',s:PC.sex||'f'});
async function claimSlot(){
  for(let n=0;n<4;n++){ const ref=R('slots/'+n); let res;
    try{ res=await withTimeout(ref.transaction(cur=>{ if(cur && cur.uid!==COOP.uid) return; return meNow(); },undefined,false),15000,'Không giữ được chỗ trên đảo.'); }catch(e){ if(/PERMISSION/i.test(String(e.code||e.message))) continue; throw e; }
    if(res.committed){ COOP.slot=n; COOP.slotRef=ref; ref.onDisconnect().remove(); return n; } }
  throw new Error('Đảo '+COOP.code+' đã đủ 4 người.'); }
function setLoadMsg(t){ const b=$('#startB'); b.textContent=t; b.disabled=true; }
async function coopBoot(){
  setLoadMsg('Đang kết nối co-op…'); await fbInit();
  const m=await withTimeout(R('meta').once('value'),15000,'Không đọc được cơ sở dữ liệu. Kiểm tra databaseURL và Rules.');
  if(!m.val()) throw new Error('Không tìm thấy đảo '+COOP.code+'. Kiểm tra lại mã nhé.');
  setLoadMsg('Đang giữ chỗ trên đảo…'); await claimSlot();
  setLoadMsg('Đang tải đảo của cả nhóm…');
  const [e,w]=await withTimeout(Promise.all([R('edits').once('value'),R('world').once('value')]),45000,'Tải đảo quá lâu, kiểm tra mạng.');
  COOP.snap={edits:e.val()||{},world:w.val()||{}}; }
function coopFail(e){ console.error(e); const b=$('#startB'); b.textContent=fbErr(e); b.disabled=true; $('#loading').hidden=false; const bb=$('#coopBack'); if(bb){ bb.hidden=false; bb.onclick=()=>{ location.href=location.pathname; }; } }
/* the island record the game already knows how to load */
function coopRecord(){ const sn=COOP.snap, ed=[], fa=[], fe=[];
  for(const k in sn.edits) if(k[0]==='b') ed.push(+k.slice(1),+sn.edits[k]);
  const f=sn.world.farms||{}; for(const k in f){ const p=farmParse(f[k]); if(p) fa.push([+k.slice(1),p.c,p.at]); }
  const t=sn.world.felled||{}; for(const k in t) fe.push([+k.slice(1),+t[k]||0]);
  return {edits:ed,farms:fa,felled:fe}; }
function coopAfterLoad(){ const w=COOP.snap.world; COOP.applying++;
  try{ const f=w.farms||{}; for(const k in f){ const p=farmParse(f[k]), i=+k.slice(1); if(p && p.re && farms.has(i)) farms.set(i,p); }
    applyBlob('ranch',w.ranch,true); applyBlob('build',w.build,true); applyBlob('xmas',w.xmas,true);
    if(w.sky && Number.isFinite(+w.sky.e)) skyLoad(w.sky); }
  finally{ COOP.applying--; }
  if(!saved) for(const r of REG_ISL[island]){ placeForage(r,2); if(r!==1 && Math.random()<.5) placeSmall(r); }   // a first visit gets its own forage
  for(const [k,fn] of BLOBS) COOP.last[k]=fn(); }

/* ---------- applying what other players did ---------- */
function applyBlob(k,s,boot){ if(typeof s!=='string') return; let d; try{ d=JSON.parse(s); }catch(e){ return; }
  if(k==='ranch'){ if(!d){ return; } if(!boot && ranchReady) ranchApplyLive(d); else { const keep=ranchPending&&ranchPending.ps; ranchLoad(Object.assign({},d,keep?{ps:keep}:{})); } }
  else if(k==='build'){ bldLoad(d); }
  else if(k==='xmas'){ xmasLoad(d); } }
function ranchApplyLive(d){ const A=Array.isArray(d.a)?d.a:[];
  for(let k=0;k<A.length;k++){ const x=A[k]; if(!Array.isArray(x) || !SPECIES[x[0]]) continue;
    for(;;){ const a=animals[k]; if(!a){ spawnAnimal(x[0],{fed:+x[1]||0,played:!!x[2]}); break; }
      if(a.sp===x[0]){ a.fed=+x[1]||0; a.played=!!x[2]; break; }
      ranchG.remove(a.m.g); ranchG.remove(a.ind.g); animals.splice(k,1); } }
  while(animals.length>A.length){ const a=animals.pop(); ranchG.remove(a.m.g); ranchG.remove(a.ind.g); }
  if(Array.isArray(d.p)){ pond=d.p.filter(f=>Array.isArray(f) && POND_SP[f[0]]).slice(0,POND_MAX).map(f=>({k:f[0],at:+f[1]||0})); } }
function applyEdit(k,v){ if(k[0]!=='b') return; const i=+k.slice(1), t=+v; if(!(i>=0 && i<vox.length) || !BL[t] || vox[i]===t) return;
  const [x,y,z]=XYZ(i); COOP.applying++; try{ setB(x,y,z,t); }finally{ COOP.applying--; }
  const pf=COOP.pendFarm.get(i); if(pf && vox[i]===FRM){ COOP.pendFarm.delete(i); COOP.applying++; try{ farms.set(i,pf); }finally{ COOP.applying--; } } }
function applyFarm(k,v){ if(k[0]!=='f') return; const i=+k.slice(1);
  if(v==null){ COOP.pendFarm.delete(i); if(farms.has(i)){ COOP.applying++; try{ farms.delete(i); }finally{ COOP.applying--; } } return; }
  const p=farmParse(v); if(!p) return;
  if(vox[i]!==FRM){ COOP.pendFarm.set(i,p); return; }
  COOP.applying++; try{ farms.set(i,p); }finally{ COOP.applying--; } }
function applyFelled(k,v){ if(k[0]!=='t') return; const id=+k.slice(1); COOP.applying++;
  try{ if(v==null) felled.delete(id); else if(W.trees[id]) felled.set(id,+v||0); }finally{ COOP.applying--; } }

/* ---------- sending what this player did ---------- */
function flushDelta(){ const up={}; let n=0;
  for(const i of COOP.q.edits){ const t=edits.get(i); if(t!==undefined){ up['edits/b'+i]=t; n++; } } COOP.q.edits.clear();
  for(const i of COOP.q.farms){ const f=farms.get(i); up['world/farms/f'+i]=f?farmStr(f):null; n++; } COOP.q.farms.clear();
  for(const id of COOP.q.felled){ const at=felled.get(id); up['world/felled/t'+id]=at===undefined?null:Math.round(at); n++; } COOP.q.felled.clear();
  if(n) R('').update(up).catch(e=>console.warn('co-op update',e)); }
function flushBlobs(){ const up={}; let n=0;
  for(const [k,fn] of BLOBS){ const s=fn(); if(s!==COOP.last[k]){ COOP.last[k]=s; up['world/'+k]=s; n++; } }
  if(COOP.leader){ const key=wx.k+'|'+Math.round(wx.until); if(key!==COOP.skyKey){ COOP.skyKey=key; up['world/sky']={e:skyEpoch,k:wx.k,u:Math.round(wx.until)}; n++; } }
  if(n) R('').update(up).catch(e=>console.warn('co-op blobs',e)); }
function sendMe(){ if(!started || !COOP.slotRef) return; const c=CH, k=c&&c.clips[c.base];
  const o={uid:COOP.uid,n:PC.name||'Bạn',s:PC.sex||'f',x:+P.x.toFixed(2),y:+P.visY.toFixed(2),z:+P.z.toFixed(2),f:+P.face.toFixed(2),b:c?c.base:'idle',ts:+(k?k.a.timeScale:1).toFixed(2),a:c&&c.act?c.act:0,as:COOP.actSeq,ao:c&&c.actOnce?1:0,at:+((c&&c.act&&c.clips[c.act]?c.clips[c.act].a.timeScale:1)).toFixed(2)};
  const j=JSON.stringify(o); if(j===COOP.lastSent) return; COOP.lastSent=j; COOP.slotRef.set(o).catch(e=>console.warn('co-op slot',e)); }

/* ---------- the other players ---------- */
function makeChar(sex){ return charData(sex).then(b=>new Promise((ok,no)=>new T.GLTFLoader().parse(b64buf(b),'',ok,no))).then(g=>sex==='u'?buildUnknown(g):buildChar(g)); }
function makeTag(text,col){ const cv=document.createElement('canvas'); cv.width=320; cv.height=72; const g=cv.getContext('2d');
  g.font='800 34px Nunito,Arial,sans-serif'; g.textAlign='center'; g.textBaseline='middle'; const w=Math.min(300,g.measureText(text).width+44);
  g.fillStyle='rgba(255,250,240,.94)'; g.strokeStyle=col; g.lineWidth=6; g.beginPath(); g.roundRect?g.roundRect(160-w/2,8,w,56,28):g.rect(160-w/2,8,w,56); g.fill(); g.stroke();
  g.fillStyle='#3b2e22'; g.fillText(text,160,37,w-30);
  const tex=new T.CanvasTexture(cv); tex.encoding=T.sRGBEncoding; const sp=new T.Sprite(new T.SpriteMaterial({map:tex,transparent:true,depthTest:false,depthWrite:false,fog:false})); sp.scale.set(1.3,.29,1); sp.renderOrder=20; return sp; }
function dropRemote(n){ const r=COOP.rp[n]; if(!r) return; scene.remove(r.grp); if(r.tag){ scene.remove(r.tag); r.tag.material.map.dispose(); r.tag.material.dispose(); } delete COOP.rp[n]; }
function ensureRemote(n,v){ let r=COOP.rp[n]; if(r && r.uid!==v.uid){ dropRemote(n); r=null; }
  if(!r){ r={n,uid:v.uid,grp:new T.Group(),sex:null,c:null,loading:false,tag:null,name:'',tx:0,ty:0,tz:0,tf:0,seen:false,aseq:-1,b:'idle',ts:1,pend:null}; r.grp.scale.setScalar(1.12); r.grp.visible=false; scene.add(r.grp); COOP.rp[n]=r; }
  const name=cleanName(v.n)||'Bạn';
  if(name!==r.name){ r.name=name; if(r.tag){ scene.remove(r.tag); r.tag.material.map.dispose(); r.tag.material.dispose(); } r.tag=makeTag(name,SLOTCOL[n]); r.tag.visible=false; scene.add(r.tag); }
  const sex=(v.s==='m'||v.s==='u')?v.s:'f';
  if(sex!==r.sex){ r.sex=sex; r.loading=true; if(r.c){ r.grp.remove(r.c.root); r.c=null; }
    makeChar(sex).then(c=>{ if(COOP.rp[n]!==r || r.sex!==sex) return; r.c=c; r.loading=false; r.grp.add(c.root); if(r.pend) applyRemoteAct(r,r.pend); }).catch(e=>{ console.warn('Không dựng được nhân vật của bạn',e); r.loading=false; }); }
  if(Number.isFinite(+v.x)){ r.tx=+v.x; r.ty=+v.y; r.tz=+v.z; r.tf=+v.f||0; if(!r.seen){ r.seen=true; r.grp.position.set(r.tx,r.ty,r.tz); r.grp.rotation.y=r.tf; } }
  r.b=v.b||'idle'; r.ts=+v.ts||1; applyRemoteAct(r,v); return r; }
function applyRemoteAct(r,v){ r.pend=v; const c=r.c; if(!c) return;
  if(v.a){ if(v.as!==r.aseq){ r.aseq=v.as; playAct(v.a,{ts:+v.at||1,once:!!v.ao,from:v.a==='jump'?.3:0},c); } }
  else { r.aseq=v.as; if(c.act) stopAct(.15,c); } }
function tickRemotes(dt){ const k=Math.min(1,dt*9);
  for(const n in COOP.rp){ const r=COOP.rp[n], g=r.grp; if(!r.seen) continue;
    g.position.x+=(r.tx-g.position.x)*k; g.position.y+=(r.ty-g.position.y)*k; g.position.z+=(r.tz-g.position.z)*k;
    let d=r.tf-g.rotation.y; d=Math.atan2(Math.sin(d),Math.cos(d)); g.rotation.y+=d*Math.min(1,dt*10);
    if(r.tag){ r.tag.position.set(g.position.x,g.position.y+CHAR_H+.36,g.position.z); r.tag.visible=!!r.c; }
    const c=r.c; if(!c){ g.visible=false; continue; } g.visible=true;
    if(c.act){ if(clock>=c.actEnd) stopAct(.18,c); } if(!c.act) playBase(c,c.clips[r.b]?r.b:'idle',.22,r.ts);
    c.mixer.update(dt); if(c.updateHands) c.updateHands(dt,false); } }

/* ---------- who is here ---------- */
function coopCount(){ return Object.values(COOP.players).filter(Boolean).length; }
function coopRoster(){ COOP.leader=COOP.slot>=0 && Object.keys(COOP.players).every(n=>+n>=COOP.slot || !COOP.players[n]);
  const c=$('#coopC'); if(c){ c.hidden=!COOP.on; $('#coopT').textContent=`${coopCount()}/4 · ${COOP.code}`; c.classList.toggle('off',!COOP.online); }
  if(panelFill===coopFill && !panelEl.hidden) drawPanel(); }
function onSlot(snap){ const n=+snap.key, v=snap.val(); if(!v) return; COOP.players[n]=v;
  if(v.uid===COOP.uid){ coopRoster(); return; }
  const isNew=!COOP.rp[n]; ensureRemote(n,v);
  if(isNew && !COOP.initial){ toast(`${cleanName(v.n)||'Một bạn'} vừa vào đảo!`,3200); sfx('player_join'); }
  coopRoster(); }
function onGone(snap){ const n=+snap.key, v=COOP.players[n]; delete COOP.players[n];
  if(v && v.uid!==COOP.uid){ if(!COOP.initial){ toast(`${cleanName(v.n)||'Một bạn'} đã rời đảo.`,3000); sfx('player_leave'); } dropRemote(n); }
  coopRoster(); }

/* ---------- start listening once the island is on screen ---------- */
function coopReady(){ if(COOP.on) return; COOP.on=true; $('#coopC').hidden=false;
  const E=R('edits'), F=R('world/farms'), L=R('world/felled');
  E.on('child_added',s=>applyEdit(s.key,s.val())); E.on('child_changed',s=>applyEdit(s.key,s.val()));
  F.on('child_added',s=>applyFarm(s.key,s.val())); F.on('child_changed',s=>applyFarm(s.key,s.val())); F.on('child_removed',s=>applyFarm(s.key,null));
  L.on('child_added',s=>applyFelled(s.key,s.val())); L.on('child_changed',s=>applyFelled(s.key,s.val())); L.on('child_removed',s=>applyFelled(s.key,null));
  for(const k of ['ranch','build','xmas']) R('world/'+k).on('value',s=>{ const v=s.val(); if(typeof v!=='string' || v===COOP.last[k]) return; COOP.applying++; try{ applyBlob(k,v,false); }finally{ COOP.applying--; } const fn=BLOBS.find(b=>b[0]===k)[1]; COOP.last[k]=fn(); });
  R('world/sky').on('value',s=>{ const d=s.val(); if(!d || COOP.leader || !WEATHER[d.k]) return; if(Number.isFinite(+d.e)) skyEpoch=+d.e; if(wx.k!==d.k) setWeather(d.k); wx.until=+d.u||wx.until; COOP.skyKey=d.k+'|'+Math.round(wx.until); });
  const S=R('slots'); S.on('child_added',onSlot); S.on('child_changed',onSlot); S.on('child_removed',onGone);
  COOP.db.ref('.info/connected').on('value',s=>{ const on=!!s.val(); const was=COOP.online; COOP.online=on; coopRoster();
    if(on && !was && COOP.slotRef){ COOP.lastSent=''; COOP.slotRef.set(meNow()).then(()=>{ COOP.slotRef.onDisconnect().remove(); sendMe(); }).catch(()=>{}); toast('Đã nối lại mạng.',2500); }
    else if(!on) toast('Mất kết nối mạng. Đang thử nối lại…',3500); });
  /* timers, not the draw loop: a tab in the background still shares what the player did */
  setInterval(sendMe,120); setInterval(flushDelta,350); setInterval(flushBlobs,1200);
  setTimeout(()=>{ COOP.initial=false; },2500);
  window.addEventListener('pagehide',()=>{ try{ COOP.slotRef&&COOP.slotRef.remove(); }catch(e){} }); }
function coopStarted(){ if(!COOP.code) return; sendMe(); }
function tickCoop(dt){ if(!COOP.on) return; tickRemotes(dt);
  if((COOP.unstickT+=dt)>.5){ COOP.unstickT=0; if(started && !flight && boxHit(P.x,P.y,P.z,HW,PH)){ let n=1; while(n<5 && boxHit(P.x,P.y+n,P.z,HW,PH)) n++; P.y+=n; P.vy=0; P.visY=P.y; } } }
/* put this player's own changes on the wire */
if(COOP.code){ const hook=(m,q)=>{ const s0=m.set.bind(m), d0=m.delete.bind(m);
    m.set=(k,v)=>{ const r=s0(k,v); if(COOP.on && !COOP.applying) q.add(k); return r; };
    m.delete=k=>{ const had=m.has(k), r=d0(k); if(had && COOP.on && !COOP.applying) q.add(k); return r; }; };
  hook(edits,COOP.q.edits); hook(farms,COOP.q.farms); hook(felled,COOP.q.felled); }

/* ---------- the "play with friends" window ---------- */
let coopMsg='', coopBusy=false;
function copyText(t,done){ const ok=()=>{ done&&done(); }; try{ navigator.clipboard.writeText(t).then(ok,()=>{ prompt('Sao chép nội dung này:',t); }); }catch(e){ prompt('Sao chép nội dung này:',t); } }
function coopFill(b){
  if(COOP.code){
    const big=el('div','coopCode',COOP.code); b.append(big);
    b.append(el('p','note','Gửi mã hoặc link này cho bạn bè. Mỗi đảo có tối đa 4 người.'));
    const r1=el('div','row2'), c1=el('button','go alt','Sao chép mã'), c2=el('button','go','Sao chép link mời'); c1.type=c2.type='button';
    c1.onclick=()=>copyText(COOP.code,()=>toast('Đã sao chép mã đảo.',1800)); c2.onclick=()=>copyText(location.origin+location.pathname+'?dao='+COOP.code,()=>toast('Đã sao chép link mời.',1800)); r1.append(c1,c2); b.append(r1);
    b.append(el('h3',null,`Trên đảo (${coopCount()}/4)`));
    const ul=el('div','coopList');
    for(let n=0;n<4;n++){ const v=COOP.players[n], li=el('div','coopRow'+(v?'':' empty')), dot=el('span','dotc'); dot.style.setProperty('--c',SLOTCOL[n]); dot.style.background=SLOTCOL[n];
      const nm=v?(cleanName(v.n)||'Bạn')+(v.uid===COOP.uid?' (bạn)':''):'Chỗ trống'; li.append(dot,el('b',null,nm)); if(v) li.append(el('small',null,v.s==='m'?'Nam':v.s==='u'?'Unknown':'Nữ')); ul.append(li); }
    b.append(ul);
    b.append(el('p','note','Đất, ruộng, vật nuôi, công trình và thời tiết dùng chung. Túi đồ, lá và kinh nghiệm là của riêng mỗi người. Khinh khí cầu chưa bay được khi chơi co-op.'));
    const lv=el('button','go alt','Về đảo của mình (rời co-op)'); lv.type='button'; lv.style.cssText='margin-top:6px'; lv.onclick=leaveCoop; b.append(lv); return; }
  b.append(el('p',null,'Chơi cùng tối đa 4 người trên một đảo. Đất, ruộng, vật nuôi và công trình dùng chung. Túi đồ, lá và kinh nghiệm là của riêng mỗi người.'));
  const st=el('p','note coopMsg',coopMsg); st.setAttribute('role','status');
  const mk=el('button','go','Tạo đảo co-op từ đảo hiện tại'); mk.type='button'; mk.disabled=coopBusy;
  mk.onclick=()=>{ if(coopBusy) return; coopBusy=true; const say=t=>{ coopMsg=t; if(panelFill===coopFill) drawPanel(); }; say('Đang bắt đầu…');
    coopCreate(say).then(code=>{ say('Xong! Đảo '+code+' đã sẵn sàng, đang chuyển vào…'); setTimeout(()=>goCoop(code),600); }).catch(e=>{ coopBusy=false; say(fbErr(e)); }); };
  b.append(mk);
  b.append(el('h3',null,'Vào đảo của bạn bè'));
  const row=el('div','row2'), inp=el('input'); inp.type='text'; inp.maxLength=6; inp.placeholder='MÃ 6 KÝ TỰ'; inp.autocomplete='off'; inp.spellcheck=false; inp.className='coopIn'; inp.value=coopMsgCode;
  inp.addEventListener('input',()=>{ inp.value=cleanCode(inp.value); coopMsgCode=inp.value; }); inp.addEventListener('keydown',e=>{ e.stopPropagation(); if(e.key==='Enter') jn.click(); });
  const jn=el('button','go alt','Vào đảo'); jn.type='button'; jn.disabled=coopBusy;
  jn.onclick=()=>{ const code=cleanCode(inp.value); if(code.length!==6){ coopMsg='Mã đảo gồm 6 ký tự.'; drawPanel(); return; } if(coopBusy) return; coopBusy=true; const say=t=>{ coopMsg=t; if(panelFill===coopFill) drawPanel(); };
    saveNow(); coopCheck(code,say).then(()=>{ say('Đang vào đảo '+code+'…'); goCoop(code); }).catch(e=>{ coopBusy=false; say(fbErr(e)); }); };
  row.append(inp,jn); b.append(row); b.append(st);
  b.append(el('p','note','Lưu ý: chơi co-op cần mở game bằng link GitHub Pages của bạn, không phải khung xem thử.')); }
let coopMsgCode='';
function openCoop(){ coopMsg=''; coopBusy=false; openPanel(COOP.code?'Đảo co-op':'Chơi cùng bạn bè',coopFill); }
$('#bCoop').onclick=openCoop; $('#coopC').onclick=openCoop;
