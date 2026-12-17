import * as THREE from 'three';
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js';
import fs from 'fs';
globalThis.self=globalThis; globalThis.window=globalThis;
export const key=n=>n.replace(/^mixamorig:?/,'');
export function loadFBX(f){ const b=fs.readFileSync(f); const obj=new FBXLoader().parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),''); const bones={}; obj.traverse(o=>{ if(o.isBone) bones[key(o.name)]=o; }); obj.updateMatrixWorld(true); return {obj,bones,clip:obj.animations[0]}; }
export function readGLB(f){ const d=fs.readFileSync(f); const l=d.readUInt32LE(12); const j=JSON.parse(d.slice(20,20+l).toString()); const off=20+l; const bl=d.readUInt32LE(off); const bin=d.slice(off+8,off+8+bl); return {j,bin}; }
export function glbSkeleton(j){ const objs=j.nodes.map(n=>{ const o=new THREE.Object3D(); o.name=n.name||''; if(n.translation) o.position.fromArray(n.translation); if(n.rotation) o.quaternion.fromArray(n.rotation); if(n.scale) o.scale.fromArray(n.scale); return o; });
  j.nodes.forEach((n,i)=>(n.children||[]).forEach(c=>objs[i].add(objs[c]))); const roots=objs.filter(o=>!o.parent); const scene=new THREE.Group(); roots.forEach(r=>scene.add(r)); scene.updateMatrixWorld(true);
  const bones={}; const idx={}; j.skins[0].joints.forEach(i=>{ bones[key(objs[i].name)]=objs[i]; idx[key(objs[i].name)]=i; }); return {scene,bones,idx,objs}; }
