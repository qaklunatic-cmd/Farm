
/* ================= farming: crops from the Rùa Mây farm, grown on dark farm tiles ================= */
/* high:1 = tall plant, harvested standing up (reaching clip); the others are picked low, bending down. re = seconds for a perennial (apple tree) to fruit again after harvest */
const CROP={wheat:{n:'Lúa mì',cost:3,t:180},corn:{n:'Ngô',cost:5,t:240,high:1},carrot:{n:'Cà rốt',cost:8,t:300},soy:{n:'Đậu nành',cost:10,t:360},tomato:{n:'Cà chua',cost:12,t:390,high:1},pumpkin:{n:'Bí ngô',cost:15,t:420},straw:{n:'Dâu tây',cost:20,t:480},apple:{n:'Táo',cost:45,t:600,high:1,y:3,re:300}};
const WITHER=2*3600*1000;
const ITEM={
  wheat:{n:'Lúa mì',p:7,c:'#e2b93b',g:0}, corn:{n:'Ngô',p:11,c:'#f2c94c',g:0}, carrot:{n:'Cà rốt',p:16,c:'#f08a2c',g:0}, soy:{n:'Đậu nành',p:20,c:'#9bc45a',g:0}, tomato:{n:'Cà chua',p:24,c:'#e2483a',g:0}, pumpkin:{n:'Bí ngô',p:28,c:'#ef8a2b',g:0}, straw:{n:'Dâu tây',p:36,c:'#e8453c',g:0}, apple:{n:'Táo',p:22,c:'#d93a3a',g:0},
  wood:{n:'Gỗ',p:2,c:'#a8743f',g:1}, stone:{n:'Đá',p:1,c:'#a5a6ab',g:1}, copper:{n:'Quặng đồng',p:8,c:'#d08a5c',g:1}, iron:{n:'Quặng sắt',p:16,c:'#d8bda8',g:1}, crystal:{n:'Pha lê',p:40,c:'#7fe3f0',g:1}, gold:{n:'Quặng vàng',p:30,c:'#f2c94c',g:1}, dirt:{n:'Đất',p:0,c:'#8b5e3c',g:1,ns:1}, sand:{n:'Cát',p:0,c:'#f0dca0',g:1,ns:1},
  bait:{n:'Mồi câu',p:1,c:'#b87a5a',g:2,ns:1}, perch:{n:'Cá rô',p:9,c:'#8fb35a',g:2}, carp:{n:'Cá chép',p:14,c:'#e0a040',g:2}, salmon:{n:'Cá hồi bạc',p:26,c:'#b9c9d6',g:2}, goldfish:{n:'Cá vàng mây',p:55,c:'#f6c343',g:2}, tilapia:{n:'Cá rô phi',p:11,c:'#7f9bb0',g:2}, shrimp:{n:'Tôm càng',p:17,c:'#e9845e',g:2}, catfish:{n:'Cá trê',p:20,c:'#6b6356',g:2}, koi:{n:'Cá koi',p:85,c:'#f26b3a',g:2}, lanternfish:{n:'Cá đèn lồng',p:70,c:'#ffcf5a',g:2}, starfish:{n:'Cá ánh sao',p:120,c:'#8fd8ff',g:2}, dawnfish:{n:'Cá hồng bình minh',p:40,c:'#f59bb0',g:2}, moonfish:{n:'Cá trăng',p:45,c:'#a9b8e8',g:2}, oasisfish:{n:'Cá ốc đảo',p:30,c:'#5fc4b8',g:2},
  boot:{n:'Chiếc ủng cũ',p:1,c:'#6b5240',g:3}, coin:{n:'Đồng xu cổ',p:30,c:'#d9b44a',g:3}, vase:{n:'Bình gốm cổ',p:65,c:'#c97a52',g:3}, gem:{n:'Ngọc lục bảo',p:140,c:'#3fbf7f',g:3}, fossil:{n:'Hóa thạch',p:50,c:'#efe4cc',g:3},
  starflower:{n:'Hoa sao',p:18,c:'#ffe27a',g:4}, goldshroom:{n:'Nấm vàng',p:24,c:'#f2c14e',g:4}, jfruit:{n:'Quả rừng',p:16,c:'#c2185b',g:4}, snowflower:{n:'Hoa tuyết',p:30,c:'#dfe9f0',g:4}, pearl:{n:'Ngọc trai',p:45,c:'#f3d9e2',g:4}, firefly:{n:'Đom đóm',p:5,c:'#dff28a',g:4}, dates:{n:'Quả chà là',p:14,c:'#b5652d',g:4}, dflower:{n:'Hoa sa mạc',p:22,c:'#e8559a',g:4},
  feed:{n:'Thức ăn chăn nuôi',p:1,c:'#c9a45c',g:5}, egg:{n:'Trứng gà',p:10,c:'#f3e0bd',g:5}, duckegg:{n:'Trứng vịt',p:16,c:'#cfe6d2',g:5}, wool:{n:'Len cừu',p:30,c:'#f1eee6',g:5}, milk:{n:'Sữa bò',p:44,c:'#dfeaf7',g:5}, truffle:{n:'Nấm cục',p:60,c:'#7a5a44',g:5},
  bread:{n:'Bánh mì',p:48,c:'#d9a05b',g:6}, popcorn:{n:'Bỏng ngô',p:34,c:'#fff1b8',g:6}, tofu:{n:'Đậu phụ',p:55,c:'#f4efdc',g:6}, carrotcake:{n:'Bánh cà rốt',p:70,c:'#e89a4e',g:6}, sauce:{n:'Sốt cà chua',p:105,c:'#c8352b',g:6},
  juice:{n:'Nước táo',p:95,c:'#f2b84b',g:6}, jam:{n:'Mứt dâu',p:140,c:'#b8233a',g:6}, cloth:{n:'Vải len',p:85,c:'#c9d6f0',g:6}, cheese:{n:'Phô mai',p:120,c:'#f6d35a',g:6}, pie:{n:'Bánh bí ngô',p:165,c:'#d9792b',g:6}};
/* seeds and fish fry are bought into the bag first, then sown / stocked whenever you like */
for(const k of ['perch','tilapia','carp','shrimp','catfish','goldfish','koi']) ITEM['f_'+k]={n:'Giống '+ITEM[k].n.toLowerCase(),p:0,c:ITEM[k].c,g:7,ns:1};
for(const c in CROP) ITEM['s_'+c]={n:'Hạt '+CROP[c].n.toLowerCase(),p:0,c:ITEM[c].c,g:7,ns:1};
ITEM.xmastree={n:'Cây thông Noel',p:0,c:'#2f7d46',g:8,ns:1};
const ORDER=Object.keys(ITEM), GROUPS=['Nông sản','Gỗ và khoáng','Cá','Đồ cổ và đồ nhặt được','Đồ hái lượm','Chăn nuôi','Thành phẩm','Hạt giống và cá giống','Đồ trang trí'];
const seedCost=c=>Math.max(1,Math.round(CROP[c].cost*(level('farm')>=5?.7:1)));
function fmtLeft(ms){ const s=Math.max(1,Math.ceil(ms/clk.speed/1000)), m=Math.floor(s/60), h=Math.floor(m/60); return h ? h+' giờ '+String(m%60).padStart(2,'0')+' phút' : m ? m+':'+String(s%60).padStart(2,'0') : s+' giây'; }
function fmtDur(t){ const s=Math.max(1,Math.round(t/clk.speed)); if(s<60) return s+' giây'; const m=Math.floor(s/60), r=s%60; return r ? m+' phút '+r+' giây' : m+' phút'; }
function cropStage(f){ if(!f) return -1; if(!f.at) return f.re?2:0; const e=now()-f.at, T0=CROP[f.c].t*1000, p=e/T0; return e>T0+WITHER?4:p>=1?3:p>=.5?2:p>=.15?1:0; }
const SPOTS4=[[-.22,-.22],[.22,-.22],[-.22,.22],[.22,.22]];
const CROPV={
  wheat(g,r,s){ const st=r?'#d4a635':'#72c446'; for(const [x,z] of SPOTS4) for(const [ox,oz,h] of [[-.05,0,.46],[.05,.04,.4],[0,-.05,.52]]){ vb(g,.035,h*s,.035,st,x+ox,h*s/2,z+oz); if(r) vb(g,.07,.14,.07,'#ecca5c',x+ox,h*s+.06,z+oz); } },
  corn(g,r,s){ vb(g,.08,.9*s,.08,'#6cb04a',0,.45*s,0); for(const [y,a] of [[.25,0],[.45,2.1],[.62,4.2]]) vb(g,.34*s,.03,.09,'#5ea83b',Math.cos(a)*.14*s,y*s,Math.sin(a)*.14*s,-a);
    if(r){ vb(g,.12,.26,.12,'#f2c94c',.09,.5,.02); vb(g,.07,.2,.13,'#7cc84a',.14,.46,.02); } },
  carrot(g,r,s){ for(const [x,z] of SPOTS4){ for(const a of [0,2.1,4.2]) vb(g,.04,.24*s,.04,'#5fb84f',x+Math.cos(a)*.04,.12*s,z+Math.sin(a)*.04); if(r) vb(g,.13,.08,.13,'#f08a2c',x,.03,z); } },
  soy(g,r,s){ for(const [x,z] of SPOTS4){ vb(g,.2*s,.17*s,.2*s,'#5aa846',x,.085*s,z); vb(g,.12*s,.08*s,.12*s,'#6cbb52',x,.2*s,z); if(r) for(const a of [0,2.1,4.2]) vb(g,.04,.11,.04,'#c2c46a',x+Math.cos(a)*.11,.14,z+Math.sin(a)*.11); } },
  pumpkin(g,r){ for(const a of [0,2.1,4.2]) vb(g,.3,.04,.22,'#3f9a3a',Math.cos(a)*.22,.03,Math.sin(a)*.22,-a);
    if(r){ vb(g,.46,.32,.46,'#ec8526',0,.16,0); vb(g,.48,.3,.12,'#d9741c',0,.16,0); vb(g,.12,.3,.48,'#d9741c',0,.16,0); vb(g,.06,.12,.06,'#6b4f2a',0,.38,0); } else vb(g,.16,.14,.16,'#8cc84b',0,.08,0); },
  tomato(g,r,s){ for(const x of [-.2,.2]){ vb(g,.05,1.0*s,.05,'#a8743f',x,.5*s,0); for(const [y,a] of [[.3,.4],[.55,-.5],[.78,.3]]) vb(g,.26*s,.05,.16,'#4f9e3c',x+Math.sin(a)*.08,y*s,Math.cos(a)*.05,a);
    vb(g,.18*s,.5*s,.18*s,'#5aae45',x,.55*s,0); if(r) for(const [y,z] of [[.4,.1],[.62,-.1],[.82,.08]]) vb(g,.13,.13,.13,'#e2483a',x+.06,y,z); } vb(g,.5,.04,.04,'#a8743f',0,.95*s,0); },
  apple(g,r,s){ vb(g,.16,.9*s,.16,'#8a5a32',0,.45*s,0); vb(g,.9*s,.62*s,.9*s,'#4e9b3a',0,1.05*s,0); vb(g,.66*s,.3*s,.66*s,'#5fb04a',0,1.45*s,0); vb(g,.3*s,.14,.06,'#8a5a32',.18*s,.75*s,0,.6);
    if(r) for(const [x,y,z] of [[.47,1.0,.1],[-.47,1.1,-.15],[.12,.95,.47],[-.2,1.2,-.47],[.3,1.25,-.47],[-.47,.88,.3]]) vb(g,.13,.13,.13,'#d93a3a',x,y,z); },
  straw(g,r){ for(const [x,z] of SPOTS4){ vb(g,.18,.05,.15,'#3f9a3a',x,.05,z); vb(g,.12,.05,.1,'#62b84f',x,.09,z+.02,.6);
    if(r){ vb(g,.08,.08,.08,'#e8453c',x+.07,.05,z+.06); vb(g,.07,.07,.07,'#e8453c',x-.06,.05,z-.05); vb(g,.06,.02,.06,'#3f8f34',x+.07,.1,z+.06); } else vb(g,.05,.04,.05,'#fff8f0',x+.05,.12,z); } }};
function cropModel(c,st,dry,re){ const g=new T.Group();
  if(re && st===2){ CROPV[c](g,false,1); return g; }
  if(st===0){ for(const [x,z] of SPOTS4){ vb(g,.16,.06,.16,dry?'#a98458':'#5b3720',x,.03,z); vb(g,.05,.04,.05,'#e8d27a',x,.08,z); if(!dry) vb(g,.03,.07,.03,'#6cc95a',x+.03,.11,z); } return g; }
  if(st===1){ for(const [x,z] of SPOTS4){ vb(g,.03,.16,.03,'#5aa83c',x,.08,z); vb(g,.12,.03,.05,'#6cc95a',x+.05,.16,z,.5); vb(g,.12,.03,.05,'#6cc95a',x-.05,.16,z,-.5); } return g; }
  if(st===4){ for(const [x,z] of SPOTS4){ const a=vb(g,.04,.32,.04,'#8a6a3a',x,.14,z); a.rotation.z=.5; vb(g,.14,.03,.1,'#a8875a',x+.08,.03,z); } return g; }
  CROPV[c](g,st===3,st===3?1:.62); return g; }
const cropVis=new Map();
function syncCrops(){
  for(const [i,v] of cropVis){ const f=farms.get(i); if(!f || vox[i]!==FRM || f.c!==v.c){ scene.remove(v.g); cropVis.delete(i); } }
  for(const [i,f] of farms){ if(vox[i]!==FRM || !CROP[f.c]){ farms.delete(i); continue; }
    const st=cropStage(f), dry=!f.at, re=!!f.re && st===2, v=cropVis.get(i); if(v && v.st===st && v.dry===dry && v.re===re) continue; if(v) scene.remove(v.g);
    const [x,y,z]=XYZ(i), g=cropModel(f.c,st,dry,re); g.position.set(x+.5,y+1,z+.5); scene.add(g);
    let sp=null; if(st===3){ sp=new T.Mesh(BOXG,new T.MeshBasicMaterial({color:0xfffbe0,transparent:true,depthWrite:false})); sp.scale.setScalar(.1); g.add(sp); }
    cropVis.set(i,{g,c:f.c,st,dry,re,x,y,z,sp,ph:hash(x,y,z)*6.28}); } }
const AXIS=new T.Vector3(0,0,1);
function tickCrops(){ syncCrops(); AXIS.set(wind.dir[1],0,-wind.dir[0]);
  for(const v of cropVis.values()){ if(Math.abs(v.x-P.x)>70 || Math.abs(v.z-P.z)>70) continue;
    const tilt=(reduce?0:.035*Math.sin(clock*1.6+v.x*.7+v.z*.45))+windAmp(v.x,v.z)*(v.st>=2?1:.5); v.g.quaternion.setFromAxisAngle(AXIS,tilt);
    if(v.sp){ const a=Math.max(0,Math.sin(clock*2.2+v.ph)); v.sp.visible=a>.05; v.sp.position.set(Math.sin(v.ph)*.3,.75+a*.25,Math.cos(v.ph)*.3); v.sp.material.opacity=.9*a; } } }
/* field routine: raw field soil -> rake (dig) -> sow (plant) -> water -> grow -> harvest (withered crops are harvested the same way) */
function rakeAct(t){ if(get(t.x,t.y+1,t.z)!==AIR){ toast('Ô ruộng đang bị che. Dọn khối phía trên trước nhé.'); return; }
  setB(t.x,t.y,t.z,FRM); swing('hoe'); sfx('dig'); burst(t.x+.5,t.y+1.05,t.z+.5,['#6f4228','#8b5e3c','#a8834f'],7); gainXP('farm',1); float('Đất đã tơi',V1.set(t.x+.5,t.y+1.5,t.z+.5)); }
function farmAct(i,t){ const f=farms.get(i), st=cropStage(f), top=V1.set(t.x+.5,t.y+1.4,t.z+.5);
  const hk=CROP[f?f.c:seed].high?'harvest':'harvestLow';
  if(st===4){ swing(hk); sfx('wither'); setB(t.x,t.y,t.z,FLD); burst(t.x+.5,t.y+1.1,t.z+.5,['#8a6a3a','#a8875a'],6); toast('Cây đã héo vì chín quá 2 tiếng mà chưa thu hoạch. Thu dọn xong, ô ruộng trở lại đất khô, hãy cào đất để trồng lại.',4800); dirtySave=true; return; }
  if(get(t.x,t.y+1,t.z)!==AIR){ toast('Ô ruộng đang bị che. Dọn khối phía trên trước nhé.'); return; }
  if(st===3){ const C_=CROP[f.c], n=(C_.y||2)+(level('farm')>=3?1:0); give(f.c,n); float(`+${n} ${ITEM[f.c].n}`,top); gainXP('farm',3); swing(hk); sfx(C_.high?'harvest':'harvest_low'); burst(t.x+.5,t.y+(C_.high?1.8:1.2),t.z+.5,[ITEM[f.c].c,'#7cc84a'],6);
    if(C_.re){ farms.set(i,{c:f.c,at:0,re:1}); toast(`Hái táo xong. Cây vẫn còn đó, tưới nước để cây ra quả lứa mới (khoảng ${fmtDur(C_.re)}).`,3600); dirtySave=true; return; }
    setB(t.x,t.y,t.z,FLD); toast('Thu hoạch xong. Ô ruộng trở lại đất khô, hãy cào đất trước khi gieo vụ mới.',3200); return; }
  if(st<0){ if(have('s_'+seed)<1){ toast(`Hết ${ITEM['s_'+seed].n} trong túi. Bấm "Đổi" ở góc dưới để mua thêm.`,3600); sfx('err'); return; }
    give('s_'+seed,-1); farms.set(i,{c:seed,at:0}); gainXP('farm',1); swing('plant'); sfx('soil'); float(`−1 ${ITEM['s_'+seed].n}`,top); toast('Đã gieo hạt. Giờ hãy tưới nước để hạt nảy mầm.',3200);
    if(ac && opt.music && !opt.muted) cropVoice(seed,((t.x*3+t.z*5)%9+9)%9,ac.currentTime+.02,.85,panOf(t.x,t.z)); dirtySave=true; return; }
  if(!f.at){ f.at=f.re ? now()-(CROP[f.c].t-CROP[f.c].re)*1000 : now(); swing('water'); sfx('water'); burst(t.x+.5,t.y+1.6,t.z+.5,['#8fd8ff','#bdeef3','#ffffff'],9,.6); gainXP('farm',1); float('Đã tưới',top); dirtySave=true; } }

/* ================= Pip's stall: buys everything; three wanted items pay ×1.5, changing every 10 minutes ================= */
const stallG=new T.Group(); let pip=null, pipHappy=-9, stallSt={per:-1,got:{}};
const STALL={x:HOME[0]+6,y:G+1,z:HOME[1]-8}, FORGE={x:HOME[0]-13,y:G+1,z:HOME[1]-4};
function makePip(){ const g=new T.Group(), h=new T.Group(), tl=new T.Group();
  for(const s of [-1,1]){ vb(g,.12,.2,.14,'#3a2a24',s*.1,.1,0); vb(g,.08,.2,.08,'#3a2a24',s*.23,.4,.05); }
  vb(g,.38,.34,.3,'#c8532c',0,.36,0); vb(g,.26,.2,.04,'#3a2a24',0,.32,.16); vb(g,.3,.3,.14,'#5d8fd6',0,.4,-.2); vb(g,.32,.06,.16,'#4a76b8',0,.56,-.2);
  h.position.set(0,.72,0); g.add(h); vb(h,.42,.34,.36,'#d0612f',0,0,0);
  for(const s of [-1,1]){ vb(h,.12,.1,.04,'#fff6ea',s*.12,-.02,.18); vb(h,.05,.05,.02,'#222222',s*.1,.05,.19); vb(h,.12,.12,.08,'#d0612f',s*.16,.21,0); vb(h,.07,.07,.09,'#fff6ea',s*.16,.21,0); }
  vb(h,.12,.08,.05,'#fff6ea',0,-.1,.17); vb(h,.05,.04,.03,'#222222',0,-.07,.2);
  tl.position.set(0,.3,-.2); g.add(tl); for(let i=0;i<4;i++) vb(tl,.16,.16,.14,i%2?'#f2d0a8':'#b84a26',0,.02+i*.04,-.08-i*.12);
  g.userData.head=h; g.userData.tail=tl; return g; }
function buildStall(){ const s=STALL, g=stallG; g.position.set(s.x+1.5,s.y,s.z+1); scene.add(g);
  vb(g,2.9,.04,1.9,'#e4c58e',0,.02,0);
  for(const [x,z,h] of [[-1.35,-.85,2.45],[1.35,-.85,2.45],[-1.35,.85,2.05],[1.35,.85,2.05]]) vb(g,.12,h,.12,'#8a5a36',x,h/2,z);
  vb(g,2.3,.8,.7,'#b98652',0,.4,.35); vb(g,2.44,.08,.82,'#dcae74',0,.84,.35); for(const x of [-.6,0,.6]) vb(g,.04,.72,.02,'#8a5a36',x,.4,.71);
  for(let i=0;i<6;i++){ const m=vb(g,.5,.06,2.1,i%2?'#fff4e0':'#e5533f',-1.25+i*.5,2.25,0); m.rotation.x=Math.atan2(.4,2); vb(g,.5,.2,.06,i%2?'#fff4e0':'#e5533f',-1.25+i*.5,1.98,1.05); }
  vb(g,1.5,.42,.08,'#f6e7c1',0,2.78,-.88); vb(g,.26,.26,.04,'#f2b51e',0,2.78,-.82);
  for(const [x,c] of [[-.65,'#f08a2c'],[.55,'#e8453c']]){ vb(g,.6,.22,.42,'#a0703f',x,.99,.35); for(let q=0;q<5;q++) vb(g,.13,.12,.13,c,x+(q%3-1)*.17,1.14+(q>2?.08:0),.35+(q>2?0:(q%2?.09:-.09))); }
  vb(g,.5,.5,.5,'#a0703f',1.05,.25,-.55); vb(g,.4,.14,.4,'#f2c94c',1.05,.55,-.55);
  pip=makePip(); pip.position.set(-.2,.04,-.35); g.add(pip);
  /* closed at night: a sleepy sign hangs over the counter */
  closedSign=new T.Group(); vb(closedSign,1.1,.42,.06,'#5b3a26',0,0,0); vb(closedSign,.9,.28,.02,'#f4e3c0',0,0,.04); for(const [x,s] of [[-.2,.12],[.05,.09],[.25,.07]]) vb(closedSign,s,s,.03,'#4a6fb0',x,.02,.06);
  closedSign.position.set(0,1.5,.8); closedSign.visible=false; g.add(closedSign); }
let closedSign=null;
const pipOpen=()=>{ const h=gameHour(); return h>=6 && h<20; };
function tickPip(){ if(!pip) return; const op=pipOpen(); pip.visible=op; if(closedSign) closedSign.visible=!op; if(!op) return; const hp=clock-pipHappy, hop=hp<1.2?Math.abs(Math.sin(hp*9))*.18:0; pip.position.y=.04+hop+(reduce?0:Math.sin(clock*2)*.015);
  pip.userData.tail.rotation.y=Math.sin(clock*2.4)*.35; pip.userData.head.rotation.y=Math.sin(clock*.7)*.3; }
const STALL_T=600, WANT=['wheat','corn','carrot','soy','tomato','pumpkin','straw','apple','wood','copper','iron','perch','carp','salmon','goldshroom','pearl','dates','egg','duckegg','wool','milk','bread','cheese','jam','juice','cloth','pie'];
const stallPer=()=>Math.floor(now()/(STALL_T*1000));
function hotDeals(){ const per=stallPer(), out=[];
  const want=WANT.filter(k=>bld.market || ITEM[k].g!==6);
  for(let i=0;out.length<3 && i<60;i++){ const k=want[Math.floor(hash(per,i,77)*want.length)]; if(!out.some(d=>d.k===k)) out.push({k,need:Math.max(3,Math.min(12,Math.round(120/ITEM[k].p))),price:Math.ceil(ITEM[k].p*1.5)}); }
  const got=stallSt.per===per?stallSt.got:{}; for(const d of out) d.got=Math.min(d.need,Math.max(0,+got[d.k]||0)); return out; }
function sellAt(k,n,mul){ mul=mul||1; sfx('sell'); n=Math.min(n,have(k)); if(n<=0) return; const per=stallPer(), d=hotDeals().find(x=>x.k===k), hn=d?Math.min(n,d.need-d.got):0, gain=hn*(d?d.price:0)+(n-hn)*Math.round(ITEM[k].p*mul);
  if(stallSt.per!==per) stallSt={per,got:{}}; if(hn) stallSt.got[k]=d.got+hn;
  give(k,-n); coins+=gain; hud(); pipHappy=clock; if(mul===1) float('+'+gain,V1.set(STALL.x+1.5,STALL.y+3.2,STALL.z+1),'leaf'); else { const c=LOTS.market.cnt[0]; float('+'+gain,V1.set(c[0]+1,G+2.6,c[1]+.5),'leaf'); }
  toast(hn && d.got+hn>=d.need ? `Cảm ơn! Đã đủ ${d.need} ${ITEM[k].n}.` : `Bán ${n} ${ITEM[k].n}, được ${gain} lá${hn?` (có ${hn} cái giá hời)`:''}.`); dirtySave=true; }

/* ================= treasure: golden chests and sparkle spots ================= */
const openedCount=()=>W.chests.filter(c=>get(c.x,c.y,c.z)===CHO).length;
function openChest(t){ setB(t.x,t.y,t.z,CHO); const gold=160+Math.floor(Math.random()*120); coins+=gold; hud(); give('gem',1); gainXP('treasure',40); swing('pickup'); sfx('chest');
  burst(t.x+.5,t.y+1,t.z+.5,['#f5c451','#ffe9a3','#fff6d6'],18,3); float('+'+gold,V1.set(t.x+.5,t.y+1.6,t.z+.5),'leaf');
  const n=openedCount(); toast(n>=W.chests.length ? `Bạn đã tìm đủ ${n} rương vàng! Hòn đảo không còn bí mật nào… cho tới bản cập nhật sau.` : `Rương vàng ${n}/${W.chests.length}! +${gold} lá và 1 Ngọc lục bảo.`,5000); }
function digSparkle(t){ const i=I(t.x,t.y,t.z), orig=W.sparkOrig.get(i)||GRS; W.sparkOrig.delete(i); swing('hoe'); sfx('dig'); setTimeout(()=>sfx('treasure'),250); setB(t.x,t.y,t.z,orig);
  burst(t.x+.5,t.y+1,t.z+.5,['#f3d77e','#ffe9a3','#8b5e3c'],10,2.5);
  const L=level('treasure'), r=Math.random(); let label;
  if(r<.4){ const n=8+Math.floor(Math.random()*16)+L*4; coins+=n; hud(); label='+'+n+' lá'; }
  else { const k=r<.74?'coin':r<.95-(L>=3?.06:0)?'vase':'gem'; give(k,1); label='+1 '+ITEM[k].n; }
  float(label,V1.set(t.x+.5,t.y+1.5,t.z+.5),'gold'); gainXP('treasure',6); setTimeout(respawnSparkle,1500); }
function respawnSparkle(){ for(let k=0;k<500;k++){ const x=Math.floor(Math.random()*SX), z=Math.floor(Math.random()*SZ), c=C(x,z), y=topH[c];
  if(y<0 || allH[c]!==y || Math.hypot(x-P.x,z-P.z)<24 || homeDist(x,z)<12 || !sparkleOK(x,y,z)) continue; W.sparkOrig.set(I(x,y,z),vox[I(x,y,z)]); setB(x,y,z,SPK); return; } }

/* ================= fishing: cast, wait for the bobber to dip, then pull ================= */
let fish=null;
const BAIT_PRICE=4, fishWait=()=>6+Math.random()*54;     // fish bite after 6 to 60 seconds
function startFish(t){ if(have('bait')<1){ toast(`Hết mồi câu. Mua mồi ở sạp của Pip (${BAIT_PRICE} lá một mồi).`,3400); sfx('err'); return; } give('bait',-1);
  let y=t.y; while(get(t.x,y+1,t.z)===WTR) y++;
  fish={x:t.x+.5,y:y+1-.14,z:t.z+.5,state:'cast',t:0,wait:fishWait(),px:P.x,pz:P.z,river:island==='home' && lineDist(t.x,t.z,RIVER)<3};
  faceTo(t); showTool('rod'); sfx('cast'); }
function cancelFish(){ fish=null; bobber.visible=false; line.visible=false; bubEl.hidden=true; toolHide=.45; }
function reel(){ if(fish.state==='bite') catchFish(); else { toast('Chưa có cá cắn câu. Đợi phao chìm và dấu ! hiện ra rồi mới giật.',3000); sfx('plop'); } cancelFish(); }
function fishTime(){ const h=gameHour(); return h>=5 && h<11 ? 'dawnfish' : (h>=18 || h<5) ? 'moonfish' : null; }
function catchFish(){ const L=level('fish'), R=tools.rod, tf=fishTime();
  const tbl = island==='desert' ? [['oasisfish',30],['carp',22],['perch',14],['boot',Math.max(1,5-R)],['vase',3]] : [['perch',40],['carp',30],['salmon',(fish.river?24:9)+L*2+R*2],['boot',Math.max(1,7-R*2)],['vase',2]];
  if(R>=2 || L>=3) tbl.push(['goldfish',5+L*2+R*2]); if(R>=3) tbl.push(['starfish',2+L]); if(tf) tbl.push([tf,14+R*2]); if(island!=='desert' && (gameHour()>=20 || gameHour()<4)) tbl.push(['lanternfish',6+R*2+L]);
  let sum=0; for(const e of tbl) sum+=e[1]; let r=Math.random()*sum, k=tbl[0][0]; for(const [n,w] of tbl){ if((r-=w)<0){ k=n; break; } }
  give(k,1); const x={perch:4,carp:5,salmon:8,goldfish:14,starfish:25,boot:1,vase:6,dawnfish:12,moonfish:12,lanternfish:18,oasisfish:8}[k]||4; gainXP('fish',x); sfx('catch'); swing('rod');
  burst(fish.x,fish.y+.2,fish.z,['#bdeef3','#ffffff',ITEM[k].c],10,3); float('+1 '+ITEM[k].n,V1.set(fish.x,fish.y+1,fish.z),k==='starfish'||k==='goldfish'?'gold':null);
  if(k==='boot') toast('Câu được… một chiếc ủng cũ. Thôi thì cũng là kỷ niệm!'); else if(k==='starfish'||k==='goldfish') toast(`Tuyệt vời! ${ITEM[k].n} hiếm lắm đó!`,4000);
  else if(k==='dawnfish') toast('Cá hồng bình minh! Loài này chỉ cắn câu buổi sáng (5 giờ tới 11 giờ).',4500); else if(k==='moonfish') toast('Cá trăng! Loài này chỉ cắn câu buổi tối (18 giờ tới 5 giờ sáng).',4500);
  else if(k==='lanternfish') toast('Cá đèn lồng! Thân nó phát sáng, chỉ cắn câu lúc nửa đêm (20 giờ tới 4 giờ sáng).',4500); }
const RODTIP=new T.Vector3();
function tickFish(dt){ if(!fish) return; fish.t+=dt;
  if(Math.hypot(P.x-fish.px,P.z-fish.pz)>.7 || mode!=='work'){ cancelFish(); return; }
  if(fish.state==='cast' && fish.t>.35){ fish.state='wait'; fish.t=0; sfx('plop'); burst(fish.x,fish.y,fish.z,['#bdeef3','#ffffff'],5,1.5); }
  else if(fish.state==='wait' && fish.t>fish.wait){ fish.state='bite'; fish.t=0; sfx('bite'); }
  else if(fish.state==='bite' && fish.t>.9+level('fish')*.15+tools.rod*.25){ sfx('fish_escape'); fish.state='wait'; fish.t=0; fish.wait=fishWait(); toast('Cá chạy mất rồi! Đợi cá cắn câu lần nữa nhé.',2400); }
  const a=Math.min(1,fish.t/.35), cast=fish.state==='cast';
  TOOLS.rod.children[0].getWorldPosition(RODTIP); RODTIP.y+=.5;
  const bx=cast?RODTIP.x+(fish.x-RODTIP.x)*a:fish.x, bz=cast?RODTIP.z+(fish.z-RODTIP.z)*a:fish.z, by=cast?RODTIP.y+(fish.y-RODTIP.y)*a+Math.sin(a*Math.PI)*1.2:fish.y+(fish.state==='bite'?-.12+Math.sin(clock*30)*.05:Math.sin(clock*3)*.03);
  bobber.position.set(bx,by,bz); bobber.visible=true;
  const pa=line.geometry.attributes.position; pa.setXYZ(0,RODTIP.x,RODTIP.y,RODTIP.z); pa.setXYZ(1,bx,by+.1,bz); pa.needsUpdate=true; line.visible=true;
  if(fish.state==='bite'){ const s=toScreen(V2.set(bx,by+.8,bz)); bubEl.hidden=!s.ok; bubEl.style.transform=`translate(${s.x}px,${s.y}px) translate(-50%,-100%) scale(${1+Math.sin(clock*20)*.08})`; } else bubEl.hidden=true; }

/* ================= sound: pad, chimes, crop instruments, wind, work sounds, ambience ================= */
/* ================= ÂM THANH CỦA BẠN =================
   Thả file .mp3 vào thư mục sounds/ cạnh index.html, đặt tên đúng như cột đầu của SOUND_LIST (ví dụ sounds/chop.mp3).
   Game tự tìm file khi bắt đầu chơi. File nào chưa có thì game dùng âm thanh tổng hợp tạm.
   Âm có nhiều biến thể (v:3): thêm chop_2.mp3, chop_3.mp3 để mỗi lần phát ngẫu nhiên một bản.
   Nhạc cụ "gió hát" (pitch:1): thu ở nốt Rê (D4, 293,66 Hz), game tự đổi cao độ theo giai điệu.
   Bảng kiểm tra: Cài đặt → "Âm thanh của bạn" cho biết file nào đã nạp. */
const SOUND_DIR='sounds/';
const SOUND_LIST=[
  // [tên file, nhóm, mô tả, tuỳ chọn]  loop:1 = phát lặp; v:3 = có thể có 3 biến thể; pitch:1 = thu ở nốt D4
  ['music_day','Nhạc nền','Đảo Nhà ban ngày (6 giờ tới 18 giờ theo đồng hồ máy)',{loop:1,len:'1–3 phút'}],
  ['music_night','Nhạc nền','Đảo Nhà ban đêm trong game (khoảng 18h30 tới 5h30)',{loop:1,len:'1–3 phút'}],
  ['music_desert','Nhạc nền','Đảo Cát Hoàng Hôn',{loop:1,len:'1–3 phút'}],
  ['music_cave','Nhạc nền','Trong Hang Pha Lê, Đền Cổ và Kim Tự Tháp',{loop:1,len:'1–2 phút'}],
  ['music_flight','Nhạc nền','Lúc bay khinh khí cầu giữa hai đảo',{loop:1,len:'30–60 giây'}],
  ['music','Nhạc nền','Nhạc dự phòng, dùng khi chưa có bản nhạc riêng cho chỗ đó',{loop:1,len:'1–3 phút'}],
  ['amb_farm_day','Âm nền khu vực','Đồng Cỏ Nhà Mình ban ngày: chim, gió nhẹ, côn trùng',{loop:1,len:'30–90 giây'}],
  ['amb_farm_night','Âm nền khu vực','Đồng Cỏ Nhà Mình ban đêm: dế, ếch, gió đêm',{loop:1,len:'30–90 giây'}],
  ['amb_forest','Âm nền khu vực','Rừng Sồi Gió',{loop:1,len:'30–90 giây'}],
  ['amb_jungle','Âm nền khu vực','Rừng Rậm Rêu Xanh',{loop:1,len:'30–90 giây'}],
  ['amb_snow','Âm nền khu vực','Dãy Núi Tuyết',{loop:1,len:'30–90 giây'}],
  ['amb_lake','Âm nền khu vực','Hồ Gương',{loop:1,len:'30–90 giây'}],
  ['amb_cave','Âm nền khu vực','Hang Pha Lê: giọt nước, tiếng vọng',{loop:1,len:'30–90 giây'}],
  ['amb_temple','Âm nền khu vực','Đền Cổ Rêu Phong',{loop:1,len:'30–90 giây'}],
  ['amb_oasis','Âm nền khu vực','Ốc Đảo Chà Là',{loop:1,len:'30–90 giây'}],
  ['amb_canyon','Âm nền khu vực','Hẻm Núi Đỏ',{loop:1,len:'30–90 giây'}],
  ['amb_dune','Âm nền khu vực','Đồi Cát Gió',{loop:1,len:'30–90 giây'}],
  ['amb_pyramid','Âm nền khu vực','Kim Tự Tháp Cát',{loop:1,len:'30–90 giây'}],
  ['amb_sky','Âm nền khu vực','Mép đảo, trên mây và lúc bay',{loop:1,len:'30–60 giây'}],
  ['wx_rain','Thời tiết','Tiếng mưa rơi (phát lặp khi trời mưa, to hơn khi mưa giông)',{loop:1,len:'30–60 giây'}],
  ['rain_start','Thời tiết','Lúc trời bắt đầu đổ mưa',{len:'1–3 giây'}],
  ['thunder','Thời tiết','Sấm khi có mưa giông',{v:3,len:'2–5 giây'}],
  ['mill_loop','Âm nền khu vực','Máy xay đang chạy (nghe khi đứng gần, nhỏ dần khi đi xa)',{loop:1,len:'3–10 giây'}],
  ['ws_loop','Âm nền khu vực','Xưởng chế biến đang làm món (nghe khi đứng gần)',{loop:1,len:'3–10 giây'}],
  ['step_grass','Bước chân','Đi trên cỏ',{v:3,len:'0,1–0,3 giây'}],
  ['step_dirt','Bước chân','Đi trên lối mòn, đất, ruộng',{v:3,len:'0,1–0,3 giây'}],
  ['step_sand','Bước chân','Đi trên cát',{v:3,len:'0,1–0,3 giây'}],
  ['step_stone','Bước chân','Đi trên đá, quặng, gạch',{v:3,len:'0,1–0,3 giây'}],
  ['step_wood','Bước chân','Đi trên ván gỗ, sàn công trình',{v:3,len:'0,1–0,3 giây'}],
  ['step_snow','Bước chân','Đi trên tuyết',{v:3,len:'0,1–0,3 giây'}],
  ['step_water','Bước chân','Lội và bơi trong nước',{v:3,len:'0,2–0,4 giây'}],
  ['splash_in','Bước chân','Nhảy hoặc lội xuống chỗ nước sâu, bắt đầu bơi',{len:'0,4–0,8 giây'}],
  ['swim_stroke','Bước chân','Mỗi nhịp sải tay khi bơi',{v:3,len:'0,3–0,6 giây'}],
  ['player_join','Co-op','Có bạn vào đảo',{len:'0,5–1 giây'}],
  ['player_leave','Co-op','Có bạn rời đảo',{len:'0,5–1 giây'}],
  ['jump','Bước chân','Nhảy lên',{len:'0,2 giây'}],
  ['land','Bước chân','Rơi từ cao xuống đất',{len:'0,3 giây'}],
  ['chop','Làm việc','Rìu chặt vào thân cây',{v:3,len:'0,2–0,4 giây'}],
  ['fell','Làm việc','Cây đổ',{len:'0,8–1,5 giây'}],
  ['mine','Làm việc','Cuốc chim đập đá, quặng',{v:3,len:'0,2–0,4 giây'}],
  ['break','Làm việc','Khối vỡ hoặc gỡ khối đã đặt',{len:'0,3 giây'}],
  ['crystal','Làm việc','Đào được pha lê, chạm đá mặt trời',{len:'0,5–1 giây'}],
  ['dig','Làm việc','Cuốc đất, cào đất ruộng',{v:3,len:'0,2–0,4 giây'}],
  ['soil','Làm việc','Gieo hạt xuống đất',{len:'0,2–0,4 giây'}],
  ['water','Làm việc','Tưới nước cho cây',{len:'0,6–1 giây'}],
  ['harvest','Làm việc','Thu hoạch cây cao (ngô, cà chua, táo)',{len:'0,3–0,6 giây'}],
  ['harvest_low','Làm việc','Thu hoạch cây thấp (lúa mì, cà rốt, đậu nành, bí, dâu)',{len:'0,3–0,6 giây'}],
  ['wither','Làm việc','Thu dọn cây héo',{len:'0,3–0,6 giây'}],
  ['forage','Làm việc','Hái hoa, nấm, quả dại',{len:'0,2–0,4 giây'}],
  ['firefly_catch','Làm việc','Bắt được một con đom đóm',{len:'0,3–0,6 giây'}],
  ['xmas_place','Làm việc','Đặt cây thông Noel xuống',{len:'1–2 giây'}],
  ['place','Làm việc','Đặt một khối ở chế độ Xây',{len:'0,1–0,2 giây'}],
  ['dig_soil','Đào và mở rộng','Đào một khối đất hoặc cỏ (chế độ Đào)',{v:3,len:'0,2–0,4 giây'}],
  ['dig_sand','Đào và mở rộng','Đào một khối cát',{v:2,len:'0,2–0,4 giây'}],
  ['grass_sow','Đào và mở rộng','Gieo cỏ lên đất trống',{len:'0,3–0,6 giây'}],
  ['island_grow','Đào và mở rộng','Đảo mọc thêm một ô đất ở mép',{len:'0,8–1,5 giây'}],
  ['fall_void','Đào và mở rộng','Rơi khỏi đảo, mây đỡ về chỗ xuất phát',{len:'1–2 giây'}],
  ['cast','Câu cá','Quăng cần câu',{len:'0,4 giây'}],
  ['plop','Câu cá','Phao rơi xuống nước',{len:'0,2 giây'}],
  ['bite','Câu cá','Cá cắn câu (tín hiệu báo giật cần)',{len:'0,2–0,4 giây'}],
  ['catch','Câu cá','Kéo được cá lên',{len:'0,5–1 giây'}],
  ['fish_escape','Câu cá','Cá chạy mất',{len:'0,3–0,6 giây'}],
  ['feed','Chăn nuôi','Cho vật nuôi hoặc cá ăn',{len:'0,3–0,6 giây'}],
  ['pet','Chăn nuôi','Chơi với vật nuôi',{len:'0,3–0,8 giây'}],
  ['collect','Chăn nuôi','Thu trứng, len, sữa; lấy hàng ở máy xay, xưởng',{len:'0,3–0,6 giây'}],
  ['pond_stock','Chăn nuôi','Thả cá giống xuống ao',{len:'0,3–0,5 giây'}],
  ['cluck','Chăn nuôi','Tiếng gà',{v:3,len:'0,3–0,8 giây'}],
  ['quack','Chăn nuôi','Tiếng vịt',{v:3,len:'0,3–0,8 giây'}],
  ['baa','Chăn nuôi','Tiếng cừu',{v:3,len:'0,5–1 giây'}],
  ['moo','Chăn nuôi','Tiếng bò',{v:3,len:'0,8–1,5 giây'}],
  ['owl','Chăn nuôi','Tiếng cú mèo kêu trên ngọn cây ban đêm',{v:3,len:'0,8–1,5 giây'}],
  ['oink','Chăn nuôi','Tiếng heo',{v:3,len:'0,3–0,8 giây'}],
  ['gate_open','Công trình','Mở cổng hàng rào',{len:'0,3–0,8 giây'}],
  ['gate_close','Công trình','Đóng cổng hàng rào',{len:'0,3–0,8 giây'}],
  ['build_done','Công trình','Xây xong hoặc dựng lại công trình',{len:'1–2 giây'}],
  ['knock','Công trình','Đập vào tường công trình',{v:3,len:'0,2–0,4 giây'}],
  ['pack','Công trình','Dỡ công trình cất vào kho',{len:'0,8–1,5 giây'}],
  ['mill_start','Công trình','Bỏ nông sản vào máy xay',{len:'0,3–0,8 giây'}],
  ['ws_start','Công trình','Bắt đầu làm một món ở xưởng',{len:'0,3–0,8 giây'}],
  ['forge','Công trình','Rèn nâng cấp dụng cụ ở lò rèn',{len:'1–2 giây'}],
  ['chest','Kho báu','Mở rương',{len:'0,8–1,5 giây'}],
  ['treasure','Kho báu','Đào trúng điểm lấp lánh',{len:'0,5–1 giây'}],
  ['sunstone','Kho báu','Thắp sáng đá mặt trời',{len:'1–2 giây'}],
  ['coin','Mua bán và giao diện','Mua đồ, trả tiền',{len:'0,2–0,4 giây'}],
  ['sell','Mua bán và giao diện','Bán hàng, nhận tiền',{len:'0,3–0,6 giây'}],
  ['pip','Mua bán và giao diện','Pip chào khi mở cửa hàng',{v:3,len:'0,3–0,8 giây'}],
  ['levelup','Mua bán và giao diện','Lên cấp nghề',{len:'1–2 giây'}],
  ['err','Mua bán và giao diện','Báo không làm được (thiếu tiền, bị vướng…)',{len:'0,2–0,3 giây'}],
  ['ui_open','Mua bán và giao diện','Mở bảng (túi đồ, cửa hàng, cài đặt…)',{len:'0,1–0,3 giây'}],
  ['ui_close','Mua bán và giao diện','Đóng bảng',{len:'0,1–0,3 giây'}],
  ['ui_click','Mua bán và giao diện','Bấm nút trong bảng',{len:'0,05–0,15 giây'}],
  ['char_select','Mua bán và giao diện','Chọn nhân vật ở màn tạo nhân vật',{len:'0,3–0,6 giây'}],
  ['balloon_fire','Khinh khí cầu','Đốt lửa, khinh khí cầu cất cánh',{len:'1–2 giây'}],
  ['balloon_land','Khinh khí cầu','Khinh khí cầu hạ cánh',{len:'1–2 giây'}],
  ['wind_gust','Gió hát','Cơn gió quét qua ruộng (game tự lia trái phải)',{len:'3–6 giây'}],
  ['chime','Gió hát','Chuông gió lấp lánh ở Đồng Cỏ',{pitch:1,len:'1–2 giây'}],
  ['inst_wheat','Gió hát','Nhạc cụ của lúa mì (có giai điệu)',{pitch:1,len:'0,5–1 giây'}],
  ['inst_soy','Gió hát','Nhạc cụ của đậu nành (có giai điệu)',{pitch:1,len:'1–1,5 giây'}],
  ['inst_carrot','Gió hát','Nhạc cụ của cà rốt (có giai điệu, tiếng trầm)',{pitch:1,len:'0,5–1 giây'}],
  ['inst_tomato','Gió hát','Nhạc cụ của cà chua (có giai điệu)',{pitch:1,len:'0,5–1 giây'}],
  ['inst_apple','Gió hát','Nhạc cụ của cây táo (có giai điệu)',{pitch:1,len:'0,5–1,5 giây'}],
  ['inst_straw','Gió hát','Tiếng gõ của dâu tây (không cần cao độ)',{len:'0,1–0,2 giây'}],
  ['inst_corn','Gió hát','Tiếng xào xạc của ngô (không cần cao độ)',{len:'0,1–0,3 giây'}],
  ['inst_pumpkin','Gió hát','Tiếng trống của bí ngô (không cần cao độ)',{len:'0,3–0,5 giây'}],
  ['emote_wave','Nhân vật','Biểu cảm vẫy tay',{len:'0,5–1,5 giây'}],
  ['emote_happy','Nhân vật','Biểu cảm vui',{len:'0,5–1,5 giây'}],
  ['emote_clap','Nhân vật','Biểu cảm vỗ tay',{len:'0,5–1,5 giây'}],
  ['emote_sad','Nhân vật','Biểu cảm buồn',{len:'0,5–1,5 giây'}],
  ['emote_angry','Nhân vật','Biểu cảm giận',{len:'0,5–1,5 giây'}],
  ['emote_surprised','Nhân vật','Biểu cảm ngạc nhiên',{len:'0,5–1,5 giây'}],
  ['emote_think','Nhân vật','Biểu cảm suy nghĩ',{len:'0,5–1,5 giây'}],
  ['emote_tired','Nhân vật','Biểu cảm mệt',{len:'0,5–1,5 giây'}]];
const SND_OPT=Object.fromEntries(SOUND_LIST.map(r=>[r[0],r[3]||{}]));
/* when your file is missing, these keys borrow the built-in sound of another key */
const SND_FALLBACK={splash_in:'plop',swim_stroke:'water',player_join:'coin',player_leave:'plop',firefly_catch:'forage',xmas_place:'build_done',rain_start:'water',dig_soil:'dig',dig_sand:'dig',grass_sow:'soil',island_grow:'place',fall_void:'land',gate_open:'place',gate_close:'place',harvest_low:'harvest',wither:'dig',forage:'harvest',fish_escape:'plop',pet:'feed',collect:'harvest',pond_stock:'plop',build_done:'levelup',knock:'mine',pack:'break',
  mill_start:'soil',ws_start:'soil',forge:'levelup',treasure:'chest',sunstone:'crystal',sell:'coin',char_select:'place'};
let ac=null, master=null, rev=null, vbus=null, musicG=null, padG=null, noiseBuf=null, chimeAt=0, ambAt=0, PAN=0;
const SND={};                       // name -> [{buf}|{el}] loaded variants
const hasSnd=k=>!!(SND[k] && SND[k].length);
const NOTES=[293.66,329.63,369.99,440,493.88,587.33,659.25,739.99,880];
const PENTA=[293.66,329.63,369.99,440,493.88,587.33,659.25,739.99,880,987.77];
const VOL=[.3,.5,.78,1];
const CV={wheat:'lua',soy:'dauxanh',carrot:'khoai',straw:'raumuong',corn:'ngo',pumpkin:'bido',tomato:'dauxanh',apple:'lua'}, MEL={lua:1,dauxanh:1,khoai:1};
function initAudio(){ if(ac){ if(ac.state==='suspended') ac.resume(); return; }
  const AC=window.AudioContext||window.webkitAudioContext; if(!AC) return; try{ ac=new AC(); }catch(e){ ac=null; return; }
  const comp=ac.createDynamicsCompressor(); comp.threshold.value=-14; comp.ratio.value=3; comp.connect(ac.destination);
  master=ac.createGain(); master.gain.value=opt.muted?0:.9; master.connect(comp);
  const conv=ac.createConvolver(), len=ac.sampleRate*2.4|0, ir=ac.createBuffer(2,len,ac.sampleRate);
  for(let ch=0;ch<2;ch++){ const d=ir.getChannelData(ch); for(let j=0;j<len;j++) d[j]=(Math.random()*2-1)*Math.pow(1-j/len,3); }
  conv.buffer=ir; rev=ac.createGain(); rev.gain.value=.35; rev.connect(conv); conv.connect(master);
  noiseBuf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate); const nd=noiseBuf.getChannelData(0); for(let j=0;j<nd.length;j++) nd[j]=Math.random()*2-1;
  vbus=ac.createGain(); vbus.connect(master);
  musicG=ac.createGain(); musicG.gain.value=0; musicG.connect(master); padG=ac.createGain(); padG.connect(musicG);
  const lp=filt('lowpass',700), pg=ac.createGain(); pg.gain.value=.05; lp.connect(pg); pg.connect(padG); const ps=ac.createGain(); ps.gain.value=.6; pg.connect(ps); ps.connect(rev);
  const lfo=ac.createOscillator(), lg=ac.createGain(); lfo.frequency.value=.07; lg.gain.value=260; lfo.connect(lg); lg.connect(lp.frequency); lfo.start();
  for(const [f,d] of [[146.83,-5],[146.83,5],[220,-3],[220,4],[369.99,0]]){ const o=ac.createOscillator(), g=ac.createGain(); o.type=f>300?'sine':'sawtooth'; o.frequency.value=f; o.detune.value=d; g.gain.value=f>300?.25:.12; o.connect(g); g.connect(lp); o.start(); }
  setInterval(chimes,250); setMusic(opt.music); loadSounds(); }
/* ---------- loading your files: fetch + decode on a web server; plain <audio> when index.html is opened straight from the folder (file://) ---------- */
const sndUrl=(k,i)=>SOUND_DIR+k+(i>1?'_'+i:'')+'.mp3';
function loadOne(k,i){ const url=sndUrl(k,i), add=x=>{ (SND[k]=SND[k]||[]).push(x); sndChanged=true; };
  if(location.protocol==='file:'){ const a=new Audio(); a.preload='auto'; a.addEventListener('canplaythrough',function f(){ a.removeEventListener('canplaythrough',f); add({el:a}); },{once:true}); a.src=url; a.load(); return; }
  fetch(url).then(r=>{ if(!r.ok) throw 0; return r.arrayBuffer(); }).then(b=>ac.decodeAudioData(b)).then(buf=>add({buf})).catch(()=>{}); }
function loadSounds(){ for(const [k,,,o] of SOUND_LIST){ const n=(o&&o.v)||1; for(let i=1;i<=n;i++) loadOne(k,i); } }
const pick=k=>SND[k][Math.floor(Math.random()*SND[k].length)];
const elVol=v=>opt.muted?0:Math.max(0,Math.min(1,v*.9));
/* one-shot: pan -1..1, rate = playback speed (used to repitch instruments) */
function playSnd(k,vol,rate,pan,wet,dest){ const s=pick(k), r=rate||(SND_OPT[k].pitch?1:.95+Math.random()*.1);
  if(s.el){ const a=s.el.cloneNode(); a.volume=elVol(vol); a.playbackRate=r; a.play().catch(()=>{}); return; }
  const src=ac.createBufferSource(), g=ac.createGain(); src.buffer=s.buf; src.playbackRate.value=r; g.gain.value=vol; src.connect(g); let n=g;
  if(pan){ const p=ac.createStereoPanner(); p.pan.value=pan; g.connect(p); n=p; } n.connect(dest||vbus); if(wet){ const w=ac.createGain(); w.gain.value=wet; n.connect(w); w.connect(rev); } src.start(); }
/* loops with a volume you can fade (music, region ambience, machines) */
const LOOPS={}; let sndChanged=false;
function loopVol(k,target,dt,bus){ let L=LOOPS[k];
  if(!L){ if(target<=0 || !hasSnd(k)) return; const s=SND[k][0];
    if(s.el){ const a=s.el.cloneNode(); a.loop=true; a.volume=0; a.play().catch(()=>{}); L={el:a,v:0}; }
    else { const src=ac.createBufferSource(), g=ac.createGain(); src.buffer=s.buf; src.loop=true; g.gain.value=0; src.connect(g); g.connect(bus==='music'?musicG:master); src.start(); L={src,g,v:0}; }
    LOOPS[k]=L; }
  L.v+=Math.max(-dt/2.5,Math.min(dt/2.5,target-L.v));                      // 2.5 s crossfade
  if(L.el) L.el.volume=elVol(L.v*(bus==='music'?(opt.music?1:0):1)); else L.g.gain.value=L.v;
  if(L.v<=0 && target<=0){ if(L.el) L.el.pause(); else L.src.stop(); delete LOOPS[k]; } }
const REG_AMB=[null,'farm','forest','jungle','snow','lake','cave','temple','oasis','canyon','dune','pyramid'];
let sndAmbOn=false;
function soundTick(dt){ if(!ac || !started) return;
  const night=isNight(), r=curRegion;
  /* music: the most specific track you have, then "music", then the built-in pad */
  let want=flight?'music_flight':island==='desert'?'music_desert':(r===6||r===7||r===11)?'music_cave':night?'music_night':'music_day';
  want=[want,'music_day','music'].find(hasSnd)||null;
  for(const [k,,,o] of SOUND_LIST) if(k.startsWith('music')) loopVol(k,k===want?.85:0,dt,'music');
  if(padG) padG.gain.setTargetAtTime(want?0:1,ac.currentTime,.8);
  /* region ambience loop: replaces the built-in ambience of that region */
  let amb=flight||r===0?'amb_sky':REG_AMB[r]?'amb_'+REG_AMB[r]:null; if(amb==='amb_farm') amb=night?'amb_farm_night':'amb_farm_day';
  if(amb==='amb_farm_night' && !hasSnd(amb)) amb='amb_farm_day'; if(amb && !hasSnd(amb)) amb=null; sndAmbOn=!!amb;
  const ambV=opt.music?.7:0;
  for(const [k] of SOUND_LIST) if(k.startsWith('amb_')) loopVol(k,k===amb?ambV:0,dt);
  /* machines hum while a batch is running, louder when you stand close */
  for(const [k,mk] of [['mill_loop','mill'],['ws_loop','ws']]){ let v=0;
    if(island==='home' && bld[mk] && bld[mk].st===1 && proc[mk].some(j=>!jobDone(j))){ const c=bgeoOf(mk).cnt[0]; v=Math.max(0,1-Math.hypot(c[0]+.5-P.x,c[2]+.5-P.z)/14)*.8; }
    loopVol(k,v,dt); }
  /* rain on top of everything: your file, or a soft built-in hiss */
  const rv=flight?0:wAmt.rain*(under>.5?.25:1);
  if(hasSnd('wx_rain')) loopVol('wx_rain',rv*.8,dt); else rainHiss(rv); }
let rainG=null;
function rainHiss(v){ if(!rainG){ if(v<=0) return; const s=ac.createBufferSource(); s.buffer=noiseBuf; s.loop=true; const lp=filt('lowpass',2200), hp=filt('highpass',400); rainG=ac.createGain(); rainG.gain.value=0; s.connect(hp); hp.connect(lp); lp.connect(rainG); rainG.connect(master); s.start(); }
  rainG.gain.setTargetAtTime(v*.11,ac.currentTime,.8); }
function setMusic(v){ opt.music=v; if(!ac) return; const t=ac.currentTime; musicG.gain.cancelScheduledValues(t); musicG.gain.setTargetAtTime(v?1:0,t,.6); }
function setMuted(v){ opt.muted=v; $('#bSnd').setAttribute('aria-pressed',String(!v)); if(master){ const t=ac.currentTime; master.gain.cancelScheduledValues(t); master.gain.setTargetAtTime(v?0:.9,t,.08); } dirtySave=true; }
function out(node,wet){ let n=node; if(PAN){ const p=ac.createStereoPanner(); p.pan.value=PAN; node.connect(p); n=p; } n.connect(vbus); if(wet){ const s=ac.createGain(); s.gain.value=wet; n.connect(s); s.connect(rev); } }
function envG(t,a,peak,d){ const g=ac.createGain(); g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(Math.max(peak,.0002),t+a); g.gain.exponentialRampToValueAtTime(.0001,t+a+d); return g; }
function osc(type,f,t,d){ const o=ac.createOscillator(); o.type=type; o.frequency.setValueAtTime(f,t); o.start(t); o.stop(t+d+.05); return o; }
function noise(t,d){ const s=ac.createBufferSource(); s.buffer=noiseBuf; s.start(t,Math.random()*.5); s.stop(t+d+.05); return s; }
function filt(type,f,Q){ const b=ac.createBiquadFilter(); b.type=type; b.frequency.value=f; if(Q) b.Q.value=Q; return b; }
function nz(t,d,type,f,Q,v,wet,dest){ const n=noise(t,d), b=filt(type,f,Q), g=envG(t,.004,v,d); n.connect(b); b.connect(g); if(dest) g.connect(dest); else out(g,wet); return b; }
const VI={
  lua(f,t,v){ const g=envG(t,.06,.2*v,.6), lp=filt('lowpass',3000), o=osc('triangle',f,t,.7), o2=osc('sine',f*2,t,.7), g2=ac.createGain(), l=osc('sine',5.2,t,.7), lg=ac.createGain();
    g2.gain.value=.18; lg.gain.value=f*.007; l.connect(lg); lg.connect(o.frequency); lg.connect(o2.frequency); o.connect(g); o2.connect(g2); g2.connect(g);
    const n=noise(t,.15), bp=filt('bandpass',f*1.6,1.5), ng=envG(t,.02,.05*v,.12); n.connect(bp); bp.connect(ng); ng.connect(lp); g.connect(lp); out(lp,.35); },
  dauxanh(f,t,v){ f*=2; const g=envG(t,.004,.13*v,1.5), c=osc('sine',f,t,1.6), m=osc('sine',f*3.5,t,1.6), mg=ac.createGain();
    mg.gain.setValueAtTime(f*2,t); mg.gain.exponentialRampToValueAtTime(1,t+.8); m.connect(mg); mg.connect(c.frequency); c.connect(g); out(g,.5); },
  khoai(f,t,v){ f/=4; const g=envG(t,.01,.34*v,.7), lp=filt('lowpass',520), o=osc('triangle',f,t,.75), s=osc('sine',f,t,.75); o.connect(lp); s.connect(lp); lp.connect(g); out(g,.1); },
  raumuong(t,v){ const g=envG(t,.002,.28*v,.09), o=ac.createOscillator(); o.type='sine'; o.frequency.setValueAtTime(980,t); o.frequency.exponentialRampToValueAtTime(640,t+.05); o.start(t); o.stop(t+.15); o.connect(g);
    const n=noise(t,.03), hp=filt('highpass',2500), ng=envG(t,.001,.05*v,.02); n.connect(hp); hp.connect(ng); ng.connect(g); out(g,.25); },
  ngo(t,v){ const n=noise(t,.12), bp=filt('bandpass',6800,1.2), hp=filt('highpass',3200), g=envG(t,.015,.13*v,.08); n.connect(bp); bp.connect(hp); hp.connect(g); out(g,.15); },
  bido(t,v){ const g=envG(t,.003,.6*v,.42), o=ac.createOscillator(); o.type='sine'; o.frequency.setValueAtTime(125,t); o.frequency.exponentialRampToValueAtTime(46,t+.16); o.start(t); o.stop(t+.5); o.connect(g); out(g,.08); }};
function cropVoice(c,ni,t,v,pan){ if(!ac || opt.muted) return; const fk='inst_'+c;
  if(hasSnd(fk)){ const f=NOTES[clamp(ni|0,0,NOTES.length-1)], d=Math.max(0,(t-ac.currentTime)*1000); setTimeout(()=>playSnd(fk,.7*v,SND_OPT[fk].pitch?f/293.66:1,pan||0,.3,musicG),d); return; }
  if(!CV[c]) return; const k=CV[c]; PAN=pan||0; try{ if(MEL[k]) VI[k](NOTES[clamp(ni|0,0,NOTES.length-1)],t,v); else VI[k](t,v); } finally { PAN=0; } }
function panOf(x,z){ const s=toScreen(V3.set(x+.5,G+1,z+.5)); return clamp(s.x/Math.max(1,W_)*2-1,-1,1)*.6; }
function whoosh(len,p0,p1,vol){
  const t=ac.currentTime+.03, s=ac.createBufferSource(), bp=filt('bandpass',300,.6), g=ac.createGain(), p=ac.createStereoPanner(), hs=filt('highpass',3500), hg=ac.createGain(), v=vol||.07;
  s.buffer=noiseBuf; s.loop=true; bp.frequency.setValueAtTime(260,t); bp.frequency.linearRampToValueAtTime(820,t+len*.45); bp.frequency.linearRampToValueAtTime(320,t+len);
  g.gain.setValueAtTime(.0001,t); g.gain.linearRampToValueAtTime(v,t+len*.35); g.gain.linearRampToValueAtTime(.0001,t+len);
  hg.gain.setValueAtTime(.0001,t); hg.gain.linearRampToValueAtTime(v*.17,t+len*.4); hg.gain.linearRampToValueAtTime(.0001,t+len*.95);
  p.pan.setValueAtTime(p0,t); p.pan.linearRampToValueAtTime(p1,t+len); s.connect(bp); bp.connect(g); s.connect(hs); hs.connect(hg); hg.connect(p); g.connect(p); p.connect(master);
  const w=ac.createGain(); w.gain.value=.4; p.connect(w); w.connect(rev); s.start(t); s.stop(t+len+.1); }
function tone(f,t,d,type,v,dest,wet){ const o=ac.createOscillator(), g=ac.createGain(); o.type=type||'sine'; o.frequency.setValueAtTime(f,t); g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(v,t+.008); g.gain.exponentialRampToValueAtTime(.0004,t+d);
  o.connect(g); g.connect(dest||vbus); if(wet){ const s=ac.createGain(); s.gain.value=wet; g.connect(s); s.connect(rev); } o.start(t); o.stop(t+d+.05); return o; }
function chimes(){ if(!ac || !opt.music || opt.muted || document.hidden || wind.on || curRegion!==1) return; const t=ac.currentTime; if(t<chimeAt) return;
  const n=1+Math.floor(Math.random()*3); for(let i=0;i<n;i++){ const f=PENTA[3+Math.floor(Math.random()*7)]; if(hasSnd('chime')) setTimeout(()=>playSnd('chime',.35,f/293.66,(Math.random()-.5)*.8,.6,musicG),50+i*240); else tone(f,t+.05+i*.24,1.6,'sine',.04,musicG,.6); } chimeAt=t+2+Math.random()*3; }
const STONY=new Set([STN,RCK,DRK,MOS,BRK,CPR,IRN,CRY,CRK,SNW]);
const SYN=new Set(['place','break','err','soil','harvest','coin','chop','fell','mine','crystal','dig','chest','levelup','cast','plop','bite','catch','water','feed','cluck','quack','baa','moo','oink','thunder','owl','jump','land','step']);
const STEP_OF=t=>P.water?'step_water':t===GRS?'step_grass':t===SAN?'step_sand':t===SNW?'step_snow':(t===PLK||t===BPK)?'step_wood':(t===PTH||t===DRT||t===FRM||t===FLD)?'step_dirt':'step_stone';
function sfx(k,arg){ if(!ac || opt.muted) return;
  if(k==='step'){ const sk=STEP_OF(arg); if(hasSnd(sk)){ playSnd(sk,.45); return; } }
  else { const pan=typeof arg==='number'?arg:0; if(hasSnd(k)){ playSnd(k,.9,0,pan); return; } if(SND_FALLBACK[k] && !SYN.has(k)) return sfx(SND_FALLBACK[k],arg); if(!SYN.has(k)) return; }
  const t=ac.currentTime+.005;
  switch(k){
    case 'place':{ const o=tone(420,t,.11,'triangle',.14); o.frequency.exponentialRampToValueAtTime(760,t+.08); break; }
    case 'break':{ tone(240,t,.12,'square',.04); const o=tone(180,t,.12,'triangle',.12); o.frequency.exponentialRampToValueAtTime(60,t+.1); nz(t,.18,'bandpass',900,1,.12,.1); break; }
    case 'err':tone(150,t,.16,'square',.05); tone(140,t+.09,.16,'square',.05); break;
    case 'soil':tone(170,t,.1,'sine',.12); nz(t,.12,'lowpass',700,0,.08); break;
    case 'harvest':[5,7,9].forEach((n,i)=>tone(PENTA[n],t+i*.06,.35,'triangle',.13,null,.35)); break;
    case 'coin':tone(1318.5,t,.09,'square',.045); tone(1760,t+.07,.3,'square',.045,null,.2); break;
    case 'chop':{ const o=tone(210,t,.14,'triangle',.24); o.frequency.exponentialRampToValueAtTime(110,t+.12); nz(t,.07,'bandpass',1500,1.2,.14,.15); break; }
    case 'fell':{ const b=nz(t,1.1,'lowpass',2400,0,.16,.3); b.frequency.exponentialRampToValueAtTime(220,t+1); const o=tone(90,t+.75,.5,'sine',.35); o.frequency.exponentialRampToValueAtTime(40,t+1.2); break; }
    case 'mine':tone(1350+Math.random()*200,t,.07,'square',.03); nz(t,.08,'bandpass',2600,2,.12,.2); tone(300,t,.09,'triangle',.08); break;
    case 'crystal':[1567.98,2093,2637].forEach((f,i)=>tone(f,t+i*.05,.9,'sine',.05,null,.7)); break;
    case 'dig':nz(t,.22,'lowpass',600,0,.22,.05); tone(160,t,.12,'sine',.1); break;
    case 'chest':[0,2,4,5,7,9].forEach((n,i)=>tone(PENTA[n]*(i>3?1:1),t+i*.08,.6,'triangle',.11,null,.5)); [1760,2349,2637].forEach((f,i)=>tone(f,t+.5+i*.07,.8,'sine',.04,null,.8)); break;
    case 'levelup':[523.25,659.25,783.99,1046.5,1318.5].forEach((f,i)=>tone(f,t+i*.07,.5,'triangle',.1,null,.5)); break;
    case 'cast':{ const b=nz(t,.3,'bandpass',2200,1.5,.08,.1); b.frequency.exponentialRampToValueAtTime(500,t+.28); break; }
    case 'plop':{ const o=tone(560,t,.14,'sine',.12); o.frequency.exponentialRampToValueAtTime(170,t+.12); nz(t,.1,'lowpass',1400,0,.06,.2); break; }
    case 'bite':tone(880,t,.06,'square',.05); tone(1174.7,t+.08,.09,'square',.05); break;
    case 'catch':nz(t,.35,'bandpass',900,.8,.2,.2); [4,6,8].forEach((n,i)=>tone(PENTA[n],t+.1+i*.07,.4,'sine',.14,null,.4)); break;
    case 'water':{ const b=nz(t,.7,'bandpass',2600,.8,.1,.25); b.frequency.exponentialRampToValueAtTime(1200,t+.65); [0,1,2,3].forEach(i=>{ const o=tone(900+Math.random()*500,t+.35+i*.11,.08,'sine',.05,null,.3); o.frequency.exponentialRampToValueAtTime(380,t+.43+i*.11); }); break; }
    case 'feed':[0,1,2,3,4].forEach(i=>nz(t+i*.07,.05,'bandpass',3200+Math.random()*900,3,.07,.1)); break;
    case 'cluck':[[520,0],[430,.08],[580,.17]].forEach(([f,d])=>tone(f,t+d,.06,'square',.035,null,.2)); break;
    case 'quack':[0,.17].forEach(d=>{ const o=tone(430,t+d,.13,'sawtooth',.045,null,.2); o.frequency.exponentialRampToValueAtTime(250,t+d+.11); }); break;
    case 'baa':{ const o=tone(330,t,.55,'sawtooth',.045,null,.3); o.frequency.linearRampToValueAtTime(290,t+.5); tone(335,t,.55,'sine',.03,null,.3); break; }
    case 'oink':[0,.16].forEach(d=>{ const o=tone(260,t+d,.12,'sawtooth',.05,null,.15); o.frequency.exponentialRampToValueAtTime(180,t+d+.1); nz(t+d,.1,'bandpass',500,2,.06,.1); }); break;
    case 'thunder':{ const b=nz(t,2.6,'lowpass',260,0,.5,.4); b.frequency.exponentialRampToValueAtTime(70,t+2.4); nz(t,.25,'bandpass',900,.7,.25,.3); break; }
    case 'owl':[0,.32].forEach((d,i)=>{ const o=tone(i?380:430,t+d,.28,'sine',.06,null,.5); o.frequency.exponentialRampToValueAtTime(i?350:400,t+d+.25); }); break;
    case 'moo':{ const o=tone(135,t,.9,'sawtooth',.06,null,.35); o.frequency.exponentialRampToValueAtTime(100,t+.8); tone(270,t,.8,'sine',.025,null,.35); break; }
    case 'jump':{ const o=tone(330,t,.12,'sine',.06); o.frequency.exponentialRampToValueAtTime(560,t+.1); break; }
    case 'land':{ const o=tone(130,t,.14,'sine',.18); o.frequency.exponentialRampToValueAtTime(60,t+.12); break; }
    case 'step':{ const s=arg; if(P.water){ nz(t,.12,'bandpass',1100,.8,.06,.1); break; }
      if(STONY.has(s)) nz(t,.04,'bandpass',2300,2.5,.05,.12); else if(s===SAN) nz(t,.07,'highpass',2200,0,.035,.05);
      else if(s===PLK){ tone(170,t,.06,'sine',.07); nz(t,.04,'bandpass',900,1,.03); } else nz(t,.06,'lowpass',800,0,.06,.04); break; } } }
function ambience(){ if(!ac || opt.muted || !opt.music || document.hidden || !started || sndAmbOn) return; const t=ac.currentTime; if(t<ambAt) return; const r=curRegion; PAN=(Math.random()-.5)*1.4;
  try{
    if(r===1 || r===2){ const n=2+Math.floor(Math.random()*3), f=2300+Math.random()*900; for(let i=0;i<n;i++){ const o=tone(f,t+i*.11,.08,'sine',.022,null,.3); o.frequency.exponentialRampToValueAtTime(f*1.35,t+i*.11+.06); } ambAt=t+(r===2?2.5:4)+Math.random()*5; }
    else if(r===3){ for(let i=0;i<3;i++) nz(t+i*.09,.06,'bandpass',4800+Math.random()*900,9,.03,.2); if(Math.random()<.35){ const o=tone(190,t+.3,.18,'square',.02); o.frequency.exponentialRampToValueAtTime(140,t+.46); } ambAt=t+1.5+Math.random()*2.5; }
    else if(r===6 || r===7){ const f=900+Math.random()*700, o=tone(f,t,.09,'sine',.05,null,.9); o.frequency.exponentialRampToValueAtTime(f*.6,t+.07); ambAt=t+1.2+Math.random()*3; }
    else if(r===4){ whoosh(2.4,PAN,-PAN,.035); ambAt=t+5+Math.random()*6; }
    else if(r===5 || r===8){ nz(t,.5,'lowpass',520,0,.03,.2); if(r===8 && Math.random()<.5){ const o=tone(2600,t+.4,.07,'sine',.02,null,.3); o.frequency.exponentialRampToValueAtTime(3300,t+.45); } ambAt=t+2+Math.random()*3; }
    else if(r===9){ const o=tone(1900,t,.5,'sine',.025,null,.6); o.frequency.exponentialRampToValueAtTime(1250,t+.45); ambAt=t+7+Math.random()*7; }
    else if(r===10){ whoosh(2.6,PAN,-PAN,.04); ambAt=t+4+Math.random()*5; }
    else if(r===11){ const f=700+Math.random()*500, o=tone(f,t,.12,'sine',.045,null,.95); o.frequency.exponentialRampToValueAtTime(f*.6,t+.1); ambAt=t+1.5+Math.random()*3; }
    else ambAt=t+3; } finally { PAN=0; } }

/* ================= the wind that sings: every 15–30 s a gust sweeps the farm; each crop it passes plays its instrument ================= */
const STEP8=30/85, WSPD=1/STEP8;
const wind={on:false,t0:0,dir:[1,0],start:0,len:1,next:-1,first:true,parts:[],seed:0,cx:HOME[0],cz:HOME[1]};
const windFront=()=>wind.start+WSPD*(clock-wind.t0);
function windEnv(){ const e=clock-wind.t0; return Math.max(0,Math.min(1,e/1.2,(wind.len-e)/1.2)); }
function windAmp(x,z){ if(!wind.on || reduce) return 0; const d=(x+.5)*wind.dir[0]+(z+.5)*wind.dir[1]-windFront(); return Math.exp(-d*d/2.5)*windEnv()*(.36+.12*Math.sin(clock*8+x*1.7+z*1.3)); }
const streaks=[]; for(let i=0;i<12;i++){ const m=new T.Mesh(BOXG,new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false})); m.visible=false; scene.add(m);
  const lf=new T.Mesh(BOXG,mtl(i%2?'#8ccf4a':'#f0b84a')); lf.scale.set(.16,.04,.1); lf.visible=false; scene.add(lf); streaks.push({m,lf}); }
function farmBox(){ let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9; for(const i of farms.keys()){ const [x,,z]=XYZ(i); x0=Math.min(x0,x); x1=Math.max(x1,x); z0=Math.min(z0,z); z1=Math.max(z1,z); }
  if(x0>x1){ x0=HOME[0]-2; x1=HOME[0]+6; z0=HOME[1]-4; z1=HOME[1]+2; } return [x0,x1,z0,z1]; }
function startWind(){ const a=Math.floor(Math.random()*4)*Math.PI/2, dir=[Math.round(Math.cos(a)),Math.round(Math.sin(a))], [x0,x1,z0,z1]=farmBox();
  let p0=1e9,p1=-1e9; for(const x of [x0,x1+1]) for(const z of [z0,z1+1]){ const p=x*dir[0]+z*dir[1]; p0=Math.min(p0,p); p1=Math.max(p1,p); }
  Object.assign(wind,{on:true,t0:clock,dir,start:p0-4,len:(p1-p0+8)/WSPD,seed:(Math.random()*1000)|0,cx:(x0+x1+1)/2,cz:(z0+z1+1)/2});
  if(Math.hypot(P.x-wind.cx,P.z-wind.cz)>42) return;
  if(wind.first && farms.size){ wind.first=false; toast('Một cơn gió thổi qua ruộng: cây trồng đung đưa và hát theo gió.',4500); }
  if(!ac || opt.muted) return; const sx=dir[0]*Math.cos(view.yaw)-dir[1]*Math.sin(view.yaw); if(hasSnd('wind_gust')) playSnd('wind_gust',.8,1,-sx*.5); else whoosh(wind.len,-sx*.7,sx*.7);
  if(!opt.music) return;
  const list=[]; let q0=1e9,q1=-1e9;
  for(const [i,f] of farms){ const st=cropStage(f); if(st<0 || st>3) continue; const [x,y,z]=XYZ(i); if(get(x,y+1,z)!==AIR) continue; const q=-x*dir[1]+z*dir[0]; q0=Math.min(q0,q); q1=Math.max(q1,q); list.push({c:f.c,st,x,y,z,q}); }
  const N=NOTES.length, span=Math.max(4,q1-q0), base=ac.currentTime+.06, slots=new Map();
  for(const n of list){ const p=(n.x+.5)*dir[0]+(n.z+.5)*dir[1], k=Math.max(0,Math.round((p-wind.start)/WSPD/STEP8)); n.ni=Math.round((n.q-q0)/span*(N-1)); n.v=VOL[n.st]; if(!slots.has(k)) slots.set(k,[]); slots.get(k).push(n); }
  for(const [k,arr] of slots){ const t=base+k*STEP8, g=Math.min(1,1.6/Math.sqrt(arr.length)), beat={};
    for(const n of arr){ if(MEL[CV[n.c]]) cropVoice(n.c,n.ni,t,n.v*g,panOf(n.x,n.z)); else if(!beat[n.c] || beat[n.c].v<n.v) beat[n.c]=n;
      wind.parts.push({x:n.x+.5,y:n.y+1.5,z:n.z+.5,t:clock+(t-ac.currentTime),c:ITEM[n.c].c,g:null}); }
    for(const c in beat) cropVoice(c,0,t,beat[c].v,panOf(beat[c].x,beat[c].z)); } }
function noteGlyph(hex){ const g=new T.Group(), a=new T.Mesh(BOXG,new T.MeshBasicMaterial({color:new T.Color().fromArray(lin(hex))})); a.scale.set(.22,.16,.06); g.add(a);
  const dm=new T.MeshBasicMaterial({color:new T.Color().fromArray(lin('#3a2a1c'))}), b=new T.Mesh(BOXG,dm); b.scale.set(.04,.42,.04); b.position.set(.1,.24,0); g.add(b);
  const c=new T.Mesh(BOXG,dm); c.scale.set(.16,.05,.04); c.position.set(.17,.43,0); c.rotation.z=-.5; g.add(c); return g; }
function windTick(dt){
  if(island!=='home'){ wind.on=false; for(const s of streaks) s.m.visible=s.lf.visible=false; return; }
  if(wind.next<0) wind.next=clock+12+Math.random()*10;
  if(wind.on && clock-wind.t0>wind.len) wind.on=false;
  if(!wind.on && clock>=wind.next){ startWind(); wind.next=clock+wind.len+15+Math.random()*15; }
  const env=wind.on?windEnv():0, f=windFront(), d=wind.dir, ang=Math.atan2(d[0],d[1]), offC=-wind.cx*d[1]+wind.cz*d[0];
  streaks.forEach((s,k)=>{ const on=wind.on && !reduce && Math.hypot(P.x-wind.cx,P.z-wind.cz)<60; s.m.visible=s.lf.visible=on; if(!on) return;
    const off=offC+(k-5.5)*2.2+(hash(k,wind.seed,3)-.5)*1.6, lag=hash(k,wind.seed,5)*4, pos=f-lag, x=d[0]*pos-d[1]*off, z=d[1]*pos+d[0]*off, y=G+2.2+hash(k,wind.seed,7)*3+Math.sin(clock*3+k)*.25;
    s.m.position.set(x,y,z); s.m.rotation.y=ang; s.m.scale.set(.05,.03,1.1+hash(k,wind.seed,9)*.9); s.m.material.opacity=.6*env;
    s.lf.visible=on && k%3===0; s.lf.position.set(x+d[1]*.6,y-.3+Math.sin(clock*6+k)*.2,z-d[0]*.6); s.lf.rotation.set(clock*5+k,clock*4+k,0); });
  for(let i=wind.parts.length-1;i>=0;i--){ const p=wind.parts[i], age=clock-p.t; if(age<0) continue;
    if(!p.g){ p.g=noteGlyph(p.c); p.g.position.set(p.x,p.y,p.z); scene.add(p.g); }
    if(age>1.4){ scene.remove(p.g); p.g.children.forEach(m=>m.material.dispose()); wind.parts.splice(i,1); continue; }
    const s=age<.15?age/.15:age>1.05?Math.max(0,(1.4-age)/.35):1; p.g.position.set(p.x+Math.sin(age*5)*.15,p.y+age*1.3,p.z); p.g.scale.setScalar(Math.max(.01,s)); p.g.quaternion.copy(cam.quaternion); } }
