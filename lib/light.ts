import { AdditiveBlending, BufferAttribute, BufferGeometry, PerspectiveCamera, Points, Scene, ShaderMaterial, Vector2, Vector3, WebGLRenderer } from 'three';
import { makeCloud, type Cloud } from './shapes';

export type Pose = { x: number; y: number; r: number; tilt?: number }; // x,y نسبة من الشاشة، r نصف قطر بالبكسل
export type Frame = { step: number; fade: number };                      // step: عشري بين الأشكال

const VERT = `
attribute vec3 bPos,aNor,bNor,aCol,bCol; attribute vec4 seed;
uniform float uM,uT,uPx,uR,uIntro,uFade,uAspect; uniform vec3 uOff; uniform vec2 uRotA,uRotB,uMouse; uniform float uPush;
varying vec3 vC; varying float vA;
vec3 rot(vec3 p, vec2 r){ float c=cos(r.x),s=sin(r.x); p=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z); c=cos(r.y);s=sin(r.y); return vec3(p.x,c*p.y-s*p.z,s*p.y+c*p.z); }
void main(){
  float m=smoothstep(seed.x*.45,seed.x*.45+.55,uM);
  vec3 a=rot(position,uRotA), b=rot(bPos,uRotB);
  vec3 p=mix(a,b,m); float arc=sin(m*3.14159);
  p+=arc*(vec3(seed.y-.5,seed.z-.5,seed.w-.5)*1.5+vec3(p.z,.25,-p.x)*.45);
  vec3 n=mix(rot(aNor,uRotA),rot(bNor,uRotB),m); float solid=step(.01,length(n)); n=normalize(n+1e-5);
  // الدخول: كل نقطة تصعد من أضواء الحرم
  float it=smoothstep(seed.x*.5,seed.x*.5+.5,uIntro); it=1.-pow(1.-it,3.);
  vec3 w=p*uR+uOff;
  vec3 g=vec3((seed.y-.5)*7.5,-2.1-seed.z*1.1,(seed.w-.5)*2.);
  w=mix(g,w,it); w.x+=sin(it*3.14159)*(seed.w-.5)*1.6;
  w+=(1.-solid)*vec3(sin(uT*.2+seed.x*40.),cos(uT*.16+seed.y*40.),0.)*.06;
  vec4 mv=modelViewMatrix*vec4(w,1.); gl_Position=projectionMatrix*mv;
  vec2 nd=gl_Position.xy/gl_Position.w, d=nd-uMouse; d.x*=uAspect; float L=length(d), f=uPush*exp(-L*L*42.)*.09;
  vec2 dir=d/(L+1e-4); dir.x/=uAspect; gl_Position.xy+=dir*f*gl_Position.w*(.4+seed.y);
  float key=max(dot(n,normalize(vec3(-.45,.7,.75))),0.), rim=pow(1.-abs(n.z),2.5), face=smoothstep(-.25,.35,n.z);
  float lit=mix(.75,.2+1.05*key+.55*rim,solid);
  float tw=.86+.14*sin(uT*1.6+seed.x*90.);
  vC=mix(aCol,bCol,m)*lit*tw+vec3(.9,.97,1.)*pow(key,9.)*.35*solid+arc*vec3(.08,.12,.16);
  vA=mix(.55*seed.w,mix(.12,.95,face),solid)*uFade*mix(.75,1.,it);
  gl_PointSize=uPx*(.7+seed.z*.75)*(1.+(1.-solid)*seed.y*1.6)*(10./-mv.z);
}`;
const FRAG = `varying vec3 vC; varying float vA; void main(){ vec2 q=gl_PointCoord-.5; float d=dot(q,q)*4.; if(d>1.) discard; gl_FragColor=vec4(vC,vA*pow(1.-d,1.4)); }`;

export function startLight(canvas: HTMLCanvasElement, o: { shapes: string[]; pose: (i: number, w: number, h: number) => Pose; frame: () => Frame; sway: (i: number) => number; onReady?: () => void }) {
  const small = innerWidth < 900, count = small ? 24000 : 56000;
  const gl = new WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'high-performance' });
  const dpr = Math.min(devicePixelRatio, small ? 2 : 1.75); gl.setPixelRatio(dpr); gl.setClearColor(0, 0);
  const cam = new PerspectiveCamera(35, 1, 0.1, 50); cam.position.z = 10;
  const VH = 2 * 10 * Math.tan((35 * Math.PI) / 360);
  const scene = new Scene(), geo = new BufferGeometry(), seed = new Float32Array(count * 4).map(() => Math.random());
  const clouds: (Cloud | undefined)[] = [];
  const cloud = (i: number) => (clouds[i] ??= makeCloud(o.shapes[i], count));
  const first = cloud(0);
  const names = ['position', 'bPos', 'aNor', 'bNor', 'aCol', 'bCol'];
  names.forEach((n) => geo.setAttribute(n, new BufferAttribute(first.pos.slice(), 3)));
  geo.setAttribute('seed', new BufferAttribute(seed, 4));
  const U = { uM: { value: 0 }, uT: { value: 0 }, uPx: { value: 2 }, uR: { value: 1 }, uIntro: { value: 0 }, uFade: { value: 1 }, uAspect: { value: 1 }, uOff: { value: new Vector3() }, uRotA: { value: new Vector2() }, uRotB: { value: new Vector2() }, uMouse: { value: new Vector2(9, 9) }, uPush: { value: 0 } };
  const mat = new ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: U, transparent: true, depthTest: false, depthWrite: false, blending: AdditiveBlending });
  const pts = new Points(geo, mat); pts.frustumCulled = false; scene.add(pts);
  let seg = -1;
  const load = (i: number) => {
    if (i === seg) return; seg = i; const a = cloud(i), b = cloud(Math.min(i + 1, o.shapes.length - 1));
    [a.pos, b.pos, a.nor, b.nor, a.col, b.col].forEach((s, k) => { const at = geo.getAttribute(names[k]) as BufferAttribute; at.array.set(s); at.needsUpdate = true; });
  };
  let W = 0, H = 0;
  const size = () => { W = canvas.clientWidth; H = canvas.clientHeight; gl.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); U.uAspect.value = W / H; };
  size(); const ro = new ResizeObserver(size); ro.observe(canvas);
  const mouse = new Vector2(9, 9), look = new Vector2(); let push = 0, raf = 0, t0 = 0, last = 0, dead = false;
  const move = (e: PointerEvent) => { if (e.pointerType === 'touch') return; const r = canvas.getBoundingClientRect(); mouse.set(((e.clientX - r.left) / W) * 2 - 1, 1 - ((e.clientY - r.top) / H) * 2); push = 1; };
  addEventListener('pointermove', move, { passive: true });
  const tick = (t: number) => {
    raf = requestAnimationFrame(tick);
    const f = o.frame(); if (f.fade <= 0.001 || document.hidden) return;
    t0 ||= t; const dt = Math.min(0.05, (t - last) / 1000); last = t; const T = (t - t0) / 1000;
    const max = o.shapes.length - 1, s = Math.max(0, Math.min(max, f.step)), i = Math.min(Math.floor(s), Math.max(0, max - 1)), m = s - i; load(i);
    const A = o.pose(i, W, H), B = o.pose(Math.min(i + 1, max), W, H), k = m * m * (3 - 2 * m), px = VH / H;
    U.uR.value = (A.r + (B.r - A.r) * k) * px;
    U.uOff.value.set((A.x + (B.x - A.x) * k - 0.5) * W * px, (0.5 - A.y - (B.y - A.y) * k) * VH, 0);
    look.lerp(push ? mouse : look, 1 - Math.exp(-dt * 3)); if (Math.abs(look.x) > 1.5) look.set(0, 0);
    const spin = (j: number, tl = 0) => [Math.sin(T * 0.45) * o.sway(j) + look.x * 0.28, tl - look.y * 0.16] as const;
    U.uRotA.value.set(...spin(i, A.tilt)); U.uRotB.value.set(...spin(Math.min(i + 1, max), B.tilt));
    U.uMouse.value.lerp(mouse, 1 - Math.exp(-dt * 10)); U.uPush.value += (push - U.uPush.value) * (1 - Math.exp(-dt * 4));
    U.uM.value = m; U.uT.value = T; U.uIntro.value = Math.min(1, T / 2.4); U.uFade.value = f.fade;
    U.uPx.value = dpr * Math.max(1.75, Math.min(3.6, ((A.r + (B.r - A.r) * k) / (small ? 105 : 128))));
    gl.render(scene, cam);
  };
  raf = requestAnimationFrame(tick); o.onReady?.();
  // نجهز بقية الأشكال بوقت الفراغ حتى ما يتقطع التمرير
  let n = 1; const prep = () => { if (dead || n >= o.shapes.length) return; cloud(n++); setTimeout(prep, 90); }; const pt = setTimeout(prep, 2600);
  return () => { dead = true; clearTimeout(pt); cancelAnimationFrame(raf); ro.disconnect(); removeEventListener('pointermove', move); geo.dispose(); mat.dispose(); gl.dispose(); };
}
