import * as THREE from 'three'; import fs from 'fs'; import {loadFBX,readGLB,glbSkeleton,key} from './rig.mjs';
const [,,glbIn,glbOut]=process.argv;
const SRC={walk:'models/fbx/Walking.fbx', run:'models/fbx/Run.fbx', dance:'models/fbx/Rumba_Dancing.fbx'};
const FPS=30;
const {j,bin}=readGLB(glbIn); const T=glbSkeleton(j);
const chunks=[bin]; let binLen=bin.length; const pad4=()=>{ const p=(4-binLen%4)%4; if(p){ chunks.push(Buffer.alloc(p)); binLen+=p; } };
function addAcc(arr,type,minmax){ pad4(); const b=Buffer.from(new Float32Array(arr).buffer); const bv=j.bufferViews.push({buffer:0,byteOffset:binLen,byteLength:b.length})-1; chunks.push(b); binLen+=b.length;
  const comp={SCALAR:1,VEC3:3,VEC4:4}[type], acc={bufferView:bv,componentType:5126,count:arr.length/comp,type}; if(minmax){ acc.min=[Math.min(...arr)]; acc.max=[Math.max(...arr)]; } return j.accessors.push(acc)-1; }
function readAcc(i){ const a=j.accessors[i], bv=j.bufferViews[a.bufferView], comp={SCALAR:1,VEC3:3,VEC4:4}[a.type]; return new Float32Array(bin.buffer.slice(bin.byteOffset+(bv.byteOffset||0)+(a.byteOffset||0), bin.byteOffset+(bv.byteOffset||0)+(a.byteOffset||0)+a.count*comp*4)); }
const isSw=n=>/^(Face_|Prop_|Tool_R)/.test(n);
/* constant switch values (faces, props) taken from an existing clip at time `at` (0..1 of its length) */
function swChannels(fromName,at){ const A=j.animations.find(a=>a.name===fromName), out=[];
  for(const ch of A.channels){ const nm=j.nodes[ch.target.node].name; if(!isSw(nm) || ch.target.path!=='scale') continue; const s=A.samplers[ch.sampler], tt=readAcc(s.input), vv=readAcc(s.output), tm=tt[tt.length-1]*at; let k=0; while(k+1<tt.length && tt[k+1]<=tm) k++; out.push({node:ch.target.node,v:[vv[k*3],vv[k*3+1],vv[k*3+2]]}); } return out; }
// shared bones in hierarchy order
const names=Object.keys(T.bones).filter(n=>!isSw(n));
const depth=n=>{ let d=0,o=T.bones[n]; while(o.parent){ d++; o=o.parent; } return d; }; names.sort((a,b)=>depth(a)-depth(b));
const Tw0={}; for(const n of names) Tw0[n]=T.bones[n].getWorldQuaternion(new THREE.Quaternion());
const tHips=T.bones.Hips, tHipsW0=tHips.getWorldPosition(new THREE.Vector3()), armW=tHips.parent.matrixWorld.clone(), armWinv=armW.clone().invert(), armQinv=tHips.parent.getWorldQuaternion(new THREE.Quaternion()).invert();
function make(name,file){ const S=loadFBX(file), sb={}; for(const n of names) if(S.bones[n]) sb[n]=S.bones[n];
  const Sw0={}; for(const n in sb) Sw0[n]=sb[n].getWorldQuaternion(new THREE.Quaternion()); const sHips0=sb.Hips.getWorldPosition(new THREE.Vector3());
  // floor of the source = lowest toe at rest; scale = hips height ratio
  const s=tHipsW0.y/sHips0.y;
  const mixer=new THREE.AnimationMixer(S.obj); { const ac=mixer.clipAction(S.clip); ac.setLoop(THREE.LoopOnce); ac.clampWhenFinished=true; ac.play(); } const dur=S.clip.duration, N=Math.round(dur*FPS);
  const times=[], rot={}, pos=[]; for(const n in sb) rot[n]=[];
  const raw=[];
  for(let f=0;f<=N;f++){ const t=Math.min(dur,f/FPS); mixer.setTime(t); S.obj.updateMatrixWorld(true); times.push(f/FPS*(dur/(N/FPS)));
    const Tw={};
    for(const n of names){ if(!sb[n]) continue; const D=sb[n].getWorldQuaternion(new THREE.Quaternion()).multiply(Sw0[n].clone().invert()); Tw[n]=D.multiply(Tw0[n].clone());
      const par=T.bones[n].parent, pk=key(par.name), pw=Tw[pk] || par.getWorldQuaternion(new THREE.Quaternion());
      const loc=pw.clone().invert().multiply(Tw[n]); const prev=rot[n].length?rot[n].slice(-4):null; if(prev && prev[0]*loc.x+prev[1]*loc.y+prev[2]*loc.z+prev[3]*loc.w<0) loc.set(-loc.x,-loc.y,-loc.z,-loc.w); rot[n].push(loc.x,loc.y,loc.z,loc.w); }
    raw.push(sb.Hips.getWorldPosition(new THREE.Vector3()).sub(sHips0).multiplyScalar(s)); }
  // remove forward root motion for walk/run (keep the bob and sway)
  const drift=name==='dance'?new THREE.Vector3():raw[N].clone().sub(raw[0]); drift.y=0;
  raw.forEach((d,f)=>{ d.sub(drift.clone().multiplyScalar(f/N)); const w=tHipsW0.clone().add(d).applyMatrix4(armWinv); pos.push(w.x,w.y,w.z); });
  const tIn=addAcc(times,'SCALAR',true), anim={name,channels:[],samplers:[]};
  const add=(node,path,arr,type,interp='LINEAR',inp=tIn)=>{ anim.samplers.push({input:inp,output:addAcc(arr,type),interpolation:interp}); anim.channels.push({sampler:anim.samplers.length-1,target:{node,path}}); };
  add(T.idx.Hips,'translation',pos,'VEC3');
  for(const n in rot) add(T.idx[n],'rotation',rot[n],'VEC4');
  const sw=name==='dance'?swChannels('emote_happy',.5):swChannels(name,0), t2=addAcc([0,times[N]],'SCALAR',true);
  for(const c of sw) add(c.node,'scale',[...c.v,...c.v],'VEC3','STEP',t2);
  const i=j.animations.findIndex(a=>a.name===name); if(i>=0) j.animations[i]=anim; else j.animations.push(anim);
  return {name,dur:times[N].toFixed(2),frames:N+1,bones:Object.keys(rot).length,sw:sw.length,drift:drift.toArray().map(x=>x.toFixed(2))}; }
for(const k of ['walk','run','dance']) console.log(JSON.stringify(make(k,SRC[k])));
pad4(); const B=Buffer.concat(chunks); j.buffers[0].byteLength=B.length;
let J=Buffer.from(JSON.stringify(j)); const jp=(4-J.length%4)%4; J=Buffer.concat([J,Buffer.alloc(jp,0x20)]);
const H=Buffer.alloc(12); H.writeUInt32LE(0x46546C67,0); H.writeUInt32LE(2,4); H.writeUInt32LE(12+8+J.length+8+B.length,8);
const c1=Buffer.alloc(8); c1.writeUInt32LE(J.length,0); c1.writeUInt32LE(0x4E4F534A,4); const c2=Buffer.alloc(8); c2.writeUInt32LE(B.length,0); c2.writeUInt32LE(0x004E4942,4);
fs.writeFileSync(glbOut,Buffer.concat([H,c1,J,c2,B])); console.log('wrote',glbOut,(fs.statSync(glbOut).size/1e6).toFixed(2),'MB');
