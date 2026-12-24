// G-VISION brand. Orange leads, blue supports, the rest are pastel accents. Change colours here.
export const BRAND = { orange: '#FF6F20', blue: '#0072B8', yellow: '#FFD700', amber: '#FF9A00', sky: '#A3D5E0' };
export const INK = '#14304A', MUTED = '#4A6275';

export function box(c, x, y, w, h, radius, fill) { c.beginPath(); c.roundRect(x, y, w, h, radius); c.fillStyle = fill; c.fill(); }

// see-through pastel glass: milky base, soft colour blooms and a bright rim. No blur, so it costs nothing per frame.
export function glass(c, x, y, w, h, radius) {
  c.save();
  c.beginPath(); c.roundRect(x, y, w, h, radius); c.clip();
  const base = c.createLinearGradient(x, y, x + w, y + h);
  base.addColorStop(0, 'rgba(255,255,255,.90)'); base.addColorStop(1, 'rgba(236,247,250,.82)');
  c.fillStyle = base; c.fillRect(x, y, w, h);
  const size = Math.max(w, h) * 0.6;
  for (const [fx, fy, rgb, a] of [[0, 0, '255,111,32', .30], [1, .08, '255,215,0', .24], [1, 1, '0,114,184', .22], [0, .9, '163,213,224', .55]]) {
    const g = c.createRadialGradient(x + fx * w, y + fy * h, 0, x + fx * w, y + fy * h, size);
    g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`);
    c.fillStyle = g; c.fillRect(x, y, w, h);
  }
  c.restore();
  c.beginPath(); c.roundRect(x + 2, y + 2, w - 4, h - 4, radius - 2);
  c.lineWidth = 4; c.strokeStyle = 'rgba(255,255,255,.95)'; c.stroke();
}

// a frosted pill. primary = brand orange. A pointed-at button lifts and glows.
export function button(c, a, { hot = false, primary = false, radius = 20, tint } = {}) {
  const g = hot ? 3 : 0;
  c.save();
  if (hot) { c.shadowColor = BRAND.orange; c.shadowBlur = 20; }
  let fill = tint || (hot ? '#ffffff' : 'rgba(255,255,255,.68)');
  if (primary) { fill = c.createLinearGradient(a.x, a.y, a.x, a.y + a.h); fill.addColorStop(0, '#FFB03A'); fill.addColorStop(1, BRAND.orange); }
  box(c, a.x - g, a.y - g, a.w + g * 2, a.h + g * 2, radius, fill);
  c.restore();
  c.lineWidth = hot ? 4 : 2; c.strokeStyle = hot ? BRAND.orange : 'rgba(255,255,255,.95)';
  c.beginPath(); c.roundRect(a.x - g, a.y - g, a.w + g * 2, a.h + g * 2, radius); c.stroke();
}

// ---------- our own icon set, drawn in a 100 x 100 square ----------
const line = (c, ...p) => { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); };
const circle = (c, x, y, r, fill) => { c.beginPath(); c.arc(x, y, r, 0, 7); fill ? c.fill() : c.stroke(); };
const rect = (c, x, y, w, h, r = 8) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.stroke(); };
const GLYPHS = {
  YouTube: c => { c.beginPath(); c.moveTo(34, 24); c.lineTo(78, 50); c.lineTo(34, 76); c.closePath(); c.fill(); c.stroke(); },
  Wiki: c => { line(c, 50, 28, 50, 76); line(c, 50, 28, 34, 22, 18, 24, 18, 70, 34, 69, 50, 76, 66, 69, 82, 70, 82, 24, 66, 22, 50, 28); },
  Maps: c => { c.beginPath(); c.moveTo(50, 84); c.bezierCurveTo(12, 46, 26, 14, 50, 14); c.bezierCurveTo(74, 14, 88, 46, 50, 84); c.stroke(); circle(c, 50, 39, 9, true); },
  Weather: c => { circle(c, 66, 32, 14); c.beginPath(); c.moveTo(24, 76); c.bezierCurveTo(8, 76, 10, 52, 28, 54); c.bezierCurveTo(32, 36, 60, 36, 62, 56); c.bezierCurveTo(80, 52, 82, 76, 66, 76); c.closePath(); c.fill(); c.stroke(); },
  Radio: c => { rect(c, 16, 40, 68, 42); line(c, 28, 40, 70, 18); circle(c, 66, 61, 10); line(c, 28, 54, 44, 54); line(c, 28, 68, 44, 68); },
  Photos: c => { rect(c, 16, 22, 68, 56); circle(c, 36, 40, 6, true); line(c, 20, 72, 44, 52, 57, 64, 68, 52, 82, 68); },
  Paint: c => { line(c, 78, 18, 46, 58); c.beginPath(); c.moveTo(40, 60); c.bezierCurveTo(22, 58, 30, 80, 16, 82); c.bezierCurveTo(36, 90, 54, 78, 48, 66); c.closePath(); c.fill(); c.stroke(); },
  More: c => [24, 50, 76].forEach(x => circle(c, x, 50, 7, true)),
  Notes: c => { rect(c, 24, 14, 52, 72); [32, 48, 64].forEach(y => line(c, 36, y, 64, y)); },
  Calc: c => { rect(c, 22, 14, 56, 72); line(c, 34, 30, 66, 30); [50, 68].forEach(y => [36, 50, 64].forEach(x => circle(c, x, y, 4, true))); },
  Clock: c => { circle(c, 50, 50, 33); line(c, 50, 30, 50, 50, 65, 60); },
  Recenter: c => { circle(c, 50, 50, 24); circle(c, 50, 50, 5, true); [[50, 12, 50, 26], [50, 74, 50, 88], [12, 50, 26, 50], [74, 50, 88, 50]].forEach(p => line(c, ...p)); },
  Settings: c => [[30, 38], [50, 64], [70, 44]].forEach(([y, x]) => { line(c, 18, y, 82, y); c.save(); c.fillStyle = '#fff'; circle(c, x, y, 8, true); c.restore(); circle(c, x, y, 8); }),
  Exit: c => { line(c, 54, 18, 24, 18, 24, 82, 54, 82); line(c, 44, 50, 84, 50); line(c, 70, 36, 84, 50, 70, 64); },
  Back: c => { line(c, 80, 50, 22, 50); line(c, 42, 30, 22, 50, 42, 70); },
  'Air Draw': c => { c.beginPath(); c.moveTo(16, 68); c.bezierCurveTo(30, 16, 50, 24, 46, 50); c.bezierCurveTo(42, 78, 66, 92, 84, 34); c.stroke(); circle(c, 84, 34, 6, true); },
  Voice: c => { rect(c, 38, 14, 24, 44, 12); c.beginPath(); c.arc(50, 48, 24, 0, Math.PI); c.stroke(); line(c, 50, 72, 50, 86); line(c, 36, 86, 64, 86); },
  Brighter: c => { circle(c, 50, 50, 15, true); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; line(c, 50 + 26 * Math.cos(a), 50 + 26 * Math.sin(a), 50 + 36 * Math.cos(a), 50 + 36 * Math.sin(a)); } },
  Dimmer: c => { c.beginPath(); c.arc(50, 50, 30, 0.6, 5.0); c.bezierCurveTo(42, 34, 52, 62, 75, 67); c.stroke(); },
  'One / two eyes': c => { circle(c, 30, 54, 17); circle(c, 70, 54, 17); line(c, 47, 50, 53, 50); },
  Smaller: c => line(c, 24, 50, 76, 50),
  Bigger: c => { line(c, 24, 50, 76, 50); line(c, 50, 24, 50, 76); },
  Closer: c => { line(c, 14, 50, 40, 50); line(c, 30, 38, 42, 50, 30, 62); line(c, 86, 50, 60, 50); line(c, 70, 38, 58, 50, 70, 62); },
  Apart: c => { line(c, 16, 50, 42, 50); line(c, 28, 38, 16, 50, 28, 62); line(c, 84, 50, 58, 50); line(c, 72, 38, 84, 50, 72, 62); },
  'Hand lines': c => { [[20, 38], [36, 18], [52, 14], [68, 20], [82, 42]].forEach(([x, y]) => { line(c, 52, 84, x, y); circle(c, x, y, 5, true); }); circle(c, 52, 84, 6, true); }
};
// pastel tile + deeper shade of the same colour for the glyph
const TILES = [['#FFD9C2', '#D9540A'], ['#CBE8F1', '#0067A6'], ['#FFF0A8', '#8A6A00'], ['#FFE2B5', '#B86200'], ['#D6E4FF', '#1F55B5']];
export function tile(c, name, index, x, y, size, hot) {
  const [light, deep] = TILES[index % TILES.length];
  c.save();
  if (hot) { c.shadowColor = BRAND.orange; c.shadowBlur = 24; }
  const g = c.createLinearGradient(x, y, x, y + size);
  g.addColorStop(0, '#fff'); g.addColorStop(1, light);
  box(c, x, y, size, size, size * 0.32, g);
  c.restore();
  c.lineWidth = hot ? 4 : 2; c.strokeStyle = hot ? BRAND.orange : '#fff';
  c.beginPath(); c.roundRect(x, y, size, size, size * 0.32); c.stroke();
  c.save();
  c.translate(x + size * 0.17, y + size * 0.17); c.scale(size * 0.0066, size * 0.0066);
  Object.assign(c, { strokeStyle: deep, fillStyle: deep, lineWidth: 7.5, lineCap: 'round', lineJoin: 'round' });
  GLYPHS[name]?.(c);
  c.restore();
}
