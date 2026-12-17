/* ================= buildings the player pays to build: feed mill, workshop, market stall ================= */
const BUILD={
  mill:{n:'Máy xay thức ăn',cost:{coins:60,wood:6,stone:6},desc:'Xay lúa mì, ngô và đậu nành thành thức ăn chăn nuôi.',slots:2},
  ws:{n:'Xưởng chế biến',cost:{coins:400,wood:20,stone:20,copper:6},desc:'Biến nông sản và sản phẩm chăn nuôi thành thành phẩm bán được giá cao.',slots:3},
  market:{n:'Sạp thu mua',cost:{coins:150,wood:12},desc:'Thu mua mọi hàng hóa cao hơn Pip 20%, có đơn hàng giá hời, và là nơi duy nhất mua thành phẩm.',slots:0}};
const MILL_T=5;                                   // seconds per crop in the mill
const RECIPE={
  bread:{in:{wheat:3,egg:1},t:90}, popcorn:{in:{corn:2},t:60}, tofu:{in:{soy:2},t:90}, carrotcake:{in:{carrot:2,egg:1,wheat:1},t:120},
  sauce:{in:{tomato:3},t:120}, juice:{in:{apple:3},t:120}, jam:{in:{straw:3},t:150}, cloth:{in:{wool:2},t:150},
  cheese:{in:{milk:2},t:180}, pie:{in:{pumpkin:1,duckegg:2,milk:1},t:210}};
const MARKET_MUL=1.2;
let bld={mill:0,ws:0,market:0}, proc={mill:[],ws:[]}, bldDirty=true;
const bldG=new T.Group(); scene.add(bldG); let bldVis=[];
const lotAt=(x,z)=>{ for(const k in LOTS) if(LOTS[k].cnt.some(c=>c[0]===x&&c[1]===z)) return k; return null; };
const jobDone=j=>now()-j.at>=j.t*1000;
const jobOut=(k,j)=>k==='mill' ? ['feed',j.n*MILL[j.r]] : [j.r,1];

/* ---------- save ---------- */
function bldSave(){ return {b:bld,p:proc}; }
function bldLoad(d){ bld={mill:0,ws:0,market:0}; proc={mill:[],ws:[]};
  if(d && d.b) for(const k in bld) bld[k]=d.b[k]?1:0;
  if(d && d.p) for(const k in proc) if(Array.isArray(d.p[k])) proc[k]=d.p[k].filter(j=>j && (k==='mill'?MILL[j.r]:RECIPE[j.r])).slice(0,BUILD[k].slots).map(j=>({r:j.r,n:Math.max(1,j.n|0),t:+j.t||1,at:+j.at||0}));
  bldDirty=true; }

/* ---------- voxels placed when a building is finished (walls and roof cannot be mined) ---------- */
function placeStructure(k){ const L=LOTS[k], y=G;
  const box=(x0,x1,z0,z1,y0,y1,t)=>{ for(let x=x0;x<=x1;x++) for(let z=z0;z<=z1;z++) for(let yy=y0;yy<=y1;yy++) setB(x,yy,z,t); };
  if(k==='mill'){ box(108,110,140,142,y,y,PLK); box(108,108,140,142,y+1,y+3,WAL); box(108,110,140,140,y+1,y+3,WAL); box(108,110,142,142,y+1,y+3,WAL); box(107,111,139,143,y+4,y+4,ROF); box(108,110,140,142,y+5,y+5,ROF); }
  if(k==='ws'){ box(108,112,145,148,y,y,PLK); box(108,108,145,148,y+1,y+3,WAL); box(108,112,145,145,y+1,y+3,WAL); box(108,112,148,148,y+1,y+3,WAL);
    setB(110,y+2,145,WIN); setB(110,y+2,148,WIN); box(107,113,144,149,y+4,y+4,ROF); box(108,112,145,148,y+5,y+5,ROF); }
  if(k==='market'){ box(97,100,120,122,y,y,PLK); box(97,100,120,120,y+1,y+2,WAL); setB(97,y+3,122,WAL); setB(100,y+3,122,WAL); for(const x of [97,100]) for(const z of [121,122]) box(x,x,z,z,y+1,y+3,WAL);
    box(96,101,119,123,y+4,y+4,ROF); }
  for(const [x,z] of L.cnt) setB(x,y+1,z,BLD); }

/* ---------- meshes: a sign on empty lots, counters and moving parts on finished buildings ---------- */
function buildVis(){ for(const v of bldVis) bldG.remove(v.g); bldVis=[];
  for(const k in LOTS){ const L=LOTS[k], g=new T.Group(); bldG.add(g); const v={k,g,ind:null,fan:null}; bldVis.push(v);
    const [cx,cz]=L.cnt[0], y=G+1;
    if(!bld[k]){ vb(g,.12,1.1,.12,'#8a5a32',cx+.5,y+.55,cz+.5); vb(g,.9,.5,.08,'#dcae74',cx+.5,y+1.05,cz+.5); vb(g,.7,.12,.1,k==='mill'?'#e2b93b':k==='ws'?'#e27c4a':'#5fb04a',cx+.5,y+1.12,cz+.5);
      for(const [x,z] of [[L.x0,L.z0],[L.x1+1,L.z0],[L.x0,L.z1+1],[L.x1+1,L.z1+1]]){ vb(g,.08,.6,.08,'#a8743f',x,y+.3,z); vb(g,.22,.14,.02,'#f2c94c',x+.12,y+.55,z); }
      continue; }
    for(const [x,z] of L.cnt){ vb(g,.98,.9,.98,'#b9824f',x+.5,y+.45,z+.5); vb(g,1.02,.1,1.02,'#dcae74',x+.5,y+.93,z+.5); }
    if(k==='mill'){ const f=new T.Group(); f.position.set(111.15,G+4.1,141.5); g.add(f); vb(f,.2,.2,.2,'#6b4f2a',0,0,0);
      for(let i=0;i<4;i++){ const a=new T.Group(); a.rotation.x=i*Math.PI/2; f.add(a); vb(a,.06,1.6,.12,'#8a5a32',0,.85,0); vb(a,.04,1.1,.42,'#f1eee6',0,1.0,.22); } v.fan=f;
      vb(g,.4,.3,.4,'#e2b93b',cx+.3,y+1.05,cz+.25); vb(g,.3,.25,.3,'#c9a45c',cx+.65,y+1.02,cz+.7); }
    if(k==='ws'){ vb(g,.5,1.6,.5,'#7d7f86',109,G+5.6,146.5); vb(g,.6,.12,.6,'#5d5f66',109,G+6.45,146.5); vb(g,.5,.25,.35,'#f3e0bd',cx+.5,y+1.05,cz+.5); vb(g,.35,.3,.35,'#dfeaf7',cx+.5,y+1.05,cz+1.5); }
    if(k==='market'){ for(let i=0;i<6;i++) vb(g,1,.14,.5,i%2?'#ffffff':'#e5533f',96.5+i,G+4.0,123.9,0); vb(g,.4,.3,.4,'#d93a3a',cx+.3,y+1.05,cz+.5); vb(g,.4,.3,.4,'#e2b93b',cx+1.6,y+1.05,cz+.5); }
    if(k!=='market'){ const ind=new T.Group(); const m=new T.Mesh(IND_BOX,new T.MeshBasicMaterial({color:0xffffff})); m.scale.set(.26,.26,.26); ind.add(m);
      const sp=new T.Mesh(IND_BOX,new T.MeshBasicMaterial({color:0xfffbe0})); sp.scale.set(.08,.08,.08); sp.position.set(.2,.18,0); ind.add(sp);
      ind.position.set(L.cnt.reduce((a,c)=>a+c[0],0)/L.cnt.length+.5,G+2.6,L.cnt.reduce((a,c)=>a+c[1],0)/L.cnt.length+.5); ind.visible=false; g.add(ind); v.ind=ind; v.indM=m; } } }
function tickBuild(dt){ bldG.visible=island==='home'; if(island!=='home') return; if(bldDirty){ bldDirty=false; buildVis(); }
  for(const v of bldVis){ if(v.fan) v.fan.rotation.x+=dt*(reduce?.3:1.1);
    if(v.ind){ const done=(proc[v.k]||[]).find(jobDone); v.ind.visible=!!done && Math.hypot(v.ind.position.x-P.x,v.ind.position.z-P.z)<30;
      if(done){ v.indM.material.color.set(ITEM[jobOut(v.k,done)[0]].c); v.ind.position.y=G+2.6+Math.sin(clock*2.4)*.08; v.ind.rotation.y=clock*1.3; } } } }

/* ---------- interaction ---------- */
function bldInfo(t){ const k=lotAt(t.x,t.z); if(!k) return null; const B=BUILD[k];
  if(!bld[k]) return {v:`Xây ${B.n} · ${B.cost.coins} lá`,tool:'hand'};
  if(k==='market') return {v:'Bán hàng ở sạp thu mua',tool:null};
  const d=proc[k].filter(jobDone).length; if(d) return {v:`Lấy ${d} mẻ đã xong ở ${lc(B.n)}`,tool:'hand'};
  const busy=proc[k].length; return {v:`Dùng ${lc(B.n)} · ${busy}/${B.slots} đang chạy`,tool:'hand'}; }
function bldAct(t){ const k=lotAt(t.x,t.z); if(!k) return;
  if(!bld[k]) return openLot(k);
  if(k==='market') return openMarket();
  if(proc[k].some(jobDone)){ collectJobs(k); return; }
  k==='mill' ? openMill() : openWorkshop(); }
function openLot(k){ const B=BUILD[k]; openPanel('Xây '+B.n,b=>{
  b.append(el('p',null,B.desc));
  const g=el('div','grid'); b.append(g);
  card(g,{c:k==='mill'?'#e2b93b':k==='ws'?'#e27c4a':'#5fb04a',name:B.n,lines:['Cần: '+costTxt(B.cost)],btn:'Xây ngay',dis:!costOK(B.cost),onClick:()=>{ buildIt(k); }});
  if(!costOK(B.cost)) b.append(el('p','note','Chưa đủ nguyên liệu. Gỗ có được khi chặt cây, đá khi đập đá, quặng đồng trong hang và núi.')); }); }
function buildIt(k){ const B=BUILD[k]; if(!costOK(B.cost)){ toast('Chưa đủ nguyên liệu.'); sfx('err'); return; }
  pay(B.cost); bld[k]=1; placeStructure(k); bldDirty=true; closePanel(); swing('hammer'); sfx('levelup');
  const L=LOTS[k]; burst((L.x0+L.x1+1)/2,G+2.5,(L.z0+L.z1+1)/2,['#f5c451','#ffffff','#dcae74'],22,4); gainXP('farm',10);
  toast(`Đã xây xong ${B.n}! Bấm vào quầy phía trước để dùng.`,4200); dirtySave=true; }
function collectJobs(k){ const done=proc[k].filter(jobDone); if(!done.length) return; const got={};
  for(const j of done){ const [it,n]=jobOut(k,j); give(it,n); got[it]=(got[it]||0)+n; }
  proc[k]=proc[k].filter(j=>!jobDone(j)); swing('pickup'); sfx('harvest'); const L=LOTS[k], c=L.cnt[0];
  burst(c[0]+.5,G+2,c[1]+.5,Object.keys(got).map(i=>ITEM[i].c).concat('#ffffff'),10,2.5);
  float(Object.entries(got).map(([i,n])=>`+${n} ${ITEM[i].n}`).join(', '),V1.set(c[0]+.5,G+2.6,c[1]+.5),k==='ws'?'gold':null); gainXP(k==='ws'?'farm':'ranch',2*done.length); dirtySave=true; }
function startJob(k,r,n,t){ if(proc[k].length>=BUILD[k].slots){ toast('Máy đang chạy hết chỗ. Chờ xong một mẻ rồi lấy ra nhé.',2800); sfx('err'); return false; }
  proc[k].push({r,n,t,at:now()}); swing('pickup'); sfx('soil'); dirtySave=true; return true; }
function jobLines(k){ return proc[k].map(j=>{ const [it,n]=jobOut(k,j), left=j.at+j.t*1000-now(); return `${n} ${ITEM[it].n}: ${left>0?'còn '+fmtLeft(left):'xong, bấm Lấy'}`; }); }
function jobBox(b,k){ const B=BUILD[k]; b.append(el('h3',null,`Đang chạy (${proc[k].length}/${B.slots})`));
  if(!proc[k].length){ b.append(el('p','note','Chưa có mẻ nào. Chọn món bên dưới để bắt đầu.')); return; }
  for(const l of jobLines(k)) b.append(el('p','note',l));
  if(proc[k].some(jobDone)){ const bt=el('button','go','Lấy các mẻ đã xong'); bt.type='button'; bt.addEventListener('click',()=>{ collectJobs(k); drawPanel(); }); b.append(bt); } }
function openMill(){ openPanel('Máy xay thức ăn',b=>{
  b.append(el('p',null,`Cho nông sản vào máy, mỗi củ hạt mất ${MILL_T} giây. Máy chạy được ${BUILD.mill.slots} mẻ cùng lúc, mỗi mẻ tối đa 10 nông sản. Bạn đang có ${have('feed')} thức ăn.`));
  jobBox(b,'mill'); b.append(el('h3',null,'Xay mới')); const g=el('div','grid'); b.append(g);
  for(const k in MILL){ const n=Math.min(10,have(k)), r=el('div','row2');
    for(const [lab,m,cls] of [['Xay 1',1,'go alt'],[`Xay ${n||10}`,n,'go']]){ const bt=el('button',cls,lab); bt.type='button'; bt.disabled=have(k)<1 || m<1 || proc.mill.length>=BUILD.mill.slots;
      if(!bt.disabled) bt.addEventListener('click',()=>{ const q=Math.min(m,have(k)); if(startJob('mill',k,q,q*MILL_T)){ give(k,-q); toast(`Đang xay ${q} ${lc(ITEM[k].n)}, xong sau ${fmtDur(q*MILL_T)}.`,2600); } drawPanel(); }); r.append(bt); }
    card(g,{c:ITEM[k].c,name:`${ITEM[k].n} → thức ăn`,lines:[`1 ${lc(ITEM[k].n)} = ${MILL[k]} phần thức ăn`,`Bạn có ${have(k)}`],btns:r}); } }); }
function openWorkshop(){ openPanel('Xưởng chế biến',b=>{
  b.append(el('p',null,`Biến nông sản và sản phẩm chăn nuôi thành thành phẩm. Xưởng làm được ${BUILD.ws.slots} món cùng lúc. Thành phẩm bán ở Sạp thu mua.`));
  jobBox(b,'ws'); b.append(el('h3',null,'Làm món mới')); const g=el('div','grid'); b.append(g);
  for(const r in RECIPE){ const R=RECIPE[r], ok=costOK(R.in), worth=Object.entries(R.in).reduce((a,[i,n])=>a+ITEM[i].p*n,0);
    card(g,{c:ITEM[r].c,name:ITEM[r].n,lines:['Cần: '+costTxt(R.in),`Làm trong ${fmtDur(R.t)} · bán ${Math.round(ITEM[r].p*MARKET_MUL)} lá (nguyên liệu ${worth} lá)`],btn:'Làm 1 món',dis:!ok||proc.ws.length>=BUILD.ws.slots,
      onClick:()=>{ if(!costOK(R.in)) return; if(startJob('ws',r,1,R.t)){ pay(R.in); toast(`Đang làm ${lc(ITEM[r].n)}, xong sau ${fmtDur(R.t)}.`,2600); } drawPanel(); }}); } }); }
function openMarket(){ openPanel('Sạp thu mua',b=>{
  b.append(el('p',null,'Sạp thu mua trả cao hơn Pip 20% cho mọi món, và là nơi duy nhất mua thành phẩm từ xưởng. Món đang cần được trả gấp rưỡi giá thường cho tới khi đủ số lượng.'));
  const deals=hotDeals(); b.append(el('h3',null,'Đang cần (giá hời)')); const g=el('div','grid'); b.append(g);
  for(const d of deals){ const left=d.need-d.got; card(g,{hot:1,c:ITEM[d.k].c,name:ITEM[d.k].n,lines:[`Giá ${d.price} lá`,left?`Còn cần ${left}/${d.need} · bạn có ${have(d.k)}`:`Đã đủ ${d.need}, cảm ơn bạn!`],btns:sellRow(d.k,left,'Bán '+Math.min(have(d.k),left),MARKET_MUL)}); }
  b.append(el('h3',null,'Thu mua')); const list=ORDER.filter(k=>have(k)>0 && k!=='bait');
  if(!list.length) b.append(el('p',null,'Túi đang trống, chưa có gì để bán.'));
  else { const g2=el('div','grid'); b.append(g2); for(const k of list) card(g2,{c:ITEM[k].c,name:`${ITEM[k].n} × ${have(k)}`,lines:[`Giá ${Math.round(ITEM[k].p*MARKET_MUL)} lá một cái`],btns:sellRow(k,null,'Bán hết '+have(k),MARKET_MUL)}); } }); }
