
/* ================= HUD: coins, hints, floating numbers, region banner ================= */
const coinsEl=$('#coins'), hintEl=$('#hint'), chipEl=$('#chip'), toastEl=$('#toast'), bubEl=$('#bub'), panelEl=$('#panel'), pTitle=$('#pTitle'), pBody=$('#pBody'), veil=$('#veil'), actT=$('#actT');
const LEAF='<svg viewBox="0 0 24 24"><path d="M4 20c0-9 6-15 16-15 0 10-6 15-15 15z" fill="#c4ec8f" stroke="#4f8a32" stroke-width="2.4" stroke-linejoin="round"/></svg>';
function hud(){ coinsEl.textContent=coins.toLocaleString('vi-VN'); dirtySave=true; }
let toastTimer=0;
function toast(msg,ms=2800){ toastEl.textContent=msg; toastEl.classList.add('show'); clearTimeout(toastTimer); toastTimer=setTimeout(()=>toastEl.classList.remove('show'),ms); }
function toScreen(p){ V3.copy(p).project(cam); return {x:(V3.x+1)/2*W_, y:(1-V3.y)/2*H_, ok:V3.z<1}; }
const floats=[];
function float(text,pos,cls){ const e=document.createElement('div'); e.className='fl'+(cls==='gold'?' gold':''); if(cls==='leaf') e.innerHTML=LEAF; e.append(text); document.body.appendChild(e); floats.push({el:e,p:pos.clone(),a:0}); }
function tickFloats(dt){ for(let i=floats.length-1;i>=0;i--){ const f=floats[i]; f.a+=dt; f.p.y+=dt*1.1; const s=toScreen(f.p);
  f.el.style.transform=`translate(${s.x}px,${s.y}px) translate(-50%,-50%)`; f.el.style.opacity=s.ok?Math.min(1,(1.5-f.a)*2.5):0; if(f.a>1.5){ f.el.remove(); floats.splice(i,1); } } }
let bannerT=0;
function showBanner(t,s){ $('#bnT').textContent=t; $('#bnS').textContent=s; const b=$('#banner'); b.classList.add('show'); clearTimeout(bannerT); bannerT=setTimeout(()=>b.classList.remove('show'),3200); }
const SUB=['Cẩn thận rơi khỏi đảo!','Nhà, ruộng, lò rèn và sạp của Pip','Gỗ sồi, nấm vàng và một vòng hoa bí ẩn','Cây cao, quả rừng và một ngôi đền cổ','Đá, quặng đồng và hoa tuyết','Câu cá, ngọc trai và một hòn đảo nhỏ','Quặng sắt và pha lê phát sáng','Bóng tối và kho báu','Cây cọ, quả chà là và cá ốc đảo','Đá sọc đỏ, quặng vàng và hóa thạch','Gió, cát và một kim tự tháp','Ánh sáng của ba viên đá mặt trời'];
let curRegion=-1, regCand=-1, regT=0, under=0;
function regionAt(){ const x=Math.floor(P.x), z=Math.floor(P.z); if(x<0||z<0||x>=SX||z>=SZ) return 0; const c=C(x,z), tp=W.temple, py=W.pyr;
  if(topH[c]<0 && P.y<G) return 0;
  if(tp && Math.abs(x-tp.x)<=4 && Math.abs(z-tp.z)<=4 && P.y>tp.y && P.y<tp.y+6) return 7;
  if(py && Math.abs(x-py.x)<=6 && Math.abs(z-py.z)<=6 && P.y>py.y && P.y<py.y+5) return 11;
  if(island==='home' && topH[c]>P.y+3 && mInf[c]>.2) return 6; return biome[c]||0; }
function tickRegion(dt){ const r=regionAt(); if(r!==regCand){ regCand=r; regT=0; } else regT+=dt;
  if(regT>.7 && r!==curRegion){ const first=curRegion<0, prev=curRegion; curRegion=r; $('#where').textContent=REGION[r]; if(prev>=0) regLeave(prev); const ch=regEnter(r);
    if(!first && started) showBanner(REGION[r],ch?'Có gì đó đã thay đổi kể từ lần trước bạn ghé…':SUB[r]); }
  const x=Math.floor(P.x), z=Math.floor(P.z), cov=(x>=0&&z>=0&&x<SX&&z<SZ) && topH[C(x,z)]>P.y+2.6 ? 1 : 0;
  under+=(cov-under)*Math.min(1,dt*2); lantern.intensity=under*1.9; lantern.position.set(P.x+Math.sin(P.face)*.3,P.y+1.5,P.z+Math.cos(P.face)*.3); $('#dark').style.opacity=(under*.6).toFixed(2); }
let hintKey='';
function paintHint(){ let txt=null, bad=false, chip=null, act='Làm';
  if(flight){ if(hintKey!=='flight'){ hintKey='flight'; hintEl.hidden=true; chipEl.hidden=true; } return; }
  if(fish){ txt=fish.state==='bite'?'Giật cần ngay!':'Đang chờ cá cắn câu… bấm để thu cần'; act=fish.state==='bite'?'Giật!':'Thu cần'; }
  else if(mode==='build' && placingBld){ const h=buildHint(); txt=h.txt||'Quay mặt về chỗ muốn xây'; bad=h.bad; act=bld[placingBld].st===0?'Xây':'Đặt'; chip={c:BUILD[placingBld].c,t:`Công trình: ${BUILD[placingBld].n}`,fn:openMats}; }
  else if(mode==='build' && MATB[mat].exp){ const e=expandInfo(placeAt); txt=e.ok?`Mở rộng đảo · ${expandCost()}`:'Mở rộng đảo · '+e.why; bad=!e.ok && !!placeAt; act='Mở rộng'; chip={c:BL[GRS].top[0],t:`Mở rộng đảo · có ${have('dirt')} Đất, ${have('stone')} Đá`,fn:openMats}; }
  else if(mode==='build'){ const M=MATB[mat], pil=!placeAt && pillarOK(); txt=placeAt?`Đặt ${M.n} · ${M.c} lá`:pil?`Kê ${M.n} dưới chân để leo lên · ${M.c} lá`:'Đứng cạnh chỗ trống để đặt khối'; act=pil?'Kê khối':'Đặt'; chip={c:BL[M.b].top[0],t:`${M.n} × ${have(M.item)}`,fn:openMats}; }
  else if(mode==='work' && nearFly()){ txt='Bắt đom đóm'; act='Bắt'; }
  else if(AT){ const inf=animalInfo(AT); txt=inf.bad?`${inf.v} · ${inf.bad}`:inf.v; bad=!!inf.bad; act=inf.v.split(' · ')[0]; }
  else if(target){ const inf=info(target); if(inf){ txt=inf.bad?`${inf.v} · ${inf.bad}`:inf.v; bad=!!inf.bad; act=inf.v.split(' · ')[0]; if(inf.seedChip) chip={c:ITEM[seed].c,t:`Hạt: ${CROP[seed].n} × ${have('s_'+seed)}`,fn:openSeeds}; if(inf.chip) chip=inf.chip; } }
  else if(mode==='hoe'){ txt='Đứng cạnh đất cỏ quanh nhà để cuốc, hoặc cạnh đất trống để gieo cỏ'; act='Cuốc'; }
  else if(mode==='dig'){ txt='Quay mặt về khối muốn đào. Đào thủng đáy đảo thì sẽ rơi đó!'; act='Đào'; }
  const key=[txt,bad,chip&&chip.t,act].join('|'); if(key===hintKey) return; hintKey=key;
  hintEl.hidden=!txt; hintEl.classList.toggle('bad',bad); hintEl.textContent='';
  if(txt){ if(!touchUI && !bad && !fish){ const k=document.createElement('kbd'); k.textContent='E'; hintEl.append(k); } hintEl.append(txt); }
  actT.textContent=act.length>14?act.split(' ').slice(0,2).join(' '):act;
  chipEl.hidden=!chip; if(chip){ $('#chipDot').style.setProperty('--c',chip.c); $('#chipT').textContent=chip.t; chipEl.onclick=e=>{ if(e.target.closest('button')) chip.fn(); }; } }
function paintHL(){ hl.visible=false; ghost.visible=false; if(!started || fish || AT) return;
  const xm=mode==='build' && MATB[mat].xmas; ghost.scale.set(xm?2.6:1,xm?4.9:1,xm?2.6:1);
  if(placeAt && xm){ ghost.position.set(placeAt[0]+.5,placeAt[1]+2.45,placeAt[2]+.5); ghost.material.color.set(xmasOK(placeAt)&&have('xmastree')>0?0xffffff:0xff6b5b); ghost.visible=true; return; }
  if(placeAt){ ghost.position.set(placeAt[0]+.5,placeAt[1]+.5,placeAt[2]+.5); ghost.material.color.set((MATB[mat].exp?expandInfo(placeAt).ok:have(MATB[mat].item)>0)?0xffffff:0xff6b5b); ghost.visible=true; return; }
  if(!target) return; const inf=info(target); if(!inf) return;
  hl.position.set(target.x+.5,target.y+.5,target.z+.5); hl.material.color.set(inf.bad?0xff6b5b:inf.wait?0xbfe3ff:0xffffff); hl.visible=true; }
function setMode(m){ if(m!==mode && fish) cancelFish(); if(m!=='build') placingBld=null; mode=m; document.querySelectorAll('[data-mode]').forEach(b=>{ const on=b.dataset.mode===m; b.classList.toggle('on',on); b.setAttribute('aria-pressed',on); }); hintKey=''; }

/* ================= minimap (around Momo) and the big map ================= */
const mmc=$('#mmc'), mmx=mmc.getContext('2d'), base=document.createElement('canvas'); base.width=SX; base.height=SZ;
const bctx=base.getContext('2d'), img=bctx.createImageData(SX,SZ); let mmDirty=true;
function mmPixel(x,z){ const c=C(x,z), y=allH[c], o=c*4; if(y<0){ img.data[o+3]=0; mmDirty=true; return; }
  const t=vox[I(x,y,z)], d=BL[t], hex=d.water?'#45c3d0':t===FRG?'#7a7c86':d.invisible?'#e5533f':d.top[0], n=parseInt(hex.slice(1),16);
  let k=.86+clamp((y-G)/45,-.2,.32); const yw=allH[C(Math.max(0,x-1),Math.max(0,z-1))]; if(yw>=0) k+=clamp((y-yw)*.06,-.14,.14);
  img.data[o]=Math.min(255,(n>>16&255)*k); img.data[o+1]=Math.min(255,(n>>8&255)*k); img.data[o+2]=Math.min(255,(n&255)*k); img.data[o+3]=255; mmDirty=true; }
function mmAll(){ for(let z=0;z<SZ;z++) for(let x=0;x<SX;x++) mmPixel(x,z); }
function sizeMM(){ const r=Math.min(2,window.devicePixelRatio||1), w=Math.round(mmc.clientWidth*r)||134; if(mmc.width!==w){ mmc.width=w; mmc.height=w; } }
function arrow(g,x,y,a,s,fill){ g.save(); g.translate(x,y); g.rotate(a); g.beginPath(); g.moveTo(0,s); g.lineTo(s*.72,-s*.7); g.lineTo(0,-s*.3); g.lineTo(-s*.72,-s*.7); g.closePath(); g.fillStyle=fill; g.fill(); g.lineWidth=Math.max(1.5,s*.22); g.strokeStyle='#fff'; g.stroke(); g.restore(); }
function marker(g,x,y,s,kind){ g.save(); g.translate(x,y); g.lineWidth=Math.max(1.5,s*.2); g.strokeStyle='#fff';
  if(kind==='chest'||kind==='open'){ g.fillStyle=kind==='open'?'#c9a25a':'#f5c451'; g.fillRect(-s*.7,-s*.5,s*1.4,s); g.strokeRect(-s*.7,-s*.5,s*1.4,s); g.fillStyle='#7a4a24'; if(kind==='chest'){ g.font=`800 ${s*1.2}px Nunito,sans-serif`; g.textAlign='center'; g.textBaseline='middle'; g.fillText('?',0,s*.08); } else { g.beginPath(); g.moveTo(-s*.4,0); g.lineTo(-s*.1,s*.3); g.lineTo(s*.45,-s*.3); g.strokeStyle='#5a3a1c'; g.stroke(); } }
  else if(kind==='home'){ g.fillStyle='#e27c4a'; g.beginPath(); g.moveTo(0,-s); g.lineTo(s,0); g.lineTo(s*.7,0); g.lineTo(s*.7,s*.8); g.lineTo(-s*.7,s*.8); g.lineTo(-s*.7,0); g.lineTo(-s,0); g.closePath(); g.fill(); g.stroke(); }
  else if(/^p[0-3]$/.test(kind)){ g.fillStyle=SLOTCOL[+kind[1]]; g.beginPath(); g.arc(0,0,s*.55,0,6.283); g.fill(); g.stroke(); }
  else if(kind==='pip'){ g.fillStyle='#d0612f'; g.beginPath(); g.arc(0,0,s*.6,0,6.283); g.fill(); g.stroke(); }
  else if(kind==='spark'){ g.fillStyle='#ffe27a'; g.beginPath(); g.arc(0,0,s*.35,0,6.283); g.fill(); }
  else if(kind==='forge'){ g.fillStyle='#7a7c86'; g.fillRect(-s*.6,-s*.6,s*1.2,s*1.2); g.strokeRect(-s*.6,-s*.6,s*1.2,s*1.2); g.fillStyle='#ff9a3c'; g.fillRect(-s*.25,-s*.1,s*.5,s*.4); }
  else if(kind==='dock'){ g.fillStyle='#e5533f'; g.beginPath(); g.arc(0,-s*.2,s*.6,0,6.283); g.fill(); g.stroke(); g.fillStyle='#a8743f'; g.fillRect(-s*.3,s*.45,s*.6,s*.4); }
  else if(kind==='sun' || kind==='sunlit'){ g.fillStyle=kind==='sunlit'?'#ffd34d':'#b9a98c'; g.beginPath(); g.arc(0,0,s*.55,0,6.283); g.fill(); g.stroke(); }
  else if(kind==='cave'){ g.fillStyle='#3b2e22'; g.beginPath(); g.arc(0,s*.2,s*.65,Math.PI,0); g.lineTo(s*.65,s*.5); g.lineTo(-s*.65,s*.5); g.closePath(); g.fill(); g.stroke(); }
  g.restore(); }
function mapMarks(g,toXY,s,near){
  if(island==='home'){ const [hx,hy]=toXY(HOME[0]-5.5,HOME[1]-8); marker(g,hx,hy,s,'home'); const [sx,sy]=toXY(STALL.x+1.5,STALL.z+1); marker(g,sx,sy,s*.8,'pip');
    const [fx,fy]=toXY(FORGE.x+1.5,FORGE.z+1); marker(g,fx,fy,s*.8,'forge'); if(W.caveMouth){ const [mx,my]=toXY(W.caveMouth[0],W.caveMouth[1]); marker(g,mx,my,s*.9,'cave'); } }
  if(W.dock){ const [dx,dy]=toXY(W.dock.x+1.5,W.dock.z+1.5); marker(g,dx,dy,s*.9,'dock'); }
  for(const [x,y,z] of W.suns){ const lit=get(x,y,z)===SUL; if(!lit && near && Math.hypot(x-P.x,z-P.z)>near) continue; const [a,b]=toXY(x+.5,z+.5); marker(g,a,b,s,lit?'sunlit':'sun'); }
  if(level('treasure')>=2) for(const i of sparks){ const [x,,z]=XYZ(i); const [a,b]=toXY(x+.5,z+.5); marker(g,a,b,s,'spark'); }
  for(const c of W.chests){ const open=get(c.x,c.y,c.z)===CHO; if(!open && near && Math.hypot(c.x-P.x,c.z-P.z)>near) continue; const [a,b]=toXY(c.x+.5,c.z+.5); marker(g,a,b,s,open?'open':'chest'); }
  if(COOP.on) for(const n in COOP.rp){ const r=COOP.rp[n]; if(!r.seen) continue; const [a,b]=toXY(r.grp.position.x,r.grp.position.z); marker(g,a,b,s*.85,'p'+n); } }
let mmT=0;
function drawMM(){ sizeMM(); if(mmDirty){ bctx.putImageData(img,0,0); mmDirty=false; } const S=mmc.width, R=34, g=mmx;
  g.fillStyle='#cfe7f4'; g.fillRect(0,0,S,S); g.imageSmoothingEnabled=false; g.drawImage(base,P.x-R,P.z-R,R*2,R*2,0,0,S,S);
  const toXY=(x,z)=>[(x-P.x+R)/(2*R)*S,(z-P.z+R)/(2*R)*S], u=S/134;
  mapMarks(g,toXY,6*u,R*1.4);
  g.save(); g.translate(S/2,S/2); g.rotate(Math.PI-view.yaw); g.beginPath(); g.moveTo(0,0); g.arc(0,0,S*.38,Math.PI/2-.5,Math.PI/2+.5); g.closePath(); g.fillStyle='rgba(255,255,255,.22)'; g.fill(); g.restore();
  arrow(g,S/2,S/2,-P.face,7*u,'#3d82d6'); }
function openMap(){ openPanel('Bản đồ Little Island',b=>{
  const cvs=document.createElement('canvas'); cvs.id='bigmap'; b.append(cvs);
  const lg=el('div','legend'); for(const [c,t] of (island==='home'?[['#e27c4a','Nhà'],['#d0612f','Sạp của Pip'],['#7a7c86','Lò rèn'],['#3b2e22','Cửa hang']]:[['#b9a98c','Đá mặt trời'],['#ffd34d','Đá mặt trời đã sáng']]).concat([['#e5533f','Khinh khí cầu'],['#f5c451','Rương vàng (?) chưa mở'],['#c9a25a','Rương đã mở']]).concat(level('treasure')>=2?[['#ffe27a','Điểm lấp lánh']]:[])){ const s=el('span'); const i=el('i'); i.style.setProperty('--c',c); s.append(i,t); lg.append(s); } b.append(lg);
  b.append(el('h3',null,`${ISLANDS[island].n}: rương vàng ${openedCount()}/${W.chests.length}`));
  const g2=el('div','grid'); b.append(g2); W.chests.forEach((c,k)=>{ const open=get(c.x,c.y,c.z)===CHO; const it=el('div','it'+(open?' done':'')); const bb=el('b'); const d=el('span','dotc'); d.style.setProperty('--c',open?'#c9a25a':'#f5c451'); bb.append(d,`Rương ${k+1}${open?' · đã mở':''}`); it.append(bb,el('small',null,c.hint)); g2.append(it); });
  requestAnimationFrame(()=>{ const r=Math.min(2,window.devicePixelRatio||1), w=Math.round((cvs.clientWidth||400)*r); cvs.width=cvs.height=w; const g=cvs.getContext('2d'), k=w/SX;
    if(mmDirty){ bctx.putImageData(img,0,0); mmDirty=false; } g.imageSmoothingEnabled=false; g.drawImage(base,0,0,w,w);
    const toXY=(x,z)=>[x*k,z*k]; mapMarks(g,toXY,7*r,0);
    g.font=`800 ${Math.round(13*r)}px Nunito,sans-serif`; g.textAlign='center'; g.lineJoin='round';
    const LBL=island==='home'?[[1,[HOME[0]+4,HOME[1]+14]],[2,FOREST],[3,[JUNGLE[0],JUNGLE[1]+16]],[4,[MOUNT[0]-26,MOUNT[1]+10]],[5,[LAKE[0],LAKE[1]+17]],[7,[TEMPLE[0],TEMPLE[1]-10]]]
      :[[8,[D_OASIS[0],D_OASIS[1]+16]],[9,[D_CANYON[0],D_CANYON[1]-6]],[10,[D_DUNE[0]+8,D_DUNE[1]+22]],[11,[D_PYR[0],D_PYR[1]-12]]];
    for(const [n,[x,z]] of LBL){ const [a,bq]=toXY(x,z); g.lineWidth=4*r; g.strokeStyle='rgba(59,46,34,.75)'; g.strokeText(REGION[n],a,bq); g.fillStyle='#fff'; g.fillText(REGION[n],a,bq); }
    arrow(g,P.x*k,P.z*k,-P.face,9*r,'#3d82d6'); }); }); }

/* ================= panels ================= */
let panelFill=null, panelTick=null, lastFocus=null;
function el(tag,cls,txt){ const e=document.createElement(tag); if(cls) e.className=cls; if(txt!=null) e.textContent=txt; return e; }
function openPanel(title,fill){ if(panelEl.hidden){ lastFocus=document.activeElement; sfx('ui_open'); } pTitle.textContent=title; panelFill=fill; drawPanel(); panelEl.hidden=false; veil.hidden=false; keys.clear(); actHeld=false; $('#pClose').focus(); }
function drawPanel(){ if(!panelFill) return; const st=pBody.scrollTop; pBody.textContent=''; panelTick=null; panelFill(pBody); pBody.scrollTop=st; }
function closePanel(){ if(panelEl.hidden) return; sfx('ui_close'); panelEl.hidden=true; veil.hidden=true; panelFill=null; panelTick=null; try{ if(lastFocus && lastFocus.focus) lastFocus.focus(); }catch(e){} }
setInterval(()=>{ if(panelTick && !panelEl.hidden) panelTick(); },500);
function card(par,o){ const it=el('div','it'+(o.hot?' hot':'')+(o.done?' done':'')), b=el('b'); if(o.c){ const d=el('span','dotc'); d.style.setProperty('--c',o.c); b.append(d); }
  b.append(document.createTextNode(o.name)); if(o.lv){ b.append(el('span','lv',o.lv)); } it.append(b); if(o.bar!=null){ const x=el('div','xp'), i=el('i'); i.style.width=Math.round(o.bar*100)+'%'; i.style.setProperty('--c',o.c); x.append(i); it.append(x); }
  for(const l of o.lines||[]) it.append(el('small',null,l));
  if(o.btns) it.append(o.btns); else if(o.btn){ const bt=el('button','go',o.btn); bt.type='button'; bt.disabled=!!o.dis; if(!bt.disabled) bt.addEventListener('click',o.onClick); it.append(bt); }
  par.append(it); }
function sellRow(k,max,label2,mul){ const r=el('div','row2'), b1=el('button','go alt','Bán 1'), m=Math.min(have(k),max==null?have(k):max), b2=el('button','go',label2||('Bán '+m));
  b1.type=b2.type='button'; b1.disabled=!have(k)||max===0; b2.disabled=!m;
  b1.addEventListener('click',()=>{ sellAt(k,1,mul); drawPanel(); }); b2.addEventListener('click',()=>{ sellAt(k,Math.min(have(k),max==null?have(k):max),mul); drawPanel(); }); r.append(b1,b2); return r; }
function openBag(){ openPanel('Túi đồ',b=>{ const list=ORDER.filter(k=>have(k)>0);
  b.append(el('p',null,`Bạn có ${coins.toLocaleString('vi-VN')} lá. Túi không giới hạn chỗ: cứ nhặt thoải mái, rồi mang tới sạp của Pip để bán.`));
  b.append(el('h3',null,'Công cụ')); const gt=el('div','grid'); b.append(gt); for(const k in TOOLDEF) card(gt,{c:TIERC[tools[k]],name:toolName(k),lines:[TOOLDEF[k].fx[tools[k]]]});
  if(!list.length){ b.append(el('p','note','Túi đang trống. Thu hoạch ruộng, chặt cây, đập đá hoặc câu cá để có đồ.')); return; }
  GROUPS.forEach((gn,gi)=>{ const ks=list.filter(k=>ITEM[k].g===gi); if(!ks.length) return; b.append(el('h3',null,gn)); const g=el('div','grid'); b.append(g);
    for(const k of ks) card(g,{c:ITEM[k].c,name:`${ITEM[k].n} × ${have(k)}`,lines:[ITEM[k].ns?'Dùng để xây, không bán được':`Pip mua ${ITEM[k].p} lá một cái`]}); }); }); }
function openJobs(){ openPanel('Nghề và sổ tay',b=>{
  b.append(el('p',null,'Làm việc gì thì giỏi nghề đó: mỗi lần chặt, đào, gieo hay câu đều cho điểm nghề. Lên cấp sẽ mở thêm việc mới.'));
  const g=el('div','grid'); b.append(g);
  for(const j in JOBS){ const J=JOBS[j], L=level(j), x=xp[j]||0, lo=LV[L-1], hi=LV[L];
    card(g,{c:J.c,name:J.n,lv:'Cấp '+L,bar:hi?(x-lo)/(hi-lo):1,lines:[hi?`${x-lo}/${hi-lo} điểm tới cấp ${L+1}`:'Đã đạt cấp cao nhất'].concat(J.perks)}); }
  const tf=fishTime(); b.append(el('p','note',tf?`Bây giờ là ${tf==='dawnfish'?'buổi sáng':'buổi tối'} trong game: ${ITEM[tf].n.toLowerCase()} đang cắn câu.`:'Bây giờ là buổi chiều: cá hồng bình minh cắn câu từ 5 giờ tới 11 giờ sáng, cá trăng từ 18 giờ tới 5 giờ sáng.'));
  b.append(el('h3',null,`${ISLANDS[island].n}: rương vàng ${openedCount()}/${W.chests.length}`));
  const g2=el('div','grid'); b.append(g2); W.chests.forEach((c,k)=>{ const open=get(c.x,c.y,c.z)===CHO; card(g2,{c:open?'#c9a25a':'#f5c451',name:`Rương ${k+1}${open?' · đã mở':''}`,lines:[c.hint],done:open}); });
  for(const id in ISLANDS){ if(id===island) continue; const s0=isl[id]; b.append(el('p','note',`${ISLANDS[id].n}: ${s0?`đã mở ${s0.chestsOpen||0}/${s0.chestsTotal} rương vàng`:'chưa tới. Sửa khinh khí cầu cạnh nhà để bay sang.'}`)); }
  b.append(el('p','note','Mẹo: mỗi vùng sẽ thay đổi một chút sau khi bạn rời đi 3 tới 5 phút: đồ hái lượm mới, điểm lấp lánh mới, quặng mọc lại và đôi khi có một rương nhỏ trốn ở đâu đó.')); }); }
/* buy row: "Mua 1", "Mua 5" (each card) plus a separate choose button */
function buyRow(price,onBuy,chosen,onChoose){ const r=el('div','row2'); for(const q of [1,5]){ const bt=el('button','go alt',`Mua ${q} · ${price*q} lá`); bt.type='button'; bt.disabled=coins<price*q; bt.addEventListener('click',()=>{ onBuy(q); drawPanel(); }); r.append(bt); }
  const ch=el('button','go',chosen?'Đang chọn':'Chọn'); ch.type='button'; ch.addEventListener('click',onChoose); r.append(ch); return r; }
function buyItem(k,q,price){ if(coins<price*q){ toast('Không đủ lá.',2400); sfx('err'); return false; } coins-=price*q; hud(); give(k,q); sfx('sell'); dirtySave=true; return true; }
function openSeeds(){ openPanel('Hạt giống',b=>{
  b.append(el('p',null,'Mua hạt trước, hạt vào túi, lúc nào muốn thì gieo. Cách trồng: cào đất ruộng cho tơi, gieo hạt, tưới nước rồi chờ. Cây chỉ lớn sau khi được tưới, chín sau 3 tới 10 phút. Chín quá 2 tiếng mà chưa thu hoạch thì cây héo.'));
  b.append(el('p',null,`Bạn có ${coins.toLocaleString('vi-VN')} lá.`));
  const g=el('div','grid'); b.append(g);
  for(const c in CROP){ const Cc=CROP[c], pr=seedCost(c); card(g,{hot:c===seed,c:ITEM[c].c,name:`${Cc.n} · có ${have('s_'+c)} hạt`,lines:[`${pr} lá một hạt · lớn trong ${fmtDur(Cc.t)}`,'Pip mua '+ITEM[c].p+' lá mỗi nông sản'],
    btns:buyRow(pr,q=>buyItem('s_'+c,q,pr),c===seed,()=>{ seed=c; closePanel(); hintKey=''; dirtySave=true; toast(`Đang cầm hạt ${Cc.n.toLowerCase()} (còn ${have('s_'+c)}). Bấm vào ô ruộng đã cào để gieo.`); })}); } }); }
function openMats(){ openPanel('Chọn khối hoặc công trình để xây',b=>{
  b.append(el('p',null,'Mỗi khối tốn vật liệu trong túi và một ít lá. Chuyển sang chế độ Đào (phím 4) để đập bất kỳ khối nào và nhận lại vật liệu. Đất và cát có được khi đào đất, cát. Mở rộng đảo: đứng ở mép đảo, quay mặt ra ngoài.'));
  const g=el('div','grid'); b.append(g);
  for(const k in MATB){ const M=MATB[k]; card(g,{hot:k===mat,c:BL[M.b].top[0],name:M.n,lines:[M.exp?`Tốn ${expandCost()} · đảo mọc thêm 1 ô đất ở mép`:`Tốn 1 ${ITEM[M.item].n} và ${M.c} lá · bạn có ${have(M.item)}`],btn:k===mat&&!placingBld?'Đang chọn':'Chọn',onClick:()=>{ mat=k; placingBld=null; closePanel(); hintKey=''; dirtySave=true; }}); } bldCards(b); }); }
function openStall(){ setTimeout(()=>sfx('pip'),120); openPanel('Cửa hàng của Pip',b=>{ const deals=bld.market?[]:hotDeals(), per=stallPer();
  b.append(el('p',null,bld.market ? 'Pip bán hạt giống, mồi câu, vật nuôi, cá giống và vẫn mua đồ thô giá thường. Muốn bán giá cao hơn, đơn hàng giá hời và thành phẩm, hãy mang tới Sạp thu mua cạnh nhà.' : 'Pip bán hạt giống, mồi câu, vật nuôi, cá giống và mua đồ thô bạn mang về. Xây Sạp thu mua (tấm bảng phía bắc nhà) để bán giá cao hơn 20% và bán được thành phẩm từ xưởng.'));
  const tl=el('p','note'); if(!bld.market){ b.append(el('h3',null,'Pip đang cần')); b.append(tl); }
  const g=el('div','grid'); b.append(g);
  for(const d of deals){ const left=d.need-d.got; card(g,{hot:1,c:ITEM[d.k].c,name:ITEM[d.k].n,lines:[`Giá ${d.price} lá (thường ${ITEM[d.k].p})`,left?`Còn cần ${left}/${d.need} · bạn có ${have(d.k)}`:`Đã đủ ${d.need}, cảm ơn bạn!`],btns:sellRow(d.k,left,'Bán '+Math.min(have(d.k),left))}); }
  b.append(el('h3',null,'Pip mua đồ thô giá thường')); const list=ORDER.filter(k=>have(k)>0 && ITEM[k].g!==6 && !ITEM[k].ns);
  if(!list.length) b.append(el('p',null,'Túi đang trống, chưa có gì để bán.'));
  else { const g2=el('div','grid'); b.append(g2); for(const k of list) card(g2,{c:ITEM[k].c,name:`${ITEM[k].n} × ${have(k)}`,lines:[`Giá ${ITEM[k].p} lá một cái`],btns:sellRow(k,null,'Bán hết '+have(k))}); }
  const sb=el('button','go alt','Mua hạt giống'); sb.type='button'; sb.style.marginTop='12px'; sb.addEventListener('click',openSeeds);
  const rb2=el('button','go alt','Mồi câu, thức ăn, vật nuôi, cá giống'); rb2.type='button'; rb2.style.cssText='margin:12px 0 0 8px'; rb2.addEventListener('click',openRanch); b.append(sb,rb2);
  panelTick=()=>{ if(bld.market) return; if(stallPer()!==per){ drawPanel(); return; } tl.textContent='Đổi món cần mua sau '+fmtLeft(STALL_T*1000*(per+1)-now())+'.'; }; panelTick(); }); }
function openSounds(){ openPanel('Âm thanh của bạn',b=>{
  b.append(el('p',null,`Thả file .mp3 vào thư mục sounds cạnh index.html, đặt đúng tên trong danh sách. Tải lại trang để game nạp file mới. Đã nạp ${SOUND_LIST.filter(r=>hasSnd(r[0])).length}/${SOUND_LIST.length}.`));
  let grp=null, g=null;
  for(const [k,cat,desc,o] of SOUND_LIST){ if(cat!==grp){ grp=cat; b.append(el('h3',null,cat)); g=el('div','grid'); b.append(g); }
    const n=SND[k]?SND[k].length:0, extra=[o.loop?'phát lặp':'',o.v?`tối đa ${o.v} biến thể (_2, _3)`:'',o.pitch?'thu ở nốt D4':'',o.len?'dài '+o.len:''].filter(Boolean).join(' · ');
    card(g,{c:n?'#5fb04a':'#c9c2b3',name:k+'.mp3',lines:[desc,extra,n?`✓ Đã nạp${n>1?' '+n+' biến thể':''}`:'Chưa có file, đang dùng âm tạm'],hot:!!n}); }
  const bt=el('button','go alt','Phát thử ngẫu nhiên các âm đã nạp'); bt.type='button'; bt.style.marginTop='12px'; bt.addEventListener('click',()=>{ const ks=SOUND_LIST.map(r=>r[0]).filter(k=>hasSnd(k)&&!SND_OPT[k].loop); if(!ks.length){ toast('Chưa nạp được file âm thanh nào.'); return; } playSnd(ks[Math.floor(Math.random()*ks.length)],.9); }); b.append(bt); }); }
document.addEventListener('click',e=>{ if(e.target.closest && e.target.closest('#panel .go, #panel .x')) sfx('ui_click'); },true);
let resetArm=0;
function openMenu(){ openPanel('Cài đặt và hướng dẫn',b=>{
  const chk=(label,val,fn)=>{ const l=el('label','chk'), i=el('input'); i.type='checkbox'; i.checked=val; i.addEventListener('change',()=>fn(i.checked)); l.append(i,label); b.append(l); };
  chk('Chế độ nhẹ: tắt đổ bóng, nhìn gần hơn (đỡ giật trên điện thoại)',opt.light,v=>{ opt.light=v; applyQuality(); dirtySave=true; });
  chk('Nhạc nền, gió hát và âm thanh môi trường',opt.music,v=>{ initAudio(); setMusic(v); dirtySave=true; });
  if(!COOP.code) chk('Thử nhanh: cây lớn và cây mọc lại nhanh gấp 10',clk.speed>1,v=>{ const n=now(); clk={base:n,real:Date.now(),speed:v?10:1}; dirtySave=true; });
  const cb=el('button','go',`Đổi nhân vật hoặc tên (${PC.sex==='f'?'Nữ':PC.sex==='m'?'Nam':PC.sex==='u'?'Unknown':'chưa chọn'}${PC.name?' · '+PC.name:''})`); cb.type='button'; cb.style.cssText='margin:0 0 4px';
  cb.addEventListener('click',()=>{ closePanel(); openCreator('edit'); }); b.append(cb);
  const cob=el('button','go alt',COOP.code?`Đảo co-op ${COOP.code}`:'Chơi cùng bạn bè (co-op)'); cob.type='button'; cob.style.cssText='margin:0 0 4px'; cob.addEventListener('click',()=>{ closePanel(); openCoop(); }); b.append(cob);
  b.append(el('h3',null,'Cách chơi'));
  const ul=el('ul'); ul.style.cssText='margin:0 0 8px;padding-left:20px;display:grid;gap:4px;font-size:15px';
  for(const t of (touchUI?['Cần điều khiển trái: đi. Đẩy hết cỡ để chạy.','Nút tròn lớn: làm việc với thứ đang được viền trắng. Giữ nút để đào hay chặt liên tục.','Kéo màn hình: xoay camera. Chụm hai ngón: phóng to, thu nhỏ.','Chạm thẳng vào một khối ở gần cũng làm việc được.']
    :['W A S D hoặc phím mũi tên: đi · Shift: chạy · Space: nhảy, bơi lên','E hoặc bấm chuột: làm việc với thứ đang được viền trắng. Giữ E để làm liên tục.','Kéo chuột: xoay camera · Lăn chuột: phóng to · Q và R: xoay 45 độ','1 Làm việc · 2 Cuốc đất · 3 Xây · M bản đồ · B túi đồ · N nghề']).concat(['Viền đỏ nghĩa là chưa làm được: đọc dòng gợi ý phía dưới để biết cần gì.','Lò rèn cạnh nhà nâng cấp rìu, cuốc chim và cần câu bằng quặng.','Khinh khí cầu phía nam nhà đưa bạn sang Đảo Cát Hoàng Hôn sau khi sửa xong.','Trồng cây: bấm vào đất ruộng khô để cào đất, rồi gieo hạt, tưới nước, chờ chín và thu hoạch. Cây chín quá 2 tiếng mà chưa thu hoạch sẽ héo.','Chuồng trại phía nam nhà: mua vật nuôi và thức ăn ở sạp của Pip, rồi đứng cạnh con vật bấm E để cho ăn, chơi và thu sản phẩm. Ao cá nằm phía bắc ruộng.','Tiến trình tự lưu trong trình duyệt này.'])) ul.append(el('li',null,t));
  b.append(ul);
  b.append(el('h3',null,'Âm thanh của riêng bạn'));
  b.append(el('p','note',`Thả file .mp3 đúng tên vào thư mục sounds cạnh index.html. Đã nạp ${SOUND_LIST.filter(r=>hasSnd(r[0])).length}/${SOUND_LIST.length} âm thanh.`));
  const sb2=el('button','go alt','Xem danh sách âm thanh'); sb2.type='button'; sb2.addEventListener('click',openSounds); b.append(sb2);
  const rb=el('button','go alt','Chơi lại từ đầu'); rb.type='button'; rb.style.cssText='margin-top:8px;color:#b3412e';
  rb.addEventListener('click',()=>{ if(Date.now()-resetArm<3000){ try{ localStorage.removeItem(SKEY); }catch(e){} location.reload(); } else { resetArm=Date.now(); rb.textContent='Bấm lần nữa để xoá tiến trình'; setTimeout(()=>{ rb.textContent='Chơi lại từ đầu'; },3000); } });
  b.append(rb); }); }

/* ================= input: keyboard, mouse, touch ================= */
const keys=new Set(); let actHeld=false, jumpHeld=false, actTm=0, actFirst=true, mouse=null;
window.addEventListener('keydown',e=>{ if(e.ctrlKey || e.metaKey || e.altKey) return; const k=e.key.toLowerCase(); initAudio();
  if(creating){ if(k==='escape' && creating==='edit') crBack.click(); return; }
  if(!panelEl.hidden){ if(k==='escape') closePanel(); return; }
  if(!started){ if(k==='enter' && !$('#startB').disabled) $('#startB').click(); return; }
  if(k===' ' || k.startsWith('arrow')) e.preventDefault();
  keys.add(k); if(e.repeat) return;
  if(k==='1') setMode('work'); else if(k==='2') setMode('hoe'); else if(k==='3') setMode('build'); else if(k==='4') setMode('dig');
  else if(k==='t') openEmotes();
  else if(k==='m') openMap(); else if(k==='b' || k==='i') openBag(); else if(k==='n') openJobs();
  else if(k==='q') view.yawT+=Math.PI/4; else if(k==='r') view.yawT-=Math.PI/4;
  else if(k==='+' || k==='=') view.distT=clamp(view.distT/1.2,5,26); else if(k==='-') view.distT=clamp(view.distT*1.2,5,26);
  else if(k==='escape'){ if(fish) cancelFish(); } });
window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
window.addEventListener('blur',()=>{ keys.clear(); actHeld=jumpHeld=false; });
const ptrs=new Map(); let drag=null, pinch=0;
const pdist=()=>{ const a=[...ptrs.values()]; return a.length<2?0:Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y); };
cv.addEventListener('pointerdown',e=>{ initAudio(); try{ cv.setPointerCapture(e.pointerId); }catch(_){} ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(ptrs.size===1) drag={sx:e.clientX,sy:e.clientY,x:e.clientX,y:e.clientY,moved:false,btn:e.button}; else { if(drag) drag.moved=true; pinch=pdist(); } });
cv.addEventListener('pointermove',e=>{ const p=ptrs.get(e.pointerId); if(p){ p.x=e.clientX; p.y=e.clientY; }
  if(e.pointerType==='mouse') mouse={x:e.clientX,y:e.clientY,t:performance.now()};
  if(ptrs.size>=2){ const d=pdist(); if(pinch>0 && d>0) view.distT=clamp(view.distT*pinch/d,5,26); pinch=d; return; }
  if(drag && p){ const dx=e.clientX-drag.x, dy=e.clientY-drag.y; drag.x=e.clientX; drag.y=e.clientY;
    if(!drag.moved && Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)>7){ drag.moved=true; cv.style.cursor='grabbing'; }
    if(drag.moved){ view.yawT-=dx*.008; view.pitchT=clamp(view.pitchT+dy*.005,.16,1.32); } } });
function endPtr(e){ if(!ptrs.delete(e.pointerId)) return;
  if(drag && ptrs.size===0){ if(!drag.moved && started && !creating && drag.btn===0){ const t=pickAt(e.clientX,e.clientY,false); if(t) doAction(true,t); } drag=null; cv.style.cursor='grab'; }
  if(ptrs.size<2) pinch=0; }
cv.addEventListener('pointerup',endPtr);
cv.addEventListener('pointercancel',e=>{ ptrs.delete(e.pointerId); if(!ptrs.size) drag=null; pinch=0; });
cv.addEventListener('pointerleave',()=>{ mouse=null; });
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('wheel',e=>{ e.preventDefault(); view.distT=clamp(view.distT*Math.exp(e.deltaY*.0012),5,26); },{passive:false});
const joyEl=$('#joy'), knob=$('#knob'), joy={x:0,y:0}; let joyId=null;
function joyMove(e){ const r=joyEl.getBoundingClientRect(), R=r.width/2-12; let dx=e.clientX-(r.left+r.width/2), dy=e.clientY-(r.top+r.height/2); const m=Math.hypot(dx,dy); if(m>R){ dx*=R/m; dy*=R/m; }
  knob.style.transform=`translate(${dx}px,${dy}px)`; joy.x=dx/R; joy.y=dy/R; }
joyEl.addEventListener('pointerdown',e=>{ initAudio(); joyId=e.pointerId; try{ joyEl.setPointerCapture(e.pointerId); }catch(_){} joyMove(e); e.preventDefault(); });
joyEl.addEventListener('pointermove',e=>{ if(e.pointerId===joyId) joyMove(e); });
function joyEnd(e){ if(e.pointerId!==joyId) return; joyId=null; joy.x=joy.y=0; knob.style.transform=''; }
joyEl.addEventListener('pointerup',joyEnd); joyEl.addEventListener('pointercancel',joyEnd);
function holdBtn(id,set){ const b=$(id); const on=e=>{ initAudio(); e.preventDefault(); set(true); b.classList.add('held'); try{ b.setPointerCapture(e.pointerId); }catch(_){} }, off=()=>{ set(false); b.classList.remove('held'); };
  b.addEventListener('pointerdown',on); b.addEventListener('pointerup',off); b.addEventListener('pointercancel',off); b.addEventListener('lostpointercapture',off); b.addEventListener('contextmenu',e=>e.preventDefault()); }
holdBtn('#actB',v=>{ actHeld=v; }); holdBtn('#jumpB',v=>{ jumpHeld=v; });
document.querySelectorAll('[data-mode]').forEach(b=>b.addEventListener('click',()=>setMode(b.dataset.mode)));
$('#mm').onclick=openMap; $('#bBag').onclick=openBag; $('#bJob').onclick=openJobs; $('#bMenu').onclick=openMenu; $('#bEmo').onclick=openEmotes;
$('#bSnd').onclick=()=>{ initAudio(); setMuted(!opt.muted); if(!opt.muted) sfx('place'); };
$('#bCam').onclick=()=>{ view.yawT-=Math.PI/4; };
$('#pClose').onclick=closePanel; veil.onclick=closePanel;

/* ================= save / load (v2: one record per island) ================= */
function serialize(){ return {v:2,island,opt:{light:opt.light,muted:opt.muted,music:opt.music},clk:{base:now(),real:Date.now(),speed:clk.speed},view:[+view.yawT.toFixed(3),+view.pitchT.toFixed(3),+view.distT.toFixed(2)],
  coins,items,xp,tools,pc:{sex:PC.sex,name:PC.name},ranch:ranchSave(),build:bldSave(),balloon:balloonOK,gift42:1,giftXmas:1,sky:skySave(),xmas:xmasList,seed,mat,mode,stall:stallSt,isl:Object.assign({},isl,{[island]:stashIsland()}),saved:Date.now()}; }
function saveNow(){ if(!started || flight) return; try{ localStorage.setItem(SKEY,JSON.stringify(serialize())); }catch(e){} dirtySave=false; }
function applyGlobal(d){
  if(d.clk) clk={base:+d.clk.base||Date.now(),real:+d.clk.real||Date.now(),speed:clamp(+d.clk.speed||1,1,10)};
  coins=Math.max(0,+d.coins||0); items={}; if(d.items) for(const k in d.items) if(ITEM[k]) items[k]=Math.max(0,Math.floor(+d.items[k]||0));
  xp={}; if(d.xp) for(const k in d.xp) if(JOBS[k]) xp[k]=Math.max(0,+d.xp[k]||0);
  if(d.tools) for(const k in tools) tools[k]=clamp(d.tools[k]|0,0,3); balloonOK=!!d.balloon;
  if(!d.gift42){ items.s_wheat=(items.s_wheat||0)+6; items.s_corn=(items.s_corn||0)+3; items.f_perch=(items.f_perch||0)+3; }  // v4.2: seeds now come from the bag, start everyone with a few
  ranchLoad(d.ranch); bldLoad(d.build); skyLoad(d.sky); xmasLoad(d.xmas);
  if(!d.giftXmas){ items.xmastree=(items.xmastree||0)+1; xmasGift=true; }
  if(d.pc && (d.pc.sex==='f' || d.pc.sex==='m' || d.pc.sex==='u')){ PC.sex=d.pc.sex; PC.name=cleanName(d.pc.name); }
  if(CROP[d.seed]) seed=d.seed; if(MATB[d.mat]) mat=d.mat; if(['work','hoe','build','dig'].includes(d.mode)) mode=d.mode;
  if(d.stall && Number.isFinite(+d.stall.per)) stallSt={per:+d.stall.per,got:Object.assign({},d.stall.got||{})};
  if(Array.isArray(d.view)){ view.yaw=view.yawT=+d.view[0]||.35; view.pitch=view.pitchT=clamp(+d.view[1]||.58,.16,1.32); view.dist=view.distT=clamp(+d.view[2]||13,5,26); }
  if(d.v===1){ island='home'; isl={home:{edits:d.edits,spark:d.spark,felled:d.felled,farms:d.farms,p:d.p}}; }
  else { isl=d.isl && typeof d.isl==='object' ? d.isl : {}; island=ISLANDS[d.island] ? d.island : 'home'; } }
function placeFromSave(){ const p=(isl[island]||{}).p;
  if(Array.isArray(p) && p.length>=4 && p.every(Number.isFinite)){ Object.assign(P,{x:clamp(p[0],0,SX-1),y:p[1],z:clamp(p[2],0,SZ-1),face:p[3]}); if(boxHit(P.x,P.y,P.z,HW,PH) || P.y<0) respawnHome(); P.visY=P.y; } else respawnHome(); }
function newGame(){ if(!COOP.code) for(const [x,z] of W.farmSeed) farms.set(I(x,G,z),{c:'wheat',at:now()-CROP.wheat.t*1000+5000}); coins=150; give('s_wheat',6); give('s_corn',3); give('f_perch',3); give('xmastree',1); xmasGift=true; if(COOP.code){ give('feed',5); give('bait',10); } respawnHome(); P.face=Math.PI; }
function welcomeBack(){ const ms=Date.now()-(+saved.saved||Date.now()); if(ms<60e3) return;
  const list=island==='home' ? [...farms.values()] : ((isl.home && isl.home.farms)||[]).map(f=>({c:f[1],at:f[2]})).filter(f=>CROP[f.c]);
  let ripe=0, dead=0; for(const f of list){ const st=cropStage(f); if(st===3) ripe++; else if(st===4) dead++; }
  const mins=Math.round(ms/60000), when=mins>=60?`${Math.floor(mins/60)} giờ ${mins%60} phút`:`${mins} phút`;
  setTimeout(()=>toast(`Chào mừng ${pcName()} trở lại sau ${when}!${ripe?` Có ${ripe} ô ruộng đã chín.`:''}${dead?` ${dead} ô đã héo vì để quá lâu.`:''}`,5500),700); }
function regrowTree(id){ const tr=W.trees[id]; if(!tr) return; for(let k=0;k<tr.cells.length;k+=2){ const i=tr.cells[k]; if(vox[i]!==AIR) continue; vox[i]=tr.cells[k+1]; edits.set(i,vox[i]); const [x,,z]=XYZ(i); recalcColQ.add(C(x,z)); if(W.deco.delete(i)) decoDirty=true; removeForage(i); }
  felled.delete(id); flushCols(); dirtySave=true; }
function tickRegrow(){ const t=now(), RG=6*60*1000; for(const [id,at] of felled){ if(t-at<RG) continue; const tr=W.trees[id]; if(!tr || Math.hypot(tr.x+.5-P.x,tr.z+.5-P.z)<5) continue; regrowTree(id); } }
setInterval(()=>{ if(started) saveNow(); },5000);
document.addEventListener('visibilitychange',()=>{ if(document.hidden) saveNow(); });
window.addEventListener('pagehide',saveNow);

/* ================= main loop ================= */
let last=performance.now(), slowT=0, mmTick=0, hoverTick=0;
function frame(ts){ const dt=Math.min(.05,Math.max(0,(ts-last)/1000)); last=ts; clock+=dt;
  const free=started && !creating && panelEl.hidden && !flight;
  let ix=0, iz=0, run=false, jump=false;
  if(free){ if(keys.has('a')||keys.has('arrowleft')) ix-=1; if(keys.has('d')||keys.has('arrowright')) ix+=1; if(keys.has('w')||keys.has('arrowup')) iz+=1; if(keys.has('s')||keys.has('arrowdown')) iz-=1;
    ix+=joy.x; iz-=joy.y; run=keys.has('shift') || Math.hypot(joy.x,joy.y)>.97; jump=keys.has(' ') || jumpHeld; }
  if(flight) tickFlight(dt); else physics(dt,ix,iz,run,jump);
  if(free){ const holding=keys.has('e')||keys.has('f')||keys.has('enter')||actHeld; if(holding){ actTm-=dt; if(actTm<=0){ doAction(actFirst,null); actFirst=false; actTm=.3; } } else { actTm=0; actFirst=true; } }
  { const lift=P.swim && Math.hypot(P.vx,P.vz)>.35 ? .55 : 0; P.swimLift=(P.swimLift||0)+(lift-(P.swimLift||0))*Math.min(1,dt*5);   // lying flat while swimming: sit higher in the water
    P.visY+=(P.y+P.swimLift-P.visY)*Math.min(1,dt*14); }
  const moving=Math.hypot(P.vx,P.vz)>.6 && P.ground, hop=moving&&!reduce?Math.abs(Math.sin(P.walk*2.2))*.12:0;
  momo.position.set(P.x,P.visY+(CH?hop*.35:hop),P.z); momo.rotation.y=P.face+(creating && !reduce?Math.sin(clock*.6)*.35:0); mBody.scale.y=moving?1:1+Math.sin(clock*3)*.025;
  if(swingT>0){ swingT=Math.max(0,swingT-dt); const s=Math.sin((1-swingT/.3)*Math.PI); if(!CH){ mBody.rotation.x=s*.28; toolG.rotation.x=-1.7*s; } }
  else { mBody.rotation.x=0; if(!CH) toolG.rotation.x=fish?-.5:0; if(toolShow && !fish && (toolHide-=dt)<=0) showTool(null); }
  poseChar(dt,moving);
  if(++hoverTick%3===0) hover=(mouse && !drag && free && performance.now()-mouse.t<5000) ? pickAt(mouse.x,mouse.y,true) : null;
  if(free) updateTarget(); else { target=null; placeAt=null; AT=null; }
  paintHL(); paintHint();
  tickCam(dt); tickChunks(flight?6:2); if(decoDirty) rebuildDeco();
  tickParts(dt); tickGlints(); tickCrops(); tickPip(); tickRanch(dt); tickBuild(dt); tickProps(dt); soundTick(dt); tickFish(dt); windTick(dt); tickFloats(dt); if(!flight) tickRegion(dt); tickSky(dt); tickNight(dt); tickCoop(dt); ambience();
  if(forgeFire) forgeFire.scale.y=.3+Math.sin(clock*13)*.05+Math.sin(clock*7)*.04;
  if((slowT+=dt)>3){ slowT=0; tickRegrow(); if(!flight && started) tickRegions(); }
  if((mmTick+=dt)>.15){ mmTick=0; drawMM(); }
  if(!reduce) cloudG.rotation.y+=dt*(.002+.004*wAmt.rain);
  renderer.render(scene,cam); requestAnimationFrame(frame); }

/* ================= boot ================= */
const progEl=$('#prog'); const prog=p=>{ progEl.style.width=Math.round(p)+'%'; };
function boot(){ prog(6); setTimeout(()=>{ try{
    buildStall(); buildForge(); buildBalloon();
    if(COOP.code){ coopBoot().then(bootWorld).catch(coopFail); return; }
    bootWorld();
  }catch(err){ console.error(err); fail('Có lỗi khi dựng đảo: '+err.message); } },60); }
function bootWorld(){ try{
    if(saved) applyGlobal(saved);
    if(COOP.code){ island='home'; clk={base:Date.now(),real:Date.now(),speed:1}; if(!saved && soloPC && (soloPC.sex==='f'||soloPC.sex==='m'||soloPC.sex==='u')){ PC.sex=soloPC.sex; PC.name=cleanName(soloPC.name); } }   // everyone shares one clock
    loadIsland(COOP.code ? coopRecord() : (saved ? isl[island] : null)); prog(40);
    if(COOP.code) coopAfterLoad();
    if(saved) placeFromSave(); else newGame();
    if(PC.sex) setChar(PC.sex); paintWho();
    paintTools(); applyQuality(); hud(); setMode(mode);
    camT.set(P.x,P.y+1.1,P.z); tickCam(1); for(const ch of chunks) buildLOD(ch);
    const order=chunks.filter(ch=>Math.hypot(ch.px-P.x,ch.pz-P.z)<viewR+CS*2).sort((a,b)=>Math.hypot(a.px-P.x,a.pz-P.z)-Math.hypot(b.px-P.x,b.pz-P.z)); let k=0;
    const step=()=>{ const t0=performance.now(); try{ while(k<order.length && performance.now()-t0<30) buildChunk(order[k++]); }catch(err){ console.error(err); fail('Có lỗi khi dựng đảo: '+err.message); return; }
      prog(40+60*k/order.length); if(k<order.length) requestAnimationFrame(step); else ready(); };
    requestAnimationFrame(step);
  }catch(err){ console.error(err); fail('Có lỗi khi dựng đảo: '+err.message); } }
function ready(){ const b=$('#startB'); b.disabled=false; b.textContent=COOP.code?'Vào đảo co-op':saved?'Chơi tiếp':'Bắt đầu chơi'; if(COOP.code) coopReady(); try{ b.focus(); }catch(e){} requestAnimationFrame(ts=>{ last=ts; frame(ts); }); }
function paintWho(){ $('#who').textContent=PC.name?`Bạn là ${PC.name}`:'Khám phá đảo lớn'; }
$('#startB').onclick=()=>{ $('#loading').hidden=true; initAudio(); if(PC.sex && PC.name) beginPlay(); else openCreator('new'); };
function beginPlay(){ started=true; setMuted(opt.muted); curRegion=-1; paintWho(); dirtySave=true; coopStarted();
  if(!saved) setTimeout(()=>toast(`Chào ${pcName()}! `+'Ruộng lúa mì cạnh nhà sắp chín rồi. Lại gần, bấm để thu hoạch, rồi theo lối mòn đi khám phá nhé!',6000),500); else welcomeBack(); };
window.__li={get CH(){return CH},P,get clock(){return clock},playAct,stopAct,emote};   // for debugging in the browser console
boot();
}
