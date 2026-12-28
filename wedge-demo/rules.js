// Wedge map placement rules (core rulebook p. 7 "Movement" 5a, 5e and p. 14 "Wedge Map").
// Tile positions are [i, j]: i steps along the left coastline, j steps along the right one.
// The starting tile is [0, 0]. Used by the walkthrough, the try-it board and check.js.
const WEDGE = (() => {
  const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1], [1, -1], [-1, 1]];
  const key = p => p[0] + ',' + p[1];
  const near = p => DIRS.map(d => [p[0] + d[0], p[1] + d[1]]);
  // map: Map of key -> 'start' | 'green' | 'brown'
  const touching = (map, p) => near(p).filter(q => map.has(key(q)));
  function judge(map, p, type) {
    const t = touching(map, p);
    const r = { p, type, touch: t, hub: null, hubTouch: [], behind: p[0] < 0 || p[1] < 0, lane: '' };
    if (!r.behind) r.lane = p[1] === 0 ? 'left' : p[0] === 0 ? 'right' : '';
    // a touched tile that itself borders at least two tiles already on the map
    for (const q of t) {
      const h = touching(map, q);
      if (h.length >= 2) { r.hub = q; r.hubTouch = h; break; }
    }
    if (map.has(key(p))) r.why = 'taken';
    else if (!t.length) r.why = 'apart';
    else if (r.behind) r.why = 'coast';
    else if (type === 'brown') r.why = r.lane ? 'lane' : t.length < 2 ? 'one' : '';
    else r.why = t.length >= 2 || r.hub ? '' : 'string';
    r.ok = !r.why;
    r.way = r.ok ? (t.length >= 2 ? 1 : 2) : 0;
    return r;
  }
  return { key, near, touching, judge };
})();
if (typeof module !== 'undefined') module.exports = WEDGE;
