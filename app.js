/* Mage Knight Companion: app logic. A guide, not a bookkeeper: it only remembers where you are in the flow,
   plus Fame and Reputation (tracker.js). */
{
const KEY = 'mkc.state.v1';
const app = document.getElementById('app');
let S = { screen: 'home', game: null, history: [], draft: null, logForm: null };
let overlay = null; // {type:'term', id} | {type:'viewer', doc, page, q} | {type:'menu'} | {type:'confirm', ...}

/* ---------- persistence ---------- */
function load() {
  try { const v = JSON.parse(localStorage.getItem(KEY)); if (v) S = Object.assign(S, v); } catch (e) {}
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
}
window.claude?.hot?.snapshot?.(() => S);
function boot(d) { if (d && d.screen) S = Object.assign(S, d); else load(); render(); }

/* ---------- markup ---------- */
let linked = new Set();
function autolink(text) {
  if (typeof AUTOLINK === 'undefined') return text;
  return text.split(/(\[\[[^\]]*\]\]|\{\{[^}]*\}\}|<[^>]*>|__TERRAIN__)/).map((part, i) => {
    if (i % 2) return part;
    for (const [re, id] of AUTOLINK) {
      if (linked.has(id) || !TERMS[id]) continue;
      const m = part.match(re); if (!m) continue;
      linked.add(id);
      part = part.slice(0, m.index) + '[[' + id + '|' + m[0] + ']]' + part.slice(m.index + m[0].length);
    }
    return part;
  }).join('');
}
function md(text, g, noAuto) {
  if (!text) return '';
  let t = String(text);
  for (const m of t.matchAll(/\[\[([a-z0-9-]+)/g)) linked.add(m[1]);
  if (!noAuto) t = autolink(t);
  return t
    .replace(/__TERRAIN__/g, terrainTable(g))
    .replace(/\[\[([a-z0-9-]+)(?:\|([^\]]+))?\]\]/g, (m, id, label) => {
      const t = TERMS[id]; if (!t) return label || id;
      return '<button class="term" data-term="' + id + '">' + (label || t.t) + '</button>';
    })
    .replace(/\{\{([a-z0-9-]+)\}\}/g, (m, ic) => '<img class="ic" alt="" src="assets/icons/' + ic + '.png">');
}
function terrainTable(g) {
  const night = g && g.round ? isNight(g) : null;
  return '<table class="terr"><tr><th>Terrain</th><th>Day</th><th>Night</th></tr>' +
    TERRAIN.map(r => '<tr><td><span class="tn">' + (r.hex || []).map(h => '<img class="hx" alt="" src="assets/hex/' + h + '.webp">').join('') + '<span>' + r.t + '</span></span></td><td class="' + (night === false ? 'now' : '') + '">' + r.day + '</td><td class="' + (night === true ? 'now' : '') + '">' + r.night + '</td></tr>').join('') +
    '</table>';
}
function refBtns(refs) {
  return (refs || []).filter(Boolean).map(r => '<button class="ref" data-ref="' + esc(JSON.stringify(r)) + '">' + DOCS[r[0]].short + ' p.' + r[1] + '</button>').join('');
}
/* Bullets only for sub-items: a list introduced by a heading or by a sentence ending in ':'.
   Otherwise the items are steps at the same level as the body and show as plain lines.
   An item starting with '> ' is a sub-item of the item before it. */
function stepList(st, g) {
  const lead = (st.body || '').replace(/<[^>]*>/g, '').trim();
  const bullets = typeof st.sub === 'boolean' ? st.sub : !!st.listTitle || /:$/.test(lead);
  const groups = [];
  st.list.forEach(x => { const sub = /^> /.test(x); if (sub && groups.length) groups[groups.length - 1].subs.push(x.slice(2)); else groups.push({ x: sub ? x.slice(2) : x, subs: [] }); });
  const subs = gr => gr.subs.length ? '<ul>' + gr.subs.map(y => '<li>' + md(y, g) + '</li>').join('') + '</ul>' : '';
  return bullets ? '<ul>' + groups.map(gr => '<li>' + md(gr.x, g) + subs(gr) + '</li>').join('') + '</ul>'
    : '<div class="lines">' + groups.map(gr => '<p>' + md(gr.x, g) + '</p>' + subs(gr)).join('') + '</div>';
}
function stepCard(st, g) {
  const art = st.art ? '<div class="art' + (st.art === 'logo' ? ' logo' : '') + '" style="--img:url(assets/art/' + st.art + '.jpg)"><img src="assets/art/' + st.art + '.jpg" alt=""></div>' : '';
  const icon = st.icon ? '<img alt="" src="assets/icons/' + st.icon + '.png">' : '';
  return '<article class="card">' + art + '<div class="body"><div class="head">' + icon + '<div><h2>' + md(st.title, g, true) + '</h2>' + (st.sub ? '<div class="sub">' + st.sub + '</div>' : '') + '</div></div>' +
    (st.body ? '<div>' + md(st.body, g) + '</div>' : '') +
    (st.pics && st.pics.length ? picsHtml(st.pics) : '') +
    (st.list ? (st.listTitle ? '<div class="lt">' + st.listTitle + '</div>' : '') + stepList(st, g) : '') +
    (st.note ? '<div class="note">' + md(st.note, g) + '</div>' : '') +
    (st.tiles === 'build' ? tilesSetup(g) : st.tiles === 'start' && g.tiles ? '<div style="margin-top:14px">' + tilesPanel(g, 'Reveal the starting tiles') + '</div>' : '') +
    '<div class="refs">' + refBtns(st.refs) + '</div></div></article>';
}

/* ---------- top bar ---------- */
function bar(title, sub, extra) {
  return '<div class="bar"><button data-go="home" aria-label="Home">⌂</button><div class="ttl">' + title + (sub ? '<small>' + sub + '</small>' : '') + '</div>' +
    (extra || '') + (S.screen === 'game' ? tilesBarBtn(S.game) : '') + '<button data-act="glossary">Terms</button><button data-act="books">Rules</button>' +
    (S.game && S.game.phase && S.game.phase !== 'over' ? '<button data-act="endgame">End game</button>' : '') + '</div>';
}
function gameSub(g) {
  const s = scen(g);
  if (g.phase === 'setup') return 'Setup';
  return 'Round ' + g.round + ' of ' + s.rounds(realN(g)) + ' · ' + (isNight(g) ? 'Night' : 'Day');
}

/* ---------- screens ---------- */
function render() {
  linked = new Set();
  const fn = { home: vHome, new: vNew, game: vGame, log: vLog, history: vHistory, glossary: vGlossary }[S.screen] || vHome;
  app.innerHTML = fn();
  renderOverlay();
  save();
}

function vHome() {
  const g = S.game, live = g && g.phase !== 'over';
  return '<main><div class="hero"><img class="logo" src="assets/art/logo.jpg" alt="Mage Knight Ultimate Edition">' +
    '<div class="cta"><button class="big" data-act="newgame">New game</button>' +
    (live ? '<button class="big alt" data-go="game">Continue: ' + esc(scen(g).name) + '</button>' : '') +
    '<button class="big alt" data-act="logpast">Log a game</button></div></div>' +
    '<div class="grid2">' +
    '<div class="tile"><h3>Rulebooks</h3><p>All rulebooks are bundled. Tap any “📖 p.” button in a step to open the page with the rule highlighted.</p><div class="row">' +
    Object.keys(DOCS).map(d => '<button class="chip" data-ref="' + esc(JSON.stringify([d, 1, ''])) + '">' + DOCS[d].short + '</button>').join('') + '</div></div>' +
    '<div class="tile"><h3>Terms</h3><p>Mana, crystals, enemy abilities, sites, terrain costs and more, one tap away.</p><button class="chip" data-act="glossary">Open the glossary</button></div>' +
    '<div class="tile"><h3>Game log</h3>' + (S.history.length ? '<p>' + S.history.length + ' game' + (S.history.length > 1 ? 's' : '') + ' logged. Last: ' + esc(S.history[0].scenario) + ', ' + esc(S.history[0].date) + '.</p>' : '<p class="empty">No games logged yet.</p>') + '<button class="chip" data-go="history">Open the game log</button></div>' +
    '</div></main>';
}

/* New game: content, players, scenario */
function newDraft() {
  return { boxes: ['base'], players: [{ name: 'Player 1', hero: '' }], scenario: '', noDummy: false, combatLevel: 'Daring', raceLevel: 'Fair' };
}
function vNew() {
  const d = S.draft || (S.draft = newDraft());
  const n = d.players.length, maxP = d.boxes.includes('lost') ? 5 : 4;
  const heroes = HEROES.filter(h => d.boxes.includes(h.box));
  const avail = SCENARIOS.filter(s => d.boxes.includes(s.box) && s.p.includes(n));
  if (d.scenario && !avail.some(s => s.id === d.scenario)) d.scenario = '';
  const s = SCENARIOS.find(x => x.id === d.scenario);
  let h = bar('New game') + '<main><div class="page"><h1>New game</h1>';
  h += '<div class="sec"><h3>Content</h3><div class="row">' + EXPANSIONS.map(e => '<button class="chip' + (d.boxes.includes(e.id) ? ' on' : '') + '" data-box="' + e.id + '"' + (e.fixed ? ' disabled' : '') + '>' + e.name + '</button>').join('') + '</div><p class="empty">' + EXPANSIONS.filter(e => !e.fixed).map(e => e.name + ': ' + e.note).join(' · ') + '</p></div>';
  h += '<div class="sec"><h3>Players</h3><div class="row">' + [1, 2, 3, 4, 5].filter(k => k <= maxP).map(k => '<button class="chip' + (k === n ? ' on' : '') + '" data-np="' + k + '">' + (k === 1 ? 'Solo' : k + ' players') + '</button>').join('') + '</div>' +
    (n === 5 ? '<p class="empty">Five players uses the Lost Legion “More Players” rules: add 2 Countryside, 1 non-city Core and 1 city tile to the 4-player setup.</p>' : '');
  h += d.players.map((p, i) => '<div class="grid2" style="margin-top:8px"><div><label class="f" for="pn' + i + '">Name</label><input type="text" id="pn' + i + '" data-pname="' + i + '" value="' + esc(p.name) + '"></div><div><label class="f" for="ph' + i + '">Hero</label><select id="ph' + i + '" data-phero="' + i + '"><option value="">Choose later</option>' + heroes.map(x => '<option value="' + x.id + '"' + (p.hero === x.id ? ' selected' : '') + '>' + x.name + '</option>').join('') + '</select></div></div>').join('') + '</div>';
  h += '<div class="sec"><h3>Scenario</h3>' + (avail.length ? '<div class="scen">' + avail.map(x => '<button class="sc' + (x.id === d.scenario ? ' on' : '') + '" data-scen="' + x.id + '"><b>' + x.name + '</b><small><span class="tag">' + x.type + '</span><span class="tag">' + x.rounds(n) + ' Rounds</span>' + (x.box !== 'base' ? '<span class="tag">' + EXPANSIONS.find(e => e.id === x.box).name + '</span>' : '') + '</small><small>' + x.blurb + '</small></button>').join('') + '</div>'
    : '<p class="empty">No scenario for ' + n + ' players with this content. Five players: pick a 4-player scenario and use the Lost Legion “More Players” rules.</p>') + '</div>';
  if (s && s.difficulty) {
    h += '<div class="sec"><h3>Volkare difficulty</h3><label class="f">Combat level</label><div class="row">' + Object.keys(s.difficulty.combat).map(k => '<button class="chip' + (d.combatLevel === k ? ' on' : '') + '" data-cl="' + k + '">' + k + '</button>').join('') + '</div>' +
      '<label class="f">Race level</label><div class="row">' + Object.keys(s.difficulty.race).map(k => '<button class="chip' + (d.raceLevel === k ? ' on' : '') + '" data-rl="' + k + '">' + k + '</button>').join('') + '</div>' +
      '<p>' + (() => { const v = vdiff(Object.assign({}, d)); return 'City level <b>' + v.city + '</b> · Volkare level <b>' + v.volkare + '</b> · <b>' + v.wounds + '</b> Wounds in his deck · <b>' + v.units + '</b> ' + v.unitWord.toLowerCase() + ' Units'; })() + '</p></div>';
  }
  if (s && s.dummyOptional && n === 1) h += '<div class="sec"><h3>Dummy player</h3><div class="row"><button class="chip' + (!d.noDummy ? ' on' : '') + '" data-dummy="1">Use the Dummy player</button><button class="chip' + (d.noDummy ? ' on' : '') + '" data-dummy="0">No Dummy, just learn</button></div></div>';
  h += '<div class="sec nav"><span class="sp"></span><button class="big" data-act="startsetup"' + (s ? '' : ' disabled') + '>Start setup</button></div></div></main>';
  return h;
}

/* ---------- game ---------- */
function participants(g) {
  const list = g.players.map(p => ({ id: 'p:' + p.name, name: p.name, kind: 'player' }));
  if (hasVolkare(g)) list.push({ id: 'volkare', name: 'Volkare', kind: 'volkare' });
  else if (hasDummy(g)) list.push({ id: 'dummy', name: 'Dummy player', kind: 'dummy' });
  return list;
}
function pById(g, id) { return participants(g).find(p => p.id === id); }
function logEv(g, text) { g.events.push({ at: Date.now(), r: g.round, text }); }

function vGame() {
  const g = S.game; if (!g) { S.screen = 'home'; return vHome(); }
  let h = '<div class="dock">' + bar(esc(scen(g).name), gameSub(g)) + trackStrip(g) + '</div><main><div class="flow">';
  if (g.phase === 'setup') h += vSetup(g);
  else if (g.phase === 'prepare') h += vPrepare(g);
  else if (g.phase === 'tactics') h += vTactics(g);
  else if (g.phase === 'order') h += vOrder(g);
  else if (g.phase === 'turns') h += vTurn(g);
  else if (g.phase === 'roundEnd') h += vRoundEnd(g);
  else if (g.phase === 'over') h += vOver(g);
  return h + '</div></main>';
}

function dotsNav(count, idx, attr) {
  return '<div class="dots">' + Array.from({ length: count }, (_, i) => '<button class="' + (i === idx ? 'on' : i < idx ? 'done' : '') + '" ' + attr + '="' + i + '" aria-label="Step ' + (i + 1) + '">' + (i + 1) + '</button>').join('') + '</div>';
}

function vSetup(g) {
  const steps = setupSteps(g), i = Math.min(g.setupIdx, steps.length - 1);
  return '<div class="crumbs"><b>Setup</b> · step ' + (i + 1) + ' of ' + steps.length + '</div>' + dotsNav(steps.length, i, 'data-setup') + stepCard(steps[i], g) +
    '<div class="nav">' + (i > 0 ? '<button class="big alt" data-setup="' + (i - 1) + '">Back</button>' : '') + '<span class="sp"></span>' +
    (i < steps.length - 1 ? '<button class="big" data-setup="' + (i + 1) + '">Next</button>' : '<button class="big" data-act="beginround1">Begin Round 1</button>') + '</div>';
}

function roundHeader(g) {
  const night = isNight(g), s = scen(g);
  return '<div class="status"><span class="pill ' + (night ? 'night' : 'day') + '">' + (night ? '☾ Night' : '☀ Day') + '</span><span class="who">Round ' + g.round + ' of ' + s.rounds(realN(g)) + '</span></div>';
}

function vPrepare(g) {
  const steps = prepareSteps(g), i = Math.min(g.prepIdx, steps.length - 1);
  return roundHeader(g) + '<div class="crumbs"><b>Prepare the Round</b> · ' + (i + 1) + ' of ' + steps.length + '</div>' + dotsNav(steps.length, i, 'data-prep') + stepCard(steps[i], g) +
    '<div class="nav">' + (i > 0 ? '<button class="big alt" data-prep="' + (i - 1) + '">Back</button>' : '') + '<span class="sp"></span>' +
    (i < steps.length - 1 ? '<button class="big" data-prep="' + (i + 1) + '">Next</button>' : '<button class="big" data-act="totactics">Choose Tactics</button>') + '</div>';
}

function vTactics(g) {
  return roundHeader(g) + '<div class="crumbs"><b>Players choose Tactics</b></div>' + stepCard(tacticsStep(g), g) +
    '<div class="nav"><span class="sp"></span><button class="big" data-act="toorder">Set turn order</button></div>';
}

function vOrder(g) {
  const ord = g.order && g.order.length ? g.order : participants(g).map(p => p.id);
  g.order = ord;
  return roundHeader(g) + '<div class="crumbs"><b>Turn order for this Round</b></div><article class="card"><div class="body"><h2>Who plays when?</h2><p>Arrange by Tactic number, lowest first, as on the Round Order tokens.</p><ol class="order">' +
    ord.map((id, i) => '<li><span>' + esc(pById(g, id).name) + '</span><button data-up="' + i + '" aria-label="Move up"' + (i === 0 ? ' disabled' : '') + '>↑</button><button data-down="' + i + '" aria-label="Move down"' + (i === ord.length - 1 ? ' disabled' : '') + '>↓</button></li>').join('') +
    '</ol></div></article><div class="nav"><span class="sp"></span><button class="big" data-act="startturns">Start the turns</button></div>';
}

function curP(g) { return pById(g, g.order[g.turnIdx % g.order.length]); }

function vTurn(g) {
  const p = curP(g), t = g.turn;
  let h = roundHeader(g);
  const pending = [];
  if (g.endAnnounced) pending.push('End of the Round announced by ' + esc(g.endAnnounced.by) + ': final turns for ' + (g.endAnnounced.left.map(id => esc(pById(g, id).name)).join(', ') || 'nobody') + '.');
  if (g.scenarioEnd) pending.push('Scenario end reached: last turns for ' + (g.scenarioEnd.left.map(id => esc(pById(g, id).name)).join(', ') || 'nobody') + '.');
  if (pending.length) h += '<div class="warn">' + pending.join('<br>') + '</div>';
  h += '<div class="crumbs">Turn ' + g.turnNo + ' · <b>' + esc(p.name) + '</b>' + (t.stage !== 'start' ? ' · ' + ({ move: 'Movement', action: 'Action', interact: 'Interaction', combat: 'Combat', rest: 'Rest', endround: 'End the Round', end: 'End of turn', ended: 'Done' }[t.stage] || '') : '') + '</div>';

  if (p.kind === 'dummy') {
    return h + stepCard(dummyTurn(), g) + '<div class="nav">' + backBtn(g) + (g.endAnnounced || g.scenarioEnd ? '' : '<button class="big alt" data-act="announce">Dummy announces End of Round</button>') + '<span class="sp"></span><button class="big" data-act="nextturn">Next turn</button></div>';
  }
  if (p.kind === 'volkare') {
    return h + (scen(g).volkare === 'return' ? tilesPanel(g, 'Volkare explores: reveal a tile') : '') + stepCard(volkareTurn(g), g) + '<div class="nav">' + backBtn(g) + '<button class="big alt" data-act="scenend">Scenario ended</button><span class="sp"></span><button class="big" data-act="nextturn">Next turn</button></div>';
  }
  if (t.stage === 'start') {
    const finalTurn = g.endAnnounced || g.scenarioEnd;
    h += stepCard(startTurnChecks(), g) + '<div class="choices">' +
      '<button class="choice" data-stage="move"><img src="assets/icons/move.png" alt=""><b>Regular turn</b><span>Move (and explore), then one action: interact or fight.</span></button>' +
      '<button class="choice" data-stage="rest"><img src="assets/icons/heal.png" alt=""><b>Rest</b><span>No move, no action. Discard a card and Wounds.</span></button>' +
      (finalTurn ? '' : '<button class="choice dark" data-stage="endround"><img src="assets/icons/skill-round.png" alt=""><b>End the Round</b><span>Only if your Deed deck is empty. Forfeit this turn; everyone else gets one more.</span></button>') +
      '<button class="choice" data-act="skipturn"><img src="assets/icons/command.png" alt=""><b>Skip turn</b><span>Round Order token was face down: flip it back.</span></button></div>';
    return h;
  }
  if (t.stage === 'move') {
    h += tilesPanel(g, 'Explore: reveal a tile') + stepCard(moveSteps(g)[0], g) + '<div class="nav"><button class="big alt" data-stage="start">Back</button><button class="big alt" data-term="terrain"><img class="ic" alt="" src="assets/icons/move.png"> Movement costs</button><span class="sp"></span><button class="big" data-stage="action">Done moving: Action</button></div>';
    return h;
  }
  if (t.stage === 'action') {
    h += stepCard(actionChoice(), g);
    h += '<h3>Interact with the locals</h3><div class="choices">' + [['village', 'Village'], ['monastery', 'Monastery'], ['keep', 'Your Keep'], ['magetower', 'Mage Tower'], ['city', 'City'], ['camp', 'Refugee Camp']]
      .filter(x => x[0] !== 'camp' || S.game.boxes.includes('lost'))
      .map(x => '<button class="choice" data-interact="' + x[0] + '"><img src="assets/icons/' + (x[0] === 'camp' ? 'village' : x[0]) + '.png" alt=""><b>' + x[1] + '</b><span>Spend Influence</span></button>').join('') + '</div>';
    h += '<h3 style="margin-top:8px">Combat</h3><div class="choices">' +
      '<button class="choice dark" data-combat="rampaging"><img src="assets/icons/orcs.png" alt=""><b>Rampaging enemy</b><span>Provoked or challenged Orcs / Draconum</span></button>' +
      '<button class="choice dark" data-combat="fortified"><img src="assets/icons/keep.png" alt=""><b>Assault</b><span>Keep, Mage Tower or City</span></button>' +
      '<button class="choice dark" data-combat="adventure"><img src="assets/icons/dungeon.png" alt=""><b>Adventure site</b><span>Ruins, Dungeon, Tomb, Den, Spawning Grounds</span></button>' +
      '<button class="choice dark" data-combat="monastery"><img src="assets/icons/monastery.png" alt=""><b>Burn a Monastery</b><span>-3 Reputation, violet enemy</span></button>' +
      (realN(g) > 1 ? '<button class="choice dark" data-combat="pvp"><img src="assets/icons/attack.png" alt=""><b>Another Hero</b><span>Player vs Player</span></button>' : '') +
      '</div><div class="nav"><button class="big alt" data-stage="move">Back</button><span class="sp"></span><button class="big alt" data-stage="end">No action: end turn</button></div>';
    return h;
  }
  if (t.stage === 'interact') {
    h += stepCard(interactionSteps(t.site)[0], g) + '<div class="nav"><button class="big alt" data-stage="action">Back</button><span class="sp"></span><button class="big" data-stage="end">End of turn</button></div>';
    return h;
  }
  if (t.stage === 'combat') {
    const steps = combatSteps(t.kind), i = Math.min(t.step || 0, steps.length - 1);
    h += dotsNav(steps.length, i, 'data-cstep') + '<button class="chip demo" data-act="combatdemo"><img class="ic" alt="" src="assets/icons/attack.png"> Watch a full combat example, step by step</button>' + stepCard(steps[i], g) + '<div class="nav">' + (i > 0 ? '<button class="big alt" data-cstep="' + (i - 1) + '">Back</button>' : '<button class="big alt" data-stage="action">Back</button>') + '<span class="sp"></span>' +
      (i < steps.length - 1 ? '<button class="big" data-cstep="' + (i + 1) + '">Next phase</button>' : '<button class="big" data-stage="end">End of turn</button>') + '</div>';
    return h;
  }
  if (t.stage === 'endround') {
    h += stepCard(endRoundAnnounce(), g) + '<div class="nav"><button class="big alt" data-stage="start">Back</button><span class="sp"></span><button class="big" data-act="announce">Announce End of the Round</button></div>';
    return h;
  }
  if (t.stage === 'rest') {
    h += stepCard(restSteps()[0], g) + '<div class="nav"><button class="big alt" data-stage="start">Back</button><span class="sp"></span><button class="big" data-stage="end">End of turn</button></div>';
    return h;
  }
  if (t.stage === 'end') {
    h += stepCard(endTurnSteps()[0], g) + '<div class="nav"><button class="big alt" data-act="scenend">Scenario end condition met</button><span class="sp"></span><button class="big" data-act="nextturn">Finish turn</button></div>';
    return h;
  }
  return h;
}

function vRoundEnd(g) {
  const s = scen(g), last = g.round >= s.rounds(realN(g)) || g.gameEnding || !!g.scenarioEnd;
  return roundHeader(g) + stepCard(endRoundStep(g), g) + '<div class="nav">' + backBtn(g) + (last ? '' : '<button class="big alt" data-act="endgame">End the game here</button>') + '<span class="sp"></span>' +
    (last ? '<button class="big" data-act="finish">Score and log the game</button>' : '<button class="big" data-act="nextround">Start Round ' + (g.round + 1) + '</button>') + '</div>';
}
function vOver(g) {
  return stepCard({ title: 'Game over', art: 'monk', body: 'Score the game with the scenario rules:<br><br>' + md(scen(g).scoring), list: ['[[achievements|Standard Achievements]] where the scenario uses them.'], refs: [scen(g).ref, ['core', 15, 'STANDARD ACHIEVEMENTS SCORING']] }, g) +
    '<div class="nav"><span class="sp"></span><button class="big" data-act="finish">Log this game</button></div>';
}

/* ---------- turn engine ---------- */
function snap(g) {
  const u = g.undo || []; delete g.undo; const j = JSON.stringify(g); g.undo = u; u.push(j); if (u.length > 40) u.shift();
}
function canBack(g) { return !!(g.undo && g.undo.length); }
const backBtn = g => canBack(g) ? '<button class="big alt" data-act="undo">Back</button>' : '';
function newTurn(g) { g.turn = { stage: 'start', step: 0 }; }
function startRound(g) {
  g.order = g.order && g.order.length ? g.order : participants(g).map(p => p.id);
  g.turnIdx = 0; g.turnNo = 1; g.endAnnounced = null; newTurn(g);
}
function advanceTurn(g, keepCur) {
  const cur = g.order[g.turnIdx % g.order.length];
  const lists = [g.endAnnounced, g.scenarioEnd].filter(Boolean);
  if (!keepCur) lists.forEach(l => { l.left = l.left.filter(id => id !== cur); });
  if (g.scenarioEnd && !g.scenarioEnd.left.length) { g.gameEnding = true; g.phase = 'roundEnd'; logEv(g, 'Scenario ended'); return; }
  if (g.endAnnounced && !g.endAnnounced.left.length) { g.phase = 'roundEnd'; logEv(g, 'Round ' + g.round + ' ended'); return; }
  // skip participants who already had their final turn
  for (let k = 0; k < g.order.length; k++) {
    g.turnIdx++;
    const id = g.order[g.turnIdx % g.order.length];
    const ok = lists.every(l => l.left.includes(id));
    if (ok) break;
  }
  g.turnNo++; newTurn(g);
}
function announce(g) {
  const cur = g.order[g.turnIdx % g.order.length];
  const others = g.order.slice(g.turnIdx % g.order.length + 1).concat(g.order.slice(0, g.turnIdx % g.order.length)).filter(id => id !== 'volkare');
  g.endAnnounced = { by: pById(g, cur).name, left: others.concat([cur]) };
  logEv(g, pById(g, cur).name + ' announced the End of the Round');
  advanceTurn(g);
}
function scenarioEnd(g) {
  const s = scen(g), idx = g.turnIdx % g.order.length;
  if (hasVolkare(g)) { g.gameEnding = true; g.scenarioEnd = { left: [] }; g.phase = 'roundEnd'; logEv(g, 'Scenario ended'); return; }
  const coop = /Solo|Cooperative/.test(s.type) || realN(g) === 1;
  let rot = g.order.slice(idx + 1).concat(g.order.slice(0, idx + 1));
  if (coop) rot = rot.filter(id => id.startsWith('p:'));
  g.scenarioEnd = { left: rot };
  logEv(g, 'Scenario end condition met');
  advanceTurn(g, true);
}

/* ---------- log ---------- */
function blankLog(g) {
  const s = g ? scen(g) : null;
  return { date: today(), scenario: s ? s.name : '', boxes: g ? g.boxes.slice() : ['base'], rounds: g ? g.round : '', result: '', players: g ? g.players.map(p => ({ name: p.name, hero: p.hero, score: '' })) : [{ name: '', hero: '', score: '' }], notes: '' };
}
function today() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function vLog() {
  const f = S.logForm || (S.logForm = blankLog(S.game && S.game.phase ? S.game : null));
  let h = '<div class="dock">' + bar('Log the game') + (S.game && S.game.phase === 'over' ? trackStrip(S.game) : '') + '</div><main><div class="page"><h1>Log the game</h1>';
  h += '<div class="grid2"><div><label class="f" for="lg-date">Date</label><input type="text" id="lg-date" data-lf="date" value="' + esc(f.date) + '"></div>' +
    '<div><label class="f" for="lg-scen">Scenario</label><select id="lg-scen" data-lf="scenario"><option value="">Choose</option>' + SCENARIOS.map(s => '<option' + (s.name === f.scenario ? ' selected' : '') + '>' + esc(s.name) + '</option>').join('') + '</select></div>' +
    '<div><label class="f" for="lg-rounds">Rounds played</label><input type="number" inputmode="numeric" id="lg-rounds" data-lf="rounds" value="' + esc(f.rounds) + '"></div>' +
    '<div><label class="f">Result</label><div class="row">' + ['Victory', 'Defeat', 'Abandoned', 'Competitive'].map(r => '<button class="chip' + (f.result === r ? ' on' : '') + '" data-res="' + r + '">' + r + '</button>').join('') + '</div></div></div>';
  h += '<div class="sec"><h3>Players and scores</h3>' + f.players.map((p, i) => '<div class="grid2" style="margin-top:6px"><div><label class="f" for="lp-n' + i + '">Name</label><input type="text" id="lp-n' + i + '" data-lp="' + i + '" data-k="name" value="' + esc(p.name) + '"></div><div><label class="f" for="lp-h' + i + '">Hero</label><select id="lp-h' + i + '" data-lp="' + i + '" data-k="hero"><option value="">—</option>' + HEROES.map(x => '<option value="' + x.id + '"' + (p.hero === x.id ? ' selected' : '') + '>' + x.name + '</option>').join('') + '</select></div><div><label class="f" for="lp-s' + i + '">Fame / score</label><input type="number" inputmode="numeric" id="lp-s' + i + '" data-lp="' + i + '" data-k="score" value="' + esc(p.score) + '"></div></div>').join('') +
    '<div class="row" style="margin-top:10px"><button class="chip" data-act="addlp">Add player</button>' + (f.players.length > 1 ? '<button class="chip" data-act="rmlp">Remove last</button>' : '') + '</div></div>';
  h += '<div class="sec"><label class="f" for="lg-notes">Notes</label><textarea id="lg-notes" data-lf="notes" placeholder="Highlights, cities conquered, what to try next time…">' + esc(f.notes) + '</textarea></div>';
  h += '<div class="sec nav">' + (S.game && S.game.phase === 'over' ? '<button class="big alt" data-act="skiplog">Don’t log this game</button>' : '<button class="big alt" data-go="' + (S.game && S.game.phase ? 'game' : 'home') + '">Cancel</button>') + '<span class="sp"></span><button class="big" data-act="savelog">Save to game log</button></div></div></main>';
  return h;
}
function logText(e) {
  return e.date + ' · ' + e.scenario + (e.result ? ' · ' + e.result : '') + (e.rounds ? ' · ' + e.rounds + ' rounds' : '') + '\n' +
    e.players.map(p => '  ' + p.name + (p.hero ? ' (' + heroName(p.hero) + ')' : '') + (p.score !== '' ? ': ' + p.score : '')).join('\n') + (e.notes ? '\n  ' + e.notes : '');
}
function vHistory() {
  let h = bar('Game log') + '<main><div class="page"><h1>Game log</h1><div class="row" style="margin:10px 0"><button class="chip" data-act="logpast">Log a game</button>' + (S.history.length ? '<button class="chip" data-act="copylog">Copy all as text</button>' : '') + '<span id="copied" class="empty"></span></div>';
  if (!S.history.length) h += '<p class="empty">No games logged yet. Finish or end a game to log it, or log one you played without the app.</p>';
  h += S.history.map((e, i) => '<div class="log"><div class="r"><b class="cz">' + esc(e.scenario || 'Game') + '</b><span>' + esc(e.date) + '</span></div><div>' + (e.result ? '<span class="tag">' + esc(e.result) + '</span>' : '') + (e.rounds ? '<span class="tag">' + esc(e.rounds) + (e.rounds == 1 ? ' round' : ' rounds') + '</span>' : '') + '</div><ul>' +
    e.players.map(p => '<li>' + esc(p.name) + (p.hero ? ' · ' + heroName(p.hero) : '') + (p.score !== '' ? ': <b>' + esc(p.score) + '</b>' : '') + '</li>').join('') + '</ul>' + (e.notes ? '<p>' + esc(e.notes) + '</p>' : '') +
    '<button class="chip" data-dellog="' + i + '">Delete</button></div>').join('');
  return h + '</div></main>';
}

function vGlossary() {
  const cats = {};
  Object.entries(TERMS).forEach(([id, t]) => { (cats[t.cat] = cats[t.cat] || []).push([id, t]); });
  return bar('Terms') + '<main><div class="page"><h1>Terms</h1><input type="text" id="gsearch" placeholder="Search terms" aria-label="Search terms" value="' + esc(S.gq || '') + '"><div class="list-g" id="glist">' +
    Object.entries(cats).map(([c, list]) => '<div class="cat">' + c + '</div>' + list.map(([id, t]) => '<button data-term="' + id + '" data-name="' + esc(t.t.toLowerCase()) + '">' + (t.icon ? '<img alt="" src="assets/icons/' + t.icon + '.png">' : '') + esc(t.t) + '</button>').join('')).join('') +
    '</div></div></main>';
}
function filterGlossary() {
  const q = (S.gq || '').toLowerCase();
  document.querySelectorAll('#glist button').forEach(b => { b.style.display = !q || b.dataset.name.includes(q) || (TERMS[b.dataset.term].x || '').toLowerCase().includes(q) ? '' : 'none'; });
  document.querySelectorAll('#glist .cat').forEach(c => { let n = c.nextElementSibling, any = false; while (n && !n.classList.contains('cat')) { if (n.style.display !== 'none') any = true; n = n.nextElementSibling; } c.style.display = any ? '' : 'none'; });
}

/* ---------- overlays ---------- */
let ovEl = null;
function picsHtml(pics) {
  return '<div class="pics">' + pics.map(([f, cap, sz]) => '<figure' + (sz ? ' class="' + sz + '"' : '') + '><button class="zoom" data-zoom="' + f + '" aria-label="Enlarge ' + esc(cap) + '"><img alt="" src="assets/c/' + f + '.webp"></button><figcaption>' + esc(cap) + '</figcaption></figure>').join('') + '</div>';
}
function compPics(id) {
  const c = typeof COMP !== 'undefined' && COMP[id]; if (!c || !c.pics) return '';
  return picsHtml(c.pics);
}
const WEDGE_DEMO_BTN = '<button class="chip demo" data-act="wedgedemo"><img class="ic" alt="" src="assets/icons/move.png"> Watch where tiles may go, step by step</button>';
function openDemo(src, title) {
  if (document.querySelector('.demoov')) return;
  const z = document.createElement('div'); z.className = 'demoov';
  z.innerHTML = '<iframe src="' + src + '" title="' + title + '"></iframe>';
  document.body.appendChild(z);
}
window.addEventListener('message', e => { if (e.data && e.data.type === 'mk-combat-close') { const z = document.querySelector('.demoov'); if (z) z.remove(); } });
function compEx(id) {
  const c = typeof COMP !== 'undefined' && COMP[id]; if (!c || !c.ex) return '';
  return '<div class="anat"><h3>Example' + (c.ex.length > 1 ? 's' : '') + '</h3>' + c.ex.map(([f, title, text]) => '<div class="ex"><button class="zoom" data-zoom="' + f + '" aria-label="Enlarge ' + esc(title) + '"><img alt="" src="assets/c/' + f + '.webp"></button><div><b class="ext">' + esc(title) + '</b><p>' + text + '</p></div></div>').join('') + '</div>';
}
function anatLines(a) {
  const ar = a.ar || 1, H = 100 * ar; let l = '';
  a.pts.forEach(p => (p[3] || []).forEach(t => {
    const x1 = p[0], y1 = p[1] * ar, x2 = t[0], y2 = t[1] * ar, d = Math.hypot(x2 - x1, y2 - y1) || 1, sx = x1 + (x2 - x1) * 4.2 / d, sy = y1 + (y2 - y1) * 4.2 / d;
    const xy = ' x1="' + sx + '" y1="' + sy + '" x2="' + x2 + '" y2="' + y2 + '"';
    l += '<line class="halo"' + xy + '/><line' + xy + (p[4] ? ' marker-end="url(#ah)"' : '') + '/>' + (p[4] ? '' : '<circle cx="' + x2 + '" cy="' + y2 + '" r="1.1"/>');
  }));
  return l ? '<svg class="alines" viewBox="0 0 100 ' + H + '" aria-hidden="true"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#8e1c12" stroke="#f3dfae" stroke-width="1.2"/></marker></defs>' + l + '</svg>' : '';
}
function compAnat(id) {
  const c = typeof COMP !== 'undefined' && COMP[id]; if (!c || !c.anat) return '';
  const a = c.anat;
  return '<div class="anat"><h3>Anatomy' + (a.cap ? ' · <span>' + esc(a.cap) + '</span>' : '') + '</h3><div class="anat-row"><div class="anat-img"><img alt="" src="assets/c/' + a.img + '.webp">' + anatLines(a) +
    a.pts.map((p, i) => '<span class="pin" style="left:' + p[0] + '%;top:' + p[1] + '%">' + (i + 1) + '</span>').join('') + '</div><ol>' +
    a.pts.map(p => '<li>' + esc(p[2]) + '</li>').join('') + '</ol></div></div>';
}
function renderOverlay() {
  if (ovEl) { ovEl.remove(); ovEl = null; }
  if (!overlay) return;
  ovEl = document.createElement('div');
  if (overlay.type === 'term') {
    const t = TERMS[overlay.id];
    linked = new Set([overlay.id]);
    ovEl.className = 'ov';
    ovEl.innerHTML = '<div class="modal" role="dialog" aria-modal="true"><div class="head">' + (t.icon ? '<img alt="" src="assets/icons/' + t.icon + '.png">' : '') + '<h2>' + t.t + '</h2><button class="x" data-act="close" aria-label="Close">✕</button></div>' +
      compPics(overlay.id) + (overlay.id === 'map-wedge' ? WEDGE_DEMO_BTN : '') + '<div>' + md(t.x, S.game && S.game.round ? S.game : null) + '</div>' + compEx(overlay.id) + compAnat(overlay.id) + '<div class="refs">' + refBtns([t.ref]) + '</div></div>';
  } else if (overlay.type === 'track') {
    ovEl.className = 'ov';
    ovEl.innerHTML = trackBoard(S.game);
  } else if (overlay.type === 'tiles') {
    ovEl.className = 'ov';
    ovEl.innerHTML = tilesModal(S.game);
  } else if (overlay.type === 'books') {
    ovEl.className = 'ov';
    ovEl.innerHTML = '<div class="modal"><div class="head"><h2>Rulebooks</h2><button class="x" data-act="close" aria-label="Close">✕</button></div>' +
      Object.keys(DOCS).map(d => '<button class="chip" style="width:100%;margin:6px 0" data-ref="' + esc(JSON.stringify([d, 1, ''])) + '">' + DOCS[d].title + ' · ' + DOCS[d].pages + ' pages</button>').join('') + '</div>';
  } else if (overlay.type === 'confirm') {
    ovEl.className = 'ov';
    ovEl.innerHTML = '<div class="modal"><div class="head"><h2>' + overlay.title + '</h2></div><p>' + overlay.text + '</p><div class="nav"><button class="big alt" data-act="close">Cancel</button><span class="sp"></span>' + (overlay.alt ? '<button class="big alt" data-act="' + overlay.alt + '">' + overlay.altLabel + '</button>' : '') + '<button class="big" data-act="' + overlay.yes + '">' + overlay.yesLabel + '</button></div></div>';
  } else if (overlay.type === 'viewer') {
    ovEl.className = 'viewer';
    ovEl.innerHTML = viewerHtml();
    setTimeout(drawViewer, 0);
  }
  document.body.appendChild(ovEl);
}

/* ---------- rulebook viewer ---------- */
const textCache = {};
let zoom = 1;
function viewerHtml() {
  const v = overlay;
  return '<div class="vbar"><button data-act="close" aria-label="Close">✕</button><select id="vdoc" aria-label="Rulebook">' + Object.keys(DOCS).map(d => '<option value="' + d + '"' + (d === v.doc ? ' selected' : '') + '>' + DOCS[d].short + '</option>').join('') + '</select>' +
    '<button data-vp="-1" aria-label="Previous page">‹</button><span id="vpn">p. ' + v.page + ' / ' + DOCS[v.doc].pages + '</span><button data-vp="1" aria-label="Next page">›</button>' +
    '<button data-vz="-1" aria-label="Zoom out">−</button><button data-vz="1" aria-label="Zoom in">+</button><span class="grow"></span>' +
    '<input type="text" id="vq" placeholder="Search this book" value="' + esc(v.search || '') + '" aria-label="Search this book"><button data-act="vsearch">Find</button></div>' +
    '<div class="hits" id="vhits" style="display:none"></div><div class="vscroll" id="vscroll"><div class="vpage" id="vpage"><img id="vimg" alt="Rulebook page"></div></div>';
}
function norm(s) { return String(s).normalize('NFKC').toLowerCase().replace(/[’‘`]/g, "'").replace(/[^a-z0-9']+/g, ' ').trim(); }
async function getText(doc) {
  if (textCache[doc]) return textCache[doc];
  try { const r = await fetch('docs/' + doc + '/text.json'); textCache[doc] = await r.json(); } catch (e) { textCache[doc] = null; }
  return textCache[doc];
}
function findBoxes(items, q) {
  const key = s => String(s).normalize('NFKC').toLowerCase().replace(/[^a-z0-9]+/g, '');
  const want = key(q); if (!want) return [];
  let str = '', map = [];
  items.forEach((it, k) => { const w = key(it[0]); str += w; for (let i = 0; i < w.length; i++) map.push(k); });
  let at = str.indexOf(want), len = want.length;
  if (at < 0 && want.length > 16) { const part = want.slice(0, Math.max(16, Math.round(want.length * .6))); at = str.indexOf(part); len = part.length; }
  if (at < 0) return [];
  const set = new Set(map.slice(at, at + len));
  return [...set].map(k => items[k]);
}
async function drawViewer() {
  const v = overlay; if (!v || v.type !== 'viewer') return;
  const page = document.getElementById('vpage'), img = document.getElementById('vimg'), sc = document.getElementById('vscroll');
  page.style.width = Math.round(Math.min(sc.clientWidth - 24, 1100) * zoom) + 'px';
  img.src = 'docs/' + v.doc + '/' + v.page + '.jpg';
  document.getElementById('vpn').textContent = 'p. ' + v.page + ' / ' + DOCS[v.doc].pages;
  page.querySelectorAll('.hl').forEach(e => e.remove());
  if (!v.q) return;
  const tx = await getText(v.doc); if (!tx || overlay !== v) return;
  const raw = findBoxes(tx.items[v.page - 1] || [], v.q).slice().sort((a, b) => a[2] - b[2] || a[1] - b[1]);
  const boxes = [];
  raw.forEach(b => { const l = boxes.find(x => Math.abs(x[2] - b[2]) < .006 && b[1] - x[3] < .03 && b[1] >= x[1] - .001); if (l) { l[3] = Math.max(l[3], b[3]); l[4] = Math.max(l[4], b[4]); } else boxes.push(b.slice()); });
  boxes.forEach(b => {
    const d = document.createElement('div'); d.className = 'hl';
    d.style.left = (b[1] * 100 - .3) + '%'; d.style.top = (b[2] * 100 - .2) + '%';
    d.style.width = ((b[3] - b[1]) * 100 + .6) + '%'; d.style.height = ((b[4] - b[2]) * 100 + .4) + '%';
    page.appendChild(d);
  });
  if (boxes.length) {
    const go = () => { const top = Math.min(...boxes.map(b => b[2])) * page.clientHeight; sc.scrollTo({ top: Math.max(0, top - sc.clientHeight / 3), behavior: 'smooth' }); };
    img.complete ? go() : img.addEventListener('load', go, { once: true });
  }
}
async function viewerSearch() {
  const v = overlay, q = document.getElementById('vq').value.trim(); v.search = q;
  const box = document.getElementById('vhits'); box.style.display = 'flex';
  if (!q) { box.textContent = 'Type words to search.'; return; }
  const tx = await getText(v.doc); if (!tx) { box.textContent = 'Search is not available.'; return; }
  const hits = [];
  tx.items.forEach((items, i) => { if (findBoxes(items, q).length) hits.push(i + 1); });
  if (!hits.length) { const w = norm(q); tx.items.forEach((items, i) => { if (norm(items.map(x => x[0]).join(' ')).includes(w)) hits.push(i + 1); }); }
  box.innerHTML = hits.length ? 'Found on: ' + hits.map(p => '<button data-hit="' + p + '">p. ' + p + '</button>').join('') : 'No matches in ' + esc(DOCS[v.doc].short) + '.';
  if (hits.length) { v.page = hits[0]; v.q = q; drawViewer(); }
}
function openRef(r) { overlay = { type: 'viewer', doc: r[0], page: r[1] || 1, q: r[2] || '' }; zoom = 1; renderOverlay(); }

/* ---------- events ---------- */
app.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'gsearch') { S.gq = t.value; filterGlossary(); return; }
  if (t.dataset.pname != null) { S.draft.players[+t.dataset.pname].name = t.value; save(); }
  if (t.dataset.lf) { S.logForm[t.dataset.lf] = t.value; save(); }
  if (t.dataset.lp != null) { S.logForm.players[+t.dataset.lp][t.dataset.k] = t.value; save(); }
});
app.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.phero != null) { S.draft.players[+t.dataset.phero].hero = t.value; save(); }
  if (t.dataset.lf) { S.logForm[t.dataset.lf] = t.value; save(); }
  if (t.dataset.lp != null) { S.logForm.players[+t.dataset.lp][t.dataset.k] = t.value; save(); }
});
document.addEventListener('change', e => {
  if (e.target.id === 'vdoc') { overlay.doc = e.target.value; overlay.page = 1; overlay.q = ''; overlay.search = ''; document.getElementById('vhits').style.display = 'none'; drawViewer(); }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && overlay) { overlay = null; renderOverlay(); }
  if (e.key === 'Enter' && e.target.id === 'vq') viewerSearch();
  if (overlay && overlay.type === 'viewer' && e.target.tagName !== 'INPUT') {
    if (e.key === 'ArrowRight') turnPage(1); if (e.key === 'ArrowLeft') turnPage(-1);
  }
});
function turnPage(dlt) { const v = overlay; v.page = Math.max(1, Math.min(DOCS[v.doc].pages, v.page + dlt)); v.q = v.search && v.q ? v.q : ''; drawViewer(); document.getElementById('vscroll').scrollTo(0, 0); }

document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) { if (overlay && overlay.type !== 'viewer' && e.target.classList.contains('ov')) { overlay = null; renderOverlay(); } return; }
  const d = b.dataset, g = S.game;
  if (d.act === 'trackboard') { overlay = { type: 'track' }; renderOverlay(); return; }
  if (trackClick(g, d)) {
    // redraw only the strip and the board, so the page keeps its scroll position and typed text
    const attr = ['tk', 'tksel', 'tkfame', 'tkrep'].find(k => d[k]), inTb = !!b.closest('.tb'), top = document.querySelector('.tb')?.scrollTop || 0;
    document.querySelector('.tk').outerHTML = trackStrip(g);
    if (overlay && overlay.type === 'track') { renderOverlay(); document.querySelector('.tb').scrollTop = top; }
    if (attr) document.querySelector((inTb ? '.tb' : '.tk') + ' [data-' + attr + '="' + d[attr] + '"]')?.focus({ preventScroll: true });
    save(); return;
  }
  if (d.act === 'combatdemo') { openDemo('combat-demo/index.html', 'Combat example'); return; }
  if (d.act === 'wedgedemo') { openDemo('wedge-demo/index.html#embed', 'Placing tiles on the Wedge map'); return; }
  if (d.act === 'dmganim') { openDmgAnim(); return; }
  if (d.tdraw) { drawTile(g, d.tdraw); render(); return; }
  if (d.zoom) { const z = document.createElement('div'); z.className = 'zoomov'; z.innerHTML = '<button class="zx" aria-label="Close picture"><img alt="" src="assets/c/' + d.zoom + '.webp"></button>'; z.addEventListener('click', ev => { ev.stopPropagation(); z.remove(); }); document.body.appendChild(z); return; }
  if (d.term) { overlay = { type: 'term', id: d.term }; renderOverlay(); return; }
  if (d.ref) { openRef(JSON.parse(d.ref)); return; }
  if (d.vp) { turnPage(+d.vp); return; }
  if (d.vz) { zoom = Math.max(.6, Math.min(2.6, zoom + (+d.vz) * .3)); drawViewer(); return; }
  if (d.hit) { overlay.page = +d.hit; overlay.q = overlay.search; drawViewer(); return; }
  if (d.go) { overlay = null; S.screen = d.go; render(); window.scrollTo(0, 0); return; }
  if (d.box) { const bx = S.draft.boxes; const i = bx.indexOf(d.box); i >= 0 ? bx.splice(i, 1) : bx.push(d.box); if (!bx.includes('lost') && S.draft.players.length > 4) S.draft.players.length = 4; render(); return; }
  if (d.np) { const n = +d.np, pl = S.draft.players; while (pl.length < n) pl.push({ name: 'Player ' + (pl.length + 1), hero: '' }); pl.length = n; render(); return; }
  if (d.scen) { S.draft.scenario = d.scen; render(); return; }
  if (d.cl) { S.draft.combatLevel = d.cl; render(); return; }
  if (d.rl) { S.draft.raceLevel = d.rl; render(); return; }
  if (d.dummy) { S.draft.noDummy = d.dummy === '0'; render(); return; }
  if (d.setup) { g.setupIdx = +d.setup; render(); window.scrollTo(0, 0); return; }
  if (d.prep) { g.prepIdx = +d.prep; render(); window.scrollTo(0, 0); return; }
  if (d.up) { const i = +d.up; [g.order[i - 1], g.order[i]] = [g.order[i], g.order[i - 1]]; render(); return; }
  if (d.down) { const i = +d.down; [g.order[i + 1], g.order[i]] = [g.order[i], g.order[i + 1]]; render(); return; }
  if (d.stage) { g.turn.stage = d.stage; g.turn.step = 0; render(); window.scrollTo(0, 0); return; }
  if (d.interact) { g.turn.stage = 'interact'; g.turn.site = d.interact; render(); window.scrollTo(0, 0); return; }
  if (d.combat) { g.turn.stage = 'combat'; g.turn.kind = d.combat; g.turn.step = 0; logEv(g, curP(g).name + ': combat (' + d.combat + ')'); render(); window.scrollTo(0, 0); return; }
  if (d.cstep) { g.turn.step = +d.cstep; render(); window.scrollTo(0, 0); return; }
  if (d.res) { S.logForm.result = d.res; render(); return; }
  if (d.dellog) { S.history.splice(+d.dellog, 1); render(); return; }
  const a = d.act; if (!a) return;
  ({
    close() { overlay = null; renderOverlay(); },
    glossary() { overlay = null; S.screen = 'glossary'; render(); setTimeout(filterGlossary, 0); },
    books() { overlay = { type: 'books' }; renderOverlay(); },
    newgame() {
      if (g && g.phase && g.phase !== 'over') { overlay = { type: 'confirm', title: 'Start a new game?', text: 'The game in progress (' + esc(scen(g).name) + ') will be closed without logging it.', yes: 'confirmnew', yesLabel: 'New game' }; renderOverlay(); }
      else { S.draft = newDraft(); S.screen = 'new'; render(); }
    },
    confirmnew() { overlay = null; S.game = null; S.draft = newDraft(); S.screen = 'new'; render(); },
    logpast() { S.logForm = blankLog(null); S.screen = 'log'; render(); },
    startsetup() {
      const dr = S.draft;
      S.game = { id: Date.now(), started: Date.now(), boxes: dr.boxes.slice(), players: dr.players.map(p => ({ name: p.name.trim() || 'Player', hero: p.hero })), scenario: dr.scenario, noDummy: dr.noDummy, combatLevel: dr.combatLevel, raceLevel: dr.raceLevel,
        phase: 'setup', setupIdx: 0, round: 1, prepIdx: 0, order: [], turnIdx: 0, turnNo: 1, endAnnounced: null, scenarioEnd: null, turn: { stage: 'start' }, events: [] };
      // names must be unique for turn order ids
      const seen = {}; S.game.players.forEach(p => { if (seen[p.name]) p.name += ' ' + (++seen[p.name]); else seen[p.name] = 1; });
      S.screen = 'game'; render(); window.scrollTo(0, 0);
    },
    beginround1() { g.phase = 'tactics'; g.round = 1; logEv(g, 'Setup done'); render(); window.scrollTo(0, 0); },
    totactics() { g.phase = 'tactics'; render(); window.scrollTo(0, 0); },
    toorder() { g.phase = 'order'; render(); window.scrollTo(0, 0); },
    startturns() { snap(g); g.phase = 'turns'; startRound(g); logEv(g, 'Round ' + g.round + ' turns begin'); render(); window.scrollTo(0, 0); },
    nextturn() { snap(g); settleLevels(g); logEv(g, curP(g).name + ' finished turn'); advanceTurn(g); render(); window.scrollTo(0, 0); },
    skipturn() { snap(g); logEv(g, curP(g).name + ' skipped a turn'); advanceTurn(g); render(); window.scrollTo(0, 0); },
    announce() { snap(g); announce(g); render(); window.scrollTo(0, 0); },
    scenend() { overlay = { type: 'confirm', title: 'Scenario end reached?', text: md(scen(g).end), yes: 'confirmscenend', yesLabel: 'Yes, final turns' }; renderOverlay(); },
    confirmscenend() { overlay = null; snap(g); scenarioEnd(g); render(); window.scrollTo(0, 0); },
    undo() { if (!canBack(g)) return; const u = g.undo, prev = JSON.parse(u.pop()); prev.undo = u; prev.track = g.track; prev.trackLog = g.trackLog; prev.tiles = g.tiles; S.game = prev; render(); window.scrollTo(0, 0); },
    nextround() {
      const s = scen(g);
      if (g.round >= s.rounds(realN(g))) { g.phase = 'over'; render(); return; }
      g.round++; g.phase = 'prepare'; g.prepIdx = 0; logEv(g, 'Round ' + g.round + ' begins'); render(); window.scrollTo(0, 0);
    },
    endgame() { overlay = { type: 'confirm', title: 'End the game now?', text: 'You can end the game at any point. Next you can score and log it, or end it without logging.', yes: 'confirmend', yesLabel: 'End and log', alt: 'endnolog', altLabel: 'End, don’t log' }; renderOverlay(); },
    confirmend() { overlay = null; g.phase = 'over'; S.logForm = blankLog(g); S.logForm.result = S.logForm.result || 'Abandoned'; S.screen = 'log'; render(); window.scrollTo(0, 0); },
    endnolog() { overlay = null; renderOverlay(); S.logForm = null; S.game = null; S.screen = 'home'; render(); window.scrollTo(0, 0); },
    skiplog() { S.logForm = null; if (S.game && S.game.phase === 'over') S.game = null; S.screen = 'home'; render(); window.scrollTo(0, 0); },
    finish() { g.phase = 'over'; S.logForm = blankLog(g); S.screen = 'log'; render(); window.scrollTo(0, 0); },
    addlp() { S.logForm.players.push({ name: '', hero: '', score: '' }); render(); },
    rmlp() { S.logForm.players.pop(); render(); },
    savelog() {
      const f = S.logForm; S.history.unshift(JSON.parse(JSON.stringify(f))); S.logForm = null;
      if (S.game && S.game.phase === 'over') S.game = null;
      S.screen = 'history'; render(); window.scrollTo(0, 0);
    },
    copylog() {
      const txt = S.history.map(logText).join('\n\n');
      navigator.clipboard?.writeText(txt).then(() => { const c = document.getElementById('copied'); if (c) c.textContent = 'Copied.'; }, () => { const c = document.getElementById('copied'); if (c) c.textContent = 'Copy was blocked.'; });
    },
    vsearch() { viewerSearch(); },
    tiles() { overlay = { type: 'tiles' }; renderOverlay(); },
    tilesback() { returnTile(g); render(); },
    tilesswap() { swapCity(g, picker([])); render(); },
    tilesdrop() { delete g.tiles; render(); },
    async tilesbuild() {
      if (tilesBusy) return;
      tilesBusy = true; render();
      const { bytes, src } = await randomBytes(200);
      tilesBusy = false;
      if (S.game !== g || g.phase !== 'setup') { render(); return; }
      g.tiles = buildTiles(g, picker(bytes)); g.tiles.src = src; render();
    }
  })[a]?.();
});
window.addEventListener('resize', () => { if (overlay && overlay.type === 'viewer') drawViewer(); });

window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data ?? null);
}
