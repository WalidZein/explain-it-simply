import { WebGLRenderer, Scene, PerspectiveCamera, OrthographicCamera, Mesh, PlaneGeometry, BufferGeometry, BufferAttribute, ShaderMaterial, WebGLRenderTarget, HalfFloatType, DoubleSide, AdditiveBlending, CustomBlending, OneFactor, OneMinusSrcAlphaFactor, Group, Texture, Vector3, NoColorSpace } from 'three';

/* Shaders come from the video "brain hologram" and are cut down for a web page. */
const N = `
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y);}`;
const BRAIN_VS = `attribute vec2 info;varying vec3 vN,vP,vV;varying float vS,vK;uniform float throb;
void main(){vec3 p=position*(1.+throb*.045);vS=info.x;vK=info.y;vP=position;vec4 v=modelViewMatrix*vec4(p,1.);vV=v.xyz;vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*v;}`;
const BRAIN_FS = N + `
varying vec3 vN,vP,vV;varying float vS,vK;uniform float time,throb,reveal,life;
void main(){
 vec3 n=normalize(vN),v=normalize(-vV);
 float fold=vP.y*150.+n2(vP.xz*9.)*3.5;
 if(vK>.5)n=normalize(n+vec3(0.,cos(fold)*.55,0.));
 float level=mix(-1.05,1.1,reveal)+(n2(vP.xz*14.)-.5)*.08*(1.-reveal);
 if(vP.y>level)discard;
 float ndv=max(dot(n,v),0.),fr=pow(1.-ndv,2.6);
 float cav=smoothstep(-1.,.85,vS);if(vK>.5)cav=.45+.35*sin(fold);
 vec3 L1=normalize(vec3(-.55,.75,.6)),L2=normalize(vec3(.9,.1,.25));
 float d1=max(dot(n,L1),0.),d2=max(dot(n,L2),0.);
 vec3 c=mix(vec3(1.,.17,.40),vec3(.16,.002,.075),cav)*(.1+.85*d1)+vec3(.55,.12,.95)*d2*.32*(1.-cav*.6);
 c*=mix(1.12,.34,cav);
 c+=pow(max(dot(n,normalize(L1+v)),0.),46.)*vec3(1.,.62,.78)*.5+fr*vec3(1.,.28,.62);
 float sw=fract(time*.21)*2.6-1.3;c+=exp(-pow((vP.y-sw)*26.,2.))*vec3(1.,.4,.7)*.55;
 c+=throb*(1.-cav)*vec3(.55,.12,.3);
 c+=smoothstep(.09,0.,level-vP.y)*step(reveal,.995)*vec3(1.7,.5,1.);
 c=mix(vec3(dot(c,vec3(.4,.4,.2)))*vec3(.50,.54,.66),c,life);
 gl_FragColor=vec4(c,1.);}`;
const OBJ_VS = `attribute vec2 info;varying vec3 vN;varying vec2 vT;varying float vH;uniform float h;
void main(){vT=info;vH=position.y/h+.5;vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const OBJ_FS = `varying vec3 vN;varying vec2 vT;varying float vH;uniform sampler2D map;uniform vec3 tint;uniform float scan,time;
void main(){vec3 n=normalize(vN);vec4 m=texture2D(map,vT);float f=pow(1.-abs(n.z),2.);
 float lv=1.08-scan*1.16,lit=smoothstep(lv-.02,lv+.02,vH)*step(.001,scan);
 vec3 col=pow(m.rgb,vec3(2.2));float g=dot(col,vec3(.3,.6,.1));
 vec3 ghost=vec3(.12,.34,.6)*(f*1.9+.10+g*.45);
 float d=.42+.75*max(dot(n,normalize(vec3(-.4,.6,.7))),0.);
 vec3 full=mix(vec3(g),col,1.18)*d*1.55+f*tint*.75+pow(max(dot(n,normalize(vec3(-.2,.4,1.))),0.),60.)*.35;
 vec3 c=mix(ghost,full,lit)+exp(-pow((vH-lv)*30.,2.))*vec3(.5,1.4,1.8)*step(.001,scan)*step(scan,.999);
 gl_FragColor=vec4(c,mix(.55,.95,lit));}`;
const UV_VS = `varying vec2 q;uniform float ext;void main(){q=uv*2.*ext-ext;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const EYE_FS = N + `
varying vec2 q;uniform vec3 gaze;uniform float time,px,open,pupil;
float pn(float x,float y,float per){vec2 i=floor(vec2(x,y)),f=fract(vec2(x,y));f=f*f*(3.-2.*f);float a=mod(i.x,per),b=mod(i.x+1.,per);return mix(mix(h21(vec2(a,i.y)),h21(vec2(b,i.y)),f.x),mix(h21(vec2(a,i.y+1.)),h21(vec2(b,i.y+1.)),f.x),f.y);}
void main(){
 vec2 p=q;p.y/=open;float l=length(p),al=1.-smoothstep(1.-px,1.+px,l);
 float an=atan(p.y,p.x),rg=exp(-pow((l-1.13)/(.008+px),2.))*step(.38,fract(an*.9549+time*.06))+exp(-pow((l-1.19)/(.013+px),2.))*step(.80,fract(an*11.459-time*.18))*.7;
 vec3 ring=vec3(.35,.85,1.)*rg*.55*smoothstep(.5,1.,open);
 if(al<=0.){gl_FragColor=vec4(ring,max(max(ring.r,ring.g),ring.b)*.5);return;}
 vec3 n=vec3(p,sqrt(max(1.-l*l,0.))),g=gaze,rx=normalize(cross(vec3(0.,1.,0.),g)),ry=cross(g,rx),d=vec3(dot(n,rx),dot(n,ry),dot(n,g));
 float th=acos(clamp(d.z,-1.,1.)),IA=.50,e=th/IA;
 vec3 L=normalize(vec3(-.35,.55,.75));float dif=.42+.62*max(dot(n,L),0.);
 vec2 v=d.xy*4.2;v+=vec2(n2(v*1.7),n2(v*1.7+9.))*1.5;float ve=0.;
 for(int i=0;i<3;i++){float r=1.-abs(2.*n2(v)-1.);ve+=smoothstep(.93-.01*float(i),1.,r)*(.62-.1*float(i));v=v*1.85+vec2(3.7,1.3);}
 ve*=smoothstep(.75,1.7,th);
 vec3 sc=mix(vec3(.80,.77,.75),vec3(.62,.12,.12),clamp(ve*.6,0.,.6))*dif*.86;
 vec2 vw=vec2(rx.z,ry.z),ip=d.xy/sin(IA)-vw*.17*(1.-min(e*e,1.));float r=length(ip),a=atan(ip.y,ip.x)/6.28318+.5,pr=pupil,rr=(r-pr)/(1.-pr),wob=n2(ip*7.)*.5;
 float f=.46*pn(a*70.+wob,rr*2.2,70.)+.32*pn(a*150.+wob*2.,rr*4.,150.)+.26*pn(a*320.,rr*7.,320.);f=smoothstep(.22,.86,f);
 float col=exp(-pow((rr-.24-.05*pn(a*34.,1.,34.))/.12,2.));
 vec3 ir=mix(vec3(.006,.05,.12),vec3(.10,.62,.82),f*f)+vec3(.35,.75,.8)*pow(f,6.)*.5;
 ir=mix(ir,mix(vec3(.30,.07,.01),vec3(1.25,.55,.12),f),col*.9);
 ir*=1.-.86*smoothstep(.74,1.02,r);ir=mix(ir,vec3(.003,.004,.007),1.-smoothstep(pr-.02,pr+.025,r));ir*=1.35;
 vec3 c=mix(ir,sc,smoothstep(.93,1.06,e));c*=1.-.35*exp(-pow((e-1.03)/.10,2.));
 vec3 nc=normalize(mix(n,normalize(n+(n-g)*.35),1.-smoothstep(.8,1.25,e))),rf=reflect(vec3(0.,0.,-1.),nc);
 vec2 m1=(rf.xy-vec2(-.52,.62))/vec2(.24,.15);c+=(1.-smoothstep(.86,1.,max(abs(m1.x),abs(m1.y))))*vec3(.75,.92,1.)*.7;
 c*=1.-.45*smoothstep(.25,.95,n.y);c+=pow(1.-n.z,2.6)*vec3(.12,.55,.95)*.9;
 c+=vec3(.2,.5,.7)*exp(-pow((p.y+(fract(time*.18)*2.8-1.4))*22.,2.))*.22;
 gl_FragColor=vec4(c*al+ring,al);}`;
const BEAM_FS = `varying vec2 q;uniform float on,time;
void main(){float t=q.x*.5+.5,hw=mix(.06,.96,t),w=abs(q.y);float ends=smoothstep(0.,.05,t)*(1.-smoothstep(.72,1.,t));
 float a=(1.-smoothstep(hw*.94,hw,w))*ends*(.07+.10*(1.-t)+.04*sin(t*60.-time*14.))+exp(-pow((w-hw)/.03,2.))*ends*.28;
 vec3 c=vec3(.25,.85,1.)*a*on;gl_FragColor=vec4(c,0.);}`;
const POST_FS = N + `
varying vec2 q;uniform sampler2D t;uniform float time,glitch;uniform float pitch;uniform vec3 halo;uniform float haloOn;
vec3 tm(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 u=q*.5+.5;float tk=floor(time*14.),row=floor(u.y*38.),on=step(1.-.42*glitch,h21(vec2(row,tk)));
 u.x+=on*(h21(vec2(row,tk+9.))-.5)*.14*glitch+sin(u.y*46.+time*3.)*.0012;
 float ca=.0022+.014*glitch*(on+.2);
 vec4 a=texture(t,u+vec2(ca,0.)),b=texture(t,u),c=texture(t,u-vec2(ca,0.));
 vec3 h=vec3(a.r,b.g,c.b);float al=max(b.a,max(a.a,c.a)*.4);
 float lines=.82+.18*sin(gl_FragCoord.y*6.28318/pitch);lines*=1.-.10*step(.985,fract(q.y*.6+time*.16));
 h*=lines;float bl=dot(q,q);h+=halo*haloOn*(1.-al)*exp(-bl*3.2)*.10*(1.-smoothstep(.55,1.,length(q)));
 vec3 o=pow(tm(h*.92),vec3(1./2.2));gl_FragColor=vec4(o,max(al,max(o.r,max(o.g,o.b))));}`;

const base = new URL('.', import.meta.url).href;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = x => (x = clamp(x), x * x * (3 - 2 * x));

async function unpack(name) {
  const r = await fetch(base + name + '.bin'); if (!r.ok) throw Error(name);
  const buf = await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), u8 = new Uint8Array(buf);
  const hl = new DataView(buf).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(u8.subarray(4, 4 + hl))); let o = 4 + hl;
  const un = z => (z >>> 1) ^ -(z & 1);
  const s16 = (n, c, k) => { const out = new Float32Array(n * c); for (let j = 0; j < c; j++) { let p = 0; for (let v = 0; v < n; v++) { p = (p + un(u8[o + v] | u8[o + n + v] << 8)) << 16 >> 16; out[v * c + j] = p * k; } o += n * 2; } return out; };
  const s8 = (n, c) => { const out = new Int8Array(n * c); for (let j = 0; j < c; j++) { let p = 0; for (let v = 0; v < n; v++) { p = (p + un(u8[o + v])) << 24 >> 24; out[v * c + j] = p; } o += n; } return out; };
  head.parts = head.parts.map(({ v, i, map }) => {
    const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(s16(v, 3, head.half / 16000), 3)); g.setAttribute('normal', new BufferAttribute(s8(v, 3), 3, true)); g.setAttribute('info', new BufferAttribute(s16(v, 2, 1 / 8000), 2));
    const ix = v < 65536 ? new Uint16Array(i) : new Uint32Array(i); let p = 0; for (let k = 0; k < i; k++) ix[k] = p += un(u8[o + k] | u8[o + i + k] << 8 | u8[o + 2 * i + k] << 16); o += i * 3;
    g.setIndex(new BufferAttribute(ix, 1)); return { g, map };
  });
  return head;
}
const texture = url => new Promise((ok, no) => { const im = new Image(); im.onload = () => { const t = new Texture(im); t.colorSpace = NoColorSpace; t.flipY = false; t.wrapS = t.wrapT = 1000; t.needsUpdate = true; ok(t); }; im.onerror = no; im.src = base + url + '.webp'; });
const mesh = (g, m) => { const x = new Mesh(g, m); x.frustumCulled = false; return x; };
const premult = { transparent: true, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor };

let R, RT, post, pcam, pointer = { x: 0, y: 0, at: -9 }, energy = 0, lastY = scrollY;
function boot() {
  R = new WebGLRenderer({ alpha: true, antialias: false, powerPreference: 'low-power' }); R.setPixelRatio(1); R.setClearColor(0, 0); R.autoClear = false;
  RT = new WebGLRenderTarget(4, 4, { type: HalfFloatType, samples: 4 });
  pcam = new OrthographicCamera(-1, 1, 1, -1, -1, 1);
  const m = new ShaderMaterial({ vertexShader: UV_VS, fragmentShader: POST_FS, depthTest: false, blending: 0, uniforms: { ext: { value: 1 }, t: { value: RT.texture }, time: { value: 0 }, glitch: { value: 0 }, pitch: { value: 3 }, halo: { value: new Vector3() }, haloOn: { value: 1 } } });
  post = { scene: new Scene().add(mesh(new PlaneGeometry(2, 2), m)), u: m.uniforms };
  addEventListener('pointermove', e => { pointer = { x: e.clientX, y: e.clientY, at: performance.now() / 1000 }; }, { passive: true });
}

let brainPack;
async function makeBrain(el) {
  const pack = await (brainPack ||= unpack('brain')), u = { time: { value: 0 }, throb: { value: 0 }, reveal: { value: 0 }, life: { value: el.dataset.life === '0' ? 0 : 1 } };
  const m = mesh(pack.parts[0].g, new ShaderMaterial({ vertexShader: BRAIN_VS, fragmentShader: BRAIN_FS, side: DoubleSide, uniforms: u })), scene = new Scene().add(m), cam = new PerspectiveCamera(24, 1, .1, 50); cam.position.z = 5.5;
  let born = null, life = u.life.value, beat = -9, yaw = .5;
  return { scene, cam, wake: t => { el.dataset.life = '1'; beat = t; }, frame(t, dt, box) {
    born ??= t; const a = t - born, want = el.dataset.life === '0' ? 0 : 1; life += (want - life) * (1 - Math.exp(-dt * 5));
    const s = t - beat, th = s < 2.4 ? Math.max(0, Math.sin(s * 8.5)) ** 3 * Math.exp(-s * 1.3) : 0, near = t - pointer.at < 3 ? clamp((pointer.x - box.left - box.width / 2) / innerWidth, -1, 1) : 0;
    const target = .5 + .42 * Math.sin(t * .35) + near * .9 + (box.top + box.height / 2 - innerHeight / 2) / innerHeight * .5; yaw += (target - yaw) * (1 - Math.exp(-dt * 3));
    m.rotation.set(.28 + .05 * Math.sin(t * .7), yaw, 0); m.position.y = .03 * Math.sin(t * .9) - .02; m.scale.setScalar(1.02);
    u.time.value = t; u.throb.value = th; u.life.value = life; u.reveal.value = smooth(a / 1.1);
    post.u.halo.value.set(.20 + .8 * life, .24 - .08 * life, .34 + .08 * life); post.u.haloOn.value = 1;
    return clamp(.05 + .8 * Math.exp(-a * 2.4) + .5 * energy + .5 * Math.exp(-Math.max(0, s) * 4) * (s < 3 ? 1 : 0) + (1 - life) * (.12 + .5 * (Math.sin(t * 1.7) > .93 ? 1 : 0)));
  } };
}
async function makeEye() {
  const list = [['camera', -1.30, .52, .60, [.4, .8, 1], .5], ['apple', -1.36, -.50, .54, [1, .25, .2], .2], ['duck', 1.36, -.06, .66, [1, .75, .2], -.7]];
  const objs = await Promise.all(list.map(async ([k, x, y, size, tint, rot]) => {
    const p = await unpack(k), grp = new Group(), us = [];
    for (const { g, map } of p.parts) { const u = { map: { value: await texture(map) }, tint: { value: new Vector3(...tint) }, scan: { value: 0 }, time: { value: 0 }, h: { value: p.size[1] } }; us.push(u); grp.add(mesh(g, new ShaderMaterial({ vertexShader: OBJ_VS, fragmentShader: OBJ_FS, side: DoubleSide, uniforms: u, ...premult, depthWrite: true }))); }
    return { unit: size / Math.max(...p.size), grp, us, x, y, rot, scan: 0, size };
  }));
  const scene = new Scene(), cam = new OrthographicCamera(-1.8, 1.8, 1, -1, -10, 10); objs.forEach(o => scene.add(o.grp));
  const RAD = .62, EXT = 1.24, eu = { ext: { value: EXT }, gaze: { value: new Vector3(0, 0, 1) }, time: { value: 0 }, px: { value: .01 }, open: { value: .01 }, pupil: { value: .36 } };
  const eye = mesh(new PlaneGeometry(2 * RAD * EXT, 2 * RAD * EXT), new ShaderMaterial({ vertexShader: UV_VS, fragmentShader: EYE_FS, uniforms: eu, depthTest: false, ...premult })); eye.position.z = 2; eye.renderOrder = 5; scene.add(eye);
  const bu = { ext: { value: 1 }, on: { value: 0 }, time: { value: 0 } }, beam = mesh(new PlaneGeometry(1, 1), new ShaderMaterial({ vertexShader: UV_VS, fragmentShader: BEAM_FS, uniforms: bu, transparent: true, depthTest: false, blending: AdditiveBlending })); beam.renderOrder = 4; scene.add(beam);
  let g = [0, 0], born = null, on = 0;
  return { scene, cam, wake() {}, frame(t, dt, box, H) {
    born ??= t; const a = t - born, asp = box.width / box.height; cam.left = -asp; cam.right = asp; cam.updateProjectionMatrix();
    const k = Math.min(1, asp / 1.75); // squeeze the cast inwards on narrow stages
    let px = t - pointer.at < 2.5 ? [(pointer.x - box.left - box.width / 2) / (box.height / 2), -(pointer.y - box.top - box.height / 2) / (box.height / 2)] : null; if (px && (Math.abs(px[1]) > 1.6 || Math.abs(px[0]) > asp + .4)) px = null;
    let look = Math.floor(a / 2.6) % 3; if (px) { let best = 9; objs.forEach((o, i) => { const d = Math.hypot(px[0] - o.x * k, px[1] - o.y); if (d < best) best = d, look = i; }); }
    const o = objs[look], aim = px || [o.x * k, o.y], q = 1 - Math.exp(-dt * 9), len = Math.hypot(...aim) || 1, amt = Math.min(1, len / 1.1) * .62;
    g = [g[0] + (aim[0] / len * amt - g[0]) * q, g[1] + (aim[1] / len * amt - g[1]) * q];
    eu.gaze.value.set(g[0], g[1], Math.sqrt(1 - g[0] * g[0] - g[1] * g[1])).normalize(); eu.time.value = bu.time.value = t; eu.px.value = 2 / (H * RAD);
    const bk = (t % 5.3) / .24, blink = bk < 1 ? 1 - .97 * Math.sin(bk * Math.PI) : 1; eu.open.value = Math.max(.01, smooth((a - .1) / .5) * blink); eu.pupil.value = .37 + .02 * Math.sin(t * 1.4);
    objs.forEach((x, i) => { x.scan = clamp(x.scan + (i === look ? dt * 1.8 : -dt * .35)); const s = smooth((a - .15 * i) / .6);
      x.grp.position.set(x.x * k, x.y + .035 * Math.sin(t * .9 + i * 1.9), 0); x.grp.scale.setScalar(x.unit * s * (.82 + .18 * k)); x.grp.rotation.set(.16, x.rot + t * .3, 0);
      x.us.forEach(u => { u.scan.value = x.scan; u.time.value = t; }); });
    const e = [eu.gaze.value.x * RAD * .95, eu.gaze.value.y * RAD * .95], to = [o.x * k - e[0], o.y - e[1]], L = Math.hypot(...to) + .12, an = Math.atan2(to[1], to[0]), miss = Math.abs(Math.atan2(Math.sin(an - Math.atan2(g[1], g[0])), Math.cos(an - Math.atan2(g[1], g[0]))));
    on += ((miss < .35 && blink === 1 && a > .8 ? 1 : 0) - on) * q; bu.on.value = on; beam.position.set(e[0] + Math.cos(an) * L / 2, e[1] + Math.sin(an) * L / 2, 1); beam.rotation.z = an; beam.scale.set(L, o.size * .95, 1);
    post.u.haloOn.value = 0; return clamp(.03 + .7 * Math.exp(-a * 2.6) + .4 * energy);
  } };
}

const stages = []; let running = false, prev = 0;
function loop(ms) {
  const live = stages.filter(s => s.seen && s.kit); if (!live.length || document.hidden) { running = false; return; }
  requestAnimationFrame(loop); const t = ms / 1000, dt = Math.min(.05, t - prev); prev = t;
  const v = Math.abs(scrollY - lastY) / Math.max(dt, .008); lastY = scrollY; energy += (clamp(v / 5000) - energy) * (1 - Math.exp(-dt * 6));
  for (const s of live) {
    const box = s.el.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2), w = Math.round(box.width * d), h = Math.round(box.height * d); if (!w || !h) continue;
    if (s.cv.width !== w || s.cv.height !== h) { s.cv.width = w; s.cv.height = h; }
    const c = R.domElement; if (c.width < w || c.height < h) R.setSize(Math.max(c.width, w), Math.max(c.height, h), false); if (RT.width !== w || RT.height !== h) RT.setSize(w, h);
    post.u.glitch.value = s.kit.frame(t, dt, box, h); post.u.time.value = t; post.u.pitch.value = 3 * d;
    R.setRenderTarget(RT); R.clear(); R.render(s.kit.scene, s.kit.cam);
    R.setRenderTarget(null); R.setViewport(0, 0, w, h); R.clear(); R.render(post.scene, pcam);
    s.cx.clearRect(0, 0, w, h); s.cx.drawImage(c, 0, c.height - h, w, h, 0, 0, w, h);
    if (!s.shown) { s.shown = true; s.el.classList.add('live'); }
  }
}
const start = () => { if (!running) { running = true; prev = performance.now() / 1000; lastY = scrollY; requestAnimationFrame(loop); } };

export function mount(els) {
  boot();
  const near = new IntersectionObserver(list => list.forEach(async e => {
    const s = stages.find(x => x.el === e.target); if (!e.isIntersecting || s.kit !== undefined) return; s.kit = null;
    try { s.kit = await (s.el.dataset.holo === 'eye' ? makeEye(s.el) : makeBrain(s.el)); start(); } catch (err) { near.unobserve(s.el); }
  }), { rootMargin: '300px' });
  const view = new IntersectionObserver(list => { list.forEach(e => { stages.find(x => x.el === e.target).seen = e.isIntersecting; }); start(); });
  els.forEach(el => { const cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true'); el.append(cv); stages.push({ el, cv, cx: cv.getContext('2d'), seen: false }); near.observe(el); view.observe(el); });
  document.addEventListener('visibilitychange', start);
  R.domElement.addEventListener('webglcontextlost', e => { e.preventDefault(); stages.forEach(s => { s.el.classList.remove('live'); s.shown = false; s.seen = false; }); view.disconnect(); });
  document.addEventListener('holo:wake', () => stages.forEach(s => s.kit?.wake(performance.now() / 1000)));
}
