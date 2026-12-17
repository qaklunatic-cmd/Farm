/* ================= day, night and weather =================
   One game day: daytime 06:00–18:00 lasts 30 real minutes, the night 18:00–06:00 lasts 10 real minutes.
   The clock keeps running while the game is closed, like the crops. Weather changes every few minutes. */
const DAY_LEN=30*60, NIGHT_LEN=10*60, CYCLE=DAY_LEN+NIGHT_LEN;
let skyEpoch=Date.now()/1000-60;                                  // a new game starts just after 06:00
const cyc=()=>(((Date.now()/1000-skyEpoch)%CYCLE)+CYCLE)%CYCLE;
function gameHour(){ const s=cyc(); return s<DAY_LEN ? 6+12*s/DAY_LEN : (18+12*(s-DAY_LEN)/NIGHT_LEN)%24; }
const dayNum=()=>Math.floor((Date.now()/1000-skyEpoch)/CYCLE)+1;
const isNight=()=>{ const h=gameHour(); return h>=18.5 || h<5.5; };
/* 1 in full day, 0 at night, smooth through dawn (5–7h) and dusk (17–19h) */
function dayF(){ const h=gameHour(); return h>=7&&h<17?1:h>=19||h<5?0:h<7?sstep(5,7,h):1-sstep(17,19,h); }
function hhmm(){ const h=gameHour(), m=Math.floor((h%1)*60); return String(Math.floor(h)).padStart(2,'0')+':'+String(Math.floor(m/10)*10).padStart(2,'0'); }

const WEATHER={clear:{n:'Nắng',nn:'Trời quang',w:6,ico:'☀️',nico:'🌙'},cloudy:{n:'Nhiều mây',w:3,ico:'⛅',nico:'☁️'},rain:{n:'Mưa',w:2,ico:'🌧️',nico:'🌧️'},storm:{n:'Mưa giông',w:.7,ico:'⛈️',nico:'⛈️'},fog:{n:'Sương mù',w:1,ico:'🌫️',nico:'🌫️'}};
let wx={k:'clear',until:Date.now()+6*60e3};                          // current weather and when it changes
const wAmt={cloud:0,rain:0,fog:0};                                   // smoothed amounts actually shown
function pickWeather(){ const desert=island==='desert', h=gameHour(); let list=Object.keys(WEATHER).filter(k=>!(desert && (k==='rain'||k==='storm'||k==='fog')) && !(k==='fog' && h>10 && h<17));
  let tot=list.reduce((a,k)=>a+WEATHER[k].w,0), r=Math.random()*tot; for(const k of list){ r-=WEATHER[k].w; if(r<=0) return k; } return 'clear'; }
function setWeather(k,quiet){ if(k===wx.k){ wx.until=Date.now()+(4+Math.random()*5)*60e3; return; } const was=wx.k; wx={k,until:Date.now()+(k==='storm'?2.5+Math.random()*2:4+Math.random()*5)*60e3}; dirtySave=true;
  if(quiet || !started) return;
  if(k==='rain'||k==='storm'){ sfx('rain_start'); toast(k==='storm'?'Trời nổi giông! Mưa sẽ tưới giúp ruộng, nhưng coi chừng sấm sét.':'Trời đổ mưa. Ruộng trên Đảo Nhà được tưới tự động.',3600); }
  else if(was==='rain'||was==='storm') toast(k==='clear'?'Mưa tạnh, nắng lên rồi. Nhìn lên trời xem có cầu vồng không!':'Mưa đã tạnh.',3200);
  else if(k==='fog') toast('Sương mù kéo tới, nhìn không xa được.',2800); }
const wetNow=()=>wx.k==='rain'||wx.k==='storm';

/* ---------- night sky and weather overlays (CSS layers under the 3D view) ---------- */
const skyN=document.createElement('div'), skyW=document.createElement('div'), flashEl=document.createElement('div');
skyN.style.cssText='position:fixed;inset:0;pointer-events:none;opacity:0;background:radial-gradient(1.5px 1.5px at 12% 18%,#fff 50%,transparent),radial-gradient(1px 1px at 27% 8%,#fff 50%,transparent),radial-gradient(1.5px 1.5px at 44% 22%,#fff 50%,transparent),radial-gradient(1px 1px at 61% 12%,#fff 50%,transparent),radial-gradient(2px 2px at 78% 6%,#fff 50%,transparent),radial-gradient(1px 1px at 88% 24%,#fff 50%,transparent),radial-gradient(1px 1px at 35% 30%,#fff 50%,transparent),radial-gradient(1.5px 1.5px at 70% 32%,#fff 50%,transparent),radial-gradient(40px 40px at 82% 14%,#fdf6d8 45%,rgba(253,246,216,.25) 55%,transparent 75%),linear-gradient(#0d1633 0%,#1c2a55 45%,#34406e 70%,#4a5279 100%)';
skyW.style.cssText='position:fixed;inset:0;pointer-events:none;opacity:0;background:linear-gradient(#6f7c88 0%,#97a3ad 55%,#b7c0c6 100%)';
flashEl.style.cssText='position:fixed;inset:0;pointer-events:none;opacity:0;background:#eef4ff;z-index:1';
{ const sk=document.getElementById('sky'); sk.after(skyN); skyN.after(skyW); document.body.append(flashEl); }

/* ---------- rain: falling streaks in a box around the camera ---------- */
const RAIN_N=opt.light?700:1600, rainPos=new Float32Array(RAIN_N*6), rainV=new Float32Array(RAIN_N);
const rainGeo=new T.BufferGeometry(); rainGeo.setAttribute('position',new T.BufferAttribute(rainPos,3));
const rainMat=new T.LineBasicMaterial({color:0xcfe2f2,transparent:true,opacity:0,depthWrite:false});
const rain=new T.LineSegments(rainGeo,rainMat); rain.frustumCulled=false; rain.visible=false; scene.add(rain);
for(let i=0;i<RAIN_N;i++){ rainV[i]=14+Math.random()*6; const o=i*6; rainPos[o]=(Math.random()-.5)*40; rainPos[o+1]=Math.random()*24; rainPos[o+2]=(Math.random()-.5)*40; }
function tickRain(dt,show){ rain.visible=show>.02; if(!rain.visible) return; rainMat.opacity=.55*show; const cx=cam.position.x, cz=cam.position.z, by=cam.position.y-12;
  for(let i=0;i<RAIN_N;i++){ const o=i*6; let x=rainPos[o], y=rainPos[o+1]-rainV[i]*dt, z=rainPos[o+2];
    if(y<0 || Math.abs(x)>20 || Math.abs(z)>20){ y=18+Math.random()*6; x=(Math.random()-.5)*40; z=(Math.random()-.5)*40; }
    rainPos[o]=x; rainPos[o+1]=y; rainPos[o+2]=z; rainPos[o+3]=x+.06; rainPos[o+4]=y+.55; rainPos[o+5]=z; }
  rain.position.set(cx,by,cz); rainGeo.attributes.position.needsUpdate=true; }

/* ---------- rain waters the farm on the home island ---------- */
let rainWaterT=0;
function rainWater(){ if(island!=='home') return; let n=0; const T0=now();
  for(const [i,f] of farms){ if(f.at || vox[i]!==FRM) continue; f.at=f.re ? T0-(CROP[f.c].t-CROP[f.c].re)*1000 : T0; n++; }
  if(n) dirtySave=true; return n; }

/* ---------- lightning ---------- */
let boltT=0, flashA=0;
function lightning(){ flashA=1; setTimeout(()=>sfx('thunder'),400+Math.random()*1600); }

/* ---------- colours ---------- */
const CDAY={sky:new T.Color(0xcfe6ff),gnd:new T.Color(0xa08c6e),fog:new T.Color(0xd6edf6),sun:new T.Color(0xffe7c2)};
const CNIGHT={sky:new T.Color(0x5d6fae),gnd:new T.Color(0x2e2c44),fog:new T.Color(0x1f2b4c),sun:new T.Color(0x9fb4ff)};
const CDUSK=new T.Color(0xffa565), CGREY=new T.Color(0x9aa6b0), tmpC=new T.Color();
const clockEl=document.getElementById('clockT'), wxEl=document.getElementById('wxT'), wxIco=document.getElementById('wxI');
let skyHud='';
function tickSky(dt){
  if(Date.now()>wx.until) setWeather(pickWeather());
  const k=wx.k, rate=Math.min(1,dt*.25), indoor=under>.5;
  const tc=({cloudy:.6,rain:.85,storm:1,fog:.5})[k]||0; wAmt.cloud+=clamp(tc-wAmt.cloud,-rate,rate);
  const tr=k==='storm'?1:k==='rain'?.7:0, tf=k==='fog'?1:0;
  wAmt.rain+=(tr-wAmt.rain)*rate; wAmt.fog+=(tf-wAmt.fog)*rate;
  const f=dayF(), h=gameHour(), dusk=Math.max(0,1-Math.abs(f-.5)*2)*(1-wAmt.cloud*.7), cl=wAmt.cloud;
  /* sun path: rises in the east, highest at noon; the moon takes over at night */
  if(f>.02){ const a=clamp((h-6)/12,0,1)*Math.PI; SUNDIR.set(-Math.cos(a)*.85,Math.max(.32,Math.sin(a)*1.1),.42).normalize(); }
  else SUNDIR.set(.45,1,-.35).normalize();
  sun.intensity=(.07+.68*f)*(1-.5*cl); sun.color.copy(CNIGHT.sun).lerp(CDAY.sun,f).lerp(CDUSK,dusk*.6);
  hemi.intensity=(.11+.44*f)*(1-.15*cl); hemi.color.copy(CNIGHT.sky).lerp(CDAY.sky,f).lerp(CGREY,cl*.35); hemi.groundColor.copy(CNIGHT.gnd).lerp(CDAY.gnd,f);
  fillL.intensity=.04+.16*f;
  scene.fog.color.copy(CNIGHT.fog).lerp(CDAY.fog,f).lerp(tmpC.copy(CGREY).multiplyScalar(.35+.65*f),cl*.6).lerp(CDUSK,dusk*.25);
  const ff=lodR*(1-.62*wAmt.fog)*(1-.18*wAmt.rain); scene.fog.far=ff; scene.fog.near=Math.min((opt.light?46:66)*(1-.75*wAmt.fog),ff*.6);
  skyN.style.opacity=(1-f).toFixed(3); skyW.style.opacity=(cl*.85*(.25+.75*f)).toFixed(3);
  const cm=cloudG.children[0]; if(cm){ cm.material.emissive.setHex(0x5a6672).multiplyScalar(.15+.85*f); cm.material.color.setHex(0xffffff).lerp(CGREY,cl*.7); }
  /* a little lantern glow around you at night */
  const lamp=(1-f)*.9; if(lamp>lantern.intensity) lantern.intensity=lamp, lantern.position.set(P.x,P.y+1.6,P.z);
  /* rain, rain watering, lightning */
  tickRain(dt,indoor||flight?0:wAmt.rain);
  if(wetNow() && wAmt.rain>.4 && (rainWaterT-=dt)<=0){ rainWaterT=4; const n=rainWater(); if(n && started) float(`Mưa tưới ${n} ô ruộng`,V1.set(P.x,P.y+2.4,P.z)); }
  if(k==='storm' && !indoor && (boltT-=dt)<=0){ boltT=8+Math.random()*14; lightning(); }
  flashA=Math.max(0,flashA-dt*3.2); flashEl.style.opacity=(flashA>.6?.55:flashA*.4).toFixed(2);
  /* HUD clock */
  const hud=hhmm()+'|'+k+'|'+(f>.3)+'|'+dayNum(); if(hud!==skyHud){ skyHud=hud; clockEl.textContent=hhmm(); wxIco.textContent=f>.3?WEATHER[k].ico:WEATHER[k].nico; wxEl.textContent=`Ngày ${dayNum()} · ${f>.3||!WEATHER[k].nn?WEATHER[k].n:WEATHER[k].nn}`; } }
function skySave(){ return {e:skyEpoch,k:wx.k,u:wx.until}; }
function skyLoad(d){ if(d && Number.isFinite(+d.e)){ skyEpoch=+d.e; if(WEATHER[d.k]) wx={k:d.k,until:Math.min(+d.u||0,Date.now()+10*60e3)}; } }
