
/* ================= player character: the chosen boy or girl (skinned GLB), Momo the rabbit as fallback ================= */
const PC={sex:null,name:''};                       // saved as pc:{sex,name}
const CHAR_H=1.4;                                  // model is 1 unit tall: shown 1.4 blocks tall
const pcName=()=>PC.name||'Momo';
const cleanName=s=>String(s||'').replace(/[<>&"'`\\]/g,'').replace(/\s+/g,' ').trim().slice(0,16);
function b64buf(s){ const bin=atob(s), u=new Uint8Array(bin.length); for(let i=0;i<bin.length;i++) u[i]=bin.charCodeAt(i); return u.buffer; }
/* a small GLB reader: one skinned mesh, embedded image, plain accessors (what our two model files use) */
function parseGLB(buf){ const dv=new DataView(buf); if(dv.getUint32(0,true)!==0x46546C67) throw Error('không phải file GLB');
  const jl=dv.getUint32(12,true), json=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,20,jl))), bo=20+jl+8;
  const view=i=>{ const v=json.bufferViews[i]; return new Uint8Array(buf,bo+(v.byteOffset||0),v.byteLength); };
  const acc=i=>{ const a=json.accessors[i], v=json.bufferViews[a.bufferView], n={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16}[a.type],
      C={5126:Float32Array,5125:Uint32Array,5123:Uint16Array,5121:Uint8Array}[a.componentType], off=bo+(v.byteOffset||0)+(a.byteOffset||0);
    if(v.byteStride && v.byteStride!==n*C.BYTES_PER_ELEMENT) throw Error('GLB xen kẽ chưa hỗ trợ');
    return {arr:new C(buf.slice(off,off+a.count*n*C.BYTES_PER_ELEMENT)),n,norm:!!a.normalized}; };
  return {json,view,acc}; }
const ARM_DOWN=72*Math.PI/180, XA=new T.Vector3(1,0,0), ZA=new T.Vector3(0,0,1), YA=new T.Vector3(0,1,0);
function buildChar(G){ const j=G.json, pr=j.meshes[0].primitives[0], A=pr.attributes, geo=new T.BufferGeometry();
  const set=(name,k)=>{ const a=G.acc(A[k]); geo.setAttribute(name,new T.BufferAttribute(a.arr,a.n,a.norm)); };
  set('position','POSITION'); set('normal','NORMAL'); if(A.TEXCOORD_0!=null) set('uv','TEXCOORD_0'); if(A.COLOR_0!=null) set('color','COLOR_0');
  set('skinIndex','JOINTS_0'); set('skinWeight','WEIGHTS_0'); geo.setIndex(new T.BufferAttribute(G.acc(pr.indices).arr,1));
  const sk=j.skins[0], isJ=new Set(sk.joints);
  const nodes=j.nodes.map((n,i)=>{ const o=isJ.has(i)?new T.Bone():new T.Object3D(); o.name=(n.name||'').replace('mixamorig:','');
    if(n.translation) o.position.fromArray(n.translation); if(n.rotation) o.quaternion.fromArray(n.rotation); if(n.scale) o.scale.fromArray(n.scale); return o; });
  j.nodes.forEach((n,i)=>{ for(const c of n.children||[]) if(j.nodes[c].mesh==null) nodes[i].add(nodes[c]); });
  const root=new T.Group(), arm=nodes[j.scenes[0].nodes[0]]; root.add(arm);
  const mat=new T.MeshLambertMaterial({side:T.DoubleSide});
  if(A.COLOR_0!=null) mat.vertexColors=true;
  if(j.images && j.images.length){ const im=j.images[0], url=URL.createObjectURL(new Blob([G.view(im.bufferView)],{type:im.mimeType})), img=new Image(), tex=new T.Texture(img);
    tex.flipY=false; tex.encoding=T.sRGBEncoding; img.onload=()=>{ tex.needsUpdate=true; URL.revokeObjectURL(url); }; img.src=url; mat.map=tex; }
  const mesh=new T.SkinnedMesh(geo,mat); mesh.castShadow=true; mesh.receiveShadow=true; mesh.frustumCulled=false; arm.add(mesh);
  root.updateMatrixWorld(true);
  const ibm=G.acc(sk.inverseBindMatrices).arr, inv=sk.joints.map((_,k)=>new T.Matrix4().fromArray(ibm,k*16));
  mesh.bind(new T.Skeleton(sk.joints.map(i=>nodes[i]),inv),mesh.matrixWorld);
  /* bones we move: remember rest pose and the parent's rest rotation, so turns are given in the model's own axes */
  const B={}; for(const o of nodes) if(o.isBone){ const pq=new T.Quaternion(); o.parent.getWorldQuaternion(pq); B[o.name]={o,rest:o.quaternion.clone(),pw:pq,pwi:pq.clone().invert()}; }
  /* tool holder in the right hand: handle points forward when the arm hangs down */
  const hand=B.RightHand, hq=new T.Quaternion(); hand.o.getWorldQuaternion(hq);
  const down=new T.Quaternion().setFromAxisAngle(ZA,ARM_DOWN), want=new T.Quaternion().setFromAxisAngle(XA,Math.PI/2);
  const holder=new T.Group(); holder.quaternion.copy(down.multiply(hq).invert().multiply(want)); holder.position.set(0,.045,0); hand.o.add(holder);
  root.scale.setScalar(CHAR_H/1.12);
  holder.scale.setScalar(1.12/CHAR_H);   // tools keep the size they had in Momo's paws
  root.traverse(o=>{ if(o.isMesh) o.castShadow=true; });
  return {root,B,holder,mesh}; }
const CHARS={}; let CH=null;
function getChar(sex){ if(CHARS[sex]!==undefined) return CHARS[sex];
  try{ const src=window.LI_CHARS && window.LI_CHARS[sex==='f'?'girl':'boy']; CHARS[sex]=src?buildChar(parseGLB(b64buf(src))):null; }
  catch(e){ console.warn('Không dựng được nhân vật',e); CHARS[sex]=null; }
  return CHARS[sex]; }
/* show the chosen character in place of Momo; the tools move into its hand */
function setChar(sex){ const c=sex?getChar(sex):null;
  for(const k in CHARS) if(CHARS[k] && CHARS[k].root.parent) momo.remove(CHARS[k].root);
  CH=c;
  if(c){ momo.add(c.root); c.holder.add(toolG); toolG.position.set(0,-.14,0); mBody.visible=false; }
  else { mBody.add(toolG); toolG.position.set(.3,.36,.08); mBody.visible=true; }
  toolG.rotation.set(0,0,0); }
const QD=new T.Quaternion(), QA=new T.Quaternion(), QB=new T.Quaternion();
function turn(name,q){ const b=CH.B[name]; if(!b) return; b.o.quaternion.copy(b.pwi).multiply(q).multiply(b.pw).multiply(b.rest); }
const qx=(a,out)=>out.setFromAxisAngle(XA,a), qz=(a,out)=>out.setFromAxisAngle(ZA,a), qy=(a,out)=>out.setFromAxisAngle(YA,a);
let walkW=0;
/* the per-frame pose: walk cycle, idle breathing, swimming, tool swings, holding the rod */
function poseChar(dt,moving){ if(!CH) return;
  walkW+=((moving?1:0)-walkW)*Math.min(1,dt*10);
  const ph=P.walk*2.2, sw=Math.sin(ph)*.55*walkW*(reduce?.5:1), air=!P.ground && !P.water, swim=P.water && !P.ground;
  const br=Math.sin(clock*2.1)*.03*(1-walkW);
  let lDown=ARM_DOWN, rDown=ARM_DOWN, lSw=sw*.8, rSw=-sw*.8, legL=-sw, legR=sw, kneeL=Math.max(0,Math.sin(ph))*.7*walkW, kneeR=Math.max(0,-Math.sin(ph))*.7*walkW, lean=.06*walkW;
  if(air){ lDown=rDown=ARM_DOWN-.55; legL=-.35; legR=.2; kneeL=.6; kneeR=.3; }
  if(swim){ const p=Math.sin(clock*5); lDown=rDown=ARM_DOWN-.9; lSw=p*.6; rSw=-p*.6; legL=p*.4; legR=-p*.4; kneeL=kneeR=.3; lean=.35; }
  let rRaise=null;
  if(swingT>0){ const u=1-swingT/.3, s=Math.sin(u*Math.PI); rRaise=2.7-2.3*u; lean+=s*.22; }
  else if(fish) rRaise=1.05;
  else if(toolShow) rRaise=.45+rSw*.3;
  turn('Hips',qy(Math.sin(ph)*.12*walkW,QD));
  turn('Spine',qx(lean+br,QD)); turn('Spine2',qx(br*.6,QD));
  turn('Head',qx(-lean*.6+Math.sin(clock*.7)*.03,QD));
  turn('LeftArm',qx(lSw,QA).multiply(qz(-lDown,QB))); turn('LeftForeArm',qx(-.28-Math.max(0,lSw)*.4,QD));
  if(rRaise!=null){ turn('RightArm',qx(-rRaise,QA).multiply(qz(rDown,QB))); turn('RightForeArm',qx(-.15,QD)); }
  else { turn('RightArm',qx(rSw,QA).multiply(qz(rDown,QB))); turn('RightForeArm',qx(-.28-Math.max(0,rSw)*.4,QD)); }
  turn('LeftUpLeg',qx(legL,QD)); turn('RightUpLeg',qx(legR,QD)); turn('LeftLeg',qx(kneeL,QD)); turn('RightLeg',qx(kneeR,QD)); }

/* ================= character creation: pick girl or boy, give a name ================= */
let creating=null;                                    // null, 'new' or 'edit'
const crEl=$('#creator'), crName=$('#crName'), crGo=$('#crGo'), crBack=$('#crBack'), crNote=$('#crNote');
let crSex=null, crPrev=null;
function crPaint(){ crEl.querySelectorAll('[data-sex]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.sex===crSex?'true':'false'));
  crGo.disabled=!crSex || !cleanName(crName.value); }
function crPick(sex){ crSex=sex; setChar(sex); if(started) sfx('place'); crPaint(); }
function openCreator(mode){ creating=mode; crPrev={sex:PC.sex,name:PC.name,view:[view.yawT,view.pitchT,view.distT]};
  crSex=PC.sex; crName.value=PC.name||''; crBack.hidden=mode!=='edit';
  crGo.textContent=mode==='edit'?'Lưu thay đổi':'Vào đảo';
  crNote.hidden=!!(window.LI_CHARS && getChar('f') && getChar('m'));
  if(crSex) setChar(crSex);
  document.body.classList.add('making'); P.face=view.yawT; view.pitchT=.22; view.distT=4.4; crEl.hidden=false; crPaint();
  setTimeout(()=>{ try{ (crSex?crName:crEl.querySelector('[data-sex]')).focus(); }catch(e){} },60); }
function closeCreator(){ const v=crPrev.view; view.yawT=v[0]; view.pitchT=v[1]; view.distT=v[2]; crEl.hidden=true; document.body.classList.remove('making'); const m=creating; creating=null; return m; }
crEl.querySelectorAll('[data-sex]').forEach(b=>b.addEventListener('click',()=>crPick(b.dataset.sex)));
crName.addEventListener('input',crPaint);
crName.addEventListener('keydown',e=>{ e.stopPropagation(); if(e.key==='Enter' && !crGo.disabled) crGo.click(); });
crBack.onclick=()=>{ setChar(crPrev.sex); closeCreator(); };
crGo.onclick=()=>{ if(crGo.disabled) return; PC.sex=crSex; PC.name=cleanName(crName.value); dirtySave=true;
  const m=closeCreator(); if(m==='new') beginPlay(); else { paintWho(); saveNow(); toast(`Đã đổi nhân vật. Chào ${pcName()}!`); } };
/* in the creation screen the camera frames the character up close and leaves room for the card */
function camLook(){ if(!creating) return [0,1.15]; return innerWidth>760 ? [.85,.78] : [0,.38]; }
