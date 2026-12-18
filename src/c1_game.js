
/* ================= GAME: Three.js scene, Momo, camera, controls, jobs ================= */
function main(){
const T=THREE;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const touchUI=matchMedia('(pointer: coarse)').matches;
if(touchUI) document.body.classList.add('touch');
const COOPCODE=(()=>{ try{ const c=(new URLSearchParams(location.search).get('dao')||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6); return c.length===6?c:''; }catch(e){ return ''; } })();   // ?dao=CODE opens a co-op island
const SKEY=COOPCODE?'little-island-coop-'+COOPCODE:'little-island-explore-v1';
let soloPC=null; if(COOPCODE){ try{ const d=JSON.parse(localStorage.getItem('little-island-explore-v1')||'null'); if(d && d.pc) soloPC=d.pc; }catch(e){} }   // a newcomer keeps the character they made in their own game
let saved=null; try{ const s=localStorage.getItem(SKEY), d=s?JSON.parse(s):null; if(d && (d.v===1 || d.v===2)) saved=d; }catch(e){ saved=null; }
const opt={light:touchUI, muted:false, music:true};
if(saved && saved.opt){ opt.light=!!saved.opt.light; opt.muted=!!saved.opt.muted; opt.music=saved.opt.music!==false; }

/* ---------- renderer, scene, moving sun ---------- */
const cv=$('#cv');
const renderer=new T.WebGLRenderer({canvas:cv,antialias:!opt.light,alpha:true,powerPreference:'high-performance'});
renderer.outputEncoding=T.sRGBEncoding; renderer.setClearColor(0x000000,0);
renderer.shadowMap.enabled=true; renderer.shadowMap.type=T.PCFShadowMap;
const scene=new T.Scene();
scene.fog=new T.Fog(0xd6edf6,52,130);
const cam=new T.PerspectiveCamera(52,1,.1,600);
const hemi=new T.HemisphereLight(0xcfe6ff,0xa08c6e,.55); scene.add(hemi);                     // sky light + warm bounce
const SUNDIR=new T.Vector3(-.55,1,.42).normalize();
const sun=new T.DirectionalLight(0xffe7c2,.75);                             // warm key light, fixed upper-left
sun.castShadow=true; sun.shadow.mapSize.set(2048,2048); sun.shadow.bias=-.00018; sun.shadow.normalBias=.018; sun.shadow.radius=1.6;
Object.assign(sun.shadow.camera,{left:-34,right:34,top:34,bottom:-34,near:1,far:170}); sun.shadow.camera.updateProjectionMatrix();
scene.add(sun,sun.target);
const fillL=new T.DirectionalLight(0x9cc6ff,.2); fillL.position.set(1,.35,.25); scene.add(fillL);   // cool fill so shade reads blue
const lantern=new T.PointLight(0xffc27a,0,14,1.3); scene.add(lantern);       // Momo's lantern, lit underground
let W_=1, H_=1, viewR=92, lodR=210, micR=30;
function resize(){ W_=window.innerWidth; H_=window.innerHeight; renderer.setSize(W_,H_,false); cam.aspect=W_/H_; cam.updateProjectionMatrix(); }
function applyQuality(){ renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,opt.light?1.25:2)); sun.castShadow=!opt.light;
  viewR=opt.light?64:92; lodR=opt.light?150:210; micR=opt.light?18:30; scene.fog.near=opt.light?46:66; scene.fog.far=lodR; resize(); }
window.addEventListener('resize',resize);

/* ---------- shared helpers ---------- */
const BOXG=new T.BoxGeometry(1,1,1), M4=new T.Matrix4(), Q4=new T.Quaternion(), V1=new T.Vector3(), V2=new T.Vector3(), V3=new T.Vector3(), UPV=new T.Vector3(0,1,0), TC=new T.Color();
const MATS={}; const mtl=hex=>MATS[hex]||(MATS[hex]=new T.MeshLambertMaterial({color:new T.Color().fromArray(lin(hex))}));
function vb(g,w,h,d,hex,x,y,z,ry){ const m=new T.Mesh(BOXG,mtl(hex)); m.scale.set(w,h,d); m.position.set(x,y,z); if(ry) m.rotation.y=ry; m.castShadow=true; m.receiveShadow=true; g.add(m); return m; }
function boxesGeo(list){ const pos=[], nor=[]; for(const [w,h,d,x,y,z] of list){ const g=new T.BoxGeometry(w,h,d).toNonIndexed(); g.translate(x,y,z); pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); g.dispose(); }
  const g=new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute(pos,3)); g.setAttribute('normal',new T.Float32BufferAttribute(nor,3)); return g; }
let clock=0, started=false, dirtySave=false;
let clk={base:Date.now(),real:Date.now(),speed:1};
const now=()=>clk.base+(Date.now()-clk.real)*clk.speed;

/* ---------- terrain chunks ---------- */
const blockMat=new T.MeshLambertMaterial({vertexColors:true});
const glowMat=new T.MeshBasicMaterial({vertexColors:true});
const waterMat=new T.MeshLambertMaterial({vertexColors:true,transparent:true,opacity:.82,depthWrite:false,emissive:0x1d6a7c,emissiveIntensity:.18});
const chunks=[]; for(let cz=0;cz<NCZ;cz++) for(let cx=0;cx<NCX;cx++) chunks.push({cx,cz,o:null,g:null,w:null,l:null,dirty:true,ldirty:true,built:false,vis:false,px:cx*CS+CS/2,pz:cz*CS+CS/2});
const chunkAt=(x,z)=>chunks[Math.floor(z/CS)*NCX+Math.floor(x/CS)];
function geo(a){ const g=new T.BufferGeometry(); g.setAttribute('position',new T.BufferAttribute(a.p,3)); g.setAttribute('normal',new T.BufferAttribute(a.n,3)); g.setAttribute('color',new T.BufferAttribute(a.c,3)); g.setIndex(new T.BufferAttribute(a.i,1)); g.computeBoundingSphere(); return g; }
function buildChunk(ch){ ch.mic=Math.hypot(ch.px-P.x,ch.pz-P.z)<micR; const m=meshChunk(ch.cx,ch.cz,ch.mic);
  for(const k of ['o','g','w']){ const old=ch[k]; if(old){ scene.remove(old); old.geometry.dispose(); ch[k]=null; }
    if(!m[k].i.length) continue;
    const mesh=new T.Mesh(geo(m[k]),k==='o'?blockMat:k==='g'?glowMat:waterMat);
    if(k==='w'){ mesh.receiveShadow=true; mesh.renderOrder=2; } else { mesh.castShadow=true; mesh.receiveShadow=k==='o'; }
    mesh.visible=ch.vis; scene.add(mesh); ch[k]=mesh; }
  ch.dirty=false; ch.built=true; }
function buildLOD(ch){ if(ch.l){ scene.remove(ch.l); ch.l.geometry.dispose(); ch.l=null; } const a=meshLOD(ch.cx,ch.cz); if(a.i.length){ ch.l=new T.Mesh(geo(a),blockMat); ch.l.visible=false; scene.add(ch.l); } ch.ldirty=false; }
function markDirty(x,z){ for(let a=-1;a<=1;a++) for(let b=-1;b<=1;b++){ const xx=x+a, zz=z+b; if(xx>=0 && zz>=0 && xx<SX && zz<SZ){ const ch=chunkAt(xx,zz); ch.dirty=true; ch.ldirty=true; } } }
function tickChunks(budget){ const px=P.x, pz=P.z; let lb=0;
  for(const ch of chunks){ const d=Math.hypot(ch.px-px,ch.pz-pz), v=d<viewR+CS && ch.built, lv=!v && d<lodR+CS;
    if(v!==ch.vis){ ch.vis=v; for(const k of ['o','g','w']) if(ch[k]) ch[k].visible=v; }
    if(lv && ch.ldirty && lb<4){ buildLOD(ch); lb++; } if(ch.l) ch.l.visible=lv; }
  for(let pass=0;pass<budget;pass++){ let best=null,bd=1e9; for(const ch of chunks){ if(!ch.dirty) continue; const d=Math.hypot(ch.px-px,ch.pz-pz); if(d>viewR+CS*2) continue; if(d<bd){ bd=d; best=ch; } } if(!best) break; buildChunk(best); } }

/* ---------- changing a block ---------- */
const edits=new Map(), sparks=new Set(), farms=new Map(), felled=new Map();
let decoDirty=false;
function setB(x,y,z,t){ if(!inB(x,y,z)) return; const i=I(x,y,z), old=vox[i]; if(old===t) return; vox[i]=t; edits.set(i,t); if(isFence(t)||isFence(old)) propsDirty=true;
  if(old===FRM) farms.delete(i); if(old===SPK) sparks.delete(i); if(t===SPK) sparks.add(i);
  if(t!==AIR && W.deco.has(i)){ W.deco.delete(i); decoDirty=true; } if(t!==AIR) removeForage(i);
  if(y+1<SY){ const up=I(x,y+1,z); if(t===AIR || t===WTR){ if(W.deco.has(up)){ W.deco.delete(up); decoDirty=true; } removeForage(up); } }
  recalcCol(x,z); lodCell(x>>1,z>>1); markDirty(x,z); mmPixel(x,z); dirtySave=true; }

/* ---------- small plants (instanced) ---------- */
const DECO_PARTS=[
  {k:1,geo:boxesGeo([[.07,.36,.07,0,.18,0]]),col:['#4f9a45','#5aa64c']},
  {k:1,geo:boxesGeo([[.26,.2,.26,0,.42,0]]),col:['#ff8fae','#ffd24d','#fff6ea','#ff9f5a','#b9a2f0']},
  {k:2,geo:boxesGeo([[.06,.3,.06,-.12,.15,.05],[.06,.4,.06,.1,.2,-.06],[.06,.24,.06,0,.12,.14],[.06,.34,.06,.02,.17,-.16]]),col:['#86ba47','#7cb042','#9fd05a']},
  {k:3,geo:boxesGeo([[.1,.2,.1,0,.1,0]]),col:['#f4ead8']},
  {k:3,geo:boxesGeo([[.3,.12,.3,0,.24,0],[.18,.06,.18,0,.32,0]]),col:['#e5533f','#d9483a']},
  {k:4,geo:boxesGeo([[.5,.05,.12,.18,.3,0],[.12,.05,.5,0,.36,.18],[.5,.05,.12,-.18,.26,0],[.12,.05,.5,0,.32,-.18],[.06,.34,.06,0,.17,0]]),col:['#2f8f4e','#3a9a58','#44a663']},
  {k:10,geo:boxesGeo([[.05,.26,.05,-.1,.13,.05],[.05,.34,.05,.08,.17,-.05],[.05,.2,.05,0,.1,.12],[.05,.3,.05,.03,.15,-.14]]),col:['#d9c27a','#cdb46a','#e3cf8e']},
  {k:11,geo:boxesGeo([[.06,.3,.06,0,.15,0]]),col:['#6a9a4a']},
  {k:11,geo:boxesGeo([[.22,.16,.22,0,.36,0]]),col:['#e8559a','#f08bb8','#ffb347']}];
const decoMat=new T.MeshLambertMaterial({color:0xffffff}), decoMeshes=[];
function rebuildDeco(){ for(const m of decoMeshes){ scene.remove(m); if(m.dispose) m.dispose(); } decoMeshes.length=0;
  const byK={}; for(const [i,k] of W.deco) (byK[k]||(byK[k]=[])).push(i);
  for(const D of DECO_PARTS){ const list=byK[D.k]||[]; if(!list.length) continue; const m=new T.InstancedMesh(D.geo,decoMat,list.length);
    list.forEach((i,n)=>{ const [x,y,z]=XYZ(i), s=.85+hash(z,y,x)*.35; Q4.setFromAxisAngle(UPV,hash(x,y,z)*6.28); M4.compose(V1.set(x+.5,y,z+.5),Q4,V2.set(s,s,s)); m.setMatrixAt(n,M4); m.setColorAt(n,TC.fromArray(pickC(D.col,x,y,z))); });
    m.castShadow=true; m.receiveShadow=true; scene.add(m); decoMeshes.push(m); }
  decoDirty=false; }

/* ---------- clouds around and under the island ---------- */
const cloudG=new T.Group(); scene.add(cloudG); cloudG.position.set(96,0,96);
{ const r=rng(55), n=150, cm=new T.InstancedMesh(BOXG,new T.MeshLambertMaterial({color:0xffffff,emissive:0x5a6672}),n);
  for(let k=0;k<n;k++){ const a=r()*6.283, high=k%6===0, rad=high?r()*120:50+r()*110, y=high?G+44+r()*10:-6+r()*22;
    M4.compose(V1.set(Math.cos(a)*rad,y,Math.sin(a)*rad),Q4.identity(),V2.set(6+r()*12,1.6+r()*3,4+r()*9)); cm.setMatrixAt(k,M4); }
  cm.frustumCulled=false; cloudG.add(cm); }

/* ---------- particles, sparkle glints, highlight ---------- */
const PN=90, pMesh=new T.InstancedMesh(BOXG,new T.MeshLambertMaterial({color:0xffffff}),PN), parts=new Array(PN).fill(null); let pNext=0;
pMesh.frustumCulled=false; for(let k=0;k<PN;k++){ pMesh.setMatrixAt(k,M4.makeScale(0,0,0)); pMesh.setColorAt(k,TC.setRGB(1,1,1)); } scene.add(pMesh);
function burst(x,y,z,list,n,up){ for(let k=0;k<n;k++){ const s=pNext++%PN; parts[s]={x,y,z,vx:(Math.random()-.5)*3.2,vy:(up||2)+Math.random()*3,vz:(Math.random()-.5)*3.2,life:.6+Math.random()*.45,s:.07+Math.random()*.08};
    pMesh.setColorAt(s,TC.fromArray(lin(list[k%list.length]))); } pMesh.instanceColor.needsUpdate=true; }
function tickParts(dt){ for(let k=0;k<PN;k++){ const p=parts[k]; if(!p) continue; p.life-=dt;
    if(p.life<=0){ parts[k]=null; pMesh.setMatrixAt(k,M4.makeScale(0,0,0)); continue; }
    p.vy-=12*dt; p.x+=p.vx*dt; p.y+=p.vy*dt; p.z+=p.vz*dt; const s=p.s*Math.min(1,p.life*3); pMesh.setMatrixAt(k,M4.makeScale(s,s,s).setPosition(p.x,p.y,p.z)); }
  pMesh.instanceMatrix.needsUpdate=true; }
const GN=180, glint=new T.InstancedMesh(BOXG,new T.MeshBasicMaterial({color:0xfff3b0}),GN); glint.frustumCulled=false; scene.add(glint);
function tickGlints(){ let n=0; for(const i of sparks){ if(n>=GN-3) break; const [x,y,z]=XYZ(i); if(Math.abs(x-P.x)>44 || Math.abs(z-P.z)>44) continue;
    for(let k=0;k<3;k++){ const ph=clock*1.6+hash(x,k,z)*6.28, a=(Math.sin(ph)+1)/2, s=.05+a*.09;
      glint.setMatrixAt(n++,M4.makeScale(s,s,s).setPosition(x+.5+Math.sin(ph*.7+k*2)*.32,y+1.1+((clock*.6+k/3+hash(x,y,z))%1)*.9,z+.5+Math.cos(ph*.7+k*2)*.32)); } }
  for(const [i] of forage){ if(n>=GN) break; const [x,y,z]=XYZ(i); if(Math.abs(x-P.x)>44 || Math.abs(z-P.z)>44) continue; const ph=clock*2+hash(x,y,z)*6.28, s=.04+(Math.sin(ph)+1)*.04;
    glint.setMatrixAt(n++,M4.makeScale(s,s,s).setPosition(x+.5+Math.sin(ph*.6)*.25,y+.75+((clock*.5+hash(z,y,x))%1)*.6,z+.5+Math.cos(ph*.6)*.25)); }
  glint.count=n; glint.instanceMatrix.needsUpdate=true; }
const hl=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(1.03,1.03,1.03)),new T.LineBasicMaterial({color:0xffffff})); hl.visible=false; scene.add(hl);
const ghost=new T.Mesh(BOXG,new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.35,depthWrite:false})); ghost.visible=false; scene.add(ghost);

/* ---------- Momo the rabbit (the player) with her tools ---------- */
const momo=new T.Group(), mBody=new T.Group(); momo.add(mBody); scene.add(momo); momo.scale.setScalar(1.12);
for(const a of [[.5,.3,.42,'#6f9bd1',0,.15,0],[.46,.2,.38,'#f6ebd5',0,.38,0],[.46,.4,.42,'#faf2e1',0,.68,0],[.1,.34,.08,'#faf2e1',-.11,1.03,0],[.1,.34,.08,'#faf2e1',.11,1.03,0],
  [.05,.22,.02,'#f3b8c0',-.11,1.03,.045],[.05,.22,.02,'#f3b8c0',.11,1.03,.045],[.62,.05,.58,'#f5d583',0,.9,0],[.36,.1,.34,'#f2c76a',0,.97,0],
  [.06,.09,.02,'#3b2e22',-.1,.7,.215],[.06,.09,.02,'#3b2e22',.1,.7,.215],[.07,.04,.02,'#e8a6ad',0,.62,.215],[.07,.04,.02,'#f3b8c0',-.17,.6,.214],[.07,.04,.02,'#f3b8c0',.17,.6,.214],
  [.05,.18,.02,'#6f9bd1',-.12,.38,.2],[.05,.18,.02,'#6f9bd1',.12,.38,.2],[.14,.14,.1,'#ffffff',0,.25,-.24]]) vb(mBody,...a);
const toolG=new T.Group(); toolG.position.set(.3,.36,.08); mBody.add(toolG);
const TOOLS={};
for(const [k,list] of Object.entries({
  axe:[[.05,.5,.05,'#8a5a36',0,.2,0],[.2,.15,.04,'#c9ccd2',.08,.4,0]],
  pick:[[.05,.5,.05,'#8a5a36',0,.2,0],[.36,.06,.05,'#b9bcc4',0,.43,0],[.06,.06,.05,'#8f939c',-.18,.4,0],[.06,.06,.05,'#8f939c',.18,.4,0]],
  hoe:[[.05,.55,.05,'#8a5a36',0,.22,0],[.18,.05,.13,'#b9bcc4',.06,.47,.05]],
  hand:[[.16,.12,.16,'#c99a62',0,.1,0],[.12,.06,.12,'#e8d27a',0,.18,0]],
  hammer:[[.05,.42,.05,'#8a5a36',0,.17,0],[.18,.11,.11,'#9b9a8a',0,.37,0]],
  rod:[[.035,1.05,.035,'#c59a63',0,.45,0],[.06,.08,.06,'#7a5030',0,0,0]]})){ const g=new T.Group(); for(const a of list) vb(g,...a); g.visible=false; toolG.add(g); TOOLS[k]=g; }
let swingT=0, toolShow=null, toolHide=0;
function showTool(k){ for(const n in TOOLS) TOOLS[n].visible=n===k; toolShow=k; toolHide=k?1.2:0; }
function swing(k){ swingT=.3; if(CH){ charSwing(k); showTool(k==='rod'?'rod':null); } else showTool(TOOLS[k]?k:'hand'); }
const line=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(),new T.Vector3()]),new T.LineBasicMaterial({color:0xffffff})); line.visible=false; line.frustumCulled=false; scene.add(line);
const bobber=new T.Group(); vb(bobber,.14,.1,.14,'#ffffff',0,0,0); vb(bobber,.14,.08,.14,'#e5533f',0,.09,0); bobber.visible=false; scene.add(bobber);

/* ---------- player physics ---------- */
const HW=.32, PH=1.65, REACH=4.9;
const P={x:W.spawn[0],y:W.spawn[1],z:W.spawn[2],vx:0,vy:0,vz:0,face:Math.PI,ground:false,water:false,swim:false,walk:0,step:0,vy0:0,visY:W.spawn[1]};
function respawnHome(msg){ Object.assign(P,{x:W.spawn[0],y:W.spawn[1]+.2,z:W.spawn[2],vx:0,vy:0,vz:0}); P.visY=P.y; if(msg) toast(msg,4200); }
function stepAxis(ax,d){ const nx=ax==='x'?P.x+d:P.x, nz=ax==='z'?P.z+d:P.z;
  if(!boxHit(nx,P.y,nz,HW,PH)){ P.x=nx; P.z=nz; return; }
  const up=P.swim ? Math.ceil(P.y+1.1) : Math.floor(P.y+.01)+1;   // climb one block automatically (a swimmer hauls out onto the bank)
  if((P.ground || P.water) && !boxHit(nx,up,nz,HW,PH) && !boxHit(P.x,up,P.z,HW,PH)){ P.y=up; P.x=nx; P.z=nz; return; }
  if(ax==='x') P.vx=0; else P.vz=0; }
function physics(dt,ix,iz,run,jump){
  const fx=-Math.sin(view.yaw), fz=-Math.cos(view.yaw), rx=Math.cos(view.yaw), rz=-Math.sin(view.yaw);
  let wx=fx*iz+rx*ix, wz=fz*iz+rz*ix; const L=Math.hypot(wx,wz), mag=Math.min(1,L); if(L>1e-3){ wx/=L; wz/=L; }
  P.water=boxWater(P.x,P.y,P.z);
  /* deep water: the character floats at the surface and swims; shallow water is only waded through */
  const wasSwim=P.swim; let swimY=0;
  if(P.water){ const fx=Math.floor(P.x), fz=Math.floor(P.z); let wy=Math.floor(P.y+.5); while(get(fx,wy+1,fz)===WTR) wy++;
    let by=wy; while(by>0 && get(fx,by,fz)===WTR) by--; const surf=wy+1-.14, depth=surf-(by+1);
    P.swim=depth>=1.7; swimY=surf-1.15; } else P.swim=false;
  if(P.swim && !wasSwim) sfx('splash_in'); 
  const sp=(run?3.8:1.8)*(P.water?.55:1)*mag, k=Math.min(1,dt*(P.ground?14:5));
  P.vx+=(wx*sp-P.vx)*k; P.vz+=(wz*sp-P.vz)*k;
  if(mag>.1 && !fish){ const tgt=Math.atan2(wx,wz); let d=tgt-P.face; d=Math.atan2(Math.sin(d),Math.cos(d)); P.face+=d*Math.min(1,dt*12); }
  if(jump && (P.ground || P.water)){ P.vy=P.water?4.4:8.3; P.ground=false; if(!P.water) sfx('jump'); }
  const n=Math.ceil(dt/.016), h=dt/n, wasAir=!P.ground;
  for(let s=0;s<n;s++){ P.vy=Math.max(P.water?-3:-30,P.vy-(P.water?9:26)*h);
    if(P.swim && !jump) P.vy+=((swimY-P.y)*18-P.vy*5)*h+9*h;   // buoyancy: a soft spring toward the surface
    stepAxis('x',P.vx*h); stepAxis('z',P.vz*h);
    const ny=P.y+P.vy*h;
    if(P.vy<=0){ if(boxHit(P.x,ny,P.z,HW,PH)){ P.y=Math.floor(ny)+1; if(P.vy<-12 && wasAir) sfx('land'); P.vy=0; P.ground=true; } else { P.y=ny; P.ground=false; } }
    else { if(boxHit(P.x,ny,P.z,HW,PH)) P.vy=0; else P.y=ny; P.ground=false; } }
  if(P.swim && mag>.1){ P.step+=dt*sp; if(P.step>1.5){ P.step=0; sfx('swim_stroke'); } }
  if(P.ground && mag>.1){ P.walk+=dt*sp; P.step+=dt*sp; if(P.step>1.7){ P.step=0; footstep(); } }
  if(P.y<-8){ sfx('fall_void'); const nf=refillHoles(); respawnHome(`${pcName()} rơi khỏi đảo! Một đám mây đã đỡ và đưa về chỗ xuất phát.`+(nf?' Các hố đã đào được lấp lại.':'')); }; }
function footstep(){ const t=get(Math.floor(P.x),Math.floor(P.y-.1),Math.floor(P.z)); sfx('step',t); }

/* ---------- camera: orbit behind Momo, pulled in when rock blocks the view ---------- */
const view={yaw:.35,yawT:.35,pitch:.58,pitchT:.58,dist:13,distT:13}, camT=new T.Vector3(P.x,P.y+1.1,P.z);
function tickCam(dt){ const e=1-Math.exp(-dt*9);
  view.yaw+=(view.yawT-view.yaw)*e; view.pitch+=(view.pitchT-view.pitch)*e; view.dist+=(view.distT-view.dist)*e;
  const cl=camLook(), sx=Math.cos(view.yaw)*cl[0], sz=-Math.sin(view.yaw)*cl[0];   // cl: [shift sideways, height of the look point]
  camT.x+=(P.x+sx-camT.x)*Math.min(1,dt*12); camT.y+=(P.visY+cl[1]-camT.y)*Math.min(1,dt*8); camT.z+=(P.z+sz-camT.z)*Math.min(1,dt*12);
  const cp=Math.cos(view.pitch), dx=Math.sin(view.yaw)*cp, dy=Math.sin(view.pitch), dz=Math.cos(view.yaw)*cp;
  const hit=voxRay(camT.x,camT.y,camT.z,dx,dy,dz,view.dist,t=>BL[t].opaque && !BL[t].leaf);
  const d=hit ? Math.max(1.1,hit.t-.35) : view.dist;
  cam.position.set(camT.x+dx*d,camT.y+dy*d,camT.z+dz*d); cam.lookAt(camT);
  }

/* ---------- jobs ---------- */
const JOBS={
  farm:{n:'Nông dân',c:'#6fa84c',perks:['Cấp 3: mỗi ô ruộng cho thêm 1 nông sản','Cấp 5: hạt giống rẻ hơn 30%']},
  wood:{n:'Tiều phu',c:'#a8743f',perks:['Cấp càng cao, chặt cây càng ít nhát','Cấp 3: thêm 1 gỗ mỗi cây']},
  mine:{n:'Thợ mỏ',c:'#8d8f99',perks:['Cấp càng cao, đào càng ít nhát','Quặng mới cần cuốc chim tốt hơn: rèn ở lò rèn cạnh nhà']},
  fish:{n:'Ngư dân',c:'#3db8c8',perks:['Mỗi cấp có thêm thời gian giật cần','Có cá chỉ cắn câu buổi sáng, có cá chỉ cắn câu buổi tối']},
  ranch:{n:'Chăn nuôi',c:'#c98a4b',perks:['Cấp 3: thu sản phẩm đôi khi được gấp đôi','Cấp 5: vật nuôi và cá lớn nhanh hơn 15%']},
  treasure:{n:'Thợ săn kho báu',c:'#e0a92e',perks:['Cấp 2: điểm lấp lánh hiện trên bản đồ','Cấp 3: đào được đồ cổ quý hơn']}};
const LV=[0,25,80,180,350,600,900];
let xp={}, coins=150, items={}, seed='wheat', mat='plank', mode='work';
function level(j){ const x=xp[j]||0; let l=1; while(l<LV.length && x>=LV[l]) l++; return l; }
function gainXP(j,n){ if(!n) return; const a=level(j); xp[j]=(xp[j]||0)+n; const b=level(j); dirtySave=true;
  if(b>a){ setTimeout(()=>{ toast(`${JOBS[j].n} lên cấp ${b}! ${JOBS[j].perks.find(s=>s.startsWith('Cấp '+b))||''}`,4500); sfx('levelup'); },300); } }
const have=k=>Math.max(0,Math.floor(+items[k]||0));
function give(k,n){ items[k]=Math.max(0,have(k)+n); dirtySave=true; }

/* ---------- what is in front of Momo, and what can be done with it ---------- */
/* building costs leaves too (c) on top of the material */
/* dig mode: what natural blocks give back. Mineable blocks (stone, ores, placed planks…) keep their own rules */
const EXPAND={c:20,need:{dirt:6,stone:4}};
const DIGB={[GRS]:{h:1,it:'dirt'},[DRT]:{h:1,it:'dirt'},[FLD]:{h:1,it:'dirt'},[FRM]:{h:1,it:'dirt'},[PTH]:{h:1,it:'dirt'},[SAN]:{h:1,it:'sand'},[SNW]:{h:1,it:null},[MOS]:{h:2,it:'stone'},[SST]:{h:2,it:'sand'},[WAL]:{h:2,it:'stone'},[ROF]:{h:2,it:'wood'},[WIN]:{h:1,it:null}};
/* things that are never dug, and must not be left floating: nothing may be dug out from under them */
const NODIG=new Set([XMS,BAR,FRG,BLN,BLD,CHS,CHO,SCH,SUN,SUL,SDR,WTR,GAT,GTO]);
const MATB={dirt:{n:'Khối đất',b:DRT,item:'dirt',c:1},sand:{n:'Khối cát',b:SAN,item:'sand',c:1},stone:{n:'Khối đá',b:STN,item:'stone',c:1},expand:{n:'Mở rộng đảo',b:GRS,item:'dirt',c:EXPAND.c,exp:1},plank:{n:'Ván gỗ',b:PLK,item:'wood',c:2},brick:{n:'Gạch đá',b:BRK,item:'stone',c:2},fence:{n:'Hàng rào',b:FNC,item:'wood',c:3},gate:{n:'Cổng hàng rào',b:GAT,item:'wood',c:6},lamp:{n:'Đèn pha lê',b:LMP,item:'crystal',c:6},ffl:{n:'Đèn đom đóm',b:FFL,item:'firefly',c:2},xmas:{n:'Cây thông Noel',b:XMS,item:'xmastree',c:0,xmas:1}}, HOE_COST=5, GRASS_COST=2;
const homeDist=(x,z)=>Math.hypot(x+.5-HOME[0],z+.5-HOME[1]);
function info(t){ if(!t) return null; const id=t.id, d=BL[id], i=I(t.x,t.y,t.z);
  if(t.fo){ const f=forage.get(i); return f && mode==='work' ? {v:'Hái '+ITEM[f.k].n,tool:'hand'} : null; }
  if(id===GAT||id===GTO) return gateInfo(t);
  if(id===XMS) return mode==='dig' ? {v:'Cây thông Noel',bad:'Cây thông không đập được. Chuyển sang Làm việc để dời chỗ hoặc cất vào túi.'} : {v:'Cây thông Noel · dời chỗ hoặc cất vào túi',tool:'hand'};
  if(mode==='dig') return digInfo(t);
  if(mode==='hoe'){
    if(id===DRT && get(t.x,t.y+1,t.z)===AIR) return {v:`Gieo cỏ · ${GRASS_COST} lá`,tool:'hoe'};
    if(id===GRS && get(t.x,t.y+1,t.z)===AIR) return island!=='home' ? {v:'Cuốc đất',bad:'Chỉ cuốc đất trồng được ở Đảo Nhà.'} : homeDist(t.x,t.z)<=W.homeR && !inRanch(t.x,t.z) ? {v:`Cuốc thành đất ruộng · ${HOE_COST} lá`,tool:'hoe'} : {v:'Cuốc đất',bad:'Chỉ cuốc được đất cỏ quanh nhà thôi.'};
    if((id===FRM || id===FLD) && !farms.has(i)) return {v:'Lấp ô ruộng thành cỏ',tool:'hoe'};
    return null; }
  if(d.tree) return {v:id===JLG||id===JLF?'Chặt cây rừng rậm':id===CAC?'Chặt xương rồng':id===PLM||id===PLL?'Chặt cây cọ':'Chặt cây',tool:'axe'};
  if(d.mine){ const m=d.mine; return m.tool && tools.pick<m.tool ? {v:m.v,bad:`Cần cuốc chim ${TIERS[m.tool]}. Rèn ở lò rèn cạnh nhà.`} : {v:m.v,tool:'pick'}; }
  if(id===FLD) return {v:'Cào đất ruộng cho tơi',tool:'hoe'};
  if(id===FRM){ const f=farms.get(i), st=cropStage(f);
    if(st===4) return {v:`Thu dọn ${CROP[f.c].n} đã héo`,tool:'hand'};
    if(st===3) return {v:`Thu hoạch ${CROP[f.c].n} · héo sau ${fmtLeft(f.at+CROP[f.c].t*1000+WITHER-now())}`,tool:'hand'};
    if(st<0) return have('s_'+seed)>0 ? {v:`Gieo ${CROP[seed].n} · còn ${have('s_'+seed)} hạt`,tool:'hand',seedChip:1} : {v:`Gieo ${CROP[seed].n}`,bad:`Hết hạt trong túi. Bấm "Đổi" để mua thêm.`,seedChip:1};
    if(!f.at) return {v:`Tưới nước cho ${CROP[f.c].n}`,tool:'hand'};
    return {v:`${CROP[f.c].n} · còn ${fmtLeft(f.at+CROP[f.c].t*1000-now())}`,wait:1}; }
  if(id===CHS) return {v:'Mở rương vàng',tool:'hand'};
  if(id===CHO) return {v:'Rương đã mở',wait:1};
  if(id===SPK) return {v:'Đào điểm lấp lánh',tool:'hoe'};
  if(id===GAT||id===GTO) return gateInfo(t);
  if(BPARTS.has(id)) return wallInfo(t);
  if(id===WTR && inPond(t.x,t.z)) return pondInfo();
  if(id===WTR){ const tf=fishTime(); return (have('bait')<1 ? {v:'Câu cá',bad:'Hết mồi câu. Mua ở sạp của Pip.'} : {v:`Câu cá · còn ${have('bait')} mồi`+(tf?` · giờ này có ${ITEM[tf].n.toLowerCase()}`:''),tool:'rod'}); }
  if(id===BAR) return pipOpen() ? {v:'Gặp Pip · mua bán',tool:null} : {v:'Sạp của Pip',bad:`Pip đi ngủ rồi. Sạp mở lại lúc 6 giờ sáng (bây giờ ${hhmm()}).`};
  if(id===BLD) return bldInfo(t);
  if(id===SCH) return {v:'Mở rương nhỏ bí mật',tool:'hand'};
  if(id===SUN) return {v:'Chạm vào đá mặt trời',tool:'hand'};
  if(id===SUL) return {v:'Đá mặt trời đang sáng',wait:1};
  if(id===SDR) return {v:'Cửa đá mặt trời',bad:'Cửa đang khóa. Hãy làm sáng cả 3 đá mặt trời trên đảo.'};
  if(id===FRG) return {v:'Lò rèn · nâng cấp công cụ',tool:null};
  if(id===BLN) return {v:balloonOK?'Lên khinh khí cầu':'Sửa khinh khí cầu',tool:null};
  return null; }
function frontTarget(){ const fx=Math.sin(P.face), fz=Math.cos(P.face), ox=Math.floor(P.x), oz=Math.floor(P.z);
  for(const dist of [.7,1.35,2.05]){ const x=Math.floor(P.x+fx*dist), z=Math.floor(P.z+fz*dist);
    for(const dy of [1.15,.3,-.5,-1.5]){ const y=Math.floor(P.y+dy); if(x===ox && z===oz && dy>-1) continue; const id=get(x,y,z); if(!id) continue;
      if(dy<-1 && id!==WTR) continue; const t={x,y,z,id,nx:0,ny:0,nz:0}; if(info(t)) return t; } }
  for(const dist of [.7,1.35,2.05]){ const x=Math.floor(P.x+fx*dist), z=Math.floor(P.z+fz*dist); for(const dy of [.3,1.15,-.5]){ const y=Math.floor(P.y+dy); if(forage.has(I(x,y,z))) return {x,y,z,id:AIR,nx:0,ny:0,nz:0,fo:1}; } }
  return null; }
function canPlace(x,y,z){ if(!inB(x,y,z)) return false; const id=get(x,y,z); if(id!==AIR && id!==WTR) return false;
  if(x+1>P.x-HW && x<P.x+HW && z+1>P.z-HW && z<P.z+HW && y+1>P.y && y<P.y+PH) return false; return true; }
function frontPlace(){ const fx=Math.sin(P.face), fz=Math.cos(P.face);
  for(const dist of [1.05,1.7]){ const x=Math.floor(P.x+fx*dist), z=Math.floor(P.z+fz*dist), y=Math.floor(P.y+.05);
    let c; if(solidAt(x,y,z)) c=[x,y+1,z]; else if(!solidAt(x,y-1,z)) c=[x,y-1,z]; else c=[x,y,z];
    if(canPlace(...c)) return c; }
  return null; }
const ray=new T.Raycaster(), NDC=new T.Vector2();
function pickAt(cx,cy,quiet){ NDC.set(cx/W_*2-1,-(cy/H_)*2+1); ray.setFromCamera(NDC,cam); const o=ray.ray.origin, d=ray.ray.direction;
  const h=voxRay(o.x,o.y,o.z,d.x,d.y,d.z,90,(t,x,y,z)=>t!==AIR || forage.has(I(x,y,z))); if(!h) return null; if(!h.id) h.fo=1;
  const far=Math.hypot(h.x+.5-P.x,h.y+.5-(P.y+1.0),h.z+.5-P.z)>REACH;
  if(far){ if(!quiet) toast('Xa quá. Đi lại gần hơn một chút nhé.',1600); return null; } return h; }
let target=null, placeAt=null, hover=null;
function updateTarget(){
  if(mode==='build' && placingBld){ placeAt=null; target=null; AT=null; return; }
  if(mode==='build'){ let c=null; if(hover && (hover.nx||hover.ny||hover.nz)){ const a=[hover.x+hover.nx,hover.y+hover.ny,hover.z+hover.nz]; if(canPlace(...a)) c=a; } placeAt=c||frontPlace(); target=null; return; }
  placeAt=null; target=(hover && info(hover)) ? hover : frontTarget();
  AT=mode==='work' ? animalTarget() : null; if(AT) target=null; }

/* ---------- doing things ---------- */
let hitS={key:null,n:0,t:0};
function hitCount(key){ if(hitS.key!==key || clock-hitS.t>2.2) hitS={key,n:0,t:clock}; hitS.n++; hitS.t=clock; return hitS.n; }
function faceTo(t){ P.face=Math.atan2(t.x+.5-P.x,t.z+.5-P.z); }
function doAction(first,tg){
  if(!started || !panelEl.hidden || flight) return;
  if(fish){ if(first) reel(); return; }
  if(mode==='build' && placingBld){ if(first) placeHere(); return; }
  if(mode==='build'){ const c=tg ? ((tg.nx||tg.ny||tg.nz) ? [tg.x+tg.nx,tg.y+tg.ny,tg.z+tg.nz] : null) : placeAt; doBuild(c,first); return; }
  if(mode==='work'){ const ff=nearFly(); if(ff){ if(first) catchFly(ff); return; } }
  if(mode==='work'){ const ta=tg ? (animalNearPoint(tg.x+.5,tg.z+.5) || (info(tg) ? null : AT)) : AT; if(ta) return animalAct(ta,first); }
  const t=tg||target; if(!t){ if(first) swing(mode==='hoe'?'hoe':null); return; }
  const inf=info(t); if(!inf) return;
  if(inf.bad){ if(first){ toast(inf.bad,3600); sfx('err'); } return; }
  if(inf.wait){ if(first) toast(inf.v); return; }
  faceTo(t); const id=t.id, i=I(t.x,t.y,t.z);
  if(t.fo){ if(first) pickForage(i,t); return; }
  if(id===GAT||id===GTO) return gateAct(t,first);
  if(id===XMS){ if(first) openXmas(t); return; }
  if(mode==='dig') return digAct(t,first);
  if(mode==='hoe' && id===DRT){ if(!first) return; if(coins<GRASS_COST){ toast(`Không đủ lá để gieo cỏ (${GRASS_COST} lá một ô).`,3000); sfx('err'); return; } coins-=GRASS_COST; hud(); float('−'+GRASS_COST,V1.set(t.x+.5,t.y+1.5,t.z+.5),'leaf'); setB(t.x,t.y,t.z,GRS); swing('plant'); sfx('grass_sow'); burst(t.x+.5,t.y+1,t.z+.5,GRASS,6); return; }
  if(mode==='hoe'){ if(id===GRS){ if(coins<HOE_COST){ if(first){ toast(`Không đủ lá để cuốc ruộng (${HOE_COST} lá một ô).`,3000); sfx('err'); } return; } coins-=HOE_COST; hud(); float('−'+HOE_COST,V1.set(t.x+.5,t.y+1.5,t.z+.5),'leaf'); setB(t.x,t.y,t.z,FLD); if(W.deco.delete(I(t.x,t.y+1,t.z))) decoDirty=true; gainXP('farm',1); } else setB(t.x,t.y,t.z,GRS); swing('hoe'); sfx('soil'); burst(t.x+.5,t.y+1,t.z+.5,DIRT,5); return; }
  if(id===GAT||id===GTO) return gateAct(t,first);
  if(BPARTS.has(id)){ if(first) wallAct(t); return; }
  if(BL[id].tree) return chop(t);
  if(BL[id].mine) return mine(t);
  if(id===FLD) return rakeAct(t);
  if(id===FRM) return farmAct(i,t);
  if(id===CHS){ if(first) openChest(t); return; }
  if(id===SPK){ if(first) digSparkle(t); return; }
  if(id===WTR){ if(inPond(t.x,t.z)){ if(first) pondAct(t); return; } if(first) startFish(t); return; }
  if(id===BAR){ if(first){ pipHappy=clock; openStall(); } return; }
  if(id===BLD){ if(first) bldAct(t); return; }
  if(id===SCH){ if(first) openSmall(t); return; }
  if(id===SUN){ if(first) lightSun(t); return; }
  if(id===FRG){ if(first) openForge(); return; }
  if(id===BLN){ if(first) openBalloon(); return; } }
function chop(t){ const id=W.treeOf.get(I(t.x,t.y,t.z)); if(id==null) return; const tr=W.trees[id];
  swing('axe'); sfx('chop'); burst(t.x+.5,t.y+.6,t.z+.5,BL[t.id].side,4);
  const need=Math.max(1,4-tools.axe-Math.floor((level('wood')-1)/2)); treeShake={id,t:.25};
  if(hitCount('t'+id)<need) return; hitS.key=null;
  let logs=0, lx=tr.x+.5, ly=tr.y+2, lz=tr.z+.5;
  for(let k=0;k<tr.cells.length;k+=2){ const i=tr.cells[k], ty=tr.cells[k+1]; if(vox[i]!==ty) continue; const [x,y,z]=XYZ(i); vox[i]=AIR; edits.set(i,AIR); if(!BL[ty].leaf) logs++;
    if(hash(x,y,z)<.12) burst(x+.5,y+.5,z+.5,BL[ty].side,1,1); recalcColQ.add(C(x,z)); }
  flushCols(); const n=Math.max(1,logs)+tools.axe+(level('wood')>=3?1:0); give('wood',n); gainXP('wood',4+logs); felled.set(id,now());
  float('+'+n+' Gỗ',V1.set(lx,ly,lz)); sfx('fell'); dirtySave=true; }
const recalcColQ=new Set();
function flushCols(){ for(const c of recalcColQ){ const x=c%SX, z=(c-x)/SX; recalcCol(x,z); lodCell(x>>1,z>>1); markDirty(x,z); mmPixel(x,z); } recalcColQ.clear(); }
let treeShake=null;
function mine(t){ const d=BL[t.id], m=d.mine; swing('pick'); sfx(t.id===CRY||t.id===LMP?'crystal':'mine'); burst(t.x+.5,t.y+.6,t.z+.5,d.side,4);
  const need=Math.max(1,m.hits-tools.pick-Math.floor((level('mine')-1)/2));
  if(hitCount(I(t.x,t.y,t.z))<need) return; hitS.key=null;
  setB(t.x,t.y,t.z,AIR); sfx('break');
  if(m.item){ const q=tools.pick>=3 && m.item!=='stone' && Math.random()<.25 ? 2 : 1; give(m.item,q); float(`+${q} ${ITEM[m.item].n}`,V1.set(t.x+.5,t.y+1,t.z+.5),q>1?'gold':null); }
  gainXP('mine',m.xp);
  if(t.id===CRK && ![...Array(9)].some((_,k)=>get(W.temple.x-5,W.temple.y+1+(k%3),W.temple.z-1+Math.floor(k/3))===CRK)) toast('Cửa đá nứt đã mở! Bên trong đền tối lắm, '+pcName()+' sẽ thắp đèn lồng.',4500); }
function doBuild(c,first){ const M=MATB[mat];
  if(M.exp) return first && expandAt(c);
  if(M.xmas) return first && placeXmas(c);
  if(have(M.item)<1){ if(first){ toast(`Hết ${ITEM[M.item].n} để làm ${M.n}. ${M.item==='wood'?'Chặt cây':M.item==='stone'?'Đập đá':M.item==='crystal'?'Đào pha lê trong hang':'Dùng chế độ Đào (phím 4)'} để có thêm.`,3600); sfx('err'); } return; }
  if(!c && first && pillarOK()){ if(coins<M.c){ toast(`Không đủ lá để đặt ${M.n}.`,3000); sfx('err'); return; } const x=Math.floor(P.x), z=Math.floor(P.z), y=Math.round(P.y);
    P.y=y+1; P.visY=P.y; P.vy=0; coins-=M.c; hud(); give(M.item,-1); setB(x,y,z,M.b); swing('hammer'); sfx('place'); return; }
  if(coins<M.c){ if(first){ toast(`Không đủ lá để đặt ${M.n} (${M.c} lá một khối).`,3000); sfx('err'); } return; }
  if(!c || !canPlace(...c)){ if(first) sfx('err'); return; }
  coins-=M.c; hud(); give(M.item,-1); setB(c[0],c[1],c[2],M.b); swing('hammer'); sfx('place'); }
/* standing in a pit (walls on 3–4 sides): put a block under your feet and step up on it */
function pillarOK(){ if(!P.ground) return false; const x=Math.floor(P.x), z=Math.floor(P.z), y=Math.round(P.y);
  if(solidAt(x,y+2,z) || get(x,y,z)!==AIR) return false; let w=0; for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]) if(solidAt(x+dx,y+1,z+dz)) w++; return w>=3; }
/* grow the island by one column at its edge: grass on top, dirt under, rock down to near the old underside */
function expandInfo(c){ if(!c) return {ok:false,why:'Đứng ở mép đảo, quay mặt ra ngoài'}; const col=C(c[0],c[2]);
  if(allH[col]>=0) return {ok:false,why:'Chỗ này đã là đất của đảo. Ra sát mép đảo nhé'};
  let nb=-1; for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){ const x=c[0]+dx, z=c[2]+dz; if(x<0||z<0||x>=SX||z>=SZ) continue; const k=C(x,z); if(allH[k]>=0 && topH[k]>=c[1]-1 && (nb<0 || botH[k]<botH[nb])) nb=k; }
  if(nb<0) return {ok:false,why:'Phải nối liền với mặt đất của đảo'};
  const miss=Object.entries(EXPAND.need).filter(([k,n])=>have(k)<n);
  if(miss.length) return {ok:false,why:'Cần '+Object.entries(EXPAND.need).map(([k,n])=>`${n} ${ITEM[k].n}`).join(', ')+` (bạn có ${have('dirt')} Đất, ${have('stone')} Đá)`};
  if(coins<EXPAND.c) return {ok:false,why:`Cần ${EXPAND.c} lá`};
  return {ok:true,top:c[1],bot:Math.max(1,Math.min(c[1]-2,botH[nb]+1+Math.floor(hash(c[0],7,c[2])*2)))}; }
const expandCost=()=>Object.entries(EXPAND.need).map(([k,n])=>`${n} ${ITEM[k].n}`).join(', ')+`, ${EXPAND.c} lá`;
function expandAt(c){ const e=expandInfo(c); if(!e.ok){ toast(e.why,3200); sfx('err'); return; }
  coins-=EXPAND.c; hud(); for(const k in EXPAND.need) give(k,-EXPAND.need[k]);
  for(let y=e.bot;y<=e.top;y++) if(get(c[0],y,c[2])===AIR) setB(c[0],y,c[2],y===e.top?GRS:y>=e.top-2?DRT:RCK);
  swing('hammer'); sfx('island_grow'); burst(c[0]+.5,e.top+1,c[2]+.5,GRASS,10); float('Đảo rộng thêm 1 ô!',V1.set(c[0]+.5,e.top+1.6,c[2]+.5),'gold'); gainXP('mine',3); }
/* dig mode: break (almost) anything, one block at a time */
/* blocks dug in Dig mode since the last fall: falling off the island fills every hole back in */
const digLog=new Map(), NATSTONE=new Set([RCK,STN,DRK,RS1,RS2,RS3,MOS,SST]), PLACED=new Set([PLK,BRK,LMP,FNC,FFL]);  // ores come back as plain stone, placed blocks don't come back
function refillHoles(){ let n=0; for(const [i,id] of digLog){ if(vox[i]!==AIR) continue; const [x,y,z]=XYZ(i); const r=id===FRM||id===FLD?GRS:DIGB[id]||NATSTONE.has(id)?id:BL[id].mine&&BL[id].mine.item&&BL[id].mine.item!=='stone'&&!PLACED.has(id)?STN:null; if(r==null) continue; setB(x,y,z,r); n++; } digLog.clear(); return n; }
function digInfo(t){ if(t.fo) return null; const id=t.id, d=BL[id], i=I(t.x,t.y,t.z);
  if(BPARTS.has(id)) return wallInfo(t);
  if(d.tree) return {v:'Chặt cây',tool:'axe'};
  if(id===SPK) return {v:'Đào điểm lấp lánh',tool:'hoe'};
  if(NODIG.has(id) || !d.solid) return null;
  if(id===FRM && farms.has(i)) return {v:'Đào đất',bad:'Ô ruộng đang có cây. Thu hoạch hoặc lấp ruộng trước.'};
  const up=get(t.x,t.y+1,t.z); if(NODIG.has(up) && up!==WTR || BPARTS.has(up) || BL[up].tree || up===FRM || up===FLD || up===FNC || up===BLD) return {v:'Đào',bad:'Có đồ ở phía trên. Dọn nó trước đã.'};
  if(island==='home' && inRanch(t.x,t.z)) return {v:'Đào',bad:'Khu chuồng trại và ao cá được giữ nguyên.'};
  if(d.mine){ const m=d.mine; return m.tool && tools.pick<m.tool ? {v:m.v,bad:`Cần cuốc chim ${TIERS[m.tool]}. Rèn ở lò rèn cạnh nhà.`} : {v:m.v,tool:'pick'}; }
  const g=DIGB[id]; if(!g) return null; return {v:`Đào ${d.name.toLowerCase()}`+(g.it?` · +1 ${ITEM[g.it].n}`:''),tool:'hoe'}; }
function digAct(t,first){ const inf=digInfo(t); if(!inf) return; if(inf.bad){ if(first){ toast(inf.bad,3400); sfx('err'); } return; }
  const id=t.id, d=BL[id];
  if(BPARTS.has(id)){ if(first) wallAct(t); return; }
  if(d.tree) return chop(t);
  if(id===SPK){ if(first) digSparkle(t); return; }
  if(d.mine){ mine(t); if(get(t.x,t.y,t.z)===AIR) digLog.set(I(t.x,t.y,t.z),id); return; }
  const g=DIGB[id]; swing('hoe'); sfx(id===SAN||id===SST?'dig_sand':'dig_soil'); burst(t.x+.5,t.y+.8,t.z+.5,d.top,4);
  if(hitCount('d'+I(t.x,t.y,t.z))<Math.max(1,g.h-(tools.pick>=2?1:0))) return; hitS.key=null;
  setB(t.x,t.y,t.z,AIR); digLog.set(I(t.x,t.y,t.z),id); sfx('break');
  if(g.it){ give(g.it,1); float(`+1 ${ITEM[g.it].n}`,V1.set(t.x+.5,t.y+1,t.z+.5)); } }
