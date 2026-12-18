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
  else if(was==='rain'||was==='storm') toast(k==='clear'?'Mưa đã tạnh, trời quang trở lại.':'Mưa đã tạnh.',3200);
  else if(k==='fog') toast('Sương mù kéo tới, nhìn không xa được.',2800); }
const wetNow=()=>wx.k==='rain'||wx.k==='storm';

/* Camera-centred sky. Ray directions and celestial lights share world axes. */
const atmosphere={
  zenith:{value:new T.Color()}, horizon:{value:scene.fog.color}, solar:{value:new T.Vector3()},
  daylight:{value:1}, cover:{value:0}, twilight:{value:0}, drift:{value:0}, pulse:{value:0}, low:{value:false}
};
const dome=new T.Mesh(new T.SphereGeometry(450,32,20),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms:atmosphere,
  vertexShader:`
    varying vec3 ray;
    void main(){ ray=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader:`
    varying vec3 ray;
    uniform vec3 zenith,horizon,solar;
    uniform float daylight,cover,twilight,drift,pulse;
    uniform bool low;
    float hash(vec2 p){
      vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));
      a+=dot(a,a.yzx+33.33);
      return fract((a.x+a.y)*a.z);
    }
    float noise2d(vec2 p){
      vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
                 mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
    }
    void main(){
      vec3 d=normalize(ray);
      float y=max(d.y,0.), a=dot(d,solar), sunward=max(a,0.), moonward=max(-a,0.);
      vec3 col=mix(horizon,zenith,1.-exp(-3.8*y));
      col+=twilight*vec3(.68,.19,.042)*pow(sunward,6.)*exp(-4.*y);
      float clear=1.-cover*.92;
      col+=clear*daylight*vec3(1.,.72,.38)*(.37*pow(sunward,75.)+2.*smoothstep(.99979,.99987,a));
      col+=clear*(1.-daylight)*vec3(.68,.78,1.)*(.14*pow(moonward,80.)+smoothstep(.99967,.99977,-a));
      if(y>.001){
        vec2 st=d.xz/(y+1.)*280.;
        float star=step(.987,hash(floor(st)))*(1.-smoothstep(.015,.19,length(fract(st)-.5)));
        col+=vec3(star*clear*(1.-daylight)*smoothstep(.02,.22,y));
        vec2 p=d.xz/(y+.09)*2.1+vec2(drift,.26*drift);
        float v=.6*noise2d(p)+.27*noise2d(p*2.17+9.);
        v+=low?.065:.13*noise2d(p*5.3);
        float cloud=smoothstep(.6-.54*cover,.83-.52*cover,v)*smoothstep(0.,.14,y);
        vec3 vapour=mix(vec3(.037,.055,.105),vec3(1.,.98,.93),daylight);
        vapour*=1.13-.47*v-.48*cover;
        vapour+=vec3(.55,.18,.05)*twilight*sunward;
        col=mix(col,vapour,cloud*.94);
      }
      gl_FragColor=vec4(col+vec3(.48,.63,1.)*pulse,1.);
      #include <encodings_fragment>
    }`
}));
dome.renderOrder=-1000; dome.frustumCulled=false; scene.add(dome);

/* Centre the shadow map on whole texels in light space. */
const shadowX=new T.Vector3(), shadowY=new T.Vector3(), worldUp=new T.Vector3(0,1,0);
function placeSun(){
  const step=2*sun.shadow.camera.right/sun.shadow.mapSize.x;
  const target=sun.target.position.copy(camT);
  shadowX.crossVectors(worldUp,SUNDIR).normalize();
  shadowY.crossVectors(SUNDIR,shadowX);
  for(const axis of [shadowX,shadowY]){
    const x=target.dot(axis);
    target.addScaledVector(axis,Math.round(x/step)*step-x);
  }
  sun.position.copy(target).addScaledVector(SUNDIR,80);
}


/* Keep drops in world space as the player turns and moves. */
const RAIN_N=1900, rainPos=new Float32Array(RAIN_N*6), rainV=new Float32Array(RAIN_N);
const rainGeo=new T.BufferGeometry(); rainGeo.setAttribute('position',new T.BufferAttribute(rainPos,3));
const rainMat=new T.LineBasicMaterial({color:0xcfe2f2,transparent:true,opacity:0,depthWrite:false});
const rain=new T.LineSegments(rainGeo,rainMat); rain.frustumCulled=false; rain.visible=false; scene.add(rain);
for(let i=0;i<RAIN_N;i++) rainV[i]=14+Math.random()*9;
function tickRain(dt,show){
  const reset=!rain.visible;
  rain.visible=show>.02; if(!rain.visible) return;
  const n=Math.floor((opt.light?650:RAIN_N)*show);
  rainGeo.setDrawRange(0,2*n);
  rainMat.opacity=(.28+.22*show)*(.58+.42*atmosphere.daylight.value);
  const cx=(cam.position.x+P.x)/2, cz=(cam.position.z+P.z)/2;
  const base=P.y-5, height=Math.max(24,cam.position.y-base+6);
  const wind=show*(3+2.2*Math.sin(clock*.69)+4*show), cross=1.3*Math.cos(clock*.37);
  const wrap=(x,size)=>x-size*Math.floor(x/size);
  for(let i=0;i<n;i++){
    const o=i*6, v=rainV[i], t=.016+.013*show;
    let x=rainPos[o], y=rainPos[o+1], z=rainPos[o+2];
    if(reset||!rainPos[o+4]){
      x=cx+40*(Math.random()-.5); z=cz+40*(Math.random()-.5); y=base+height*Math.random();
    }
    x=cx-20+wrap(x+wind*dt-cx+20,40); z=cz-20+wrap(z+cross*dt-cz+20,40);
    y=base+wrap(y-v*dt-base,height);
    rainPos[o]=x; rainPos[o+1]=y; rainPos[o+2]=z;
    rainPos[o+3]=x-wind*t; rainPos[o+4]=y+v*t; rainPos[o+5]=z-cross*t;
  }
  rainGeo.attributes.position.needsUpdate=true;
}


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
  if(Date.now()>wx.until && (!COOP.on || COOP.leader)) setWeather(pickWeather());
  const k=wx.k, rate=Math.min(1,dt*.14), indoor=under>.5;
  const tc=({cloudy:.6,rain:.85,storm:1,fog:.5})[k]||0; wAmt.cloud+=clamp(tc-wAmt.cloud,-rate,rate);
  const tr=k==='storm'?1:k==='rain'?.7:0, tf=k==='fog'?1:0;
  wAmt.rain+=(tr-wAmt.rain)*rate; wAmt.fog+=(tf-wAmt.fog)*rate;
  const h=gameHour(), angle=(h-6)*Math.PI/12, elevation=Math.sin(angle);
  const cl=wAmt.cloud, f=sstep(-.24,.24,elevation);
  const dusk=(1-sstep(.015,.36,Math.abs(elevation)))*(1-.85*cl);
  const high=sstep(0,.78,elevation), moon=sstep(.02,.48,-elevation);
  const u=atmosphere, solar=u.solar.value.set(-Math.cos(angle),.92*elevation,.39*elevation).normalize();
  // Direct light fades to zero at the horizon before switching to the moon.
  SUNDIR.copy(solar).multiplyScalar(elevation<0?-1:1);
  SUNDIR.y=Math.max(.13,SUNDIR.y); SUNDIR.normalize(); placeSun();
  if(k==='storm' && !indoor && !flight && (boltT-=dt)<=0){ boltT=8+Math.random()*14; lightning(); }
  flashA=Math.max(0,flashA-dt*3.2);
  const burst=reduce||indoor?0:flashA*flashA*.48;
  const beam=sstep(0,.22,elevation)*(.57+.34*high);
  sun.intensity=(beam+.105*moon)*(1-.965*cl)*(1-.62*wAmt.fog);
  sun.color.copy(CNIGHT.sun).lerp(CDAY.sun,f).lerp(CDUSK,dusk*.88);
  hemi.intensity=.21+.36*f+cl*(.04+.11*f)+burst;
  hemi.color.copy(CNIGHT.sky).lerp(CDAY.sky,f).lerp(CGREY,cl*.36);
  hemi.groundColor.copy(CNIGHT.gnd).lerp(CDAY.gnd,f).lerp(CDUSK,dusk*.25);
  fillL.intensity=.055+.105*f+burst*.4;
  tmpC.copy(CGREY).multiplyScalar((.12+.88*f)*(1-.47*wAmt.rain));
  scene.fog.color.copy(CNIGHT.fog).lerp(CDAY.fog,f).lerp(CDUSK,dusk*.61).lerp(tmpC,cl*.92);
  const mist=Math.max(wAmt.fog,.48*wAmt.rain,.16*cl);
  scene.fog.far=lodR*(1-.72*mist);
  scene.fog.near=(opt.light?46:66)*(1-.89*mist);
  dome.position.copy(cam.position);
  u.zenith.value.setHex(0x09132e).lerp(tmpC.setHex(0x489bd9),f).lerp(scene.fog.color,cl*.75);
  u.twilight.value=dusk; u.daylight.value=f; u.cover.value=cl;
  u.low.value=opt.light; u.pulse.value=burst;
  if(!reduce) u.drift.value+=dt*(.012+.048*wAmt.rain);
  const cm=cloudG.children[0];
  if(cm){
    cm.material.emissive.copy(scene.fog.color).multiplyScalar(.13+.18*f);
    cm.material.color.setHex(0xffffff).lerp(CGREY,cl*.75);
  }
  waterMat.emissiveIntensity=(.035+.145*f)*(1-.55*cl)*(1+.18*Math.sin(clock*1.6));
  const lamp=(1-f)*.82;
  if(lamp>lantern.intensity){ lantern.intensity=lamp; lantern.position.set(P.x,P.y+1.6,P.z); }


  /* rain, rain watering, lightning */
  tickRain(dt,indoor||flight?0:wAmt.rain);
  if(wetNow() && wAmt.rain>.4 && (rainWaterT-=dt)<=0){ rainWaterT=4; const n=rainWater(); if(n && started) float(`Mưa tưới ${n} ô ruộng`,V1.set(P.x,P.y+2.4,P.z)); }
  /* HUD clock */
  const hud=hhmm()+'|'+k+'|'+(f>.3)+'|'+dayNum(); if(hud!==skyHud){ skyHud=hud; clockEl.textContent=hhmm(); wxIco.textContent=f>.3?WEATHER[k].ico:WEATHER[k].nico; wxEl.textContent=`Ngày ${dayNum()} · ${f>.3||!WEATHER[k].nn?WEATHER[k].n:WEATHER[k].nn}`; } }
function skySave(){ return {e:skyEpoch,k:wx.k,u:wx.until}; }
function skyLoad(d){ if(d && Number.isFinite(+d.e)){ skyEpoch=+d.e; if(WEATHER[d.k]) wx={k:d.k,until:Math.min(+d.u||0,Date.now()+10*60e3)}; } }
