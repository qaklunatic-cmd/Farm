/* ================= ranch: animals in four pens, and a fish pond ================= */
const SPECIES={
  chicken:{n:'Gà',cost:40,max:4,prod:'egg',t:150,snd:'cluck'},
  duck:{n:'Vịt',cost:60,max:4,prod:'duckegg',t:200,snd:'quack'},
  sheep:{n:'Cừu',cost:110,max:3,prod:'wool',t:300,snd:'baa'},
  cow:{n:'Bò',cost:180,max:3,prod:'milk',t:420,snd:'moo'},
  pig:{n:'Heo',cost:140,max:3,prod:'truffle',t:360,snd:'oink'}};
const POND_SP={perch:{cost:5,t:200},tilapia:{cost:6,t:240},carp:{cost:8,t:300},shrimp:{cost:10,t:280},catfish:{cost:12,t:360},goldfish:{cost:40,t:480},koi:{cost:60,t:600}}, POND_MAX=6;
/* feed is milled from crops: one crop gives this many portions */
const MILL={wheat:2,corn:3,soy:4};
const ranchG=new T.Group(); scene.add(ranchG);
const lc=s=>s.toLowerCase();
const inPond=(x,z)=>{ const q=RANCH.pond; return x>=q.x0 && x<=q.x1 && z>=q.z0 && z<=q.z1; };
const inRanch=(x,z)=>{ for(const p of Object.values(RANCH.pens)) if(x>=p.x0-1 && x<=p.x1+1 && z>=p.z0-1 && z<=p.z1+1) return true; const q=RANCH.pond; return x>=q.x0-1 && x<=q.x1+1 && z>=q.z0-1 && z<=q.z1+1; };
/* faster production at higher Ranching level (and a little playtime with the animal) */
const effMul=()=>level('ranch')>=5?.85:1;
const animalT=a=>SPECIES[a.sp].t*1000*effMul()*(a.played?.75:1);
function aState(a){ if(!a.fed) return 'hungry'; return now()-a.fed>=animalT(a) ? 'ready' : 'growing'; }

/* ---------- little voxel animals ---------- */
function legPivot(g,hex,x,y,z,w,h,d){ const p=new T.Group(); p.position.set(x,y,z); g.add(p); vb(p,w,h,d,hex,0,-h/2,0); return p; }
function makeAnimal(sp){ const g=new T.Group(), legs=[]; let head=null;
  if(sp==='chicken'){ vb(g,.3,.26,.4,'#fbf6ec',0,.34,0); vb(g,.1,.2,.1,'#eee2cf',0,.5,-.22); for(const s of [-1,1]) vb(g,.04,.16,.24,'#efe6d6',s*.17,.34,0);
    head=new T.Group(); head.position.set(0,.56,.2); g.add(head); vb(head,.17,.19,.17,'#fbf6ec',0,0,0); vb(head,.04,.07,.11,'#e5483c',0,.13,0); vb(head,.06,.05,.08,'#f0a43a',0,-.01,.12); vb(head,.04,.05,.03,'#e5483c',0,-.09,.08);
    for(const s of [-1,1]) vb(head,.03,.03,.02,'#222222',s*.07,.03,.09);
    for(const s of [-1,1]) legs.push(legPivot(g,'#f0a43a',s*.07,.21,0,.04,.21,.04)); }
  else if(sp==='duck'){ vb(g,.32,.26,.46,'#f9e27a',0,.3,0); vb(g,.12,.14,.1,'#f2d35c',0,.42,-.26); for(const s of [-1,1]) vb(g,.04,.15,.28,'#f2d35c',s*.18,.31,0);
    head=new T.Group(); head.position.set(0,.55,.2); g.add(head); vb(head,.2,.2,.2,'#f9e27a',0,0,0); vb(head,.14,.05,.12,'#f08a2c',0,-.03,.15);
    for(const s of [-1,1]) vb(head,.03,.03,.02,'#222222',s*.08,.04,.1);
    for(const s of [-1,1]) legs.push(legPivot(g,'#f08a2c',s*.08,.18,0,.05,.18,.07)); }
  else if(sp==='sheep'){ vb(g,.62,.5,.72,'#f3efe6',0,.62,0); vb(g,.5,.2,.5,'#ffffff',0,.92,0); for(const [x,z] of [[-.3,.2],[.3,.2],[-.3,-.2],[.3,-.2]]) vb(g,.14,.3,.16,'#ffffff',x,.62,z);
    head=new T.Group(); head.position.set(0,.74,.4); g.add(head); vb(head,.26,.28,.28,'#4a3f38',0,0,.04); vb(head,.3,.12,.1,'#f3efe6',0,.17,-.02);
    for(const s of [-1,1]){ vb(head,.12,.06,.06,'#4a3f38',s*.18,.04,0); vb(head,.04,.04,.02,'#f6f0e0',s*.07,.04,.19); }
    for(const [x,z] of [[-.2,.24],[.2,.24],[-.2,-.24],[.2,-.24]]) legs.push(legPivot(g,'#4a3f38',x,.36,z,.1,.36,.1)); }
  else if(sp==='pig'){ vb(g,.56,.46,.82,'#f4b6b8',0,.52,0); vb(g,.06,.12,.06,'#e89ea2',0,.66,-.44);
    head=new T.Group(); head.position.set(0,.62,.46); g.add(head); vb(head,.4,.36,.3,'#f4b6b8',0,0,0); vb(head,.2,.14,.08,'#e9939a',0,-.04,.18); for(const s of [-1,1]){ vb(head,.04,.04,.02,'#a0505a',s*.05,-.04,.225); vb(head,.04,.04,.02,'#222222',s*.11,.07,.155); vb(head,.12,.12,.04,'#e9939a',s*.15,.2,-.04); }
    for(const [x,z] of [[-.17,.26],[.17,.26],[-.17,-.26],[.17,-.26]]){ legs.push(legPivot(g,'#eaa4a8',x,.3,z,.12,.3,.12)); vb(legs[legs.length-1],.13,.06,.13,'#8a5a4e',0,-.27,0); } }
  else { vb(g,.64,.56,1,'#f7f3ee',0,.82,0); for(const [x,y,z,w,h,d] of [[.33,.9,-.1,.03,.3,.34],[-.33,.78,.25,.03,.26,.3],[0,1.11,-.2,.34,.03,.3]]) vb(g,w,h,d,'#2b2523',x,y,z);
    vb(g,.3,.2,.14,'#f0b6b0',0,.5,-.2); head=new T.Group(); head.position.set(0,.98,.58); g.add(head);
    vb(head,.36,.36,.38,'#f3ece4',0,0,.08); vb(head,.26,.16,.14,'#f0b6b0',0,-.1,.3); for(const s of [-1,1]){ vb(head,.06,.14,.06,'#e8dcc0',s*.2,.24,.04); vb(head,.14,.06,.08,'#f3ece4',s*.26,.1,.02); vb(head,.04,.04,.02,'#222222',s*.1,.06,.28); }
    vb(g,.06,.34,.06,'#f7f3ee',0,.72,-.52);
    for(const [x,z] of [[-.22,.36],[.22,.36],[-.22,-.36],[.22,-.36]]){ legs.push(legPivot(g,'#efe9e0',x,.54,z,.14,.54,.14)); vb(legs[legs.length-1],.15,.08,.15,'#4b3a33',0,-.5,0); } }
  return {g,legs,head}; }
const ringG=new T.Mesh(BOXG,new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.45,depthWrite:false})); ringG.scale.set(1.1,.03,1.1); ringG.visible=false; scene.add(ringG);
const IND_BOX=new T.BoxGeometry(1,1,1);
function makeInd(prodHex){ const g=new T.Group(), rd=new T.Group(), hg=new T.Group(); g.add(rd,hg);
  const pm=new T.Mesh(IND_BOX,new T.MeshBasicMaterial({color:new T.Color().fromArray(lin(prodHex))})); pm.scale.set(.2,.2,.2); rd.add(pm);
  const sp=new T.Mesh(IND_BOX,new T.MeshBasicMaterial({color:0xfffbe0})); sp.scale.set(.07,.07,.07); sp.position.set(.16,.14,0); rd.add(sp);
  const am=new T.MeshBasicMaterial({color:new T.Color().fromArray(lin('#f0a43a'))}); const b1=new T.Mesh(IND_BOX,am), b2=new T.Mesh(IND_BOX,am); b1.scale.set(.07,.2,.07); b1.position.y=.07; b2.scale.set(.07,.07,.07); b2.position.y=-.1; hg.add(b1,b2);
  ranchG.add(g); return {g,rd,hg}; }
let animals=[], ranchPending=null, ranchReady=false, nextTalk=0;
function spawnAnimal(sp,st){ const pen=RANCH.pens[sp], m=makeAnimal(sp), a={sp,m,ind:makeInd(ITEM[SPECIES[sp].prod].c),x:pen.x0+1+Math.random()*(pen.x1-pen.x0-1),z:pen.z0+1+Math.random()*(pen.z1-pen.z0-1),face:Math.random()*6.28,tx:0,tz:0,wait:Math.random()*2,ph:Math.random()*6.28,walkT:0,fed:(st&&+st.fed)||0,played:!!(st&&st.played),y:G+1};
  a.tx=a.x; a.tz=a.z; m.g.rotation.y=a.face; m.g.position.set(a.x,a.y,a.z); ranchG.add(m.g); animals.push(a); return a; }
function ranchSetup(){ if(ranchReady) return; ranchReady=true; const r=ranchPending;
  if(r && Array.isArray(r.a)) r.a.forEach(x=>{ if(Array.isArray(x) && SPECIES[x[0]] && animals.filter(q=>q.sp===x[0]).length<SPECIES[x[0]].max) spawnAnimal(x[0],{fed:+x[1]||0,played:!!x[2]}); });
  else { spawnAnimal('chicken'); spawnAnimal('chicken'); give('feed',5); give('bait',10); }
  if(r && Array.isArray(r.p)) r.p.forEach(f=>{ if(Array.isArray(f) && POND_SP[f[0]] && pond.length<POND_MAX) pond.push({k:f[0],at:+f[1]||0}); });
  if(r && POND_SP[r.ps]) pondSel=r.ps; }
function ranchSave(){ if(!ranchReady) return ranchPending; return {a:animals.map(a=>[a.sp,a.fed,a.played?1:0]),p:pond.map(f=>[f.k,f.at]),ps:pondSel}; }
function ranchLoad(d){ ranchPending=d && typeof d==='object' ? d : null; }

/* ---------- pond fish ---------- */
let pond=[], pondSel='perch', pondVis=[];
const stockN=()=>Math.max(0,Math.min(3,POND_MAX-pond.length,have('f_'+pondSel)));
const fishGrown=f=>!!f.at && now()-f.at>=POND_SP[f.k].t*1000*effMul();
function syncPond(){ while(pondVis.length>pond.length){ const v=pondVis.pop(); ranchG.remove(v.g); }
  while(pondVis.length<pond.length){ const g=new T.Group(); vb(g,.2,.14,.36,'#ffffff',0,0,0); vb(g,.04,.2,.14,'#ffffff',0,0,-.24); vb(g,.03,.07,.1,'#ffffff',0,.1,0); vb(g,.03,.03,.02,'#222222',.08,.03,.17); vb(g,.03,.03,.02,'#222222',-.08,.03,.17);
    ranchG.add(g); pondVis.push({g,ph:Math.random()*6.28,sp:.35+Math.random()*.25,rx:1.2+Math.random()*1.5,rz:.9+Math.random()*1.1,k:''}); }
  pondVis.forEach((v,i)=>{ const f=pond[i]; if(v.k===f.k+(f.at?1:0)) return; v.k=f.k+(f.at?1:0);
    const col=f.at ? ITEM[f.k].c : '#9aa5ad'; v.g.children.forEach((m,j)=>{ if(j<3) m.material=mtl(col); }); }); }
function tickPond(dt){ syncPond(); const q=RANCH.pond, cx=(q.x0+q.x1+1)/2, cz=(q.z0+q.z1+1)/2;
  pondVis.forEach((v,i)=>{ const f=pond[i], prog=f.at?clamp((now()-f.at)/(POND_SP[f.k].t*1000*effMul()),0,1):0; v.ph+=dt*v.sp*(reduce?.3:1);
    const x=cx+Math.cos(v.ph)*v.rx, z=cz+Math.sin(v.ph)*v.rz, dx=-Math.sin(v.ph)*v.rx, dz=Math.cos(v.ph)*v.rz;
    v.g.position.set(x,G+.62+Math.sin(v.ph*2.3+i)*.05,z); v.g.rotation.y=Math.atan2(dx,dz); v.g.scale.setScalar(.55+prog*.75); }); }
function pondInfo(){ const grown=pond.filter(fishGrown), hungry=pond.filter(f=>!f.at);
  if(grown.length) return {v:`Thu hoạch ${grown.length} cá trong ao`,tool:'hand'};
  if(hungry.length) return have('feed')>0 ? {v:`Cho cá ăn · ${hungry.length} cá đang đói`,tool:'hand'} : {v:'Cho cá ăn',bad:'Hết thức ăn. Xay ở máy xay thức ăn cạnh chuồng.'};
  if(pond.length<POND_MAX){ const chip={c:ITEM[pondSel].c,t:`${ITEM['f_'+pondSel].n} × ${have('f_'+pondSel)}`,fn:openFry}; return stockN()>0 ? {v:`Thả ${stockN()} ${lc(ITEM['f_'+pondSel].n)}`,tool:'hand',chip} : {v:'Thả giống',bad:'Hết giống trong túi. Bấm "Đổi" để mua thêm.',chip}; }
  const left=Math.min(...pond.map(f=>f.at+POND_SP[f.k].t*1000*effMul()-now())); return {v:`Cá đang lớn · còn ${fmtLeft(left)}`,wait:1}; }
function pondAct(t){ const grown=pond.filter(fishGrown), hungry=pond.filter(f=>!f.at), top=V1.set(t.x+.5,G+1.6,t.z+.5);
  if(grown.length){ let n=0; for(const f of grown){ give(f.k,1); n++; if(level('ranch')>=3 && Math.random()<.25){ give(f.k,1); n++; } gainXP('ranch',4); }
    pond=pond.filter(f=>!fishGrown(f)); swing('harvest'); sfx('collect'); sfx('catch'); burst(t.x+.5,G+1,t.z+.5,['#bdeef3','#ffffff','#f6c343'],12,3); float(`+${n} cá`,top,'gold'); toast(`Thu hoạch ${n} cá từ ao. Cá đã vào túi.`,3000); dirtySave=true; return; }
  if(hungry.length){ if(have('feed')<1){ toast('Hết thức ăn chăn nuôi. Hãy xay lúa mì, ngô hoặc đậu nành ở máy xay thức ăn (xây trên lô đất phía đông chuồng trại).',3000); sfx('err'); return; }
    give('feed',-1); const T0=now(); for(const f of hungry) f.at=T0; gainXP('ranch',1+hungry.length); swing('feed'); sfx('feed'); burst(t.x+.5,G+1.2,t.z+.5,['#c9a45c','#e2c27a'],8,1); float('Cá ăn ngon!',top); dirtySave=true; return; }
  if(pond.length<POND_MAX){ const n=stockN(); if(n<1){ toast(`Hết ${lc(ITEM['f_'+pondSel].n)} trong túi. Bấm "Đổi" để mua thêm.`,3000); sfx('err'); return; }
    give('f_'+pondSel,-n); for(let k=0;k<n;k++) pond.push({k:pondSel,at:0}); gainXP('ranch',n); swing('plant'); sfx('pond_stock'); burst(t.x+.5,G+1,t.z+.5,['#bdeef3','#ffffff'],7,2); float(`−${n} giống`,top); toast(`Đã thả ${n} con giống. Hãy cho ăn để chúng lớn.`,3200); dirtySave=true; return; }
  toast('Cá trong ao đang lớn, chưa thu hoạch được.',2400); }
function fryCards(g,after){ for(const k in POND_SP){ const S=POND_SP[k]; card(g,{hot:k===pondSel,c:ITEM[k].c,name:`${ITEM[k].n} · có ${have('f_'+k)} giống`,lines:[`${S.cost} lá một con giống · lớn trong ${fmtDur(S.t*effMul())}`,'Pip mua '+ITEM[k].p+' lá mỗi con'],
  btns:buyRow(S.cost,q=>buyItem('f_'+k,q,S.cost),k===pondSel,()=>{ pondSel=k; dirtySave=true; after(); })}); } }
function openFry(){ openPanel('Chọn cá giống thả ao',b=>{
  b.append(el('p',null,`Ao nuôi được ${POND_MAX} con. Mua giống trước (vào túi), thả lúc nào cũng được. Thả giống, cho ăn một lần là cả ao lớn cùng lúc, rồi thu hoạch. Mỗi lần cho ăn tốn 1 thức ăn (xay ở máy xay thức ăn).`));
  const g=el('div','grid'); b.append(g);
  fryCards(g,()=>{ closePanel(); hintKey=''; toast(`Đang chọn ${lc(ITEM['f_'+pondSel].n)}. Bấm vào mặt nước ao để thả.`); }); }); }

/* ---------- animals: wander, hunger, products ---------- */
function tickAnimals(dt){ for(const a of animals){ const pen=RANCH.pens[a.sp], s=SPECIES[a.sp], m=a.m, st=aState(a);
    a.wait-=dt; let moving=false;
    if(a.wait<=0){ const dx=a.tx-a.x, dz=a.tz-a.z, d=Math.hypot(dx,dz);
      if(d<.12){ a.wait=1.2+Math.random()*3.8; a.tx=pen.x0+.6+Math.random()*(pen.x1-pen.x0+1-1.2); a.tz=pen.z0+.6+Math.random()*(pen.z1-pen.z0+1-1.2); }
      else { const sp=(a.sp==='cow'?.5:a.sp==='sheep'?.55:.7)*dt; a.x+=dx/d*Math.min(sp,d); a.z+=dz/d*Math.min(sp,d); moving=true; a.face+=Math.atan2(Math.sin(Math.atan2(dx,dz)-a.face),Math.cos(Math.atan2(dx,dz)-a.face))*Math.min(1,dt*6); } }
    a.walkT+=dt*(moving?7:0); const sw=moving?Math.sin(a.walkT)*.55:0; m.legs.forEach((l,i)=>{ l.rotation.x=(i%2?-sw:sw)*(i>1&&m.legs.length>2?-1:1); });
    m.g.position.set(a.x,a.y+(moving?Math.abs(Math.sin(a.walkT))*.03:0),a.z); m.g.rotation.y=a.face;
    if(m.head){ const peck=!moving && a.sp==='chicken'||!moving&&a.sp==='duck'? Math.max(0,Math.sin(clock*3+a.ph))*.5 : 0; m.head.rotation.x=peck*.6+(!moving&&a.sp==='cow'?Math.sin(clock*.8+a.ph)*.08:0); }
    const show=Math.hypot(a.x-P.x,a.z-P.z)<26 && (st==='ready'||st==='hungry'), ind=a.ind; ind.g.visible=show;
    if(show){ ind.rd.visible=st==='ready'; ind.hg.visible=st==='hungry'; ind.g.position.set(a.x,a.y+(a.sp==='cow'?1.7:a.sp==='sheep'?1.45:a.sp==='pig'?1.2:.95)+Math.sin(clock*2.4+a.ph)*.06,a.z); ind.g.rotation.y=clock*1.3; } } }
let AT=null;
function animalTarget(){ if(island!=='home' || !animals.length) return null; const fx=Math.sin(P.face), fz=Math.cos(P.face); let best=null, bd=9;
  for(const a of animals){ const dx=a.x-P.x, dz=a.z-P.z, d=Math.hypot(dx,dz); if(d>2.2 || Math.abs(P.y-a.y)>2) continue; const dot=d>.01?(dx*fx+dz*fz)/d:1; if(d>.9 && dot<.3) continue; const sc=d-dot*.6; if(sc<bd){ bd=sc; best=a; } } return best; }
function animalNearPoint(x,z){ let best=null, bd=1.3; for(const a of animals){ const d=Math.hypot(a.x-x,a.z-z); if(d<bd && Math.hypot(a.x-P.x,a.z-P.z)<3.4){ bd=d; best=a; } } return best; }
function animalInfo(a){ const s=SPECIES[a.sp], st=aState(a), nm=lc(s.n);
  if(st==='ready') return {v:`Thu ${lc(ITEM[s.prod].n)} từ ${nm}`,tool:'hand'};
  if(st==='hungry') return have('feed')>0 ? {v:`Cho ${nm} ăn`,tool:'hand'} : {v:`Cho ${nm} ăn`,bad:'Hết thức ăn. Xay ở máy xay thức ăn cạnh chuồng.'};
  const left=a.fed+animalT(a)-now(); return a.played ? {v:`${s.n} đang vui vẻ · có ${lc(ITEM[s.prod].n)} sau ${fmtLeft(left)}`,wait:1} : {v:`Chơi với ${nm} · ra ${lc(ITEM[s.prod].n)} nhanh hơn`,tool:'hand'}; }
function animalAct(a,first){ if(!first) return; const s=SPECIES[a.sp], st=aState(a), top=V1.set(a.x,a.y+1.2,a.z); P.face=Math.atan2(a.x-P.x,a.z-P.z);
  const say=()=>setTimeout(()=>sfx(s.snd,panOf(Math.floor(a.x),Math.floor(a.z))),380);
  if(st==='ready'){ const n=level('ranch')>=3 && Math.random()<.25 ? 2 : 1; give(s.prod,n); a.fed=0; a.played=false; gainXP('ranch',4+Math.round(ITEM[s.prod].p/10)); swing('pickup'); sfx('collect');
    burst(a.x,a.y+.6,a.z,[ITEM[s.prod].c,'#ffffff'],8,2); float(`+${n} ${ITEM[s.prod].n}${n>1?' (gấp đôi!)':''}`,top,n>1?'gold':null); dirtySave=true; return; }
  if(st==='hungry'){ if(have('feed')<1){ toast('Hết thức ăn chăn nuôi. Hãy xay lúa mì, ngô hoặc đậu nành ở máy xay thức ăn (xây trên lô đất phía đông chuồng trại).',3000); sfx('err'); return; }
    give('feed',-1); a.fed=now(); a.played=false; gainXP('ranch',1); swing('feed'); sfx('feed'); say(); burst(a.x,a.y+.3,a.z,['#c9a45c','#e2c27a'],6,1); float(`${s.n} ăn ngon!`,top);
    toast(`${s.n} sẽ cho ${lc(ITEM[s.prod].n)} sau khoảng ${fmtDur(animalT(a)/1000)}.`,3200); dirtySave=true; return; }
  if(!a.played){ a.played=true; gainXP('ranch',2); swing('play'); sfx('pet'); sfx(s.snd); burst(a.x,a.y+1,a.z,['#ff8fae','#ffd0dc','#ffffff'],8,2.5); float('Vui quá!',top); toast(`Chơi với ${lc(s.n)} xong, ${lc(ITEM[s.prod].n)} sẽ ra nhanh hơn một chút.`,3000); dirtySave=true; return; }
  toast(animalInfo(a).v,2400); }
function tickRanch(dt){ ranchG.visible=island==='home'; if(island!=='home') return; ranchSetup(); tickAnimals(dt); tickPond(dt);
  if(started && animals.length && clock>nextTalk){ nextTalk=clock+9+Math.random()*9; const a=animals[Math.floor(Math.random()*animals.length)];
    if(Math.hypot(a.x-P.x,a.z-P.z)<22 && ac && opt.music && !opt.muted) sfx(SPECIES[a.sp].snd,panOf(Math.floor(a.x),Math.floor(a.z))); }
  ringG.visible=false; if(AT && animals.includes(AT) && started){ ringG.visible=true; ringG.position.set(AT.x,AT.y+.03,AT.z); ringG.scale.set(AT.sp==='chicken'||AT.sp==='duck'?.8:1.3,.03,AT.sp==='chicken'||AT.sp==='duck'?.8:1.3); } }

/* ---------- Pip sells animals, feed and fry ---------- */
function buyAnimal(sp){ const s=SPECIES[sp], n=animals.filter(a=>a.sp===sp).length;
  if(n>=s.max){ toast(`Chuồng ${lc(s.n)} đã đầy (${s.max} con).`,2600); sfx('err'); return; }
  if(coins<s.cost){ toast(`Không đủ lá mua ${lc(s.n)} (${s.cost} lá).`,2600); sfx('err'); return; }
  coins-=s.cost; hud(); spawnAnimal(sp); sfx('coin'); sfx(s.snd); toast(`Đã mua 1 ${lc(s.n)}! Nó đang ở trong chuồng phía nam nhà. Hãy cho ăn để nó ra ${lc(ITEM[s.prod].n)}.`,4500); dirtySave=true; }
function millFeed(k,n){ n=Math.min(n,have(k)); if(n<=0){ toast(`Không có ${lc(ITEM[k].n)} để xay. Trồng thêm nhé.`,2600); sfx('err'); return; }
  give(k,-n); give('feed',n*MILL[k]); sfx('dig'); toast(`Xay ${n} ${lc(ITEM[k].n)} được ${n*MILL[k]} thức ăn chăn nuôi.`,2600); dirtySave=true; }
function millRow(k){ const r=el('div','row2');
  for(const [lab,n,cls] of [['Xay 1',1,'go alt'],['Xay hết',have(k),'go']]){ const b=el('button',cls,lab); b.type='button'; b.disabled=have(k)<1; if(!b.disabled) b.addEventListener('click',()=>{ millFeed(k,n); drawPanel(); }); r.append(b); } return r; }
function buyBait(n){ const c=n*BAIT_PRICE; if(coins<c){ toast(`Không đủ lá mua ${n} mồi câu (${c} lá).`,2600); sfx('err'); return; } coins-=c; hud(); give('bait',n); sfx('coin'); toast(`Đã mua ${n} mồi câu.`,2200); dirtySave=true; }
function openRanch(){ openPanel('Chuồng trại và ao cá',b=>{
  b.append(el('p',null,`Chuồng trại nằm ngay phía nam nhà, ao cá ở phía bắc ruộng. Thức ăn chăn nuôi được xay từ lúa mì, ngô và đậu nành ở máy xay thức ăn, phía đông chuồng trại. Bạn đang có ${have('feed')} thức ăn.`));
  b.append(el('h3',null,'Mồi câu')); const gb=el('div','grid'); b.append(gb);
  for(const n of [10,30]) card(gb,{c:ITEM.bait.c,name:`Gói ${n} mồi câu`,lines:[`${BAIT_PRICE} lá một mồi · mỗi lần thả câu tốn 1 mồi`,`Bạn đang có ${have('bait')} mồi`],btn:`Mua · ${n*BAIT_PRICE} lá`,onClick:()=>{ buyBait(n); drawPanel(); }});
  b.append(el('h3',null,'Vật nuôi')); const g=el('div','grid'); b.append(g);
  for(const sp in SPECIES){ const s=SPECIES[sp], n=animals.filter(a=>a.sp===sp).length;
    card(g,{c:ITEM[s.prod].c,name:s.n,lines:[`Cho ${lc(ITEM[s.prod].n)} sau ${fmtDur(s.t)} · Pip mua ${ITEM[s.prod].p} lá`,`Đang nuôi ${n}/${s.max}`],btn:n>=s.max?'Chuồng đã đầy':`Mua · ${s.cost} lá`,dis:n>=s.max,onClick:()=>{ buyAnimal(sp); drawPanel(); }}); }
  b.append(el('h3',null,'Cá giống thả ao')); const gp=el('div','grid'); b.append(gp);
  fryCards(gp,()=>drawPanel());
  b.append(el('p','note','Cá giống tính tiền lúc thả xuống ao. Nuôi cá giống nào thì bấm chọn ở đây hoặc bấm vào thẻ cá giống khi đứng cạnh ao.')); }); }
