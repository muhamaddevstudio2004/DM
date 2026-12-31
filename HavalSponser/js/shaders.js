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
  /* the phone. m is the place on the phone itself; nn, ev, tx and ty are seen from the camera.
     part: 0 frame, 1 front glass, 2 back glass, 3 camera plate, 4 lens ring, 5 lens glass */
  phoneV: `precision highp float; attribute vec4 a, b; ${VIEW}
uniform vec4 rot; uniform vec3 mp; uniform float sc; varying vec3 nn, ev, tx, ty, m; varying float part;
vec3 R(vec3 v){ v.yz = vec2(v.y*rot.z - v.z*rot.w, v.z*rot.z + v.y*rot.w); v.xz = vec2(v.x*rot.x + v.z*rot.y, v.z*rot.x - v.x*rot.y); return v; }
vec3 K(vec3 v){ v.xz = vec2(v.x*yw.x + v.z*yw.y, v.z*yw.x - v.x*yw.y); v.yz = vec2(v.y*pt.x - v.z*pt.y, v.z*pt.x + v.y*pt.y); return v; }
void main(){ vec3 p = R(a.xyz*sc) + mp; m = a.xyz; part = b.w; nn = K(R(b.xyz)); ev = K(p - C) - vec3(0., 0., dist); tx = K(R(vec3(1., 0., 0.))); ty = K(R(vec3(0., 1., 0.))); gl_Position = V(p); }`,
  phoneF: `precision highp float; varying vec3 nn, ev, tx, ty, m; varying float part;
uniform float t, sb, bar, lk, pop, lean; uniform vec3 ms; uniform sampler2D ta, tb, tp, tu, ts, tl;
float box(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
float heart(vec2 p){ p.x = abs(p.x); p.y += .55; float a = length(p - vec2(.25, .75)) - .3536; vec2 q = p - vec2(0., 1.), e = p - .5*max(p.x + p.y, 0.);
  return p.y + p.x > 1. ? a : sqrt(min(dot(q, q), dot(e, e)))*sign(p.x - p.y); }
float band(float x, float a, float b, float s){ return smoothstep(a - s, a + s, x)*smoothstep(b + s, b - s, x); }
/* the studio the phone mirrors: a large soft light on the left, a narrow one on the right, one above and two behind. b: how rough the surface is */
vec3 env(vec3 r, float b){
  float a = atan(r.x, r.z), e = asin(clamp(r.y, -1., 1.)), k = abs(a);
  vec3 c = mix(vec3(.10, .10, .11), vec3(.34, .345, .36), smoothstep(-1.1, 1., e))*(.55 + .45*cos(a - .5)) + .06;
  c += vec3(1.75, 1.7, 1.63)*band(a, -1.30, -.55, .05 + b)*band(e, -.60, .95, .07 + b);
  c += vec3(1.05, 1.1, 1.18)*band(a, .92, 1.25, .04 + b)*band(e, -1.05, 1.05, .1 + b);
  c += vec3(.95)*smoothstep(.95 - b, 1.25, e);
  return c + vec3(.55, .56, .6)*band(k, 2.05, 2.65, .08 + b)*band(e, -1., 1.1, .15 + b);
}
float fres(float d){ d = 1. - clamp(d, 0., 1.); float q = d*d; return q*q*d; }
/* which way the rim of a rounded plate curves away */
vec2 rim(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return (q.x > 0. && q.y > 0. ? normalize(q) : q.x > q.y ? vec2(1., 0.) : vec2(0., 1.))*sign(p); }
const vec2 CAM = vec2(-.312, 1.112);
vec2 lens(int i){ return CAM + (i == 0 ? vec2(-.172, .172) : i == 1 ? vec2(-.172, -.172) : vec2(.176, 0.)); }
vec3 titan(vec3 n, vec3 v, float b){ float d = max(-dot(v, n), 0.); vec3 f = vec3(.66, .64, .61); return env(reflect(v, n), b)*(f + (1. - f)*fres(d)) + vec3(.05, .048, .046); }
void main(){
  vec3 n = normalize(nn), v = normalize(ev), c; vec2 q = m.xy; float nv;
  if(part < .5){ /* titanium frame */
    c = titan(n, v, .16);
    float side = step(.742, abs(m.x)), end = step(1.542, abs(m.y));
    c *= 1. - .5*side*band(abs(m.y), 1.232, 1.250, .003) - .5*end*band(abs(m.x), .470, .488, .003); /* antenna lines */
    if(abs(m.x) > .742 && abs(m.x) < .7515){ /* the fine gap around each button */
      float g = m.x > 0. ? box(vec2(m.z, m.y - .42), vec2(.030, .203), .030) : min(box(vec2(m.z, m.y - .82), vec2(.030, .061), .030), min(box(vec2(m.z, m.y - .5), vec2(.030, .123), .030), box(vec2(m.z, m.y - .2), vec2(.030, .123), .030)));
      c *= 1. - .8*smoothstep(.007, .001, abs(g));
    }
    if(m.y < -1.542){ /* socket, screws and speaker holes */
      vec2 p = m.xz; float g = box(p, vec2(.096, .034), .034); c = mix(c, vec3(.004), smoothstep(.003, -.003, g)); c += .22*smoothstep(.005, 0., abs(g - .003)); c = mix(c, vec3(.05), smoothstep(.003, -.003, box(p, vec2(.066, .008), .006)));
      p.x = abs(p.x); g = length(p - vec2(.150, 0.)); c = mix(c, c*.35, smoothstep(.016, .013, g));
      if(p.x > .185 && p.x < .52){ float k = (p.x - .185)/.056; g = length(vec2((fract(k) - .5)*.056, p.y)); c = mix(c, vec3(.004), smoothstep(.019, .015, g)); }
    }
  } else if(part < 1.5){ /* front glass */
    float s = box(q, vec2(.694, 1.494), .186); c = vec3(.004);
    if(s < .004){
      vec2 v = q/vec2(1.388, 2.988) + .5, w = vec2(v.x*512., (1. - v.y)*1100.);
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
      float i = floor((w.y - 152.)/92.), k = i < 0. || i > 2. ? 1. : i < .5 ? ms.x : i < 1.5 ? ms.y : ms.z;
      B = texture2D(tb, vec2(v.x, 1. - v.y), -.8)*k*sb; l = l*(1. - B.a) + B.rgb;
      if(lk > .5 && w.x > 380. && w.y > 432.*sb) for(int i = 0; i < 3; i++){ /* small hearts drift up from the like button */
        float j = float(i), e = fract(t*.23 + j*.333), h = heart((vec2(458. + 20.*sin(e*7. + j*2.) , 556. - e*330.) - w)/vec2(-1., 1.)/(22. + 9.*e) ); l = mix(l, vec3(1., .3 + .1*j, .45), smoothstep(.06, -.06, h)*(1. - e)*smoothstep(0., .12, e)*.95); }
      if(pop > 0.){ float e = pop < .18 ? pop/.18 : 1., h = heart((q - vec2(0., .1 + pop*.3))/(.42*e*(1.2 - .2*min(1., pop*4.)))); l = mix(l, vec3(1., .18, .33), smoothstep(.03, -.03, h)*smoothstep(1., .65, pop)); }
      c = mix(c, l, smoothstep(.004, -.004, s));
    }
    vec2 h = q - vec2(0., 1.362); c = mix(c, vec3(.002), smoothstep(.005, -.003, box(h, vec2(.178, .050), .050)));
    float d = length(h - vec2(.122, 0.)); c += vec3(.012, .022, .055)*smoothstep(.028, .016, d) + vec3(.09, .12, .19)*smoothstep(.008, .003, length(h - vec2(.116, .007)));
    float e = smoothstep(-.030, .002, box(q, vec2(.718, 1.518), .208)); vec2 g = rim(q, vec2(.718, 1.518), .208); n = normalize(n + (tx*g.x + ty*g.y)*e*e*.8);
    nv = -dot(v, n); c += env(reflect(v, n), .02)*(.022 + .75*fres(nv));
  } else if(part < 2.5){ /* frosted back glass */
    vec2 h = vec2(-q.x, q.y); float e = smoothstep(-.045, .002, box(q, vec2(.718, 1.518), .208)); vec2 g = rim(q, vec2(.718, 1.518), .208); n = normalize(n + (tx*g.x + ty*g.y)*e*e*.9);
    nv = -dot(v, n); float lit = max(dot(n, normalize(vec3(-.55, .55, .63))), 0.);
    c = vec3(.205, .201, .196)*(.42 + 1.05*lit*lit + .22*(q.y*.35 + .5)) + env(reflect(v, n), .42)*(.065 + .55*fres(nv));
    c *= 1. - .55*smoothstep(.075, 0., box(h - CAM - vec2(.008, -.012), vec2(.388), .165)); /* the plate rests on it and throws a small shadow */
    /* polished logo: a sharper mirror than the frosted glass around it */
    vec2 o = (h + vec2(.27, .27))/.54; float L = o.x > 0. && o.x < 1. && o.y > 0. && o.y < 1. ? smoothstep(.35, .65, texture2D(tl, vec2(o.x, 1. - o.y)).r) : 0.;
    c = mix(c, min(vec3(.27, .268, .265) + env(reflect(v, normalize(n + vec3(0., (q.y - .02)*.35, 0.))), .22)*.36, vec3(.86)), L);
  } else if(part < 3.5){ /* camera plate: clear polished glass over the same colour */
    vec2 h = vec2(-q.x, q.y) - CAM; nv = -dot(v, n);
    c = vec3(.190, .186, .181)*(.50 + .95*max(dot(n, normalize(vec3(-.55, .55, .63))), 0.));
    for(int i = 0; i < 3; i++) c *= 1. - .6*smoothstep(.050, 0., length(h - lens(i) + CAM - vec2(.006, -.010)) - .150);
    float f = length(h - vec2(.176, .262)), l = length(h - vec2(.176, -.262)); /* flash, depth sensor, microphone */
    vec2 w = fract((h - vec2(.176, .262))*62.) - .5; c = mix(c, vec3(.62, .57, .44)*(.80 + .35*smoothstep(.5, 0., max(abs(w.x), abs(w.y)))) + vec3(.25, .22, .10)*smoothstep(.022, 0., f), smoothstep(.047, .043, f)); c = mix(c, vec3(.16), smoothstep(.004, 0., abs(f - .049)));
    c = mix(c, vec3(.004, .004, .006), smoothstep(.047, .043, l)); c += vec3(.03, .006, .02)*smoothstep(.026, .008, l) + .05*smoothstep(.004, 0., abs(l - .049)); c = mix(c, vec3(.002), smoothstep(.013, .010, length(h - vec2(.028, .285))));
    c += env(reflect(v, n), .03)*(.045 + .85*fres(nv));
  } else if(part < 4.5){ /* lens ring */
    c = titan(n, v, .07)*vec3(.90, .89, .88);
  } else { /* lens: a deep barrel behind curved, coated glass */
    vec2 h = vec2(-q.x, q.y), d = h - lens(0); for(int i = 1; i < 3; i++){ vec2 k = h - lens(i); if(dot(k, k) < dot(d, d)) d = k; } d /= .128;
    nv = max(-dot(v, n), .05); vec2 pv = vec2(-dot(v, tx), dot(v, ty))/max(nv, .3); float r = length(d), l1 = length(d + pv*.22), l2 = length(d + pv*.50), l3 = length(d + pv*.78);
    c = vec3(.012); c = mix(c, vec3(.050, .050, .056)*(.62 + .38*sin(l1*80.)), smoothstep(.90, .87, l1)); c = mix(c, vec3(.005), smoothstep(.70, .67, l1)); c += .09*smoothstep(.022, 0., abs(l1 - .70));
    vec3 coat = mix(vec3(.030, .085, .240), vec3(.230, .070, .240), smoothstep(-.5, .5, d.y*.8 + d.x*.5 + pv.y*.6));
    c = mix(c, coat*(.30 + .9*smoothstep(.1, .58, l2)), smoothstep(.60, .57, l2)); c += vec3(.05, .06, .09)*smoothstep(.02, 0., abs(l2 - .585));
    c = mix(c, vec3(.0015), smoothstep(.31, .27, l3)); c += vec3(.02, .035, .05)*smoothstep(.02, 0., abs(l3 - .30));
    vec3 o = -tx*d.x + ty*d.y, n1 = normalize(n + o*.62), n2 = normalize(n - o*.75);
    c += env(reflect(v, n1), .02)*(.085 + .75*fres(-dot(v, n1)))*mix(vec3(.80, .90, 1.25), vec3(1.15, .82, 1.12), smoothstep(.2, 1., r));
    c += env(reflect(v, n2), .05)*.075*vec3(.35, 1.15, .85)*smoothstep(.62, .5, l2); c *= smoothstep(1.02, .95, r)*.85 + .15;
  }
  gl_FragColor = vec4(c, 1.);
}`,

  /* the stands: one point is one light. a: angle, distance, height, ring | b: three random numbers and its row in the ring */
  /* people in the dark who hold up their phones with the flashlight on. Every point is one of them: a small white lamp in the corner of a phone, its glow, and a head below.
     a: place on the ring, distance, height, ring; b: three chances and the row. sway: how much the raised arms move from side to side */
  standsV: `precision highp float; attribute vec4 a, b; ${VIEW}
uniform float t, lit, tap, grow, arc, px, flip, gain, sway; uniform vec3 c1, c2; varying vec3 c; varying vec4 e; varying vec3 f;
void main(){
  /* a ring comes on from the middle to both ends, and then all of it is on */
  float s = (lit - a.w)*1.5 - abs(a.x)*.9 - b.x*.10, on = smoothstep(0., .16, s), edge = on*(1. - smoothstep(.16, .75, s));
  /* the arms go the same way, like at a concert, but nobody exactly with the next one */
  float ph = t*(1.25 + b.y*.22) + a.x*7. + b.z*2.6 + b.w*.35, sw = sin(ph)*(.55 + .75*b.x)*sway*on;
  float th = a.x*arc + sw*.055/a.y; vec3 p = vec3(sin(th)*a.y, a.z + on*.06 - (1. - on)*.10 - abs(sw)*.012, -cos(th)*a.y);
  float l = on*(.84 + .22*b.y), aim = pow(max(0., sin(t*.33 + b.z*44.)), 7.);
  l += edge*grow*1.2 + on*aim*.30;
  float w = abs(a.y - 5. - tap*17.); l += on*step(0., tap)*.7*max(0., 1. - w/2.2);
  /* phone lamps are white, a few a little warmer; the glow takes more of the mood's colour towards the top */
  vec3 k = mix(mix(vec3(1., .93, .83), vec3(.88, .94, 1.), smoothstep(.1, .5, b.y)), c1*1.15 + .08, smoothstep(1., 8.5, a.w)*.80);
  p.y *= flip; float g = gain; if(flip < 0.) g *= .115*exp(-a.z*.7);
  gl_Position = V(p); float z = gl_Position.w, sz = px*.086*(flip < 0. ? 1.5 : 1.)/z, m = min(1., sz/1.2);
  /* far away only a lamp and its glow are left, on a smaller point that costs less */
  float big = flip < 0. ? 0. : smoothstep(2.2, 5.5, sz), wide = mix(.70, .94, big), an = sw*.34 + (b.z - .5)*.5; g *= m*m*smoothstep(1.5, 4., z);
  gl_PointSize = clamp(sz*5.6*wide, 4., px*.10); c = k*l*g; e = vec4(wide, big, g*(.30 + .70*lit/9.), aim*on*big); f = vec3(cos(an), sin(an), on);
}`,
  standsF: `precision mediump float; varying vec3 c; varying vec4 e; varying vec3 f;
void main(){
  vec2 u = gl_PointCoord*2. - 1.; float far = 1. - dot(u, u); if(far < 0.) discard;
  vec2 d = u*e.x; float r = dot(d, d), lamp = smoothstep(.030, .006, r), halo = .62*exp(-r*17.) + .20*far*far; vec3 white = mix(c, vec3(dot(c, vec3(.36))), .70), o = white*2.3*lamp;
  if(e.y > .02){
    vec2 q = vec2(d.x*f.x + d.y*f.y, d.y*f.x - d.x*f.y); float g = e.y*f.z;
    /* the phone: dark in front of its own glow, with a thin lit edge */
    vec2 b = abs(q - vec2(.085, .225)) - vec2(.115, .255); float box = length(max(b, 0.)) + min(max(b.x, b.y), 0.) - .05;
    halo *= 1. - .78*smoothstep(.03, -.03, box)*g*(1. - lamp); o += (white*.115 + e.z*.026)*smoothstep(.055, .0, abs(box))*g*far;
    /* the head and shoulders of the one who holds it */
    float man = max(smoothstep(.155, .10, length((d - vec2(-.10, .74))*vec2(1.12, 1.))), smoothstep(.05, -.05, abs(d.x + .10) - .30)*smoothstep(.86, .92, d.y)); o += vec3(.065, .073, .090)*e.z*e.y*man;
    /* a lamp that points straight at you sparkles for a moment */
    if(e.w > .02) o += white*.8*e.w*far*(exp(-abs(q.y)*34. - abs(q.x)*3.2) + .6*exp(-abs(q.x)*34. - abs(q.y)*3.6));
  }
  gl_FragColor = vec4(o + c*halo*far, 1.);
}`,

  /* the air in the arena: haze above the stands, light behind the phone, beams from the roof and a glossy floor */
  airV: `attribute vec4 a; varying vec2 u; void main(){ u = a.xy*2.; gl_Position = vec4(u, 0., 1.); }`,
  airF: `precision highp float; varying vec2 u; uniform float t, asp, hz, full; uniform vec2 mid; uniform vec3 ink, c1, c2;
void main(){
  vec2 s = vec2(asp, 1.), p = u*s; float d = u.y - hz, glow = .35 + .65*full; vec3 c = ink;
  vec3 wash = mix(c2, c1, smoothstep(-.8, .8, u.x + .5*sin(t*.11)));
  c += wash*.085*glow*exp(-pow((d - .42)/.50, 2.)); vec2 q = p - mid*s; c += mix(vec3(1.), wash, .6)*.10*glow*exp(-dot(q, q)*1.7);
  for(int i = 0; i < 5; i++){
    float k = float(i) - 2., an = k*.13 + .20*sin(t*.19 + k*1.9); vec2 o = vec2(k*.52*max(asp, .75), 1.22), dir = vec2(-sin(an), -cos(an)), v = p - o;
    float al = dot(v, dir), pe = abs(v.x*dir.y - v.y*dir.x), w = .022 + al*.095;
    c += mix(c1, c2, mod(float(i), 2.))*.17*glow*smoothstep(w, 0., pe)*exp(-al*1.05)*step(0., al)*smoothstep(-.35, .3, d);
  }
  float fl = smoothstep(.0, -.05, d); c = mix(c, ink*.7 + wash*.055*glow*exp(d*2.6), fl); c += wash*.10*glow*exp(-abs(d)*26.);
  c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.98, 78.2)))*43758.5) - .5)/190.; gl_FragColor = vec4(c, 1.);
}`
};
}
