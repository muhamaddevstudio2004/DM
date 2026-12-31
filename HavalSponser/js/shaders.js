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
  /* the crowd: one point = HS.each viewers */
  crowdV: `precision highp float; attribute vec4 a, b; ${VIEW}
uniform float t, n, lo, arc, mo, hs, hb, px, dim, tap, grow; uniform vec3 hc; varying vec3 c;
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
  if(b.w >= n) l = (.05 + .16*br)*(.75 + .25*sin(t*1.3 + a.w*90.)); /* empty seats: the size of the place is always visible */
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

  float k = min(1., sz/1.5);
  gl_PointSize = clamp(sz, 1.5, px*.011);
  c = col*l*k*k*1.2;
}`,
  crowdF: `precision mediump float; varying vec3 c;
void main(){ vec2 d = gl_PointCoord*2. - 1.; float f = max(0., 1. - dot(d, d)); gl_FragColor = vec4(c*f*f, 1.); }`,

  /* lights that travel, comet-like, to the button on the phone: a.x = path, a.y = place in the tail */
  cometV: `precision highp float; attribute vec4 a; ${VIEW} uniform float t, arc, st, px; uniform vec3 btn; varying vec3 c;
void main(){
  float id = a.x, tl = a.y, ph = fract(id*.618 + t*.17) - tl*.09;
  float an = (mod(id, 2.)*2. - 1.)*(.3 + .7*fract(id*.37))*arc*.42, r = 9. + 12.*fract(id*.73), q = clamp(ph, 0., 1.);
  vec3 o = vec3(sin(an)*r, 1. + r*.3, -cos(an)*r), d = vec3(sin(an)*r*.4, 2.9 + 1.3*fract(id*.51), 2.4);
  gl_Position = V(mix(mix(o, d, q), mix(d, btn, q), q)); gl_Position.z = -gl_Position.w*.9;
  gl_PointSize = max(2., px*.0062*(1. - .7*tl));
  c = vec3(.62, 1., .95)*st*1.6*(1. - .8*tl)*step(0., ph)*min(1., min(q*9., (1. - q)*9.));
}`,
  /* the phone */
  phoneV: `precision highp float; attribute vec4 a, b; ${VIEW}
uniform vec4 rot; uniform vec3 mp; uniform float sc, fl; varying vec3 nn, wp; varying vec2 u; varying float part;
vec3 R(vec3 v){ v.yz = vec2(v.y*rot.z - v.z*rot.w, v.z*rot.z + v.y*rot.w); v.xz = vec2(v.x*rot.x + v.z*rot.y, v.z*rot.x - v.x*rot.y); return v; }
void main(){ vec3 p = R(a.xyz*sc) + mp; nn = R(b.xyz); part = b.w; u = a.xy; p.y *= fl; nn.y *= fl; wp = p; gl_Position = V(p); }`,
  phoneF: `precision highp float; varying vec3 nn, wp; varying vec2 u; varying float part;
uniform float fl, t, sb, bar, lk, pop, lean; uniform vec3 ms; uniform sampler2D ta, tb, tp, tu, ts;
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
    h.x -= h.y*.21; float H = min(box(h - vec2(-.15, 0.), vec2(.064, .225), .01), min(box(h - vec2(.15, 0.), vec2(.064, .225), .01), box(h, vec2(.15, .064), .01)));
    c = mix(c, vec3(1., .18, .33), smoothstep(.006, -.004, H));
  } else c = metal(n);
  gl_FragColor = vec4(c, 1.);
}`,

  /* its faint reflection on the floor */
  mirrorF: `precision mediump float; varying vec3 nn, wp; varying vec2 u; varying float part;
void main(){ vec3 c = part > .5 && part < 1.5 ? mix(vec3(.05, .06, .08), vec3(.5, .55, .5), smoothstep(-1.2, .6, u.y)) : vec3(.3)*(.4 + abs(nn.x)); gl_FragColor = vec4(c*.1*exp(wp.y*1.3), 1.); }`,

  /* open night sky behind the stands */
  skyV: `attribute vec4 a; varying vec2 u; void main(){ u = a.xy*2.; gl_Position = vec4(u, 0., 1.); }`,
  skyF: `precision highp float; varying vec2 u; uniform float t, hz, asp;
void main(){
  float d = u.y - hz, x = u.x*min(1.4, asp + .4); vec3 ink = vec3(.039, .043, .071);
  vec3 c = mix(ink, vec3(.035, .085, .135), smoothstep(-.15, 1.1, d));
  float e = d - .5 - .14*sin(x*1.9 + t*.13) - .05*sin(x*4.3 - t*.21); c += vec3(.0, .095, .105)*exp(-e*e*9.);
  e = d - .22 - .10*sin(x*1.5 - t*.11 + 2.); c += vec3(.13, .02, .05)*exp(-e*e*12.);
  c = mix(ink, c, smoothstep(-.55, .05, d));
  c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.98, 78.2)))*43758.5) - .5)/200.; gl_FragColor = vec4(c, 1.);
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
