// The walkthrough. Each try is judged by rules.js while it plays; `ok` and `n` (tiles touched) are what the text claims,
// and check.js fails if the two ever differ.
const CREF = 'Core rulebook p. 7, Movement 5', WREF = 'Core rulebook p. 14, Wedge Map';
const STEPS = [
  { ph: 0, t: 'The start of a Wedge map',
    body: `<p>Put the starting tile <b>A</b> side up, then reveal <b>two</b> Countryside tiles next to it.</p>
<p>The Tile deck has green-backed <b>Countryside</b> tiles on top and brown-backed <b>Core</b> tiles underneath, so the green ones always come out first.</p>
<p>Only the colour of the back decides where a tile may go, so each tile here keeps a <b>green</b> or <b>brown</b> rim once it is face up.</p>`,
    ref: 'Core rulebook p. 3 and p. 14', deal: [[1, 0], [0, 1]], plays: [] },
  { ph: 0, t: 'Nothing goes behind the coastline', coast: 1,
    body: `<p>Imagine the coastline on the starting tile running on forever along both sides. That is the wedge.</p>
<p><b>Illegal:</b> this position touches two tiles, but it is out at sea. No tile of either colour may go there.</p>`,
    ref: CREF + 'a', plays: [{ p: [1, -1], c: 'green', n: 2, ok: false }] },
  { ph: 1, t: 'Countryside: touch two tiles', coast: 1,
    body: `<p>A green tile has two ways to be legal. The first: it touches <b>at least two</b> tiles already on the map.</p>
<p><b>Legal:</b> this one touches both tiles from setup.</p>`,
    ref: CREF + 'e', plays: [{ p: [1, 1], c: 'green', n: 2, ok: true }] },
  { ph: 1, t: 'Countryside: or touch one that borders two', coast: 1,
    body: `<p>The second way: it touches only one tile, but <b>that tile borders at least two others</b>.</p>
<p><b>Legal:</b> the new tile touches one tile (gold). The gold tile already borders two more (blue).</p>`,
    ref: CREF + 'e', plays: [{ p: [2, 1], c: 'green', n: 1, ok: true }] },
  { ph: 1, t: 'Countryside: no long strings', coast: 1,
    body: `<p><b>Illegal:</b> this position touches only the tile just placed, and that tile borders only <b>one</b> other. Neither way works.</p>
<p>This is what stops players building a thin line of tiles into the distance.</p>`,
    ref: CREF + 'e', plays: [{ p: [2, 2], c: 'green', n: 1, ok: false }] },
  { ph: 1, t: 'Countryside may follow the coast', coast: 1, lanes: 1,
    body: `<p>The leftmost and rightmost lanes of tiles are the coastline lanes. Green tiles <b>may</b> go there.</p>
<p><b>Legal, twice:</b> one tile on each coastline lane. Both touch at least two tiles.</p>`,
    ref: CREF + 'e, and p. 14, Wedge Map', plays: [{ p: [2, 0], c: 'green', n: 3, ok: true }, { p: [0, 2], c: 'green', n: 2, ok: true }] },
  { ph: 2, t: 'Core: never on the coastline', coast: 1, lanes: 1,
    body: `<p>The green tiles have run out, so the next one is brown. On a Wedge map, Core tiles <b>cannot be added to the leftmost or rightmost lane</b>.</p>
<p><b>Illegal:</b> this position touches two tiles, but it is on the left coastline lane. A green tile could go here.</p>
<p>The rule keeps the Cities close to one another.</p>`,
    ref: WREF, plays: [{ p: [3, 0], c: 'brown', n: 2, ok: false }] },
  { ph: 2, t: 'Core: one tile is never enough', coast: 1, lanes: 1,
    body: `<p>Core tiles have only one way to be legal: they must touch <b>at least two</b> tiles.</p>
<p><b>Illegal:</b> this position touches just one. That tile borders two others, which would do for a green tile but not for a brown one.</p>`,
    ref: CREF + 'e', plays: [{ p: [2, 2], c: 'brown', n: 1, ok: false }] },
  { ph: 2, t: 'Core: inland, touching two or more', coast: 1, lanes: 1,
    body: `<p><b>Legal:</b> this position is off both coastline lanes and touches three tiles.</p>`,
    ref: CREF + 'e, and p. 14, Wedge Map', plays: [{ p: [1, 2], c: 'brown', n: 3, ok: true }] },
  { ph: 2, t: 'The map changes what is legal', coast: 1, lanes: 1,
    body: `<p><b>Legal now:</b> the position refused two steps ago touches two tiles, because the last Core tile is beside it.</p>
<p><b>Still illegal:</b> the right coastline lane. It touches two tiles, but brown tiles never go there.</p>`,
    ref: CREF + 'e, and p. 14, Wedge Map', plays: [{ p: [2, 2], c: 'brown', n: 2, ok: true }, { p: [0, 3], c: 'brown', n: 2, ok: false }] },
  { ph: 3, t: 'Try it yourself', coast: 1, lanes: 1, free: 1,
    body: `<p>Pick a colour, then tap any circle on the map. You will see whether the tile may go there, and why.</p>`,
    more: `<p>In a real game:</p><ul><li>Your Hero must stand next to the position, and revealing costs <b>2 Move points</b>.</li>
<li>If two positions are possible, say which one before you reveal the tile.</li>
<li>Tiles keep the same orientation as the starting tile.</li>
<li>If the Tile deck is empty, you may use a tile left out at setup, but it must touch <b>at least three</b> tiles.</li>
<li>In First Reconnaissance, Core tiles may also go on the coastline lanes.</li></ul>`,
    ref: CREF + ', and p. 14, Wedge Map', plays: [] }
];
if (typeof module !== 'undefined') module.exports = STEPS;
