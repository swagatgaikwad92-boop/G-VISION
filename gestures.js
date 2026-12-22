// Pinch, hover and drag for one object. Positions are fractions of an eye view,
// so both eyes always agree.

// Pinch distance divided by hand size (wrist to middle knuckle)
const PINCH_START = 0.25;
const PINCH_END = 0.42;   // wider than start, so it cannot flicker
const TAP_MS = 600;
const DRAG_MIN = 0.03;    // movement needed before a pinch becomes a drag

let pos = { x: 0.5, y: 0.45 };
try { Object.assign(pos, JSON.parse(localStorage.getItem('gv-orb'))); } catch {}
let begun = false;
try { begun = !!localStorage.getItem('gv-begun'); } catch {}

let pinched = false, armed = false, openFrames = 0;
let hover = false, grab = null, chosen = false, audio;

const save = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
const clamp = v => Math.min(0.92, Math.max(0.08, v));

export const needsIntro = () => !begun;

// call from a real tap, or Chrome keeps sound muted
export function unlockSound() { audio ||= new AudioContext(); audio.resume(); }

function click(freq) {
  if (!audio) return;
  const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.08, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
  o.connect(g).connect(audio.destination);
  o.start(t); o.stop(t + 0.06);
}

export function render(eyes) {
  for (const e of eyes) {
    const orb = e.orb;
    orb.style.translate = `${pos.x * e.w}px ${pos.y * e.h}px`;
    orb.classList.toggle('hidden', !begun);
    orb.classList.toggle('hover', hover && !pinched);
    orb.classList.toggle('pinch', !!grab);
    orb.classList.toggle('chosen', chosen);
  }
}

const hit = (p, e) => Math.hypot((p.x - pos.x) * e.w, (p.y - pos.y) * e.h) < e.orb.offsetWidth / 2 + 12;

// pointer = index tip, mid = between thumb and index, ratio = pinch gap / hand size
export function update({ pointer, mid, ratio, now }, eyes, onBegin) {
  const e = eyes[0];
  let started = false, ended = false;

  if (!pinched) {
    // a hand that appears already pinched must open first
    if (ratio > PINCH_END) armed = true;
    if (armed && ratio < PINCH_START) { pinched = started = true; openFrames = 0; }
  } else {
    openFrames = ratio > PINCH_END ? openFrames + 1 : 0;
    if (openFrames >= 2) { pinched = false; ended = true; }
  }

  if (!begun) {
    if (started) { begun = true; save('gv-begun', '1'); click(880); onBegin(); }
    return render(eyes);
  }

  // hover is taken from before the pinch, because the fingertip shifts as it closes
  if (started && hover) {
    grab = { from: mid, orb: { ...pos }, at: now, dragging: false };
    click(660);
  }
  if (!pinched && !ended) hover = hit(pointer, e);

  if (grab && pinched && openFrames === 0) {
    const dx = mid.x - grab.from.x, dy = mid.y - grab.from.y;
    if (!grab.dragging && Math.hypot(dx, dy) > DRAG_MIN) {
      grab.dragging = true;
      grab.from = mid; // start moving from here, so nothing jumps
    } else if (grab.dragging) {
      pos = { x: clamp(grab.orb.x + dx), y: clamp(grab.orb.y + dy) };
    }
  }

  if (ended && grab) {
    if (grab.dragging) save('gv-orb', JSON.stringify(pos));
    else if (now - grab.at < TAP_MS) { chosen = !chosen; click(990); }
    grab = null;
  }
  render(eyes);
}

// hand lost: leave the object where it is and select nothing
export function drop(eyes) {
  if (grab?.dragging) save('gv-orb', JSON.stringify(pos));
  grab = null; pinched = armed = hover = false;
  render(eyes);
}
