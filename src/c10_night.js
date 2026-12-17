/* ================= night life: fireflies, owls · and the Christmas tree ================= */
/* ---------- fireflies: drift above the grass at night, walk up and catch them ---------- */
const FLY_N=opt.light?10:16, flies=[], flyMat=new T.MeshBasicMaterial({color:0xe8ff8a,transparent:true,opacity:1,depthWrite:false,blending:T.AdditiveBlending});
const FLYG=new T.SphereGeometry(.09,6,4), haloMat=new T.MeshBasicMaterial({color:0xd9ff6a,transparent:true,opacity:.22,depthWrite:false,blending:T.AdditiveBlending}), HALOG=new T.SphereGeometry(.32,8,6);
let flyShown=0, flyCaught=0;
function spawnFly(f){ for(let k=0;k<12;k++){ const a=Math.random()*6.283, r=4+Math.random()*12, x=Math.floor(P.x+Math.cos(a)*r), z=Math.floor(P.z+Math.sin(a)*r); if(x<1||z<1||x>=SX-1||z>=SZ-1) continue;
    const c=C(x,z), y=topH[c]; if(y<0 || vox[I(x,y,z)]!==GRS || Math.abs(y-P.y)>6) continue;
    f.hx=x+.5; f.hz=z+.5; f.hy=y+1.3+Math.random()*1.1; f.ph=Math.random()*6.28; f.sp=.5+Math.random()*.6; f.g.visible=true; f.on=1; f.life=20+Math.random()*30; return; } f.g.visible=false; f.on=0; }
for(let i=0;i<FLY_N;i++){ const g=new T.Group(); g.add(new T.Mesh(FLYG,flyMat),new T.Mesh(HALOG,haloMat)); g.visible=false; scene.add(g); flies.push({g,on:0,x:0,y:0,z:0,life:0}); }
function nearFly(){ if(!flyShown) return null; let best=null, bd=1.5; for(const f of flies){ if(!f.on) continue; const d=Math.hypot(f.x-P.x,f.z-P.z), dy=f.y-(P.y+1); if(d<bd && dy>-1 && dy<2.2){ bd=d; best=f; } } return best; }
function catchFly(f){ f.on=0; f.g.visible=false; give('firefly',1); swing('pickup'); sfx('firefly_catch'); burst(f.x,f.y,f.z,['#e8ff8a','#ffffff'],6,1); float('+1 Đom đóm',V1.set(f.x,f.y+.6,f.z));
  if(++flyCaught===1) toast('Bắt được đom đóm! Vào chế độ Xây, chọn "Đèn đom đóm" để làm đèn sáng ban đêm (1 đom đóm + 2 lá).',5200); dirtySave=true; }
function tickFlies(dt,want){ flyShown=0; const blink=.55+.45*Math.sin(clock*3.1);
  flyMat.opacity=.5+.5*blink; haloMat.opacity=.12+.14*blink;
  for(const f of flies){ if(!f.on){ if(want && Math.random()<dt*.6) spawnFly(f); continue; }
    f.life-=dt; if(!want || f.life<=0 || Math.hypot(f.hx-P.x,f.hz-P.z)>24){ f.on=0; f.g.visible=false; continue; }
    f.ph+=dt*f.sp; f.x=f.hx+Math.sin(f.ph*1.3)*1.2; f.z=f.hz+Math.cos(f.ph)*1.2; f.y=f.hy+Math.sin(f.ph*2.1)*.35; f.g.position.set(f.x,f.y,f.z); flyShown++; } }

/* ---------- owls: sit on tree tops near the house at night and hoot now and then ---------- */
const owls=[]; let owlT=8;
function makeOwl(){ const g=new T.Group(), head=new T.Group(); vb(g,.34,.4,.3,'#7a5a3e',0,.2,0); vb(g,.26,.24,.04,'#d9c3a0',0,.2,.15);
  for(const s of [-1,1]) vb(g,.06,.26,.24,'#62472f',s*.19,.22,-.01);
  head.position.set(0,.5,0); g.add(head); vb(head,.32,.26,.28,'#7a5a3e',0,0,0); vb(head,.26,.18,.04,'#e6d3b0',0,0,.14); for(const s of [-1,1]){ vb(head,.06,.1,.06,'#5a3f28',s*.11,.17,-.02);
    const e=new T.Mesh(BOXG,new T.MeshBasicMaterial({color:0xffd23e})); e.scale.set(.07,.07,.03); e.position.set(s*.065,.02,.165); head.add(e); }
  vb(head,.04,.05,.04,'#e0a030',0,-.06,.17); g.userData.head=head; g.scale.setScalar(.9); return g; }
function placeOwls(){ owls.forEach(o=>scene.remove(o.g)); owls.length=0; if(island!=='home') return;
  const cand=W.trees.map((tr,id)=>({tr,id})).filter(({tr})=>Math.hypot(tr.x-HOME[0],tr.z-HOME[1])<34);
  for(let k=0;k<3 && cand.length;k++){ const {tr,id}=cand.splice(Math.floor(hash(k,7,9)*cand.length),1)[0]; let top=-1, tx=tr.x, tz=tr.z;
    for(let q=0;q<tr.cells.length;q+=2){ const [x,y,z]=XYZ(tr.cells[q]); if(y>top){ top=y; tx=x; tz=z; } }
    const g=makeOwl(); g.position.set(tx+.5,top+1,tz+.5); g.visible=false; scene.add(g); owls.push({g,id,top,cell:I(tx,top,tz),ph:Math.random()*6}); } }
function tickOwls(dt,night){ for(const o of owls){ const alive=vox[o.cell]!==AIR; o.g.visible=night && alive; if(!o.g.visible) continue;
    o.ph+=dt; o.g.userData.head.rotation.y=Math.sin(o.ph*.4)>0.6?Math.sin(o.ph*2)*.9:Math.sin(o.ph*.4)*.5; o.g.rotation.y=Math.atan2(P.x-o.g.position.x,P.z-o.g.position.z)*.4; }
  if(night && owls.length && (owlT-=dt)<=0){ owlT=9+Math.random()*14; const o=owls.find(o=>o.g.visible && Math.hypot(o.g.position.x-P.x,o.g.position.z-P.z)<22); if(o){ sfx('owl',panOf(o.g.position.x,o.g.position.z)); } } }
let owlIsland='';

/* ---------- Christmas tree: one solid column of invisible blocks under a model, about 3× as tall as you ---------- */
let xmasList=[], xmasGift=false; const xmasVis=new Map(), xmasLights=[];
const XLC=[0xff4a4a,0xffd447,0x5ad1ff,0x8bff6a].map(c=>new T.MeshBasicMaterial({color:c}));
function makeXmas(){ const g=new T.Group(); vb(g,.42,1,.42,'#6b4a2e',0,.5,0);
  const tiers=6; for(let i=0;i<tiers;i++){ const w=2.7-i*.42, y=1.05+i*.6, col=i%2?'#2f7d46':'#367f4c';
    vb(g,w,.66,w,col,0,y,0,i%2?Math.PI/4:0); vb(g,w*.74,.08,w*.74,'#eef5f8',0,y+.36,0,i%2?Math.PI/4:0);
    const n=Math.max(4,8-i); for(let q=0;q<n;q++){ const a=q/n*6.283+i*.5, r=w*.5;
      const m=new T.Mesh(BOXG,XLC[(q+i)%4]); m.scale.setScalar(.15); m.position.set(Math.cos(a)*r*1.02,y-.22,Math.sin(a)*r*1.02); g.add(m); xmasLights.push(m);
      if(q%2===0) vb(g,.16,.16,.16,['#d8342f','#f2c94c','#3f7fd8'][(q+i)%3],Math.cos(a+.4)*r*.82,y-.05,Math.sin(a+.4)*r*.82); } }
  const starM=new T.MeshBasicMaterial({color:0xffe06a}); for(const r of [0,Math.PI/4]){ const s=new T.Mesh(BOXG,starM); s.scale.set(.42,.42,.1); s.position.y=1.05+tiers*.6+.12; s.rotation.set(0,0,r); g.add(s); g.userData.star=s; }
  for(const [x,z,w,c,rb] of [[.75,.55,.42,'#d8342f','#f2c94c'],[-.7,.6,.34,'#3f7fd8','#ffffff'],[.1,-.85,.38,'#f2c94c','#d8342f']]){ vb(g,w,w*.8,w,c,x,w*.4,z); vb(g,w*1.02,w*.82,.07,rb,x,w*.4,z); vb(g,.07,w*.82,w*1.02,rb,x,w*.4,z); }
  return g; }
function xmasOK(c){ if(!c || !inB(c[0],c[1]+4,c[2])) return false; for(let dy=0;dy<5;dy++) if(get(c[0],c[1]+dy,c[2])!==AIR) return false;
  if(!solidAt(c[0],c[1]-1,c[2])) return false; if(island==='home' && inRanch(c[0],c[2])) return false; if(Math.floor(P.x)===c[0] && Math.floor(P.z)===c[2] && P.y<c[1]+5 && P.y+1.65>c[1]) return false; return true; }
function placeXmas(c){ if(have('xmastree')<1){ toast('Túi không có cây thông. Cất cây đang đặt vào túi trước, hoặc chờ dịp sau nhé.',3400); sfx('err'); return; }
  if(!xmasOK(c)){ toast('Cần chỗ đất bằng, phía trên trống cao 5 ô.',3000); sfx('err'); return; }
  for(let dy=0;dy<5;dy++) setB(c[0],c[1]+dy,c[2],XMS); give('xmastree',-1); xmasList.push({isl:island,x:c[0],y:c[1],z:c[2]});
  swing('hammer'); sfx('xmas_place'); burst(c[0]+.5,c[1]+1,c[2]+.5,['#ffffff','#2f7d46','#ffd447'],14,2); toast('Đã dựng cây thông Noel! Bấm vào cây (chế độ Làm việc) để dời chỗ hoặc cất vào túi.',4200);
  setMode('work'); dirtySave=true; }
function xmasAt(t){ return xmasList.find(e=>e.isl===island && e.x===t.x && e.z===t.z && t.y>=e.y && t.y<e.y+5); }
function packXmas(e){ for(let dy=0;dy<5;dy++) if(get(e.x,e.y+dy,e.z)===XMS) setB(e.x,e.y+dy,e.z,AIR); xmasList=xmasList.filter(q=>q!==e); give('xmastree',1); sfx('pack'); dirtySave=true; }
function openXmas(t){ const e=xmasAt(t); if(!e) return; faceTo(t); openPanel('Cây thông Noel',b=>{
  b.append(el('p',null,'Cây thông không đập thành từng khối được. Bạn có thể dời sang chỗ khác hoặc cất vào túi để đặt lại sau.'));
  const r=el('div','row2'), mv=el('button','go','Dời chỗ'), st=el('button','go alt','Cất vào túi'); mv.type=st.type='button'; r.append(mv,st); b.append(r);
  mv.addEventListener('click',()=>{ packXmas(e); closePanel(); setMode('build'); mat='xmas'; placingBld=null; hintKey=''; toast('Đang cầm cây thông. Quay mặt về chỗ trống rồi bấm Đặt.',3600); });
  st.addEventListener('click',()=>{ packXmas(e); closePanel(); toast('Đã cất cây thông vào túi. Vào chế độ Xây, chọn "Cây thông Noel" để đặt lại.',3800); }); }); }
function xmasLoad(d){ xmasList=Array.isArray(d)?d.filter(e=>e && ISLANDS[e.isl] && [e.x,e.y,e.z].every(Number.isFinite)).map(e=>({isl:e.isl,x:e.x|0,y:e.y|0,z:e.z|0})):[]; }
function syncXmas(){ const want=new Set(xmasList.filter(e=>e.isl===island && get(e.x,e.y,e.z)===XMS).map(e=>e.x+','+e.y+','+e.z));
  for(const [k,g] of xmasVis) if(!want.has(k)){ scene.remove(g); xmasVis.delete(k); }
  for(const k of want) if(!xmasVis.has(k)){ const [x,y,z]=k.split(',').map(Number), g=makeXmas(); g.position.set(x+.5,y,z+.5); scene.add(g); xmasVis.set(k,g); } }
function tickXmas(dt,night){ syncXmas(); if(!xmasVis.size) return; const k=Math.floor(clock*2.2);
  XLC.forEach((m,i)=>{ const on=(k+i)%4!==0; m.color.setHex([0xff4a4a,0xffd447,0x5ad1ff,0x8bff6a][i]).multiplyScalar(on?(night?1.25:1):.35); });
  for(const g of xmasVis.values()) if(g.userData.star) g.userData.star.rotation.y+=dt*.8; }

function tickNight(dt){ const f=dayF(), night=f<.35;
  if(owlIsland!==island+W.trees.length){ owlIsland=island+W.trees.length; placeOwls(); }
  tickFlies(dt,night && !flight && under<.5 && wAmt.rain<.4 && island!=='desert'); tickOwls(dt,night && !flight); tickXmas(dt,night);
  if(xmasGift && started){ xmasGift=false; setTimeout(()=>toast('Quà Giáng sinh: 1 cây thông Noel đã vào túi! Vào chế độ Xây, chọn "Cây thông Noel" để dựng.',6000),2500); } }
