/* Step-by-step flows. Each builder takes the game (g) and returns steps:
   { title, sub, icon, body (markup), list: [markup], note, refs: [[doc,page,phrase]] } */

function scen(g) { return SCENARIOS.find(s => s.id === g.scenario); }
function realN(g) { return g.players.length; }
function hasDummy(g) { const s = scen(g); return !!(s.dummy && s.dummy(realN(g)) && !(s.dummyOptional && g.noDummy)); }
function hasVolkare(g) { return !!scen(g).volkare; }
function diceCount(g) { const s = scen(g); return realN(g) + 2 + (s.blitz || s.relic ? 1 : 0) + (hasVolkare(g) ? 1 : 0); }
function unitCount(g) { return diceCount(g); }
function vdiff(g) {
  const s = scen(g); if (!s.difficulty) return null;
  const n = realN(g), c = s.difficulty.combat[g.combatLevel || 'Daring'], r = s.difficulty.race[g.raceLevel || 'Fair'];
  return { city: c.city[n - 1], volkare: c.volkare[n - 1], wounds: r.wounds, units: r.units[n - 1], unitWord: s.difficulty.unitWord };
}
function isCoopOrSolo(g) { const s = scen(g); return /Solo|Cooperative/.test(s.type) || realN(g) === 1; }

/* ---------------- Setup ---------------- */
function setupSteps(g) {
  const s = scen(g), n = realN(g), m = s.map(n), d = vdiff(g), dummy = hasDummy(g), volk = hasVolkare(g);
  const steps = [];
  const mapNotes = m.notes.slice();
  if (d) mapNotes.unshift('City level (' + (g.combatLevel || 'Daring') + '): ' + d.city + '.');

  steps.push({ title: s.name, sub: s.type + ' · ' + s.rounds(n) + ' Rounds (' + Math.ceil(s.rounds(n) / 2) + ' Day, ' + Math.floor(s.rounds(n) / 2) + ' Night)', art: s.art,
    body: s.blurb + '<br><br>Agree on the scenario and any variant rules <b>before</b> anyone picks a Hero.',
    list: s.rules.length ? s.rules : null, listTitle: 'Special rules for this scenario',
    note: '<b>Scenario end:</b> ' + s.end + '<br><b>Scoring:</b> ' + s.scoring,
    refs: [s.ref, ['core', 1, 'Choose a scenario']] });

  steps.push({ title: 'Choose Heroes and Round Order', icon: 'command',
    body: (n === 1 ? 'Pick your Hero and take all of its components: Hero card and figure, 16 Basic Action cards (symbol in the upper right corner), Level tokens, Skill tokens, Skill Description card, Shield tokens and Round Order token.'
      : 'Decide an order for Hero selection. In that order each player picks a Hero and takes all of its components (Hero card and figure, 16 Basic Actions, Level tokens, Skills, Skill Description card, Shields, Round Order token).<br><br>Stack the Round Order tokens in a column: first to pick on top, last at the bottom. In the first Round the player who picked <b>last</b> chooses a Tactic first.'),
    list: g.players.map(p => esc(p.name) + (p.hero ? ': ' + heroName(p.hero) : '')),
    listTitle: 'Players',
    refs: [['core', 1, 'Player Order/Hero Selection']] });

  if (dummy) steps.push({ title: 'Prepare the Dummy player', icon: 'command',
    body: 'Randomly choose a Hero that nobody plays. You only need its Hero card, Round Order token and 16 Basic Action cards.',
    list: ['Look at the three coloured dots at the bottom of its Hero card: put one [[crystal]] of each of those colours in the Dummy’s Inventory.',
      'Shuffle its 16 Basic Actions: that is the Dummy’s Deed deck.',
      'The Dummy does not count for the number of dice or Units.',
      n === 1 ? 'Solo: also shuffle the Dummy Hero’s Skill tokens (without its competitive [[interactive-skill|interactive Skill]]) face down. Each time you gain a Skill, reveal one of these into the [[common-skill-offer|Common Skill offer]].' : null].filter(Boolean),
    refs: [['core', 15, 'After players choose their Heroes, randomly choose one']] });

  if (volk) steps.push({ title: 'Prepare General Volkare', art: 'legion',
    body: 'Difficulty: <b>' + (g.combatLevel || 'Daring') + '</b> combat, <b>' + (g.raceLevel || 'Fair') + '</b> race. [[volkare|Volkare]] replaces the Dummy player and counts as a player (dice and Units).',
    list: ['Take Volkare’s token and put one mana die on it.',
      'Deal <b>' + d.volkare + '</b> enemy tokens face down next to it (his army). With a very large army you may hand them over before the first fight.',
      'Build his deck: 16 Basic Actions of a Hero nobody plays + the 4 interactive Spells (109-112) + <b>' + d.wounds + '</b> Wounds. Shuffle very well.',
      'Place the ' + (s.volkare === 'quest' ? 'Volkare’s Quest' : 'Volkare’s Return') + ' scenario card next to the map, oriented exactly like the map.',
      'Put the Volkare figure on Volkare’s Camp space.',
      d.unitWord + ' Units: put <b>' + d.units + '</b> crystals of different colours on the first ' + d.units + ' slots of the Unit offer; those slots keep their colour all game.'],
    refs: [s.ref, ['exp', 7, 'GENERAL VOLKARE']] });

  steps.push({ title: 'Fame and Reputation board', icon: 'fame',
    body: 'Each player puts one Shield on the <b>0</b> space of the Fame track and one on the central <b>0</b> of the [[reputation|Reputation]] track.',
    list: [s.blitz ? 'This scenario: start on <b>1 Fame</b> and <b>+2 Reputation</b>; each time you cross a line on the Fame track gain 1 extra Fame.' : null,
      s.relic ? 'Lost Relic: start on <b>9 Fame</b>, at level 3 (see the Higher Level setup step).' : null].filter(Boolean),
    refs: [['core', 3, 'Fame and Reputation board']] });

  steps.push({ title: 'Enemy and Ruin tokens', icon: 'orcs',
    body: 'Sort the round [[enemy-token|enemy tokens]] and hexagonal [[ruins|Ruins tokens]] by their backs into seven face down piles, with room for a discard pile next to each:',
    list: ['Green: [[orcs|Orc Marauders]] (rampaging)', 'Gray: [[keep|Keep]] garrisons', 'Violet: [[magetower|Mage Tower]] defenders, and the defender when you burn a [[monastery|Monastery]]', 'Brown: monsters for [[dungeon|Dungeons]], [[monsterden|Monster Dens]] and [[spawning|Spawning Grounds]]', 'Red: [[draconum|Draconum]] (rampaging, and in [[tomb|Tombs]])', 'White: [[city|City]] garrisons', 'Yellow hexes: [[ruins|Ancient Ruins]]'].filter(Boolean),
    note: 'If a pile runs out, reshuffle its discards.' + (s.tezla ? '<br><br>Shades of Tezla: sort the faction tokens of the required faction(s) into separate piles (put a mana token next to each pile to tell them apart). Shuffle the two sets of [[faction-token|faction tokens]] face down.' : ''),
    refs: [['core', 3, 'Enemy and Ruin token piles']] });

  steps.push({ title: 'Artifacts, Wounds, Spells and Advanced Actions', icon: 'special',
    body: 'Shuffle the [[artifact|Artifacts]] face down (they are never displayed). Stack the [[wound|Wound]] cards face up.',
    list: [s.removeCompetitive || n === 1 ? 'Remove the four competitive Spells (109-112: Mana Meltdown, Mana Claim, Mind Read, Energy Flow) from the Spell deck' + (volk ? ' (they go into Volkare’s deck).' : '.') : null,
      'Shuffle the Spells and reveal 3 as the [[spell-offer|Spell offer]].',
      'Shuffle the Advanced Actions and reveal 3 as the [[aa-offer|Advanced Action offer]].',
      g.scenario === 'first-recon' ? 'First Reconnaissance: you may leave both offers unrevealed until they are needed.' : null,
      'Leave space for the [[common-skill-offer|Common Skill offer]].'].filter(Boolean),
    refs: [['core', 3, 'Spells deck and Spell offer']] });

  steps.push({ title: 'Units and the Unit offer', icon: 'village',
    body: 'Shuffle the [[regular-unit|Regular]] (silver back) and [[elite-unit|Elite]] (gold back) Unit decks separately. Reveal <b>' + unitCount(g) + '</b> Regular Units as the [[unit-offer|Unit offer]] (real players + 2' + (unitCount(g) > n + 2 ? ', +1 for this scenario' : '') + ').',
    list: [g.scenario === 'first-recon' ? 'Elite Units are not used. For a first game make sure at least one Unit shows the village icon on its left side; otherwise reshuffle and deal again.' : null,
      g.scenario === 'conquer-hold' ? 'Remove the level IV (city-only) Units from the Elite deck.' : null,
      s.relic ? 'Remove the Elite Units that can only be recruited in cities.' : null,
      'Later, each Monastery on the map adds one Advanced Action card to this offer.'].filter(Boolean),
    refs: [['core', 3, 'Regular Unit deck and Elite Unit deck']] });

  steps.push({ title: 'Day/Night board and the Source', art: 'night',
    body: 'Put the Day/Night board <b>Day side up</b>. The left part shows [[terrain|terrain move costs]]. The right part is [[source|the Source]]: roll <b>' + diceCount(g) + '</b> [[mana-die|mana dice]] and place them there.',
    list: ['At least half the dice must show basic colours (red, blue, white, green). If not, reroll all gold and black dice together until they do.',
      'Black dice are [[depleted]] during the Day.',
      'Put unused dice and the mana tokens ([[crystal|crystals]]) in the bank.'],
    refs: [['core', 3, 'Day/Night board. At the start of the game, put it day side up']] });

  steps.push({ title: 'Tactic cards', icon: 'skill-round',
    body: 'Display the six Day [[tactics|Tactic cards]] face up. Put the Night Tactics aside; they are used in Night Rounds.',
    note: s.tactics && s.tactics(n) ? '<b>This scenario:</b> ' + s.tactics(n) : null,
    refs: [['core', 3, 'Displayed Day Tactics']] });

  steps.push({ title: 'Build the Tile deck', icon: 'city', tiles: 'build',
    body: 'Form the Tile deck for this scenario:',
    list: ['<b>' + m.countryside + '</b> [[countryside-tile|Countryside]] tiles (green back)' + (g.scenario === 'first-recon' ? ', sorted by number' : ', chosen randomly') + '.',
      '<b>' + m.city + '</b> Core city tile' + (m.city > 1 ? 's' : '') + ' and <b>' + m.noncity + '</b> Core non-city tile' + (m.noncity !== 1 ? 's' : '') + ' (brown back). Separate city tiles (city icon in the middle) from non-city ones and pick randomly unless the scenario names them.',
      'Shuffle the brown tiles together, then put the shuffled green tiles on top.',
      g.campVariant ? 'Volkare’s Camp variant: ' + g.campVariant : null].concat(mapNotes).filter(Boolean),
    refs: [['core', 3, 'Tile deck. The Scenario description says how many tiles']] });

  steps.push({ title: 'Lay out the map', icon: 'keep', tiles: 'start',
    body: 'Map shape: <b>' + shapeLink(m.shape) + '</b>. Put the starting tile <b>' + m.start + ' side</b> up and reveal ' + (m.start === 'A' ? '<b>two</b>' : '<b>three</b>') + ' tiles from the Tile deck in the positions shown in the rulebook, oriented like the starting tile.',
    list: ['For every revealed site check its Site Description card ("When revealed"):',
      '> [[orcs|Orc Marauders]] and [[draconum|Draconum]]: draw an enemy of that colour face up.',
      '> [[keep|Keep]] gray / [[magetower|Mage Tower]] violet: draw face down (revealed by Day when a Hero is adjacent).',
      '> [[ruins|Ancient Ruins]]: a yellow token face up by Day.',
      '> [[monastery|Monastery]]: add one Advanced Action to the Unit offer.',
      'Keep the Site Description cards, Scoring card, City cards and City figures within reach.'],
    refs: [['core', 14, 'MAP SHAPE'], ['core', 3, 'Map. According to the scenario description']] });

  const out = isCoopOrSolo(g) ? 'competitive' : 'cooperative', keep = out === 'competitive' ? 'cooperative' : 'competitive';
  const symbol = { competitive: 'black head symbol', cooperative: 'white head symbol' };
  const picked = g.players.filter(p => INTERACTIVE_SKILLS[p.hero]), unpicked = g.players.filter(p => !INTERACTIVE_SKILLS[p.hero]);
  steps.push({ title: 'Remove one Skill token', icon: 'skill-interactive',
    sub: (n === 1 ? 'Solo' : keep === 'cooperative' ? 'Cooperative' : 'Competitive') + ' game',
    body: 'Each Hero has two [[interactive-skill|interactive Skills]], and only one is used. In a <b>' + (n === 1 ? 'solo' : keep) + '</b> game, put the <b>' + out + '</b> one (' + symbol[out] + ') back in the box.',
    pics: picked.map(p => ['skill-' + p.hero + '-' + out, heroName(p.hero) + (n > 1 ? ' (' + p.name + ')' : '') + ': remove ' + INTERACTIVE_SKILLS[p.hero][out]]),
    list: unpicked.map(p => esc(p.name) + ' has no Hero picked in the app: see [[interactive-skill|every Hero’s Skills]].').concat(
      'Use the Skill Description card that shows the ' + keep + ' Skill (' + symbol[keep] + ').',
      n === 1 && (dummy || volk) ? 'Do the same for the ' + (dummy ? 'Dummy player’s Hero' : 'extra Hero whose Skills go to the [[common-skill-offer|Common Skill offer]]') + ': see [[interactive-skill|every Hero’s Skills]].' : []),
    refs: [['core', 3, 'Pile of Skill tokens'], ['walk', 5, 'Two of these skills are interactive skills']] });

  steps.push({ title: 'Each player’s area', icon: 'levelup',
    body: 'Every player sets up in front of them:',
    list: ['Hero card (Inventory in its lower part).',
      'Level tokens stacked face up, <b>1-2</b> on top (Armor 2, Hand limit 5). Put the 6th, blank one shield side up in your Unit area: your first [[command-token|Command token]].',
      'Skill tokens: shuffle the 10 that are left face down.',
      'Shuffle your 16 Basic Actions into your Deed deck and draw <b>5</b> cards (your [[hand-limit|Hand limit]]).',
      'Keep your figure off the map: it enters through the [[portal]] on your first turn.',
      'Leave room for your play area, discard pile, Units and gained Skills.'],
    refs: [['core', 3, 'PLAYER AREA']] });

  if (s.relic) steps.push({ title: 'Start at level 3', icon: 'levelup',
    body: 'Lost Relic uses the Starting at a Higher Level variant, before the offers are dealt:',
    list: ['Draw 2 Skills, keep one, put the other in the Common Skill offer (once for level 3).', 'Take the Command tokens for level 3 and 2 crystals of the colours at the bottom of your Hero card.',
      'Deal yourself 5 Advanced Actions, 4 Regular Units, 3 Spells and 2 Artifacts. Take 1 Advanced Action free, then spend 18 Influence: AA 6, Unit at its cost, Spell 9 (or 7 + crystal), Artifact 12, crystal 3. Leftover Influence = 1 Fame.',
      'Shuffle bought cards into your deck, then draw to your Hand limit.'],
    refs: [['exp', 28, 'STARTING AT A HIGHER LEVEL']] });

  if (g.scenario === 'mines' || g.scenario === 'druid' || g.scenario === 'dungeon-lords' || s.tezla || s.relic)
    steps.push({ title: 'Scenario-specific setup', art: s.art,
      body: 'Remember these while revealing tiles:', list: s.rules, refs: [s.ref] });

  steps.push({ title: 'Ready to start', art: 'logo',
    body: 'Round 1 is a <b>Day</b>. The “Prepare the Round” step is skipped in the first Round because setup did it. Next: choose Tactics.' + (dummy ? ' The Dummy player is ready.' : '') + (volk ? ' Volkare is ready to march.' : ''),
    refs: [['core', 4, 'skip this step for the first Round']] });
  return steps;
}

/* ---------------- Round ---------------- */
function prepareSteps(g) {
  const s = scen(g), night = isNight(g), dummy = hasDummy(g), n = realN(g);
  const steps = [];
  steps.push({ title: 'Flip the Day/Night board', art: night ? 'night' : 'wizard',
    body: 'It is now <b>' + (night ? 'Night' : 'Day') + '</b>. ' + (night ? 'Forest costs 5, desert 3. [[gold-mana|Gold]] mana cannot be used; [[black-mana|black]] powers Spells. Garrisons and Ruins are hidden. See [[night-rules|Night rules]].' : 'Forest costs 3, desert 5. Gold mana is wild; black cannot be used.'),
    refs: [['core', 4, 'Flip the Day/Night Board']] });
  steps.push({ title: 'Reset the Source', icon: 'special',
    body: 'Reroll all <b>' + diceCount(g) + '</b> dice in [[source|the Source]]. At least half must show basic colours: reroll gold and black together until true.',
    refs: [['core', 4, 'Reset the Source']] });
  steps.push({ title: 'Create a new Unit offer', icon: 'village',
    list: ['Put all Unit cards in the offer on the bottom of their decks; Advanced Actions in the Unit offer go to the bottom of the Advanced Action deck.',
      'Deal <b>' + unitCount(g) + '</b> new Units. If no Core tile is revealed yet, Regular only; otherwise alternate Elite, Regular, Elite…',
      'Add one Advanced Action for each unburned [[monastery|Monastery]] on the map.',
      hasVolkare(g) ? 'Volkare: the first Units go to the crystal-marked slots.' : null,
      g.scenario === 'conquer-hold' ? 'Conquer and Hold: Elite Units only from the second half of the game.' : null].filter(Boolean),
    refs: [['core', 4, 'Create a new Unit offer']] });
  steps.push({ title: 'Refresh the Advanced Action and Spell offers', icon: 'levelup',
    list: ['Advanced Actions: take the lowest card' + (dummy ? ' and <b>add it to the Dummy’s deck, then shuffle the Dummy’s deck</b>' : ' and put it on the bottom of the deck') + '. Slide the others down and add a new card on top.',
      'Spells: put the lowest on the bottom of the deck, slide the others down and add a new card on top.' + (dummy ? ' <b>Give the Dummy a crystal of that Spell’s colour</b> (no limit of 3 for the Dummy).' : '')],
    refs: [['core', 4, 'Refresh the Advanced Action offer'], ['core', 15, 'When preparing a new Round']] });
  steps.push({ title: 'Collect and display Tactics', icon: 'skill-round',
    body: 'Collect last Round’s Tactic cards and display the ' + (night ? 'Night' : 'Day') + ' set face up.' + (s.tactics && s.tactics(n) ? '<br><br><b>This scenario:</b> ' + s.tactics(n) : ''),
    refs: [['core', 4, 'Collect Tactic cards']] });
  steps.push({ title: 'Every player resets', icon: 'command',
    list: ['Flip Banner Artifacts and Skill tokens face up. You may discard Banners from your Units.',
      'Ready all Units, including Wounded ones (Wounds stay).',
      'Shuffle <b>all</b> your Deed cards (hand, deck, discards, Wounds) into a new Deed deck.',
      'Draw up to your [[hand-limit|Hand limit]] (+Keep or city bonus if on or next to one).',
      s.roundStart || null].filter(Boolean),
    refs: [['core', 4, 'Flips all Banner Artifacts and Skill tokens']] });
  return steps;
}

function tacticsStep(g) {
  const s = scen(g), n = realN(g);
  return { title: 'Choose Tactics', icon: 'skill-round',
    body: (s.tactics && s.tactics(n) ? s.tactics(n) + '<br><br>' : '') +
      'Players pick from the displayed ' + (isNight(g) ? 'Night' : 'Day') + ' [[tactics|Tactics]]: lowest Fame first; ties go to the player whose Round Order token is lower.' + (g.round === 1 && n > 1 ? ' (Round 1: the player who picked their Hero last chooses first.)' : ''),
    list: ['Follow any “when you take this Tactic” instructions.', 'Rearrange the Round Order tokens by Tactic number, lowest on top.', 'Set aside unclaimed Tactics.'],
    refs: [['core', 4, 'Each player chooses one Tactic card displayed']] };
}

function shapeLink(sh) {
  return sh.replace(/Wedge, no limitations|Open, limited to [34] columns|Fully Open|Wedge/g, m =>
    '[[' + (m === 'Wedge' ? 'map-wedge' : m === 'Fully Open' ? 'map-open' : /limited/.test(m) ? 'map-open-limited' : 'map-wedge-free') + '|' + m + ']]');
}
/* ---------------- Turn ---------------- */
function startTurnChecks() {
  return { title: 'Start of your turn',
    list: ['Effects “before your turn” and Skills from your previous turn: interactive Skills you placed in the centre expire now.',
      'Is your [[round-order|Round Order token]] face down? Flip it back and skip this turn (and you cannot announce End of the Round).',
      'On a [[glade|Magical Glade]]: gain a gold (Day) or black (Night) mana token.',
      'Is your Deed deck empty? You may [[end-of-round|announce the End of the Round]]; you must if your hand is empty too.'],
    refs: [['core', 6, 'A Player’s Turn'], ['core', 24, 'TURN SEQUENCE OVERVIEW']] };
}

function moveSteps(g) {
  return [{ title: 'Movement', icon: 'move',
    body: 'Play Move effects ({{move}} cards, Skills, Units, or any card [[sideways|sideways]] for Move 1) and spend the points space by space. Costs per terrain: [[terrain|Movement costs]].',
    list: [
      '[[explore|Explore]]: 2 Move points to reveal a new tile next to you. You may alternate moving and exploring, and play more cards after a reveal.',
      'You cannot enter a [[rampaging|rampaging]] enemy’s space. Moving from one space next to it to another space next to it <b>provokes</b> it: movement ends and you must fight.',
      'Entering an unconquered Keep, Mage Tower or City is an [[assault]]: movement ends, -1 Reputation, combat.',
      '[[adventure-site|Adventure sites]] do not stop you.',
      'Ending on another Hero’s space is an attack on them ([[pvp|Player vs Player]]), unless not allowed.',
      'Special {{special}} and healing {{heal}} effects can be played any time.'],
    note: 'Unspent Move points are lost when you start your action. You cannot move after your action.',
    refs: [['core', 7, 'Movement'], ['core', 7, 'During movement, you can reveal new map tiles']] }];
}

function actionChoice() {
  return { title: 'Action', icon: 'attack',
    body: 'Take <b>one</b> action (or none). If your movement forced combat (assault, provoked enemy, another Hero), that is your action.',
    refs: [['core', 6, 'If there are no mandatory actions, you may choose to perform']] };
}

const SITE_INTERACT = {
  village: ['Recruit Units with the village icon ({{rc-village}}) at their cost.', 'Buy [[heal|Healing]]: 3 Influence per point.', '(Plundering is done before your turn, not as the action.)'],
  monastery: ['Recruit Units with the monastery icon ({{rc-monastery}}).', 'Buy Healing: 2 Influence per point.', 'Learn the Advanced Action from the Unit offer: 6 Influence (onto your Deed deck; the offer is not refilled).'],
  keep: ['Only in a Keep you own (or an ally’s empty Keep).', 'Recruit Units with the keep icon ({{rc-keep}}).'],
  magetower: ['Conquered Mage Tower.', 'Recruit Units with the mage tower icon ({{rc-magetower}}).', 'Buy a Spell from the offer: 7 Influence + one mana of the Spell’s colour (onto your Deed deck, refill the offer).'],
  city: ['Conquered city: +1 Influence per Shield you have on the City card.', '<b>White</b>: recruit all Unit types, including city-only ones ({{rc-city}}); 2 Influence adds an Elite Unit to the offer.', '<b>Blue</b>: buy Spells as in a Mage Tower.', '<b>Red</b>: buy Artifacts for 12 each (drawn at end of turn).', '<b>Green</b>: 6 Influence for an Advanced Action from the offer or the top of the deck.'],
  camp: ['Lost Legion Refugee Camp: recruit any Unit (village price; Keep/Tower/Monastery Units +1; city-only +3).']
};

function interactionSteps(site) {
  return [{ title: 'Interact with the locals', icon: 'influence',
    body: 'At ' + ({ village: 'a [[village|Village]]', monastery: 'a [[monastery|Monastery]]', keep: 'your [[keep|Keep]]', magetower: 'a [[magetower|Mage Tower]]', city: 'a conquered [[city|City]]', camp: 'a [[refugee-camp|Refugee Camp]]' }[site] || 'this site') + ':',
    list: ['Apply your [[reputation|Reputation]] modifier once, now (on ✕ you cannot interact).',
      'Play Influence {{influence}}: cards, Skills, Units, or any card [[sideways|sideways]] for Influence 1.']
      .concat(SITE_INTERACT[site] || [])
      .concat(['Buy any number of things you can pay for. A new Unit needs a free [[command-token|Command token]] (or disband one). You can use a new Unit right away, but not to pay its own cost.']),
    refs: [['core', 8, 'Interacting with Locals']] }];
}

const COMBAT_START = {
  rampaging: 'Rampaging enemy (provoked or challenged). Not fortified. Win: remove the token, +1 Reputation (Orcs) or +2 (Draconum).',
  fortified: 'Assault on a Keep, Mage Tower or City. -1 Reputation. Defenders are [[fortified]]. You may also challenge rampaging enemies adjacent to the site (they are not fortified and need not be beaten to conquer).',
  adventure: 'Adventure site you entered as your action. You cannot challenge extra enemies. Dungeon and Tomb: Night rules, no Units.',
  monastery: 'Burning a Monastery: -3 Reputation, draw a violet enemy. No Units.',
  pvp: 'Another Hero. See [[pvp|Player vs Player combat]] (rulebook p.12).'
};

function combatSteps(kind) {
  const st = [];
  st.push({ title: 'Combat begins', art: 'demon',
    body: COMBAT_START[kind] + '<br><br>Draw and reveal all the enemies you have to fight. Only one combat per turn. Healing cannot be used during combat.',
    listTitle: 'Check each enemy’s icons',
    list: ['[[fortified|Fortified]] ({{fortified}}): only Siege attacks in the Ranged and Siege phase.',
      'Resistances ({{res-physical}} {{res-fire}} {{res-ice}}): matching attacks are halved. See [[elements]].',
      '[[swift|Swift]] ({{swift}}): you need double Block.',
      '[[brutal|Brutal]] ({{brutal}}): unblocked, it deals double damage.',
      '[[poison|Poison]] ({{poison}}): extra Wounds.',
      '[[paralyze|Paralyze]] ({{paralyze}}): a wounded Unit is destroyed; a wounded Hero discards non-Wound cards.',
      '[[summon|Summon]] ({{summon}}): draws a brown monster to attack instead.',
      '[[elusive|Elusive]] ({{elusive}}): higher Armor unless all its attacks were blocked.',
      '[[arcane-immunity|Arcane Immunity]] ({{arcane}}): ignores non-Attack/Block effects.',
      '[[assassination|Assassination]] ({{assassin}}): its damage must go to the Hero.'],
    note: 'Keep each phase’s cards in their own column.',
    refs: [['core', 8, 'Combat starts by drawing and/or revealing all enemies']] });
  if (kind === 'pvp') {
    st.push({ title: 'Player vs Player', icon: 'attack',
      list: ['Defender decides: fully attend (may use a die, Skills, special/healing after; flips Round Order token and skips next turn) or partially attend.',
        'Ranged/Siege phase: starting with the defender, take turns playing Ranged/Siege attacks until both pass. The blocker reduces an attack by 1 per 2 Block.',
        'Melee phase: starting with the aggressor; Block reduces 1 for 1. Remaining damage wounds, pushes the opponent away, or steals an Artifact (5).',
        'If the opponent retreats: +1 Fame if they have more Fame, +2 per level they are above you.'],
      refs: [['core', 12, 'Player versus Player Combat'], ['summary', 2, 'PLAYER VS PLAYER COMBAT']] });
    return st;
  }
  st.push({ title: '1 · Ranged and Siege Attack phase', icon: 'attack',
    body: 'Optionally attack before they strike. Choose one or more targets, then play Ranged or Siege Attacks.',
    list: ['Any fortified target: Siege only. Fortified twice (ability + site): cannot be targeted now.',
      'Cards cannot be played [[sideways|sideways]] here.',
      'Resistances halve matching attacks ([[elements]]).',
      'Total ≥ total Armor of the targets: all are defeated. Gain their Fame now; level ups wait until end of turn.',
      'Less than enough does nothing and does not carry over.',
      'Group separate attacks for fortified/resistant enemies.'],
    refs: [['core', 9, 'RANGED AND SIEGE ATTACK PHASE']] });
  st.push({ title: '2 · Block phase', icon: 'armor',
    body: 'Every surviving enemy attacks. First, enemies with [[summon|Summon]] ({{summon}}) draw a brown monster that attacks instead.',
    list: ['Choose one enemy attack at a time and play Block (any card [[sideways|sideways]] = Block 1, physical).',
      'Efficient vs inefficient: Ice/Cold Fire blocks against Fire; Fire/Cold Fire against Ice; only Cold Fire against Cold Fire. Inefficient blocks are halved.',
      '[[swift|Swift]] ({{swift}}): you need twice its Attack.',
      'Block total ≥ attack: it is blocked (no damage). Less does nothing at all.',
      'Block points cannot be saved for later.'],
    refs: [['core', 9, 'BLOCK PHASE']] });
  st.push({ title: '3 · Assign Damage phase', icon: 'brutal',
    body: 'Each unblocked enemy deals its Attack as damage, or double for [[brutal|Brutal]] ({{brutal}}).<br><br><b>You choose who takes the damage.</b> Handle the unblocked enemies one at a time, in any order. Put each enemy\'s damage on any of your unwounded Units (Ready or Spent), on your Hero, or split it between them. Everything must be assigned; Units are optional, and whatever you don\'t give to Units goes to your Hero.<br><br><button class="chip demo" data-term="assign-damage">How to assign damage, step by step</button>',
    list: ['To an unwounded Unit (Ready or Spent): it takes a Wound, damage is reduced by its Armor. Resistant Units absorb their Armor first without a Wound.',
      'The rest to your Hero: one Wound into your hand per Armor value (round up).',
      '[[poison|Poison]] ({{poison}}): a Unit gets 2 Wounds; the Hero also puts one Wound in the discard pile for each Wound taken into the hand.',
      '[[paralyze|Paralyze]] ({{paralyze}}): a wounded Unit is destroyed; a wounded Hero discards all non-Wound cards from hand.',
      '[[assassination|Assassination]] ({{assassin}}): its damage goes to the Hero only.',
      '[[knock-out|Knocked out]] when Wounds this combat reach your unmodified Hand limit: discard all non-Wound cards.'],
    refs: [['core', 9, 'ASSIGN DAMAGE PHASE']] });
  st.push({ title: '4 · Attack phase', icon: 'attack',
    body: 'Attack the remaining enemies with any attacks: regular, Ranged and Siege all count. Fortification no longer applies. Any card [[sideways|sideways]] = Attack 1 (physical).',
    list: ['Resistances still halve matching attacks.', 'Defeat targets whose total Armor you reach; gain Fame.', '[[elusive|Elusive]] ({{elusive}}): uses the lower Armor only if all its attacks were blocked.'],
    refs: [['core', 10, 'ATTACK PHASE']] });
  st.push({ title: 'Combat outcome', art: 'pvp',
    list: kind === 'fortified'
      ? ['All defenders defeated: you conquered the site and stay there. Keep or Mage Tower: mark it with your Shield (Mage Tower: Spell reward at end of turn). City: a Shield on the City card per defender you defeated; most Shields leads.',
        'Not all defeated: withdraw to the space you came from (Forced Withdrawal applies only if that space is unsafe). City defenders stay for the next assault.']
      : kind === 'rampaging' ? ['Defeated: remove the token, +1 Reputation (Orcs) / +2 (Draconum). No Shield.', 'Not defeated: it stays on its space.']
      : kind === 'monastery' ? ['Defeated: mark the Monastery (burned, now an empty space). Artifact reward at end of turn.', 'Not defeated: discard the enemy.']
      : ['All defeated: mark the site with a Shield; claim the reward at the end of your turn.', 'Dungeon or Tomb lost: discard the enemies (new ones next time).', 'Monster Den / Spawning Grounds / Ruins lost: the remaining enemies stay on the space.'],
    refs: [['core', 10, 'COMBAT OUTCOMES']] });
  return st;
}

function restSteps() {
  return [{ title: 'Rest', icon: 'heal',
    body: 'You do not move or take an action. You may still play special {{special}} and healing {{heal}} effects.',
    list: ['<b>Standard Rest</b> (you hold at least one non-Wound card): discard one non-Wound card and any number of Wounds.',
      '<b>Slow Recovery</b> (only Wounds in hand): reveal your hand and discard one Wound.',
      'Discarded Wounds go to your discard pile (they return next Round). That is not Healing.'],
    refs: [['core', 6, 'If Resting, you cannot move, initiate combat']] }];
}

function endTurnSteps() {
  return [{ title: 'End of turn', icon: 'levelup',
    body: 'Announce your turn is over and let the next player start while you finish:',
    list: ['Reroll and return any die you took from [[source|the Source]] (do this first).',
      '[[forced-withdrawal|Forced Withdrawal]] if you are not on a [[safe-space|safe space]]: backtrack, 1 Wound per space.',
      'Clear your play area: played cards to the discard pile, unused mana tokens back to the bank (crystals in your Inventory stay).',
      'Benefits of your space: [[glade|Glade]] throw away a Wound; [[mine|Mine]] gain a crystal.',
      'Combat rewards: crystals (random: roll; gold = choose, black = 1 Fame), Artifacts (draw +1, one goes to the bottom), Spells / Advanced Actions from the offer, Units from the offer.',
      '[[level-up|Level up]] for each line crossed on the Fame track.',
      'Optionally discard non-Wound cards, then draw up to your [[hand-limit|Hand limit]]. Do not reshuffle if the deck runs out.'],
    note: 'You must play or discard at least one card each turn (unless your hand was empty).',
    refs: [['core', 11, 'End of the Turn']] }];
}

function dummyTurn() {
  return { title: 'Dummy player’s turn', icon: 'command',
    list: ['Deed deck empty? The Dummy announces the End of the Round.',
      'Otherwise flip <b>3 cards</b> from its deck onto its discard pile.',
      'Look at the colour of the last flipped card. If the Dummy has crystals of that colour, flip that many more cards.',
      'Not enough cards: flip what you can; it announces the End of the Round next turn.'],
    refs: [['core', 15, 'When it is the Dummy player']] };
}

function volkareTurn(g) {
  const q = scen(g).volkare === 'quest';
  return { title: 'Volkare’s turn', art: 'legion',
    body: 'Reveal the top card of Volkare’s deck. Volkare never announces the End of the Round and his deck is never reshuffled.',
    list: ['<b>Wound</b>: he camps. Roll his die; if a crystal-marked Unit slot of that colour still holds a Unit, remove it' + (q ? '.' : ' and add a gray enemy to his army.'),
      '<b>Non-Wound</b>: first reroll one Source die of that colour (Day: gold if none).',
      q ? '<b>Green/blue/white Action</b>: move one space in that direction (over unexplored tiles). Next to the portal he moves onto it; on the portal he wins.' : '<b>Green/blue/white Action</b>: move one space in that direction (revealing tiles); after the city is revealed, always toward the city.',
      '<b>Red Action</b>: attack an adjacent Hero (most Fame). Red Spell: up to 2 spaces away.',
      '<b>Spell</b>: act twice.', 'A Hero he reaches may retreat (2/3/4 Wounds by Day/Night pair) or fight his whole army.',
      'Out of cards: Frenzy, each turn acts as a blue Spell.'],
    refs: [['exp', q ? 16 : 13, 'Volkare\'s figure moves across the map']] };
}

function endRoundAnnounce() {
  return { title: 'End the Round', icon: 'skill-round',
    body: 'Instead of playing your turn you can announce the End of the Round. Check these before you do:',
    list: ['You may announce it only if your <b>Deed deck is empty</b> at the start of your turn, and nobody has announced it yet.',
      'If your Deed deck <b>and</b> your hand are both empty, you <b>must</b> announce it.',
      'If you still have cards in hand, it is your choice: play your turn with them, or announce.',
      'Announcing forfeits your turn: it ends at once. You get nothing from the space you stand on (no crystal from a mine, no Magical Glade).',
      'You cannot announce on a turn where you had to flip your Round Order token back up.',
      'Each other player then takes <b>one last turn</b>, and the Round ends.',
      'Once it is announced, nobody can attack another Hero or start a cooperative city assault.',
      'If the scenario end is also triggered, final turns follow whichever came first.',
      'If someone already announced it and your deck and hand are both empty, you just forfeit your turn.'],
    refs: [['core', 6, 'If your Deed deck is empty at the start of your turn'], ['core', 4, 'announce the End of the Round']] };
}
function endRoundStep(g) {
  const s = scen(g), last = g.round >= s.rounds(realN(g)) || !!g.scenarioEnd;
  return { title: 'End of Round ' + g.round, art: isNight(g) ? 'night' : 'wizard',
    body: last ? 'This was the last Round of the scenario: the game is over. Score it and log it.' : 'The Round is over. Next comes Round ' + (g.round + 1) + ' (' + (isNight(g) ? 'Day' : 'Night') + ').',
    list: [(s.roundEnd && s.roundEnd[g.round]) || null,
      s.tactics && /remove/.test(s.tactics(realN(g)) || '') ? 'Remove the used Tactics as this scenario requires.' : null,
      'Wounds in hand are shuffled back with the rest of your deck at the start of the next Round.',
      'Check the scenario end condition: ' + s.end].filter(Boolean),
    refs: [['core', 4, 'Check the Scenario description to see whether the game is']] };
}

function isNight(g) { return g.round % 2 === 0; }
function heroName(id) { const h = HEROES.find(x => x.id === id); return h ? h.name : id; }
