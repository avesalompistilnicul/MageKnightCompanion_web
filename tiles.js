/* Tile randomizer: shuffles the Tile deck in the app, so the real tiles stay sorted in the box and never rub together.
   Data: g.tiles = { green, brown: tiles still in the stack, next one first; spareG, spareB: tiles left out of the game, shuffled;
                     out: revealed tiles in order; src: 'net' | 'device' }.
   A tile is 'g7' (Countryside 7), 'b3' (Core 3) or 'bV' (Volkare's Camp). Never rolled back by the flow's Back button. */
const TILE_SITES = {
  g1: 'orcs glade village', g2: 'orcs glade village mine', g3: 'keep village mine', g4: 'orcs magetower village', g5: 'monastery orcs glade mine',
  g6: 'mine orcs monsterden', g7: 'orcs monastery glade dungeon', g8: 'glade ruins orcs village', g9: 'dungeon keep magetower', g10: 'monsterden keep ruins', g11: 'ruins magetower orcs',
  g12: 'refugee-camp orcs monastery maze walls', g13: 'orcs magetower glade mine walls', g14: 'keep mine maze village walls',
  b1: 'tomb monastery spawning', b2: 'ruins mine magetower draconum', b3: 'ruins tomb magetower mine', b4: 'mine draconum keep ruins',
  b5: 'city glade village orcs', b6: 'city monastery draconum', b7: 'city spawning keep draconum', b8: 'city ruins mine draconum',
  b9: 'maze magetower draconum refugee-camp walls', b10: 'mine keep maze orcs', bV: 'volkare orcs draconum village walls'
};
const CITY_TILE = { green: 'b5', blue: 'b6', white: 'b7', red: 'b8' };
const CITY_NAMES = { b5: 'Green City', b6: 'Blue City', b7: 'White City', b8: 'Red City' };
const tileHas = (t, site) => TILE_SITES[t].split(' ').includes(site);
const isCity = t => t in CITY_NAMES || t === 'bV';
const tileName = t => t === 'bV' ? 'Volkare’s Camp' : (t[0] === 'g' ? 'Countryside ' : 'Core ') + t.slice(1);
const tileImg = t => 'wedge-demo/img/' + (t[0] === 'g' ? 'green-' : 'brown-') + (t === 'bV' ? 'camp' : t.slice(1)) + '.webp';

/* What a scenario asks for beyond the tile counts. all: Countryside tiles with this site all stay in; glades: exactly this many tiles
   with a Magical Glade; green/core: fixed tiles; coreAll: Core tiles that must be in; coreNot: site a Core tile must have;
   city: fixed city tiles; cityLast: the city is at the bottom; fixedMap: positions are predefined, so the player picks the stack. */
const TILE_RULES = {
  'first-recon': { sorted: true },
  mines: { all: 'mine', coreNeeds: 'mine', city: ['red'] },
  druid: { all: 'glade', city: ['green'] },
  'dungeon-lords': { all: 'dungeon', coreAll: ['b1'], city: ['blue'] },
  'conquer-hold': { green: ['g3', 'g4', 'g9', 'g10', 'g11'], core: ['b2', 'b3', 'b4'], city: ['white'], fixedMap: true },
  'volkare-return': { cityLast: true, camp: true }, 'volkare-blitz': { cityLast: true, camp: true }, 'volkare-quest': { fixedMap: true },
  'lad-comp': { glades: n => n + 1, city: ['green', 'red'], sides: true }, 'lad-coop': { glades: n => n + 1, city: ['green', 'red'], sides: true }, 'lad-solo': { glades: () => 3, city: ['green', 'red'], sides: true },
  'rotd-comp': { glades: n => n, city: ['blue', 'green'] }, 'rotd-coop': { glades: n => n + 1, city: ['blue', 'green'] }, 'rotd-solo': { glades: () => 2, city: ['blue', 'green'] },
  'hv-comp': { city: ['white', 'green'] }, 'hv-coop': { city: ['white', 'green'] }, 'hv-solo': { city: ['white', 'green'] }
};
const tileRules = g => TILE_RULES[g.scenario] || {};

/* ---------- randomness ---------- */
/* Bytes from random.org (atmospheric noise) mixed with the device's own secure generator, so the result is never weaker than either.
   Pages on claude.ai may not call other sites, and there may be no internet: then the device generator works alone. */
async function randomBytes(n) {
  const local = crypto.getRandomValues(new Uint8Array(n));
  try {
    const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 4000);
    let text;
    try {
      const r = await fetch('https://www.random.org/integers/?num=' + n + '&min=0&max=255&col=1&base=10&format=plain&rnd=new', { signal: stop.signal, credentials: 'omit', referrerPolicy: 'no-referrer' });
      if (!r.ok) throw new Error('random.org: ' + r.status);
      text = await r.text();
    } finally { clearTimeout(timer); }
    const net = text.trim().split(/\s+/).map(Number);
    if (net.length !== n || net.some(x => !Number.isInteger(x) || x < 0 || x > 255)) throw new Error('random.org: unexpected answer');
    return { bytes: local.map((b, i) => b ^ net[i]), src: 'net' };
  } catch (e) { return { bytes: local, src: 'device' }; }
}
/* pick(k): a whole number from 0 to k-1, every one equally likely (bytes that would favour the low ones are skipped). */
function picker(bytes) {
  let at = 0;
  const next = () => at < bytes.length ? bytes[at++] : crypto.getRandomValues(new Uint8Array(1))[0];
  return k => { const top = 256 - 256 % k; let b; do b = next(); while (b >= top); return b % k; };
}
function shuffled(list, pick) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = pick(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/* ---------- the deck ---------- */
function buildTiles(g, pick) {
  const m = scen(g).map(realN(g)), r = tileRules(g), lost = g.boxes.includes('lost');
  const range = (c, a, b) => Array.from({ length: b - a + 1 }, (_, i) => c + (a + i));
  const allG = range('g', 1, lost ? 14 : 11), allB = range('b', 1, 4).concat(lost ? ['b9', 'b10'] : []);
  const mix = l => shuffled(l, pick);
  let green;
  if (r.sorted) green = allG.slice(0, m.countryside);
  else if (r.green) green = mix(r.green);
  else if (r.glades) {
    const k = r.glades(realN(g));
    green = mix(mix(allG.filter(t => tileHas(t, 'glade'))).slice(0, k).concat(mix(allG.filter(t => !tileHas(t, 'glade'))).slice(0, m.countryside - k)));
  } else {
    const must = r.all ? allG.filter(t => tileHas(t, r.all)) : [];
    green = mix(must.concat(mix(allG.filter(t => !must.includes(t)))).slice(0, m.countryside));
  }
  const must = r.core || r.coreAll || [];
  const core = must.concat(mix(allB.filter(t => !must.includes(t) && (!r.coreNeeds || tileHas(t, r.coreNeeds))))).slice(0, m.noncity);
  const fixed = (r.city || []).map(c => CITY_TILE[c]), all = Object.values(CITY_TILE);
  // a fifth city can only be Volkare's Camp (the scenario then needs the Lost Legion)
  const cities = fixed.concat(mix(all.filter(t => !fixed.includes(t)))).concat('bV').slice(0, m.city);
  const brown = r.cityLast ? mix(core).concat(cities) : mix(core.concat(cities));
  return { green, brown, spareG: mix(allG.filter(t => !green.includes(t))), spareB: mix(allB.filter(t => !core.includes(t))), out: [] };
}
/* Which stack the next tile comes from: '' when the stack is empty. */
function nextStack(g) { const t = g.tiles; return t.green.length ? 'green' : t.brown.length ? 'brown' : ''; }
/* The rulebook's way out when the deck is empty: tiles left in the box, Countryside first. */
function spareStack(g) { const t = g.tiles; return nextStack(g) || tileRules(g).fixedMap ? '' : t.spareG.length ? 'spareG' : t.spareB.length ? 'spareB' : ''; }
function drawTile(g, from) {
  const t = g.tiles[from].shift(); if (!t) return;
  g.tiles.out.push({ t, from });
}
function returnTile(g) {
  const l = g.tiles.out.pop(); if (l) g.tiles[l.from].unshift(l.t);
}
/* Life and Death: the Green City cannot be a northern tile, nor the Red City a southern one. Draw the next Core tile, then shuffle the city back in. */
function canSwapCity(g) {
  const l = g.tiles.out[g.tiles.out.length - 1];
  return !!(l && tileRules(g).sides && l.from === 'brown' && ['b5', 'b8'].includes(l.t) && g.tiles.brown.length);
}
function swapCity(g, pick) {
  const l = g.tiles.out.pop();
  drawTile(g, 'brown');
  g.tiles.brown = shuffled(g.tiles.brown.concat(l.t), pick);
}
const startCount = g => tileRules(g).camp ? 2 : scen(g).map(realN(g)).start === 'A' ? 2 : 3;

/* ---------- screens ---------- */
let tilesBusy = false;
function tilesLeft(g) {
  const t = g.tiles, box = (k, name) => '<div class="tl-n ' + k + '"><img alt="" src="wedge-demo/img/back-' + k + '.webp"><span><strong>' + t[k].length + '</strong> ' + name + '</span></div>';
  return '<div class="tl-left" aria-label="Tiles left in the stack">' + box('green', 'Countryside left') + box('brown', 'Core left') + '</div>';
}
function tilesSrc(g) {
  return '<p class="tl-src">' + (g.tiles.src === 'net' ? 'Shuffled with true random numbers from random.org (atmospheric noise).' : 'Shuffled with this device’s secure random generator. random.org could not be reached from here.') + '</p>';
}
/* In the "Build the Tile deck" setup step. */
function tilesSetup(g) {
  if (!g.tiles) return '<div class="tl-box"><h3>No shuffling by hand</h3><p>Let the app shuffle. Keep the real tiles sorted by number, and take out the one the app names each time you explore. They never rub together.</p><button class="big" data-act="tilesbuild"' + (tilesBusy ? ' disabled' : '') + '>' + (tilesBusy ? 'Shuffling…' : 'Shuffle in the app') + '</button></div>';
  return '<div class="tl-box"><h3>The app’s Tile deck is ready</h3>' + tilesLeft(g) + '<p>Leave all the real tiles sorted by number, green and brown apart. Skip the shuffling described above.</p>' + tilesSrc(g) +
    '<div class="row"><button class="chip" data-act="tilesbuild"' + (tilesBusy ? ' disabled' : '') + '>' + (tilesBusy ? 'Shuffling…' : 'Shuffle again') + '</button><button class="chip" data-act="tilesdrop">Use the real tiles instead</button></div></div>';
}
/* In "Lay out the map", in the Movement step and on Volkare's turn. */
function tilesPanel(g, label) {
  if (!g.tiles) return '';
  return '<button class="tl-go" data-act="tiles"><span><b>' + label + '</b><small>' + g.tiles.green.length + ' Countryside and ' + g.tiles.brown.length + ' Core left</small></span></button>';
}
function tilesBarBtn(g) {
  return g && g.tiles && g.phase !== 'over' ? '<button data-act="tiles" aria-label="Map tiles: ' + g.tiles.green.length + ' Countryside and ' + g.tiles.brown.length + ' Core left">Tiles <span class="tl-c g">' + g.tiles.green.length + '</span><span class="tl-c b">' + g.tiles.brown.length + '</span></button>' : '';
}
function tilesModal(g) {
  const t = g.tiles, last = t.out[t.out.length - 1], next = nextStack(g), spare = spareStack(g), fixedMap = tileRules(g).fixedMap, setup = g.phase === 'setup';
  let h = '<div class="modal tl" role="dialog" aria-modal="true" aria-label="Map tiles"><div class="head"><h2>Map tiles</h2><button class="x" data-act="close" aria-label="Close">✕</button></div>' + tilesLeft(g);
  if (last) h += '<div class="tl-cur"><img alt="Picture of the tile" src="' + tileImg(last.t) + '"><div><small>Take this tile</small><h3>' + tileName(last.t) + '</h3>' + (CITY_NAMES[last.t] ? '<b>' + CITY_NAMES[last.t] + '</b>' : '') +
    '<p>On it: ' + TILE_SITES[last.t].split(' ').map(s => '<button class="term" data-term="' + s + '">' + TERMS[s].t + '</button>').join(', ') + '.</p></div></div>';
  const btn = (from, label, alt) => '<button class="big' + (alt ? ' alt' : '') + '" data-tdraw="' + from + '">' + label + '</button>';
  const startLeft = startCount(g) - t.out.length;
  if (setup && startLeft > 0) h += '<p>' + (tileRules(g).camp ? 'Volkare’s Camp is the leftmost starting tile. ' : '') + 'Reveal <b>' + startLeft + '</b> starting tile' + (startLeft > 1 ? 's' : '') + '.</p>';
  else if (setup) h += '<p>The starting tiles are out. The rest are for exploring.</p>';
  if (fixedMap) h += '<p>The map is predefined: pick the stack that matches the position you explore.</p><div class="row">' + (t.green.length ? btn('green', 'Reveal a Countryside tile') : '') + (t.brown.length ? btn('brown', 'Reveal a Core tile') : '') + (next ? '' : '<b>All tiles are revealed.</b>') + '</div>';
  else if (next) h += '<p>Next in the stack: <b>' + (next === 'green' ? 'Countryside' : 'Core') + '</b>.' + (setup ? '' : ' Say which position you explore before you reveal it. ' + (next === 'green' ? 'It must touch two tiles, or a tile that touches two others.' : 'It must touch at least two tiles' + (/^Wedge(?!, no)/.test(scen(g).map(realN(g)).shape) ? ', off the coastline lanes.' : '.'))) + '</p><div class="row">' + btn(next, last ? 'Reveal the next tile' : 'Reveal a tile') + '</div>';
  else if (spare) h += '<p><b>The Tile deck is empty.</b> You may explore with a random tile left out of the game (Countryside first, then non-city Core). It must touch at least <b>three</b> tiles.</p><div class="row">' + btn(spare, 'Reveal a left-out tile', true) + '</div>';
  else h += '<p><b>No tiles left.</b> Nothing more can be explored.</p>';
  if (canSwapCity(g)) h += '<div class="note">The Green City cannot be a northern tile, and the Red City cannot be a southern one. If that is the case here, draw the next Core tile; this one is shuffled back in.<br><button class="chip" data-act="tilesswap">Not allowed here: draw the next one</button></div>';
  if (t.out.length) h += '<div class="tl-out"><div class="row"><h3>Revealed</h3><span class="sp"></span><button class="chip" data-act="tilesback">Put the last one back</button></div><div class="tl-th">' + t.out.map(o => '<figure><img alt="" src="' + tileImg(o.t) + '"><figcaption>' + tileName(o.t) + '</figcaption></figure>').join('') + '</div></div>';
  return h + tilesSrc(g) + '<div class="refs">' + '<button class="ref" data-ref="' + esc(JSON.stringify(['core', 7, 'During movement, you can reveal new map tiles'])) + '">' + DOCS.core.short + ' p.7</button></div></div>';
}
