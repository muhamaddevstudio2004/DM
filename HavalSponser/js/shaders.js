/* GLSL programs for the scene */
{
const VIEW = `
uniform vec3 C; uniform vec4 crop; uniform vec2 yw, pt, off; uniform float F, asp, dist;
vec4 V(vec3 p){
  p -= C;
  p.xz = vec2(p.x*yw.x + p.z*yw.y, p.z*yw.x - p.x*yw.y);
  p.yz = vec2(p.y*pt.x - p.z*pt.y, p.z*pt.x + p.y*pt.y);
  float z = dist - p.z;
  return vec4((p.x*F/asp + off.x*z)*crop.x + crop.z*z, (p.y*F + off.y*z)*crop.y + crop.w*z, z*1.004 - .4, z);
}`;

HS.shaders = {
  /* the phone */
  phoneV: `precision highp float; attribute vec4 a, b; ${VIEW}
uniform vec4 rot; uniform vec3 mp; uniform float sc; varying vec3 nn, wp; varying vec2 u; varying float part;
vec3 R(vec3 v){ v.yz = vec2(v.y*rot.z - v.z*rot.w, v.z*rot.z + v.y*rot.w); v.xz = vec2(v.x*rot.x + v.z*rot.y, v.z*rot.x - v.x*rot.y); return v; }
void main(){ vec3 p = R(a.xyz*sc) + mp; nn = R(b.xyz); part = b.w; u = a.xy; wp = p; gl_Position = V(p); }`,
  phoneF: `precision highp float; varying vec3 nn, wp; varying vec2 u; varying float part;
uniform float fl, t, sb, bar, lk, pop, lean; uniform vec3 ms; uniform sampler2D ta, tb, tp, tu, ts, tl;
float box(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
float heart(vec2 p){ p.x = abs(p.x); p.y += .55; float a = length(p - vec2(.25, .75)) - .3536; vec2 q = p - vec2(0., 1.), e = p - .5*max(p.x + p.y, 0.);
  return p.y + p.x > 1. ? a : sqrt(min(dot(q, q), dot(e, e)))*sign(p.x - p.y); }
/* studio light on brushed metal */
vec3 metal(vec3 n){
  float a = n.x*.8 + n.y*.35, band = smoothstep(.35, .8, a)*smoothstep(1.1, .85, a) + .7*smoothstep(-.35, -.75, a);
  return vec3(.10, .10, .11) + vec3(.5, .49, .47)*band + vec3(.95)*pow(max(dot(n, vec3(.09, .94, .33)), 0.), 6.)
    + vec3(.0, .13, .14)*pow(max(-n.x, 0.), 3.);
}
void main(){
  vec3 n = normalize(nn), c; vec2 q = u;
  if(part > .5 && part < 1.5){
    float s = box(q, vec2(.714, 1.514), .205); c = vec3(.008);
    if(s < .004){
      vec2 v = q/vec2(1.428, 3.028) + .5, w = vec2(v.x*512., (1. - v.y)*1100.);
      vec2 z = (v - .5)/(1.045 + .02*sin(t*.23)) + .5; z += vec2(.012*sin(t*.31) - lean*.02, .008*cos(t*.27));
      vec3 l = sb < 1. ? texture2D(tp, vec2(z.x, 1. - z.y), -.6).rgb : vec3(0.); if(sb > 0.) l = mix(l, texture2D(ts, vec2(z.x, 1. - z.y), -.6).rgb, sb);
      l *= 1. - .55*smoothstep(170., 0., w.y) - .62*smoothstep(mix(690., 830., sb), 1010., w.y);
      vec4 B = texture2D(tu, vec2(v.x, 1. - v.y), -.8)*(1. - sb*step(w.x, 420.)*step(785., w.y)*step(w.y, 1015.));
      if(abs(w.x - 458.) < 32. && abs(w.y - 560.) < 30.) B.rgb = mix(B.rgb, vec3(1., .18, .33)*B.a, lk*step(.5, B.a));
      l = l*(1. - B.a) + B.rgb;
      vec4 A = vec4(0.); vec2 g = (w - vec2(24., 806.))/vec2(256., 80.);
      if(g.x > 0. && g.x < 1. && g.y > 0. && g.y < 1.) A = texture2D(ta, vec2(g.x, g.y*.3125))*(1. - sb);
      g = vec2((w.x - 394.)/128., (w.y - 584.)/95.); float r = floor(g.y); g.y = fract(g.y)*95./44.;
      if(g.x > 0. && g.x < 1. && r > -1. && r < 4. && g.y < 1.) A = texture2D(ta, vec2(g.x*.5, (160. + 88.*(r + g.y))/512.));
      l = l*(1. - A.a) + A.rgb;
      l = mix(l, vec3(1.), step(w.x, 512.*bar)*step(abs(w.y - 1026.), 1.6));
      float i = floor((w.y - 150.)/122.), k = i < 0. || i > 2. ? 1. : i < .5 ? ms.x : i < 1.5 ? ms.y : ms.z;
      B = texture2D(tb, vec2(v.x, 1. - v.y), -.8)*k*sb; l = l*(1. - B.a) + B.rgb;
      if(lk > .5 && w.x > 380.) for(int i = 0; i < 3; i++){ /* small hearts drift up from the like button */
        float j = float(i), e = fract(t*.23 + j*.333), h = heart((vec2(458. + 20.*sin(e*7. + j*2.) , 556. - e*330.) - w)/vec2(-1., 1.)/(22. + 9.*e) ); l = mix(l, vec3(1., .3 + .1*j, .45), smoothstep(.06, -.06, h)*(1. - e)*smoothstep(0., .12, e)*.95); }
      if(pop > 0.){ float e = pop < .18 ? pop/.18 : 1., h = heart((q - vec2(0., .1 + pop*.3))/(.42*e*(1.2 - .2*min(1., pop*4.)))); l = mix(l, vec3(1., .18, .33), smoothstep(.03, -.03, h)*smoothstep(1., .65, pop)); }
      c = mix(c, l, smoothstep(.004, -.004, s));
    }
    vec2 h = q - vec2(0., 1.385); c = mix(c, vec3(.004), smoothstep(.006, -.004, box(h, vec2(.185, .052), .052)));
    float d = length(h - vec2(.125, 0.)); c += vec3(.02, .04, .09)*smoothstep(.03, .018, d) + vec3(.1, .13, .2)*smoothstep(.009, .004, length(h - vec2(.118, .008)));
    c += .05*smoothstep(.03, 0., abs(fract((q.x + q.y*.42 + lean*.6)*.42 + .2) - .5) - .12) + vec3(.16)*smoothstep(-.004, .012, box(q, vec2(.735, 1.535), .225));
  } else if(part > 1.5){
    vec2 h = q; h.x = -h.x; vec3 e = metal(n);
    c = vec3(.055, .055, .064) + e*.12 + .03*smoothstep(1.2, -1.2, q.y + q.x);
    vec2 m = vec2(h.x + .36, h.y - 1.16); float M = box(m, vec2(.31, .31), .13);
    c = mix(c, vec3(.085, .085, .095), smoothstep(.006, -.004, M)); c += .18*smoothstep(.012, 0., abs(M));
    for(int i = 0; i < 3; i++){ vec2 o = i == 0 ? vec2(-.14, .14) : i == 1 ? vec2(-.14, -.14) : vec2(.14, 0.); float d = length(m - o); c = mix(c, vec3(.012), smoothstep(.125, .118, d)); c += .3*smoothstep(.01, 0., abs(d - .12)) + vec3(.05, .1, .2)*smoothstep(.06, .02, length(m - o - vec2(-.02, .02))); }
    c += .8*smoothstep(.034, .028, length(m - vec2(.16, .2)));
    /* polished silver logo; the light slides over it as the phone turns */
    vec2 g = (h + vec2(.29, .27))/.58; float L = g.x > 0. && g.x < 1. && g.y > 0. && g.y < 1. ? smoothstep(.35, .65, texture2D(tl, vec2(g.x, 1. - g.y)).r) : 0.;
    float sw = h.x*1.1 + h.y*.8 - n.x*1.6; vec3 silver = mix(vec3(.46, .48, .51), vec3(.8, .82, .85), smoothstep(-.35, .3, sw)); silver += .2*exp(-pow((sw - .05)*7., 2.));
    c = mix(c, silver, L);
  } else c = metal(n);
  gl_FragColor = vec4(c, 1.);
}`,

  /* the room behind the phone: a plain studio wall, daylight falling across it through a tall window, and the shadow the phone leaves.
     q is measured in half phone heights from the middle of the phone. The picture on the screen adds a little of its own colour. */
  roomV: `attribute vec4 a; void main(){ gl_Position = vec4(a.xy*2., 0., 1.); }`,
  roomF: `precision highp float; uniform vec2 res, mid; uniform float hh, t, open, lean, day; uniform vec3 ink, wall, key; uniform sampler2D tx;
float box(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
float pane(float x, float w, float s){ return smoothstep(-w - s, -w + s, x)*smoothstep(w + s, w - s, x); }
void main(){
  vec2 p = vec2(gl_FragCoord.x, res.y - gl_FragCoord.y), q = (p - mid)/hh; q.y = -q.y;
  /* slanted daylight, softer the further it has travelled */
  float s = q.x - q.y*.42 + .10 - lean*.35 + .02*sin(t*.21), far = .035 + .05*max(0., 1.1 - q.y);
  float l = pane(s + .56, .40*open, far) + pane(s - .42, .40*open, far);
  l *= 1. - .92*pane(q.y + s*.10 - .18, .022, .018 + far*.25);
  l *= smoothstep(-1.7, .5, q.y)*(1. - .3*smoothstep(.6, 2.2, q.y));
  /* the phone stands in that light */
  vec2 h = q - vec2(.20 + lean*.25, -.13); float sh = smoothstep(.20, -.12, box(h, vec2(.47, .98), .15));
  vec3 c = mix(ink, wall, smoothstep(-1.5, 1.3, q.y - .25*abs(q.x)));
  vec3 lamp = vec3(0.); for(int i = 0; i < 4; i++) for(int j = 0; j < 6; j++){ vec2 g = vec2((float(i) + .5)/4., (float(j) + .5)/6.), d = q - (g*2. - 1.)*vec2(.46, 1.); lamp += texture2D(tx, vec2(g.x, 1. - g.y)).rgb*.35/pow(.35 + dot(d, d), 1.5); }
  lamp /= 24.;
  if(day > .5){ c = mix(c, key, l*(1. - sh)*.95); c *= 1. - sh*.16; c *= mix(vec3(1.), .9 + .1*lamp/(max(lamp.r, max(lamp.g, lamp.b)) + .001), .5); }
  else { c += key*l*(1. - sh*.88); c *= 1. - sh*.35; c += lamp*lamp*.10; }
  c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.98, 78.2)))*43758.5) - .5)/170.; gl_FragColor = vec4(c, 1.);
}`
};
}
