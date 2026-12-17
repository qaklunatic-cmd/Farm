// Shrink a character GLB: drop unused data, merge copies, remove redundant keyframes and animation channels that never move a bone away from its rest pose.
import {NodeIO} from '@gltf-transform/core'; import {ALL_EXTENSIONS} from '@gltf-transform/extensions'; import {resample,prune,dedup,quantize} from '@gltf-transform/functions';
const [,,inp,out,q]=process.argv; const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);
const doc=await io.read(inp); const root=doc.getRoot();
await doc.transform(resample({tolerance:1e-4}));
let removed=0, kept=0;
const isSw=n=>/^(Face_|Prop_|Tool_R)/.test(n);
for(const a of root.listAnimations()) for(const ch of a.listChannels()){ const node=ch.getTargetNode(), path=ch.getTargetPath(), s=ch.getSampler(); if(!node||!s){ continue; }
  if(isSw(node.getName())){ kept++; continue; }
  const v=s.getOutput().getArray(), n=path==='rotation'?4:3; const rest=path==='rotation'?node.getRotation():path==='translation'?node.getTranslation():path==='scale'?node.getScale():null; if(!rest){ kept++; continue; }
  let same=true; for(let i=0;i<v.length && same;i+=n){ let d=0; for(let c=0;c<n;c++) d=Math.max(d,Math.abs(v[i+c]-rest[c])); if(n===4){ let d2=0; for(let c=0;c<4;c++) d2=Math.max(d2,Math.abs(-v[i+c]-rest[c])); d=Math.min(d,d2); } if(d>(path==='translation'?2e-4:1e-4)) same=false; }
  if(same){ ch.dispose(); removed++; } else kept++; }
await doc.transform(prune({keepAttributes:true,keepLeaves:true}),dedup());
if(q==='q') await doc.transform(quantize());
await io.write(out,doc); console.log('channels removed',removed,'kept',kept);
