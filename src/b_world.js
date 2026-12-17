/* ================= WORLD: blocks, noise, generation, meshing, collision (plain JS, no Three.js) ================= */
const SX=192, SZ=192, SY=80, CS=16, NCX=SX/CS, NCZ=SZ/CS, G=34;
const vox=new Uint8Array(SX*SY*SZ);
const topH=new Int16Array(SX*SZ).fill(-1), botH=new Int16Array(SX*SZ).fill(SY), allH=new Int16Array(SX*SZ).fill(-1), biome=new Uint8Array(SX*SZ);
const I=(x,y,z)=>(y*SZ+z)*SX+x;
const C=(x,z)=>z*SX+x;
const XYZ=i=>{ const x=i%SX, r=(i-x)/SX, z=r%SZ; return [x,(r-z)/SZ,z]; };
const inB=(x,y,z)=>x>=0&&z>=0&&y>=0&&x<SX&&z<SZ&&y<SY;
const get=(x,y,z)=>(x<0||z<0||y<0||x>=SX||z>=SZ||y>=SY)?0:vox[(y*SZ+z)*SX+x];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const sstep=(a,b,x)=>{ const t=clamp((x-a)/(b-a),0,1); return t*t*(3-2*t); };
function hash(x,y,z){ let n=(Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(z|0,1440662683))|0; n=Math.imul(n^(n>>>13),1274126177); n^=n>>>16; return (n>>>0)/4294967296; }
function rng(seed){ let s=(Math.abs(seed|0)%2147483646)+1; return ()=>(s=s*16807%2147483647)/2147483647; }
function vnoise(x,z,s){ const xi=Math.floor(x), zi=Math.floor(z), xf=x-xi, zf=z-zi, u=xf*xf*(3-2*xf), v=zf*zf*(3-2*zf);
  const a=hash(xi,s,zi), b=hash(xi+1,s,zi), c=hash(xi,s,zi+1), d=hash(xi+1,s,zi+1); return (a*(1-u)+b*u)*(1-v)+(c*(1-u)+d*u)*v; }
function fbm(x,z,s,o){ let t=0,a=1,f=1,n=0; for(let i=0;i<o;i++){ t+=vnoise(x*f,z*f,s+i*31)*a; n+=a; a*=.5; f*=2.03; } return t/n; }

/* ---------- blocks: one flat colour each, 2–3 hand-picked variations, no texture noise ---------- */
const GRASS=['#9fd05a','#94c752','#aad968'], DIRT=['#8b5e3c','#80553a','#966744'], ROCK=['#6c4a36','#62432f','#78533c'], STONE=['#a5a6ab','#999aa1','#b0b1b5'];
const BL=[{id:0,name:'',solid:false,opaque:false}];
function def(id,o){ o.id=id; if(o.all) o.top=o.side=o.all; if(!o.bottom) o.bottom=o.side; o.solid=o.solid!==false; o.opaque=o.opaque!==false; BL[id]=o; return id; }
const AIR=0;
const GRS=def(1,{name:'Cỏ',top:GRASS,side:DIRT,band:['#86ba47','#7cb042','#90c451']});
const DRT=def(2,{name:'Đất',all:DIRT});
const RCK=def(3,{name:'Đá nâu',all:ROCK,mine:{hits:2,item:'stone',xp:1,lvl:1,v:'Đập đá'}});
const STN=def(4,{name:'Đá xám',all:STONE,mine:{hits:2,item:'stone',xp:1,lvl:1,v:'Đập đá'}});
const SND=def(5,{name:'Cát',all:['#f0dca0','#ead396','#f5e3ae']});
const SAN=SND; // the sound code reuses the name SND, so game code uses SAN for the sand block
const SNW=def(6,{name:'Tuyết',top:['#f6fafc','#edf3f7','#ffffff'],side:STONE,band:['#e9f0f5','#f3f7fa']});
const LOG=def(7,{name:'Thân sồi',top:['#c99a62','#c29360'],side:['#7a5030','#71492c','#80563a'],tree:1});
const LEF=def(8,{name:'Lá sồi',all:['#58b05a','#4ea552','#63bb63'],tree:1,leaf:1});
const JLG=def(9,{name:'Thân cây rừng',top:['#a97b4f','#a07349'],side:['#6b4a2e','#634429','#71502f'],tree:1});
const JLF=def(10,{name:'Lá rừng rậm',all:['#2f8f4e','#2a8546','#379a56'],tree:1,leaf:1});
const PLF=def(11,{name:'Lá thông',all:['#3f7d4f','#3a744a','#468757'],tree:1,leaf:1});
const FRM=def(12,{name:'Đất đã cào',top:['#6f4228','#673d25','#774830'],side:DIRT});
const PTH=def(13,{name:'Lối mòn',top:['#e8d09a','#dfc68d','#efd9a8'],side:DIRT});
const CPR=def(14,{name:'Quặng đồng',all:['#d08a5c','#c47f52','#db9868'],mine:{hits:3,item:'copper',xp:4,lvl:1,v:'Đào quặng đồng'}});
const IRN=def(15,{name:'Quặng sắt',all:['#e2c9b6','#d8bda8','#ead6c6'],mine:{hits:4,item:'iron',xp:8,lvl:2,v:'Đào quặng sắt'}});
const CRY=def(16,{name:'Pha lê',all:['#7fe3f0','#93ebf5','#6fd8e8'],glow:1,mine:{hits:5,item:'crystal',xp:15,lvl:3,v:'Đào pha lê'}});
const MOS=def(17,{name:'Đá rêu',all:['#7f9a74','#748f69','#89a57e']});
const CRK=def(18,{name:'Đá nứt',all:['#9b9a8a','#908f80','#a5a494'],mine:{hits:4,item:null,xp:6,lvl:2,v:'Phá cửa đá nứt'}});
const PLK=def(19,{name:'Ván gỗ',all:['#dba96c','#d09f62','#e3b47a'],mine:{hits:1,item:'wood',xp:0,lvl:1,v:'Gỡ ván gỗ'}});
const BRK=def(20,{name:'Gạch đá',all:['#cfc8bb','#c4bdb0','#d8d2c6'],mine:{hits:1,item:'stone',xp:0,lvl:1,v:'Gỡ gạch đá'}});
const LMP=def(21,{name:'Đèn pha lê',all:['#ffe08a','#ffd877','#ffe7a3'],glow:1,mine:{hits:1,item:'crystal',xp:0,lvl:1,v:'Gỡ đèn pha lê'}});
const WAL=def(22,{name:'Tường kem',all:['#f4e7cd','#ede0c4','#f8eed9']});
const ROF=def(23,{name:'Mái cam',all:['#e27c4a','#d87244','#ea8a5b']});
const WIN=def(24,{name:'Kính',all:['#a3dbef','#96d1ea']});
const CHS=def(25,{name:'Rương vàng',top:['#f5c451','#f0b93e'],side:['#a8693a','#9d6135'],band:['#f5c451','#eab43b']});
const CHO=def(26,{name:'Rương đã mở',top:['#5e3b22'],side:['#a8693a','#9d6135'],band:['#c9a25a']});
const SPK=def(27,{name:'Điểm lấp lánh',top:['#f3d77e','#ecca66','#f7e09a'],side:DIRT});
const WTR=def(28,{name:'Nước',solid:false,opaque:false,water:1});
const BAR=def(29,{name:'Sạp của Pip',opaque:false,invisible:1});
const DRK=def(30,{name:'Đá sẫm',all:['#7d7f86','#74767d','#868890'],mine:{hits:3,item:'stone',xp:1,lvl:1,v:'Đập đá sẫm'}});
const SCH=def(31,{name:'Rương nhỏ',top:['#dfe3ea','#d6dae2'],side:['#8a6a4a','#806246'],band:['#c3c8d0','#b9bec7']});
const RS1=def(32,{name:'Đá đỏ',all:['#d9774a','#cf6d42','#e2845a'],mine:{hits:2,item:'stone',xp:1,v:'Đập đá đỏ'}});
const RS2=def(33,{name:'Đá kem',all:['#efc89a','#e8bf8d','#f4d3aa'],mine:{hits:2,item:'stone',xp:1,v:'Đập đá kem'}});
const RS3=def(34,{name:'Đá nâu đỏ',all:['#b5523a','#a94a33','#c05c42'],mine:{hits:2,item:'stone',xp:1,v:'Đập đá'}});
const GLD=def(35,{name:'Quặng vàng',all:['#f2c94c','#e8bd3c','#f7d76b'],mine:{hits:4,item:'gold',xp:10,tool:2,v:'Đào quặng vàng'}});
const SST=def(36,{name:'Đá sa thạch',all:['#e6c28a','#dcb67c','#edcd98']});
const SDR=def(37,{name:'Cửa đá mặt trời',all:['#b98f58','#ae8550','#c49a63']});
const SUN=def(38,{name:'Đá mặt trời',top:['#c8b68f'],side:['#a8977a','#9e8d71'],band:['#d9c49a']});
const SUL=def(39,{name:'Đá mặt trời đã sáng',top:['#ffd34d'],side:['#f2b93b','#eab034'],band:['#ffe27a'],glow:1});
const CAC=def(40,{name:'Xương rồng',top:['#7cbf62'],side:['#5f9e4e','#57944a','#68a856'],tree:1});
const PLM=def(41,{name:'Thân cọ',top:['#c9a36b'],side:['#b08a5a','#a47f50','#bb9564'],tree:1});
const PLL=def(42,{name:'Lá cọ',all:['#4fae55','#45a24c','#5ab860'],tree:1,leaf:1});
const FRG=def(43,{name:'Lò rèn',opaque:false,invisible:1});
const BLN=def(44,{name:'Khinh khí cầu',opaque:false,invisible:1});
const FLD=def(45,{name:'Đất ruộng',top:['#a8834f','#9f7a49','#b08a57'],side:DIRT});
const FNC=def(46,{name:'Hàng rào',opaque:false,invisible:1,top:['#dcae74','#d3a46b'],side:['#b9824f','#ae7a49','#c28b57'],mine:{hits:1,item:'wood',xp:0,lvl:1,v:'Gỡ hàng rào'}});
/* fence gate: closed blocks the way, open lets you (and nothing else) walk through; both drawn with the gate model */
const GAT=def(52,{name:'Cổng hàng rào',opaque:false,invisible:1,top:['#dcae74'],side:['#b9824f']});
const GTO=def(53,{name:'Cổng hàng rào (mở)',opaque:false,invisible:1,solid:false,top:['#dcae74'],side:['#b9824f']});
/* firefly lamp (glows) and the Christmas tree: an invisible solid column under a 3D model, moved or stored as a whole */
const FFL=def(54,{name:'Đèn đom đóm',all:['#dff28a','#d4ec78','#e8f79e'],glow:1,mine:{hits:1,item:'firefly',xp:0,lvl:1,v:'Gỡ đèn đom đóm'}});
const XMS=def(55,{name:'Cây thông Noel',opaque:false,invisible:1,top:['#2f7d46'],side:['#2f7d46']});
const BLD=def(47,{name:'Công trình',opaque:false,invisible:1});
/* walls, roof and floor of player buildings: own block types so they can be knocked down as a whole */
const BWL=def(48,{name:'Tường công trình',all:['#f4e7cd','#ede0c4','#f8eed9']});
const BRF=def(49,{name:'Mái công trình',all:['#e27c4a','#d87244','#ea8a5b']});
const BPK=def(50,{name:'Sàn công trình',all:['#dba96c','#d09f62','#e3b47a']});
const BWN=def(51,{name:'Cửa sổ công trình',all:['#a3dbef','#96d1ea']});
BL[IRN].mine.tool=1; BL[CRK].mine.tool=1; BL[CRY].mine.tool=2;
const LIN={}, s2l=c=>c<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4);
function lin(hex){ let v=LIN[hex]; if(!v){ const n=parseInt(hex.slice(1),16); v=LIN[hex]=[s2l((n>>16&255)/255),s2l((n>>8&255)/255),s2l((n&255)/255)]; } return v; }
const pickC=(list,x,y,z)=>lin(list[Math.floor(hash(x,y,z)*list.length)]);

/* ---------- places on the island (x,z) ---------- */
const HOME=[96,132], FOREST=[42,98], JUNGLE=[150,102], MOUNT=[96,36], LAKE=[130,148], TEMPLE=[152,90];
/* ranch (south of the cottage) and fish pond (north of the farm tiles): fixed layout, shared by world gen and game logic */
const RANCH={pens:{chicken:{x0:91,x1:97,z0:138,z1:143},duck:{x0:99,x1:105,z0:138,z1:143},sheep:{x0:91,x1:97,z0:145,z1:150},cow:{x0:99,x1:105,z0:145,z1:150},pig:{x0:91,x1:97,z0:153,z1:157}}, pond:{x0:99,x1:105,z0:113,z1:118}};
/* building lots the player pays to build: footprint (cleared and flattened) and the counter cells you click (invisible solid blocks) */
const LOTS={mill:{x0:108,x1:110,z0:140,z1:142,cnt:[[111,141]]},
  ws:{x0:108,x1:112,z0:145,z1:148,cnt:[[113,146],[113,147]]},
  market:{x0:97,x1:100,z0:120,z1:122,cnt:[[98,123],[99,123]]}};
const RIVER=[[113,64],[117,82],[124,102],[127,122],[131,137]];
const REGION=['Mây trời','Đồng Cỏ Nhà Mình','Rừng Sồi Gió','Rừng Rậm Rêu Xanh','Dãy Núi Tuyết','Hồ Gương','Hang Pha Lê','Đền Cổ Rêu Phong','Ốc Đảo Chà Là','Hẻm Núi Đỏ','Đồi Cát Gió','Kim Tự Tháp Cát'];
const hmap=new Int16Array(SX*SZ).fill(-1), wtop=new Int16Array(SX*SZ).fill(-1), mInf=new Float32Array(SX*SZ), sandy=new Uint8Array(SX*SZ);
function segDist(px,pz,a,b){ const dx=b[0]-a[0], dz=b[1]-a[1], t=clamp(((px-a[0])*dx+(pz-a[1])*dz)/(dx*dx+dz*dz),0,1); return Math.hypot(px-a[0]-dx*t,pz-a[1]-dz*t); }
function lineDist(px,pz,pts){ let d=1e9; for(let i=0;i<pts.length-1;i++) d=Math.min(d,segDist(px,pz,pts[i],pts[i+1])); return d; }
const W={trees:[], treeOf:new Map(), deco:new Map(), chests:[], cave:[], caveEnd:null, spawn:[96.5,G+1,130.5], stall:null, sparkOrig:new Map(), homeR:30, temple:null, peak:null, pyr:null, suns:[], dock:null};
function resetWorld(){ vox.fill(0); topH.fill(-1); botH.fill(SY); allH.fill(-1); biome.fill(0); hmap.fill(-1); wtop.fill(-1); mInf.fill(0); sandy.fill(0);
  Object.assign(W,{trees:[],treeOf:new Map(),deco:new Map(),chests:[],cave:[],caveEnd:null,caveMouth:null,stall:null,sparkOrig:new Map(),temple:null,peak:null,pyr:null,pyrDoor:[],suns:[],dock:null,farmSeed:[]}); }

function setV(x,y,z,t){ if(inB(x,y,z)) vox[I(x,y,z)]=t; }
function colTop(x,z){ for(let y=SY-1;y>=0;y--){ const t=vox[I(x,y,z)]; if(t && BL[t].solid && !BL[t].leaf) return y; } return -1; }
function recalcCol(x,z){ const c=C(x,z); let top=-1,bot=SY,all=-1;
  for(let y=SY-1;y>=0;y--){ const t=vox[I(x,y,z)]; if(!t) continue; if(all<0) all=y; const d=BL[t]; if(d.water) continue; if(top<0 && d.opaque && !d.leaf) top=y; if(d.solid) bot=y; }
  topH[c]=top; botH[c]=bot; allH[c]=all; }

function generate(){ resetWorld();
  /* 1. heights: Voronoi biomes around four centres, smooth blended heights, mountain ridges in the north */
  for(let z=0;z<SZ;z++) for(let x=0;x<SX;x++){ const c=C(x,z), d=Math.hypot(x-96,z-96), Re=84+(fbm(x/26,z/26,7,3)-.5)*18, edge=Re-d;
    if(edge<0) continue;
    const n1=(fbm(x/18,z/18,11,3)-.5)*14, dH=Math.hypot(x-HOME[0],z-HOME[1]), dF=Math.hypot(x-FOREST[0],z-FOREST[1]), dJ=Math.hypot(x-JUNGLE[0],z-JUNGLE[1]), dM=Math.hypot(x-MOUNT[0],z-MOUNT[1]), dL=Math.hypot(x-LAKE[0],z-LAKE[1]);
    const sc=[1e9,dH*1.1+n1,dF+n1*.8,dJ-n1*.8,dM*.95-n1*.5]; let b=1; for(let k=2;k<5;k++) if(sc[k]<sc[b]) b=k;
    const lakeR=12+n1*.12; if(dL<lakeR+3) b=5; biome[c]=b;
    const hills=fbm(x/30,z/30,3,4)-.45, wF=sstep(64,18,dF), wJ=sstep(64,18,dJ), wM=Math.pow(sstep(66,6,dM+n1*.6),1.3); mInf[c]=wM;
    const ridge=1-Math.abs(2*fbm(x/20,z/20,5,4)-1);
    let h=G+hills*(4+8*wF+6*wJ)+wM*(12+ridge*20);
    h=G+(h-G)*sstep(16,28,dH);                                     // flat meadow around home
    const dr=lineDist(x,z,RIVER);
    if(dr<4.6) h=Math.min(h,G+Math.max(0,(dr-1.7)*1.25));          // river valley
    if(dL<lakeR+4) h=Math.min(h,G);
    if(edge<5) h-=(5-edge)*.55;
    h=Math.max(G-3,Math.round(h));
    if(dL<lakeR && dL>=2.3){ wtop[c]=G-1; h=G-1-Math.max(1,Math.round(3.3*sstep(lakeR,2.5,dL))); sandy[c]=1; }
    else if(dr<1.7 && dL>=lakeR){ wtop[c]=G-1; h=G-2; sandy[c]=1; }
    else if(dL<lakeR+3.5) sandy[c]=1;
    hmap[c]=h; }
  /* 2. fill columns */
  for(let z=0;z<SZ;z++) for(let x=0;x<SX;x++){ const c=C(x,z), h=hmap[c]; if(h<0) continue;
    const d=Math.hypot(x-96,z-96), edge=84+(fbm(x/26,z/26,7,3)-.5)*18-d;
    const bot=Math.max(2,Math.round(G-5-Math.min(38,edge*.7+fbm(x/12,z/12,9,3)*8)));
    let slope=0; for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){ const n=hmap[C(clamp(x+a,0,SX-1),clamp(z+b,0,SZ-1))]; if(n>=0) slope=Math.max(slope,Math.abs(n-h)); }
    const wM=mInf[c], up=h-G;
    let top = sandy[c] ? SND : up>=25 ? SNW : (up>=13 || (slope>=3 && wM>.3)) ? STN : GRS;
    for(let y=bot;y<=h;y++){ let t;
      if(y===h) t=top;
      else if(y>=h-3 && (top===GRS || top===SND)) t = top===SND && y>=h-1 ? SND : DRT;
      else if(top===SNW && y>=h-1) t=STN;
      else t = wM>.28 ? (y<G-5 ? DRK : STN) : RCK;
      vox[I(x,y,z)]=t; }
    if(wtop[c]>=0) for(let y=h+1;y<=wtop[c];y++) vox[I(x,y,z)]=WTR; }
  caves(); home(); temple(); paths(); chestsAndPeaks(); trees(); decorate(); sparkles(); ranchClear();
  for(let z=0;z<SZ;z++) for(let x=0;x<SX;x++) recalcCol(x,z); lodAll();
}

/* ---------- caves: a carved worm tunnel into the mountain, two branches, crystal chamber at the end ---------- */
function carve(cx,cy,cz,r,dark){ const r2=r*r, fl=Math.floor(cy-r*.55);
  for(let y=Math.floor(cy-r);y<=Math.ceil(cy+r);y++) for(let z=Math.floor(cz-r);z<=Math.ceil(cz+r);z++) for(let x=Math.floor(cx-r);x<=Math.ceil(cx+r);x++){
    if(!inB(x,y,z)) continue; const dd=(x+.5-cx)**2+((y+.5-cy)*1.25)**2+(z+.5-cz)**2, i=I(x,y,z), t=vox[i];
    if(dd<=r2 && y>=fl){ if(t && t!==WTR && t!==MOS) vox[i]=AIR; }
    else if(dark && dd<=(r+1.6)**2 && (t===STN || t===RCK)) vox[i]=DRK; } }
function worm(x,y,z,yaw,steps,r0,dy,rand,tag){ for(let s=0;s<steps;s++){ const r=r0+Math.sin(s*.37)*.35+rand()*.25;
    carve(x,y,z,r,false); W.cave.push([x,y,z,tag]);
    yaw+=(rand()-.5)*.32; x+=Math.sin(yaw); z-=Math.cos(yaw); if(s>10) y=Math.max(G-9,y+dy); }
  return [x,y,z]; }
function caves(){ const rand=rng(4242); let zE=90;
  for(let z=92;z>20;z--){ if(hmap[C(96,z)]-G>=7){ zE=z; break; } }
  const z0=zE+5, y0=hmap[C(96,z0)]+1.7;
  W.caveMouth=[96,z0];
  let yaw=0, x=96.5, y=y0, z=z0+.5, end;
  for(let s=0;s<48;s++){ const r=1.9+Math.sin(s*.31)*.3+rand()*.3; carve(x,y,z,r,s>14); W.cave.push([x,y,z,0]);
    yaw=clamp(yaw+(rand()-.5)*.3,-.5,.5); x+=Math.sin(yaw); z-=Math.cos(yaw); if(s>12) y=Math.max(G-7,y-.2);
    if(s===20){ const e=worm(x,y,z,yaw-1.35,28,1.7,-.06,rand,1); carve(e[0],e[1]+.6,e[2],3.4,true); W.cave.push([e[0],e[1],e[2],1]); }
    if(s===32){ const e=worm(x,y,z,yaw+1.15,22,1.7,-.03,rand,2); carve(e[0],e[1]+.6,e[2],3.2,true); W.cave.push([e[0],e[1],e[2],2]); } }
  carve(x,y+1,z,4.4,true); end=[x,y,z]; W.caveEnd=end;
  /* ores on walls next to the tunnel; crystals crowd the end chamber */
  let x0=1e9,x1=-1e9,y1=-1e9,ya=1e9,z0b=1e9,z1=-1e9; for(const p of W.cave){ x0=Math.min(x0,p[0]); x1=Math.max(x1,p[0]); ya=Math.min(ya,p[1]); y1=Math.max(y1,p[1]); z0b=Math.min(z0b,p[2]); z1=Math.max(z1,p[2]); }
  for(let y=Math.floor(ya-6);y<=y1+6;y++) for(let z=Math.floor(z0b-6);z<=z1+6;z++) for(let x=Math.floor(x0-6);x<=x1+6;x++){ if(!inB(x,y,z)) continue; const i=I(x,y,z), t=vox[i]; if(t!==STN && t!==DRK && t!==RCK) continue;
    let open=false; for(const [a,b,c] of [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]) if(get(x+a,y+b,z+c)===AIR){ open=true; break; } if(!open) continue;
    const covered=y<hmap[C(x,z)]-1, h=hash(x,y*7,z), de=Math.hypot(x-end[0],y-end[1],z-end[2]);
    if(covered){ if(de<6.5 && h<.2) vox[i]=CRY; else if(y<G+3 && h<.06) vox[i]=IRN; else if(h<.085) vox[i]=CPR; }
    else if(mInf[C(x,z)]>.3 && y>=hmap[C(x,z)]-1){ if(h<.018) vox[i]=CPR; else if(h<.024 && y>G+14) vox[i]=IRN; } } }

/* ---------- home: cottage, six farm tiles, Pip's stall ---------- */
function home(){ const [hx,hz]=HOME, y=G;
  for(let x=hx-9;x<=hx-3;x++) for(let z=hz-11;z<=hz-6;z++){ setV(x,y,z,PLK); const wall=x===hx-9||x===hx-3||z===hz-11||z===hz-6;
    for(let yy=y+1;yy<=y+4;yy++) setV(x,yy,z, wall ? ((yy===y+2||yy===y+3) && (x===hx-7||x===hx-5) && z===hz-6 ? WIN : WAL) : AIR); }
  for(const yy of [y+1,y+2]) setV(hx-6,yy,hz-6,AIR);   // door facing south
  for(let k=0;k<4;k++) for(let x=hx-10+k;x<=hx-2-k;x++) for(let z=hz-12+k;z<=hz-5-k;z++) setV(x,y+5+k,z,ROF);
  for(let yy=y+5;yy<=y+9;yy++) setV(hx-4,yy,hz-10,STN);
  for(let x=hx+1;x<=hx+3;x++) for(let z=hz-1;z<=hz;z++) setV(x,y,z,FRM);          // six farm tiles
  for(let x=hx+1;x<=hx+3;x++) setV(x,y,hz,FLD);          // the second row starts as raw field soil (needs raking first)
  W.farmSeed=[[hx+1,hz-1],[hx+2,hz-1],[hx+3,hz-1]];
  ranch(); lots();
  W.stall={x:hx+6,y:y+1,z:hz-8,w:3,d:2};
  for(let x=hx+6;x<hx+9;x++) for(let z=hz-8;z<hz-6;z++) for(let yy=y+1;yy<=y+3;yy++) setV(x,yy,z,BAR);
  for(let x=hx-13;x<=hx-11;x++) for(let z=hz-4;z<=hz-3;z++){ setV(x,y,z,STN); for(let yy=y+1;yy<=y+2;yy++) setV(x,yy,z,FRG); }   // forge
  for(let x=hx-12;x<=hx-10;x++) for(let z=hz+7;z<=hz+9;z++){ setV(x,y,z,PLK); for(let yy=y+1;yy<=y+2;yy++) setV(x,yy,z,BLN); }  // balloon dock
  W.dock={x:hx-12,y:y+1,z:hz+7};
  W.spawn=[hx-5.5,y+1,hz-3.5]; }

function ranch(){ const y=G;
  for(const k in RANCH.pens){ const p=RANCH.pens[k], northPen=p.z0<144, midX=Math.floor((p.x0+p.x1)/2);
    for(let x=p.x0-1;x<=p.x1+1;x++) for(let z=p.z0-1;z<=p.z1+1;z++){ const edge=x===p.x0-1||x===p.x1+1||z===p.z0-1||z===p.z1+1;
      if(!edge){ setV(x,y,z,GRS); for(let yy=y+1;yy<=y+3;yy++) setV(x,yy,z,AIR); continue; }
      const gate=(northPen?z===p.z0-1:z===p.z1+1) && Math.abs(x-midX)<=1;   // gate on the outer side, so you can walk in
      setV(x,y,z,GRS); setV(x,y+1,z,gate ? (x===midX?GAT:FNC) : FNC); for(let yy=y+2;yy<=y+3;yy++) setV(x,yy,z,AIR); } }
  const q=RANCH.pond;
  for(let x=q.x0-1;x<=q.x1+1;x++) for(let z=q.z0-1;z<=q.z1+1;z++){ const edge=x===q.x0-1||x===q.x1+1||z===q.z0-1||z===q.z1+1;
    for(let yy=y+1;yy<=y+3;yy++) setV(x,yy,z,AIR);
    if(edge){ setV(x,y,z,SND); continue; }
    const corner=(x===q.x0||x===q.x1)&&(z===q.z0||z===q.z1); if(corner){ setV(x,y,z,SND); continue; }
    setV(x,y,z,WTR); setV(x,y-1,z,WTR); setV(x,y-2,z,SND); } }
function lots(){ const y=G;
  for(const k in LOTS){ const L=LOTS[k];
    for(let x=L.x0-1;x<=L.x1+1;x++) for(let z=L.z0-1;z<=L.z1+1;z++){ setV(x,y,z,GRS); for(let yy=y+1;yy<=y+6;yy++) setV(x,yy,z,AIR); }
    for(const [x,z] of L.cnt){ setV(x,y,z,GRS); for(let yy=y+1;yy<=y+4;yy++) setV(x,yy,z,AIR); setV(x,y+1,z,BLD); } } }
function ranchClear(){ const rects=[...Object.values(RANCH.pens),RANCH.pond,...Object.values(LOTS)];
  for(const r of rects) for(let x=r.x0-2;x<=r.x1+2;x++) for(let z=r.z0-2;z<=r.z1+2;z++){ for(let yy=G+1;yy<=G+3;yy++) W.deco.delete(I(x,yy,z)); const i=I(x,G,z); if(vox[i]===SPK){ vox[i]=GRS; W.sparkOrig.delete(i); } } }

/* ---------- jungle temple: stepped mossy stone, sealed by a cracked door, a chest inside ---------- */
function temple(){ const [tx,tz]=TEMPLE; let y0=0; for(let dx=-6;dx<=6;dx++) for(let dz=-6;dz<=6;dz++) y0=Math.max(y0,hmap[C(tx+dx,tz+dz)]);
  y0=Math.min(y0,G+6); W.temple={x:tx,z:tz,y:y0};
  for(let dx=-8;dx<=8;dx++) for(let dz=-8;dz<=8;dz++){ const x=tx+dx, z=tz+dz, c=C(x,z), h=hmap[c]; if(h<0) continue;
    for(let y=h+1;y<=y0;y++) setV(x,y,z,y===y0?GRS:DRT); for(let y=y0+1;y<=h;y++) setV(x,y,z,AIR); if(Math.max(Math.abs(dx),Math.abs(dz))<=7){ setV(x,y0,z,GRS); hmap[c]=y0; } }
  for(let dx=-5;dx<=5;dx++) for(let dz=-5;dz<=5;dz++){ const x=tx+dx, z=tz+dz, wall=Math.abs(dx)===5||Math.abs(dz)===5; setV(x,y0,z,MOS);
    for(let y=y0+1;y<=y0+5;y++) setV(x,y,z, wall || (Math.abs(dx)===2 && Math.abs(dz)===2) ? MOS : AIR);
    setV(x,y0+6,z,MOS); if(Math.abs(dx)<=3 && Math.abs(dz)<=3) setV(x,y0+7,z,MOS); if(Math.abs(dx)<=1 && Math.abs(dz)<=1) setV(x,y0+8,z,MOS); }
  for(let dz=-1;dz<=1;dz++) for(let y=y0+1;y<=y0+3;y++) setV(tx-5,y,tz+dz,CRK);    // sealed door on the west wall
  setV(tx+5,y0+3,tz-3,LMP); setV(tx+5,y0+3,tz+3,LMP);
  setV(tx+3,y0+1,tz,CHS); W.chests.push({x:tx+3,y:y0+1,z:tz,hint:'Trong Đền Cổ ở Rừng Rậm, sau cánh cửa đá nứt'}); }

/* ---------- paths from home to each region, with plank bridges over the river ---------- */
function paths(){ const [hx,hz]=HOME;
  const lines=[ [[hx-6,hz-5],[hx-6,hz+2],[hx-20,hz+4],[70,124],[54,108],[FOREST[0]+4,FOREST[1]+2]],
    [[hx-6,hz+2],[hx+10,hz+3],[118,120],[132,104],[TEMPLE[0]-9,TEMPLE[1]+1]],
    [[hx-6,hz+2],[hx-1,hz-4],[96,110],[97,96],W.caveMouth],
    [[hx+10,hz+3],[118,142],[LAKE[0]-14,LAKE[1]-1]],
    [[hx+4,hz-3],[hx+7,hz-5]], [[hx-7,hz+3],[hx-11,hz+6]], [[hx-6,hz-4],[hx-10,hz-2]] ];
  for(const L of lines) for(let i=0;i<L.length-1;i++){ const a=L[i], b=L[i+1], n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*2);
    for(let s=0;s<=n;s++){ const t=s/n, px=a[0]+(b[0]-a[0])*t+(fbm(a[0]+s*.2,a[1],21,2)-.5)*1.4*Math.sin(t*Math.PI), pz=a[1]+(b[1]-a[1])*t;
      for(let dx=-1;dx<=1;dx++) for(let dz=-1;dz<=1;dz++){ if(Math.hypot(dx,dz)>1.25) continue; const x=Math.round(px+dx), z=Math.round(pz+dz); if(!inB(x,0,z)) continue;
        const c=C(x,z), h=hmap[c]; if(h<0) continue;
        if(wtop[c]>=0){ setV(x,wtop[c],z,PLK); continue; }
        const t0=vox[I(x,h,z)]; if(t0===GRS || t0===SND) vox[I(x,h,z)]=PTH; } } } }

/* ---------- golden chests: temple, crystal cave, highest peak, lake islet, forest ring ---------- */
function chestsAndPeaks(){
  const e=W.caveEnd; let cy=Math.floor(e[1]); const cx=Math.floor(e[0]), cz=Math.floor(e[2]);
  while(cy>2 && !BL[get(cx,cy-1,cz)].solid) cy--; while(get(cx,cy,cz)!==AIR && cy<SY-2) cy++; if(!BL[get(cx,cy-1,cz)].solid) setV(cx,cy-1,cz,DRK);
  setV(cx,cy,cz,CHS); W.chests.push({x:cx,y:cy,z:cz,hint:'Cuối Hang Pha Lê, sâu trong lòng núi'});
  let best=-1,bx=0,bz=0; for(let z=4;z<90;z++) for(let x=40;x<152;x++){ const h=hmap[C(x,z)]; if(h>best && lineDist(x,z,RIVER)>6){ best=h; bx=x; bz=z; } }
  setV(bx,best+1,bz,CHS); W.peak=[bx,best,bz]; W.chests.push({x:bx,y:best+1,z:bz,hint:'Trên đỉnh cao nhất của Dãy Núi Tuyết'});
  const [lx,lz]=LAKE; for(let dx=-2;dx<=2;dx++) for(let dz=-2;dz<=2;dz++) if(Math.hypot(dx,dz)<2.4){ const x=lx+dx,z=lz+dz; setV(x,G,z,SND); setV(x,G-1,z,SND); }
  setV(lx,G+1,lz,CHS); W.chests.push({x:lx,y:G+1,z:lz,hint:'Trên đảo nhỏ giữa Hồ Gương'});
  const [fx,fz]=FOREST, fy=hmap[C(fx,fz)]; setV(fx,fy+1,fz,CHS); W.chests.push({x:fx,y:fy+1,z:fz,hint:'Giữa vòng hoa trong Rừng Sồi Gió'});
  for(let a=0;a<12;a++){ const x=Math.round(fx+Math.cos(a/12*6.283)*3), z=Math.round(fz+Math.sin(a/12*6.283)*3); const h=hmap[C(x,z)]; if(h>=0 && get(x,h,z)===GRS) W.deco.set(I(x,h+1,z),1); } }

/* ---------- trees: round oaks, tall jungle trees, cone pines on the mountain foot ---------- */
function addTree(kind,x,y,z,rand){ const tr={id:W.trees.length,kind,x,z,y,cells:[]}; const put=(a,b,c,t)=>{ if(!inB(a,b,c)) return; const i=I(a,b,c); if(vox[i]!==AIR) return; vox[i]=t; tr.cells.push(i,t); W.treeOf.set(i,tr.id); };
  if(kind===0){ const h=3+Math.floor(rand()*2.5), r=2+rand()*.7; for(let k=1;k<=h;k++) put(x,y+k,z,LOG);
    for(let dy=-1;dy<=2;dy++) for(let dx=-3;dx<=3;dx++) for(let dz=-3;dz<=3;dz++) if(dx*dx+dz*dz+(dy*1.35)**2<=r*r+.3 && hash(x+dx,y+dy,z+dz)>.06) put(x+dx,y+h+dy+1,z+dz,LEF); }
  else if(kind===1){ const h=6+Math.floor(rand()*4); for(let k=1;k<=h;k++) put(x,y+k,z,JLG);
    for(const [dy,r] of [[0,3.3],[1,2.4],[2,1.2],[-3,1.8]]) for(let dx=-4;dx<=4;dx++) for(let dz=-4;dz<=4;dz++) if(dx*dx+dz*dz<=r*r && hash(x+dx,y+dy*3,z+dz)>.08) put(x+dx,y+h+dy,z+dz,JLF); }
  else if(kind===2){ const h=3+Math.floor(rand()*2); for(let k=1;k<=h;k++) put(x,y+k,z,LOG);
    for(let k=0;k<=h+1;k++){ const r=Math.max(.4,(h+2-k)*.62); for(let dx=-3;dx<=3;dx++) for(let dz=-3;dz<=3;dz++) if(dx*dx+dz*dz<=r*r) put(x+dx,y+2+k,z+dz,PLF); } put(x,y+h+4,z,PLF); }
  else if(kind===3){ const h=2+Math.floor(rand()*2.5); for(let k=1;k<=h;k++) put(x,y+k,z,CAC);
    if(h>=3){ const s=rand()<.5?1:-1, ay=y+2; put(x+s,ay,z,CAC); put(x+s,ay+1,z,CAC); if(rand()<.5){ put(x,ay+1,z-s,CAC); put(x,ay+2,z-s,CAC); } } }
  else if(kind===4){ const h=5+Math.floor(rand()*3); for(let k=1;k<=h;k++) put(x,y+k,z,PLM); const t=y+h+1; put(x,t,z,PLL);
    for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]){ put(x+a,t,z+b,PLL); if(a && b) continue; put(x+2*a,t,z+2*b,PLL); put(x+3*a,t-1,z+3*b,PLL); } }
  if(tr.cells.length) W.trees.push(tr); else return; }
function trees(){ const rand=rng(777), [tx,tz]=TEMPLE, [fx,fz]=FOREST;
  for(let gz=2;gz<SZ-2;gz+=4) for(let gx=2;gx<SX-2;gx+=4){ const x=gx+Math.floor(hash(gx,1,gz)*3), z=gz+Math.floor(hash(gx,2,gz)*3), c=C(x,z), h=hmap[c]; if(h<0) continue;
    const b=biome[c], r=hash(gx,3,gz); if(vox[I(x,h,z)]!==GRS) continue;
    let near=false; for(let dx=-2;dx<=2 && !near;dx++) for(let dz=-2;dz<=2;dz++){ const t=get(x+dx,h,z+dz), t2=get(x+dx,h-1,z+dz); if(t===PTH || t===FRM || t===SND || t2===WTR || get(x+dx,h+1,z+dz)===BAR){ near=true; break; } }
    if(near || Math.hypot(x-tx,z-tz)<10 || Math.hypot(x-fx,z-fz)<5 || Math.hypot(x-HOME[0],z-HOME[1])<15) continue;
    const d=Math.hypot(x-96,z-96), edge=84+(fbm(x/26,z/26,7,3)-.5)*18-d; if(edge<3) continue;
    if(b===2 && r<.62) addTree(0,x,h,z,rand);
    else if(b===3 && r<.8) addTree(1,x,h,z,rand);
    else if(b===4 && h-G<12 && r<.38) addTree(2,x,h,z,rand);
    else if(b===1 && r<.09) addTree(0,x,h,z,rand); } }

/* ---------- small plants: flowers, grass tufts, mushrooms, ferns (decoration, no collision) ---------- */
function decorate(){ for(let z=0;z<SZ;z++) for(let x=0;x<SX;x++){ const c=C(x,z), h=hmap[c]; if(h<0) continue; if(vox[I(x,h,z)]!==GRS || get(x,h+1,z)!==AIR) continue;
  const r=hash(x,91,z), b=biome[c]; let t=0;
  if(b===1){ if(r<.05) t=1; else if(r<.14) t=2; } else if(b===2){ if(r<.03) t=1; else if(r<.1) t=2; else if(r<.115) t=3; }
  else if(b===3){ if(r<.15) t=4; else if(r<.165) t=1; } else if(b===4){ if(r<.05) t=2; }
  if(t) W.deco.set(I(x,h+1,z),t); } }

/* ---------- sparkle spots: dig them up for treasure ---------- */
function sparkleOK(x,y,z){ const t=get(x,y,z); return (t===GRS || t===SND || t===STN || t===DRK || t===RS1 || t===RS2) && get(x,y+1,z)===AIR && get(x,y+2,z)===AIR && !W.deco.has(I(x,y+1,z)); }
function makeSparkle(x,y,z){ const i=I(x,y,z); W.sparkOrig.set(i,vox[i]); vox[i]=SPK; }
function sparkles(){ const rand=rng(99); let n=0;
  for(let k=0;k<4000 && n<26;k++){ const x=Math.floor(rand()*SX), z=Math.floor(rand()*SZ), h=hmap[C(x,z)]; if(h<0 || Math.hypot(x-HOME[0],z-HOME[1])<12) continue; if(sparkleOK(x,h,z)){ makeSparkle(x,h,z); n++; } }
  for(let k=0;k<W.cave.length && n<33;k+=11){ const p=W.cave[k], x=Math.floor(p[0]), z=Math.floor(p[2]); let y=Math.floor(p[1]); while(y>0 && get(x,y,z)===AIR) y--; if(sparkleOK(x,y,z)){ makeSparkle(x,y,z); n++; } } }
function randomSparkle(rand){ for(let k=0;k<500;k++){ const x=Math.floor(rand()*SX), z=Math.floor(rand()*SZ), c=C(x,z), y=topH[c]; if(y<0 || biome[c]===0 || Math.hypot(x-HOME[0],z-HOME[1])<12) continue; if(allH[c]!==y) continue; if(sparkleOK(x,y,z)){ makeSparkle(x,y,z); return I(x,y,z); } } return -1; }

/* ---------- meshing: one chunk = 16×16 columns; flat colours × soft ambient occlusion × cave darkness ---------- */
const FACES=[ {n:[1,0,0],u:[0,0,-1],v:[0,1,0]}, {n:[-1,0,0],u:[0,0,1],v:[0,1,0]}, {n:[0,1,0],u:[1,0,0],v:[0,0,-1]},
              {n:[0,-1,0],u:[1,0,0],v:[0,0,1]}, {n:[0,0,1],u:[1,0,0],v:[0,1,0]}, {n:[0,0,-1],u:[-1,0,0],v:[0,1,0]} ];
const CORN=[[-1,-1],[1,-1],[1,1],[-1,1]], AOV=[.5,.67,.84,1];
const WATER_TOP=['#45c3d0','#3db8c8','#52ccd8'];
const occ=(x,y,z)=>{ const t=get(x,y,z); return t!==0 && BL[t].opaque; };
function sky(x,y,z){ if(x<0||z<0||x>=SX||z>=SZ) return 1; const c=C(x,z), top=topH[c]; if(top<0 || y>top) return 1; if(y<botH[c]) return .8; return Math.max(.24,1-(top-y)*.085); }
function mkBuf(){ return {p:[],n:[],c:[],i:[]}; }
function quad(B,x,y,z,F,sv0,sv1,col,ao,k,lift){ const n=F.n, u=F.u, w=F.v, o=B.p.length/3, br=[];
  for(const [su,sv] of [[-1,sv0],[1,sv0],[1,sv1],[-1,sv1]]){ const a=(su+1)/2, b=(sv+1)/2, l=(ao[0]*(1-a)+ao[1]*a)*(1-b)+(ao[3]*(1-a)+ao[2]*a)*b, cc=l*k; br.push(l);
    let py=y+.5+(n[1]+su*u[1]+sv*w[1])/2; if(lift && py>y+.9) py-=lift;
    B.p.push(x+.5+(n[0]+su*u[0]+sv*w[0])/2, py, z+.5+(n[2]+su*u[2]+sv*w[2])/2); B.n.push(n[0],n[1],n[2]); B.c.push(col[0]*cc,col[1]*cc,col[2]*cc); }
  if(br[0]+br[2]>br[1]+br[3]) B.i.push(o,o+1,o+2,o,o+2,o+3); else B.i.push(o+1,o+2,o+3,o+1,o+3,o); }
function pack(B){ return {p:new Float32Array(B.p),n:new Float32Array(B.n),c:new Float32Array(B.c),i:new Uint32Array(B.i)}; }
/* leaves near Momo: every leaf face becomes a 5×5 grid of 1/5-size blocks that stick out or sink in */
const MS=.2;
function mvert(B,c,F,s,t,h,col,l){ const n=F.n,u=F.u,v=F.v, o=.5+h*MS; B.p.push(c[0]+n[0]*o+u[0]*s+v[0]*t,c[1]+n[1]*o+u[1]*s+v[1]*t,c[2]+n[2]*o+u[2]*s+v[2]*t); B.c.push(col[0]*l,col[1]*l,col[2]*l); }
function mquad(B,c,F,nn,pts,col,ls){ const o=B.p.length/3; for(let k=0;k<4;k++){ mvert(B,c,F,pts[k][0],pts[k][1],pts[k][2],col,ls[k]); B.n.push(nn[0],nn[1],nn[2]); }
  if(ls[0]+ls[2]>ls[1]+ls[3]) B.i.push(o,o+1,o+2,o,o+2,o+3); else B.i.push(o+1,o+2,o+3,o+1,o+3,o); }
function microFace(B,x,y,z,f,F,ao,k,base){ const c=[x+.5,y+.5,z+.5], H=[], lit=(s,t)=>{ const a=s+.5, b=t+.5; return ((ao[0]*(1-a)+ao[1]*a)*(1-b)+(ao[3]*(1-a)+ao[2]*a)*b)*k; };
  for(let i=0;i<5;i++){ H.push([]); for(let j=0;j<5;j++){ const r=hash(x*5+i,y*5+j+f*977,z*5+f), edge=i===0||j===0||i===4||j===4; H[i].push(r<(edge?.2:.16)?1:(!edge && r<.27)?-1:0); } }
  const SH={1:1.13,0:1,'-1':.78}, seen=[...Array(5)].map(()=>[0,0,0,0,0]), sv=i=>-.5+i*MS;
  for(let i=0;i<5;i++) for(let j=0;j<5;j++){ if(seen[i][j]) continue; const h=H[i][j]; let w=1; while(i+w<5 && !seen[i+w][j] && H[i+w][j]===h) w++;
    let d=1; outer: while(j+d<5){ for(let q=i;q<i+w;q++) if(seen[q][j+d] || H[q][j+d]!==h) break outer; d++; }
    for(let a=i;a<i+w;a++) for(let b=j;b<j+d;b++) seen[a][b]=1;
    const s0=sv(i), s1=sv(i+w), t0=sv(j), t1=sv(j+d), col=[base[0]*SH[h],base[1]*SH[h],base[2]*SH[h]];
    mquad(B,c,F,F.n,[[s0,t0,h],[s1,t0,h],[s1,t1,h],[s0,t1,h]],col,[lit(s0,t0),lit(s1,t0),lit(s1,t1),lit(s0,t1)]); }
  const nu=F.u, nv=F.v, mu=[-nu[0],-nu[1],-nu[2]], mv=[-nv[0],-nv[1],-nv[2]];
  for(let i=0;i<5;i++) for(let j=0;j<5;j++){ const h=H[i][j], s0=sv(i), s1=sv(i+1), t0=sv(j), t1=sv(j+1), col=[base[0]*.84,base[1]*.84,base[2]*.84], L=lit((s0+s1)/2,(t0+t1)/2)*(h<0?.8:1), ls=[L,L,L,L];
    const hu=i<4?H[i+1][j]:0, hd=i>0?H[i-1][j]:0, hr=j<4?H[i][j+1]:0, hl=j>0?H[i][j-1]:0;
    if(h>hu) mquad(B,c,F,nu,[[s1,t0,hu],[s1,t1,hu],[s1,t1,h],[s1,t0,h]],col,ls);
    if(h>hd) mquad(B,c,F,mu,[[s0,t1,hd],[s0,t0,hd],[s0,t0,h],[s0,t1,h]],col,ls);
    if(h>hr) mquad(B,c,F,nv,[[s1,t1,hr],[s0,t1,hr],[s0,t1,h],[s1,t1,h]],col,ls);
    if(h>hl) mquad(B,c,F,mv,[[s0,t0,hl],[s1,t0,hl],[s1,t0,h],[s0,t0,h]],col,ls); } }
function meshChunk(cx,cz,micro){ const O=mkBuf(), Gl=mkBuf(), Wt=mkBuf(), x0=cx*CS, z0=cz*CS; let y0=SY, y1=-1;
  for(let z=z0;z<z0+CS;z++) for(let x=x0;x<x0+CS;x++){ const c=C(x,z); if(allH[c]>y1) y1=allH[c]; if(botH[c]<y0) y0=botH[c]; }
  y0=Math.max(0,y0-1);
  for(let y=y0;y<=y1;y++) for(let z=z0;z<z0+CS;z++) for(let x=x0;x<x0+CS;x++){ const t=vox[(y*SZ+z)*SX+x]; if(!t) continue; const d=BL[t];
    if(d.invisible) continue;
    if(d.water){ for(let f=0;f<6;f++){ if(f===3) continue; const F=FACES[f], ax=x+F.n[0], ay=y+F.n[1], az=z+F.n[2], nb=get(ax,ay,az); if(nb===WTR || (nb && BL[nb].opaque)) continue;
        if(f!==2 && nb!==AIR) continue; quad(Wt,x,y,z,F,-1,1,pickC(WATER_TOP,x,0,z),[1,1,1,1],1,get(x,y+1,z)===WTR?0:.14); } continue; }
    for(let f=0;f<6;f++){ const F=FACES[f], n=F.n, u=F.u, w=F.v, ax=x+n[0], ay=y+n[1], az=z+n[2], nb=get(ax,ay,az); if(nb && BL[nb].opaque) continue;
      const ao=CORN.map(([su,sv])=>{ const s1=occ(ax+su*u[0],ay+su*u[1],az+su*u[2]), s2=occ(ax+sv*w[0],ay+sv*w[1],az+sv*w[2]), cr=occ(ax+su*u[0]+sv*w[0],ay+su*u[1]+sv*w[1],az+su*u[2]+sv*w[2]); return AOV[(s1&&s2)?0:3-s1-s2-cr]; });
      const B=d.glow?Gl:O, k=d.glow?1:sky(ax,ay,az);
      if(f===2) quad(B,x,y,z,F,-1,1,pickC(d.top,x,y,z),ao,k);
      else if(f===3) quad(B,x,y,z,F,-1,1,pickC(d.bottom,x,y,z),ao,k);
      else if(d.band){ quad(B,x,y,z,F,-1,.56,pickC(d.side,x,y,z),ao,k); quad(B,x,y,z,F,.56,1,pickC(d.band,x,y,z),ao,k); }
      else quad(B,x,y,z,F,-1,1,pickC(d.side,x,y,z),ao,k); } }
  return {o:pack(O),g:pack(Gl),w:pack(Wt)}; }

/* ---------- physics helpers ---------- */
const solidAt=(x,y,z)=>{ const t=get(x,y,z); return t!==0 && BL[t].solid; };
function boxHit(px,py,pz,hw,h){ const e=1e-4;
  for(let y=Math.floor(py+e);y<=Math.floor(py+h-e);y++) for(let z=Math.floor(pz-hw+e);z<=Math.floor(pz+hw-e);z++) for(let x=Math.floor(px-hw+e);x<=Math.floor(px+hw-e);x++) if(solidAt(x,y,z)) return true;
  return false; }
function boxWater(px,py,pz){ return get(Math.floor(px),Math.floor(py+.5),Math.floor(pz))===WTR; }
/* voxel ray walk (Amanatides & Woo): first cell that `hit(t)` accepts */
function voxRay(ox,oy,oz,dx,dy,dz,maxD,hit){ let x=Math.floor(ox), y=Math.floor(oy), z=Math.floor(oz);
  const sx=Math.sign(dx), sy=Math.sign(dy), sz=Math.sign(dz), tdx=Math.abs(1/dx), tdy=Math.abs(1/dy), tdz=Math.abs(1/dz);
  let tx=dx?((sx>0?x+1-ox:ox-x)*tdx):Infinity, ty=dy?((sy>0?y+1-oy:oy-y)*tdy):Infinity, tz=dz?((sz>0?z+1-oz:oz-z)*tdz):Infinity, t=0, nx=0, ny=0, nz=0;
  for(let k=0;k<400 && t<=maxD;k++){ const id=get(x,y,z); if(hit(id,x,y,z)) return {x,y,z,nx,ny,nz,t,id};
    if(tx<ty && tx<tz){ x+=sx; t=tx; tx+=tdx; nx=-sx; ny=0; nz=0; } else if(ty<tz){ y+=sy; t=ty; ty+=tdy; nx=0; ny=-sy; nz=0; } else { z+=sz; t=tz; tz+=tdz; nx=0; ny=0; nz=-sz; } }
  return null; }

/* ---------- far terrain: one coarse 2×2-block layer per chunk, drawn where real chunks are not ---------- */
const LS=2, LGX=SX/LS, LGZ=SZ/LS, lodTop=new Int16Array(LGX*LGZ).fill(-1), lodBot=new Int16Array(LGX*LGZ), lodId=new Uint8Array(LGX*LGZ);
function lodCell(gx,gz){ let top=-1,bot=SY,id=0; for(let dz=0;dz<LS;dz++) for(let dx=0;dx<LS;dx++){ const x=gx*LS+dx, z=gz*LS+dz, c=C(x,z), a=allH[c]; if(a<0) continue; if(a>top){ top=a; id=vox[I(x,a,z)]; } if(botH[c]<bot) bot=botH[c]; }
  const k=gz*LGX+gx; lodTop[k]=top; lodBot[k]=Math.min(bot,top); lodId[k]=id; }
function lodAll(){ for(let gz=0;gz<LGZ;gz++) for(let gx=0;gx<LGX;gx++) lodCell(gx,gz); }
function lface(B,o,u,v,n,col){ const b=B.p.length/3; for(const [a,c] of [[0,0],[1,0],[1,1],[0,1]]){ B.p.push(o[0]+u[0]*a+v[0]*c,o[1]+u[1]*a+v[1]*c,o[2]+u[2]*a+v[2]*c); B.n.push(n[0],n[1],n[2]); B.c.push(col[0],col[1],col[2]); } B.i.push(b,b+1,b+2,b,b+2,b+3); }
function meshLOD(cx,cz){ const B=mkBuf(), n=CS/LS;
  for(let gz=cz*n;gz<cz*n+n;gz++) for(let gx=cx*n;gx<cx*n+n;gx++){ const k=gz*LGX+gx, top=lodTop[k]; if(top<0) continue; const d=BL[lodId[k]];
    const tc=d.water?lin(WATER_TOP[0]):pickC(d.top||STONE,gx,0,gz), sb=d.water?tc:pickC(d.side||STONE,gx,1,gz), sc=[sb[0]*.86,sb[1]*.86,sb[2]*.86];
    const x0=gx*LS, z0=gz*LS, y=top+1-(d.water?.14:0);
    lface(B,[x0,y,z0],[0,0,LS],[LS,0,0],[0,1,0],tc);
    for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){ const nx=gx+dx, nz=gz+dz, nt=(nx<0||nz<0||nx>=LGX||nz>=LGZ)?-1:lodTop[nz*LGX+nx]; if(nt>=top) continue;
      const yb=nt>=0?nt+1:lodBot[k], h=y-yb; if(h<=0) continue;
      if(dx===1) lface(B,[x0+LS,yb,z0],[0,h,0],[0,0,LS],[1,0,0],sc); else if(dx===-1) lface(B,[x0,yb,z0],[0,0,LS],[0,h,0],[-1,0,0],sc);
      else if(dz===1) lface(B,[x0,yb,z0+LS],[LS,0,0],[0,h,0],[0,0,1],sc); else lface(B,[x0,yb,z0],[0,h,0],[LS,0,0],[0,0,-1],sc); } }
  return pack(B); }

/* ================= Đảo Cát Hoàng Hôn: oasis, red striped canyon, dunes and a sun-stone pyramid ================= */
const D_OASIS=[96,118], D_CANYON=[64,74], D_DUNE=[132,98], D_PYR=[134,84], D_LR=10;
const layer=y=>[RS1,RS2,RS1,RS3][((y>>1)%4+4)%4];
function generateDesert(){ resetWorld(); const rand=rng(9191);
  for(let z=0;z<SZ;z++) for(let x=0;x<SX;x++){ const c=C(x,z), d=Math.hypot(x-96,z-96), edge=68+(fbm(x/22,z/22,41,3)-.5)*16-d; if(edge<0) continue;
    const n1=(fbm(x/16,z/16,45,3)-.5)*12, dO=Math.hypot(x-D_OASIS[0],z-D_OASIS[1]), dC=Math.hypot(x-D_CANYON[0],z-D_CANYON[1]), dD=Math.hypot(x-D_DUNE[0],z-D_DUNE[1]), dP=Math.hypot(x-D_PYR[0],z-D_PYR[1]);
    const sc=[dO*1.5+n1,dC*.9-n1*.6,dD+n1*.5]; let b=0; for(let k=1;k<3;k++) if(sc[k]<sc[b]) b=k; biome[c]=8+b;
    const rip=Math.sin((x*.8+z*.45)/5.5+fbm(x/30,z/30,47,3)*5)*.5+.5, dune=G+1+rip*3.2+(fbm(x/24,z/24,49,3)-.5)*5;
    const m=fbm(x/20,z/20,51,4), wC=sstep(58,20,dC), mesa=m>.46?G+8+Math.min(13,Math.floor((m-.46)*55)):G+1+Math.floor(fbm(x/9,z/9,53,2)*2);
    let h=dune*(1-wC)+mesa*wC; mInf[c]=wC; if(wC>.55 && m>.46) h=mesa;
    h=G+(h-G)*sstep(13,22,dO); if(dP<12) h=G+(h-G)*sstep(9,12,dP);
    if(edge<5) h-=(5-edge)*.55; h=Math.max(G-3,Math.round(h));
    if(dO<D_LR){ wtop[c]=G-1; h=G-1-Math.max(1,Math.round(2.8*sstep(D_LR,2,dO))); sandy[c]=1; }
    hmap[c]=h; }
  for(let z=0;z<SZ;z++) for(let x=0;x<SX;x++){ const c=C(x,z), h=hmap[c]; if(h<0) continue;
    const d=Math.hypot(x-96,z-96), edge=68+(fbm(x/22,z/22,41,3)-.5)*16-d, bot=Math.max(2,Math.round(G-4-Math.min(32,edge*.65+fbm(x/12,z/12,57,3)*6)));
    const dO=Math.hypot(x-D_OASIS[0],z-D_OASIS[1]), canyon=mInf[c]>.4;
    const top = wtop[c]>=0 ? SND : dO<D_LR+5 ? GRS : canyon ? (h>=G+8 ? RS2 : h<=G+2 ? SND : layer(h)) : SND;
    for(let y=bot;y<=h;y++){ let t;
      if(y===h) t=top; else if(top===GRS && y>=h-2) t=DRT; else if(top===SND && y>=h-3) t=SND; else t = canyon||y>=G-2 ? layer(y) : RS3;
      vox[I(x,y,z)]=t; }
    if(wtop[c]>=0) for(let y=h+1;y<=wtop[c];y++) vox[I(x,y,z)]=WTR; }
  /* gold and copper in the striped canyon walls */
  for(let z=1;z<SZ-1;z++) for(let x=1;x<SX-1;x++){ const c=C(x,z), h=hmap[c]; if(h<0 || mInf[c]<.3) continue;
    for(let y=Math.max(0,h-12);y<h;y++){ const i=I(x,y,z), t=vox[i]; if(t!==RS1 && t!==RS2 && t!==RS3) continue;
      if(get(x+1,y,z)!==AIR && get(x-1,y,z)!==AIR && get(x,y,z+1)!==AIR && get(x,y,z-1)!==AIR) continue;
      const r=hash(x,y*5,z); if(r<.024) vox[i]=GLD; else if(r<.045) vox[i]=CPR; } }
  /* the pyramid: stepped sandstone, a one-block corridor sealed by a sun door, a chamber with a golden chest */
  const [px,pz]=D_PYR, y0=hmap[C(px,pz)]; W.pyr={x:px,z:pz,y:y0};
  for(let dx=-9;dx<=9;dx++) for(let dz=-9;dz<=9;dz++){ const x=px+dx,z=pz+dz; for(let y=y0+1;y<y0+12;y++) setV(x,y,z,AIR); if(Math.max(Math.abs(dx),Math.abs(dz))<=8) setV(x,y0,z,SST); }
  for(let k=0;k<8;k++){ const r=7-k; for(let dx=-r;dx<=r;dx++) for(let dz=-r;dz<=r;dz++) setV(px+dx,y0+1+k,pz+dz,SST); }
  for(let dx=-2;dx<=2;dx++) for(let dz=-2;dz<=2;dz++) for(let y=y0+1;y<=y0+3;y++) setV(px+dx,y,pz+dz,AIR);
  for(let dx=-5;dx<=-3;dx++) for(let y=y0+1;y<=y0+2;y++) setV(px+dx,y,pz,AIR);
  W.pyrDoor=[[px-7,y0+1,pz],[px-6,y0+1,pz],[px-6,y0+2,pz]]; for(const [x,y,z] of W.pyrDoor) setV(x,y,z,SDR);
  setV(px+3,y0+2,pz-2,LMP); setV(px+3,y0+2,pz+2,LMP); setV(px-3,y0+3,pz-2,LMP); setV(px-3,y0+3,pz+2,LMP);
  setV(px+2,y0+1,pz,CHS); W.chests.push({x:px+2,y:y0+1,z:pz,hint:'Trong Kim Tự Tháp Cát. Cửa chỉ mở khi cả 3 đá mặt trời trên đảo cùng sáng'});
  /* highest mesa: golden chest; another mesa, the oasis shore and a dune crest: sun stones */
  let best=-1,bx=0,bz=0; for(let z=0;z<SZ;z++) for(let x=0;x<SX;x++){ const c=C(x,z); if(biome[c]===9 && hmap[c]>best && vox[I(x,hmap[c],z)]===RS2){ best=hmap[c]; bx=x; bz=z; } }
  setV(bx,best+1,bz,CHS); W.chests.push({x:bx,y:best+1,z:bz,hint:'Trên mặt bàn đá cao nhất ở Hẻm Núi Đỏ'});
  const sunAt=(x,z)=>{ const y=hmap[C(x,z)]+1; setV(x,y,z,SUN); W.suns.push([x,y,z]); };
  let b2=-1,sx=0,sz=0; for(let z=0;z<SZ;z++) for(let x=0;x<SX;x++){ const c=C(x,z); if(biome[c]===9 && hmap[c]>b2 && Math.hypot(x-bx,z-bz)>16 && vox[I(x,hmap[c],z)]===RS2){ b2=hmap[c]; sx=x; sz=z; } }
  if(b2>0) sunAt(sx,sz);
  sunAt(D_OASIS[0]+D_LR+2,D_OASIS[1]-2);
  let b3=-1; sx=0; sz=0; for(let z=0;z<SZ;z++) for(let x=0;x<SX;x++){ const c=C(x,z); if(biome[c]===10 && hmap[c]>b3 && Math.hypot(x-px,z-pz)>14 && vox[I(x,hmap[c],z)]===SND){ b3=hmap[c]; sx=x; sz=z; } }
  if(b3>0) sunAt(sx,sz);
  /* balloon dock south of the oasis */
  const dx0=D_OASIS[0]-1, dz0=D_OASIS[1]+D_LR+6, dy=hmap[C(dx0+1,dz0+1)];
  for(let x=dx0;x<dx0+3;x++) for(let z=dz0;z<dz0+3;z++){ for(let y=dy+1;y<dy+8;y++) setV(x,y,z,AIR); setV(x,dy,z,PLK); for(let y=dy+1;y<=dy+2;y++) setV(x,y,z,BLN); }
  W.dock={x:dx0,y:dy+1,z:dz0}; W.spawn=[dx0+1.5,dy+1,dz0-1.5];
  /* palms round the oasis, cacti on dunes and canyon floors */
  for(let gz=2;gz<SZ-2;gz+=3) for(let gx=2;gx<SX-2;gx+=3){ const x=gx+Math.floor(hash(gx,61,gz)*2), z=gz+Math.floor(hash(gx,62,gz)*2), c=C(x,z), h=hmap[c]; if(h<0) continue;
    const t=vox[I(x,h,z)], dO=Math.hypot(x-D_OASIS[0],z-D_OASIS[1]), r=hash(gx,63,gz);
    if(Math.hypot(x-px,z-pz)<12 || Math.hypot(x-dx0-1,z-dz0-1)<5 || get(x,h+1,z)!==AIR) continue;
    if(t===GRS && dO>=D_LR+1 && r<.5) addTree(4,x,h,z,rand);
    else if(t===SND && dO>D_LR+4 && (gx+gz)%2===0 && r<(biome[c]===10?.16:.12)) addTree(3,x,h,z,rand); }
  for(let z=0;z<SZ;z++) for(let x=0;x<SX;x++){ const c=C(x,z), h=hmap[c]; if(h<0 || get(x,h+1,z)!==AIR) continue; const t=vox[I(x,h,z)], r=hash(x,93,z);
    if(t===GRS){ if(r<.14) W.deco.set(I(x,h+1,z),2); else if(r<.2) W.deco.set(I(x,h+1,z),11); }
    else if((t===SND || t===RS2) && wtop[c]<0 && r<.04) W.deco.set(I(x,h+1,z),10); }
  let n=0; for(let k=0;k<4000 && n<22;k++){ const x=Math.floor(rand()*SX), z=Math.floor(rand()*SZ), h=hmap[C(x,z)]; if(h<0 || Math.hypot(x-dx0,z-dz0)<10) continue; if(sparkleOK(x,h,z)){ makeSparkle(x,h,z); n++; } }
  for(let z=0;z<SZ;z++) for(let x=0;x<SX;x++) recalcCol(x,z); lodAll(); }
const ISLANDS={home:{n:'Đảo Nhà',gen:generate,c:'#6fa84c',desc:'Nhà, ruộng, rừng, núi tuyết, hang pha lê và đền cổ'},desert:{n:'Đảo Cát Hoàng Hôn',gen:generateDesert,c:'#e2845a',desc:'Ốc đảo, hẻm núi đỏ có quặng vàng, đồi cát và kim tự tháp'}};
