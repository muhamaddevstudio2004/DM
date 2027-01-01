'use strict';
// the drawn letters of the logo, in the same units as the logo picture (612 x 198)
const WORD={gift:'M250.12 92.57Q248.66 89.87 245.92 88.45Q243.19 87.02 239.49 87.02Q233.1 87.02 229.25 91.22Q225.4 95.42 225.4 102.43Q225.4 109.9 229.44 114.09Q233.49 118.29 240.57 118.29Q245.42 118.29 248.77 115.83Q252.12 113.36 253.66 108.74H236.95V99.04H265.6V111.28Q264.14 116.21 260.63 120.45Q257.13 124.68 251.74 127.3Q246.35 129.92 239.57 129.92Q231.56 129.92 225.28 126.42Q219.01 122.91 215.5 116.67Q212 110.44 212 102.43Q212 94.42 215.5 88.14Q219.01 81.86 225.25 78.36Q231.48 74.86 239.49 74.86Q249.2 74.86 255.86 79.55Q262.52 84.25 264.68 92.57ZM271.07 75.01Q271.07 71.93 273.26 69.89Q275.46 67.85 278.92 67.85Q282.31 67.85 284.51 69.89Q286.7 71.93 286.7 75.01Q286.7 78.01 284.51 80.06Q282.31 82.1 278.92 82.1Q275.46 82.1 273.26 80.06Q271.07 78.01 271.07 75.01ZM285.47 86.56V129.54H272.3V86.56ZM315.97 97.5H308.88V129.54H295.71V97.5H290.94V86.56H295.71V85.33Q295.71 77.4 300.26 73.28Q304.8 69.16 313.58 69.16Q315.04 69.16 315.73 69.24V80.4Q311.96 80.17 310.42 81.48Q308.88 82.79 308.88 86.18V86.56H315.97ZM345.46 118.37V129.54H338.76Q331.6 129.54 327.59 126.03Q323.59 122.53 323.59 114.59V97.5H318.35V86.56H323.59V76.09H336.76V86.56H345.38V97.5H336.76V114.75Q336.76 116.67 337.68 117.52Q338.61 118.37 340.76 118.37Z',online:'M364.56 102.35Q364.56 94.42 368.29 88.1Q372.03 81.79 378.38 78.25Q384.74 74.7 392.36 74.7Q399.99 74.7 406.34 78.25Q412.69 81.79 416.35 88.1Q420.01 94.42 420.01 102.35Q420.01 110.28 416.31 116.64Q412.61 122.99 406.3 126.53Q399.99 130.07 392.36 130.07Q384.74 130.07 378.38 126.53Q372.03 122.99 368.29 116.64Q364.56 110.28 364.56 102.35ZM406.61 102.35Q406.61 95.19 402.72 90.91Q398.83 86.64 392.36 86.64Q385.81 86.64 381.93 90.88Q378.04 95.11 378.04 102.35Q378.04 109.51 381.93 113.79Q385.81 118.06 392.36 118.06Q398.83 118.06 402.72 113.75Q406.61 109.44 406.61 102.35ZM469.45 104.43V129.54H456.36V106.2Q456.36 101.89 454.12 99.5Q451.89 97.11 448.12 97.11Q444.34 97.11 442.11 99.5Q439.88 101.89 439.88 106.2V129.54H426.71V86.56H439.88V92.26Q441.88 89.41 445.27 87.76Q448.66 86.1 452.89 86.1Q460.44 86.1 464.94 90.99Q469.45 95.88 469.45 104.43ZM491.17 72.55V129.54H478V72.55ZM498.87 75.01Q498.87 71.93 501.06 69.89Q503.26 67.85 506.72 67.85Q510.11 67.85 512.31 69.89Q514.5 71.93 514.5 75.01Q514.5 78.01 512.31 80.06Q510.11 82.1 506.72 82.1Q503.26 82.1 501.06 80.06Q498.87 78.01 498.87 75.01ZM513.27 86.56V129.54H500.1V86.56ZM564.94 104.43V129.54H551.85V106.2Q551.85 101.89 549.62 99.5Q547.39 97.11 543.61 97.11Q539.84 97.11 537.6 99.5Q535.37 101.89 535.37 106.2V129.54H522.2V86.56H535.37V92.26Q537.37 89.41 540.76 87.76Q544.15 86.1 548.39 86.1Q555.93 86.1 560.44 90.99Q564.94 95.88 564.94 104.43ZM613.77 111.21H583.97Q584.27 115.21 586.55 117.33Q588.82 119.45 592.13 119.45Q597.06 119.45 598.98 115.29H613Q611.92 119.52 609.11 122.91Q606.3 126.3 602.06 128.23Q597.83 130.15 592.59 130.15Q586.28 130.15 581.35 127.46Q576.42 124.76 573.65 119.75Q570.87 114.75 570.87 108.05Q570.87 101.35 573.61 96.34Q576.34 91.34 581.27 88.64Q586.2 85.95 592.59 85.95Q598.83 85.95 603.68 88.56Q608.53 91.18 611.27 96.04Q614 100.89 614 107.36Q614 109.2 613.77 111.21ZM600.52 103.89Q600.52 100.5 598.21 98.5Q595.9 96.5 592.44 96.5Q589.13 96.5 586.85 98.42Q584.58 100.35 584.04 103.89Z'};
// The moving 3D picture at the top of the page. A giant, opened carton with the goods standing in it.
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
Object.assign(sun.shadow.camera,{left:-11,right:touch?11:17,top:touch?9:15,bottom:-9,near:1,far:44});scene.add(sun,sun.target);

/* ---------- drawn surfaces ---------- */
const canvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
const tex=(c,o={})=>{const t=new T.CanvasTexture(c);t.colorSpace=o.data?T.NoColorSpace:T.SRGBColorSpace;t.anisotropy=8;if(o.rep){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...o.rep)}return t};
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const word=(g,x,y,w,a,b)=>{g.save();g.translate(x,y);const k=w/402;g.scale(k,k);g.translate(-212,-42);g.fillStyle=a;g.fill(new Path2D(WORD.gift));g.fillStyle=b;g.fill(new Path2D(WORD.online));g.restore()};
const MARK=[['M30 97 96 130V188L30 155Z','#ee5a24'],['M170 97 104 130V188L170 155Z','#a81c1f'],['M100 52 174 89 100 126 26 89Z','#f58a4b'],['M52 108 70 117V175L52 166Z','#9cc63b'],['M148 108 130 117V175L148 166Z','#9cc63b'],['M52 102 70 111 148 72 130 63Z','#9cc63b'],['M148 102 130 111 52 72 70 63Z','#9cc63b'],['M98 86C70 90 38 74 42 46C45 24 80 26 98 78Z','#9cc63b'],['M102 86C130 90 162 74 158 46C155 24 120 26 102 78Z','#9cc63b'],['M86 74C70 73 54 62 56 50C58 41 76 46 86 74Z','#3f7a2c'],['M114 74C130 73 146 62 144 50C142 41 124 46 114 74Z','#3f7a2c'],['M88 76C88 68 112 68 112 76V90C112 98 88 98 88 90Z','#3f7a2c']];
const mark=(g,x,y,w)=>{g.save();g.translate(x,y);g.scale(w/180,w/180);g.translate(-10,-6);g.lineJoin='round';g.lineWidth=5;for(const [d,c] of MARK){const p=new Path2D(d);g.fillStyle=g.strokeStyle=c;g.fill(p);g.stroke(p)}g.restore()};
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
{const floor=new T.Mesh(new T.PlaneGeometry(60,60),new T.ShadowMaterial({opacity:.34,color:'#4a1d10'}));floor.rotation.x=-PI/2;floor.receiveShadow=true;world.add(floor)}
// The road: one straight line from the gate, on past the edge of the screen
const X0=.6,Z0=-.6;
{const from=-.35,L=touch?26:44,W=3.5,lay=(from,L,W,y,map,rep)=>{const g=new T.PlaneGeometry(L,W),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setX(i,u.getX(i)*L/rep);g.rotateX(-PI/2);g.translate(X0+from+L/2,y,Z0);const m=new T.Mesh(g,new T.MeshStandardMaterial({transparent:true,roughness:.95,map}));m.receiveShadow=true;m.renderOrder=y>.012?.5:0;world.add(m)};
lay(from,L,W,.012,tex(canvas(1024,512,(g,w,h)=>{g.fillStyle='#5b5a5d';g.fillRect(0,0,w,h);grain(g,w,h,15000,'#00000024','#ffffff18');
  // two darker tracks where the wheels always pass
  for(const y of [.27,.73]){const e=g.createLinearGradient(0,h*(y-.1),0,h*(y+.1));e.addColorStop(0,'#1d1a1c00');e.addColorStop(.5,'#1d1a1c38');e.addColorStop(1,'#1d1a1c00');g.fillStyle=e;g.fillRect(0,h*(y-.1),w,h*.2)}
  g.fillStyle='#f3ebdf';g.fillRect(0,20,w,12);g.fillRect(0,h-32,w,12);
  g.globalCompositeOperation='destination-out';for(let i=0;i<260;i++){g.fillStyle=`rgba(0,0,0,${rnd()*.5})`;g.fillRect(rnd()*w,rnd()<.5?0:h-3,4+rnd()*16,1+rnd()*3)}}),{rep:[1,1]}),6);
lay(6,L-6.7,.1,.016,tex(canvas(256,8,(g)=>{g.fillStyle='#f3ebdf';g.fillRect(0,0,128,8)}),{rep:[1,1]}),1.9);
lay(-.2,.75,2.9,.017,tex(canvas(64,248,(g,w,h)=>{g.fillStyle='#dd9a12';for(let i=0;i<7;i++){g.save();g.translate(0,i*44-20);g.rotate(-.6);g.fillRect(-30,0,140,17);g.restore()}})),.75)}
const G=.005;
world.add(soft(8.2,7.8,-4.5,-1,.75),soft(4,1.9,-.9,-.6,.4));

const still=kit();
/* ---------- the giant carton, opened, with the real goods standing in it ---------- */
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
  q.fillStyle=INK[0];q.font='800 66px "Noto Kufi Arabic","Noto Sans Arabic",sans-serif';q.direction='rtl';q.textAlign='right';q.fillText('گیفت ئۆنلاین',1090,506);
  q.direction='ltr';q.textAlign='left';q.fillRect(190,552,900,6);q.font='400 31px "Archivo Black","Arial Black",sans-serif';q.fillText('ERBIL · SULAYMANIYAH · RANYA · SORAN',190,606);
  for(const [i,k] of ['up','dry','glass'].entries())stamp(q,sign[k],1196,158+i*150,112,INK[0]);q.strokeStyle=INK[0];q.lineWidth=6;q.strokeRect(1168,138,168,466)})};
const paintSide=(c)=>{const g=c.getContext('2d'),w=c.width,h=c.height;g.clearRect(0,0,w,h);worn(g,w,h,q=>{kilim(q,0,h-124,w,100,INK);
  // the gate: cut by hand along a printed line
  q.clearRect(252,336,564,454);q.strokeStyle=INK[0];q.lineWidth=7;q.setLineDash([26,15]);q.strokeRect(258,342,552,600)});g.clearRect(275,358,518,402)};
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
world.add(wall(BW,H,BXC,BZC+D2-WALL,0),wall(BW,H,BXC,BZC-D2+WALL,PI),wall(BD-2*WALL,H,BXC+W2-WALL,BZC,PI/2,[-.5-.78,-.5+.78,.1,1.42]),wall(BD-2*WALL,H,BXC-W2+WALL,BZC,-PI/2));
// the cut-out piece is folded up over the belt
{const f=wall(1.56,1.32,0,0,0);f.position.set(0,0,0);const h=new T.Group();f.rotation.x=PI/2;f.position.y=0;h.add(f);h.position.set(BXC+W2,B0+1.42,-.6);h.rotation.set(0,PI/2,0);const t=new T.Group();t.rotation.x=-.32;h.remove(f);t.add(f);h.add(t);world.add(h)}
// four flaps, hinged on the rim
for(const [w,len,x,z,ry,up] of [[BW-.06,1.2,BXC,BZC+D2,0,.2],[BW-.06,1.5,BXC,BZC-D2,PI,1.02],[BD-.06,1.35,BXC+W2,BZC,PI/2,.34],[BD-.06,1.35,BXC-W2,BZC,-PI/2,.5]]){const h=new T.Group(),t=new T.Group(),f=wall(w,len,0,0,0);f.position.set(0,0,0);f.rotation.x=PI/2;f.position.y=WALL;t.add(f);{const d=decal(t,canvas(Math.round(w*300),Math.round(len*300),()=>{}),w,len,0,WALL+.012,len/2,0,{roughness:.85});paintFlap(d.material.map.image);d.material.map.needsUpdate=true;d.rotation.x=-PI/2;d.receiveShadow=true}t.rotation.x=-up;h.add(t);h.position.set(x,B1+.004,z);h.rotation.y=ry;world.add(h);flaps.push([t,-up])}
// pallet under it: weathered planks
const a=still.add,px=BXC,pz=BZC;for(let i=0;i<7;i++)a(bx(BW+.5,.1,.5,0),'wood',px,.37,pz-D2-.02+i*(BD+.04)/6);for(const x of [-2.2,0,2.2])a(bx(.42,.22,BD+.5,0),'wood',px+x,.2,pz);for(const z of [-2.3,0,2.3])a(bx(BW+.5,.09,.42,0),'wood',px,.05,pz+z);
// it is dark in there, so the gate reads as a deep opening and the cartons come out of the shade
{const d=new T.Mesh(new T.BoxGeometry(BW-2*WALL-.02,1.78,BD-2*WALL-.02),new T.MeshBasicMaterial({color:'#2a170b',side:T.BackSide}));d.position.set(BXC,1.36,BZC);world.add(d);}
// dark bottom, and torn paper that keeps the goods safe
const fill=new T.Mesh(new T.BoxGeometry(BW-2*WALL,.1,BD-2*WALL),new T.MeshStandardMaterial({color:'#7b4d25',roughness:1}));fill.position.set(BXC,2.31,BZC);fill.castShadow=fill.receiveShadow=true;world.add(fill);
const n=touch?150:260,cu=new T.InstancedMesh(new T.TorusGeometry(.17,.022,4,9,PI*1.15),new T.MeshStandardMaterial({color:'#fff',roughness:.9,side:T.DoubleSide}),n),o=new T.Object3D(),c=new T.Color();for(let i=0;i<n;i++){o.position.set(BXC+(rnd()-.5)*(BW-.5),2.4+rnd()*.2,BZC+(rnd()-.5)*(BD-.5));o.rotation.set(rnd()*6,rnd()*6,rnd()*6);o.scale.set(1,1,3.2);o.updateMatrix();cu.setMatrixAt(i,o.matrix);cu.setColorAt(i,c.setHSL(.085+rnd()*.03,.42,.5+rnd()*.25))}cu.castShadow=cu.receiveShadow=true;world.add(cu)}
// the print. It is drawn again once the Kurdish letters have arrived
const front=canvas(1400,790,()=>{}),side=canvas(1400,790,()=>{});paintFront(front);paintSide(side);
const frontM=decal(world,front,BW,B1-B0,BXC,(B0+B1)/2,BZC+BD/2+.012,0,{roughness:.8}),sideM=decal(world,side,BD-2*WALL,B1-B0,BXC+BW/2+.012,(B0+B1)/2,BZC,PI/2,{roughness:.8});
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
stand(tetra(1.12,2.95,1,P.nectar,1),-5.7,2.75,-2.4,.42,.05);stand(tetra(1.12,2.95,1,P.orange,1),-4.42,3.0,-2.5,.4,-.03);stand(bottle(LEM,glassG,P.lemon,.42,1.56,.46,[.2,.14,gold]),-3.1,2.85,-2.3,.4,-.09);
stand(bottle(PEA,juice,P.peach,.24,1,.43,[.28,.24,capG]),-6.2,2.62,-1.1,.5,.07);stand(bag(1.12,2.2,.17,P.orgu),-5.15,3.45,-1.2,.42,.06,-.1);stand(bag(1.12,2.2,.17,P.kunefe),-4.0,3.4,-1.15,.5,-.07,-.1);stand(tetra(.84,1.95,.66,P.mango,0),-2.8,2.4,-.95,.42,-.05);
stand(bag(1.95,.88,.19,P.apple,1),-5.62,3.1,-.16,.2,.13,-.16);stand(bag(1.95,.88,.19,P.raisin,1),-3.98,3.2,-.1,.24,-.09,-.16);stand(bag(1.95,.88,.19,P.cocoa,1),-5.16,2.86,.58,.17,-.07,-.2);stand(bag(1.95,.88,.19,P.coffee,1),-3.26,2.98,.66,.17,.08,-.2);

/* ---------- the belt ---------- */
const beltMap=tex(canvas(128,64,(g,w,h)=>{g.fillStyle='#2b2d31';g.fillRect(0,0,w,h);g.fillStyle='#34373c';g.fillRect(0,0,64,h);g.strokeStyle='#4a4e55';g.lineWidth=5;g.beginPath();g.moveTo(24,4);g.lineTo(50,32);g.lineTo(24,60);g.stroke()}),{rep:[11,1]});
const BX=-5.6,BE=.45,BY=.86,REP=11;
{const a=still.add,L=BE-BX,x=(BX+BE)/2,z=-.6;
a(bx(L,.16,.1,.03),'fire',x,BY-.02,z+.52);a(bx(L,.16,.1,.03),'fire',x,BY-.02,z-.52);a(bx(L,.035,.05,.01),'steel',x,BY+.1,z+.52);a(bx(L,.035,.05,.01),'steel',x,BY+.1,z-.52);a(bx(L-.1,.1,.9,.02),'dark',x,BY-.1,z);
for(const q of [-1.6,.2])for(const s of [-.46,.46]){a(bx(.09,BY-.1,.09,.02),'steel',q,(BY-.1)/2,z+s);a(bx(.2,.04,.2,.01),'dark',q,.05,z+s)}
for(const q of [-1.6,.2])a(bx(.05,.05,.9,0),'steel',q,.3,z);
a(bx(.34,.24,.16,.03),'grey',-.75,BY-.28,z+.5);a(bx(.16,.3,.09,.03),'leaf',.0,BY+.02,z+.62);a(cy(.035,.03,12),'red',.0,BY+.1,z+.675,PI/2);a(bx(.05,.5,.05,.01),'steel',.3,BY+.3,z+.62);a(cy(.055,.1,14),'amber',.3,BY+.6,z+.62);

const top=new T.Mesh(new T.PlaneGeometry(L,.94),new T.MeshStandardMaterial({map:beltMap,roughness:.85}));top.rotation.x=-PI/2;top.position.set(x,BY,z);top.receiveShadow=true;world.add(top);
}
const roll=new T.Mesh(cy(.08,.94,16),M.steel);roll.rotation.x=PI/2;roll.position.set(BE,BY-.08,-.6);roll.castShadow=true;world.add(roll);

const cardMat=new T.MeshStandardMaterial({map:cardMaps[1],roughness:.82}),cardGeo=new T.RoundedBoxGeometry(1,1,1,1,.02);
{const uv=cardGeo.attributes.uv,n=uv.count/6,tile=[1,1,2,2,0,0];for(let i=0;i<uv.count;i++)uv.setX(i,(tile[Math.floor(i/n)]+.004+uv.getX(i)*.992)/4);cardGeo.clearGroups()}
const cartons=(n)=>{const m=new T.InstancedMesh(cardGeo,cardMat,n);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;world.add(m);return m};
const put=new T.Object3D(),seat=(m,i,x,y,z,w,h,d,r=0)=>{put.position.set(x,y+h/2,z);put.rotation.set(0,r,0);put.scale.set(w,h,d);put.updateMatrix();m.setMatrixAt(i,put.matrix)};
const GAP=1.25,N=6,IN=-4.9,ride=cartons(N),size=[[.74,.56,.66],[.62,.44,.6],[.76,.62,.68],[.66,.5,.62],[.72,.58,.64],[.6,.42,.58]],lean=[.05,-.07,.03,-.04,.06,-.03];

/* ---------- pallets, plants, posts ---------- */
const pallet=(a,x,y,z)=>{for(const s of [-.42,-.14,.14,.42])a(bx(1.1,.035,.2,.008),'wood',x,y+.14,z+s*.98);for(const s of [-.42,0,.42])a(bx(.1,.1,.96,.01),'wood',x+s,y+.07,z);for(const s of [-.42,0,.42])a(bx(1.1,.025,.1,0),'wood',x,y+.015,z+s*.98)};
{const a=still.add;
const X=-6.55,Z=2.3;pallet(a,X,G,Z);
const pile=cartons(9);let i=0;const s=(...v)=>seat(pile,i++,...v);
for(const [dx,dz] of [[-.27,-.245],[.27,-.245],[-.27,.245],[.27,.245]])s(X+dx,G+.16,Z+dz,.5,.42,.45,(rnd()-.5)*.05);
for(const [dx,dz] of [[-.27,-.235],[.27,-.235],[-.04,.245]])s(X+dx,G+.582,Z+dz,.5,.38,.43,(rnd()-.5)*.05);s(X-.02,G+.964,Z-.1,.46,.34,.42,.25);
s(X+1.2,G,Z+.3,.5,.44,.46,.5);pile.instanceMatrix.needsUpdate=true;
world.add(soft(1.7,1.6,X,Z,.45),soft(.95,.9,X+1.2,Z+.3,.4))}
still.done(world);

/* ---------- wheels ---------- */
const wheelGeo=(r,w)=>{const k=kit(),a=k.add,p=[[r*.62,-w/2],[r*.93,-w/2],[r,-w*.36],[r,w*.36],[r*.93,w/2],[r*.62,w/2]].map(v=>new T.Vector2(...v));
a(new T.LatheGeometry(p,30),'rubber',0,0,0,PI/2);a(cy(r*.63,w*.7,26),'steel',0,0,0,PI/2);a(cy(r*.5,w*.76,24),'steel',0,0,0,PI/2);a(cy(r*.2,w*.96,20),'steel',0,0,0,PI/2);
for(let i=0;i<8;i++){const t=i*PI/4;a(cy(r*.085,w*.8,10),'dark',Math.cos(t)*r*.4,Math.sin(t)*r*.4,0,PI/2);a(cy(r*.03,w,8),'steel',Math.cos(t+.39)*r*.26,Math.sin(t+.39)*r*.26,0,PI/2)}
return k};
const noShade=g=>{g.children.forEach(m=>m.castShadow=false);return g};

/* ---------- the truck. x runs from its back (0) to its nose ---------- */
const TS=.9,truck=new T.Group(),body=new T.Group(),spinT=[];truck.add(body);truck.scale.setScalar(TS);world.add(truck);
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
// back doors: two leaves, hinges, lock bars, bright strips
for(const s of [-1,1]){a(bx(.03,ch-.16,W/2-.07,.01),'cargo',-.012,y0+ch/2,s*W/4);for(const z of [.2,.62])a(cy(.022,ch-.2,8),'steel',-.05,y0+ch/2,s*z);a(bx(.03,.05,.3,.01),'dark',-.07,y0+.95,s*.36);for(const y of [.35,1.25,2.15])a(bx(.05,.07,.12,.01),'steel',-.03,y0+y,s*(W/2-.06));a(bx(.02,.07,.8,0),'tail',-.032,y0+.1,s*.55)}
a(bx(.02,ch-.14,.02,0),'dark',-.03,y0+ch/2,0);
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
decal(body,canvas(256,64,(g)=>{g.fillStyle='#fff';g.fillRect(0,0,256,64);g.strokeStyle='#222';g.lineWidth=5;g.strokeRect(3,3,250,58);g.fillStyle='#222';g.font='800 34px Arial,sans-serif';g.textAlign='center';g.fillText('GIFT ONLINE',128,46)}),.5,.125,5.95,.47,0,PI/2);
decal(body,canvas(256,256,(g)=>mark(g,28,10,200)),.62,.62,-.034,2.55,.55,-PI/2);
// head lamps are their own piece, so they can light up
truck.lamps=[-1,1].map(s=>{const m=new T.Mesh(bx(.05,.14,.24,.04,3),new T.MeshStandardMaterial({color:'#fff',emissive:'#fff0c8',emissiveIntensity:.4,roughness:.15}));m.position.set(5.865,.85,s*.84);body.add(m);return m});
const w=wheelGeo(.47,.3);for(const [x,z] of [[1.25,.9],[1.25,-.9],[4.98,.92],[4.98,-.92]]){const g=new T.Group();g.position.set(x,.47,z);noShade(w.done(g));truck.add(g);spinT.push(g)}
truck.add(soft(7.2,3.4,2.9,0,.6));
const glow=new T.Mesh(new T.PlaneGeometry(3.4,2.6),new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,map:tex(canvas(128,128,(g)=>{const e=g.createRadialGradient(6,64,2,20,64,100);e.addColorStop(0,'#fff3c8ff');e.addColorStop(1,'#fff3c800');g.fillStyle=e;g.fillRect(0,0,128,128)}))}));glow.rotation.x=-PI/2;glow.position.set(7.5,.03,0);truck.add(glow);truck.glow=glow}

/* ---------- the story, one round every 14 seconds ---------- */
const ease=t=>t<0?0:t>1?1:t*t*(3-2*t),out=t=>{t=Math.max(0,Math.min(1,t));return 1-(1-t)**3},inn=t=>{t=Math.max(0,Math.min(1,t));return t**2.4};
const LOAD=6,GO=6.5,STEPS=5;
// how far the truck must go to leave the picture depends on how wide the screen is; fit() works it out
let FAR=14,GONE=10.4,BACK=10.9,HERE=14.6,ROUND=15.2;
let dir=1;const shade=new T.Color();
const pose=t=>{
  const r=Math.floor(t/ROUND),u=t-r*ROUND;
  // belt: it runs only while a truck stands there, and always stops between two cartons
  const s=(r+ (u<LOAD?u/LOAD-Math.sin(u/LOAD*2*PI)/(2*PI)*.55:1))*STEPS*GAP;
  beltMap.offset.x=-(s/(BE-BX)*REP)%1;roll.rotation.y=-s/.08;
  for(let i=0;i<N;i++){const x=IN+(i*GAP+s)%(N*GAP),q=x>1.06?0:1,[w,h,d]=size[i];seat(ride,i,x,BY+.005+Math.sin(x*9+i)*.003,-.6+(i%2?.03:-.03),w*q||.0001,h*q||.0001,d*q||.0001,lean[i]);ride.setColorAt(i,shade.setScalar(.1+.9*ease((x+3.35)/1.5)))}
  ride.instanceColor.needsUpdate=true;ride.instanceMatrix.needsUpdate=true;
  // truck
  const d=u<GO?0:u<GONE?FAR*Math.pow((u-GO)/(GONE-GO),2.1):u<BACK?FAR:FAR*Math.pow(1-Math.min(1,(u-BACK)/(HERE-BACK)),2.3);
  truck.visible=d<FAR-.02;truck.position.set(X0+d,0,Z0);for(const w of spinT)w.rotation.z=-d/.47/TS;
  body.rotation.z=u>GO-.2&&u<GO+1.6?.012*Math.sin(Math.min(1,(u-GO+.2)/1.8)*PI):u>HERE-.9&&u<HERE+.8?-.012*Math.sin((u-HERE+.9)/1.7*PI):0;
  body.position.y=(u<LOAD?.008*Math.max(0,Math.sin(s/GAP*2*PI)):0)+(u>LOAD&&u<HERE?.003*Math.sin(t*46):0);
  const on=ease((u-LOAD)/.6)*(1-ease((u-HERE)/.5));for(const l of truck.lamps)l.material.emissiveIntensity=.4+2.6*on;truck.glow.material.opacity=.5*on;
  // the flaps breathe, and the goods take a small hop when the truck comes back for more
  for(const [n,[f,up]] of flaps.entries())f.rotation.x=up+.014*Math.sin(t*1.1+n*1.7);
  for(const [g,y,n] of goods){const k=Math.max(0,Math.min(1,(t%ROUND-HERE+.55-n*.045)/.62));g.position.y=y+.3*Math.sin(k*PI)*(k<1?1:0)+.014*Math.sin(t*1.25)}
};

/* ---------- camera, touch, clock ---------- */
let yaw=0,yawTo=0,drag=null,raf=0,near=true,last=-99,clock=3.2,pace=0,start=0,mx=0,my=0,px=0,py=0,level=0,seenF=0,sumF=0,odd=0,quiet=0,bw=1,bh=1;
const VX=-4,VY=52,VH=720;   // the part of the 1100 x 860 picture that is shown
const AZ=.35,EL=.44,tgt=new T.Vector3(-.12,1.95,0);
const aim=()=>{const a=(AZ+yaw)*dir+px,el=EL+py,d=32.5;cam.position.set(tgt.x*dir+d*Math.sin(a)*Math.cos(el),tgt.y+d*Math.sin(el),tgt.z+d*Math.cos(a)*Math.cos(el));cam.lookAt(tgt.x*dir,tgt.y,tgt.z)};
// For Kurdish and Arabic the scene is mirrored, so the truck drives the way the page is read. Words are turned back.
const face=()=>{dir=document.documentElement.dir==='rtl'?-1:1;world.scale.x=dir;for(const m of decals)m.scale.x=dir;for(const [,,,m,y,z] of goods){m.rotation.y=y*dir;m.rotation.z=z*dir}cardMat.map=cardMaps[dir];sun.position.set(-10*dir,12.5,7.5);sun.target.position.set(.3*dir,0,0);fit()};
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
const fit=()=>{bw=box.clientWidth;bh=box.clientHeight;if(!bw)return;gl.setPixelRatio(Math.min(devicePixelRatio||1,[2,1.4,1,.75][level]));gl.setSize(bw,bh,false);const w=VH*bw/bh;cam.setViewOffset(1100,860,dir>0?VX:1100-VX-w,VY,w,VH);
  const y=yaw,p=[px,py];yaw=px=py=0;aim();cam.updateMatrixWorld();yaw=y;[px,py]=p;FAR=8.5;const v=new T.Vector3();for(;FAR<32;FAR+=.5){if(v.set((X0+FAR)*dir,1.5,Z0+1).project(cam).x*dir>1+2.6*55*2/w)break}GONE=GO+3.6+(FAR-10)*.1;BACK=GONE+.5;HERE=BACK+3.5+(FAR-10)*.1;ROUND=HERE+.6;ask()};
const cv=gl.domElement;cv.setAttribute('aria-hidden','true');box.append(cv);
cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,yaw:yawTo};cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(drag){yawTo=Math.max(-.42,Math.min(.42,drag.yaw-(e.clientX-drag.x)*dir/bw*1.3));ask()}});
const drop=()=>{if(drag){drag=null;quiet=performance.now()+3500;ask()}};cv.addEventListener('pointerup',drop);cv.addEventListener('pointercancel',drop);
new ResizeObserver(fit).observe(box);
new IntersectionObserver(e=>{near=e[e.length-1].isIntersecting;if(near){last=performance.now();ask()}}).observe(box);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){last=performance.now();ask()}});
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();box.classList.remove('ready')});cv.addEventListener('webglcontextrestored',()=>{box.classList.add('ready');ask()});
window.sceneTurn=face;window.sceneGoods=goods;window.sceneInfo=()=>({FAR,ROUND,GO,...gl.info.render,clock,pace,level});window.sceneAt=t=>{clock=t;yaw=yawTo=0;gl.shadowMap.needsUpdate=true;pose(t);aim();gl.render(scene,cam)};
// On a computer the scene also turns a little towards the mouse, anywhere on the first screen
if(!touch&&!calm)document.getElementById('home').addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5},{passive:true});
// Everything is prepared out of sight first. Then the scene fades in, and only then it begins to move.
face();const begin=()=>{pose(clock);aim();gl.shadowMap.needsUpdate=true;gl.render(scene,cam);requestAnimationFrame(()=>requestAnimationFrame(()=>{box.classList.add('ready');setTimeout(()=>{start=last=performance.now();ask()},480)}))};
const pic=new Image();pic.onload=()=>{sheet.image=pic;sheet.needsUpdate=true;gl.compileAsync(scene,cam).then(begin,begin)};pic.onerror=begin;pic.src=typeof SRC==='object'?SRC.goods:'img/goods.webp?v=10';
}
