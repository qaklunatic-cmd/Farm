/* ================= buildings: feed mill, workshop, market stall =================
   Bought once, placed anywhere flat on Đảo Nhà, knocked down (packed away) and placed again somewhere else for free.
   Shape is a template in local cells: lx across the front, lz from the back wall (0) to the counter row (d). */
const BUILD={
  mill:{n:'Máy xay thức ăn',cost:{coins:60,wood:6,stone:6},desc:'Xay lúa mì, ngô và đậu nành thành thức ăn chăn nuôi.',slots:2,c:'#e2b93b'},
  ws:{n:'Xưởng chế biến',cost:{coins:400,wood:20,stone:20,copper:6},desc:'Biến nông sản và sản phẩm chăn nuôi thành thành phẩm bán được giá cao.',slots:3,c:'#e27c4a'},
  market:{n:'Sạp thu mua',cost:{coins:150,wood:12},desc:'Thu mua mọi hàng hóa cao hơn Pip 20%, có đơn hàng giá hời, và là nơi duy nhất mua thành phẩm.',slots:0,c:'#5fb04a'}};
const TPL={
  mill:{w:3,d:3,cnt:[[1,3]],wall:(x,z)=>z===0||x===0||x===2?3:0,win:[],top:1},
  ws:{w:4,d:5,cnt:[[1,5],[2,5]],wall:(x,z)=>z===0||x===0||x===3?3:0,win:[[0,2],[3,2]],top:1},
  market:{w:4,d:3,cnt:[[1,3],[2,3]],wall:(x,z)=>z===0?2:(x===0||x===3)?3:0,win:[],top:0}};
/* suggested first spots (the signs placed by world gen) */
const DEFLOT={mill:{o:[108,140],f:[1,0]},ws:{o:[108,145],f:[1,0]},market:{o:[100,120],f:[0,1]}};
const MILL_T=5, MARKET_MUL=1.2, KNOCK=4;
const RECIPE={
  bread:{in:{wheat:3,egg:1},t:90}, popcorn:{in:{corn:2},t:60}, tofu:{in:{soy:2},t:90}, carrotcake:{in:{carrot:2,egg:1,wheat:1},t:120},
  sauce:{in:{tomato:3},t:120}, juice:{in:{apple:3},t:120}, jam:{in:{straw:3},t:150}, cloth:{in:{wool:2},t:150},
  cheese:{in:{milk:2},t:180}, pie:{in:{pumpkin:1,duckegg:2,milk:1},t:210}};
const GROUND_OK=new Set([GRS,DRT,SAN,PTH]), BPARTS=new Set([BWL,BRF,BPK,BWN]);
/* st: 0 not bought yet, 1 standing (o,f,y,orig), 2 packed away */
let bld={mill:{st:0},ws:{st:0},market:{st:0}}, proc={mill:[],ws:[]}, bldDirty=true, cellOwner=new Map(), placingBld=null, bldPlan=null, knock={k:null,n:0,t:0}, bldMig=false;
const bldG=new T.Group(); scene.add(bldG); let bldVis=[];
const built=k=>bld[k].st===1;
const jobDone=j=>now()-j.at>=j.t*1000;
const jobOut=(k,j)=>k==='mill' ? ['feed',j.n*MILL[j.r]] : [j.r,1];

/* ---------- geometry of one placement ---------- */
function bgeo(k,o,f,y){ const t=TPL[k], R=[-f[1],f[0]], W2=(lx,lz)=>[o[0]+R[0]*lx+f[0]*lz, o[1]+R[1]*lx+f[1]*lz];
  const pt=(lx,lz)=>{ const [x,z]=W2(0,0); return [x+.5+R[0]*lx+f[0]*lz, z+.5+R[1]*lx+f[1]*lz]; };
  const floor=[], walls=[], roof=[], wins=[], cnt=[], area=[];
  for(let lx=0;lx<t.w;lx++) for(let lz=0;lz<t.d;lz++){ const [x,z]=W2(lx,lz); floor.push([x,y,z]); const h=t.wall(lx,lz);
    const win=t.win.some(q=>q[0]===lx&&q[1]===lz); for(let yy=1;yy<=h;yy++) (win&&yy===2?wins:walls).push([x,y+yy,z]); if(t.top) roof.push([x,y+5,z]); }
  for(let lx=-1;lx<=t.w;lx++) for(let lz=-1;lz<=t.d;lz++){ const [x,z]=W2(lx,lz); roof.push([x,y+4,z]); area.push([x,z,lx,lz]); }
  for(const [lx,lz] of t.cnt){ const [x,z]=W2(lx,lz); cnt.push([x,y+1,z]); }
  return {k,o,f,y,R,pt,floor,walls,roof,wins,cnt,area}; }
const bgeoOf=k=>{ const b=bld[k]; return bgeo(k,b.o,b.f,b.y); };

/* where a building would go if placed now: in front of the player, counter facing the player */
function planHere(k){ const fx=Math.sin(P.face), fz=Math.cos(P.face), d=Math.abs(fx)>=Math.abs(fz)?[Math.sign(fx)||1,0]:[0,Math.sign(fz)||1];
  const f=[-d[0],-d[1]], R=[-f[1],f[0]], t=TPL[k], dist=(t.d+1)/2+1.3, cx=P.x+d[0]*dist, cz=P.z+d[1]*dist;
  const o=[Math.round(cx-.5-R[0]*(t.w-1)/2-f[0]*(t.d-1)/2), Math.round(cz-.5-R[1]*(t.w-1)/2-f[1]*(t.d-1)/2)];
  return checkPlan(bgeo(k,o,f,Math.floor(P.y+.05)-1)); }
function checkPlan(g){ g.ok=false;
  if(island!=='home'){ g.why='Chỉ xây công trình được ở Đảo Nhà.'; return g; }
  const own=new Set(built(g.k)?bgeoOf(g.k).floor.map(c=>c[0]+','+c[2]):[]);
  for(const [x,y,z] of [...g.floor,...g.cnt.map(c=>[c[0],c[1]-1,c[2]])]){ if(!inB(x,y,z)){ g.why='Ra ngoài mép đảo rồi.'; return g; }
    const t=get(x,y,z); if(!GROUND_OK.has(t) && !own.has(x+','+z)){ g.why=t===FRM||t===FLD?'Đang đè lên ruộng. Chọn chỗ khác nhé.':t===WTR?'Không xây trên nước được.':'Mặt đất chỗ này không phẳng.'; return g; } }
  for(const [x,z] of g.area){ for(let yy=g.y+1;yy<=g.y+5;yy++){ const t=get(x,yy,z); if(t!==AIR && !(own.size && (BPARTS.has(t)||t===BLD)) && !(t===BLD && signAt(x,z))){ g.why='Chỗ này bị vướng (cây, đá, nhà hoặc đất cao). Dọn trống hoặc chọn chỗ khác.'; return g; } } }
  for(const [x,z] of g.area) if(P.x>x-.3 && P.x<x+1.3 && P.z>z-.3 && P.z<z+1.3){ g.why='Lùi ra một chút, bạn đang đứng trong chỗ xây.'; return g; }
  g.ok=true; return g; }

const signAt=(x,z)=>Object.keys(bld).some(k=>bld[k].st===0 && LOTS[k].cnt.some(c=>c[0]===x&&c[1]===z));
/* ---------- voxels ---------- */
function putVoxels(g){ for(const c of g.floor) setB(...c,BPK); for(const c of g.walls) setB(...c,BWL); for(const c of g.wins) setB(...c,BWN); for(const c of g.roof) setB(...c,BRF); for(const c of g.cnt) setB(...c,BLD); }
function indexCells(){ cellOwner.clear(); for(const k in bld) if(built(k)){ const g=bgeoOf(k); for(const c of [...g.floor,...g.walls,...g.wins,...g.roof]) cellOwner.set(I(...c),k); } }
function clearSigns(k){ for(const [x,z] of LOTS[k].cnt) if(get(x,G+1,z)===BLD && !Object.keys(bld).some(q=>built(q) && bgeoOf(q).cnt.some(c=>c[0]===x&&c[2]===z))) setB(x,G+1,z,AIR); }
function placeBuilding(k,g){ const b=bld[k], first=b.st===0;
  if(first && !costOK(BUILD[k].cost)){ toast(`Chưa đủ nguyên liệu để xây ${BUILD[k].n}: cần ${costTxt(BUILD[k].cost)}.`,4000); sfx('err'); return false; }
  if(built(k)) packVoxels(k);
  if(first) pay(BUILD[k].cost);
  b.st=1; b.o=g.o; b.f=g.f; b.y=g.y; b.orig=g.floor.map(c=>get(...c)); clearSigns(k); putVoxels(g); indexCells(); bldDirty=true;
  swing('hammer'); sfx('build_done'); const c=g.pt((TPL[k].w-1)/2,(TPL[k].d-1)/2); burst(c[0],g.y+2.5,c[1],['#f5c451','#ffffff','#dcae74'],22,4); if(first) gainXP('farm',10);
  toast(first?`Đã xây xong ${BUILD[k].n}! Bấm vào quầy phía trước để dùng. Muốn dời đi thì đập vào tường ${KNOCK} nhát.`:`Đã dựng lại ${BUILD[k].n} ở chỗ mới.`,4500); dirtySave=true; return true; }
function packVoxels(k){ const b=bld[k], g=bgeoOf(k);
  for(const c of [...g.roof,...g.walls,...g.wins,...g.cnt]) if(BPARTS.has(get(...c))||get(...c)===BLD) setB(...c,AIR);
  g.floor.forEach((c,i)=>setB(...c,(b.orig&&b.orig[i])||GRS)); }
function packBuilding(k){ if(!built(k)) return; const g=bgeoOf(k), c=g.pt((TPL[k].w-1)/2,(TPL[k].d-1)/2); packVoxels(k); bld[k].st=2; indexCells(); bldDirty=true;
  burst(c[0],g.y+2,c[1],['#dcae74','#f4e7cd','#e27c4a'],24,4); sfx('pack'); closePanel();
  toast(`Đã dỡ ${BUILD[k].n} và cất vào kho. Vào chế độ Xây, chọn khối → mục Công trình để đặt lại ở chỗ khác. Mẻ đang làm dở vẫn được giữ.`,5200); dirtySave=true; }

/* ---------- save ---------- */
function bldSave(){ const b={}; for(const k in bld){ const x=bld[k]; b[k]=x.st===1?{st:1,o:x.o,f:x.f,y:x.y,orig:x.orig}:{st:x.st}; } return {b,p:proc,v:2}; }
function bldLoad(d){ bld={mill:{st:0},ws:{st:0},market:{st:0}}; proc={mill:[],ws:[]}; bldMig=false;
  if(d && d.b) for(const k in bld){ const x=d.b[k];
    if(x===1 || x===true){ const L=DEFLOT[k]; bld[k]={st:1,o:L.o,f:L.f,y:G,orig:null}; bldMig=true; }          // v3.7 save: building stood on its first lot
    else if(x && x.st===1 && Array.isArray(x.o) && Array.isArray(x.f)) bld[k]={st:1,o:x.o,f:x.f,y:+x.y||G,orig:Array.isArray(x.orig)?x.orig:null};
    else if(x && x.st===2) bld[k]={st:2}; }
  if(d && d.p) for(const k in proc) if(Array.isArray(d.p[k])) proc[k]=d.p[k].filter(j=>j && (k==='mill'?MILL[j.r]:RECIPE[j.r])).slice(0,BUILD[k].slots).map(j=>({r:j.r,n:Math.max(1,j.n|0),t:+j.t||1,at:+j.at||0}));
  bldDirty=true; }

/* ---------- meshes: signs on the suggested lots, counters and moving parts on standing buildings, a ghost while placing ---------- */
const ghostB=new T.Mesh(BOXG,new T.MeshBasicMaterial({color:0x9be37a,transparent:true,opacity:.28,depthWrite:false})); ghostB.visible=false; scene.add(ghostB);
function buildVis(){ for(const v of bldVis) bldG.remove(v.g); bldVis=[];
  for(const k in bld){ const g=new T.Group(); bldG.add(g); const v={k,g,ind:null,fan:null}; bldVis.push(v);
    if(bld[k].st===0){ const L=LOTS[k], [cx,cz]=L.cnt[0], y=G+1;
      vb(g,.12,1.1,.12,'#8a5a32',cx+.5,y+.55,cz+.5); vb(g,.9,.5,.08,'#dcae74',cx+.5,y+1.05,cz+.5); vb(g,.7,.12,.1,BUILD[k].c,cx+.5,y+1.12,cz+.5);
      for(const [x,z] of [[L.x0,L.z0],[L.x1+1,L.z0],[L.x0,L.z1+1],[L.x1+1,L.z1+1]]){ vb(g,.08,.6,.08,'#a8743f',x,y+.3,z); vb(g,.22,.14,.02,'#f2c94c',x+.12,y+.55,z); } continue; }
    if(!built(k)) continue;
    const q=bgeoOf(k), y=q.y+1, ry=Math.atan2(-q.f[1],q.f[0]), rr=Math.atan2(-q.R[1],q.R[0]);
    for(const [x,,z] of q.cnt){ vb(g,.98,.9,.98,'#b9824f',x+.5,y+.45,z+.5); vb(g,1.02,.1,1.02,'#dcae74',x+.5,y+.93,z+.5); }
    const c0=q.cnt[0];
    if(k==='mill'){ const [fx,fz]=q.pt(1,2.65), hold=new T.Group(); hold.position.set(fx,q.y+4.1,fz); hold.rotation.y=ry; g.add(hold); const f=new T.Group(); hold.add(f); vb(f,.2,.2,.2,'#6b4f2a',0,0,0);
      for(let i=0;i<4;i++){ const a=new T.Group(); a.rotation.x=i*Math.PI/2; f.add(a); vb(a,.06,1.6,.12,'#8a5a32',0,.85,0); vb(a,.04,1.1,.42,'#f1eee6',0,1.0,.22); } v.fan=f;
      vb(g,.4,.3,.4,'#e2b93b',c0[0]+.35,y+1.05,c0[2]+.35); vb(g,.3,.25,.3,'#c9a45c',c0[0]+.7,y+1.02,c0[2]+.7); }
    if(k==='ws'){ const [hx,hz]=q.pt(1,.5); vb(g,.5,1.6,.5,'#7d7f86',hx,q.y+5.6,hz); vb(g,.6,.12,.6,'#5d5f66',hx,q.y+6.45,hz); vb(g,.5,.25,.35,'#f3e0bd',c0[0]+.5,y+1.05,c0[2]+.5); vb(g,.35,.3,.35,'#dfeaf7',q.cnt[1][0]+.5,y+1.05,q.cnt[1][2]+.5); }
    if(k==='market'){ for(let i=-1;i<=4;i++){ const [sx,sz]=q.pt(i,3.4); vb(g,1,.14,.5,(i+1)%2?'#ffffff':'#e5533f',sx,q.y+4.0,sz,rr); } vb(g,.4,.3,.4,'#d93a3a',c0[0]+.5,y+1.05,c0[2]+.5); vb(g,.4,.3,.4,'#e2b93b',q.cnt[1][0]+.5,y+1.05,q.cnt[1][2]+.5); }
    if(k!=='market'){ const ind=new T.Group(), m=new T.Mesh(IND_BOX,new T.MeshBasicMaterial({color:0xffffff})); m.scale.set(.26,.26,.26); ind.add(m);
      const sp=new T.Mesh(IND_BOX,new T.MeshBasicMaterial({color:0xfffbe0})); sp.scale.set(.08,.08,.08); sp.position.set(.2,.18,0); ind.add(sp);
      ind.position.set(q.cnt.reduce((a,c)=>a+c[0],0)/q.cnt.length+.5,q.y+2.6,q.cnt.reduce((a,c)=>a+c[2],0)/q.cnt.length+.5); ind.visible=false; g.add(ind); v.ind=ind; v.indM=m; v.iy=q.y+2.6; } } }
function tickBuild(dt){ bldG.visible=island==='home'; ghostB.visible=false; if(island!=='home'){ bldPlan=null; return; }
  if(bldMig){ bldMig=false; for(const k in bld) if(built(k) && !bld[k].orig){ const g=bgeoOf(k); bld[k].orig=g.floor.map(()=>GRS); clearSigns(k); putVoxels(g); } indexCells(); dirtySave=true; }
  if(bldDirty){ bldDirty=false; indexCells(); buildVis(); }
  for(const v of bldVis){ if(v.fan) v.fan.rotation.x+=dt*(reduce?.3:1.1);
    if(v.ind){ const done=(proc[v.k]||[]).find(jobDone); v.ind.visible=!!done && Math.hypot(v.ind.position.x-P.x,v.ind.position.z-P.z)<30;
      if(done){ v.indM.material.color.set(ITEM[jobOut(v.k,done)[0]].c); v.ind.position.y=v.iy+Math.sin(clock*2.4)*.08; v.ind.rotation.y=clock*1.3; } } }
  bldPlan = started && mode==='build' && placingBld ? planHere(placingBld) : null;
  if(bldPlan){ const xs=bldPlan.area.map(a=>a[0]), zs=bldPlan.area.map(a=>a[1]), x0=Math.min(...xs), x1=Math.max(...xs)+1, z0=Math.min(...zs), z1=Math.max(...zs)+1;
    ghostB.scale.set(x1-x0,5,z1-z0); ghostB.position.set((x0+x1)/2,bldPlan.y+3.5,(z0+z1)/2); ghostB.material.color.set(bldPlan.ok?0x9be37a:0xff6b5b); ghostB.visible=true; } }

/* ---------- placing from Build mode ---------- */
function pickBuilding(k){ placingBld=k; closePanel(); setMode('build'); hintKey='';
  toast(`Đứng quay mặt về chỗ muốn xây. Khung xanh là đặt được, đỏ là bị vướng. Bấm E để ${bld[k].st===0?'xây':'đặt'} ${BUILD[k].n}.`,4500); }
function placeHere(){ const k=placingBld; if(!k) return; const g=planHere(k); if(!g.ok){ toast(g.why,3000); sfx('err'); return; }
  if(placeBuilding(k,g)){ placingBld=null; hintKey=''; } }
function buildHint(){ const k=placingBld, B=BUILD[k], g=bldPlan; if(!g) return {txt:'',bad:false};
  return g.ok ? {txt:`${bld[k].st===0?'Xây':'Đặt'} ${B.n}${bld[k].st===0?' · '+B.cost.coins+' lá':''}`,bad:false} : {txt:`${B.n} · ${g.why}`,bad:true}; }
function bldCards(b){ b.append(el('h3',null,'Công trình'));
  b.append(el('p','note',`Đặt ở bất kỳ chỗ đất phẳng nào trên Đảo Nhà. Muốn dời đi: đập vào tường hoặc mái ${KNOCK} nhát (chế độ Làm việc), công trình được cất vào kho rồi đặt lại miễn phí.`));
  const g=el('div','grid'); b.append(g);
  for(const k in BUILD){ const B=BUILD[k], st=bld[k].st;
    card(g,{hot:placingBld===k,c:B.c,name:B.n,lines:[B.desc,st===0?'Cần: '+costTxt(B.cost):st===1?'Đang dựng trên đảo':'Đang cất trong kho'],btn:st===0?'Chọn chỗ để xây':st===1?'Dời đi chỗ khác':'Đặt lại',dis:st===0&&!costOK(B.cost),onClick:()=>pickBuilding(k)}); } }

/* ---------- knocking a building down ---------- */
function wallInfo(t){ const k=cellOwner.get(I(t.x,t.y,t.z)); if(!k) return null; const n=knock.k===k && clock-knock.t<4 ? knock.n : 0;
  return {v:`Dỡ ${BUILD[k].n} để dời đi · còn ${KNOCK-n} nhát`,tool:'pick'}; }
function wallAct(t){ const k=cellOwner.get(I(t.x,t.y,t.z)); if(!k) return; if(knock.k!==k || clock-knock.t>4) knock={k,n:0,t:0};
  knock.n++; knock.t=clock; swing('pick'); sfx('knock'); burst(t.x+.5,t.y+.5,t.z+.5,['#dcae74','#f4e7cd'],6,2);
  if(knock.n>=KNOCK){ knock={k:null,n:0,t:0}; packBuilding(k); } }

/* ---------- counters ---------- */
function counterOf(x,z){ for(const k in bld){ if(built(k) && bgeoOf(k).cnt.some(c=>c[0]===x&&c[2]===z)) return k; if(bld[k].st===0 && LOTS[k].cnt.some(c=>c[0]===x&&c[1]===z)) return k; } return null; }
function bldInfo(t){ const k=counterOf(t.x,t.z); if(!k) return null; const B=BUILD[k];
  if(!built(k)) return {v:`Xây ${B.n} ở đây · ${B.cost.coins} lá`,tool:'hand'};
  if(k==='market') return {v:'Bán hàng ở sạp thu mua',tool:null};
  const d=proc[k].filter(jobDone).length; if(d) return {v:`Lấy ${d} mẻ đã xong ở ${lc(B.n)}`,tool:'hand'};
  return {v:`Dùng ${lc(B.n)} · ${proc[k].length}/${B.slots} đang chạy`,tool:'hand'}; }
function bldAct(t){ const k=counterOf(t.x,t.z); if(!k) return;
  if(!built(k)) return openLot(k);
  if(k==='market') return openMarket();
  if(proc[k].some(jobDone)){ collectJobs(k); return; }
  k==='mill' ? openMill() : openWorkshop(); }
function openLot(k){ const B=BUILD[k]; openPanel('Xây '+B.n,b=>{
  b.append(el('p',null,B.desc+' Đây là chỗ gợi ý, bạn cũng có thể xây ở chỗ khác trong chế độ Xây.'));
  const g=el('div','grid'); b.append(g);
  card(g,{c:B.c,name:B.n,lines:['Cần: '+costTxt(B.cost)],btn:'Xây ngay ở đây',dis:!costOK(B.cost),onClick:()=>{ const L=DEFLOT[k], p=checkPlan(bgeo(k,L.o,L.f,G)); if(!p.ok){ toast(p.why,3200); sfx('err'); return; } closePanel(); placeBuilding(k,p); }});
  const ob=el('button','go alt','Chọn chỗ khác để xây'); ob.type='button'; ob.style.marginTop='10px'; ob.addEventListener('click',()=>pickBuilding(k)); b.append(ob);
  if(!costOK(B.cost)) b.append(el('p','note','Chưa đủ nguyên liệu. Gỗ có được khi chặt cây, đá khi đập đá, quặng đồng trong hang và núi.')); }); }
function moveBtn(b,k){ const bt=el('button','go alt',`Dỡ ${lc(BUILD[k].n)} để dời đi chỗ khác`); bt.type='button'; bt.style.marginTop='14px'; bt.addEventListener('click',()=>packBuilding(k)); b.append(bt); }
function collectJobs(k){ const done=proc[k].filter(jobDone); if(!done.length) return; const got={};
  for(const j of done){ const [it,n]=jobOut(k,j); give(it,n); got[it]=(got[it]||0)+n; }
  proc[k]=proc[k].filter(j=>!jobDone(j)); swing('pickup'); sfx('collect'); const c=bgeoOf(k).cnt[0];
  burst(c[0]+.5,c[1]+1,c[2]+.5,Object.keys(got).map(i=>ITEM[i].c).concat('#ffffff'),10,2.5);
  float(Object.entries(got).map(([i,n])=>`+${n} ${ITEM[i].n}`).join(', '),V1.set(c[0]+.5,c[1]+1.6,c[2]+.5),k==='ws'?'gold':null); gainXP(k==='ws'?'farm':'ranch',2*done.length); dirtySave=true; }
function startJob(k,r,n,t){ if(proc[k].length>=BUILD[k].slots){ toast('Máy đang chạy hết chỗ. Chờ xong một mẻ rồi lấy ra nhé.',2800); sfx('err'); return false; }
  proc[k].push({r,n,t,at:now()}); swing('pickup'); sfx(k==='mill'?'mill_start':'ws_start'); dirtySave=true; return true; }
function jobBox(b,k){ const B=BUILD[k]; b.append(el('h3',null,`Đang chạy (${proc[k].length}/${B.slots})`));
  if(!proc[k].length){ b.append(el('p','note','Chưa có mẻ nào. Chọn món bên dưới để bắt đầu.')); return; }
  for(const j of proc[k]){ const [it,n]=jobOut(k,j), left=j.at+j.t*1000-now(); b.append(el('p','note',`${n} ${ITEM[it].n}: ${left>0?'còn '+fmtLeft(left):'xong, bấm Lấy'}`)); }
  if(proc[k].some(jobDone)){ const bt=el('button','go','Lấy các mẻ đã xong'); bt.type='button'; bt.addEventListener('click',()=>{ collectJobs(k); drawPanel(); }); b.append(bt); } }
function openMill(){ openPanel('Máy xay thức ăn',b=>{
  b.append(el('p',null,`Cho nông sản vào máy, mỗi củ hạt mất ${MILL_T} giây. Máy chạy được ${BUILD.mill.slots} mẻ cùng lúc, mỗi mẻ tối đa 10 nông sản. Bạn đang có ${have('feed')} thức ăn.`));
  jobBox(b,'mill'); b.append(el('h3',null,'Xay mới')); const g=el('div','grid'); b.append(g);
  for(const k in MILL){ const n=Math.min(10,have(k)), r=el('div','row2');
    for(const [lab,m,cls] of [['Xay 1',1,'go alt'],[`Xay ${n||10}`,n,'go']]){ const bt=el('button',cls,lab); bt.type='button'; bt.disabled=have(k)<1 || m<1 || proc.mill.length>=BUILD.mill.slots;
      if(!bt.disabled) bt.addEventListener('click',()=>{ const q=Math.min(m,have(k)); if(startJob('mill',k,q,q*MILL_T)){ give(k,-q); toast(`Đang xay ${q} ${lc(ITEM[k].n)}, xong sau ${fmtDur(q*MILL_T)}.`,2600); } drawPanel(); }); r.append(bt); }
    card(g,{c:ITEM[k].c,name:`${ITEM[k].n} → thức ăn`,lines:[`1 ${lc(ITEM[k].n)} = ${MILL[k]} phần thức ăn`,`Bạn có ${have(k)}`],btns:r}); }
  moveBtn(b,'mill'); }); }
function openWorkshop(){ openPanel('Xưởng chế biến',b=>{
  b.append(el('p',null,`Biến nông sản và sản phẩm chăn nuôi thành thành phẩm. Xưởng làm được ${BUILD.ws.slots} món cùng lúc. Thành phẩm bán ở Sạp thu mua.`));
  jobBox(b,'ws'); b.append(el('h3',null,'Làm món mới')); const g=el('div','grid'); b.append(g);
  for(const r in RECIPE){ const R=RECIPE[r], ok=costOK(R.in), worth=Object.entries(R.in).reduce((a,[i,n])=>a+ITEM[i].p*n,0);
    card(g,{c:ITEM[r].c,name:ITEM[r].n,lines:['Cần: '+costTxt(R.in),`Làm trong ${fmtDur(R.t)} · bán ${Math.round(ITEM[r].p*MARKET_MUL)} lá (nguyên liệu ${worth} lá)`],btn:'Làm 1 món',dis:!ok||proc.ws.length>=BUILD.ws.slots,
      onClick:()=>{ if(!costOK(R.in)) return; if(startJob('ws',r,1,R.t)){ pay(R.in); toast(`Đang làm ${lc(ITEM[r].n)}, xong sau ${fmtDur(R.t)}.`,2600); } drawPanel(); }}); }
  moveBtn(b,'ws'); }); }
function openMarket(){ openPanel('Sạp thu mua',b=>{
  b.append(el('p',null,'Sạp thu mua trả cao hơn Pip 20% cho mọi món, và là nơi duy nhất mua thành phẩm từ xưởng. Món đang cần được trả gấp rưỡi giá thường cho tới khi đủ số lượng.'));
  const deals=hotDeals(); b.append(el('h3',null,'Đang cần (giá hời)')); const g=el('div','grid'); b.append(g);
  for(const d of deals){ const left=d.need-d.got; card(g,{hot:1,c:ITEM[d.k].c,name:ITEM[d.k].n,lines:[`Giá ${d.price} lá`,left?`Còn cần ${left}/${d.need} · bạn có ${have(d.k)}`:`Đã đủ ${d.need}, cảm ơn bạn!`],btns:sellRow(d.k,left,'Bán '+Math.min(have(d.k),left),MARKET_MUL)}); }
  b.append(el('h3',null,'Thu mua')); const list=ORDER.filter(k=>have(k)>0 && !ITEM[k].ns);
  if(!list.length) b.append(el('p',null,'Túi đang trống, chưa có gì để bán.'));
  else { const g2=el('div','grid'); b.append(g2); for(const k of list) card(g2,{c:ITEM[k].c,name:`${ITEM[k].n} × ${have(k)}`,lines:[`Giá ${Math.round(ITEM[k].p*MARKET_MUL)} lá một cái`],btns:sellRow(k,null,'Bán hết '+have(k),MARKET_MUL)}); }
  moveBtn(b,'market'); }); }
