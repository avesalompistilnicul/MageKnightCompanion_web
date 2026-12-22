/* Fame and Reputation tracker: a strip under the top bar on every game screen, plus the full board as a popup.
   Data: g.track[i] = { fame, rep, bonus } per player (rep is the space, -7 to +7). Never rolled back by the flow's Back button.
         g.lvDone[i] = level already handled; it follows the flow, so Back brings a pending level up back. */
const FAME_ROWS = [0, 3, 8, 15, 24, 35, 48, 63, 80, 99]; // first space of each Level's row
const FAME_END = 119;
const REP_MODS = ['✕', '-5', '-3', '-2', '-1', '-1', '0', '0', '0', '+1', '+1', '+2', '+2', '+3', '+5'];
const REP_COLORS = ['#c4200f', '#dd4a1a', '#e96a22', '#ee8a2a', '#f1a02c', '#f3b52d', '#f6cb2c', '#fadb2a', '#f8de45', '#f6e063', '#f5e47f', '#f4e898', '#f4ecb2', '#f3efcb', '#f4f1e2'];
const REP_REASONS = [['Assault', -1], ['Plunder a Village', -1], ['Burn a Monastery', -3], ['Orc Marauders beaten', 1], ['Draconum beaten', 2]];
const signed = n => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n);
const modText = m => m.replace('-', '−');

function levelOf(fame) { let l = 1; FAME_ROWS.forEach((f, i) => { if (fame >= f) l = i + 1; }); return l; }
function fameSpace(fame) { return fame % (FAME_END + 1); } // past 119 the Shield continues on the first row
function isNewTrack(g, i) { return !!g.trackNew && g.trackNew.includes(i); }
function crossBonus(g) { const s = scen(g); return !!(s.blitz || s.relic); }

function ensureTrack(g) {
  if (!g.track) {
    const s = scen(g);
    g.track = g.players.map(() => ({ fame: s.relic ? 9 : s.blitz ? 1 : 0, rep: s.blitz ? 2 : 0, bonus: 0 }));
    g.trackLog = [];
    if (g.phase !== 'setup') g.trackNew = g.players.map((p, i) => i); // saved before the tracker existed: the player still has to enter the real values
  }
  if (!g.lvDone) g.lvDone = g.track.map(t => levelOf(t.fame));
}
/* Whose numbers show: the player whose turn it is, unless someone else was tapped on this screen. */
let trackPick = null;
function trackKey(g) { return [g.id, g.round, g.phase, g.turnIdx].join('|'); }
function trackIdx(g) {
  if (trackPick && trackPick.key === trackKey(g)) return trackPick.i;
  if (g.phase === 'turns' && g.order.length) {
    const id = g.order[g.turnIdx % g.order.length], i = g.players.findIndex(p => 'p:' + p.name === id);
    if (i >= 0) return i;
  }
  return 0;
}
function pickTrack(g, i) { trackPick = { key: trackKey(g), i }; }

function setTrack(g, i, fame, rep, claim) {
  const t = g.track[i], was = levelOf(t.fame);
  fame = Math.max(0, Math.min(2 * FAME_END + 1, fame)); rep = Math.max(-7, Math.min(7, rep));
  if (fame === t.fame && rep === t.rep) return;
  g.trackLog.push([i, t.fame, t.rep, t.bonus, g.lvDone[i]]); if (g.trackLog.length > 30) g.trackLog.shift();
  t.fame = fame; t.rep = rep;
  const now = levelOf(fame);
  const playing = g.phase === 'turns' && !isNewTrack(g, i);
  if (!playing) g.lvDone[i] = now; // setup and corrections between turns: no level up to resolve
  else g.lvDone[i] = Math.min(g.lvDone[i], now);
  if (claim) t.bonus = Math.max(0, t.bonus - 1);
  if (playing && crossBonus(g)) t.bonus = Math.max(0, t.bonus + now - was);
}
function undoTrack(g) {
  const u = g.trackLog.pop(); if (!u) return;
  const [i, fame, rep, bonus, lv] = u;
  g.track[i] = { fame, rep, bonus }; g.lvDone[i] = lv; pickTrack(g, i);
}
/* End of a player's turn: their level ups have been processed. */
function settleLevels(g) {
  ensureTrack(g);
  const id = g.order[g.turnIdx % g.order.length], i = g.players.findIndex(p => 'p:' + p.name === id);
  if (i < 0) return;
  g.lvDone[i] = levelOf(g.track[i].fame);
  if (g.trackNew) g.trackNew = g.trackNew.filter(k => k !== i);
}

function shieldImg(p, cls) { return '<img class="' + (cls || 'sh') + '" alt="" src="assets/c/shield' + (p.hero ? '-' + p.hero : '') + '.webp">'; }
function trackTabs(g, sel) {
  if (g.players.length < 2) return '';
  return '<div class="tk-tabs" role="group" aria-label="Player">' + g.players.map((p, i) =>
    '<button data-tksel="' + i + '" aria-pressed="' + (i === sel) + '"' + (i === sel ? ' class="on"' : '') + '>' + shieldImg(p) + '<span>' + esc(p.name) + '</span><b>' + g.track[i].fame + '</b><i>' + signed(g.track[i].rep) + '</i></button>').join('') + '</div>';
}
function levelLine(fame) {
  const l = levelOf(fame);
  return 'Level ' + l + (l < 10 ? ' · ' + (FAME_ROWS[l] - fame) + ' to Level ' + (l + 1) : ' · top Level');
}
function repLine(rep) {
  const m = REP_MODS[rep + 7];
  return m === '✕' ? 'Cannot interact' : m === '0' ? 'No Influence change' : 'Influence ' + modText(m);
}
function pendingLevels(g, i) {
  const out = []; if (g.phase === 'over') return out; // no level ups from final scoring
  for (let l = g.lvDone[i] + 1; l <= levelOf(g.track[i].fame); l++) out.push(l);
  return out;
}
function trackStrip(g) {
  ensureTrack(g);
  const i = trackIdx(g), t = g.track[i], p = g.players[i], up = pendingLevels(g, i);
  const l = levelOf(t.fame), from = FAME_ROWS[l - 1], to = l < 10 ? FAME_ROWS[l] : FAME_END + 1;
  const pct = Math.min(100, (t.fame - from) / (to - from) * 100);
  return '<section class="tk" aria-label="Fame and Reputation">' + trackTabs(g, i) + '<div class="tk-row">' +
    '<div class="tk-mod"><button class="tk-b" data-tk="f-1" aria-label="Fame minus 1"' + (t.fame <= 0 ? ' disabled' : '') + '>−</button>' +
    '<button class="tk-face" data-act="trackboard" aria-label="Fame ' + t.fame + ', ' + levelLine(t.fame) + '. Open the board"><span class="tk-top"><img alt="" src="assets/icons/fame.png"><em>Fame</em><strong>' + t.fame + '</strong></span><span class="tk-prog"><i style="width:' + pct + '%"></i></span><small>' + levelLine(t.fame) + '</small></button>' +
    '<button class="tk-b" data-tk="f1" aria-label="Fame plus 1">+</button></div>' +
    '<div class="tk-mod"><button class="tk-b" data-tk="r-1" aria-label="Reputation minus 1"' + (t.rep <= -7 ? ' disabled' : '') + '>−</button>' +
    '<button class="tk-face" data-act="trackboard" aria-label="Reputation ' + signed(t.rep) + ', ' + repLine(t.rep) + '. Open the board"><span class="tk-top"><em>Reputation</em><strong>' + signed(t.rep) + '</strong></span><span class="tk-mini">' +
    REP_COLORS.map((c, k) => '<i style="background:' + c + '">' + (k === t.rep + 7 ? shieldImg(p) : '') + '</i>').join('') + '</span><small>' + repLine(t.rep) + '</small></button>' +
    '<button class="tk-b" data-tk="r1" aria-label="Reputation plus 1"' + (t.rep >= 7 ? ' disabled' : '') + '>+</button></div></div>' +
    (isNewTrack(g, i) && g.phase !== 'over' ? '<div class="tk-up"><button data-act="trackboard">Game already under way: set your current Fame and Reputation</button></div>' : '') +
    (up.length || t.bonus ? '<div class="tk-up">' +
      (t.bonus ? '<button data-tk="bonus">Line crossed: add ' + t.bonus + ' extra Fame</button>' : '') +
      (up.length ? '<button data-term="level-up"><img alt="" src="assets/icons/' + (up[0] % 2 ? 'command' : 'levelup') + '.png">Level ' + up.join(' and ') + ' reached: level up at the end of this turn</button>' : '') + '</div>' : '') + '</section>';
}

function trackBoard(g) {
  ensureTrack(g);
  const i = trackIdx(g), t = g.track[i];
  const on = (test) => { const h = g.players.map((p, k) => test(g.track[k]) ? shieldImg(p) : '').join(''); return h && '<span class="tb-sh">' + h + '</span>'; };
  const rep = REP_MODS.map((m, k) => '<button data-tkrep="' + (k - 7) + '" style="background:' + REP_COLORS[k] + '"' + (k === t.rep + 7 ? ' class="on" aria-current="true"' : '') + ' aria-label="Reputation ' + signed(k - 7) + ', ' + repLine(k - 7) + '"><span>' + modText(m) + '</span>' + on(x => x.rep === k - 7) + '</button>').join('');
  const rows = FAME_ROWS.map((f, r) => {
    const end = r < 9 ? FAME_ROWS[r + 1] - 1 : FAME_END; let c = '';
    for (let n = f; n <= end; n++) c += '<button data-tkfame="' + n + '"' + (fameSpace(t.fame) === n ? ' class="on" aria-current="true"' : '') + ' aria-label="Fame ' + n + '"><span>' + n + '</span>' + on(x => fameSpace(x.fame) === n) + '</button>';
    const ic = r === 0 ? '' : '<img alt="' + (r % 2 ? 'Skill and Advanced Action' : 'Level token and Command token') + '" src="assets/icons/' + (r % 2 ? 'levelup' : 'command') + '.png">';
    return '<div class="tb-row"><div class="tb-lv">' + (r + 1) + ic + '</div><div class="tb-cells">' + c + '</div></div>';
  }).join('');
  return '<div class="modal tb" role="dialog" aria-modal="true" aria-label="Fame and Reputation board"><div class="head"><h2>Fame and Reputation</h2><button class="chip" data-act="trackundo"' + (g.trackLog.length ? '' : ' disabled') + '>Undo</button><button class="x" data-act="close" aria-label="Close">✕</button></div>' +
    trackTabs(g, i) +
    '<div class="tb-h"><h3>Reputation ' + signed(t.rep) + '</h3><span>' + repLine(t.rep) + '. Tap a space to move the Shield.</span></div><div class="tb-rep">' + rep + '</div>' +
    '<div class="tb-q">' + REP_REASONS.map(([n, d]) => '<button class="chip" data-tk="r' + d + '">' + n + ' <b>' + signed(d) + '</b></button>').join('') + '</div>' +
    '<div class="tb-h"><h3>Fame ' + t.fame + '</h3><span>' + levelLine(t.fame) + '.</span></div>' +
    '<div class="tb-q">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(d => '<button class="chip" data-tk="f' + d + '" aria-label="Add ' + d + ' Fame">+' + d + '</button>').join('') + '</div><div class="tb-fame">' + rows + '</div></div>';
}
/* Returns true when the tapped button belonged to the tracker. */
function trackClick(g, d) {
  if (!g || !g.track) return false;
  const i = trackIdx(g), t = g.track[i];
  if (d.tksel) pickTrack(g, +d.tksel);
  else if (d.tkfame) setTrack(g, i, +d.tkfame, t.rep);
  else if (d.tkrep) setTrack(g, i, t.fame, +d.tkrep);
  else if (d.tk === 'bonus') { const n = t.bonus; for (let k = 0; k < n; k++) setTrack(g, i, t.fame + 1, t.rep, true); }
  else if (d.tk) d.tk[0] === 'f' ? setTrack(g, i, t.fame + +d.tk.slice(1), t.rep) : setTrack(g, i, t.fame, t.rep + +d.tk.slice(1));
  else if (d.act === 'trackundo') undoTrack(g);
  else return false;
  return true;
}
