/* GLSL programs for the scene */
{
const VIEW = `
uniform vec3 C; uniform vec2 yw, pt, off; uniform float F, asp, dist;
vec4 V(vec3 p){
  p -= C;
  p.xz = vec2(p.x*yw.x + p.z*yw.y, p.z*yw.x - p.x*yw.y);
  p.yz = vec2(p.y*pt.x - p.z*pt.y, p.z*pt.x + p.y*pt.y);
  float z = dist - p.z;
  return vec4(p.x*F/asp + off.x*z, p.y*F + off.y*z, z*1.004 - .4, z);
}`;

HS.shaders = {
  /* the crowd: one point = HS.each viewers */
  crowdV: `precision highp float; attribute vec4 a, b; ${VIEW}
uniform float t, n, lo, arc, st, mo, hs, hb, px, dim, tap, grow; uniform vec3 hc, btn; varying vec3 c;
void main(){
  float th = a.x*arc; vec3 p = vec3(sin(th)*a.y, a.z, -cos(th)*a.y);
  p.y += .035*sin(t*2.1 + a.x*46. + a.w*6.);
  float m = 0.;
  if(mo > .001){
    m = smoothstep(0., 1., clamp(mo*1.7 - a.w*.7, 0., 1.));
    vec3 h = vec3(b.xy, b.z)*hs + hc; h.z += .03*sin(t*1.7 + b.x*9.);
    p = mix(p, h, m) + sin(m*3.1416)*vec3(sin(a.w*61.), cos(a.w*83.) + .6, sin(a.w*47.))*2.4;
  }
  float br = fract(a.w*317.); br *= br;
  float l = mix(.14 + 1.8*br*br, .8, m);
  l *= b.w < lo ? 1. : .42 + .3*sin(t*3. + a.w*90.);
  float age = max(n - b.w, 0.);
  l += grow*2.4*max(0., 1. - age/(n*.09 + 300.));
  float w = abs(a.y - 3. - tap*19.); l += 2.*max(0., 1. - w/2.4)*(1. - m);
  float f = sin(a.x*8.5 + a.y*.21 - t*.55) + .35*sin(a.x*21. - a.y*.4 + t*.3);
  vec3 col = vec3(1., .93, .82);
  col = mix(col, vec3(1.5, .24, .48), smoothstep(.15, .95, f)*.9);
  col = mix(col, vec3(.16, 1.15, 1.22), smoothstep(.15, .95, -f)*.85);
  col += vec3(1.8, .65, .43)*max(0., 1. - length(p - vec3(0., 1.9, 0.))*.13)*.5*(1. - m);
  col = mix(col, mix(vec3(1.5, .15, .3), vec3(1., .86, .8), smoothstep(.05, .7, b.y + .3*sin(b.x*3. + t*.8))), m);
  gl_Position = V(p); float z = gl_Position.w;
  float sz = px*mix(.118, .098, m)*(.75 + .6*fract(a.w*57.))/z;
  l *= mix(dim, 1., m)*mix(1., hb, m)*smoothstep(1.2, 3.5, z);

  /* a few lights leave the stands and travel, comet-like, to the button on the phone */
  if(st > .01 && a.w > .9935 && m < .5){
    float g = (a.w - .9935)/.0065*13., id = floor(g), tl = fract(g), ph = fract(id*.618 + t*.17) - tl*.09;
    if(ph > 0.){
      float an = (mod(id, 2.)*2. - 1.)*(.3 + .7*fract(id*.37))*arc*.42, r = 9. + 12.*fract(id*.73);
      vec3 o = vec3(sin(an)*r, 1. + r*.3, -cos(an)*r), d = vec3(sin(an)*r*.4, 2.9 + 1.3*fract(id*.51), 2.4);
      gl_Position = V(mix(mix(o, d, ph), mix(d, btn, ph), ph)); gl_Position.z = -gl_Position.w*.9;
      sz = px*.0062*(1. - .7*tl); l = st*1.5*(1. - .8*tl)*min(1., min(ph*9., (1. - ph)*9.)); col = vec3(.62, 1., .95);
    }
  }
  float k = min(1., sz/1.5);
  gl_PointSize = clamp(sz, 1.5, px*.011);
  c = col*l*k*k*1.2;
}`,
  crowdF: `precision mediump float; varying vec3 c;
void main(){ vec2 d = gl_PointCoord*2. - 1.; float f = max(0., 1. - dot(d, d)); gl_FragColor = vec4(c*f*f, 1.); }`,

  /* the phone */
  phoneV: `precision highp float; attribute vec4 a, b; ${VIEW}
uniform vec4 rot; uniform vec3 mp; uniform float sc, fl; varying vec3 nn, wp; varying vec2 u; varying float part;
vec3 R(vec3 v){ v.yz = vec2(v.y*rot.z - v.z*rot.w, v.z*rot.z + v.y*rot.w); v.xz = vec2(v.x*rot.x + v.z*rot.y, v.z*rot.x - v.x*rot.y); return v; }
void main(){ vec3 p = R(a.xyz*sc) + mp; nn = R(b.xyz); part = b.w; u = a.xy; p.y *= fl; nn.y *= fl; wp = p; gl_Position = V(p); }`,
  phoneF: `precision highp float; varying vec3 nn, wp; varying vec2 u; varying float part;
uniform float fl, t, pal, sb, bar; uniform vec3 ms; uniform sampler2D ta, tb;
float rg(float x, float s){ return sin(x*1.7 + s)*.5 + sin(x*3.9 + s*2.1)*.24; }
vec3 land(vec2 u){
  vec3 c = mix(vec3(1., .52, .26), mix(vec3(.75, .1, .24), vec3(.04, .36, .42), pal), smoothstep(.36, 1., u.y));
  c = mix(vec3(1., .72, .38), c, smoothstep(.3, .62, u.y));
  float r = length((u - vec2(.62, .6))*vec2(1., 2.05));
  c += vec3(.5, .27, .15)*exp(-r*5.); c = mix(c, vec3(1., .95, .82), smoothstep(.135, .128, r));
  c = mix(c, vec3(.72, .24, .3), smoothstep(0., .004, .53 + .07*rg(u.x*2. + t*.05, 1.) - u.y));
  c = mix(c, vec3(.4, .13, .25), smoothstep(0., .004, .43 + .07*rg(u.x*2. + t*.11, 4.) - u.y));
  c = mix(c, vec3(.07, .2, .24), smoothstep(0., .004, .32 + .06*rg(u.x*1.8 + t*.22, 7.) - u.y));
  return mix(c, vec3(.02, .07, .09), smoothstep(0., .004, .19 + .045*rg(u.x*1.6 + t*.45, 2.) - u.y));
}
float box(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
void main(){
  vec3 n = normalize(nn), c; vec2 q = u;
  vec3 e = vec3(.03, .032, .04) + vec3(.12, .75, .78)*pow(max(dot(n, vec3(-.97, .24, .1)), 0.), 2.5) + vec3(1., .16, .3)*pow(max(dot(n, vec3(.98, .1, .15)), 0.), 2.5) + vec3(1.)*pow(max(dot(n, vec3(.09, .94, .33)), 0.), 5.);
  if(part > .5 && part < 1.5){
    c = vec3(.006); float s = box(q, vec2(.695, 1.495), .18);
    if(s < .004){
      vec2 v = q/vec2(1.39, 2.99) + .5; vec3 l = fl > 0. ? land(v) : mix(vec3(.02, .07, .09), vec3(1., .5, .3), v.y);
      vec2 w = vec2(v.x*512., (1. - v.y)*1100.);
      float y = (w.y - 780.)/256.; vec4 A = y > 0. && y < 1. ? texture2D(ta, vec2(v.x, y)) : vec4(0.);
      float b = smoothstep(1., -1., box(w - vec2(256., 1050.), vec2(212., 4.), 4.)); A += (1. - A.a)*b*(w.x < 44. + 424.*bar ? 1. : .3);
      float i = floor((w.y - 180.)/122.), k = i < 0. || i > 2. ? 1. : i < .5 ? ms.x : i < 1.5 ? ms.y : ms.z;
      vec4 B = texture2D(tb, vec2(v.x, 1. - v.y))*k;
      l *= 1. - .72*smoothstep(700., 1100., w.y)*(1. - sb*.5);
      vec4 o = mix(A, B, sb); c = mix(c, l*(1. - o.a) + o.rgb, smoothstep(.004, -.004, s));
    }
    c = mix(c, vec3(.004), smoothstep(.006, -.004, box(q - vec2(0., 1.36), vec2(.19, .055), .055)));
    c += .055*smoothstep(.02, 0., abs(fract((q.x + q.y*.42)*.42 + .2) - .5) - .12);
  } else if(part > 1.5){
    vec2 h = q; h.x -= h.y*.21;
    float H = min(box(h - vec2(-.2, 0.), vec2(.085, .3), .01), min(box(h - vec2(.2, 0.), vec2(.085, .3), .01), box(h, vec2(.2, .085), .01)));
    c = mix(vec3(.05, .05, .062) + e*.25, vec3(1., .18, .33), smoothstep(.006, -.004, H));
  } else c = e*1.25;
  if(fl < 0.) c *= .3*exp(wp.y*1.15);
  gl_FragColor = vec4(c, 1.);
}`,

  /* soft light on the floor and behind the phone */
  glowV: `precision highp float; attribute vec4 a; ${VIEW} uniform float md, gs; uniform vec3 mp; varying vec2 u;
void main(){ u = a.xy*2.; gl_Position = V(md < .5 ? vec3(u.x*6.5, 0., u.y*6.5 + .7) : vec3(u*4.*gs, -.6) + mp); }`,
  glowF: `precision highp float; varying vec2 u; uniform float md, gs, dim;
void main(){
  float r = dot(u, u); if(r > 1.) discard;
  vec3 c = md < .5 ? vec3(.2, .068, .048)*exp(-r*8.3) + vec3(.007, .035, .036)*exp(-r*2.1) : vec3(.3, .108, .084)*exp(-r*3.7) + vec3(.01, .055, .06)*exp(-r*1.6);
  c *= (1. - r)*gs*dim; c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.98, 78.2)))*43758.5) - .5)/255.;
  gl_FragColor = vec4(max(c, 0.), 1.);
}`
};
}
