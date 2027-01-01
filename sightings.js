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


// compiles individual visitor object data into dynamic html markup for the gallery grid
function cardHTML(card) {
  const details = insects[card.insect] || insects.ladybug;

  const nickname = card.name || random(details.nicknames);
  const insectName = card.insectName || details.names[0];

  const date = new Date(card.createdAt || Date.now())
    .toLocaleDateString('en-IE', {
      day: '2-digit',
      month: '2-digit',
      year: '2-digit'
    });

  const insectLabel = card.insect || 'ladybug';
  const color = (colours.includes(card.color) || displayOnlyColours.includes(card.color)) ? card.color : details.color;

  return `
    <article class="vcard" data-color="${escapeHtml(color)}">
    
      <div class="face">
        <span class="dots" data-insect="${escapeHtml(insectLabel)}" aria-hidden="true"></span>
        <h3>Meghan's Meadow</h3>

        <p class="lbl">Little visitor</p>
        <p class="val">${escapeHtml(nickname)}</p>

        <p class="lbl">${escapeHtml(insectLabel)} · ${escapeHtml(insectName)}</p>
        <p class="val">${date}</p>

        <p class="no">${card.number ? 'NO. ' + escapeHtml(card.number) : ''}</p>

        <span class="x">X</span>
        <div class="sigline"></div>

        <div class="sig">
          <svg viewBox="0 0 1 1" preserveAspectRatio="none">
            ${strokesToSvg(card.strokes)}
          </svg>
        </div>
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


// asynchronous function to fetch all saved sightings from the backend api and render them
async function loadCards() {

  if (!gallery) return;

  try {
    const res = await fetch(API + '/api/sightings');

    if (!res.ok) {
      throw new Error('Could not load sightings');
    }

    const data = await res.json();
    const items = data.items || [];

    gallery.innerHTML = items.map(cardHTML).join('');
    empty.hidden = items.length > 0;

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
    empty.textContent = 'Could not load the log right now.';
    empty.hidden = false;
  }
}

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

    if (gallery && data) gallery.insertAdjacentHTML('afterbegin', cardHTML(data));
    if (empty) empty.hidden = true;

    editor.classList.remove('open');
    if (gateActive) leaveGate();
    if (!data) await loadCards();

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


// mouse movement tilt and glow effect for visitor gallery cards
document.addEventListener('mousemove', (event) => {
  const card = event.target.closest('.vcard');
  if (!card) return;

  const rect = card.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;

  const xc = ((x / rect.width) * 100).toFixed(2);
  const yc = ((y / rect.height) * 100).toFixed(2);
  card.style.setProperty('--mx', `${xc}%`);
  card.style.setProperty('--my', `${yc}%`);

  
  const centerX = rect.width / 2;
  const centerY = rect.height / 2;
  const rotateX = ((y - centerY) / centerY) * -6;
  const rotateY = ((x - centerX) / centerX) * 6;

  card.style.transform = `perspective(800px) rotateX(${rotateX.toFixed(1)}deg) rotateY(${rotateY.toFixed(1)}deg) translateY(-4px)`;
});

document.addEventListener('mouseout', (event) => {
  const card = event.target.closest('.vcard');
  if (!card) return;
  
  if (!card.contains(event.relatedTarget)) {
    card.style.transform = '';
  }
});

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
  editor.querySelector('.editor-sub').textContent = 'Sign the visitor log to enter the meadow.';
  document.getElementById('save').textContent = 'Sign & enter →';
  document.documentElement.classList.add('gate-open');
}

function leaveGate() {
  gateActive = false;
  try { sessionStorage.setItem('meadowEntered', '1'); } catch {}
  document.documentElement.classList.remove('gate-open');

  // the log is on this page too, so put the editor back to normal for "sign the log"
  const back = document.getElementById('back');
  back.hidden = false;
  back.textContent = '← Back';
  editor.querySelector('.editor-sub').textContent = 'Every visitor belongs in the meadow.';
  document.getElementById('save').textContent = 'Save to the meadow →';
}

// links straight to a section (index.html#about) skip the gate, like the old pages did
if (document.body.hasAttribute('data-gate') && !hasEntered() && !location.hash) {
  openGate();
}
