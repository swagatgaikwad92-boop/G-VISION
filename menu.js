// Open palm for 1 second opens a round menu. Point to hover, quick pinch to select.
const MENUS = {
  main: ['YouTube', 'Paint', 'Recenter', 'Settings', 'Exit'],
  settings: ['One / two eyes', 'Smaller', 'Bigger', 'Closer', 'Apart', 'Back']
};
let page = null, centre = { x: .5, y: .5 }, since = 0, latched = false, progress = 0;
let hover = null, pressed = null, pressedAt = 0, pinched = false, armed = false;
let lastOpen = 0;
export const held = () => progress;

export function close() { page = null; hover = pressed = null; since = progress = 0; pinched = armed = false; }
export function lost() { since = progress = 0; pressed = hover = null; pinched = armed = false; }

export function render(eyes) {
  for (const e of eyes) {
    let layer = e.box.querySelector('.menu');
    if (!layer) {
      layer = document.createElement('div');
      layer.className = 'menu';
      e.box.append(layer);
    }
    if (layer.dataset.page !== String(page) && page) {
      layer.innerHTML = MENUS[page].map(n => `<div class="item glass">${n}</div>`).join('');
      layer.dataset.page = page;
    }
    layer.classList.toggle('open', !!page);
    const m = Math.min(e.w, e.h), size = m * .23, n = layer.children.length;
    [...layer.children].forEach((el, i) => {
      const a = (i / n) * 2 * Math.PI - Math.PI / 2;
      Object.assign(el.style, {
        width: size + 'px', height: size + 'px', fontSize: size * .17 + 'px',
        left: centre.x * e.w + Math.cos(a) * m * .31 - size / 2 + 'px',
        top: centre.y * e.h + Math.sin(a) * m * .31 - size / 2 + 'px'
      });
      el.classList.toggle('hover', hover === i && pressed === null);
      el.classList.toggle('pinch', pressed === i);
    });
    let ring = e.box.querySelector('.ring');
    if (!ring) { ring = document.createElement('div'); ring.className = 'ring'; e.box.append(ring); }
    ring.style.opacity = progress > .15 ? 1 : 0;
    ring.style.setProperty('--p', progress * 360 + 'deg');
    ring.style.left = centre.x * e.w + 'px';
    ring.style.top = centre.y * e.h + 'px';
  }
}

// returns true while the menu is using the hand
export function update({ pointer, palmAt, ratio, open, now }, eyes, act, click) {
  // ignore tracking flickers shorter than 250 ms
  if (open) lastOpen = now;
  else if (now - lastOpen > 250) { since = progress = 0; latched = false; }
  // an open hand that is pointing at a button must not close the menu
  if (page && hover !== null) since = progress = 0;
  else if (open && !latched) {
    since ||= now;
    progress = Math.min(1, (now - since) / 1000);
    if (!page) centre = { x: Math.min(.65, Math.max(.35, palmAt.x)), y: .5 };
    if (progress === 1) {
      latched = true; progress = since = 0; click(700);
      page = page ? null : 'main';   // open palm again to close
    }
  }
  if (page) {
    const e = eyes[0], r = Math.min(e.w, e.h) * .13;
    const items = e.box.querySelectorAll('.menu .item');
    const over = [...items].findIndex(el => Math.hypot(
      pointer.x * e.w - el.offsetLeft - el.offsetWidth / 2,
      pointer.y * e.h - el.offsetTop - el.offsetHeight / 2) < r);
    if (!pinched) {
      if (ratio > .42) armed = true;
      if (armed && ratio < .25) { pinched = true; pressed = hover; pressedAt = now; }
      else hover = over < 0 ? null : over;
    } else if (ratio > .42) {
      pinched = false;
      if (now - pressedAt < 800) {
        click(990);
        if (pressed === null) page = null;          // pinch on empty space closes
        else choose(MENUS[page][pressed], act);
      }
      pressed = hover = null;
    }
  }
  render(eyes);
  return !!page || progress > .15;
}

function choose(name, act) {
  if (name === 'Settings') page = 'settings';
  else if (name === 'Back') page = 'main';
  else {
    if (page === 'main') page = null;
    act(name);
  }
}
