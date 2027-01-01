'use strict';
// The 3D branch map. Loaded only when the visitor comes near it (see app.js).
{
const box=document.getElementById('map'),T=THREE,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const COLOR={erbil:'#c8261f',sulaymaniyah:'#ee5a24',ranya:'#6fa32c',soran:'#f2a51f'};
const FLAT=.015,LOW=.45,HIGH=.98,SLAB=.62;
// town names: Kurdish, English, Arabic, then where the name sits beside its dot
const towns={duhok:['دهۆک','Duhok','دهوك',.02,.25],zakho:['زاخۆ','Zakho','زاخو',.42,0],amedi:['ئامێدی','Amedi','العمادية',0,-.25],akre:['ئاکرێ','Akre','عقرة',0,.25],koya:['کۆیە','Koya','كويسنجق',0,-.25],halabja:['هەڵەبجە','Halabja','حلبجة',-.17,-.22],kalar:['کەلار','Kalar','كلار',-.02,.36]};
const pts=a=>{const r=[];for(let i=0;i<a.length;i+=2)r.push([a[i],a[i+1]]);return r};
const shape=a=>{const s=new T.Shape();pts(a).forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));return s};

const gl=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});
gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;gl.toneMapping=T.NoToneMapping;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(26,1,1,60),world=new T.Group();scene.add(world);

// light from the upper left, soft fill from the sky
scene.add(new T.HemisphereLight('#ffffff','#e0c4b4',1.25));
const sun=new T.DirectionalLight('#fff3e2',2.15);sun.position.set(-6,11,3);sun.castShadow=true;sun.shadow.mapSize.setScalar(innerWidth<700?1536:2048);sun.shadow.radius=5;sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;
Object.assign(sun.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:1,far:30});scene.add(sun);

// the printed top of the map
const X0=-4.6,Y0=-4.4,W=9.2,H=8.8,N=2048;
const sheet=()=>{const c=document.createElement('canvas');c.width=N;c.height=Math.round(N*H/W);const g=c.getContext('2d');g.scale(N/W,-N/W);g.translate(-X0,-Y0-H);g.lineJoin=g.lineCap='round';return [c,g]};
const path=(g,a,close)=>{g.beginPath();pts(a).forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));if(close)g.closePath()};
const roads=(g,main,small,edge)=>{for(const [w,c] of edge?[[.03,edge],[0,'']]:[[0,'']])for(const [big,a] of MAP.roads){path(g,a);g.lineWidth=(big?.06:.045)+w;g.strokeStyle=c||(big?main:small);g.stroke()}};
const tex=c=>{const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.repeat.set(1/W,1/H);t.offset.set(-X0/W,-Y0/H);return t};
const [landC,landG]=sheet(),landT=tex(landC);
const land=k=>{
  const g=landG;g.fillStyle='#f7f1e6';g.fillRect(X0,Y0,W,H);
  MAP.districts.forEach((a,i)=>{path(g,a,1);g.fillStyle=['#fbf5ea','#f4ebd8','#e6edd3','#f8efdf'][i%4];g.fill();g.lineWidth=.02;g.strokeStyle='#cdbfa4';g.stroke()});
  MAP.govs.forEach(a=>{path(g,a,1);g.lineWidth=.028;g.strokeStyle='#a08663';g.setLineDash([.09,.07]);g.stroke();g.setLineDash([])});
  roads(g,'#f0a030','#ffd06e','#fffdf8');
  g.save();g.textAlign='center';g.textBaseline='middle';
  for(const id in towns){const [x,y]=MAP.towns[id],[,,,lx,ly]=towns[id];g.save();g.translate(x,y);g.scale(1,-1);
    g.beginPath();g.arc(0,0,.055,0,7);g.fillStyle='#fff';g.fill();g.lineWidth=.03;g.strokeStyle='#6b5146';g.stroke();
    g.scale(.01,.01);g.font=`700 ${(k===1?27:31)*(id==='halabja'?.78:id==='kalar'?.88:1)}px "Noto Sans Arabic","Plus Jakarta Sans",sans-serif`;g.lineWidth=7;g.strokeStyle='#fbf7ef';g.strokeText(towns[id][k],lx*100,-ly*100);g.fillStyle='#5a4038';g.fillText(towns[id][k],lx*100,-ly*100);g.restore()}
  g.restore();landT.needsUpdate=true;
};
const [topC,topG]=sheet();for(const id in MAP.areas){path(topG,MAP.areas[id],1);topG.fillStyle=COLOR[id];topG.lineWidth=.1;topG.strokeStyle=COLOR[id];topG.fill();topG.stroke()}
topG.globalAlpha=.55;roads(topG,'#fff','#fff');const topT=tex(topC);

const solid=(a,depth,top,side,bevel)=>{const m=new T.Mesh(new T.ExtrudeGeometry(shape(a),{depth,curveSegments:1,bevelEnabled:!!bevel,bevelThickness:bevel,bevelSize:bevel*.6,bevelOffset:-bevel*.6,bevelSegments:2}),[top,side]);m.rotation.x=-Math.PI/2;m.castShadow=m.receiveShadow=true;return m};
const mat=o=>new T.MeshStandardMaterial({roughness:.82,metalness:0,...o});
// The land is a stack of separate plates, one on top of the other. None of them share a wall, so nothing flickers or mixes.
{let y=0;for(const [h,c,a] of [[.18,'#e6dac6',MAP.base],[.045,'#c3ae8f',MAP.rim],[.17,'#e0d2bb',MAP.base],[.045,'#c3ae8f',MAP.rim],[.18,'#dccdb4',MAP.base]]){
  const top=y===0,m=solid(a,h,top?mat({map:landT}):mat({color:c}),mat({color:c}),0);y-=h;m.position.y=y;world.add(m)}}

const areas={};
for(const id in MAP.areas){
  // A raised area stands on the land: its foot is always at ground level and only its height changes.
  const g=new T.Group(),b=.03,m=solid(MAP.areas[id],1-b*2,mat({map:topT,roughness:.6}),mat({color:new T.Color(COLOR[id]).multiplyScalar(.74),roughness:.65}),b);m.geometry.translate(0,0,b);m.userData.id=id;g.add(m);
  // location pin
  const pin=new T.Group(),v=[[0,0],[.03,.05],[.09,.22],[.165,.42]].map(p=>new T.Vector2(...p));for(let i=0;i<=14;i++){const a=-.25+i/14*(Math.PI/2+.25);v.push(new T.Vector2(Math.max(.2*Math.cos(a),0),.55+.2*Math.sin(a)))}
  const body=new T.Mesh(new T.LatheGeometry(v,40),new T.MeshStandardMaterial({color:'#fff',roughness:.25}));body.castShadow=true;
  const eye=new T.Mesh(new T.SphereGeometry(.105,24,18),new T.MeshStandardMaterial({color:COLOR[id],roughness:.4}));eye.position.set(0,.58,.115);
  const ring=new T.Mesh(new T.RingGeometry(.1,.17,40),new T.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.9}));ring.rotation.x=-Math.PI/2;ring.position.y=.045;
  const wave=new T.Mesh(ring.geometry,ring.material.clone());wave.rotation.x=-Math.PI/2;wave.position.y=.03;wave.visible=!calm;
  pin.add(body,eye,ring,wave);pin.scale.setScalar(1.35);const [x,y]=MAP.pins[id];pin.position.set(x,0,-y);pin.userData.id=id;g.add(pin);
  world.add(g);areas[id]={m,pin,wave,y:FLAT,to:calm?LOW:FLAT,hop:0,glow:0};for(const x of m.material)x.emissive.set(COLOR[id]),x.emissiveIntensity=0;
}
const floor=new T.Mesh(new T.PlaneGeometry(40,40),new T.ShadowMaterial({opacity:.38,color:'#1a0204'}));floor.rotation.x=-Math.PI/2;floor.position.y=-SLAB-.35;floor.receiveShadow=true;scene.add(floor);
box.prepend(gl.domElement);

// labels: a phone chip for each pin, tied to it with a line
let chips=[];const lines=[...box.querySelectorAll('line')],v3=new T.Vector3();
let bw=1,bh=1,yaw=0,yawTo=0,tilt=0,tiltTo=0,on='',raf=0,seen=false,near=false,last=0,drawn=0,sway=0,rest=0,drag=null,spin=0;
const NEAR={erbil:[.22,.85],sulaymaniyah:[.8,.94],ranya:[.84,.12],soran:[.4,.06]},FAR={erbil:[.15,.83],sulaymaniyah:[.86,.92],ranya:[.85,.24],soran:[.55,.07]};
const place=()=>chips.forEach((c,i)=>{const id=c.dataset.b;const low=id==='erbil'||id==='sulaymaniyah';v3.set(0,low?.02:.56,0);areas[id].pin.localToWorld(v3);v3.project(cam);
  const x=(v3.x+1)/2*bw,y=(1-v3.y)/2*bh,[fx,fy]=(bw<560?NEAR:FAR)[id],w=c.offsetWidth,h=c.offsetHeight,cx=Math.min(Math.max(fx*bw,w/2+2),bw-w/2-2),cy=Math.min(Math.max((bw<345&&id==='ranya'?.2:fy)*bh,h/2),bh-h/2),d=Math.hypot(cx-x,cy-y)||1,gap=low?6:bw*.035;
  c.style.transform=`translate(${(cx-w/2).toFixed(1)}px,${(cy-h/2).toFixed(1)}px)`;
  const l=lines[i];l.setAttribute('x1',x+(cx-x)/d*gap);l.setAttribute('y1',y+(cy-y)/d*gap);l.setAttribute('x2',cx);l.setAttribute('y2',cy)});
const TURN=.95,UP=.26,DOWN=-.24,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// The map sways by itself so people see that it moves. It stops at the first touch and starts again after a few quiet seconds.
const touched=()=>{rest=performance.now()+6000;box.classList.add('used')};
const draw=now=>{
  raf=0;const dt=Math.min((now-last)/1000||.016,.1);last=now;
  const idle=!calm&&seen&&!drag&&now>rest;
  if(idle){sway+=dt;yawTo=.3*Math.sin(sway*.75);tiltTo=.05*Math.sin(sway*.5)}
  else if(!drag&&Math.abs(spin)>.02){yawTo=clamp(yawTo+spin*dt,-TURN,TURN);spin*=Math.exp(-dt*3.5)}
  const k=calm?1:1-Math.exp(-dt*(drag?16:idle?2.2:7)),q=calm?1:1-Math.exp(-dt*7);
  yaw+=(yawTo-yaw)*k;tilt+=(tiltTo-tilt)*k;world.rotation.y=yaw;aim();
  let busy=!!drag||Math.abs(spin)>.02||Math.abs(yawTo-yaw)>.0006||Math.abs(tiltTo-tilt)>.0006;
  for(const id in areas){const a=areas[id],g=on===id?.22:0;
    if(Math.abs(a.to-a.y)>.002||Math.abs(g-a.glow)>.004||a.hop>.004)busy=true;
    a.y+=(a.to-a.y)*q;a.glow+=(g-a.glow)*q;a.hop*=Math.exp(-dt*3);
    a.m.scale.z=a.y;for(const x of a.m.material)x.emissiveIntensity=a.glow;
    a.pin.position.y=a.y+a.hop*Math.abs(Math.sin(now/130));a.pin.rotation.y=-yaw;
    if(!calm){const t=(now/2400+MAP.pins[id][0]*.13+1)%1;a.wave.scale.setScalar(1+t*1.9);a.wave.material.opacity=.75*(1-t)}}
  world.updateMatrixWorld(true);gl.render(scene,cam);place();
  // full speed while something is being moved, half speed for the slow sway, nothing at all when out of sight
  if(busy&&!idle)ask();else if(near&&!calm&&!document.hidden)setTimeout(ask,26)};
const ask=()=>{raf||=requestAnimationFrame(draw)};
// The camera keeps the whole map in view, however it is turned.
const coast=pts(MAP.base).filter((_,i)=>i%6===0),ELEV=.891,half=Math.tan(13*Math.PI/180);
const need=(a,e)=>{let m=0;const c=Math.cos(a),n=Math.sin(a);for(const [x,y] of coast){const X=x*c-y*n-.13,Z=-y*c-x*n;m=Math.max(m,Math.abs(X)/(half*cam.aspect)+Z*Math.cos(e),Math.abs(Z)*Math.sin(e)/(half*.92)+Z*Math.cos(e))}return m};
const aim=()=>{const e=ELEV+tilt,d=19.45/cam.aspect*Math.max(.96,need(yaw,e)/need(0,ELEV));cam.position.set(.13,d*Math.sin(e),d*Math.cos(e));cam.lookAt(.13,-.2,.05);cam.updateMatrixWorld()};
const size=()=>{bw=box.clientWidth;bh=box.clientHeight;if(!bw)return;gl.setPixelRatio(Math.min(devicePixelRatio||1,2));gl.setSize(bw,bh,false);cam.aspect=bw/bh;cam.updateProjectionMatrix();ask()};
new ResizeObserver(size).observe(box);

const pick=id=>{if(id&&id!==on&&!calm)areas[id].hop=.22;on=id;for(const k in areas)areas[k].to=seen||calm?(k===id?HIGH:LOW):areas[k].to;document.querySelectorAll('[data-b]').forEach(e=>e.classList.toggle('sel',e.dataset.b===id));ask()};
const rise=()=>{if(seen)return;seen=true;Object.keys(areas).forEach((id,i)=>setTimeout(()=>{areas[id].to=on===id?HIGH:LOW;ask()},calm?0:i*170))};
new IntersectionObserver((e,o)=>{if(e.some(x=>x.isIntersecting)){rise();o.disconnect()}},{threshold:.35}).observe(box);
new IntersectionObserver(e=>{near=e[e.length-1].isIntersecting;if(near){last=performance.now();ask()}},{rootMargin:'60px'}).observe(box);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){last=performance.now();ask()}});

// touch: a tap lifts a region, a sideways drag turns it (and then up or down tilts it), and the page still scrolls
const ray=new T.Raycaster(),p2=new T.Vector2(),hit=e=>{const r=box.getBoundingClientRect();p2.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);ray.setFromCamera(p2,cam);let o=ray.intersectObjects(world.children,true)[0]?.object;while(o&&!o.userData.id)o=o.parent;return o?.userData.id};
const cv=gl.domElement;
cv.addEventListener('pointerdown',e=>{if(e.button)return;touched();spin=0;yawTo=yaw;tiltTo=tilt;drag={x:e.clientX,y:e.clientY,yaw,tilt,moved:false,px:e.clientX,pt:e.timeStamp,v:0};cv.setPointerCapture(e.pointerId);ask()});
cv.addEventListener('pointermove',e=>{
  if(!drag){if(e.pointerType==='mouse')cv.style.cursor=hit(e)?'pointer':'grab';return}
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.moved&&Math.hypot(dx,dy)<6)return;
  if(!drag.moved){drag.moved=true;drag.x=e.clientX;drag.y=e.clientY;cv.style.cursor='grabbing';return}
  const t=e.timeStamp-drag.pt;if(t>0){drag.v=drag.v*.6+.4*(e.clientX-drag.px)/bw*2.6/(t/1000);drag.px=e.clientX;drag.pt=e.timeStamp}
  yawTo=clamp(drag.yaw+dx/bw*2.6,-TURN,TURN);tiltTo=clamp(drag.tilt+dy/bh*1.1,DOWN,UP);ask()});
const drop=e=>{if(!drag)return;const d=drag;drag=null;touched();cv.style.cursor='';if(d.moved)spin=e.timeStamp-d.pt<90?clamp(d.v*.55,-2.5,2.5):0;else if(e.type==='pointerup'){const id=hit(e);if(id)pick(id===on?'':id)}ask()};
cv.addEventListener('pointerup',drop);cv.addEventListener('pointercancel',drop);
cv.tabIndex=0;cv.setAttribute('role','img');
cv.addEventListener('keydown',e=>{const d={ArrowLeft:[-.2,0],ArrowRight:[.2,0],ArrowUp:[0,-.1],ArrowDown:[0,.1]}[e.key];if(!d)return;e.preventDefault();touched();yawTo=clamp(yawTo+d[0],-TURN,TURN);tiltTo=clamp(tiltTo+d[1],DOWN,UP);ask()});
const over=e=>{const b=e.target.closest?.('[data-b]');if(b&&b.dataset.b!==on)pick(b.dataset.b)};
document.getElementById('branches').addEventListener('pointerover',e=>e.pointerType==='mouse'&&over(e));document.getElementById('branches').addEventListener('focusin',over);

gl.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();(box.classList.remove('ready'),chips.forEach(c=>c.style.transform=''))});
gl.domElement.addEventListener('webglcontextrestored',()=>{(box.classList.add('ready'),ask())});

// language: app.js calls this after it changes the words
window.mapLang=async k=>{try{await document.fonts.load('700 27px "Noto Sans Arabic"','دهۆک')}catch{}land(k);cv.setAttribute('aria-label',['نەخشەی لقەکان','Map of our branches','خريطة الفروع'][k]);chips=[...box.querySelectorAll('.chip')];chips.forEach(c=>c.classList.toggle('sel',c.dataset.b===on));ask()};
mapLang(window.mapK||0).then(()=>{size();requestAnimationFrame(()=>box.classList.add('ready'))});
}
