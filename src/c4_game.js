
/* ================= tools and the forge ================= */
const TIERS=['thường','đồng','sắt','pha lê'], TIERC=['#9b9ea6','#d08a5c','#e4e8ee','#7fe3f0'];
const TOOLDEF={
  axe:{n:'Rìu',cost:[null,{coins:80,copper:5,wood:5},{coins:200,iron:5,wood:8},{coins:480,crystal:3,iron:4,gold:2}],fx:['Chặt một cây mất 4 nhát','3 nhát mỗi cây, thêm 1 gỗ','2 nhát mỗi cây, thêm 2 gỗ','1 nhát mỗi cây, thêm 3 gỗ']},
  pick:{n:'Cuốc chim',cost:[null,{coins:80,copper:6,stone:10},{coins:220,iron:6,copper:4},{coins:520,crystal:4,iron:6,gold:2}],fx:['Đập đá và quặng đồng','Đào được quặng sắt, phá được cửa đá nứt','Đào được pha lê và quặng vàng','Đào nhanh nhất, 25% ra gấp đôi quặng']},
  rod:{n:'Cần câu',cost:[null,{coins:60,copper:4,wood:4},{coins:180,iron:4,copper:2},{coins:460,crystal:3,gold:2}],fx:['Câu cá thường','Có thêm thời gian giật cần','Câu được cá vàng mây','Câu được cá ánh sao, cá hiếm nhiều hơn']}};
let tools={axe:0,pick:0,rod:0}, balloonOK=false, island='home', isl={}, flight=null;
const toolName=k=>TOOLDEF[k].n+(tools[k]?' '+TIERS[tools[k]]:'');
function paintTools(){ TOOLS.axe.children[1].material=mtl(TIERC[tools.axe]); for(const i of [1,2,3]) TOOLS.pick.children[i].material=mtl(TIERC[tools.pick]);
  TOOLS.rod.children[0].material=mtl(['#c59a63','#d08a5c','#cfd5dd','#7fe3f0'][tools.rod]); }
function costOK(c){ for(const k in c){ if(k==='coins'){ if(coins<c.coins) return false; } else if(have(k)<c[k]) return false; } return true; }
const costTxt=c=>Object.entries(c).map(([k,n])=>k==='coins'?`${n} lá (có ${coins})`:`${n} ${ITEM[k].n} (có ${have(k)})`).join(' · ');
function pay(c){ for(const k in c){ if(k==='coins') coins-=c.coins; else give(k,-c[k]); } hud(); }
function upgrade(k){ const t=tools[k], c=TOOLDEF[k].cost[t+1]; if(t>=3) return; if(!costOK(c)){ toast('Chưa đủ nguyên liệu.'); sfx('err'); return; }
  pay(c); tools[k]=t+1; paintTools(); dirtySave=true; sfx('forge'); burst(FORGE.x+1.5,FORGE.y+1.5,FORGE.z+1,['#ffb347','#ffe27a','#ffffff'],14,3);
  toast(`Đã rèn ${toolName(k)}! ${TOOLDEF[k].fx[t+1]}.`,4500); drawPanel(); }
function openForge(){ openPanel('Lò rèn',b=>{
  b.append(el('p',null,'Rèn công cụ tốt hơn bằng quặng và lá. Công cụ tốt làm nhanh hơn, mở khóa quặng mới và câu được cá hiếm.'));
  const g=el('div','grid'); b.append(g);
  for(const k in TOOLDEF){ const D=TOOLDEF[k], t=tools[k], lines=['Hiện tại: '+D.fx[t]];
    if(t<3){ lines.push(`Bậc ${TIERS[t+1]}: ${D.fx[t+1]}`); lines.push('Cần: '+costTxt(D.cost[t+1])); }
    card(g,{c:TIERC[t],name:toolName(k),lv:'Bậc '+t,lines,btn:t<3?`Rèn ${D.n.toLowerCase()} ${TIERS[t+1]}`:'Đã tốt nhất',dis:t>=3||!costOK(D.cost[t+1]),onClick:()=>upgrade(k)}); }
  b.append(el('p','note','Quặng đồng có trên sườn núi và trong hang. Quặng sắt và pha lê nằm sâu trong Hang Pha Lê. Quặng vàng chỉ có ở Đảo Cát Hoàng Hôn.')); }); }
const forgeG=new T.Group(); scene.add(forgeG); let forgeFire=null;
function buildForge(){ const g=forgeG; g.position.set(FORGE.x+1.5,FORGE.y,FORGE.z+1);
  vb(g,1.5,1.5,1.5,'#8d8f99',-.7,.75,0); vb(g,1.3,.2,1.3,'#7a7c86',-.7,1.6,0); vb(g,.5,1.4,.5,'#7a7c86',-.95,2.3,-.3); vb(g,.6,.55,.08,'#2b2420',-.7,.55,.73);
  forgeFire=new T.Mesh(BOXG,new T.MeshBasicMaterial({color:new T.Color().fromArray(lin('#ff9a3c'))})); forgeFire.scale.set(.46,.3,.06); forgeFire.position.set(-.7,.45,.76); g.add(forgeFire);
  vb(g,.5,.45,.4,'#5a5a60',.8,.22,.1); vb(g,.8,.18,.4,'#6e6e76',.8,.53,.1); vb(g,.22,.1,.3,'#6e6e76',1.25,.55,.1); vb(g,.05,.3,.05,'#8a5a36',.7,.75,.05); vb(g,.16,.1,.1,'#9b9a8a',.7,.92,.05);
  vb(g,.08,1.2,.08,'#8a5a36',1.3,.6,-.8); vb(g,.08,1.2,.08,'#8a5a36',.3,.6,-.8); vb(g,1.1,.08,.08,'#8a5a36',.8,1.15,-.8); vb(g,.06,.3,.2,'#c9ccd2',.55,.9,-.78); vb(g,.06,.3,.2,'#d08a5c',.85,.9,-.78); }

/* ================= forage: each region grows its own thing ================= */
const FORAGE_OF={1:'starflower',2:'goldshroom',3:'jfruit',4:'snowflower',5:'pearl',8:'dates',9:'fossil',10:'dflower'};
const forage=new Map(), smalls=new Map();
function forageModel(k){ const g=new T.Group();
  if(k==='starflower'){ vb(g,.06,.4,.06,'#4f9a45',0,.2,0); vb(g,.36,.06,.12,'#ffe27a',0,.44,0); vb(g,.12,.06,.36,'#ffe27a',0,.44,0); vb(g,.1,.08,.1,'#f5a623',0,.48,0); }
  else if(k==='goldshroom'){ vb(g,.12,.22,.12,'#f4ead8',0,.11,0); vb(g,.4,.14,.4,'#f2c14e',0,.27,0); vb(g,.22,.07,.22,'#f7d76b',0,.37,0); vb(g,.08,.04,.08,'#fff6d6',.1,.35,.08); }
  else if(k==='jfruit'){ vb(g,.44,.24,.44,'#2f8f4e',0,.12,0); for(const [x,z] of [[.14,.1],[-.12,.14],[.05,-.15],[-.15,-.06]]) vb(g,.11,.11,.11,'#c2185b',x,.28,z); }
  else if(k==='snowflower'){ vb(g,.05,.3,.05,'#6f9a7a',0,.15,0); vb(g,.3,.05,.12,'#ffffff',0,.32,0); vb(g,.12,.05,.3,'#ffffff',0,.32,0); vb(g,.08,.06,.08,'#ffd24d',0,.35,0); }
  else if(k==='pearl'){ vb(g,.4,.08,.32,'#f3d9e2',0,.04,0); const t=vb(g,.38,.06,.3,'#ead0da',0,.2,-.1); t.rotation.x=-.7; vb(g,.11,.11,.11,'#ffffff',0,.13,.03); }
  else if(k==='dates'){ vb(g,.34,.16,.34,'#a0703f',0,.08,0); for(const [x,z] of [[.08,.06],[-.07,.08],[.02,-.08],[-.08,-.06],[.09,-.05]]) vb(g,.09,.12,.09,x>0?'#b5652d':'#c97a3a',x,.2,z); }
  else if(k==='fossil'){ vb(g,.5,.05,.1,'#efe4cc',0,.03,0); vb(g,.1,.05,.36,'#efe4cc',.2,.03,.1); vb(g,.26,.05,.1,'#e6d8bb',.06,.03,.24); vb(g,.12,.07,.12,'#e6d8bb',-.22,.04,0); }
  else { vb(g,.06,.3,.06,'#6a9a4a',0,.15,0); vb(g,.26,.18,.26,'#e8559a',0,.36,0); vb(g,.1,.06,.1,'#ffd24d',0,.47,0); }
  return g; }
function addForage(i,k){ if(forage.has(i)) return; const [x,y,z]=XYZ(i), g=forageModel(k); g.position.set(x+.5,y,z+.5); g.rotation.y=hash(x,y,z)*6.28; scene.add(g); forage.set(i,{k,g}); }
function removeForage(i){ const f=forage.get(i); if(!f) return; scene.remove(f.g); forage.delete(i); }
function pickForage(i,t){ const f=forage.get(i); if(!f) return; removeForage(i); give(f.k,1); gainXP('treasure',3); swing('pickup'); sfx('forage');
  float('+1 '+ITEM[f.k].n,V1.set(t.x+.5,t.y+1,t.z+.5),'gold'); burst(t.x+.5,t.y+.5,t.z+.5,[ITEM[f.k].c,'#ffffff'],6); dirtySave=true; }

/* ================= secrets: hidden small chests and the desert sun stones ================= */
const SMALL_LOOT={1:['carrot','pumpkin','coin','starflower'],2:['wood','goldshroom','coin'],3:['jfruit','vase','coin'],4:['iron','copper','snowflower'],5:['pearl','carp','coin'],6:['crystal','iron','gem'],8:['dates','gold','coin'],9:['gold','fossil','vase'],10:['gem','dflower','coin']};
function cellRegion(x,y,z){ const c=C(x,z); if(island==='home' && topH[c]>y+2 && mInf[c]>.2) return 6; return biome[c]; }
function openSmall(t){ const r=cellRegion(t.x,t.y,t.z); setB(t.x,t.y,t.z,AIR); for(const [k,v] of smalls) if(v===I(t.x,t.y,t.z)) smalls.delete(k);
  const n=25+Math.floor(Math.random()*40), pool=SMALL_LOOT[r]||['coin','wood'], k=pool[Math.floor(Math.random()*pool.length)], q=Math.random()<.4?2:1;
  coins+=n; hud(); give(k,q); gainXP('treasure',10); swing('pickup'); sfx('chest'); burst(t.x+.5,t.y+.8,t.z+.5,['#dfe3ea','#ffe9a3','#ffffff'],12,3);
  float(`+${n} lá · +${q} ${ITEM[k].n}`,V1.set(t.x+.5,t.y+1.4,t.z+.5),'leaf'); toast('Rương nhỏ bí mật! Mỗi lần vùng này thay đổi, một rương mới sẽ trốn ở chỗ khác.',4200); }
function lightSun(t){ setB(t.x,t.y,t.z,SUL); gainXP('treasure',8); swing('pickup'); sfx('sunstone'); burst(t.x+.5,t.y+1,t.z+.5,['#ffd34d','#fff3b0'],12,3);
  const lit=W.suns.filter(([x,y,z])=>get(x,y,z)===SUL).length;
  if(lit>=W.suns.length){ for(const [x,y,z] of W.pyrDoor) setB(x,y,z,AIR); setTimeout(()=>sfx('chest'),400); toast('Cả 3 đá mặt trời đã sáng! Cửa Kim Tự Tháp Cát đã mở ra.',5500); }
  else toast(`Đá mặt trời đã sáng (${lit}/${W.suns.length}). Còn ${W.suns.length-lit} viên nữa ở đâu đó trên đảo.`,4200); }

/* ================= regions change a little 3–5 minutes after Momo leaves them ================= */
const REG_ISL={home:[1,2,3,4,5,6],desert:[8,9,10]};
let regS={};
const dueMs=()=>(180+Math.random()*120)*1000;
function regInit(saved){ regS={}; for(const r of REG_ISL[island]){ const s=saved && saved[r]; regS[r]=s ? {left:s.left==null?null:+s.left,due:+s.due||dueMs(),done:!!s.done} : {left:now(),due:dueMs(),done:false}; } }
function regLeave(r){ const s=regS[r]; if(s){ s.left=now(); s.due=dueMs(); s.done=false; } }
function regEnter(r){ const s=regS[r]; if(!s) return false; const ch=s.done; s.done=false; s.left=null; return ch; }
function tickRegions(){ const t=now(); for(const r in regS){ const s=regS[r]; if(+r===curRegion || s.done || s.left==null || t-s.left<s.due) continue; refreshRegion(+r); s.done=true; dirtySave=true; } }
function spot(r,ok,minD){ for(let k=0;k<1500;k++){ const x=1+Math.floor(Math.random()*(SX-2)), z=1+Math.floor(Math.random()*(SZ-2)), c=C(x,z); if(biome[c]!==r) continue;
    const y=topH[c]; if(y<0 || Math.hypot(x-P.x,z-P.z)<(minD||28) || get(x,y+1,z)!==AIR || get(x,y+2,z)!==AIR || forage.has(I(x,y+1,z))) continue;
    if(island==='home' && homeDist(x,z)<13) continue; if(ok(vox[I(x,y,z)],x,y,z,c)) return [x,y,z]; }
  return null; }
function caveSpot(){ for(let k=0;k<200;k++){ const p=W.cave[Math.floor(Math.random()*W.cave.length)]; if(!p) return null; const x=Math.floor(p[0]+(Math.random()-.5)*3), z=Math.floor(p[2]+(Math.random()-.5)*3); let y=Math.floor(p[1]);
    while(y>0 && get(x,y,z)===AIR) y--; if(Math.hypot(x-P.x,z-P.z)<16) continue; if(BL[get(x,y,z)].solid && get(x,y+1,z)===AIR && get(x,y+2,z)===AIR) return [x,y,z]; } return null; }
function oreWalls(near,want,maxR){ let n=0; for(let k=0;k<900 && n<want.length;k++){ const p=near(); if(!p) break; const x=Math.floor(p[0]+(Math.random()-.5)*2*maxR), y=Math.floor(p[1]+(Math.random()-.5)*2*maxR), z=Math.floor(p[2]+(Math.random()-.5)*2*maxR);
    const t=get(x,y,z); if(![STN,DRK,RCK,RS1,RS2,RS3].includes(t) || Math.hypot(x-P.x,z-P.z)<16) continue;
    if(get(x+1,y,z)!==AIR && get(x-1,y,z)!==AIR && get(x,y+1,z)!==AIR && get(x,y,z+1)!==AIR && get(x,y,z-1)!==AIR) continue; setB(x,y,z,want[n++]); } }
function placeSmall(r){ const old=smalls.get(r); if(old!=null && vox[old]===SCH){ const [x,y,z]=XYZ(old); setB(x,y,z,AIR); } smalls.delete(r);
  let p=null; if(r===6) p=caveSpot(); else if(r===2 || r===3 || r===8) p=spot(r,(t,x,y,z,c)=>(t===GRS||t===SND) && allH[c]>y+2) || spot(r,t=>t===GRS||t===SND);
  else p=spot(r,(t,x,y,z)=>t!==WTR && t!==PTH && t!==FRM && t!==FLD && BL[t].solid && BL[t].opaque);
  if(!p) return; const [x,y,z]=p; setB(x,y+1,z,SCH); smalls.set(r,I(x,y+1,z)); }
function placeForage(r,n){ const k=FORAGE_OF[r]; if(!k) return; let have0=0; for(const [i] of forage){ const [x,,z]=XYZ(i); if(biome[C(x,z)]===r) have0++; }
  for(let j=0;j<n && have0<4;j++){ const ok = r===4 ? (t,x,y)=>(t===SNW||t===STN) && y>G+16 : r===5 ? t=>t===SND : r===9 ? t=>t===SND||t===RS2 : r===10 ? t=>t===SND : t=>t===GRS||t===SND;
    const p=spot(r,ok,20); if(!p) continue; const [x,y,z]=p; const i=I(x,y+1,z); if(W.deco.delete(i)) decoDirty=true; addForage(i,k); have0++; } }
function refreshRegion(r){
  for(const [id] of felled){ const tr=W.trees[id]; if(tr && biome[C(tr.x,tr.z)]===r && Math.hypot(tr.x-P.x,tr.z-P.z)>20) regrowTree(id); }
  if(sparks.size<48){ for(let j=0;j<2;j++){ const p= r===6 ? caveSpot() : spot(r,(t,x,y,z)=>sparkleOK(x,y,z)); if(p){ const [x,y,z]=p; if(sparkleOK(x,y,z)){ W.sparkOrig.set(I(x,y,z),vox[I(x,y,z)]); setB(x,y,z,SPK); } } } }
  placeForage(r,2);
  if(r===4) oreWalls(()=>{ const p=spot(4,t=>t===STN||t===SNW,20); return p; },[CPR,CPR,CPR,IRN],1);
  if(r===6) oreWalls(()=>W.cave[Math.floor(Math.random()*W.cave.length)],[CPR,CPR,IRN,IRN,IRN,CRY,CRY],3);
  if(r===9) oreWalls(()=>spot(9,t=>t===RS1||t===RS2||t===RS3||t===SND,20),[GLD,GLD,CPR,CPR],3);
  if(Math.random()<.6) placeSmall(r);
  if(r===1 || r===2 || r===3 || r===10){ const keys=[...W.deco.keys()].filter(i=>{ const [x,,z]=XYZ(i); return biome[C(x,z)]===r && Math.hypot(x-P.x,z-P.z)>25; });
    for(let j=0;j<6 && keys.length;j++){ const i=keys.splice(Math.floor(Math.random()*keys.length),1)[0], k=W.deco.get(i); W.deco.delete(i); const p=spot(r,t=>t===GRS||t===SND,25); if(p) W.deco.set(I(p[0],p[1]+1,p[2]),k); }
    decoDirty=true; } }

/* ================= the balloon: repair it, then fly between the floating islands ================= */
const balloonG=new T.Group(); scene.add(balloonG); let balEnv=null, deflG=null, flame=null; const BP={x:0,y:0,z:0};
function buildBalloon(){ const g=balloonG;
  vb(g,2.6,1.05,2.6,'#a8743f',0,.55,0); vb(g,2.8,.14,2.8,'#7a5030',0,1.1,0); for(const [x,z] of [[1.2,1.2],[-1.2,1.2],[1.2,-1.2],[-1.2,-1.2]]){ const r=vb(g,.06,2.8,.06,'#e8d6a8',x*.8,2.5,z*.8); r.rotation.set(z*.18,0,-x*.18); }
  vb(g,.4,.3,.4,'#5a5a60',0,2.6,0);
  flame=new T.Mesh(BOXG,new T.MeshBasicMaterial({color:new T.Color().fromArray(lin('#ffb347'))})); flame.scale.set(.22,.4,.22); flame.position.set(0,2.95,0); g.add(flame);
  balEnv=new T.Group(); g.add(balEnv);
  [[1.5,'#e5533f'],[2.8,'#fff4e0'],[3.6,'#e5533f'],[4,'#fff4e0'],[4.1,'#e5533f'],[3.8,'#fff4e0'],[3.2,'#e5533f'],[2.2,'#fff4e0'],[1,'#e5533f']].forEach(([w,c],i)=>vb(balEnv,w,.62,w,c,0,3.5+i*.62,0));
  deflG=new T.Group(); g.add(deflG); vb(deflG,3.4,.18,2.6,'#e5533f',.2,1.3,0); vb(deflG,1.4,.2,1,'#fff4e0',-.4,1.42,.3); vb(deflG,.5,.22,.5,'#c99a62',.9,1.45,-.5); }
function placeBalloon(){ const d=W.dock; balloonG.visible=!!d; if(!d) return; Object.assign(BP,{x:d.x+1.5,y:d.y,z:d.z+1.5}); balloonG.position.set(BP.x,BP.y,BP.z); balEnv.visible=balloonOK; deflG.visible=!balloonOK; flame.visible=balloonOK; }
function openBalloon(){ openPanel('Khinh khí cầu',b=>{ const g=el('div','grid');
  if(!balloonOK){ b.append(el('p',null,'Chiếc khinh khí cầu cũ bị rách một mảng lớn. Sửa xong là bay được tới hòn đảo khác trong cụm đảo bay.')); b.append(g);
    const c={coins:150,wood:10}; card(g,{c:'#e5533f',name:'Sửa khinh khí cầu',lines:['Cần: '+costTxt(c)],btn:'Sửa ngay',dis:!costOK(c),onClick:()=>{ pay(c); balloonOK=true; placeBalloon(); sfx('levelup'); dirtySave=true; toast('Khinh khí cầu đã sẵn sàng bay!',3500); drawPanel(); }}); return; }
  b.append(el('p',null,'Chọn nơi muốn bay tới. Chuyến bay qua biển mây mất vài giây.')); b.append(g);
  for(const id in ISLANDS){ if(id===island) continue; const D=ISLANDS[id], s=isl[id];
    card(g,{c:D.c,name:D.n,lines:[D.desc,s?`Rương vàng đã mở: ${s.chestsOpen||0}/${s.chestsTotal||'?'}`:'Chưa từng tới'],btn:'Bay tới đây',onClick:()=>{ closePanel(); startFlight(id); }}); } }); }
function startFlight(dest){ if(COOP.on){ toast('Khinh khí cầu chưa bay được khi chơi co-op. Về đảo của mình để đi thăm đảo khác nhé.',4200); return; } if(fish) cancelFish(); setMode('work'); flight={dest,t:0,swapped:false,from:{x:BP.x,y:BP.y,z:BP.z}}; sfx(hasSnd('balloon_fire')?'balloon_fire':'cast'); view.distT=18; }
function tickFlight(dt){ const f=flight, B=BP; B.set=(x,y,z)=>{ B.x=x; B.y=y; B.z=z; }; f.t+=dt; flame.scale.y=.4+Math.random()*.2;
  if(!f.swapped){ const a=Math.min(1,f.t/3.2); B.set(f.from.x+a*a*16,f.from.y+a*26,f.from.z+a*a*8);
    if(f.t>2.2) $('#cloudfx').classList.add('show'); if(f.t>3.3){ swapIsland(f.dest); f.swapped=true; f.t=0; f.to={x:W.dock.x+1.5,y:W.dock.y,z:W.dock.z+1.5}; } }
  else { const a=Math.min(1,f.t/4.4), e=1-(1-a)*(1-a); B.set(f.to.x-(1-e)*16,f.to.y+(1-e)*26,f.to.z-(1-e)*8); if(f.t>.5) $('#cloudfx').classList.remove('show'); if(a>=1){ balloonG.position.set(B.x,B.y,B.z); land(); return; } }
  if(flight) balloonG.position.set(B.x,B.y,B.z); Object.assign(P,{x:B.x,y:B.y+.15,z:B.z,vx:0,vy:0,vz:0}); P.visY=P.y; }
function land(){ flight=null; sfx('balloon_land'); view.distT=13; const d=W.dock;
  for(const [ox,oz] of [[1.5,-1.2],[1.5,4.2],[-1.2,1.5],[4.2,1.5]]){ const x=d.x+ox, z=d.z+oz; let y=d.y+2; while(y>1 && !boxHit(x,y-1,z,HW,PH)) y--; if(!boxHit(x,y,z,HW,PH)){ Object.assign(P,{x,y,z}); P.visY=y; break; } }
  curRegion=-1; regCand=-1; showBanner(ISLANDS[island].n,island==='home'?'Về nhà rồi!':'Một hòn đảo mới trong cụm đảo bay'); saveNow(); }
function stashIsland(){ const ed=[]; for(const [i,t] of edits) ed.push(i,t); const sp=[]; for(const [i,t] of W.sparkOrig) sp.push(i,t);
  return {edits:ed,spark:sp,felled:[...felled],farms:[...farms].map(([i,f])=>[i,f.c,f.at]),forage:[...forage].map(([i,f])=>[i,f.k]),smalls:[...smalls],reg:regS,
    p:[+P.x.toFixed(2),+P.y.toFixed(2),+P.z.toFixed(2),+P.face.toFixed(2)],chestsOpen:openedCount(),chestsTotal:W.chests.length}; }
function clearIslandVisuals(){ for(const ch of chunks){ for(const k of ['o','g','w','l']) if(ch[k]){ scene.remove(ch[k]); ch[k].geometry.dispose(); ch[k]=null; } ch.dirty=true; ch.ldirty=true; ch.built=false; ch.vis=false; }
  for(const i of [...forage.keys()]) removeForage(i); for(const v of cropVis.values()) scene.remove(v.g); cropVis.clear(); }
function loadIsland(s){ digLog.clear(); edits.clear(); farms.clear(); felled.clear(); sparks.clear(); smalls.clear();
  ISLANDS[island].gen();
  if(s){ const ed=Array.isArray(s.edits)?s.edits:[]; for(let k=0;k+1<ed.length;k+=2){ const i=ed[k]|0, t=ed[k+1]|0; if(i>=0 && i<vox.length && BL[t]){ vox[i]=t; edits.set(i,t); } }
    for(let z=0;z<SZ;z++) for(let x=0;x<SX;x++) recalcCol(x,z); lodAll();
    if(Array.isArray(s.spark)){ W.sparkOrig=new Map(); for(let k=0;k+1<s.spark.length;k+=2) if(vox[s.spark[k]|0]===SPK) W.sparkOrig.set(s.spark[k]|0,s.spark[k+1]|0); }
    for(const [i] of W.deco){ const below=i-SX*SZ; if(vox[i]!==AIR || below<0 || !BL[vox[below]].solid) W.deco.delete(i); }
    (Array.isArray(s.farms)?s.farms:[]).forEach(f=>{ if(Array.isArray(f) && (vox[f[0]|0]===FRM || vox[f[0]|0]===FLD) && CROP[f[1]]){ if(vox[f[0]|0]===FLD){ vox[f[0]|0]=FRM; edits.set(f[0]|0,FRM); } farms.set(f[0]|0,{c:f[1],at:+f[2]||0}); } });
    (Array.isArray(s.felled)?s.felled:[]).forEach(f=>{ if(Array.isArray(f) && W.trees[f[0]|0]) felled.set(f[0]|0,+f[1]||0); });
    (Array.isArray(s.forage)?s.forage:[]).forEach(f=>{ if(Array.isArray(f) && ITEM[f[1]] && vox[f[0]|0]===AIR) addForage(f[0]|0,f[1]); });
    (Array.isArray(s.smalls)?s.smalls:[]).forEach(f=>{ if(Array.isArray(f) && vox[f[1]|0]===SCH) smalls.set(+f[0],f[1]|0); });
    regInit(s.reg); }
  else { regInit(null); for(const r of REG_ISL[island]){ placeForage(r,2); if(r!==1 && Math.random()<.5) placeSmall(r); } }
  for(let i=0;i<vox.length;i++) if(vox[i]===SPK) sparks.add(i);
  stallG.visible=forgeG.visible=island==='home'; placeBalloon(); mmAll(); rebuildDeco(); hintKey=''; }
function swapIsland(dest){ isl[island]=stashIsland(); clearIslandVisuals(); island=dest; loadIsland(isl[dest]); const d=W.dock; Object.assign(P,{x:d.x+1.5,y:d.y+26,z:d.z+1.5}); camT.set(P.x,P.y+1,P.z); }
