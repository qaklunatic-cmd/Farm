// Re-author the 'dig' (hoe) clip: tool held by right hand, left hand on the handle end, IK for both arms, spine lean.
import * as THREE from 'three'; import fs from 'fs'; import {readGLB,glbSkeleton,key} from './rig.mjs';
const [,,glbIn,glbOut]=process.argv; const V=THREE.Vector3, Q=THREE.Quaternion;
const {j,bin}=readGLB(glbIn); const T=glbSkeleton(j); const B=T.bones;
const chunks=[bin]; let binLen=bin.length; const pad4=()=>{ const p=(4-binLen%4)%4; if(p){ chunks.push(Buffer.alloc(p)); binLen+=p; } };
function addAcc(arr,type,minmax){ pad4(); const b=Buffer.from(new Float32Array(arr).buffer); const bv=j.bufferViews.push({buffer:0,byteOffset:binLen,byteLength:b.length})-1; chunks.push(b); binLen+=b.length;
  const comp={SCALAR:1,VEC3:3,VEC4:4}[type], acc={bufferView:bv,componentType:5126,count:arr.length/comp,type}; if(minmax){ acc.min=[Math.min(...arr)]; acc.max=[Math.max(...arr)]; } return j.accessors.push(acc)-1; }
function readAcc(i){ const a=j.accessors[i], bv=j.bufferViews[a.bufferView], comp={SCALAR:1,VEC3:3,VEC4:4}[a.type]; const o=bin.byteOffset+(bv.byteOffset||0)+(a.byteOffset||0); return new Float32Array(bin.buffer.slice(o,o+a.count*comp*4)); }
const A=j.animations.find(a=>a.name==='dig'), DUR=Math.max(...A.samplers.map(s=>{ const t=readAcc(s.input); return t[t.length-1]; }));
const SM=A.samplers.map(s=>({t:readAcc(s.input),v:readAcc(s.output),i:s.interpolation}));
function evalClip(t){ for(const ch of A.channels){ const s=SM[ch.sampler], o=T.objs[ch.target.node], n=ch.target.path==='rotation'?4:3; let k=0; while(k+1<s.t.length && s.t[k+1]<=t) k++;
  const k2=Math.min(k+1,s.t.length-1), f=(s.i==='STEP'||k2===k)?0:clamp((t-s.t[k])/(s.t[k2]-s.t[k]),0,1);
  if(n===4){ const a=new Q().fromArray(s.v,k*4), b=new Q().fromArray(s.v,k2*4); o.quaternion.copy(a.slerp(b,f)); }
  else { const a=new V().fromArray(s.v,k*3), b=new V().fromArray(s.v,k2*3); (ch.target.path==='translation'?o.position:o.scale).copy(a.lerp(b,f)); } } T.scene.updateMatrixWorld(true); }
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const wp=o=>o.getWorldPosition(new V()), wq=o=>o.getWorldQuaternion(new Q());
// character frame: right = -X, up = +Y, fwd = +Z, origin under the hips
evalClip(0); const O=wp(B.Hips); O.y=0;
const P=(r,y,f)=>new V(O.x-r,y,O.z+f), D=(r,y,f)=>new V(-r,y,f).normalize();
const RIGHT=new V(-1,0,0);
// tool geometry
const toolNode=T.objs.find(o=>o.name==='Tool_R'); const hoeNode=toolNode.children[0];
const L1=B.RightArm.children.length?wp(B.RightForeArm).distanceTo(wp(B.RightArm)):0, L2=wp(B.RightHand).distanceTo(wp(B.RightForeArm));
const LL1=wp(B.LeftForeArm).distanceTo(wp(B.LeftArm)), LL2=wp(B.LeftHand).distanceTo(wp(B.LeftForeArm));
// tool local axes: handle toward blade = -Y of Tool_R (through the Hoe child rotation, verified via blade bbox), blade = +Z
const hq=hoeNode.quaternion.clone(); // hoe mesh frame inside Tool_R
const AX_U=new V(0,-1,0), AX_B=new V(0,0,1); // in Tool_R local
const restLH=B.LeftHand.quaternion.clone();
// ---- keys ----  G = right palm (Tool_R origin), u = handle toward blade, lean = spine forward bend (deg)
const KEYS=[
 {t:0,    G:[.03,.47,.15], a:-53, lean:8 },
 {t:.40,  G:[.0,.56,.13], a:80, lean:-2},
 {t:.62,  G:[.02,.41,.18], a:-49, lean:26},
 {t:.80,  G:[.02,.42,.12], a:-55, lean:22},
 {t:DUR,  G:[.03,.47,.15], a:-53, lean:8 }];
function cr(p0,p1,p2,p3,s){ const s2=s*s,s3=s2*s; return .5*((2*p1)+(-p0+p2)*s+(2*p0-5*p1+4*p2-p3)*s2+(-p0+3*p1-3*p2+p3)*s3); }
function keyAt(t){ const n=KEYS.length-1; let k=0; while(k+1<n && KEYS[k+1].t<=t) k++; const a=KEYS[k], b=KEYS[k+1]; let s=(t-a.t)/(b.t-a.t);
  if(k===1) s=s*s*(1.6-.6*s); // accelerate into the strike
  const g=i=>KEYS[((i%n)+n)%n]; const p0=g(k-1),p3=g(k+2), f=(get)=>cr(get(p0),get(a),get(b),get(p3),s);
  return {G:[0,1,2].map(c=>f(K=>K.G[c])), a:f(K=>K.a), lean:f(K=>K.lean)}; }
function aim(bone,child,target){ const from=wp(child).sub(wp(bone)).normalize(), to=target.clone().sub(wp(bone)).normalize();
  const dq=new Q().setFromUnitVectors(from,to); const w=dq.multiply(wq(bone)); bone.quaternion.copy(wq(bone.parent).invert().multiply(w)); bone.updateMatrixWorld(true); }
function elbowPos(S,Tg,l1,l2,pole){ const d=Tg.clone().sub(S); let dist=d.length(); dist=clamp(dist,Math.abs(l1-l2)+1e-3,l1+l2-1e-4); const dn=d.normalize();
  const a=(l1*l1-l2*l2+dist*dist)/(2*dist), h=Math.sqrt(Math.max(0,l1*l1-a*a)); const pp=pole.clone().sub(dn.clone().multiplyScalar(pole.dot(dn))).normalize(); return S.clone().add(dn.clone().multiplyScalar(a)).add(pp.multiplyScalar(h)); }
function untwist(qHand){ const fa=B.RightForeArm; const loc=wq(fa).invert().multiply(qHand); const tw=new Q(0,loc.y,0,loc.w).normalize(); // twist about local Y
  fa.quaternion.multiply(tw); fa.updateMatrixWorld(true); }
const LEAN=['Spine','Spine1','Spine2'], ARMS=['RightArm','RightForeArm','RightHand','LeftArm','LeftForeArm','LeftHand'];
const OUT=[...LEAN,...ARMS]; const rot={}; OUT.forEach(n=>rot[n]=[]);
const FPS=30, N=Math.round(DUR*FPS), times=[]; let prevTh=null; const rep=[];
for(let f=0;f<=N;f++){ const t=f/N*DUR; times.push(t); evalClip(t); const K=keyAt(t);
  // spine lean about the character's right axis, spread over 3 bones (start from a straight-ish spine: blend 50% of the clip's spine away)
  for(const n of LEAN){ const b=B[n]; b.quaternion.slerp(new Q(),.5); b.updateMatrixWorld(true); const w=new Q().setFromAxisAngle(RIGHT,-K.lean/3*Math.PI/180).multiply(wq(b)); b.quaternion.copy(wq(b.parent).invert().multiply(w)); b.updateMatrixWorld(true); }
  // desired tool frame
  const ar=K.a*Math.PI/180, G=P(...K.G), u=D(0,Math.sin(ar),Math.cos(ar)), up=new V(0,1,0); let bl=new V(0,-u.z,u.y).applyAxisAngle(up,0); bl.sub(u.clone().multiplyScalar(bl.dot(u))).normalize();
  const m=new THREE.Matrix4().makeBasis(AX_U.clone(),AX_B.clone(),AX_U.clone().cross(AX_B)), mw=new THREE.Matrix4().makeBasis(u.clone(),bl.clone(),u.clone().cross(bl));
  const qTool=new Q().setFromRotationMatrix(mw).multiply(new Q().setFromRotationMatrix(m).invert()); // world rot of Tool_R
  const qHand=qTool.clone().multiply(toolNode.quaternion.clone().invert());
  const handPos=G.clone().sub(toolNode.position.clone().applyQuaternion(qHand));
  // right arm: search the elbow direction that keeps the wrist straightest
  const S=wp(B.RightArm); let best=null;
  for(let th=-1.2;th<=1.6;th+=.05){ const pole=new V(-Math.sin(th)*0+ -1*Math.cos(th)*0,0,0); // placeholder
    const pv=new V(0,-1,0).applyAxisAngle(new V(0,0,1),-th); // rotate 'down' toward character right (-X) for th>0
    const E=elbowPos(S,handPos,L1,L2,pv); aim(B.RightArm,B.RightForeArm,E); aim(B.RightForeArm,B.RightHand,handPos);
    untwist(qHand); const loc=wq(B.RightForeArm).invert().multiply(qHand); const yb=new V(0,1,0).applyQuaternion(loc); const bend=Math.acos(clamp(yb.y,-1,1));
    const lat=-(E.x-O.x); // elbow distance to the right of the centre line
    const cost=bend+Math.max(0,.075-lat)*30+(prevTh==null?0:Math.abs(th-prevTh)*.6);
    if(!best||cost<best.cost) best={cost,th,E,bend}; }
  prevTh=best.th; aim(B.RightArm,B.RightForeArm,best.E); aim(B.RightForeArm,B.RightHand,handPos); untwist(qHand);
  B.RightHand.quaternion.copy(wq(B.RightForeArm).invert().multiply(qHand)); B.RightHand.updateMatrixWorld(true);
  // left hand on the handle, 0.10 toward the butt end
  const Lp=G.clone().sub(u.clone().multiplyScalar(.10)); const SL=wp(B.LeftArm); const pl=new V(.9,-.6,-.3).normalize();
  const EL=elbowPos(SL,Lp,LL1,LL2+.045,pl); aim(B.LeftArm,B.LeftForeArm,EL);
  const wrist=EL.clone().add(Lp.clone().sub(EL).normalize().multiplyScalar(LL2)); aim(B.LeftForeArm,B.LeftHand,wrist);
  B.LeftHand.quaternion.copy(restLH); B.LeftHand.updateMatrixWorld(true);
  const tipErr=wp(toolNode).distanceTo(G), lerr=EL.distanceTo(SL)-LL1;
  rep.push([f,+(best.bend*57.3).toFixed(0),+best.th.toFixed(2),+(wp(B.LeftHand).distanceTo(wrist)*1000).toFixed(1),+(wp(toolNode).distanceTo(G)*1000).toFixed(1), +(SL.distanceTo(Lp)).toFixed(3), +(S.distanceTo(handPos)).toFixed(3)]);
  for(const n of OUT){ const q=B[n].quaternion; const r=rot[n]; const pv=r.length?r.slice(-4):null; if(pv && pv[0]*q.x+pv[1]*q.y+pv[2]*q.z+pv[3]*q.w<0) r.push(-q.x,-q.y,-q.z,-q.w); else r.push(q.x,q.y,q.z,q.w); } }
console.log('f wristBendDeg pole leftErr(mm) toolErr(mm) leftReach rightReach  (reach L',(LL1+LL2+.045).toFixed(3),'R',(L1+L2).toFixed(3),')');
for(const r of rep) if(r[0]%4===0) console.log(r.join(' '));
// replace channels
const tIn=addAcc(times,'SCALAR',true);
for(const n of OUT){ const node=T.idx[n]; const out=addAcc(rot[n],'VEC4'); let ch=A.channels.find(c=>c.target.node===node&&c.target.path==='rotation');
  A.samplers.push({input:tIn,output:out,interpolation:'LINEAR'}); if(ch) ch.sampler=A.samplers.length-1; else A.channels.push({sampler:A.samplers.length-1,target:{node,path:'rotation'}}); }
pad4(); const Bf=Buffer.concat(chunks); j.buffers[0].byteLength=Bf.length;
let J=Buffer.from(JSON.stringify(j)); const jp=(4-J.length%4)%4; J=Buffer.concat([J,Buffer.alloc(jp,0x20)]);
const H=Buffer.alloc(12); H.writeUInt32LE(0x46546C67,0); H.writeUInt32LE(2,4); H.writeUInt32LE(12+8+J.length+8+Bf.length,8);
const c1=Buffer.alloc(8); c1.writeUInt32LE(J.length,0); c1.writeUInt32LE(0x4E4F534A,4); const c2=Buffer.alloc(8); c2.writeUInt32LE(Bf.length,0); c2.writeUInt32LE(0x004E4942,4);
fs.writeFileSync(glbOut,Buffer.concat([H,c1,J,c2,Bf])); console.log('wrote',glbOut,(fs.statSync(glbOut).size/1e6).toFixed(2),'MB');
