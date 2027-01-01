/* What makes the painting feel made by hand: brushes that ride the strokes
 * being laid, a wall repainted between chapters, and painted title strokes. */
'use strict';

/* A loaded bristle stroke, drawn from x0 to x1 between two progress values. */
function bristleRun(g, x0, x1, y, width, from, to, seed, colour) {
  const r = rng(seed), hairs = 46;
  g.strokeStyle = colour; g.lineCap = 'round';
  for (let h = 0; h < hairs; h++) {
    const off = (h / (hairs - 1) - .5) * width, lag = r() * .12, bow = (r() - .5) * 8, lw = width / hairs * (1.3 + r() * 1.4);
    const tone = (r() - .5) * .22;
    const a = Math.max(0, from * 1.12 - lag), b = Math.min(1, to * 1.12 - lag);
    if (b <= a) continue;
    const at = t => [x0 + (x1 - x0) * t, y + off + Math.sin(t * 3.14) * (18 + bow)];
    g.lineWidth = lw; g.beginPath(); g.moveTo(...at(a));
    for (let k = 1; k <= 6; k++) g.lineTo(...at(a + (b - a) * k / 6));
    g.stroke();
    if (Math.abs(tone) > .045) {
      g.save(); g.strokeStyle = tone > 0 ? `rgba(255,255,255,${tone})` : `rgba(0,0,0,${-tone})`; g.lineWidth = lw * .5; g.stroke(); g.restore();
    }
  }
}

/* The gallery wall: each chapter repaints it in its own colour. */
class Wall {
  constructor(canvas) { this.c = canvas; this.g = canvas.getContext('2d'); this.colour = '#1f3190'; this.t = 1; this.done = 0; }
  resize(w, h) { this.c.width = w; this.c.height = h; this.fill(); }
  fill() {
    const { g, c } = this;
    g.fillStyle = this.colour; g.fillRect(0, 0, c.width, c.height);
    for (let i = 0; i < 9; i++) bristleRun(g, -80, c.width + 80, i * c.height / 8, c.height / 7, 0, 1, 11 + i, this.colour);
    this.t = this.done = 1;
  }
  change(colour, instant) { if (colour === this.colour) return; this.colour = colour; this.t = this.done = 0; if (instant) this.fill(); }
  /* returns the tips of the two house-painting brushes while a wipe is running */
  step(dt) {
    if (this.t >= 1) return [];
    this.t = Math.min(1, this.t + dt / 1100);
    const { g, c } = this, tips = [], band = c.height / 6;
    for (let i = 0; i < 7; i++) {
      const local = v => Math.max(0, Math.min(1, v * 1.7 - i * .11)), a = local(this.done), b = local(this.t), dir = i % 2 ? -1 : 1;
      const x0 = dir > 0 ? -80 : c.width + 80, x1 = dir > 0 ? c.width + 80 : -80;
      if (b > a) bristleRun(g, x0, x1, i * band, band * 1.35, a, b, 101 + i, this.colour);
      if (b > 0 && b < 1 && tips.length < 2) tips.push([x0 + (x1 - x0) * b, i * band + Math.sin(b * 3.14) * 18]);
    }
    this.done = this.t;
    if (this.t === 1) this.fill();
    return tips;
  }
}

/* A crew of brushes. Positions follow their targets on damped springs. */
class Crew {
  constructor(canvas) {
    this.c = canvas; this.g = canvas.getContext('2d');
    this.list = [0, 1, 2, 3, 4].map(i => ({ x: 0, y: 0, vx: 0, vy: 0, a: 0, colour: '#888', kind: 1, size: 1, target: null, i }));
    this.handles = ['#8d1f14', '#1c2a6e', '#c99022', '#14574a', '#2a2a30'];
  }
  resize(w, h, d) { this.c.width = w * d; this.c.height = h * d; this.g.setTransform(d, 0, 0, d, 0, 0); this.w = w; this.h = h; }
  step(dt) {
    const g = this.g, k = Math.min(dt, 40) / 1000;
    g.clearRect(0, 0, this.w, this.h);
    let busy = false;
    for (const b of this.list) {
      const goal = b.target || [this.w * (.15 + b.i * .18), this.h + 320];
      if (b.a < .01 && !b.target) continue;
      if (b.a < .01) { b.x = goal[0] + 90; b.y = goal[1] + 160; b.vx = b.vy = 0; }
      for (let n = 0; n < 4; n++) {
        b.vx += ((goal[0] - b.x) * 130 - b.vx * 19) * k / 4; b.vy += ((goal[1] - b.y) * 130 - b.vy * 19) * k / 4;
        b.x += b.vx * k / 4; b.y += b.vy * k / 4;
      }
      b.a += ((b.target ? 1 : 0) - b.a) * Math.min(1, k * 7);
      busy = true;
      this.draw(b);
    }
    return busy;
  }
  draw(b) {
    const g = this.g, s = Math.max(.55, Math.min(1.25, this.h / 800)) * b.size;
    const lean = Math.max(-.45, Math.min(.45, b.vx * .0007)), bend = Math.max(-13, Math.min(13, -b.vx * .022));
    g.save(); g.globalAlpha = Math.min(1, b.a);
    const held = [.28, .92, .5, 1.12, .7][b.i], reach = [1.08, .86, 1, .9, .8][b.i];
    g.translate(b.x, b.y); g.rotate(held + lean); g.scale(s * reach, s * reach);
    g.shadowColor = 'rgba(8,10,30,.45)'; g.shadowBlur = 16; g.shadowOffsetX = 14; g.shadowOffsetY = 18;
    const grad = (w, stops) => { const l = g.createLinearGradient(-w, 0, w, 0); stops.forEach(([o, c]) => l.addColorStop(o, c)); return l; };
    const knife = b.kind === 2, w = b.kind === 0 || b.kind === 3 ? 17 : 10;
    /* handle */
    g.beginPath(); g.moveTo(-6, -62); g.bezierCurveTo(-13, -140, -12, -190, -4, -236); g.quadraticCurveTo(0, -246, 4, -236); g.bezierCurveTo(12, -190, 13, -140, 6, -62); g.closePath();
    g.fillStyle = grad(11, [[0, '#0b0b10'], [.28, this.handles[b.i]], [.45, '#ffffffcc'], [.55, this.handles[b.i]], [1, '#0b0b10']]); g.fill();
    g.shadowColor = 'transparent';
    if (knife) {
      g.fillStyle = grad(14, [[0, '#6c7078'], [.4, '#f4f5f7'], [.6, '#aab0b9'], [1, '#565a63']]);
      g.beginPath(); g.moveTo(-2, -64); g.lineTo(2, -64); g.lineTo(3, -44); g.lineTo(14, -30); g.quadraticCurveTo(8 + bend * .4, 2, bend * .3, 4); g.quadraticCurveTo(-10 + bend * .4, -4, -12, -30); g.lineTo(-3, -44); g.fill();
      g.fillStyle = b.colour; g.beginPath(); g.moveTo(-9, -12); g.quadraticCurveTo(0, -18, 11, -14); g.quadraticCurveTo(7, 3, bend * .3, 4); g.fill();
    } else {
      /* ferrule */
      g.fillStyle = grad(w * .8, [[0, '#4d5058'], [.3, '#f7f8fa'], [.55, '#8e939d'], [.75, '#d7dae0'], [1, '#43464e']]);
      g.beginPath(); g.moveTo(-6, -64); g.lineTo(6, -64); g.lineTo(w * .75, -32); g.lineTo(-w * .75, -32); g.fill();
      g.fillStyle = '#0003'; g.fillRect(-7, -57, 14, 2); g.fillRect(-9, -42, 18, 2);
      /* bristles, bending away from the direction of travel */
      const tip = () => { g.beginPath(); g.moveTo(-w * .75, -32); g.bezierCurveTo(-w, -16, -w * .7 + bend, -6, -w * .25 + bend, 3); g.lineTo(w * .25 + bend, 3); g.bezierCurveTo(w * .7 + bend, -6, w, -16, w * .75, -32); g.closePath(); };
      tip(); g.fillStyle = grad(w, [[0, '#4a2f19'], [.45, '#c79a62'], [1, '#5a3a20']]); g.fill();
      g.save(); tip(); g.clip(); g.fillStyle = b.colour; g.fillRect(-30, -17, 60, 24);
      g.strokeStyle = '#0004'; g.lineWidth = .8;
      for (let x = -w; x <= w; x += 3) { g.beginPath(); g.moveTo(x * .7, -33); g.quadraticCurveTo(x, -12, x * .3 + bend, 4); g.stroke(); }
      g.restore();
    }
    g.restore();
  }
}

/* A single dry stroke as an image, used to underline titles. */
function titleStroke(colour, seed) {
  const c = document.createElement('canvas'); c.width = 520; c.height = 60;
  bristleRun(c.getContext('2d'), 14, 506, 2, 26, 0, 1, seed, colour);
  return `url(${c.toDataURL()})`;
}
