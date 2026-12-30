// Space itself: a faint painted cloud, small stars, a few bright ones, and suns with a surface.
// Noise read from a small picture, not worked out on the spot: some machines take half a minute to prepare the long way.
const NOISE = `uniform sampler2D nz;float h(vec3 q){q=fract(q*.3183+.1);q*=17.;return fract(q.x*q.y*q.z*(q.x+q.y+q.z));}
float s(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);vec2 t=textureLod(nz,(i.xy+vec2(37.,17.)*i.z+f.xy+.5)/256.,0.).yx;return mix(t.x,t.y,f.z);}
float f(vec3 x){float v=0.,w=.5;for(int i=0;i<5;i++){v+=w*s(x);x=x*2.03+7.;w*=.5;}return v;}`;
export function noiseMap(T, rng) { const n = 256, a = new Uint8Array(n * n), d = new Uint8Array(n * n * 4), r = rng(77); for (let i = 0; i < a.length; i++) a[i] = r() * 256; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const o = (y * n + x) * 4; d[o] = a[y * n + x]; d[o + 1] = a[((y - 17 + n) % n) * n + (x - 37 + n) % n]; d[o + 3] = 255; } const t = new T.DataTexture(d, n, n); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = t.minFilter = T.LinearFilter; t.needsUpdate = true; return t; }
export { NOISE };
export function skyKit({ T, V, renderer, rng, keep, glowTex, nz }) {
  // The cloud is worked out once and kept as a picture, so it costs next to nothing after that.
  const target = new T.WebGLRenderTarget(1024, 512, { depthBuffer: false, colorSpace: T.SRGBColorSpace, generateMipmaps: false }), flat = new T.Scene(), eye = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), paintIt = new T.ShaderMaterial({ uniforms: { nz }, depthTest: false, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `varying vec2 u;${NOISE}
void main(){float a=(u.x-.5)*6.28318,b=(u.y-.5)*3.14159;vec3 p=vec3(cos(b)*cos(a),sin(b),cos(b)*sin(a));vec3 ax=normalize(vec3(-.48,.88,.1));float lat=dot(p,ax);
float w=f(p*2.1+3.),n=f(p*3.2+w*1.8),m=f(p*6.5+n*1.5+11.);float band=exp(-pow((lat+(w-.5)*.35)*3.4,2.));
float dust=smoothstep(.42,.68,f(p*5.+w*2.5+31.))*band;float away=smoothstep(.45,.8,f(p*1.3+20.));
vec3 c=vec3(.016,.052,.068)+vec3(.012,.05,.062)*away;c+=vec3(.05,.13,.15)*band*(.35+n);c+=vec3(.2,.085,.10)*pow(band,2.)*smoothstep(.45,.75,m);c+=vec3(.26,.17,.075)*pow(band,5.)*n;c*=1.-dust*.72;
c+=vec3(.015,.06,.07)*smoothstep(.55,.85,m)*away;gl_FragColor=vec4(pow(c*1.12,vec3(1.9)),1.);}` });
  flat.add(new T.Mesh(new T.PlaneGeometry(2, 2), paintIt)); renderer.setRenderTarget(target); renderer.render(flat, eye); renderer.setRenderTarget(null); keep(target.texture);
  const g = new T.Group(), cloud = new T.Mesh(new T.SphereGeometry(440, 40, 24).scale(-1, 1, 1), new T.MeshBasicMaterial({ map: target.texture, depthWrite: false, fog: false, toneMapped: false })); cloud.renderOrder = -3; g.add(cloud);
  const field = (n, seed, size, map, low) => { const r = rng(seed), p = [], c = []; for (let i = 0; i < n; i++) { const band = r() < .6, a = r() * 6.283, h = band ? (r() + r() + r() - 1.5) * .3 : r() * 2 - 1, q = Math.sqrt(1 - h * h), v = V(Math.cos(a) * q, h, Math.sin(a) * q).applyAxisAngle(V(0, 0, 1), .5).multiplyScalar(420); p.push(v.x, v.y, v.z); const b = low + r() ** 4 * (1 - low), w = r(); c.push(b * (w < .3 ? .66 : 1), b * (w > .75 ? .82 : .92), b * (w > .75 ? .55 : 1)); }
    const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(p, 3)); q.setAttribute('color', new T.Float32BufferAttribute(c, 3)); const o = new T.Points(q, new T.PointsMaterial({ size, map, sizeAttenuation: false, vertexColors: true, transparent: !!map, depthWrite: false, fog: false, blending: map ? T.AdditiveBlending : T.NormalBlending })); o.renderOrder = -2; g.add(o); };
  field(2600, 5, 1.7, null, .22); field(260, 8, 3, null, .5); field(70, 13, 15, glowTex, .55); g.rotation.order = 'ZYX';
  // Long thin rays round a sun.
  const rays = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.translate(128, 128); for (const [a, l, w, o] of [[0, 126, 2.4, .85], [Math.PI / 2, 126, 2.4, .85], [Math.PI / 4, 64, 1.6, .4], [-Math.PI / 4, 64, 1.6, .4]]) { x.save(); x.rotate(a); const q = x.createLinearGradient(-l, 0, l, 0); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(.5, `rgba(255,255,255,${o})`); q.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = q; x.beginPath(); x.moveTo(-l, 0); x.quadraticCurveTo(0, -w, l, 0); x.quadraticCurveTo(0, w, -l, 0); x.fill(); x.restore(); } return keep(new T.CanvasTexture(c)); })();
  const ray = (color, size) => { const s = new T.Sprite(new T.SpriteMaterial({ map: rays, color, transparent: true, opacity: .8, depthWrite: false, blending: T.AdditiveBlending, fog: false })); s.scale.setScalar(size); return s; };
  const face = color => new T.ShaderMaterial({ uniforms: { nz, c: { value: new T.Color(color) } }, vertexShader: 'varying vec3 p,n,e;void main(){p=normalize(position);n=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);e=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: `varying vec3 p,n,e;uniform vec3 c;${NOISE}
void main(){float m=max(dot(n,e),0.);float g=f(p*5.+f(p*9.)*1.6),k=smoothstep(.62,.7,f(p*2.6+4.));vec3 q=mix(c*.92,mix(c,vec3(1.),.5),smoothstep(.25,.7,g));q=mix(q,c*.7,k*.5);q*=.74+.42*pow(m,.55);q=mix(q,vec3(1.),pow(m,3.)*.22);gl_FragColor=vec4(q,1.);
#include <colorspace_fragment>
}` });
  return { sky: g, ray, face };
}
