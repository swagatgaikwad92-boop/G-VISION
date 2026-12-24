// Draws panels and the hand wheel into canvases, which become textures on 3D surfaces.
import { PANELS, wheelSpots } from './layout.js';
import { art, state } from './paint.js';
import * as apps from './apps.js';
import { APPS } from './webapps.js';
import { BRAND, INK, MUTED, box, glass, button, tile } from './theme.js';
function text(c, t, x, y, size = 28, colour = INK, align = 'center', weight = 500) { c.font = `${weight} ${size}px system-ui, sans-serif`; c.fillStyle = colour; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(t, x, y); }
const PRIMARY = ['type', 'type:go', 'play', 'start', '=', 'toggle'];

export function drawPanel(canvas, kind, hover) {
  const p = PANELS[kind], c = canvas.getContext('2d');
  canvas.width = p.w; canvas.height = p.h;
  const app = APPS[kind];
  // cinema view: nothing but the video and its buttons float in the room
  const bare = !!(app?.cinema && app.watching && !app.typing);
  if (!bare) {
    glass(c, 2, 2, p.w - 4, p.card - 4, 44);
    c.beginPath(); c.arc(42, 43, 10, 0, 7); c.fillStyle = hover === 'bar' ? BRAND.blue : BRAND.orange; c.fill();
    text(c, p.title, 66, 45, 32, INK, 'left', 700);
  }
  if (app) app.draw(c, hover);
  else apps.draw(c, kind, (t, x, y, size, align) => text(c, t, x, y, size, INK, align));
  for (const [i, a] of p.regions.entries()) {
    if (bare && i < 5) continue;
    if (a.pill) { // grab bar floating under the window
      box(c, a.x + 30, a.y + 14, a.w - 60, hover === 'bar' ? 20 : 14, 10, hover === 'bar' ? BRAND.orange : 'rgba(255,255,255,.92)');
      continue;
    }
    if ((a.quiet && a.k !== 'video') || (a.k === 'bar')) continue; // drawn by the app itself, or the title
    const hot = hover === a.k, cx = a.x + a.w / 2, cy = a.y + a.h / 2;
    if (a.k === 'art') { box(c, a.x, a.y, a.w, a.h, 18, '#fff'); c.drawImage(art, a.x, a.y, a.w, a.h); }
    else if (a.k === 'video') {
      box(c, a.x, a.y, a.w, a.h, 6, '#0b1622');
      const words = state.message || 'Video is loading';
      c.save(); c.beginPath(); c.rect(a.x, a.y, a.w, a.h); c.clip(); text(c, words, cx, cy, words.length > 46 ? 20 : 26, '#dbe7f0'); c.restore();
    } else if (a.k[0] === '#') {
      box(c, a.x, a.y, a.w, a.h, 18, a.k);
      const on = !state.erasing && a.k === state.colour;
      c.lineWidth = on || hot ? 6 : 2; c.strokeStyle = on || hot ? INK : '#fff'; c.stroke();
    } else {
      const round = a.k === 'big' || a.k === 'close' || a.k === 'smaller' || a.k === 'bigger';
      const on = (state.erasing && a.k === 'Erase') || +a.k === state.width;
      button(c, a, { hot, primary: PRIMARY.includes(a.k) || on, radius: round ? a.h / 2 : 20, tint: a.k === 'close' && !hot ? '#FFD9C2' : undefined });
      const label = { close: '✕', grip: '◢', 3: 'Thin', 8: 'Mid', 22: 'Thick' }[a.k] ?? a.label ?? a.k;
      text(c, label, cx, cy + 1, a.k === 'grip' ? 24 : a.k === 'big' || a.k === 'smaller' || a.k === 'bigger' ? 38 : 28, a.k === 'grip' ? MUTED : INK, 'center', 600);
    }
  }
}

// ---------- Home: the menu that the five-fingertip hold opens ----------
const SHORT = { 'One / two eyes': 'Eyes', Recenter: 'Bring here', 'Hand lines': 'Lines' };
export function drawWheel(canvas, page, hover) {
  const S = 512, c = canvas.getContext('2d');
  canvas.width = canvas.height = 768;
  c.scale(1.5, 1.5);
  glass(c, 4, 58, 504, 450, 48);
  text(c, page === 'settings' ? 'Settings' : 'G-VISION', 34, 100, 30, INK, 'left', 800);
  c.beginPath(); c.arc(26 + (page === 'settings' ? 0 : 160), 100, page === 'settings' ? 0 : 6, 0, 7); c.fillStyle = BRAND.orange; c.fill();
  const d = new Date(), two = n => String(n).padStart(2, '0');
  text(c, `${two(d.getHours())}:${two(d.getMinutes())}`, 478, 100, 26, MUTED, 'right', 600);
  wheelSpots(page).forEach((w, i) => {
    const hot = hover === i, size = hot ? 84 : 74, x = w.u * S, y = w.v * S;
    tile(c, w.name, i, x - size / 2, y - size / 2, size, hot);
    text(c, SHORT[w.name] || w.name, x, y + 54, 20, INK, 'center', hot ? 800 : 600);
  });
}

export function drawOrb(canvas, hot, chosen) {
  const c = canvas.getContext('2d');
  canvas.width = canvas.height = 256;
  c.beginPath(); c.arc(128, 128, hot ? 124 : 112, 0, 7);
  c.fillStyle = chosen ? 'rgba(255,111,32,.85)' : 'rgba(255,255,255,.75)'; c.fill();
  c.lineWidth = 5; c.strokeStyle = 'rgba(255,255,255,.8)'; c.stroke();
  text(c, 'Drag me', 128, 128, 40, chosen ? '#fff' : INK);
}
