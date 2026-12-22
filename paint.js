// Floating Paint window: drag bar, resize corner, close, stays in place when you turn your head.
import { toDir, fromDir, drop as dropDisc, click } from './gestures.js';
const TOOLS = ['#ff9fb2', '#ffd59e', '#b7efb0', '#a9dcff', '#d3bfff', 'Size', 'Erase', 'Undo', 'Redo', 'Clear', 'Save'];
const art = Object.assign(document.createElement('canvas'), { width: 640, height: 400 });
const ink = art.getContext('2d');
let win = { x: .5, y: .5, scale: 1 };
try { Object.assign(win, JSON.parse(localStorage.getItem('gv-paint'))); } catch {}
let open = false, dir = null, pinched = false, armed = false, release = 0, act = null, hover = null;
let colour = TOOLS[3], width = 8, erasing = false, past = [], future = [];
const save = () => { try { localStorage.setItem('gv-paint', JSON.stringify(win)); } catch {} };
const snap = () => ink.getImageData(0, 0, 640, 400);
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

export function show() { open = true; dir = null; pinched = armed = false; }
export function recenter() { Object.assign(win, { x: .5, y: .5 }); dir = null; save(); }
export function drop() { if (act) save(); act = null; pinched = armed = false; hover = null; }

function build(e) {
  const el = document.createElement('div');
  el.className = 'win glass';
  el.innerHTML = '<div class="head"><span data-k="bar">Paint</span><b data-k="close">✕</b></div><canvas width="640" height="400" data-k="art"></canvas><div class="tools">' +
    TOOLS.map(t => t[0] === '#' ? `<i data-k="${t}" style="background:${t}"></i>` : `<i data-k="${t}">${t}</i>`).join('') + '</div><u data-k="grip">◢</u>';
  e.box.append(el);
  return el;
}

// every frame
export function step(eyes, video) {
  if (open && dir && act?.k !== 'bar' && act?.k !== 'grip') {
    const p = fromDir(dir, eyes[0], video);
    if (p) Object.assign(win, p);
    eyes.forEach(e => { const el = e.box.querySelector('.win'); if (el) el.style.visibility = p ? '' : 'hidden'; });
  } else if (open && video.videoWidth) dir = toDir(win, eyes[0], video);
  for (const e of eyes) {
    let el = e.box.querySelector('.win');
    if (!open) { el?.remove(); continue; }
    el ||= build(e);
    const w = e.w * .6 * win.scale;
    Object.assign(el.style, { width: w + 'px', fontSize: w * .045 + 'px', left: win.x * e.w + 'px', top: win.y * e.h + 'px' });
    const c = el.querySelector('canvas').getContext('2d');
    c.clearRect(0, 0, 640, 400);
    c.drawImage(art, 0, 0);
    el.querySelectorAll('[data-k]').forEach(n => {
      n.classList.toggle('hover', n.dataset.k === hover);
      n.classList.toggle('on', n.dataset.k === colour && !erasing || n.dataset.k === 'Erase' && erasing);
    });
  }
}

function press(k) {
  click(990);
  if (k === 'close') { open = false; save(); }
  else if (k[0] === '#') { colour = k; erasing = false; }
  else if (k === 'Size') width = width === 8 ? 20 : width === 20 ? 3 : 8;
  else if (k === 'Erase') erasing = !erasing;
  else if (k === 'Undo' && past.length) { future.push(snap()); ink.putImageData(past.pop(), 0, 0); }
  else if (k === 'Redo' && future.length) { past.push(snap()); ink.putImageData(future.pop(), 0, 0); }
  else if (k === 'Clear') { remember(); ink.clearRect(0, 0, 640, 400); }
  else if (k === 'Save') {
    const out = Object.assign(document.createElement('canvas'), { width: 640, height: 400 }), c = out.getContext('2d');
    c.fillStyle = '#fff'; c.fillRect(0, 0, 640, 400); c.drawImage(art, 0, 0);
    Object.assign(document.createElement('a'), { href: out.toDataURL(), download: `g-vision-${Date.now()}.png` }).click();
  }
}
function remember() { past.push(snap()); if (past.length > 15) past.shift(); future = []; }

// returns true while the window is using the hand
export function update({ pointer, mid, ratio }, eyes) {
  const e = eyes[0], el = e.box.querySelector('.win');
  if (!open || !el || el.style.visibility === 'hidden') return false;
  const box = e.box.getBoundingClientRect(), canvas = el.querySelector('canvas'), r = canvas.getBoundingClientRect();
  const at = p => ({ x: box.left + p.x * e.w, y: box.top + p.y * e.h });
  const spot = p => ({ x: (at(p).x - r.left) / r.width * 640, y: (at(p).y - r.top) / r.height * 400 });
  const inside = (n, p) => { const b = n.getBoundingClientRect(); return p.x >= b.left && p.x <= b.right && p.y >= b.top && p.y <= b.bottom; };
  const under = [...el.querySelectorAll('[data-k]')].find(n => inside(n, at(pointer)))?.dataset.k ?? null;
  let started = false;
  if (!pinched) {
    if (ratio > .42) armed = true;
    if (armed && ratio < .25) pinched = started = true;
    release = 0;
  } else {
    release = ratio > .42 ? release + 1 : 0;
    if (release >= 2) { pinched = false; drop(); armed = true; }
  }
  if (!pinched) hover = under;
  if (started && under) {
    act = { k: under, from: mid, win: { ...win }, last: spot(mid) };
    if (under === 'art') remember();
    else if (under !== 'bar' && under !== 'grip') press(under);
  }
  if (act && release === 0) {
    const dx = mid.x - act.from.x, dy = mid.y - act.from.y;
    if (act.k === 'bar') Object.assign(win, { x: clamp(act.win.x + dx, .2, .8), y: clamp(act.win.y + dy, .25, .75) });
    if (act.k === 'grip') win.scale = clamp(act.win.scale + dx * 3, .7, 1.4);
    if (act.k === 'bar' || act.k === 'grip') dir = null;
    if (act.k === 'art') {
      const p = spot(mid);
      ink.globalCompositeOperation = erasing ? 'destination-out' : 'source-over';
      Object.assign(ink, { strokeStyle: colour, lineWidth: erasing ? 36 : width, lineCap: 'round' });
      ink.beginPath(); ink.moveTo(act.last.x, act.last.y); ink.lineTo(p.x, p.y); ink.stroke();
      ink.globalCompositeOperation = 'source-over';
      act.last = p;
    }
  }
  const busy = !!(under || act);
  if (busy) dropDisc();
  return busy;
}
