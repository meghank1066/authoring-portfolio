// api base url fallback for fetching or deleting visitor sightings
const API = window.API_BASE || '';

// our insects, their colours and their little names
const insects = {
  ladybug: {
    names: ['ladybird', 'poppy', 'ember'],
    color: 'red',
    nicknames: ['Scarlet Rose', 'Spotty One', 'Cherry Legs', 'Pepper Trail', 'Ruby Red Racer', 'Dotty Dot', 'Polka Pal', 'Lucky Spots', 'Crimson Crumb', 'Little Lady']
  },

  bee: {
    names: ['honeybee', 'bumble', 'nectar'],
    color: 'yellow',
    nicknames: ['Buzzy Bear', 'Sweet Zinger', 'Dusty Pollen', 'Honey Bee', 'Magic Beekeeper', 'Bumble Bean', 'Waggle Dancer', 'Honeycomb Hero', 'Fuzzy Buzzy', 'Nectar Ninja']
  },

  butterfly: {
    names: ['flutterby', 'swallowtail', 'monarch'],
    color: 'purple',
    nicknames: ['Fluttershy', 'Cocoon snail', 'Velvet wings', 'Lunar doll', 'Petal wisp', 'Dreamy Drifter', 'Stained Glass', 'Powder Puff', 'Sunbeam Sailor', 'Pastel Flutter']
  },

  dragonfly: {
    names: ['darner', 'skimmer', 'damselfly'],
    color: 'blue',
    nicknames: ['Fiesty Fellow', 'Glimmer Shimmer', 'Hover Lord', 'Firebeam rose', 'Pond Skipper', 'Sparkle Jet', 'Zippy Zoom', 'Lily Pad Pilot', 'Mirror Wing']
  },

  grasshopper: {
    names: ['hopper', 'cricket', 'katydid'],
    color: 'green',
    nicknames: ['Cheeky Skipper ', 'Chirpy Green Guy', 'Little Hop', 'Springy Fate', 'Green Earworm', 'Clover Jumper', 'Hedgerow Hero', 'Bouncy Blade', 'Tiny Trampoline', 'Fiddle Legs']
  },

  spider: {
    names: ['weaver', 'orb', 'spinner'],
    color: 'pink',
    nicknames: ['Little Webster', 'The Great Spindle', 'Silky webster', 'Black Dangle doll', 'Cobweb', 'Charlottes friend', 'Dewdrop Dancer', 'Thread Wizard', 'Web Designer', 'Silk Stylist', 'Eight Little Legs']
  },

  firefly: {
    names: ['lantern', 'glowworm', 'flicker'],
    color: 'moss',
    nicknames: ['Sparky fly', 'Lumen one', 'Beacon of light', 'Twilight sky', 'Dusky', 'Night Light', 'Glow Getter', 'Lantern Lou', 'Moonlit Muse', 'Flicker Fairy']
  },

};

// master list of all valid color variants supported across the meadow
const colours = [
  'red', 'purple', 'blue',
  'green', 'pink', 'yellow', 'moss'
];

// colours kept only so old cards still show properly (e.g. Meghan's first gardener card).
// they are not in the picker and new cards can't get them.
const displayOnlyColours = ['teal'];


// random helpers function to grab a random item from any given array
function random(items) {
  return items[Math.floor(Math.random() * items.length)];
}

// colours of the cards already in the log, newest first (filled in by loadCards)
let recentColours = [];
// last colour this browser was given, used until the log has loaded
let lastColour = null;
try { lastColour = localStorage.getItem('lastCardColour'); } catch {}

// how many of the newest cards a random colour has to differ from.
// 4 covers the card beside it and the one above it in a grid up to 4 wide,
// and still leaves 3 colours to choose from so the pattern never settles
const RECENT_WINDOW = 4;

// picks a random colour that none of the most recent cards have
function pickFreshColour() {
  const avoid = new Set(recentColours.slice(0, RECENT_WINDOW));
  if (lastColour) avoid.add(lastColour);
  let pool = colours.filter(c => !avoid.has(c));
  if (!pool.length) pool = colours.filter(c => c !== recentColours[0]);
  if (!pool.length) pool = colours;
  return random(pool);
}

// generates a fresh default visitor object with randomized traits
// the colour is picked first, then the insect that matches it
function createVisitor() {
  const color = pickFreshColour();
  lastColour = color;
  try { localStorage.setItem('lastCardColour', color); } catch {}

  const insect = Object.keys(insects).find(key => insects[key].color === color)
    || random(Object.keys(insects));
  const details = insects[insect];

  return {
    insect,
    name: random(details.nicknames),
    insectName: random(details.names),
    color,
    strokes: []
  };
}

// converts raw coordinate points drawn by the user into clean svg path strings
function strokesToSvg(strokes = []) {
  return strokes.map(stroke => {
    if (stroke.length < 2) return '';

    const points = stroke
      .map(point => point.join(' '))
      .join(' L ');

    return `<path d="M ${points}" />`;
  }).join('');
}

// escapes text before adding it to the page
// sanitizes raw user strings to protect against cross-site scripting (xss) attacks
function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[char]);
}



// ---------- placeholder insect drawings ----------
// simple line drawings on a 48x48 grid, all facing up. swap any of these for your own art later.
// classes: b = body in the card colour, k = solid ink, w = pale wing, t = tinted wing, l = ink line, g = glow
const BUG_ART = {
  ladybug: `
    <path class="l" d="M12 20 L7 17 M11 28 L5 28 M12 36 L7 40 M36 20 L41 17 M37 28 L43 28 M36 36 L41 40 M21 9 L18 4 M27 9 L30 4"/>
    <ellipse class="k" cx="24" cy="13" rx="6" ry="4.5"/>
    <ellipse class="b" cx="24" cy="28" rx="12" ry="13"/>
    <path class="l" d="M24 15 V41"/>
    <circle class="k" cx="18.5" cy="23" r="2.2"/><circle class="k" cx="29.5" cy="23" r="2.2"/>
    <circle class="k" cx="17.5" cy="32" r="2.2"/><circle class="k" cx="30.5" cy="32" r="2.2"/>`,
  bee: `
    <ellipse class="w" cx="15" cy="20" rx="8" ry="5" transform="rotate(-30 15 20)"/>
    <ellipse class="w" cx="33" cy="20" rx="8" ry="5" transform="rotate(30 33 20)"/>
    <ellipse class="b" cx="24" cy="28" rx="8.5" ry="12"/>
    <path class="s" d="M16.2 24 H31.8 M15.6 30 H32.4 M17.4 36 H30.6"/>
    <circle class="k" cx="24" cy="14" r="4.5"/>
    <path class="l" d="M22 10 L19 5 M26 10 L29 5 M24 40 V43.5"/>`,
  butterfly: `
    <ellipse class="b" cx="15" cy="18" rx="10" ry="8" transform="rotate(-25 15 18)"/>
    <ellipse class="b" cx="33" cy="18" rx="10" ry="8" transform="rotate(25 33 18)"/>
    <ellipse class="b" cx="17" cy="32" rx="7" ry="6" transform="rotate(20 17 32)"/>
    <ellipse class="b" cx="31" cy="32" rx="7" ry="6" transform="rotate(-20 31 32)"/>
    <circle class="k" cx="14" cy="18" r="2"/><circle class="k" cx="34" cy="18" r="2"/>
    <ellipse class="k" cx="24" cy="25" rx="2" ry="11"/>
    <path class="l" d="M23 14 Q20 8 17 6 M25 14 Q28 8 31 6"/>`,
  dragonfly: `
    <ellipse class="t" cx="14" cy="17" rx="11" ry="3.4" transform="rotate(-8 14 17)"/>
    <ellipse class="t" cx="34" cy="17" rx="11" ry="3.4" transform="rotate(8 34 17)"/>
    <ellipse class="t" cx="15" cy="23" rx="10" ry="3" transform="rotate(8 15 23)"/>
    <ellipse class="t" cx="33" cy="23" rx="10" ry="3" transform="rotate(-8 33 23)"/>
    <rect class="b" x="21.5" y="13" width="5" height="32" rx="2.5"/>
    <circle class="b" cx="24" cy="9.5" r="4.5"/>`,
  grasshopper: `
    <path class="l" d="M21 34 L12 22 L10 40 M27 34 L36 22 L38 40 M20 22 L13 18 M28 22 L35 18 M22 9 Q18 4 12 2 M26 9 Q30 4 36 2"/>
    <ellipse class="b" cx="24" cy="27" rx="6" ry="15"/>
    <ellipse class="b" cx="24" cy="12" rx="4.5" ry="5"/>
    <circle class="k" cx="22" cy="11" r="1.2"/><circle class="k" cx="26" cy="11" r="1.2"/>`,
  spider: `
    <path class="l" d="M20 22 L12 12 L6 14 M20 26 L9 22 L4 26 M20 30 L9 34 L5 40 M21 33 L14 42 L12 46 M28 22 L36 12 L42 14 M28 26 L39 22 L44 26 M28 30 L39 34 L43 40 M27 33 L34 42 L36 46"/>
    <circle class="b" cx="24" cy="30" r="8"/>
    <circle class="b" cx="24" cy="18" r="5"/>
    <circle class="k" cx="22.3" cy="17" r="1.1"/><circle class="k" cx="25.7" cy="17" r="1.1"/>`,
  firefly: `
    <circle class="g" cx="24" cy="35" r="11"/>
    <ellipse class="w" cx="17" cy="22" rx="7" ry="4" transform="rotate(-35 17 22)"/>
    <ellipse class="w" cx="31" cy="22" rx="7" ry="4" transform="rotate(35 31 22)"/>
    <ellipse class="b" cx="24" cy="25" rx="6" ry="10"/>
    <ellipse class="y" cx="24" cy="35" rx="5" ry="4.5"/>
    <circle class="k" cx="24" cy="13" r="4"/>
    <path class="l" d="M22 10 L19 5 M26 10 L29 5"/>`,
  gardener: `
    <g class="b"><circle cx="24" cy="13" r="7"/><circle cx="34.5" cy="20.5" r="7"/><circle cx="30.5" cy="33" r="7"/><circle cx="17.5" cy="33" r="7"/><circle cx="13.5" cy="20.5" r="7"/></g>
    <circle class="k" cx="24" cy="24" r="5"/>`
};

function bugSVG(insect) {
  return `<svg class="bug-art" viewBox="0 0 48 48" aria-hidden="true">${BUG_ART[insect] || BUG_ART.ladybug}</svg>`;
}

const PLURAL = {
  ladybug: 'ladybugs', bee: 'bees', butterfly: 'butterflies', dragonfly: 'dragonflies',
  grasshopper: 'grasshoppers', spider: 'spiders', firefly: 'fireflies', gardener: 'gardeners'
};

// a small, steady tilt per card (same card always gets the same tilt)
function tiltFor(id) {
  if (!id) return 0;
  let h = 0;
  for (const ch of String(id)) h = (h * 31 + ch.charCodeAt(0)) | 0;
  return ((Math.abs(h) % 33) - 16) / 10; // -1.6deg to 1.6deg
}

// builds one field note (the visitor card)
function cardHTML(card, { tilt = true } = {}) {
  const details = insects[card.insect] || insects.ladybug;

  const nickname = card.name || random(details.nicknames);
  const insectName = card.insectName || details.names[0];

  const when = new Date(card.createdAt || Date.now());
  const date = when.toLocaleDateString('en-IE', { day: 'numeric', month: 'short', year: 'numeric' });
  const time = when.toLocaleTimeString('en-IE', { hour: 'numeric', minute: '2-digit', hour12: true }).toLowerCase();

  const insectLabel = card.insect || 'ladybug';
  const color = (colours.includes(card.color) || displayOnlyColours.includes(card.color)) ? card.color : details.color;
  const no = card._no ? String(card._no).padStart(3, '0') : 'new';
  const t = tilt ? tiltFor(card._id) : 0;

  return `
    <article class="vcard" data-color="${escapeHtml(color)}" style="--tilt:${t}deg">
      <div class="label">
        <p class="note-top"><span>Field note</span><span>No. ${no}</span></p>

        <div class="note-body">
          <div class="note-text">
            <p class="lbl">Common name</p>
            <p class="name">${escapeHtml(nickname)}</p>

            <p class="lbl">Species</p>
            <p class="val">${escapeHtml(insectLabel)} · ${escapeHtml(insectName)}</p>

            <p class="lbl">Spotted</p>
            <p class="val">${date} · ${time}</p>
          </div>

          <div class="specimen">${bugSVG(insectLabel)}</div>
        </div>

        <div class="sig">
          <svg viewBox="0 0 1 1" preserveAspectRatio="none">
            ${strokesToSvg(card.strokes)}
          </svg>
        </div>
        <div class="sigline"></div>
        <p class="sig-lbl">Observed by</p>
      </div>
    </article>`;
}


// injects the full-screen card creation editor overlay directly into the document body
document.body.insertAdjacentHTML('beforeend', `
  <div class="editor" id="editor">
    <button class="editor-back" id="back">← Back</button>

    <p class="editor-title">Meet your little self.</p>
    <p class="editor-sub">Every visitor belongs in the meadow.</p>

    <div class="name-row">
      <label for="nameInput">Nickname:</label>
      <input id="nameInput" maxlength="28" autocomplete="off">

      <button class="icon-btn" id="shuffle" title="Meet another insect">
        ↻
      </button>
    </div>

    <div id="previewSlot"></div>

    <div class="tools">
      <div class="swatches" id="swatches"></div>
      <button class="btn-ghost" id="clear">Clear signature</button>
    </div>

    <p class="editor-error" id="error" hidden></p>

<button class="btn-dark" id="save" type="button">
  Save to the meadow →
</button>
    <button class="btn-link" id="justLooking" type="button" hidden>Just looking →</button>
  </div>
`);


// more page elements
const gallery = document.getElementById('gallery');
const empty = document.getElementById('galleryMsg');
const editor = document.getElementById('editor');
const nameInput = document.getElementById('nameInput');
const preview = document.getElementById('previewSlot');
const swatches = document.getElementById('swatches');
const errorBox = document.getElementById('error');

let card = createVisitor();
let pickedColour = false; // true once the visitor taps a colour themselves
let typedName = false;    // true once the visitor edits the nickname

// true while the landing "sign to enter" gate is showing (homepage only)
let gateActive = false;


// fetches every saved card, then fills the field notes, the meadow and the count
async function loadCards() {
  try {
    const res = await fetch(API + '/api/sightings');

    if (!res.ok) {
      throw new Error('Could not load sightings');
    }

    const data = await res.json();
    const items = data.items || [];

    // field note numbers: the oldest card is No. 001
    items.forEach((item, i) => { item._no = items.length - i; });

    if (gallery) {
      gallery.innerHTML = items.map(item => cardHTML(item)).join('');
      empty.hidden = items.length > 0;
    }

    renderCount(items);
    renderMeadow(items);

    recentColours = items.map(item => item.color);

    // if the card being made would repeat a recent colour, swap it,
    // unless the visitor picked that colour themselves
    const avoid = recentColours.slice(0, RECENT_WINDOW);
    if (card && !pickedColour && avoid.includes(card.color)) {
      const fresh = createVisitor();
      card.insect = fresh.insect;
      card.insectName = fresh.insectName;
      card.color = fresh.color;
      if (!typedName) {
        card.name = fresh.name;
        nameInput.value = card.name;
      }
      showPreview();
      showSwatches();
    }

  } catch (err) {
    if (empty) {
      empty.textContent = 'Could not load the log right now.';
      empty.hidden = false;
    }
  }
}

// "142 visitors spotted in the meadow · mostly ladybugs"
function renderCount(items) {
  const el = document.getElementById('logCount');
  if (!el) return;

  const n = items.length;
  if (!n) {
    el.textContent = 'No visitors spotted yet.';
    return;
  }

  const tally = {};
  items.forEach(item => {
    if (item.insect && item.insect !== 'gardener') tally[item.insect] = (tally[item.insect] || 0) + 1;
  });
  const top = Object.entries(tally).sort((x, y) => y[1] - x[1])[0];

  el.textContent = `${n} visitor${n === 1 ? '' : 's'} spotted in the meadow` +
    (top ? ` · mostly ${PLURAL[top[0]] || top[0]}` : '');
}


// ---------- the meadow: every visitor wanders the garden as their insect ----------
const meadowSection = document.getElementById('meadow');
const meadowBugs = document.getElementById('meadowBugs');
const MAX_BUGS = 80;                                   // keeps it calm and fast
const GROUND = new Set(['ladybug', 'spider', 'grasshopper']);  // these crawl along the wall
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let bugs = [];
let shownBugs = [];
let meadowRaf = null;
let lastFrame = 0;
let meadowW = 0;
let meadowH = 0;

function rand(min, max) {
  return min + Math.random() * (max - min);
}

function newTarget(b) {
  if (b.planted) return;
  b.tx = rand(4, 96);
  b.ty = b.ground ? rand(80, 93) : rand(10, 68);
}

function measureMeadow() {
  if (!meadowBugs) return;
  const box = meadowBugs.getBoundingClientRect();
  meadowW = box.width;
  meadowH = box.height;
}

function drawBug(b, now) {
  const bob = (b.ground || b.planted) ? 0 : Math.sin(now / 420 + b.phase) * 4;
  b.el.style.transform = `translate(${(b.x / 100) * meadowW}px, ${(b.y / 100) * meadowH + bob}px)`;
  b.art.style.transform = `rotate(${b.a}deg)`;
}

function renderMeadow(items) {
  if (!meadowBugs) return;

  cancelAnimationFrame(meadowRaf);

  let mine = null;
  try { mine = localStorage.getItem('mySightingId'); } catch {}

  shownBugs = items.slice(0, MAX_BUGS);

  meadowBugs.innerHTML = shownBugs.map((c, i) => `
    <button class="bug ${c._id === mine ? 'mine' : ''}" type="button" data-i="${i}"
      data-color="${escapeHtml(c.color)}"
      aria-label="${escapeHtml(c.name)}, a ${escapeHtml(c.insect)}. Open their field note">
      <span class="bug-tip">${escapeHtml(c.name)}</span>
      ${bugSVG(c.insect)}
    </button>`).join('');

  bugs = [...meadowBugs.children].map((el, i) => {
    const c = shownBugs[i];
    const planted = c.insect === 'gardener';
    const ground = GROUND.has(c.insect);
    const b = {
      el,
      art: el.querySelector('.bug-art'),
      planted,
      ground,
      speed: ground ? 2.4 : 6,       // % of the meadow per second
      x: planted ? rand(44, 56) : rand(4, 96),
      y: planted ? 91 : (ground ? rand(80, 93) : rand(10, 68)),
      a: planted ? 0 : rand(0, 360),
      phase: rand(0, 6.28),
      wait: rand(0, 2),
      hover: false
    };
    newTarget(b);
    return b;
  });

  const more = document.getElementById('meadowMore');
  if (more) {
    more.hidden = items.length <= MAX_BUGS;
    more.textContent = `showing the newest ${MAX_BUGS} visitors`;
  }

  measureMeadow();
  startMeadow();
}

function stepMeadow(now) {
  const dt = Math.min(0.05, (now - (lastFrame || now)) / 1000);
  lastFrame = now;

  for (const b of bugs) {
    if (!b.planted && !b.hover) {
      if (b.wait > 0) {
        b.wait -= dt;
      } else {
        const dx = b.tx - b.x;
        const dy = b.ty - b.y;
        const dist = Math.hypot(dx, dy);

        if (dist < 0.6) {
          b.wait = b.ground ? rand(1, 4) : rand(0.3, 2);
          newTarget(b);
        } else {
          const step = Math.min(b.speed * dt, dist);
          b.x += (dx / dist) * step;
          b.y += (dy / dist) * step;

          // turn smoothly to face where it's going
          const want = Math.atan2(dy * meadowH, dx * meadowW) * 180 / Math.PI + 90;
          const diff = ((want - b.a + 540) % 360) - 180;
          b.a += diff * Math.min(1, dt * 4);
        }
      }
    }
    drawBug(b, now);
  }

  meadowRaf = requestAnimationFrame(stepMeadow);
}

function startMeadow() {
  cancelAnimationFrame(meadowRaf);
  if (!meadowSection || meadowSection.offsetParent === null) return; // hidden: don't animate
  measureMeadow();
  if (reduceMotion) {
    bugs.forEach(b => drawBug(b, 0));
    return;
  }
  lastFrame = 0;
  meadowRaf = requestAnimationFrame(stepMeadow);
}

if (meadowBugs) {
  window.addEventListener('resize', measureMeadow);

  // bugs stop while you hover them, so they're easy to click
  meadowBugs.addEventListener('pointerover', e => {
    const el = e.target.closest('.bug');
    if (el) bugs[el.dataset.i].hover = true;
  });
  meadowBugs.addEventListener('pointerout', e => {
    const el = e.target.closest('.bug');
    if (el && !el.contains(e.relatedTarget)) bugs[el.dataset.i].hover = false;
  });

  meadowBugs.addEventListener('click', e => {
    const el = e.target.closest('.bug');
    if (el) openNote(shownBugs[el.dataset.i], el);
  });
}


// ---------- a single field note, opened from the meadow ----------
const notePop = document.getElementById('notePop');
const noteSlot = document.getElementById('noteSlot');
let noteOpener = null;

function openNote(c, opener) {
  if (!notePop) return;
  noteOpener = opener || null;
  noteSlot.innerHTML = cardHTML(c, { tilt: false });
  notePop.hidden = false;
  document.getElementById('noteClose').focus();
}

function closeNote() {
  if (!notePop || notePop.hidden) return;
  notePop.hidden = true;
  noteSlot.innerHTML = '';
  if (noteOpener) noteOpener.focus();
}

if (notePop) {
  document.getElementById('noteClose').onclick = closeNote;
  notePop.addEventListener('click', e => { if (e.target === notePop) closeNote(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeNote(); });
}


// ---------- meadow / field notes switch ----------
const playSection = document.getElementById('play');
document.querySelectorAll('.view-toggle button').forEach(btn => {
  btn.onclick = () => {
    const view = btn.dataset.view;
    playSection.dataset.view = view;
    document.querySelectorAll('.view-toggle button').forEach(b => {
      b.classList.toggle('on', b === btn);
      b.setAttribute('aria-pressed', String(b === btn));
    });
    if (view === 'meadow') startMeadow();
    else cancelAnimationFrame(meadowRaf);
  };
});

// draws the card preview and handle signatures
// handles pointer/touch drawing inputs
function showPreview() {
  preview.innerHTML = cardHTML(card);

  const svg = preview.querySelector('.sig svg');
  let stroke = null;

  function getPoint(event) {
    const box = svg.getBoundingClientRect();

    return [
      +((event.clientX - box.left) / box.width).toFixed(3),
      +((event.clientY - box.top) / box.height).toFixed(3)
    ];
  }

  svg.onpointerdown = event => {
    if (card.strokes.length >= 40) return;

    event.preventDefault();
    svg.setPointerCapture(event.pointerId);

    stroke = [getPoint(event), getPoint(event)];
    card.strokes.push(stroke);

    svg.innerHTML = strokesToSvg(card.strokes);
  };

  svg.onpointermove = event => {
    if (!stroke) return;

    stroke.push(getPoint(event));
    svg.innerHTML = strokesToSvg(card.strokes);
  };

  svg.onpointerup = () => {
    stroke = null;
  };

  svg.onpointercancel = () => {
    stroke = null;
  };
}


// colour picker- renders clickable color selection swatches inside the editor
function showSwatches() {
  swatches.innerHTML = colours.map(color => `
    <button
      class="swatch ${color === card.color ? 'on' : ''}"
      data-color="${color}"
      aria-label="${color}"
      title="${color}"
      type="button">
    </button>
  `).join('');
}


// opens the editor with a fresh visitor
function openEditor() {
  card = createVisitor();
  pickedColour = false;
  typedName = false;

  nameInput.value = card.name;
  errorBox.hidden = true;

  showPreview();
  showSwatches();

  editor.classList.add('open');
}

// wire up global editor button triggers and nickname input binding
const openBtn = document.getElementById('openEditor');
if (openBtn) openBtn.onclick = openEditor;

document.getElementById('back').onclick = () => {
  editor.classList.remove('open');
  if (gateActive) leaveGate(); // only shows on the gate if saving failed
};



// generates another complete visitor
document.getElementById('shuffle').onclick = () => {
  const fresh = createVisitor();

  card.insect = fresh.insect;
  card.insectName = fresh.insectName;
  card.name = fresh.name;
  card.color = fresh.color;
  pickedColour = false;
  typedName = false;

  nameInput.value = card.name;

  showPreview();
  showSwatches();
};


// lets visitors personalise their nickname
nameInput.oninput = () => {
  typedName = true;
  card.name = nameInput.value;
  showPreview();
};


// picking a colour also changes the insect,
// so the visitor's appearance always matches its species.
// swatch click listener: updating color also matches the correct corresponding insect type
swatches.onclick = event => {
  const button = event.target.closest('.swatch');
  const color = button?.dataset.color;

  if (!color || !colours.includes(color)) return;

  const matchingInsects = Object.keys(insects).filter(
    insect => insects[insect].color === color
  );

  if (!matchingInsects.length) return;

  const insect = random(matchingInsects);
  const details = insects[insect];

  card.insect = insect;
  card.insectName = random(details.names);
  card.color = color;
  pickedColour = true; // their choice, so repeats are allowed
  showSwatches();
  showPreview();
};

// clears the signature
document.getElementById('clear').onclick = () => {
  card.strokes = [];
  showPreview();
};

// saves the visitor
document.getElementById('save').onclick = async () => {
  errorBox.hidden = true;

  // on the landing gate they have to actually sign before they can enter
  if (gateActive && !card.strokes.length) {
    errorBox.textContent = 'Sign the card on the line to enter the meadow.';
    errorBox.hidden = false;
    return;
  }

  const saveButton = document.getElementById('save');
  saveButton.disabled = true;

  try {
    const res = await fetch(API + '/api/sightings', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        name: card.name,
        insect: card.insect,
        insectName: card.insectName,
        color: card.color,
        strokes: card.strokes
      })
    });

    // reads the response as text first as might be empty.
    const responseText = await res.text();
    let data = null;

    if (responseText.trim()) {
      try {
        data = JSON.parse(responseText);
      } catch {
        throw new Error(
          `The server returned something other than JSON (HTTP ${res.status}). Check the server logs.`
        );
      }
    }

    if (!res.ok) {
      throw new Error(
        data?.error || `Could not save your visitor (HTTP ${res.status}).`
      );
    }

    // endpoints return success without a response body.
    if (data?._id) {
      try { localStorage.setItem('mySightingId', data._id); } catch {}
    }

    editor.classList.remove('open');
    if (gateActive) leaveGate();
    await loadCards();

  } catch (err) {
    errorBox.textContent = err.message;
    errorBox.hidden = false;
    // let them through if saving fails
    const back = document.getElementById('back');
    back.hidden = false;
    if (gateActive) back.textContent = 'Enter anyway →';
  } finally {
    saveButton.disabled = false;
  }
};

// start the gallery

const deleteBtn = document.getElementById('deleteMine');
if (deleteBtn) deleteBtn.onclick = async () => {
  const id = localStorage.getItem('mySightingId');

  if (!id) {
    alert('You have no saved card in this browser yet.');
    return;
  }

  if (!confirm('Delete your card from the meadow?')) return;

  try {
    const res = await fetch(
      `${API}/api/sightings/${encodeURIComponent(id)}`,
      { method: 'DELETE' }
    );

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || 'Could not delete your card.');
    }

    localStorage.removeItem('mySightingId');
    await loadCards();
    alert('Your card has been deleted!');
  } catch (err) {
    alert(err.message);
  }
};


loadCards();

// landing gate - on pages with <body data-gate> (the homepage), first-time visitors
// sign a card before they can enter. skipped if they've already signed in this
// browser, or were let through this session because saving failed
function hasEntered() {
  try {
    return Boolean(localStorage.getItem('mySightingId') || sessionStorage.getItem('meadowEntered'));
  } catch {
    return true; // storage blocked: can't remember them, so don't trap them on every visit
  }
}

function openGate() {
  gateActive = true;
  document.getElementById('back').hidden = true;
  openEditor();
  editor.querySelector('.editor-sub').textContent = 'Sign the visitor log, or just have a look around.';
  document.getElementById('save').textContent = 'Sign & enter →';
  document.getElementById('justLooking').hidden = false;
  document.documentElement.classList.add('gate-open');
}

// lets visitors skip signing and go straight in
document.getElementById('justLooking').onclick = () => {
  editor.classList.remove('open');
  leaveGate();
};

function leaveGate() {
  gateActive = false;
  document.getElementById('justLooking').hidden = true;
  try { sessionStorage.setItem('meadowEntered', '1'); } catch {}
  document.documentElement.classList.remove('gate-open');
}

if (document.body.hasAttribute('data-gate') && !hasEntered()) {
  openGate();
}
