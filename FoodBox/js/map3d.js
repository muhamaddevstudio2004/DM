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
const sun=new T.DirectionalLight('#fff3e2',2.15);sun.position.set(-6,11,3);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.radius=5;sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;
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
  pin.add(body,eye,ring);pin.scale.setScalar(1.35);const [x,y]=MAP.pins[id];pin.position.set(x,0,-y);pin.userData.id=id;g.add(pin);
  world.add(g);areas[id]={m,pin,y:FLAT,to:calm?LOW:FLAT};
}
const floor=new T.Mesh(new T.PlaneGeometry(40,40),new T.ShadowMaterial({opacity:.38,color:'#1a0204'}));floor.rotation.x=-Math.PI/2;floor.position.y=-SLAB-.35;floor.receiveShadow=true;scene.add(floor);
box.prepend(gl.domElement);

// labels: a phone chip for each pin, tied to it with a line
let chips=[];const lines=[...box.querySelectorAll('line')],v3=new T.Vector3();
let bw=1,bh=1,yaw=0,yawTo=0,on='',raf=0,seen=false;
const NEAR={erbil:[.22,.85],sulaymaniyah:[.8,.94],ranya:[.84,.12],soran:[.4,.06]},FAR={erbil:[.15,.83],sulaymaniyah:[.86,.92],ranya:[.85,.24],soran:[.55,.07]};
const place=()=>chips.forEach((c,i)=>{const id=c.dataset.b;const low=id==='erbil'||id==='sulaymaniyah';v3.set(0,low?.02:.56,0);areas[id].pin.localToWorld(v3);v3.project(cam);
  const x=(v3.x+1)/2*bw,y=(1-v3.y)/2*bh,[fx,fy]=(bw<560?NEAR:FAR)[id],w=c.offsetWidth,h=c.offsetHeight,cx=Math.min(Math.max(fx*bw,w/2+2),bw-w/2-2),cy=Math.min(Math.max((bw<345&&id==='ranya'?.2:fy)*bh,h/2),bh-h/2),d=Math.hypot(cx-x,cy-y)||1,gap=low?6:bw*.035;
  c.style.transform=`translate(${(cx-w/2).toFixed(1)}px,${(cy-h/2).toFixed(1)}px)`;
  const l=lines[i];l.setAttribute('x1',x+(cx-x)/d*gap);l.setAttribute('y1',y+(cy-y)/d*gap);l.setAttribute('x2',cx);l.setAttribute('y2',cy)});
const draw=()=>{raf=0;let busy=false;yaw+=(yawTo-yaw)*.14;if(Math.abs(yawTo-yaw)>.0005)busy=true;else yaw=yawTo;world.rotation.y=yaw;aim();
  for(const id in areas){const a=areas[id],d=a.to-a.y;if(Math.abs(d)>.002){a.y+=d*(calm?1:.11);busy=true}else a.y=a.to;a.m.scale.z=a.y;a.pin.position.y=a.y;a.pin.rotation.y=-yaw}
  world.updateMatrixWorld(true);gl.render(scene,cam);place();if(busy)ask()};
const ask=()=>{raf||=requestAnimationFrame(draw)};
// step back a little while the map is turned, so its ends stay in view
const aim=()=>{const d=19.4/cam.aspect*(1+Math.abs(yaw)*.5);cam.position.set(.13,d*.78,d*.63);cam.lookAt(.13,-.2,.05);cam.updateMatrixWorld()};
const size=()=>{bw=box.clientWidth;bh=box.clientHeight;if(!bw)return;gl.setPixelRatio(Math.min(devicePixelRatio||1,2));gl.setSize(bw,bh,false);cam.aspect=bw/bh;cam.updateProjectionMatrix();ask()};
new ResizeObserver(size).observe(box);

const pick=id=>{on=id;for(const k in areas)areas[k].to=seen||calm?(k===id?HIGH:LOW):areas[k].to;document.querySelectorAll('[data-b]').forEach(e=>e.classList.toggle('sel',e.dataset.b===id));ask()};
const rise=()=>{if(seen)return;seen=true;Object.keys(areas).forEach((id,i)=>setTimeout(()=>{areas[id].to=on===id?HIGH:LOW;ask()},calm?0:i*170))};
new IntersectionObserver((e,o)=>{if(e.some(x=>x.isIntersecting)){rise();o.disconnect()}},{threshold:.35}).observe(box);

// touch: a tap lifts a region, a sideways drag turns the map, and the page still scrolls up and down
const ray=new T.Raycaster(),p2=new T.Vector2(),hit=e=>{const r=box.getBoundingClientRect();p2.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);ray.setFromCamera(p2,cam);let o=ray.intersectObjects(world.children,true)[0]?.object;while(o&&!o.userData.id)o=o.parent;return o?.userData.id};
let sx=0,sy0=0,drag=false;const cv=gl.domElement;
cv.addEventListener('pointerdown',e=>{sx=e.clientX;sy0=yawTo;drag=true;cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(drag&&Math.abs(e.clientX-sx)>5){yawTo=Math.max(-.32,Math.min(.32,sy0+(e.clientX-sx)/bw*1.1));ask()}else if(!drag&&e.pointerType==='mouse'){const id=hit(e);cv.style.cursor=id?'pointer':'grab'}});
cv.addEventListener('pointerup',e=>{if(drag&&Math.abs(e.clientX-sx)<6){const id=hit(e);if(id)pick(id===on?'':id)}drag=false});
cv.addEventListener('pointercancel',()=>drag=false);
const over=e=>{const b=e.target.closest?.('[data-b]');if(b&&b.dataset.b!==on)pick(b.dataset.b)};
document.getElementById('branches').addEventListener('pointerover',e=>e.pointerType==='mouse'&&over(e));document.getElementById('branches').addEventListener('focusin',over);

gl.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();(box.classList.remove('ready'),chips.forEach(c=>c.style.transform=''))});
gl.domElement.addEventListener('webglcontextrestored',()=>{(box.classList.add('ready'),ask())});

// language: app.js calls this after it changes the words
window.mapLang=async k=>{try{await document.fonts.load('700 27px "Noto Sans Arabic"','دهۆک')}catch{}land(k);chips=[...box.querySelectorAll('.chip')];chips.forEach(c=>c.classList.toggle('sel',c.dataset.b===on));ask()};
mapLang(window.mapK||0).then(()=>{size();requestAnimationFrame(()=>box.classList.add('ready'))});
}
