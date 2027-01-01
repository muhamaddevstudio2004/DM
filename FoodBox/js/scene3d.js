'use strict';
// the drawn letters of the logo, in the same units as the logo picture (612 x 198)
const WORD={food:'M257.7 44.2L257.7 56.3L232.5 56.3L232.5 69.3L251.3 69.3L251.3 81L232.5 81L232.5 106L217.5 106L217.5 44.2ZM261.6 81.5C261.6 76.4 262.7 72 264.9 68.1C267.2 64.3 270.2 61.3 274.1 59.3C278 57.2 282.3 56.2 287.1 56.2C291.9 56.2 296.3 57.2 300.1 59.3C304 61.3 307.1 64.3 309.3 68.1C311.5 72 312.6 76.4 312.6 81.5C312.6 86.5 311.5 90.9 309.2 94.8C307 98.6 303.9 101.6 300 103.6C296.1 105.7 291.8 106.7 286.9 106.7C282.1 106.7 277.8 105.7 274 103.6C270.1 101.6 267.1 98.6 264.9 94.8C262.7 91 261.6 86.5 261.6 81.5ZM297.3 81.5C297.3 77.5 296.4 74.5 294.4 72.4C292.4 70.3 290 69.2 287.1 69.2C284.2 69.2 281.8 70.3 279.8 72.3C277.9 74.4 276.9 77.5 276.9 81.5C276.9 85.4 277.9 88.4 279.8 90.5C281.7 92.6 284.1 93.7 286.9 93.7C289.8 93.7 292.3 92.6 294.3 90.5C296.3 88.4 297.3 85.4 297.3 81.5ZM316.7 81.5C316.7 76.4 317.8 72 320 68.1C322.2 64.3 325.3 61.3 329.1 59.3C333 57.2 337.4 56.2 342.2 56.2C347 56.2 351.3 57.2 355.2 59.3C359.1 61.3 362.1 64.3 364.4 68.1C366.6 72 367.7 76.4 367.7 81.5C367.7 86.5 366.6 90.9 364.3 94.8C362.1 98.6 359 101.6 355.1 103.6C351.2 105.7 346.8 106.7 342 106.7C337.2 106.7 332.9 105.7 329 103.6C325.2 101.6 322.2 98.6 320 94.8C317.8 91 316.7 86.5 316.7 81.5ZM352.4 81.5C352.4 77.5 351.4 74.5 349.4 72.4C347.5 70.3 345.1 69.2 342.2 69.2C339.2 69.2 336.8 70.3 334.9 72.3C332.9 74.4 332 77.5 332 81.5C332 85.4 332.9 88.4 334.8 90.5C336.7 92.6 339.1 93.7 342 93.7C344.9 93.7 347.3 92.6 349.4 90.5C351.4 88.4 352.4 85.4 352.4 81.5ZM393.4 56.2C396.6 56.2 399.5 56.9 402.2 58.2C404.9 59.6 407 61.4 408.5 63.7L408.5 40.9L423.5 40.9L423.5 106L408.5 106L408.5 99C407.1 101.3 405.1 103.2 402.5 104.6C399.9 106 396.8 106.7 393.4 106.7C389.3 106.7 385.6 105.7 382.4 103.6C379.1 101.5 376.5 98.5 374.6 94.7C372.7 90.8 371.7 86.4 371.7 81.4C371.7 76.3 372.7 71.9 374.6 68.1C376.5 64.3 379.1 61.3 382.4 59.3C385.6 57.2 389.3 56.2 393.4 56.2ZM397.8 69.3C394.8 69.3 392.2 70.4 390.1 72.5C388.1 74.7 387 77.6 387 81.4C387 85.1 388.1 88.1 390.1 90.3C392.2 92.5 394.8 93.6 397.8 93.6C400.8 93.6 403.3 92.5 405.4 90.3C407.4 88.2 408.5 85.2 408.5 81.5C408.5 77.7 407.4 74.7 405.4 72.6C403.3 70.4 400.8 69.3 397.8 69.3ZM500.4 89.2C500.4 94.3 498.6 98.5 495 101.5C491.4 104.5 486.3 106 479.9 106L451.1 106L451.1 44.2L478.9 44.2C485.2 44.2 490.1 45.7 493.7 48.5C497.2 51.4 499 55.3 499 60.2C499 63.9 498 66.9 496.1 69.3C494.2 71.7 491.7 73.4 488.5 74.3C492.1 75.1 495 76.9 497.1 79.6C499.3 82.4 500.4 85.6 500.4 89.2ZM466.2 69.2L476 69.2C478.5 69.2 480.4 68.7 481.7 67.6C483 66.5 483.7 64.9 483.7 62.8C483.7 60.7 483 59.1 481.7 58C480.4 56.8 478.5 56.3 476 56.3L466.2 56.3ZM485.2 87.2C485.2 85 484.4 83.3 483 82.1C481.6 80.8 479.6 80.2 477.1 80.2L466.2 80.2L466.2 93.9L477.2 93.9C479.8 93.9 481.7 93.3 483.1 92.1C484.5 91 485.2 89.3 485.2 87.2ZM505.1 81.5C505.1 76.4 506.2 72 508.5 68.1C510.7 64.3 513.7 61.3 517.6 59.3C521.5 57.2 525.8 56.2 530.6 56.2C535.4 56.2 539.8 57.2 543.7 59.3C547.5 61.3 550.6 64.3 552.8 68.1C555 72 556.1 76.4 556.1 81.5C556.1 86.5 555 90.9 552.8 94.8C550.5 98.6 547.4 101.6 543.5 103.6C539.6 105.7 535.3 106.7 530.5 106.7C525.6 106.7 521.3 105.7 517.5 103.6C513.6 101.6 510.6 98.6 508.4 94.8C506.2 91 505.1 86.5 505.1 81.5ZM540.8 81.5C540.8 77.5 539.9 74.5 537.9 72.4C535.9 70.3 533.5 69.2 530.6 69.2C527.7 69.2 525.3 70.3 523.3 72.3C521.4 74.4 520.4 77.5 520.4 81.5C520.4 85.4 521.4 88.4 523.3 90.5C525.2 92.6 527.6 93.7 530.5 93.7C533.3 93.7 535.8 92.6 537.8 90.5C539.8 88.4 540.8 85.4 540.8 81.5ZM592.2 106L582.8 92.4L574.9 106L558.6 106L574.8 80.9L558.1 56.9L575 56.9L584.5 70.5L592.4 56.9L608.7 56.9L592.2 81.6L609.1 106Z',company:'M229.4 131.6C232.8 131.6 235.6 132.5 238 134.2C240.4 136 242 138.4 242.8 141.4L235.2 141.4C234.7 140.3 233.9 139.4 232.9 138.8C231.8 138.2 230.7 137.8 229.4 137.8C227.2 137.8 225.6 138.6 224.2 140C222.9 141.5 222.3 143.5 222.3 145.9C222.3 148.4 222.9 150.3 224.2 151.8C225.6 153.3 227.2 154 229.4 154C230.7 154 231.8 153.7 232.9 153.1C233.9 152.5 234.7 151.6 235.2 150.4L242.8 150.4C242 153.4 240.4 155.8 238 157.6C235.6 159.3 232.8 160.2 229.4 160.2C226.7 160.2 224.3 159.6 222.1 158.4C220 157.2 218.3 155.5 217.1 153.3C215.9 151.2 215.3 148.7 215.3 145.9C215.3 143.2 215.9 140.7 217.1 138.5C218.3 136.3 220 134.6 222.1 133.4C224.3 132.2 226.7 131.6 229.4 131.6ZM275.9 145.9C275.9 143.1 276.5 140.7 277.8 138.5C279.1 136.3 280.9 134.6 283.1 133.4C285.2 132.1 287.7 131.5 290.3 131.5C292.9 131.5 295.4 132.1 297.6 133.4C299.8 134.6 301.5 136.3 302.8 138.5C304 140.7 304.7 143.1 304.7 145.9C304.7 148.6 304 151.1 302.8 153.3C301.5 155.5 299.7 157.2 297.6 158.4C295.4 159.7 292.9 160.3 290.3 160.3C287.7 160.3 285.2 159.7 283.1 158.4C280.9 157.2 279.1 155.5 277.8 153.3C276.5 151.1 275.9 148.6 275.9 145.9ZM297.7 145.9C297.7 143.4 297 141.4 295.7 139.9C294.4 138.5 292.6 137.7 290.3 137.7C288.1 137.7 286.2 138.4 284.9 139.9C283.6 141.4 282.9 143.4 282.9 145.9C282.9 148.4 283.6 150.3 284.9 151.8C286.2 153.3 288.1 154 290.3 154C292.6 154 294.4 153.3 295.7 151.8C297 150.3 297.7 148.3 297.7 145.9ZM370.4 131.9L370.4 160L363.5 160L363.5 143.2L357.2 160L351.7 160L345.4 143.1L345.4 160L338.6 160L338.6 131.9L346.6 131.9L354.5 151.4L362.3 131.9ZM416.4 149.9L412.2 149.9L412.2 160L405.3 160L405.3 131.9L416.4 131.9C418.7 131.9 420.6 132.3 422.1 133.1C423.6 133.8 424.8 134.9 425.6 136.3C426.4 137.6 426.7 139.2 426.7 141C426.7 142.6 426.4 144.1 425.6 145.4C424.9 146.8 423.7 147.8 422.2 148.7C420.6 149.5 418.7 149.9 416.4 149.9ZM419.8 141C419.8 139.8 419.5 139 418.8 138.4C418.2 137.8 417.2 137.4 415.9 137.4L412.2 137.4L412.2 144.5L415.9 144.5C417.2 144.5 418.2 144.2 418.8 143.6C419.5 142.9 419.8 142.1 419.8 141ZM477.9 155L467.4 155L465.7 160L458.5 160L468.7 131.9L476.6 131.9L486.8 160L479.5 160ZM476.1 149.8L472.6 139.5L469.2 149.8ZM545 160L538.2 160L526.8 142.7L526.8 160L519.9 160L519.9 131.9L526.8 131.9L538.2 149.3L538.2 131.9L545 131.9ZM604.2 131.9L594.5 150.7L594.5 160L587.6 160L587.6 150.7L577.9 131.9L585.6 131.9L591.1 143.7L596.5 131.9Z'};
// The moving 3D picture at the top of the page. Food Box is a real, giant, opened carton with the company's goods standing in it.
// Small cartons leave it on a belt and go into the truck,
// the truck drives off, and the next one backs in. app.js loads it after the page is ready; until then a picture stands in.
{
const box=document.getElementById('scene'),T=THREE,calm=matchMedia('(prefers-reduced-motion:reduce)').matches,touch=matchMedia('(pointer:coarse)').matches;
const C={wine:'#7a1016',red:'#b3201d',fire:'#e2571f',leaf:'#5f9a2c',lime:'#9cc63b',white:'#f7f3ee',steel:'#aeb4ba',dark:'#24262a'};
const PI=Math.PI;

const gl=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:touch?'low-power':'high-performance'});
gl.shadowMap.enabled=true;gl.shadowMap.autoUpdate=false;gl.shadowMap.type=T.PCFShadowMap;gl.toneMapping=T.ACESFilmicToneMapping;gl.toneMappingExposure=.92;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(21,1,10,80),world=new T.Group();scene.add(world);
{const g=new T.PMREMGenerator(gl);scene.environment=g.fromScene(new T.RoomEnvironment(),.04).texture;scene.environmentIntensity=.42;g.dispose()}
scene.add(new T.HemisphereLight('#f4f1ff','#e9b98e',.55));
const sun=new T.DirectionalLight('#ffe2bd',4.1);sun.castShadow=true;sun.shadow.mapSize.setScalar(touch?1536:2048);sun.shadow.radius=4;sun.shadow.bias=-.0005;sun.shadow.normalBias=.03;
Object.assign(sun.shadow.camera,{left:-11,right:11,top:9,bottom:-9,near:1,far:40});scene.add(sun,sun.target);

/* ---------- drawn surfaces ---------- */
const canvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
const tex=(c,o={})=>{const t=new T.CanvasTexture(c);t.colorSpace=o.data?T.NoColorSpace:T.SRGBColorSpace;t.anisotropy=8;if(o.rep){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...o.rep)}return t};
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const word=(g,x,y,w,a,b)=>{g.save();g.translate(x,y);const k=w/402;g.scale(k,k);g.translate(-212,-42);g.fillStyle=a;g.fill(new Path2D(WORD.food));g.fillStyle=b;g.fill(new Path2D(WORD.company));g.restore()};
const F_='M24 14H80V32H43V43H73V60H43V86H24Z',B_='M22 14H56C72 14 80 21 80 32C80 40 76 45 70 48C79 51 83 57 83 65C83 78 74 86 57 86H22ZM41 30V42H54C59 42 61 40 61 36C61 32 59 30 54 30ZM41 57V70H55C61 70 64 68 64 63.5C64 59 61 57 55 57Z';
const mark=(g,x,y,w,one)=>{g.save();g.translate(x,y);g.scale(w/180,w/180);g.translate(-10,0);g.lineJoin='round';g.lineWidth=7;
  for(const [d,c] of [['M22 59 96 99.700V187L22 146.300Z','#ee5a24'],['M178 59 104 99.700V187L178 146.300Z','#a81c1f'],['M100 11 172 50.500 100 90 28 50.500Z','#9cc63b']]){const p=new Path2D(d);g.fillStyle=g.strokeStyle=one||c;g.fill(p);g.stroke(p)}
  g.fillStyle=one?'#d2a874':'#fff';g.save();g.transform(.8,.44,0,.9,19,57);g.fill(new Path2D(F_));g.restore();g.save();g.transform(.8,-.44,0,.9,101,101);g.fill(new Path2D(B_));g.restore();g.restore()};
const lockup=(g,x,y,w,a,b)=>{const k=w/612;mark(g,x+4*k,y,180*k);word(g,x+206*k,y+42*k,402*k,a,b)};
const grain=(g,w,h,n,a,b)=>{for(let i=0;i<n;i++){g.fillStyle=rnd()<.5?a:b;g.fillRect(rnd()*w,rnd()*h,1+rnd()*2,1+rnd()*2)}};

// cardboard: fibres, darker edges, tape and print. The sides share one picture, so a whole set of cartons is drawn in one go
const tape=(g,w,h)=>{g.fillStyle='#e9cfa0d9';g.fillRect(w/2-22,0,44,h);g.fillStyle='#ffffff40';g.fillRect(w/2-14,0,7,h);g.fillStyle='#7a4b1f55';g.fillRect(w/2-1,0,2,h)};
const printA=(g,w)=>{g.fillStyle='#e9cfa0d9';g.fillRect(w/2-22,0,44,52);mark(g,86,66,84);word(g,64,176,128,'#7a1016','#3a7529')};
const printB=(g,w,h)=>{g.fillStyle='#e9cfa0d9';g.fillRect(w/2-22,0,44,52);g.strokeStyle=g.fillStyle='#5e3512';g.lineWidth=5;
  for(const x of [150,196]){g.beginPath();g.moveTo(x,222);g.lineTo(x,176);g.moveTo(x-13,190);g.lineTo(x,172);g.lineTo(x+13,190);g.stroke()}g.fillRect(136,228,76,5);
  g.fillStyle='#fff';g.fillRect(34,150,82,76);g.fillStyle='#222';for(let i=0,x=42;x<108;i++){const q=1+rnd()*4;g.fillRect(x,158,q,34);x+=q+1.500+rnd()*3}g.fillRect(42,200,50,4);g.fillRect(42,210,34,4)};
const cardSheet=flip=>tex(canvas(1024,256,(g)=>{[printA,printB,tape,tape].forEach((print,n)=>{const w=256,h=256;g.save();g.beginPath();g.rect(n*w,0,w,h);g.clip();g.translate(n*w+(flip?w:0),0);if(flip)g.scale(-1,1);
  g.fillStyle='#cf9f69';g.fillRect(0,0,w,h);grain(g,w,h,2600,'#00000010','#ffffff18');for(let i=0;i<w;i+=4){g.fillStyle=`rgba(90,50,15,${.02+rnd()*.03})`;g.fillRect(i,0,1,h)}
  const e=g.createLinearGradient(0,0,0,h);e.addColorStop(0,'#0000');e.addColorStop(1,'#5a320f33');g.fillStyle=e;g.fillRect(0,0,w,h);g.strokeStyle='#8a5a2a66';g.lineWidth=5;g.strokeRect(0,0,w,h);print(g,w,h);g.restore()})}));
const cardMaps={1:cardSheet(false),'-1':cardSheet(true)};
const M={};
const std=(n,o)=>M[n]=new T.MeshStandardMaterial({roughness:.7,metalness:0,...o});
const paint=(n,o)=>M[n]=new T.MeshPhysicalMaterial({roughness:.38,metalness:0,clearcoat:.9,clearcoatRoughness:.12,...o});
std('white',{color:C.white,roughness:.62});std('trim',{color:'#e4ddd3'});std('wine',{color:C.wine,roughness:.5});std('fire',{color:C.fire,roughness:.5});std('leaf',{color:C.leaf,roughness:.6});
std('steel',{color:C.steel,metalness:.75,roughness:.34});std('dark',{color:C.dark,roughness:.6});std('rubber',{color:'#1b1c1f',roughness:.88});std('grey',{color:'#8d9299',roughness:.55,metalness:.2});
std('yellow',{color:'#f0b21d',roughness:.5});std('wood',{color:'#fff',roughness:.9,map:tex(canvas(256,256,(g,w,h)=>{g.fillStyle='#c0935f';g.fillRect(0,0,w,h);for(let i=0;i<150;i++){g.strokeStyle=`rgba(${i%3?'92,54,22':'250,218,170'},${.05+rnd()*.17})`;g.lineWidth=.6+rnd()*2.400;const y=rnd()*h,b=rnd()*9;g.beginPath();g.moveTo(0,y);g.bezierCurveTo(w*.3,y+b,w*.6,y-b,w,y+rnd()*4);g.stroke()}for(let i=0;i<3;i++){const x=rnd()*w,y=rnd()*h;g.strokeStyle='#6b3f1b66';for(let q=1;q<5;q++){g.beginPath();g.ellipse(x,y,q*4,q*1.800,0,0,7);g.stroke()}}}))});std('tape',{color:'#dfb77c',roughness:.28});std('soil',{color:'#5a3d2b',roughness:1});
paint('red',{color:C.red});paint('cargo',{color:'#fbfaf8',roughness:.45,clearcoat:.5});paint('lift',{color:'#f08a1c'});
M.glass=new T.MeshPhysicalMaterial({color:'#17222c',roughness:.06,metalness:.1,clearcoat:1,clearcoatRoughness:.03,envMapIntensity:2.4});
M.lamp=new T.MeshStandardMaterial({color:'#fff',emissive:'#fff2d0',emissiveIntensity:.5,roughness:.2});M.tail=new T.MeshStandardMaterial({color:'#8f1512',emissive:'#ff2a1a',emissiveIntensity:.4,roughness:.3});
M.amber=new T.MeshStandardMaterial({color:'#ffae2b',emissive:'#ff9a10',emissiveIntensity:.35,roughness:.3});M.warm=new T.MeshStandardMaterial({color:'#ffd9a0',emissive:'#ffb55a',emissiveIntensity:1.1});
// ribbed metal sheets
const ribs=(n,rep)=>{const t=tex(canvas(64,8,(g)=>{const e=g.createLinearGradient(0,0,64,0);[[0,'#333'],[.18,'#ddd'],[.5,'#fff'],[.68,'#ddd'],[.86,'#333'],[1,'#333']].forEach(s=>e.addColorStop(...s));g.fillStyle=e;g.fillRect(0,0,64,8)}),{data:1,rep});return t};
std('sheet',{color:C.wine,roughness:.45,metalness:.25,bumpMap:ribs(1,[1,1]),bumpScale:3});
std('roller',{color:'#dcdfe2',roughness:.4,metalness:.45});

/* ---------- small building kit: every still part is collected and joined, so the phone draws very few pieces ---------- */
const kit=()=>{const bins=new Map(),o=new T.Object3D();
  const add=(geo,m,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>{o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.scale.set(sx,sy,sz);o.updateMatrix();let g=geo.index?geo.toNonIndexed():geo.clone();g.applyMatrix4(o.matrix);for(const k of Object.keys(g.attributes))if(!['position','normal','uv'].includes(k))g.deleteAttribute(k);g.clearGroups();if(!bins.has(m))bins.set(m,[]);bins.get(m).push(g)};
  const done=(to,cast=true)=>{for(const [m,l] of bins){const e=new T.Mesh(T.mergeGeometries(l),M[m]);e.castShadow=cast&&m!=='glass';e.receiveShadow=true;to.add(e)}return to};
  return {add,done}};
// small parts get plain or lightly cut edges: nobody sees the difference, and the phone has less to draw
const bx=(w,h,d,r=.04,s=2)=>{const m=Math.min(w,h,d);return r&&m>.075?new T.RoundedBoxGeometry(w,h,d,m<.3&&s<3?1:s,Math.min(r,m/2.01)):new T.BoxGeometry(w,h,d)};
const cy=(r,h,n=20,r2=r)=>new T.CylinderGeometry(r2,r,h,n);
// a flat picture stuck on a wall; it keeps its words the right way round
const decals=[];
const decal=(to,c,w,h,x,y,z,ry=0,o={})=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:tex(c),transparent:true,roughness:.5,polygonOffset:true,polygonOffsetFactor:-2,...o}));m.position.set(x,y,z);m.rotation.y=ry;m.receiveShadow=true;to.add(m);decals.push(m);return m};

/* ---------- the yard ---------- */
const soft=(w,d,x,z,a=.5,c='40,16,8')=>{const m=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:tex(canvas(128,128,(g)=>{g.filter='blur(11px)';g.fillStyle=`rgba(${c},${a})`;g.fillRect(26,26,76,76)}))}));m.rotation.x=-PI/2;m.position.set(x,.022,z);m.renderOrder=1;return m};
{const floor=new T.Mesh(new T.PlaneGeometry(60,60),new T.ShadowMaterial({opacity:.34,color:'#4a1d10'}));floor.rotation.x=-PI/2;floor.receiveShadow=true;world.add(floor);
// the road fades into the page at its far end
const road=new T.Mesh(new T.PlaneGeometry(15,3.5),new T.MeshStandardMaterial({transparent:true,roughness:.95,map:tex(canvas(1024,240,(g,w,h)=>{g.fillStyle='#55565b';g.fillRect(0,0,w,h);grain(g,w,h,9000,'#00000022','#ffffff16');
  g.fillStyle='#f6efe3';g.fillRect(0,9,w,6);g.fillRect(0,h-15,w,6);g.fillStyle='#f0b21d';for(let i=0;i<5;i++){g.save();g.beginPath();g.rect(20,26,38,h-52);g.clip();g.translate(20,26+i*44-20);g.rotate(-.6);g.fillRect(-30,0,120,17);g.restore()}
  const e=g.createLinearGradient(0,0,w,0);e.addColorStop(0,'#000');e.addColorStop(.5,'#000');e.addColorStop(.93,'#0000');g.globalCompositeOperation='destination-in';g.fillStyle=e;g.fillRect(0,0,w,h)}))}));
road.rotation.x=-PI/2;road.position.set(8.3,.012,-.6);road.receiveShadow=true;world.add(road);}
const G=.005;
world.add(soft(8.2,7.8,-4.5,-1,.75),soft(4.6,1.9,-.2,-.6,.4));

const still=kit();
/* ---------- the giant carton: Food Box itself, opened, with the real goods standing in it ---------- */
const BXC=-4.5,BZC=-1.1,BW=4.6,BD=4.4,B0=.42,B1=3.02,WALL=.09,flaps=[],goods=[];
const kraft=(w,h,f,o={})=>tex(canvas(w,h,(g)=>{g.fillStyle='#c8955c';g.fillRect(0,0,w,h);
  for(let i=0;i<w;i+=3){g.fillStyle=`rgba(${rnd()<.5?'80,42,12':'255,226,178'},${rnd()*.03})`;g.fillRect(i,0,1+rnd()*2,h)}
  for(let i=0;i<14;i++){const x=rnd()*w,y=rnd()*h,q=40+rnd()*w*.3,e=g.createRadialGradient(x,y,0,x,y,q);e.addColorStop(0,i%2?'#ffe3b41f':'#8a552421');e.addColorStop(1,'#c8955c00');g.fillStyle=e;g.fillRect(0,0,w,h)}
  for(let i=0;i<w*h/260;i++){g.fillStyle=rnd()<.5?'#6d3f161a':'#ffe6bd24';g.save();g.translate(rnd()*w,rnd()*h);g.rotate(rnd()*3);g.fillRect(0,0,3+rnd()*9,1);g.restore()}
  f&&f(g,w,h);
  // handled corners and soft dirt along the edges
  for(const [x,y,a,b] of [[0,0,w*.16,0],[w,0,-w*.16,0],[0,h,0,-h*.22],[0,0,0,h*.1]]){const e=g.createLinearGradient(x,y,x+a,y+b);e.addColorStop(0,'#5b300f3d');e.addColorStop(1,'#5b300f00');g.fillStyle=e;g.fillRect(0,0,w,h)}}),o);
const flute=tex(canvas(128,16,(g,w,h)=>{g.fillStyle='#8a5a2c';g.fillRect(0,0,w,h);g.strokeStyle='#efcf9c';g.lineWidth=3;g.beginPath();for(let x=0;x<=w;x++)g[x?'lineTo':'moveTo'](x,h/2+Math.sin(x/w*PI*16)*4.5);g.stroke();g.fillStyle='#e9c590';g.fillRect(0,0,w,2.5);g.fillRect(0,h-2.5,w,2.5)}),{rep:[3,1]});
const plain=kraft(512,512),inner=kraft(256,256,(g,w,h)=>{const e=g.createLinearGradient(0,0,0,h);e.addColorStop(0,'#3a1c0800');e.addColorStop(1,'#2a1205b0');g.fillStyle=e;g.fillRect(0,0,w,h)});
const board=map=>new T.MeshStandardMaterial({map,roughness:.88,bumpMap:map,bumpScale:.6});
const mOut=board(plain),mIn=board(inner),mEdge=new T.MeshStandardMaterial({map:flute,roughness:.9});

// a Kurdish kilim border, printed on the board like ink
const kilim=(g,x,y,w,h,ink)=>{const n=Math.round(w/(h*1.5)),s=w/n,u=h/10;g.save();g.translate(x,y);g.fillStyle=ink[0];g.fillRect(0,0,w,u*.8);g.fillRect(0,h-u*.8,w,u*.8);
  for(let i=0;i<n;i++){const cx=(i+.5)*s,cy=h/2;const dia=(r,c)=>{g.fillStyle=c;for(let q=-r;q<=r;q++)g.fillRect(cx-(r-Math.abs(q)+.5)*u*1.35,cy+(q-.5)*u,(2*(r-Math.abs(q))+1)*u*1.35,u+.4)};dia(3.5,ink[0]);dia(2.5,'#c8955c');dia(1.5,ink[1+i%2]);
    g.fillStyle=ink[1+(i+1)%2];for(const e of [1,-1])for(let q=0;q<3;q++)g.fillRect(cx-s/2-(2-q+.5)*u,cy+e*(4-q)*u-u/2-.2,(2*(2-q)+1)*u,u+.4)}g.restore()};
const sign={up:'M9 21V10H4L12 2l8 8h-5v11zM3 23h18v1.800H3z',dry:'M12 2v2C6.500 4 3 8 3 12.500c1.500-1.500 3.500-1.500 4.500 0 1-1.500 3-1.800 3.800-.6V21a2 2 0 0 1-4 0H5.500a3.700 3.700 0 0 0 7.400 0v-9.100c1-1.200 2.800-.9 3.600.6 1-1.500 3-1.500 4.500 0C21 8 17.500 4 13 4V2z',glass:'M6 2h12l-1 9a5 5 0 0 1-4 4.300V21h4v2H7v-2h4v-5.700A5 5 0 0 1 7 11zM12 4l-2 4 3 2-1.500 3.500L15 9l-3-2 1.500-3z'};
const stamp=(g,d,x,y,s,c)=>{g.save();g.translate(x,y);g.scale(s/24,s/24);g.fillStyle=c;g.fill(new Path2D(d));g.restore()};
// ink that did not take everywhere, as on a real carton
const worn=(g,w,h,f)=>{const c=canvas(w,h,(q)=>{f(q);q.globalCompositeOperation='destination-out';for(let i=0;i<w*h/95;i++){q.fillStyle=`rgba(0,0,0,${rnd()*.5})`;q.fillRect(rnd()*w,rnd()*h,1+rnd()*2.500,1+rnd()*1.500)}});g.drawImage(c,0,0)};
const INK=['#6d1014','#3f6f2a','#c8481a'];
const paintFront=(c)=>{const g=c.getContext('2d'),w=c.width,h=c.height;g.clearRect(0,0,w,h);worn(g,w,h,q=>{
  kilim(q,0,h-124,w,100,INK);mark(q,190,158,250);word(q,480,176,610,INK[0],INK[1]);
  q.fillStyle=INK[0];q.font='800 66px "Noto Kufi Arabic","Noto Sans Arabic",sans-serif';q.direction='rtl';q.textAlign='right';q.fillText('کۆمپانیای فود بۆکس',1090,506);
  q.direction='ltr';q.textAlign='left';q.fillRect(190,552,900,6);q.font='400 31px "Archivo Black","Arial Black",sans-serif';q.fillText('ERBIL · SULAYMANIYAH · RANYA · SORAN',190,606);
  for(const [i,k] of ['up','dry','glass'].entries())stamp(q,sign[k],1196,158+i*150,112,INK[0]);q.strokeStyle=INK[0];q.lineWidth=6;q.strokeRect(1168,138,168,466)})};
const paintSide=(c)=>{const g=c.getContext('2d'),w=c.width,h=c.height;g.clearRect(0,0,w,h);worn(g,w,h,q=>{kilim(q,0,h-124,w,100,INK)})};
// the inside of each flap carries the same border, wider
const paintFlap=(c)=>{const g=c.getContext('2d'),w=c.width,h=c.height;worn(g,w,h,q=>{kilim(q,26,h-236,w-52,190,INK)})};
{const W2=BW/2,D2=BD/2,H=B1-B0,yc=(B0+B1)/2;
const wall=(w,h,x,z,ry,hole)=>{const s=new T.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(w/2,h);s.lineTo(-w/2,h);s.closePath();if(hole){const p=new T.Path(),[a,b,c,d]=hole;p.moveTo(a,c);p.lineTo(a,d);p.lineTo(b,d);p.lineTo(b,c);p.closePath();s.holes.push(p)}
  const e=new T.ExtrudeGeometry(s,{depth:WALL,bevelEnabled:false}),uv=e.attributes.uv,ps=e.attributes.position,nn=e.attributes.normal;for(let i=0;i<uv.count;i++){if(Math.abs(nn.getZ(i))>.5)uv.setXY(i,ps.getX(i)/w+.5,ps.getY(i)/h);else uv.setXY(i,(Math.abs(nn.getX(i))>.5?ps.getY(i):ps.getX(i))*.55,ps.getZ(i)/WALL)}
  // outside, inside and the cut edge each have their own look
  const g=e,n=g.attributes.normal,put=[[],[],[]];for(let i=0;i<n.count;i+=3){const z=n.getZ(i);put[z>.5?0:z<-.5?1:2].push(i)}
  const out=new T.Group();[mOut,mIn,mEdge].forEach((m,k)=>{const q=g.clone();for(const a of ['position','normal','uv']){const A=g.attributes[a],S=A.itemSize,v=new Float32Array(put[k].length*3*S);put[k].forEach((t,j)=>v.set(A.array.subarray(t*S,(t+3)*S),j*3*S));q.setAttribute(a,new A.constructor(v,S))}const mesh=new T.Mesh(q,m);mesh.castShadow=mesh.receiveShadow=true;out.add(mesh)});
  out.position.set(x,B0,z);out.rotation.y=ry;return out};
const hx=.5,OP=[hx-.78-.16,hx+.78-.16,.1,1.42];      // the gate cut into the side for the belt
world.add(wall(BW,H,BXC,BZC+D2-WALL,0),wall(BW,H,BXC,BZC-D2+WALL,PI),wall(BD,H,BXC+W2-WALL,BZC,PI/2,[-.5-.78,-.5+.78,.1,1.42]),wall(BD,H,BXC-W2+WALL,BZC,-PI/2));
// the cut-out piece is folded up over the belt
{const f=wall(1.56,1.32,0,0,0);f.position.set(0,0,0);const h=new T.Group();f.rotation.x=PI/2;f.position.y=0;h.add(f);h.position.set(BXC+W2,B0+1.42,-.6);h.rotation.set(0,PI/2,0);const t=new T.Group();t.rotation.x=-.32;h.remove(f);t.add(f);h.add(t);world.add(h)}
// four flaps, hinged on the rim
for(const [w,len,x,z,ry,up] of [[BW-.06,1.2,BXC,BZC+D2,0,.2],[BW-.06,1.5,BXC,BZC-D2,PI,1.02],[BD-.06,1.35,BXC+W2,BZC,PI/2,.34],[BD-.06,1.35,BXC-W2,BZC,-PI/2,.5]]){const h=new T.Group(),t=new T.Group(),f=wall(w,len,0,0,0);f.position.set(0,0,0);f.rotation.x=PI/2;f.position.y=WALL;t.add(f);{const d=decal(t,canvas(Math.round(w*300),Math.round(len*300),()=>{}),w,len,0,WALL+.006,len/2,0,{roughness:.85});paintFlap(d.material.map.image);d.material.map.needsUpdate=true;d.rotation.x=-PI/2;d.receiveShadow=true}t.rotation.x=-up;h.add(t);h.position.set(x,B1-.02,z);h.rotation.y=ry;world.add(h);flaps.push([t,-up])}
// pallet under it: weathered planks
const a=still.add,px=BXC,pz=BZC;for(let i=0;i<7;i++)a(bx(BW+.5,.1,.5,0),'wood',px,.37,pz-D2-.02+i*(BD+.04)/6);for(const x of [-2.2,0,2.2])a(bx(.42,.22,BD+.5,0),'wood',px+x,.2,pz);for(const z of [-2.3,0,2.3])a(bx(BW+.5,.09,.42,0),'wood',px,.05,pz+z);
// ladder that leans on the front
const lx=BXC-1.98,lz=BZC+D2+.36,L=3.3,t=.19;for(const s of [-.2,.2])a(bx(.06,L,.07,0),'wood',lx+s,L/2*Math.cos(t)-.02,lz-.02+.0,-t);for(let i=1;i<10;i++){const q=i*.33;a(cy(.022,.4,8),'wood',lx,q*Math.cos(t),lz+(L/2-q)*Math.sin(t),0,0,PI/2)}
// dark bottom, and torn paper that keeps the goods safe
const fill=new T.Mesh(new T.PlaneGeometry(BW-.2,BD-.2),new T.MeshStandardMaterial({color:'#7b4d25',roughness:1}));fill.rotation.x=-PI/2;fill.position.set(BXC,2.36,BZC);fill.receiveShadow=true;world.add(fill);
const n=touch?150:260,cu=new T.InstancedMesh(new T.TorusGeometry(.17,.022,4,9,PI*1.15),new T.MeshStandardMaterial({color:'#fff',roughness:.9,side:T.DoubleSide}),n),o=new T.Object3D(),c=new T.Color();for(let i=0;i<n;i++){o.position.set(BXC+(rnd()-.5)*(BW-.5),2.4+rnd()*.2,BZC+(rnd()-.5)*(BD-.5));o.rotation.set(rnd()*6,rnd()*6,rnd()*6);o.scale.set(1,1,3.2);o.updateMatrix();cu.setMatrixAt(i,o.matrix);cu.setColorAt(i,c.setHSL(.085+rnd()*.03,.42,.5+rnd()*.25))}cu.castShadow=cu.receiveShadow=true;world.add(cu)}
// the print. It is drawn again once the Kurdish letters have arrived
const front=canvas(1400,790,()=>{}),side=canvas(1400,790,()=>{});paintFront(front);paintSide(side);
const frontM=decal(world,front,BW,B1-B0,BXC,(B0+B1)/2,BZC+BD/2+.006,0,{roughness:.8}),sideM=decal(world,side,BD,B1-B0,BXC+BW/2+.006,(B0+B1)/2,BZC,PI/2,{roughness:.8});
document.fonts?.load('800 74px "Noto Kufi Arabic"','کۆمپانیا').then(()=>document.fonts.load('400 33px "Archivo Black"','ERBIL')).then(()=>{paintFront(front);frontM.material.map.needsUpdate=true;ask()}).catch(()=>{});

/* ---------- the goods: their real pictures, bent onto real shapes ---------- */
const sheet=new T.Texture(),SW=1024,SH=820;sheet.colorSpace=T.SRGBColorSpace;sheet.anisotropy=8;
const print=new T.MeshPhysicalMaterial({map:sheet,roughness:.36,clearcoat:.55,clearcoatRoughness:.25}),foil=new T.MeshPhysicalMaterial({map:sheet,roughness:.3,clearcoat:.8,clearcoatRoughness:.18});
const glassG=new T.MeshPhysicalMaterial({color:'#12591f',roughness:.07,clearcoat:1,clearcoatRoughness:.04,envMapIntensity:2.2,emissive:'#0c4a16',emissiveIntensity:.35}),juice=new T.MeshPhysicalMaterial({color:'#f0921c',roughness:.1,clearcoat:1,clearcoatRoughness:.05,envMapIntensity:1.6,emissive:'#c45a00',emissiveIntensity:.22}),gold=new T.MeshStandardMaterial({color:'#d9ae4a',metalness:.85,roughness:.3}),capG=new T.MeshPhysicalMaterial({color:'#17763a',roughness:.35,clearcoat:.6}),milk=new T.MeshPhysicalMaterial({color:'#f6f1e6',roughness:.45,clearcoat:.4});
const onSheet=(g,[x,y,w,h])=>{const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,(x+1+u.getX(i)*(w-2))/SW,1-(y+1+(1-u.getY(i))*(h-2))/SH);return g};
const P={coffee:[0,0,320,144],raisin:[324,0,320,144],cocoa:[0,148,320,144],apple:[324,148,320,144],orgu:[650,0,176,360],kunefe:[830,0,176,356],orange:[0,378,168,430],nectar:[182,378,160,430],mango:[350,372,164,436],lemon:[532,394,196,218],peach:[750,374,150,204]};
// soft bag: full in the middle, flat and pinched at its ends
const bag=(w,h,t,r,across)=>{const g=new T.PlaneGeometry(w,h,22,14),p=g.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i)/w*2,v=p.getY(i)/h*2,a=Math.abs(across?u:v),b=Math.abs(across?v:u),e=a>.9?(Math.sin((across?v:u)*40)*.008):0;p.setZ(i,t*Math.pow(Math.max(0,1-Math.pow(a/.92,5)),.7)*Math.pow(Math.max(0,1-Math.pow(b,3.4)),.6)+e+Math.sin(u*5+v*3)*.012*(1-a));}g.computeVertexNormals();const q=onSheet(g,r),m=new T.Group(),f=new T.Mesh(q,foil),k=new T.Mesh(q,foil);k.rotation.y=PI;for(const s of [f,k]){s.castShadow=s.receiveShadow=true;m.add(s)}return m};
const tetra=(w,h,d,r,slope)=>{const m=new T.Group(),top=slope?h*.86:h,add=(g,t)=>{const q=new T.Mesh(g,t);q.castShadow=q.receiveShadow=true;m.add(q);return q};
  const f=new T.PlaneGeometry(w,h,1,2),p=f.attributes.position;for(let i=0;i<p.count;i++){const v=i<2?1:i<4?top/h:0;p.setXYZ(i,p.getX(i),v*h,i<2&&slope?.05:d/2);f.attributes.uv.setY(i,v)}f.computeVertexNormals();add(onSheet(f,r),print);
  const s=new T.Shape();s.moveTo(-d/2,0);s.lineTo(d/2,0);s.lineTo(d/2,top);s.lineTo(slope?.05:d/2,h);s.lineTo(slope?-.05:-d/2,h);s.lineTo(-d/2,top);const b=new T.ExtrudeGeometry(s,{depth:w-.01,bevelEnabled:false});b.rotateY(-PI/2);b.translate((w-.01)/2,0,0);b.scale(1,1,.995);add(b,milk);
  for(const q of [-1,1]){const g=new T.PlaneGeometry(d*.97,top*.97);g.rotateY(q*PI/2);g.translate(q*(w/2+.004),top/2,0);add(onSheet(g,[r[0]+r[2]*(q>0?.72:.02),r[1]+r[3]*.14,r[2]*.24,r[3]*.84]),print)}
  if(slope){const c=add(cy(.17,.2,24),capG);c.position.set(0,h*.955,.2);c.rotation.x=.55}return m};
const bottle=(prof,mt,r,y0,y1,rad,cap)=>{const m=new T.Group(),add=(g,t)=>{const q=new T.Mesh(g,t);q.castShadow=q.receiveShadow=true;m.add(q);return q};add(new T.LatheGeometry(prof.map(v=>new T.Vector2(...v)),36),mt);
  const l=new T.CylinderGeometry(rad+.012,rad+.012,y1-y0,30,1,true,-1.06,2.12);add(onSheet(l,r),print).position.y=(y0+y1)/2;const c=add(cy(cap[0],cap[1],26,cap[0]*.94),cap[2]);c.position.y=prof[prof.length-1][1]+cap[1]/2-.03;return m};
const LEM=[[0,0],[.4,0],[.45,.05],[.46,.3],[.46,1.62],[.43,1.85],[.33,2.15],[.2,2.5],[.165,2.75],[.16,3.1],[.18,3.12],[.18,3.2],[.15,3.22]],PEA=[[0,0],[.36,0],[.42,.05],[.43,.2],[.43,1.05],[.38,1.2],[.42,1.38],[.37,1.62],[.25,1.84],[.235,1.98],[.235,2.1]];
// each one: shape, place, turn, lean
const stand=(m,x,y,z,ry=0,rz=0,rx=0)=>{const g=new T.Group();m.rotation.set(rx,ry,rz);g.add(m);g.position.set(x,y,z);g.scale.x=1;world.add(g);decals.push(g);goods.push([g,y,goods.length,m,ry,rz]);return m};
stand(tetra(1.12,2.95,1,P.nectar,1),-5.7,2.75,-2.4,.42,.05);stand(tetra(1.12,2.95,1,P.orange,1),-4.42,3.0,-2.5,.4,-.03);stand(bottle(LEM,glassG,P.lemon,.42,1.56,.46,[.2,.14,gold]),-3.1,2.85,-2.3,.62,-.09);
stand(bottle(PEA,juice,P.peach,.24,1,.43,[.28,.24,capG]),-6.2,2.62,-1.1,.5,.07);stand(bag(1.12,2.2,.17,P.orgu),-5.15,3.45,-1.2,.42,.06,-.1);stand(bag(1.12,2.2,.17,P.kunefe),-4.0,3.4,-1.15,.5,-.07,-.1);stand(tetra(.84,1.95,.66,P.mango,0),-2.82,2.4,-.85,.55,-.05);
stand(bag(1.95,.88,.2,P.apple,1),-5.6,3.0,.05,.36,.2,-.2);stand(bag(1.95,.88,.2,P.raisin,1),-4.55,3.14,.2,.46,-.12,-.22);stand(bag(1.95,.88,.2,P.coffee,1),-3.3,3.0,.3,.56,.16,-.2);stand(bag(1.95,.88,.2,P.cocoa,1),-4.05,2.88,.46,.44,.06,-.3);

/* ---------- the belt ---------- */
const beltMap=tex(canvas(128,64,(g,w,h)=>{g.fillStyle='#2b2d31';g.fillRect(0,0,w,h);g.fillStyle='#34373c';g.fillRect(0,0,64,h);g.strokeStyle='#4a4e55';g.lineWidth=5;g.beginPath();g.moveTo(24,4);g.lineTo(50,32);g.lineTo(24,60);g.stroke()}),{rep:[7,1]});
const BX=-2.66,BE=1.05,BY=.86;
{const a=still.add,L=BE-BX,x=(BX+BE)/2,z=-.6;
a(bx(L,.16,.1,.03),'fire',x,BY-.02,z+.52);a(bx(L,.16,.1,.03),'fire',x,BY-.02,z-.52);a(bx(L,.035,.05,.01),'steel',x,BY+.1,z+.52);a(bx(L,.035,.05,.01),'steel',x,BY+.1,z-.52);a(bx(L-.1,.1,.9,.02),'dark',x,BY-.1,z);
for(const q of [-1.7,-.4,.85])for(const s of [-.46,.46]){a(bx(.09,BY-.1,.09,.02),'steel',q,(BY-.1)/2,z+s);a(bx(.2,.04,.2,.01),'dark',q,.05,z+s)}
for(const q of [-1.7,-.4,.85])a(bx(.05,.05,.9,0),'steel',q,.3,z);
a(bx(.34,.24,.16,.03),'grey',-1.05,BY-.28,z+.5);a(bx(.16,.3,.09,.03),'leaf',.35,BY+.02,z+.62);a(cy(.035,.03,12),'red',.35,BY+.1,z+.675,PI/2);a(bx(.05,.5,.05,.01),'steel',.9,BY+.3,z+.62);a(cy(.055,.1,14),'amber',.9,BY+.6,z+.62);

const top=new T.Mesh(new T.PlaneGeometry(L,.94),new T.MeshStandardMaterial({map:beltMap,roughness:.85}));top.rotation.x=-PI/2;top.position.set(x,BY,z);top.receiveShadow=true;world.add(top);
}
const roll=new T.Mesh(cy(.08,.94,16),M.steel);roll.rotation.x=PI/2;roll.position.set(BE,BY-.08,-.6);roll.castShadow=true;world.add(roll);

const cardMat=new T.MeshStandardMaterial({map:cardMaps[1],roughness:.82}),cardGeo=new T.RoundedBoxGeometry(1,1,1,1,.02);
{const uv=cardGeo.attributes.uv,n=uv.count/6,tile=[1,1,2,2,0,0];for(let i=0;i<uv.count;i++)uv.setX(i,(tile[Math.floor(i/n)]+.004+uv.getX(i)*.992)/4);cardGeo.clearGroups()}
const cartons=(n)=>{const m=new T.InstancedMesh(cardGeo,cardMat,n);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;world.add(m);return m};
const put=new T.Object3D(),seat=(m,i,x,y,z,w,h,d,r=0)=>{put.position.set(x,y+h/2,z);put.rotation.set(0,r,0);put.scale.set(w,h,d);put.updateMatrix();m.setMatrixAt(i,put.matrix)};
const GAP=1.25,N=4,ride=cartons(N),size=[[.74,.56,.66],[.62,.44,.6],[.78,.66,.7],[.66,.5,.62]],lean=[.05,-.07,.03,-.04];

/* ---------- pallets, plants, posts ---------- */
const pallet=(a,x,y,z)=>{for(const s of [-.42,-.14,.14,.42])a(bx(1.1,.035,.2,.008),'wood',x,y+.14,z+s*.98);for(const s of [-.42,0,.42])a(bx(.1,.1,.96,.01),'wood',x+s,y+.07,z);for(const s of [-.42,0,.42])a(bx(1.1,.025,.1,0),'wood',x,y+.015,z+s*.98)};
{const a=still.add;
pallet(a,-.35,G,2.75);
const pile=cartons(10);let i=0;const s=(...v)=>seat(pile,i++,...v);
for(const [dx,dz] of [[-.26,-.24],[.26,-.24],[-.26,.24],[.26,.24]])s(-.35+dx,G+.16,2.75+dz,.5,.42,.46,(rnd()-.5)*.06);
for(const [dx,dz] of [[-.26,-.22],[.26,-.22],[-.05,.25]])s(-.35+dx,G+.58,2.75+dz,.5,.38,.44,(rnd()-.5)*.1);s(-.3,G+.96,2.6,.46,.34,.42,.25);
s(.72,G,3.1,.5,.44,.46,.5);s(.6,G,2.1,.42,.34,.38,-.3);pile.instanceMatrix.needsUpdate=true;
world.add(soft(1.7,1.6,-.35,2.75,.45))}
still.done(world);

/* ---------- wheels ---------- */
const wheelGeo=(r,w)=>{const k=kit(),a=k.add,p=[[r*.62,-w/2],[r*.93,-w/2],[r,-w*.36],[r,w*.36],[r*.93,w/2],[r*.62,w/2]].map(v=>new T.Vector2(...v));
a(new T.LatheGeometry(p,30),'rubber',0,0,0,PI/2);a(cy(r*.63,w*.7,26),'steel',0,0,0,PI/2);a(cy(r*.5,w*.76,24),'steel',0,0,0,PI/2);a(cy(r*.2,w*.96,20),'steel',0,0,0,PI/2);
for(let i=0;i<8;i++){const t=i*PI/4;a(cy(r*.085,w*.8,10),'dark',Math.cos(t)*r*.4,Math.sin(t)*r*.4,0,PI/2);a(cy(r*.03,w,8),'steel',Math.cos(t+.39)*r*.26,Math.sin(t+.39)*r*.26,0,PI/2)}
return k};
const noShade=g=>{g.children.forEach(m=>m.castShadow=false);return g};

/* ---------- the truck. x runs from its back (0) to its nose ---------- */
const truck=new T.Group(),body=new T.Group(),spinT=[];truck.add(body);truck.position.set(1.2,0,-.6);world.add(truck);
{const k=kit(),a=k.add,W=2.2;
// frame, tank, side guards, mudguards
a(bx(5,.16,.9,.02),'dark',2.55,.66,0);for(const s of [-1,1]){a(bx(1.5,.05,.05,.01),'steel',2.75,.5,s*1);a(bx(1.5,.05,.05,.01),'steel',2.75,.68,s*1);for(const q of [2.15,2.75,3.3])a(bx(.04,.3,.04,0),'dark',q,.62,s*.99)}
a(cy(.2,.62,20),'steel',3.72,.58,.86,0,0,PI/2);a(bx(.05,.44,.46,.02),'dark',3.55,.58,.86);a(bx(.05,.44,.46,.02),'dark',3.88,.58,.86);a(bx(.5,.36,.4,.04),'dark',3.72,.56,-.86);
for(const s of [-1,1])a(new T.TorusGeometry(.56,.035,8,24,PI*.94),'dark',1.25,.47,s*.86,0,0,.1,1,1,5.5);
a(bx(.1,.12,2.06,.02),'dark',.02,.46,0);for(const s of [-1,1]){a(bx(.06,.14,.34,.02),'tail',-.03,.64,s*.86);a(bx(.05,.1,.1,.02),'amber',-.03,.64,s*.6)}
// cargo box
const cx=1.93,cl=3.86,y0=.84,ch=2.52;
a(bx(cl,ch,W,.05,3),'cargo',cx,y0+ch/2,0);for(const s of [-1,1]){for(const y of [y0+.05,y0+ch-.05])a(bx(cl+.03,.12,.05,.015),'steel',cx,y,s*(W/2));for(const x of [.03,cl-.03])a(bx(.1,ch,.05,.015),'steel',x,y0+ch/2,s*(W/2));for(const x of [.55,1.95,3.3])a(bx(.12,.05,.03,.01),'amber',x,y0+.05,s*(W/2+.03))}
for(const s of [-1,1])a(bx(.05,ch,.1,.015),'steel',cl,y0+ch/2,s*(W/2-.04));a(bx(.05,.1,W,.015),'steel',cl,y0+ch-.04,0);for(const s of [-.8,0,.8])a(bx(.06,.05,.14,.02),'amber',cl+.02,y0+ch-.05,s);
a(bx(.9,.5,1.3,.08,3),'white',cl+.38,y0+1.92,0);a(bx(.03,.3,.95,.01),'dark',cl+.84,y0+1.92,0);
// cab: one rounded side outline with an arch cut for the wheel
const c=new T.Shape(),ax=4.98,r=.56;c.moveTo(4.02,.5);c.lineTo(4.02,2.32);c.quadraticCurveTo(4.02,2.5,4.2,2.51);c.lineTo(4.95,2.5);c.quadraticCurveTo(5.16,2.48,5.24,2.32);c.lineTo(5.6,1.56);c.quadraticCurveTo(5.74,1.5,5.76,1.34);c.lineTo(5.8,.72);c.quadraticCurveTo(5.8,.5,5.64,.5);c.lineTo(ax+r,.5);c.absarc(ax,.47,r,.05,PI-.05,false);c.lineTo(4.02,.5);
a(new T.ExtrudeGeometry(c,{depth:1.9,bevelEnabled:true,bevelSize:.07,bevelThickness:.09,bevelSegments:4,curveSegments:14}),'red',0,0,-.95);
for(const s of [-1,1])a(new T.TorusGeometry(r+.02,.04,8,26,PI),'dark',ax,.47,s*1.02,0,0,0,1,1,1.6);
// glass
a(bx(.03,.9,1.74,.01),'glass',5.475,1.985,0,0,0,.445);const sg=new T.Shape();sg.moveTo(4.36,1.56);sg.lineTo(4.36,2.3);sg.lineTo(5.02,2.3);sg.quadraticCurveTo(5.1,2.28,5.14,2.2);sg.lineTo(5.4,1.56);for(const s of [-1,1])a(new T.ExtrudeGeometry(sg,{depth:.02,bevelEnabled:false}),'glass',0,0,s>0?1.035:-1.055);
// door lines, handles, steps, mirrors, wipers
for(const s of [-1,1]){const z=s*1.044;a(bx(.014,1.9,.01,0),'dark',4.28,1.42,z);a(bx(.014,.86,.01,0),'dark',5.5,1.13,z);a(bx(.16,.045,.04,.015),'dark',4.42,1.4,s*1.06);a(bx(.5,.06,.16,.02),'dark',4.3,.45,s*.97);
  a(bx(.03,.03,.3,0),'dark',5.3,2.1,s*1.17);a(bx(.09,.46,.2,.04),'dark',5.32,1.93,s*1.3);a(bx(.07,.07,.02,.01),'amber',5.62,1.12,s*1.045)}
for(const z of [-.45,.3])a(bx(.02,.5,.025,0),'dark',5.53,1.83,z,.5,0,.445);
a(bx(.3,.05,1.8,.02),'dark',5.28,2.46,0,0,0,-.25);
// nose: grille, bumper, lights, plate
a(bx(.05,.44,1.3,.03),'dark',5.83,1.06,0);for(let i=0;i<4;i++)a(bx(.04,.035,1.22,.01),'steel',5.86,.92+i*.1,0);a(bx(.24,.3,2.1,.07,3),'grey',5.8,.5,0);a(bx(.05,.1,1,.02),'dark',5.92,.46,0);
for(const s of [-1,1]){a(bx(.06,.22,.34,.05,3),'dark',5.83,.86,s*.82);a(bx(.06,.05,.3,.01),'amber',5.84,1.0,s*.84);a(cy(.06,.04,14),'lamp',5.92,.5,s*.74,0,0,PI/2)}
k.done(body);
// the side of the cargo box carries the name
const side=()=>canvas(1400,900,(g,w,h)=>{g.save();g.beginPath();g.moveTo(0,690);g.bezierCurveTo(360,560,760,820,1400,610);g.lineTo(1400,900);g.lineTo(0,900);g.fillStyle='#9cc63b';g.fill();g.beginPath();g.moveTo(0,742);g.bezierCurveTo(380,620,800,860,1400,672);g.lineTo(1400,900);g.lineTo(0,900);g.fillStyle='#ee5a24';g.fill();g.beginPath();g.moveTo(0,800);g.bezierCurveTo(400,690,820,905,1400,742);g.lineTo(1400,900);g.lineTo(0,900);g.fillStyle='#a81c1f';g.fill();g.restore();lockup(g,150,150,1100,'#7a1016','#3a7529')});
const s1=side();decal(body,s1,3.62,2.327,1.93,2.1,1.108);decal(body,s1,3.62,2.327,1.93,2.1,-1.108,PI);
decal(body,canvas(256,256,(g)=>mark(g,28,10,200)),.42,.42,4.72,1.12,1.05);decal(body,canvas(256,256,(g)=>mark(g,28,10,200)),.34,.34,5.895,1.08,0,PI/2);
decal(body,canvas(256,64,(g)=>{g.fillStyle='#fff';g.fillRect(0,0,256,64);g.strokeStyle='#222';g.lineWidth=5;g.strokeRect(3,3,250,58);g.fillStyle='#222';g.font='800 40px Arial,sans-serif';g.textAlign='center';g.fillText('FOOD BOX',128,46)}),.5,.125,5.95,.47,0,PI/2);
// head lamps are their own piece, so they can light up
truck.lamps=[-1,1].map(s=>{const m=new T.Mesh(bx(.05,.14,.24,.04,3),new T.MeshStandardMaterial({color:'#fff',emissive:'#fff0c8',emissiveIntensity:.4,roughness:.15}));m.position.set(5.865,.85,s*.84);body.add(m);return m});
const w=wheelGeo(.47,.3);for(const [x,z] of [[1.25,.9],[1.25,-.9],[4.98,.92],[4.98,-.92]]){const g=new T.Group();g.position.set(x,.47,z);noShade(w.done(g));truck.add(g);spinT.push(g)}
truck.add(soft(7.2,3.4,2.9,0,.6));
const glow=new T.Mesh(new T.PlaneGeometry(3.4,2.6),new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,map:tex(canvas(128,128,(g)=>{const e=g.createRadialGradient(6,64,2,20,64,100);e.addColorStop(0,'#fff3c8ff');e.addColorStop(1,'#fff3c800');g.fillStyle=e;g.fillRect(0,0,128,128)}))}));glow.rotation.x=-PI/2;glow.position.set(7.5,.03,0);truck.add(glow);truck.glow=glow}

/* ---------- the forklift ---------- */
const lift=new T.Group(),fork=new T.Group(),spinL=[];lift.add(fork);world.add(lift);
{const k=kit(),a=k.add;
a(bx(1,.34,.7,.09,3),'lift',0,.42,0);a(bx(.42,.5,.72,.14,4),'lift',.42,.52,0);a(bx(.9,.1,.6,.03),'dark',0,.22,0);a(bx(.34,.09,.36,.03),'dark',.12,.64,0);a(bx(.09,.4,.36,.03),'dark',.3,.84,0,0,0,-.15);
for(const [x,z] of [[-.38,.3],[-.38,-.3],[.42,.3],[.42,-.3]])a(bx(.045,1.02,.045,.01),'dark',x,1.12,z);a(bx(.95,.05,.72,.02),'dark',.02,1.64,0);a(cy(.05,.09,12),'amber',.3,1.71,0);
a(cy(.018,.34,8),'dark',-.24,.76,0,0,0,.5);a(new T.TorusGeometry(.1,.016,6,18),'dark',-.3,.9,0,PI/2,.5,0);
for(const s of [-.22,.22])a(bx(.07,1.7,.07,.01),'grey',-.58,.95,s);a(bx(.07,.07,.5,.01),'grey',-.58,1.78,0);a(bx(.05,.1,.12,.02),'lamp',-.5,.5,.26);a(bx(.05,.1,.12,.02),'lamp',-.5,.5,-.26);
// driver: helmet, vest, arms
a(bx(.24,.34,.32,.1,3),'leaf',.14,.88,0);a(new T.SphereGeometry(.115,20,14),'wood',.1,1.16,0);a(new T.SphereGeometry(.13,20,10,0,PI*2,0,PI*.55),'yellow',.1,1.19,0);for(const s of [-.17,.17])a(cy(.04,.34,8),'leaf',-.06,.92,s,0,0,1.15);a(bx(.34,.13,.28,.05),'dark',-.04,.7,0);
k.done(lift);
const w=wheelGeo(.2,.16);for(const [x,z] of [[-.38,.34],[-.38,-.34],[.38,.34],[.38,-.34]]){const g=new T.Group();g.position.set(x,.2,z);noShade(w.done(g));lift.add(g);spinL.push(g)}
const f=kit();for(const s of [-.2,.2])f.add(bx(1.05,.035,.1,.01),'grey',-1.12,.05,s);f.add(bx(.05,.5,.56,.02),'grey',-.63,.28,0);pallet(f.add,-1.2,.065,0);f.done(fork);
decal(lift,canvas(256,90,(g)=>word(g,26,8,204,'#fff','#fff')),.5,.176,.05,.43,.353);lift.add(soft(2,1.4,0,0,.5))}
const carry=cartons(5);

/* ---------- the story, one round every 14 seconds ---------- */
const ROUND=14.2,ease=t=>t<0?0:t>1?1:t*t*(3-2*t),out=t=>{t=Math.max(0,Math.min(1,t));return 1-(1-t)**3},inn=t=>{t=Math.max(0,Math.min(1,t));return t**2.4};
const LOAD=7,GO=7.6,GONE=10.5,BACK=10.8,HERE=13.6,FAR=12.5,STEPS=6;
let dir=1;
const pose=t=>{
  const r=Math.floor(t/ROUND),u=t-r*ROUND;
  // belt: it runs only while a truck stands there, and always stops between two cartons
  const s=(r+ (u<LOAD?u/LOAD-Math.sin(u/LOAD*2*PI)/(2*PI)*.55:1))*STEPS*GAP;
  beltMap.offset.x=-(s/(BE-BX)*7)%1;roll.rotation.y=-s/.08;
  for(let i=0;i<N;i++){const x=BX-.44+((i*GAP+s+.05)%(N*GAP)),q=x>1.56?0:1,[w,h,d]=size[i];seat(ride,i,x,BY+.005+Math.sin(x*9+i)*.003,-.6+(i%2?.03:-.03),w*q||.0001,h*q||.0001,d*q||.0001,lean[i])}
  ride.instanceMatrix.needsUpdate=true;
  // truck
  const d=u<GO?0:u<GONE?FAR*inn((u-GO)/(GONE-GO)):u<BACK?FAR:FAR*(1-out((u-BACK)/(HERE-BACK)));
  truck.visible=d<FAR-.02;truck.position.x=1.2+d;for(const w of spinT)w.rotation.z=-d/.47;
  
  body.rotation.z=u>GO-.2&&u<GO+1.6?.012*Math.sin(Math.min(1,(u-GO+.2)/1.8)*PI):u>HERE-.9&&u<HERE+.8?-.012*Math.sin((u-HERE+.9)/1.7*PI):0;
  body.position.y=(u<LOAD?.008*Math.max(0,Math.sin(s/GAP*2*PI)):0)+(u>LOAD&&u<HERE?.003*Math.sin(t*46):0);
  const on=ease((u-LOAD)/.6)*(1-ease((u-HERE)/.5));for(const l of truck.lamps)l.material.emissiveIntensity=.4+2.6*on;truck.glow.material.opacity=.5*on;
  // forklift goes to the shutter and back, and lifts its pallet on the way
  const p=(t%11)/11,f=p<.12?0:p<.42?ease((p-.12)/.3):p<.6?1:p<.9?1-ease((p-.6)/.3):0,fx=-1.15-2.5*f,up=.34*ease((p-.02)/.1)*(1-ease((p-.9)/.08))+.36*ease((p-.42)/.08)*(1-ease((p-.52)/.08));
  lift.position.set(fx,G,2.55);for(const w of spinL)w.rotation.z=-(fx)/.2;fork.position.y=up;
  let i=0;for(const [dx,dz] of [[-.25,-.22],[.25,-.22],[-.25,.22],[.25,.22]])seat(carry,i++,fx-1.2+dx,G+up+.225,2.55+dz,.48,.38,.42,0);seat(carry,i,fx-1.2,G+up+.605,2.55,.5,.34,.44,.12);carry.instanceMatrix.needsUpdate=true;
  // the flaps breathe, and the goods take a small hop when the truck comes back for more
  for(const [n,[f,up]] of flaps.entries())f.rotation.x=up+.022*Math.sin(t*1.1+n*1.7);
  for(const [g,y,n] of goods){const k=Math.max(0,Math.min(1,(t%ROUND-HERE+.55-n*.045)/.62));g.position.y=y+.3*Math.sin(k*PI)*(k<1?1:0)+.018*Math.sin(t*1.25+n*1.3);g.rotation.z=.012*Math.sin(t*.9+n*2)}
};

/* ---------- camera, touch, clock ---------- */
let yaw=0,yawTo=0,drag=null,raf=0,near=true,last=-99,clock=3.2,pace=0,start=0,mx=0,my=0,px=0,py=0,level=0,seenF=0,sumF=0,odd=0,quiet=0,bw=1,bh=1;
const AZ=.66,EL=.47,tgt=new T.Vector3(-.12,1.95,0);
const aim=()=>{const a=(AZ+yaw)*dir+px,el=EL+py,d=32.5*Math.max(1,1.28/cam.aspect);cam.position.set(tgt.x*dir+d*Math.sin(a)*Math.cos(el),tgt.y+d*Math.sin(el),tgt.z+d*Math.cos(a)*Math.cos(el));cam.lookAt(tgt.x*dir,tgt.y,tgt.z)};
// For Kurdish and Arabic the scene is mirrored, so the truck drives the way the page is read. Words are turned back.
const face=()=>{dir=document.documentElement.dir==='rtl'?-1:1;world.scale.x=dir;for(const m of decals)m.scale.x=dir;for(const [,,,m,y,z] of goods){m.rotation.y=y*dir;m.rotation.z=z*dir}cardMat.map=cardMaps[dir];sun.position.set(-10*dir,12.5,7.5);sun.target.position.set(.3*dir,0,0);ask()};
const draw=now=>{raf=0;
  // phones draw about 30 pictures a second (60 while a finger turns the scene), also on 120 Hz screens, so they stay cool
  if(now-last<(touch&&!drag?29:13)){ask();return}
  const gap=now-last,dt=Math.min(gap/1000||.016,.1);last=now;
  // it starts from the same moment as the still picture and gathers speed softly, so nothing jumps
  if(start&&!calm){pace=Math.min(1,Math.max(0,(now-start)/1500));pace=pace*pace*(3-2*pace);clock+=dt*pace}
  if(!drag&&now>quiet&&!calm)yawTo=.07*Math.sin((clock-3.2)*.55);
  const e=(1-Math.exp(-dt*4))*pace;px+=(mx*.13-px)*e;py+=(my*.05-py)*e;
  // a slow computer gets fewer dots and calmer shadows instead of a stuttering scene
  if(start&&now-start>900&&gap<1500){sumF+=gap;if(++seenF===45||sumF>2200){if(level<3&&sumF/seenF>(touch?46:25)){level++;fit()}seenF=sumF=0}}
  gl.shadowMap.needsUpdate=(odd=(odd+1)%[1,1,2,3][level])===0||level<2;
  yaw+=(yawTo-yaw)*(1-Math.exp(-dt*(drag?14:3)));
  pose(clock);aim();gl.render(scene,cam);if(near&&!document.hidden&&(!calm||drag||Math.abs(yawTo-yaw)>.001))ask()};
const ask=()=>{raf||=requestAnimationFrame(draw)};
const fit=()=>{bw=box.clientWidth;bh=box.clientHeight;if(!bw)return;gl.setPixelRatio(Math.min(devicePixelRatio||1,[2,1.4,1,.75][level]));gl.setSize(bw,bh,false);cam.aspect=bw/bh;cam.updateProjectionMatrix();ask()};
const cv=gl.domElement;cv.setAttribute('aria-hidden','true');box.append(cv);
cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,yaw:yawTo};cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(drag){yawTo=Math.max(-.42,Math.min(.42,drag.yaw-(e.clientX-drag.x)*dir/bw*1.3));ask()}});
const drop=()=>{if(drag){drag=null;quiet=performance.now()+3500;ask()}};cv.addEventListener('pointerup',drop);cv.addEventListener('pointercancel',drop);
new ResizeObserver(fit).observe(box);
new IntersectionObserver(e=>{near=e[e.length-1].isIntersecting;if(near){last=performance.now();ask()}}).observe(box);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){last=performance.now();ask()}});
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();box.classList.remove('ready')});cv.addEventListener('webglcontextrestored',()=>{box.classList.add('ready');ask()});
window.sceneTurn=face;window.sceneInfo=()=>({...gl.info.render,clock,pace,level});window.sceneAt=t=>{clock=t;yaw=yawTo=0;gl.shadowMap.needsUpdate=true;pose(t);aim();gl.render(scene,cam)};
// On a computer the scene also turns a little towards the mouse, anywhere on the first screen
if(!touch&&!calm)document.getElementById('home').addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5},{passive:true});
// Everything is prepared out of sight first. Then the scene fades in, and only then it begins to move.
face();fit();const begin=()=>{pose(clock);aim();gl.shadowMap.needsUpdate=true;gl.render(scene,cam);requestAnimationFrame(()=>requestAnimationFrame(()=>{box.classList.add('ready');setTimeout(()=>{start=last=performance.now();ask()},480)}))};
const pic=new Image();pic.onload=()=>{sheet.image=pic;sheet.needsUpdate=true;gl.compileAsync(scene,cam).then(begin,begin)};pic.onerror=begin;pic.src=typeof SRC==='object'?SRC.goods:'img/goods.webp?v=9';
}
