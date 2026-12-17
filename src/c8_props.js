/* ================= fences and gates drawn with your models =================
   Each FNC block shows one fence piece along X and/or Z (it follows its fence neighbours). Gates swing open on a hinge. */
const GATE_S=[1.5,1,1.3];
const isFence=t=>t===FNC||t===GAT||t===GTO;
function propGeo(M){ const dec=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer;
  const P=new Float32Array(dec(M.p)), F=new Uint16Array(dec(M.f)), C=new Uint8Array(dec(M.c)), n=F.length;
  const pos=new Float32Array(n*3), col=new Float32Array(n*3);
  for(let i=0;i<n;i+=3){ const a=F[i],b=F[i+1],c=F[i+2]; let r=0,g=0,bl=0;
    for(const v of [a,b,c]){ r+=C[v*3]; g+=C[v*3+1]; bl+=C[v*3+2]; }
    r/=3; g/=3; bl/=3; const lum=.3*r+.59*g+.11*bl;                                          // soften: 40% towards grey, a little darker
    const lc=lin('#'+[r,g,bl].map(x=>Math.round(Math.min(255,(x+(lum-x)*.4)*.88)).toString(16).padStart(2,'0')).join(''));   // one colour per face: crisp low-poly look
    for(let k=0;k<3;k++){ const v=F[i+k]; pos.set([P[v*3],P[v*3+1],P[v*3+2]],(i+k)*3); col.set(lc,(i+k)*3); } }
  const g=new T.BufferGeometry(); g.setAttribute('position',new T.BufferAttribute(pos,3)); g.setAttribute('color',new T.BufferAttribute(col,3)); g.computeVertexNormals(); return g; }
const gateGeo=propGeo(GATE_M);
gateGeo.translate(.33,0,0);
// Three display-space shades centred on 70% of the previous colour.
const timber=[.63,.70,.77].map(f=>new T.Color(0xa66e43).convertLinearToSRGB().multiplyScalar(f).convertSRGBToLinear());
const gateMat=new T.MeshLambertMaterial({vertexColors:true});
const propMat=new T.MeshLambertMaterial();
let fenceIM=null, propsDirty=true, propIsland='', gates=new Map();          // i -> {g,ang}
const propG=new T.Group(); scene.add(propG);
function rebuildProps(){ propsDirty=false; propIsland=island;
  if(fenceIM){ propG.remove(fenceIM); fenceIM.dispose(); fenceIM=null; } for(const v of gates.values()) propG.remove(v.g);
  const old=gates; gates=new Map();
  const list=[], m=new T.Matrix4();
  for(let i=0;i<vox.length;i++){ const t=vox[i]; if(!isFence(t)) continue; const [x,y,z]=XYZ(i);
    const ax=isFence(get(x-1,y,z))||isFence(get(x+1,y,z)), az=isFence(get(x,y,z-1))||isFence(get(x,y,z+1));
    if(t===FNC){ const xm=isFence(get(x-1,y,z)), xp=isFence(get(x+1,y,z)), zm=isFence(get(x,y,z-1)), zp=isFence(get(x,y,z+1));
      if(!az) list.push([x+.5,y,z+.5,0,1]);                    // straight run along X (or a lone piece)
      else if(!ax) list.push([x+.5,y,z+.5,Math.PI/2,1]);       // straight run along Z
      else {                                                   // corner, T or cross: a half piece from the centre towards each neighbour
        if(xm) list.push([x+.25,y,z+.5,0,.5]); if(xp) list.push([x+.75,y,z+.5,0,.5]);
        if(zm) list.push([x+.5,y,z+.25,Math.PI/2,.5]); if(zp) list.push([x+.5,y,z+.75,Math.PI/2,.5]); }
      continue; }
    const g=new T.Group(), mesh=new T.Mesh(gateGeo,gateMat); mesh.scale.set(...GATE_S); mesh.castShadow=true; mesh.receiveShadow=true; g.add(mesh);
    const alongX=ax||!az; g.position.set(alongX?x+.5-.5:x+.5, y, alongX?z+.5:z+.5+.5); g.rotation.y=alongX?0:Math.PI/2; propG.add(g);
    const o=old.get(i), ang=o?o.ang:(t===GTO?1:0); gates.set(i,{g,mesh,base:g.rotation.y,ang}); }
  // One instance per timber block. Shared posts get one colour and one surface.
  const posts=new Set();
  fenceIM=new T.InstancedMesh(BOXG,propMat,Math.max(1,list.length*4));
  fenceIM.castShadow=true; fenceIM.receiveShadow=true;
  let count=0;
  function timberBlock(x,y,z,w,h,d,shade){
    m.makeScale(w,h,d).setPosition(x,y,z);
    fenceIM.setMatrixAt(count,m); fenceIM.setColorAt(count++,timber[shade]);
  }
  for(const [x,y,z,r,len] of list){
    const shade=Math.floor(hash(x*4,y,z*4)*3);
    for(const sign of [-1,1]){
      const px=x+(r?0:sign*len/2), pz=z+(r?sign*len/2:0);
      const key=px+','+y+','+pz;
      if(posts.has(key)) continue;
      posts.add(key);
      timberBlock(px,y+.55,pz,.18,1.1,.18,Math.floor(hash(px*4,y+11,pz*4)*3));
    }
    for(let i=0;i<2;i++){
      timberBlock(x,y+(i?.792:.352),z,r?.115:len-.12,.163,r?len-.12:.115,(shade+i)%3);
    }
  }
  fenceIM.count=count; propG.add(fenceIM); }
function tickProps(dt){ if(propsDirty || propIsland!==island) rebuildProps();
  for(const [i,v] of gates){ const want=vox[i]===GTO?1:0; v.ang+=Math.max(-dt*3,Math.min(dt*3,want-v.ang)); v.g.rotation.y=v.base-v.ang*Math.PI*.5; } }
/* clicking a gate opens or closes it; in hoe mode it is taken down */
function gateInfo(t){ if(mode==='hoe') return {v:'Gỡ cổng hàng rào',tool:'hoe'}; return {v:t.id===GTO?'Đóng cổng':'Mở cổng',tool:'hand'}; }
function gateAct(t,first){ if(!first) return; const {x,y,z}=t, id=get(x,y,z);
  if(mode==='hoe'){ setB(x,y,z,AIR); give('wood',1); sfx('break'); burst(x+.5,y+.6,z+.5,['#b9824f','#dcae74'],8,2); return; }
  if(id===GTO){ if(Math.abs(P.x-(x+.5))<.85 && Math.abs(P.z-(z+.5))<.85 && P.y<y+1.5 && P.y>y-1.5){ toast('Bước ra khỏi cổng rồi hãy đóng nhé.',2200); return; } setB(x,y,z,GAT); sfx('gate_close'); }
  else { setB(x,y,z,GTO); sfx('gate_open'); }
  swing('pickup'); }
