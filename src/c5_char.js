
/* ================= player character: the chosen boy or girl (animated GLB from Animation Lab), Momo the rabbit as fallback ================= */
const PC={sex:null,name:''};                       // saved as pc:{sex,name}
const CHAR_H=1.6;                                  // shown 1.6 blocks tall
const pcName=()=>PC.name||'Momo';
const cleanName=s=>String(s||'').replace(/[<>&"'`\\]/g,'').replace(/\s+/g,' ').trim().slice(0,16);
const CHAR_FILE={m:'Island_male_anim',f:'Island_female_anim',u:'Island_unknown'};
const CHARS={}, CHAR_WAIT={}; let CH=null;
function b64buf(s){ const bin=atob(s), u=new Uint8Array(bin.length); for(let i=0;i<bin.length;i++) u[i]=bin.charCodeAt(i); return u.buffer; }
/* model data comes as models/<name>.js (base64), so the game also runs when index.html is opened straight from disk */
function charData(sex){ const key=CHAR_FILE[sex]; window.LI_GLB=window.LI_GLB||{};
  if(window.LI_GLB[key]) return Promise.resolve(window.LI_GLB[key]);
  return new Promise((ok,no)=>{ const sc=document.createElement('script'); sc.src='models/'+key+'.js';
    sc.onload=()=>window.LI_GLB[key]?ok(window.LI_GLB[key]):no(Error('file trống')); sc.onerror=()=>no(Error('không tải được models/'+key+'.js')); document.head.appendChild(sc); }); }
/* a switch track turns a face layer or a prop on/off by bone scale: it must jump, never fade */
const isSwitch=tr=>/^(Face_|Prop_|Tool_R)/.test(tr.name) && tr.name.endsWith('.scale');
function buildChar(g){ const root=new T.Group(), sc=g.scene; root.add(sc);
  let body=null, bones={};
  sc.traverse(o=>{ if(o.isBone) bones[o.name.replace('mixamorig','').replace(/^:/,'')]=o;
    if(o.isMesh){ o.frustumCulled=false; const face=/^Face_/.test(o.name)||/^Face_/.test(o.material&&o.material.name||'');
      o.castShadow=!face; o.receiveShadow=!face; if(face){ o.renderOrder=2; if(o.material) o.material.depthWrite=false; }
      if(o.isSkinnedMesh && (!body || o.geometry.attributes.position.count>body.geometry.attributes.position.count)) body=o; } });
  sc.updateMatrixWorld(true);
  sc.updateMatrixWorld(true); const bb=new T.Box3(), vt=new T.Vector3(), nV=body.geometry.attributes.position.count; const pa=body.geometry.attributes.position; for(let i=0;i<nV;i+=7){ vt.fromBufferAttribute(pa,i); body.boneTransform(i,vt); bb.expandByPoint(vt); } const h=(bb.max.y-bb.min.y)||1;   // real (skinned) size: compressed meshes store their scale in the bones, not the raw positions
  root.scale.setScalar(CHAR_H/h/1.12);                       // momo group is already scaled 1.12
  const mixer=new T.AnimationMixer(sc), clips={};
  for(const c of g.animations){ const bodyT=c.tracks.filter(t=>!isSwitch(t)), sw=c.tracks.filter(isSwitch);
    clips[c.name]={dur:c.duration, a:mixer.clipAction(new T.AnimationClip(c.name,c.duration,bodyT)), s:mixer.clipAction(new T.AnimationClip(c.name+'#sw',c.duration,sw))}; }
  /* the fishing rod (a game tool) sits in the right hand; the clips carry their own axe, hoe, hammer… */
  const holder=new T.Group(), hand=bones.RightHand;
  if(hand){ const hq=new T.Quaternion(); hand.getWorldQuaternion(hq); const r0=new T.Quaternion(); root.getWorldQuaternion(r0); hq.premultiply(r0.invert());
    const down=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),72*Math.PI/180), want=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),Math.PI/2);
    holder.quaternion.copy(down.multiply(hq).invert().multiply(want)); holder.position.set(0,.045,0); hand.add(holder);
    root.updateMatrixWorld(true); const ws=new T.Vector3(); hand.getWorldScale(ws); holder.scale.setScalar(1/ws.x); }   // tools keep their Momo-era size
  const c={root,mixer,clips,holder,bones,base:null,act:null,actEnd:0,sw:null};
  c.gs={walk:groundSpeed(c,'walk',sc),run:groundSpeed(c,'run',sc)};   // how fast the feet push the ground, in blocks per second
  playBase(c,'idle',0); return c; }
/* measure the planted foot's speed in a walk/run clip, so playback speed can match the real movement (no sliding) */
function groundSpeed(c,name,sc){ const k=c.clips[name], feet=[c.bones.LeftFoot,c.bones.RightFoot]; if(!k||!feet[0]||!feet[1]) return name==='run'?1.9:.8;
  const n=96, dt=k.dur/n, v=new T.Vector3(), Y=[[],[]], Z=[[],[]]; k.a.reset().play(); k.a.setEffectiveWeight(1);
  for(let i=0;i<=n;i++){ k.a.time=k.dur*i/n; c.mixer.update(0); c.root.updateMatrixWorld(true);
    feet.forEach((b,j)=>{ b.getWorldPosition(v); c.root.worldToLocal(v); Y[j].push(v.y); Z[j].push(v.z); }); }
  k.a.stop();
  /* a foot is planted while it is at (almost) its lowest; then it slides back exactly as fast as the body moves forward */
  const sp=[];
  for(let j=0;j<2;j++){ const lo=Math.min(...Y[j]), hi=Math.max(...Y[j]), lim=lo+(hi-lo)*.12;
    for(let i=1;i<=n;i++) if(Y[j][i]<=lim && Y[j][i-1]<=lim){ const d=(Z[j][i-1]-Z[j][i])/dt; if(d>0) sp.push(d); } }
  sp.sort((a,b)=>a-b); const m=sp.length?sp[Math.floor(sp.length*.6)]:0;
  const s=m*c.root.scale.x*1.12;   // model units → blocks
  return s>.05 ? s : (name==='run'?1.9:.8); }
function getChar(sex){ if(CHARS[sex]!==undefined) return Promise.resolve(CHARS[sex]);
  if(CHAR_WAIT[sex]) return CHAR_WAIT[sex];
  if(!T.GLTFLoader){ CHARS[sex]=null; return Promise.resolve(null); }
  return CHAR_WAIT[sex]=charData(sex).then(b=>new Promise((ok,no)=>new T.GLTFLoader().parse(b64buf(b),'',ok,no)))
    .then(g=>CHARS[sex]=sex==='u'?buildUnknown(g):buildChar(g)).catch(e=>{ console.warn('Không dựng được nhân vật',e); return CHARS[sex]=null; }); }
/* show the chosen character in place of Momo */
function setChar(sex){ return (sex?getChar(sex):Promise.resolve(null)).then(c=>{
  if(sex!==(crSex||PC.sex) && creating) return c;            // a newer pick won the race
  for(const k in CHARS) if(CHARS[k] && CHARS[k].root.parent) momo.remove(CHARS[k].root);
  CH=c;
  if(c){ momo.add(c.root); c.holder.add(toolG); toolG.position.set(0,-.14,0); mBody.visible=false; }
  else { mBody.add(toolG); toolG.position.set(.3,.36,.08); mBody.visible=true; }
  toolG.rotation.set(0,0,0); return c; }); }
/* ---- playing clips ---- */
function swOnly(c,name){ const k=c.clips[name]; if(!k || c.sw===name) return; if(c.sw && c.clips[c.sw]) c.clips[c.sw].s.stop(); k.s.reset().play(); c.sw=name; }
function playBase(c,name,fade=.22,ts=1){ const k=c.clips[name]; if(!k) return; if(c.base===name){ k.a.timeScale=ts; return; }
  const old=c.base && c.clips[c.base]; k.a.reset(); k.a.timeScale=ts; k.a.setLoop(T.LoopRepeat); k.a.enabled=true; k.a.setEffectiveWeight(1); k.a.play();
  if(old && fade>0) k.a.crossFadeFrom(old.a,fade,false); else if(old) old.a.stop();
  c.base=name; if(!c.act) swOnly(c,name); }
/* one action on top of the walk/idle cycle: tool swings, planting, emotes… */
function playAct(name,{ts=1,once=false,from=0}={},cc){ const c=cc||CH; if(!c || !c.clips[name]) return; if(!cc) COOP.actSeq=(COOP.actSeq+1)|0;   // cc: another player's character (co-op)
  const k=c.clips[name], now=clock;
  if(c.act===name && !once){ c.actEnd=Math.max(c.actEnd,now+k.dur/ts*.95); return; }
  stopAct(.08); k.a.reset(); k.a.time=from; k.a.timeScale=ts; k.a.setLoop(once?T.LoopOnce:T.LoopRepeat); k.a.clampWhenFinished=true; k.a.enabled=true; k.a.setEffectiveWeight(1); k.a.play();
  k.a.crossFadeFrom(c.clips[c.base].a,.12,false); c.act=name; c.actOnce=once; c.actEnd=now+(k.dur-from)/ts; swOnly(c,name); }
function stopAct(fade=.18,cc){ const c=cc||CH; if(!c || !c.act) return; const k=c.clips[c.act], b=c.clips[c.base];
  b.a.reset(); b.a.enabled=true; b.a.setEffectiveWeight(1); b.a.play(); b.a.crossFadeFrom(k.a,fade,false); c.act=null; swOnly(c,c.base); }
/* game swings → the Animation Lab clip that fits */
const SWING_CLIP={axe:['chop',1.5],pick:['build',1.3],hoe:['dig',1.5],hammer:['build',1.4],harvest:['harvest',2.2],harvestLow:['pickup',1.7],plant:['plant',2.4],pickup:['pickup',1.6],rod:['emote_happy',1.3],water:['water',1.7],feed:['feed',1.5],play:['pet_play',1.3]};
function charSwing(kind){ const m=SWING_CLIP[kind]; if(m) playAct(m[0],{ts:m[1]}); }
let wasGround=true;
/* every frame: pick walk / run / idle from the real speed, end actions, play the jump */
const DANCE_AFTER=20;                 // seconds standing still before the character starts dancing
function poseChar(dt,moving){ const c=CH; if(!c) return;
  const sp=Math.hypot(P.vx,P.vz), swim=P.swim, wade=P.water && !P.ground && !P.swim;
  if(!P.ground && wasGround && P.vy>2 && !swim) playAct('jump',{once:true,from:.3,ts:1.15});
  wasGround=P.ground;
  if(c.act){ const k=c.clips[c.act];
    if(c.act==='jump'){ if(P.ground && clock>c.actEnd-.35) stopAct(.15); }
    else if((moving && sp>1.2) || swim) stopAct(.12);
    else if(clock>=c.actEnd) stopAct(); }
  if(c.act) {}
  else if(swim) { if(sp>.35) playBase(c,c.clips.swim?'swim':'walk',.3,clamp(sp/.95,.7,2)); else playBase(c,c.clips.tread?'tread':'idle',.3,1); }
  else if(wade) playBase(c,'walk',.25,.55);
  else if(moving && sp>2.6) playBase(c,'run',.2,clamp(sp/c.gs.run,.6,2.4));                // Shift: run, feet speed follows real speed
  else if(moving && sp>.3) playBase(c,'walk',.2,clamp(sp/c.gs.walk,.5,2.2));                // normal: walk
  else { c.idleT=(c.base==='idle'||c.base==='dance')&&P.ground&&started ? (c.idleT||0)+dt : 0;
    playBase(c, c.idleT>DANCE_AFTER && c.clips.dance ? 'dance' : 'idle', c.base==='dance'||c.idleT>DANCE_AFTER?.6:.3, 1); }
  if(c.act || moving || swim) c.idleT=0;
  c.mixer.update(dt); if(c.updateHands) c.updateHands(dt,typeof toolShow!=='undefined' && !!toolShow); }
/* emotes, from the button or key T */
const EMOTES=[['emote_wave','Vẫy tay'],['emote_happy','Vui'],['emote_clap','Vỗ tay'],['emote_surprised','Ngạc nhiên'],['emote_think','Suy nghĩ'],['emote_sad','Buồn'],['emote_angry','Giận'],['emote_tired','Mệt']];
function emote(name){ if(!CH){ toast('Chọn nhân vật để dùng biểu cảm.'); return; } sfx('emote_'+name.replace('emote_','')); P.vx=P.vz=0; playAct(name,{once:true}); }
function openEmotes(){ openPanel('Biểu cảm', b=>{ const g=el('div','emoGrid'); for(const [k,n] of EMOTES){ const bt=el('button','go',n); bt.type='button';
    bt.addEventListener('click',()=>{ closePanel(); emote(k); }); g.append(bt); } b.append(g); b.append(el('p','soft','Phím T mở bảng này. Đi lại sẽ dừng biểu cảm.')); }); }

/* ================= character creation: pick girl or boy, give a name ================= */
let creating=null;                                    // null, 'new' or 'edit'
const crEl=$('#creator'), crName=$('#crName'), crGo=$('#crGo'), crBack=$('#crBack'), crNote=$('#crNote');
let crSex=null, crPrev=null;
function crPaint(){ crEl.querySelectorAll('[data-sex]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.sex===crSex?'true':'false'));
  crGo.disabled=!crSex || !cleanName(crName.value); }
function crPick(sex){ crSex=sex; crPaint(); sfx('char_select'); crNote.hidden=true;
  if(CHARS[sex]===undefined){ crNote.textContent='Đang tải nhân vật…'; crNote.hidden=false; }
  setChar(sex).then(c=>{ if(crSex!==sex) return; if(c){ crNote.hidden=true; playAct('emote_wave',{once:true}); } else { crNote.textContent='Chưa tải được model nhân vật, tạm dùng chú thỏ Momo.'; crNote.hidden=false; } }); }
function openCreator(mode){ creating=mode; crPrev={sex:PC.sex,name:PC.name,view:[view.yawT,view.pitchT,view.distT]};
  crSex=PC.sex; crName.value=PC.name||''; crBack.hidden=mode!=='edit';
  crGo.textContent=mode==='edit'?'Lưu thay đổi':'Vào đảo';
  crNote.hidden=true; getChar('m'); getChar('f');
  if(crSex) setChar(crSex);
  document.body.classList.add('making'); P.face=view.yawT; view.pitchT=.22; view.distT=4.9; crEl.hidden=false; crPaint();
  setTimeout(()=>{ try{ (crSex?crName:crEl.querySelector('[data-sex]')).focus(); }catch(e){} },60); }
function closeCreator(){ const v=crPrev.view; view.yawT=v[0]; view.pitchT=v[1]; view.distT=v[2]; crEl.hidden=true; document.body.classList.remove('making'); const m=creating; creating=null; return m; }
crEl.querySelectorAll('[data-sex]').forEach(b=>b.addEventListener('click',()=>crPick(b.dataset.sex)));
crName.addEventListener('input',crPaint);
crName.addEventListener('keydown',e=>{ e.stopPropagation(); if(e.key==='Enter' && !crGo.disabled) crGo.click(); });
crBack.onclick=()=>{ setChar(crPrev.sex); closeCreator(); };
crGo.onclick=()=>{ if(crGo.disabled) return; PC.sex=crSex; PC.name=cleanName(crName.value); dirtySave=true;
  const m=closeCreator(); if(m==='new') beginPlay(); else { paintWho(); saveNow(); toast(`Đã đổi nhân vật. Chào ${pcName()}!`); } };
/* in the creation screen the camera frames the character up close and leaves room for the card */
function camLook(){ if(!creating) return [0,1.25]; return innerWidth>760 ? [.95,.88] : [0,.43]; }
