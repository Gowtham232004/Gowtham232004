/* Painterly renderer.
 * Strokes are planned from a reference image in layers, broad to fine, running
 * across the colour gradient (after Hertzmann, SIGGRAPH 1998). Every stroke has
 * a birth time, so the picture is a pure function of one number: progress. */
'use strict';
const RW = 400, RH = 500;

const clampUnit = v => Math.max(0, Math.min(1, v));

function rng(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }

const STROKE_VS = `#version 300 es
in vec2 aPos; in vec2 aUv; in vec3 aCol; in vec4 aMeta;
out vec2 vUv; out vec3 vCol; out vec4 vMeta;
void main(){vUv=aUv;vCol=aCol;vMeta=aMeta;gl_Position=vec4(aPos.x/${RW}.*2.-1.,1.-aPos.y/${RH}.*2.,0,1);}`;

const STROKE_FS = `#version 300 es
precision highp float;
in vec2 vUv; in vec3 vCol; in vec4 vMeta; uniform float uP;
layout(location=0) out vec4 oCol; layout(location=1) out vec4 oH;
float hash(float n){return fract(sin(n*91.345)*47453.5453);}
float vn(float x){float i=floor(x),f=fract(x);return mix(hash(i),hash(i+1.),f*f*(3.-2.*f));}
void main(){
 float birth=vMeta.x; int brush=int(vMeta.y+.5); float seed=vMeta.z, len=vMeta.w;
 float head=clamp((uP-birth)/.07,0.,1.); float u=vUv.x, v=vUv.y;
 if(head<=0.||u>head-(head<1.?vn(v*7.+seed*13.)*.16:0.)) discard;
 float hairs=brush==3?5.:brush==0?11.:8.;
 float b=vn(v*hairs+seed*40.)*.65+vn(v*hairs*3.+seed*7.)*.35;
 float cap=sqrt(clamp(min((u+.02)/.24,(1.02-u)/.3),0.,1.));
 float edge=1.-smoothstep(.62,1.,abs(v)/max(cap,.05)+(vn(u*len*.12+seed*9.)-.5)*.35);
 float a=edge;
 float tail=smoothstep(.55,1.,u), start=1.-smoothstep(0.,.1,u);
 a*=1.-tail*smoothstep(.75,.3,b);
 a*=1.-start*.35*(1.-b);
 if(brush==1) a*=1.-smoothstep(.55,1.,abs(v)+abs(u-.45)*.55);
 if(brush==2){a=(1.-smoothstep(.82,.97,abs(v)/mix(1.,max(cap,.05),.6)))*smoothstep(.18,.42,vn(u*len*.07+v*2.+seed*5.)+.25);}
 if(brush==3) a*=smoothstep(.3,.52,b);
 if(brush==4) a*=smoothstep(.34,.6,b*.55+vn(u*len*.2+v*9.+seed)*.45);
 a*=1.-smoothstep(.96,1.,u);
 if(a<.02) discard;
 vec3 c=vCol*(.9+.2*b);
 float h=brush==2 ? .45+.55*smoothstep(.45,.9,v) : .35+.65*b*(1.-.4*v*v);
 oCol=vec4(c*a,a); oH=vec4(h*a,0,0,a);
}`;

const COMP_VS = `#version 300 es
out vec2 vUv; void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);vUv=p;gl_Position=vec4(p*2.-1.,0,1);}`;

const COMP_FS = `#version 300 es
precision highp float; in vec2 vUv; out vec4 o;
uniform sampler2D uPaint,uHeight,uSketch,uMask; uniform vec2 uLight,uPx;
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float H(vec2 d){vec2 q=vUv+d*uPx;return texture(uHeight,q).r*(1.-texture(uMask,vec2(q.x,1.-q.y)).r);}
void main(){
 vec2 t=vec2(vUv.x,1.-vUv.y);
 vec2 weave=sin(gl_FragCoord.xy*1.9);
 float grain=weave.x*weave.y*.018+(hash(floor(gl_FragCoord.xy*.7))-.5)*.035;
 vec3 col=vec3(.905,.905,.88)+grain;
 vec4 s=texture(uSketch,t); col=mix(col,vec3(.17,.19,.3),s.a*.82);
 float m=texture(uMask,t).r;
 vec4 p=texture(uPaint,vUv);
 if(p.a>.001){
  vec3 base=p.rgb/p.a;
  vec3 n=normalize(vec3(H(vec2(-1.3,0))-H(vec2(1.3,0)),H(vec2(0,-1.3))-H(vec2(0,1.3)),.48));
  vec3 L=normalize(vec3(uLight-vUv,.75));
  float d=dot(n,L)-L.z;
  vec3 lit=base*(1.+d*.55)+pow(max(reflect(-L,n).z,0.),24.)*.1;
  lit=mix(vec3(dot(lit,vec3(.3,.59,.11))),lit,1.22);
  lit+=grain*.8;
  col=mix(col,lit,clamp(p.a*(1.-m*.95),0.,1.));
 }
 o=vec4(col,1);
}`;

class Painter {
  constructor(canvas) {
    const gl = canvas.getContext('webgl2', { antialias: true, preserveDrawingBuffer: false });
    if (!gl) throw new Error('WebGL2 unavailable');
    this.gl = gl; this.canvas = canvas; this.cache = new Map(); this.p = -1; this.scene = -1;
    this.light = [.2, 1.05]; this.userVerts = [];
    this.sceneProg = this.program(SCENE_VS, SCENE_FS);
    this.strokeProg = this.program(STROKE_VS, STROKE_FS);
    this.compProg = this.program(COMP_VS, COMP_FS);
    this.maskTex = this.texture(RW, RH); this.sketchTex = this.texture(RW * 2, RH * 2);
    this.userVao = this.vao(new Float32Array(0));
    this.target = null;
  }
  program(vs, fs) {
    const gl = this.gl, p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    }
    ['aPos', 'aUv', 'aCol', 'aMeta'].forEach((n, i) => gl.bindAttribLocation(p, i, n));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    return p;
  }
  texture(w, h) {
    const gl = this.gl, t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return t;
  }
  vao(data) {
    const gl = this.gl, vao = gl.createVertexArray(), buf = gl.createBuffer();
    gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    [[2, 0], [2, 2], [3, 4], [4, 7]].forEach(([n, off], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 44, off * 4); });
    gl.bindVertexArray(null);
    return { vao, buf, count: data.length / 11 };
  }
  resize(w, h) {
    const gl = this.gl;
    if (this.target && this.canvas.width === w && this.canvas.height === h) return;
    this.canvas.width = w; this.canvas.height = h;
    if (this.target) { gl.deleteFramebuffer(this.target.fb); gl.deleteTexture(this.target.col); gl.deleteTexture(this.target.hgt); }
    const fb = gl.createFramebuffer(), col = this.texture(w, h), hgt = this.texture(w, h);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, col, 0);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, hgt, 0);
    gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
    this.target = { fb, col, hgt }; this.p = -1;
  }
  reference(id) {
    const gl = this.gl, tex = this.texture(RW, RH), fb = gl.createFramebuffer(), px = new Uint8Array(RW * RH * 4);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.viewport(0, 0, RW, RH); gl.disable(gl.BLEND); gl.useProgram(this.sceneProg);
    gl.uniform1i(gl.getUniformLocation(this.sceneProg, 'uScene'), id);
    gl.uniform2f(gl.getUniformLocation(this.sceneProg, 'uRes'), RW, RH);
    gl.bindVertexArray(null); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.readPixels(0, 0, RW, RH, gl.RGBA, gl.UNSIGNED_BYTE, px);
    gl.deleteFramebuffer(fb); gl.deleteTexture(tex);
    const out = new Uint8Array(px.length);
    for (let y = 0; y < RH; y++) out.set(px.subarray((RH - 1 - y) * RW * 4, (RH - y) * RW * 4), y * RW * 4);
    return out;
  }
  prepare(id) {
    if (this.cache.has(id)) return this.cache.get(id);
    const ref = this.reference(id);
    const made = plan(ref, id);
    const entry = { ...this.vao(made.verts), strokes: made.strokes, sketch: sketch(ref, id) };
    this.cache.set(id, entry);
    return entry;
  }
  show(id) {
    if (id === this.scene) return;
    const gl = this.gl, e = this.prepare(id);
    this.scene = id; this.p = -1; this.userVerts = []; this.upload(this.userVao, this.userVerts);
    gl.bindTexture(gl.TEXTURE_2D, this.sketchTex);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, e.sketch);
  }
  /* Where each of n brushes should be at progress p: the newest stroke in its own band. */
  heads(p, n) {
    const e = this.cache.get(this.scene), t = p * 1.1, out = new Array(n).fill(null);
    if (!e || p <= 0 || p >= .995) return out;
    let lo = 0, hi = e.strokes.length;
    while (lo < hi) { const m = (lo + hi) >> 1; e.strokes[m].birth <= t ? lo = m + 1 : hi = m; }
    let found = 0;
    for (let i = lo - 1; i >= 0 && found < n && t - e.strokes[i].birth < .09; i--) {
      const s = e.strokes[i], band = Math.min(n - 1, Math.floor(s.pts[0][0] / RW * n));
      if (out[band]) continue;
      const f = clampUnit((t - s.birth) / .07) * (s.pts.length - 1), k = Math.min(s.pts.length - 2, Math.floor(f)), u = f - k;
      out[band] = { x: s.pts[k][0] + (s.pts[k + 1][0] - s.pts[k][0]) * u, y: s.pts[k][1] + (s.pts[k + 1][1] - s.pts[k][1]) * u, col: s.col, brush: s.brush, width: s.width };
      found++;
    }
    return out;
  }
  upload(v, verts) { const gl = this.gl; gl.bindBuffer(gl.ARRAY_BUFFER, v.buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.DYNAMIC_DRAW); v.count = verts.length / 11; }
  userStroke(points, width, colour, brush) {
    pushStroke(this.userVerts, points, width, colour, -1, brush, Math.random());
    if (this.userVerts.length > 400000) this.userVerts.splice(0, 100000 - (100000 % 66));
    this.upload(this.userVao, this.userVerts); this.p = -1;
  }
  setMask(canvas) { const gl = this.gl; gl.bindTexture(gl.TEXTURE_2D, this.maskTex); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, canvas); }
  render(p) {
    const gl = this.gl, e = this.cache.get(this.scene), t = this.target;
    if (!e || !t) return;
    const w = this.canvas.width, h = this.canvas.height;
    if (p !== this.p) {
      this.p = p;
      gl.bindFramebuffer(gl.FRAMEBUFFER, t.fb); gl.viewport(0, 0, w, h);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(this.strokeProg);
      gl.uniform1f(gl.getUniformLocation(this.strokeProg, 'uP'), p * 1.1);
      gl.bindVertexArray(e.vao); gl.drawArrays(gl.TRIANGLES, 0, e.count);
      if (this.userVao.count) { gl.bindVertexArray(this.userVao.vao); gl.drawArrays(gl.TRIANGLES, 0, this.userVao.count); }
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); gl.disable(gl.BLEND);
    gl.useProgram(this.compProg); gl.bindVertexArray(null);
    [t.col, t.hgt, this.sketchTex, this.maskTex].forEach((tex, i) => {
      gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.uniform1i(gl.getUniformLocation(this.compProg, ['uPaint', 'uHeight', 'uSketch', 'uMask'][i]), i);
    });
    gl.uniform2f(gl.getUniformLocation(this.compProg, 'uLight'), this.light[0], this.light[1]);
    gl.uniform2f(gl.getUniformLocation(this.compProg, 'uPx'), 1 / w, 1 / h);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.activeTexture(gl.TEXTURE0);
  }
}

/* Append one stroke as triangles along a polyline. */
function pushStroke(out, pts, width, col, birth, brush, seed) {
  if (pts.length < 2) return;
  let len = 0; const acc = [0];
  for (let i = 1; i < pts.length; i++) { len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); acc.push(len); }
  if (!len) return;
  const side = pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d * width / 2, ny = dx / d * width / 2;
    return [[p[0] + nx, p[1] + ny], [p[0] - nx, p[1] - ny]];
  });
  const put = (i, s) => out.push(side[i][s][0], side[i][s][1], acc[i] / len, s ? -1 : 1, col[0], col[1], col[2], birth, brush, seed, len);
  for (let i = 0; i < pts.length - 1; i++) { put(i, 0); put(i, 1); put(i + 1, 0); put(i + 1, 0); put(i, 1); put(i + 1, 1); }
}

/* Choose stroke positions, directions, colours and order from the reference. */
function plan(ref, scene) {
  const rand = rng(977 + scene * 131), out = [], strokes = [];
  const lum = new Float32Array(RW * RH);
  for (let i = 0; i < RW * RH; i++) lum[i] = ref[i * 4] * .3 + ref[i * 4 + 1] * .59 + ref[i * 4 + 2] * .11;
  const at = (x, y) => (Math.max(0, Math.min(RH - 1, y | 0)) * RW + Math.max(0, Math.min(RW - 1, x | 0)));
  const grad = (x, y, s) => [lum[at(x + s, y)] - lum[at(x - s, y)], lum[at(x, y + s)] - lum[at(x, y - s)]];
  const colour = i => [ref[i * 4] / 255, ref[i * 4 + 1] / 255, ref[i * 4 + 2] / 255];
  const diff = (i, c) => Math.hypot(ref[i * 4] / 255 - c[0], ref[i * 4 + 1] / 255 - c[1], ref[i * 4 + 2] / 255 - c[2]);
  const layers = [
    { r: 17, step: 17, birth: 0, span: .26, need: 0, tol: .2, seg: 6 },
    { r: 8, step: 8.5, birth: .24, span: .26, need: 0, tol: .15, seg: 6 },
    { r: 4, step: 4.6, birth: .48, span: .28, need: 9, tol: .12, seg: 5 },
    { r: 2.1, step: 2.8, birth: .72, span: .22, need: 26, tol: .1, seg: 4 }
  ];
  layers.forEach((L, li) => {
    const list = [];
    for (let gy = 0; gy < RH; gy += L.step) for (let gx = 0; gx < RW; gx += L.step) {
      const x = gx + (rand() - .5) * L.step * .9, y = gy + (rand() - .5) * L.step * .9, i = at(x, y);
      const [ex, ey] = grad(x, y, 2);
      const id = ref[i * 4 + 3];
      const idEdge = ref[at(x + 3, y) * 4 + 3] !== id || ref[at(x, y + 3) * 4 + 3] !== id;
      if (L.need && Math.hypot(ex, ey) < L.need && !idEdge) continue;
      list.push({ x, y, id, i, key: (x * .6 + y) / (RW * .6 + RH) + rand() * .18 });
    }
    list.sort((a, b) => a.key - b.key);
    list.forEach((s, n) => {
      const c = colour(s.i), pts = [[s.x, s.y]];
      let x = s.x, y = s.y, px = 0, py = 0;
      for (let k = 0; k < L.seg; k++) {
        const [ex, ey] = grad(x, y, Math.max(2, L.r / 2));
        let dx, dy;
        if (Math.hypot(ex, ey) > 12) { dx = -ey; dy = ex; }
        else {
          const swirl = Math.sin(x * .021 + scene) + Math.cos(y * .017);
          const a = s.id === 0 ? swirl * .45 : s.id === 1 ? 0 : s.id === 2 ? .75 + swirl * .3 : (s.id === 3 || s.id === 4) ? 1.57 : swirl;
          dx = Math.cos(a); dy = Math.sin(a);
        }
        const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
        if (dx * px + dy * py < 0 || (k === 0 && dx < 0)) { dx = -dx; dy = -dy; }
        x += dx * L.r * .85; y += dy * L.r * .85; px = dx; py = dy;
        const j = at(x, y);
        if (k > 0 && (ref[j * 4 + 3] !== s.id || diff(j, c) > L.tol)) break;
        pts.push([x, y]);
      }
      const brush = li >= 2 ? (s.id === 1 ? 3 : 1) : s.id === 0 ? 0 : s.id === 1 ? 3 : s.id === 2 ? 2 : s.id === 6 ? 4 : s.id === 7 ? 0 : 1;
      const j = (rand() - .5) * .075, warm = (rand() - .5) * .04;
      const width = L.r * 2 * (.98 + rand() * .38), col = [c[0] + j + warm, c[1] + j, c[2] + j - warm], birth = L.birth + L.span * (n / list.length);
      pushStroke(out, pts, width, col, birth, brush, rand());
      if (pts.length > 1) strokes.push({ birth, pts, col, brush, width });
    });
  });
  strokes.sort((a, b) => a.birth - b.birth);
  return { verts: new Float32Array(out), strokes };
}

/* The underdrawing: contours found in the reference, drawn as loose pencil. */
function sketch(ref, scene) {
  const c = document.createElement('canvas'); c.width = RW * 2; c.height = RH * 2;
  const g = c.getContext('2d'), rand = rng(31 + scene);
  g.scale(2, 2); g.lineCap = 'round';
  const px = (x, y) => (y * RW + x) * 4;
  for (let y = 2; y < RH - 2; y += 1) for (let x = 2; x < RW - 2; x += 1) {
    const i = px(x, y), r = px(x + 1, y), d = px(x, y + 1);
    const idEdge = ref[i + 3] !== ref[r + 3] || ref[i + 3] !== ref[d + 3];
    const tone = Math.abs(ref[i] - ref[r]) + Math.abs(ref[i] - ref[d]) + Math.abs(ref[i + 2] - ref[d + 2]);
    if (!(idEdge && rand() < .55) && !(tone > 70 && rand() < .2)) continue;
    let ex = ref[px(x + 2, y) + 3] - ref[px(x - 2, y) + 3], ey = ref[px(x, y + 2) + 3] - ref[px(x, y - 2) + 3];
    if (!ex && !ey) { ex = ref[px(x + 2, y)] - ref[px(x - 2, y)]; ey = ref[px(x, y + 2)] - ref[px(x, y - 2)]; }
    const n = Math.hypot(ex, ey) || 1, tx = -ey / n, ty = ex / n, l = 2 + rand() * 4, jx = rand() - .5, jy = rand() - .5;
    g.strokeStyle = `rgba(28,32,58,${idEdge ? .55 : .3})`; g.lineWidth = .65;
    g.beginPath(); g.moveTo(x + jx - tx * l, y + jy - ty * l); g.lineTo(x + jx + tx * l, y + jy + ty * l); g.stroke();
  }
  /* construction lines a painter would rule before starting */
  g.strokeStyle = 'rgba(28,32,58,.22)'; g.lineWidth = .7;
  g.setLineDash([7, 5]);
  for (const f of [1 / 3, 2 / 3]) { g.beginPath(); g.moveTo(RW * f, 8); g.lineTo(RW * f, RH - 8); g.moveTo(8, RH * f); g.lineTo(RW - 8, RH * f); g.stroke(); }
  g.setLineDash([]);
  g.strokeRect(10, 10, RW - 20, RH - 20);
  return c;
}
