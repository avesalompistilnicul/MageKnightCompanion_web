/* Component pictures and anatomy diagrams for term popups.
   Images are cropped from the Game Walkthrough, the Rulebook and the Expansion rulebook.
   pics: [[file, caption]]; anat: {img, cap, pts: [[x%, y%, label]]} */

Object.assign(TERMS, {
  'assign-damage': { t: 'How to assign damage', cat: 'Combat',
    x: '<button class="chip demo" data-act="dmganim"><img class="ic" alt="" src="assets/icons/attack.png"> Watch it animated</button><b>You choose who takes the damage.</b> Handle the unblocked enemies one at a time, in any order. Each enemy\'s damage can go to any of your unwounded Units (Ready or Spent), to your Hero, or be split between them. All of it must be assigned; Units are optional, and whatever you don\'t give to Units goes to your Hero.' +
      '<ol class="fx steps">' +
      '<li><b>Pick an unblocked enemy.</b> Its damage equals its Attack, or double for [[brutal|Brutal]] ({{brutal}}).</li>' +
      '<li><b>Choose a target:</b> an unwounded Unit or your Hero. A Unit that is already Wounded cannot take damage. [[assassination|Assassination]] ({{assassin}}): this enemy\'s damage can only go to your Hero.</li>' +
      '<li><b>Damage to a Unit:</b> put a Wound card on it, then subtract its Armor from the damage. The Unit is Wounded even if the damage was lower than its Armor.<ul class="fx">' +
        '<li><b>Resistant Unit</b> (its resistance matches the attack\'s element): first subtract its Armor without wounding it; if damage remains, wound it and subtract its Armor again. It absorbs up to twice its Armor. If it took damage without being Wounded, it cannot be assigned damage again this combat.</li>' +
        '<li>[[poison|Poison]] ({{poison}}): the Unit gets 2 Wounds instead of 1.</li>' +
        '<li>[[paralyze|Paralyze]] ({{paralyze}}): the Unit is destroyed (removed from the game).</li></ul></li>' +
      '<li><b>Repeat with another Unit</b>, or send the rest to your Hero.</li>' +
      '<li><b>Damage to your Hero:</b> put a Wound card in your hand and subtract your Armor (left number on your [[level-token|Level token]]). Repeat until the damage is used up: one Wound per Armor\'s worth of damage, rounded up (5 damage vs Armor 2 = 3 Wounds).<ul class="fx">' +
        '<li>[[poison|Poison]] ({{poison}}): for each Wound put in your hand, also put one Wound in your discard pile.</li>' +
        '<li>[[paralyze|Paralyze]] ({{paralyze}}): discard all non-Wound cards from your hand.</li></ul></li>' +
      '<li><b>[[knock-out|Knocked out]]:</b> if the Wounds put in your hand during this combat reach your unmodified Hand limit (right number on your Level token), discard all non-Wound cards from your hand at once. Wounds from cards played in this combat count too. Your Units and Skills keep working, and you keep taking Wounds if more damage comes.</li>' +
      '<li><b>Summoned monster</b> ({{summon}}): assign its damage, with its own abilities, then discard its token.</li>' +
      '<li><b>Next enemy.</b> The phase ends when every unblocked enemy\'s damage has been assigned.</li></ol>',
    ref: ['core', 9, 'ASSIGN DAMAGE PHASE'] },
  'play-card': { t: 'Playing a card', cat: 'Cards',
    x: '<b>How to play.</b> Put the card face up in your Play area and choose which effect you use. Cards stay there until the end of your turn, then go to your discard pile. Play cards only when they fit the phase: the icon in the top left corner says when ({{move}} Move, {{influence}} Influence, {{attack}} combat; {{special}} special and {{heal}} healing cards whenever allowed).<br><br>' +
      '<b>Unpowered (basic effect).</b> Play the card for free and use the top effect.<br><br>' +
      '<b>Powered (stronger effect).</b> Pay one mana of the card\'s colour (the gem in the middle and the card frame) and use the bottom effect instead. The mana can be a die from [[source|the Source]] (one per turn), a [[mana-token|mana token]], or a [[crystal]] from your Inventory. [[gold-mana|Gold]] counts as any basic colour, but only during the Day.<br><br>' +
      '<b>Sideways.</b> Any non-Wound card can be played turned sideways for Move 1, Influence 1, Attack 1 or Block 1 (never Ranged, Siege or elemental). See [[sideways|sideways]].<br><br>' +
      '<b>Spells.</b> A Spell always needs mana. Basic effect: one mana of the Spell\'s colour. Stronger effect: the Spell\'s colour <b>plus</b> one [[black-mana|black mana]], so only at Night (black mana cannot be used by Day). Each half has its own name.<br><br>' +
      '<b>Artifacts.</b> Basic effect: play it for free and keep it (it returns to your deck as usual). Stronger effect: free of mana, but the Artifact is <b>thrown away</b> (removed from the game) after use. Banner Artifacts can instead be assigned to a Unit.<br><br>' +
      '<b>Wounds</b> cannot be played at all. Cards with the same effect stack: their values add up.',
    ref: ['walk', 7, 'To play a card, you reveal it from your hand'] },
  'regular-unit': { t: 'Regular Units', cat: 'Components',
    x: 'Unit cards with a <b>silver back</b>, levels I and II. At setup the [[unit-offer|Unit offer]] is made only of Regular Units (players + 2). Recruit one at a site that matches a recruit icon on the left of the card, paying its cost in Influence.',
    ref: ['core', 3, 'Regular Unit deck and Elite Unit deck'] },
  'elite-unit': { t: 'Elite Units', cat: 'Components',
    x: 'Unit cards with a <b>gold back</b>, levels III and IV: stronger and more expensive. When the Unit offer is refreshed at the end of a Round and at least one Core tile has been revealed, deal Elite and Regular Units alternately (Elite first). In a conquered white City you can also pay 2 Influence to add an Elite Unit to the offer. Some scenarios leave them out.',
    ref: ['core', 5, 'Units are separated into two decks'] },
  'enemy-token': { t: 'Enemy tokens', cat: 'Components',
    x: 'Round tokens for enemies, sorted by back colour: green (Orc Marauders), grey (Keep garrisons), violet (Mage Tower garrisons, and the defender when you burn a Monastery), brown (monsters in Dungeons, Monster Dens and Spawning Grounds), red (Draconum, also fought in Tombs), white (City garrisons). Draw them face down; reveal when the rules say so.',
    ref: ['walk', 10, 'The number at the top is'] },
  'hero-card': { t: 'Hero card', cat: 'Components',
    x: 'The card with your Hero portrait lies in front of you. Your Level tokens sit on it, and its lower part is your [[inventory|Inventory]], where you keep [[crystal|crystals]].',
    ref: ['walk', 5, 'The card with the Hero portrait'] },
  'figure': { t: 'Hero figure', cat: 'Components',
    x: 'Your Hero on the map. Before your first turn it is off the map; on your first turn it enters on the [[portal|Magical Portal]].',
    ref: ['walk', 5, 'The card with the Hero portrait'] },
  'shield-token': { t: 'Shield tokens', cat: 'Components',
    x: 'Each Hero has a pile of Shield tokens in their colour. Two mark your position on the [[fame-board|Fame and Reputation board]]; the rest mark conquered sites, finished adventure sites and your part in city conquests.',
    ref: ['walk', 5, 'Place your Shield tokens'] },
  'level-token': { t: 'Level tokens', cat: 'Components',
    x: 'Six octagonal tokens per Hero. The top token of the pile on your [[hero-card|Hero card]] shows your Armor, Hand limit and the Levels it covers. When you level up on an odd Level, flip the top token: symbol side up it becomes a [[command-token|Command token]].',
    ref: ['walk', 5, 'Each Hero has six octagonal'] },
  'daynight-board': { t: 'Day/Night board', cat: 'Components',
    x: 'Two-sided board showing Day or Night. Its left part shows terrain Move costs for the current time; the empty area on the right is [[source|the Source]], where the mana dice lie.',
    ref: ['walk', 6, 'The two-sided Day/Night board'] },
  'fame-board': { t: 'Fame and Reputation board', cat: 'Components',
    x: 'The large track shows each player\'s [[fame|Fame]]: one row per Level. The curved track in the corner is [[reputation|Reputation]].',
    ref: ['walk', 6, 'The larger track shows'] },
  'site-card': { t: 'Site Description cards', cat: 'Components',
    x: 'One card per kind of map site. Put a site\'s card on the table the first time the site is revealed; it sums up what the site offers.',
    ref: ['walk', 4, 'There are 14 Site Description'] },
  'city-card': { t: 'City cards', cat: 'Components',
    x: 'One card per city colour, showing the city\'s garrison and its special bonus. Put it out when that city is revealed.',
    ref: ['walk', 4, 'There are four City cards'] },
  'player-area': { t: 'Player area', cat: 'Components',
    x: 'Your Hero card, Deed deck, discard pile, Units, Skills and tokens, laid out in front of you.',
    ref: ['walk', 5, 'The following diagram shows how the player'] },
});

const COMP = {
  'play-card': { ex: [
    ['basic-action', 'Action card: Swiftness (white)', 'Unpowered: play it for <b>Move 2</b>. Powered: pay one <b>white</b> mana (a white die from the Source, a white token, or a white crystal) and get <b>Ranged Attack 3</b> instead. Sideways it gives Move, Influence, Attack or Block 1.'],
    ['spell', 'Spell card: Snowstorm / Blizzard (blue)', 'By Day: pay one <b>blue</b> mana for <b>Snowstorm</b>, Ranged Ice Attack 5. At Night: pay <b>blue + black</b> for <b>Blizzard</b>: take a Wound, Siege Ice Attack 8. Without mana a Spell can only go sideways.'],
    ['artifact', 'Artifact card: Golden Grail', 'Unpowered: <b>Heal 2</b> and Fame +1 per point of Healing spent; the Grail stays in your deck. Powered (no mana needed): <b>Heal 6</b> and draw a card for each Wound healed from hand, then the Grail is <b>thrown away</b>.'],
    ['stacking', 'Stacking cards', 'Cards with the same effect add up: three cards played for Move 2 give <b>Move 6</b>. You can power some and play others plain or sideways in the same stack.']],
    anat: { img: 'action', cap: 'Where the two effects are', pts: [[13, 66, 'Basic effect: free'], [33, 76, 'Gem: the mana colour that powers the card'], [13, 89, 'Powered effect: pay that mana']] } },
  'spell-ex': { ex: [['spell', 'Example: Snowstorm / Blizzard', 'Day: one blue mana gives Snowstorm, Ranged Ice Attack 5. Night: blue + black gives Blizzard, take a Wound, Siege Ice Attack 8.']] },
  'artifact-ex': { ex: [['artifact', 'Example: Golden Grail', 'Basic: Heal 2, Fame +1 per point of Healing spent. Strong: Heal 6, draw a card per Wound healed from hand, then throw the Grail away.']] },
  'mana-die': { pics: [['dice', 'Mana dice: red, blue, green, white, gold, black']] },
  'mana-token': { pics: [['mana-tokens', 'Mana tokens in all six colours']] },
  'crystal': { pics: [['crystals', 'Crystals: basic colours only, at most 3 of each']] },
  'gold-mana': { pics: [['mana-tokens', 'Gold token (5th) among the other colours']] },
  'black-mana': { pics: [['mana-tokens', 'Black token (last) among the other colours']] },
  'source': { pics: [['dice', 'The mana dice']], anat: { img: 'source', cap: 'The Source on the Day/Night board', pts: [
    [31, 22, 'Move costs for each terrain'], [28, 64, 'Small number: a different cost at Night'], [15, 88, 'Cost of moving onto a city space'],
    [62, 50, 'The Source: the mana dice you can take from'], [93, 22, 'Depleted dice (black at Day, gold at Night) go in the darker part']] } },
  'depleted': { pics: [['dice', 'Black is depleted at Day, gold at Night']], anat: { img: 'source', cap: 'Depleted dice sit in the darker part of the Source', pts: [[93, 22, 'Depleted dice'], [62, 50, 'Dice available this turn']] } },
  'daynight-board': { pics: [['daynight-both', 'Day side and Night side']], anat: { img: 'source', cap: 'Day side with the Source', pts: [
    [31, 22, 'Move costs for each terrain'], [28, 64, 'Small number: a different cost at Night'], [15, 88, 'Cost of moving onto a city space'], [62, 50, 'The Source (mana dice)'], [93, 22, 'Depleted dice']] } },
  'terrain': { anat: { img: 'source', cap: 'Move costs printed on the Day/Night board', pts: [[31, 22, 'Move cost of each terrain (Day side shown)'], [28, 64, 'Small number: different cost at Night'], [15, 88, 'Entering a city space costs 2']] } },
  'inventory': { pics: [['crystals', 'Crystals you keep in the Inventory']], anat: { img: 'hero-card', cap: 'Hero card (Arythea)', pts: [[9, 6, 'Hero name'], [32, 33, 'Level token pile'], [50, 72, 'Inventory: keep your crystals here'], [55, 95, 'Crystals shown when the Hero is the Dummy player']] } },
  'hero-card': { pics: [['hero-pieces', 'Arythea\'s figure, Shield token and Round Order token']], anat: { img: 'hero-card', cap: 'Hero card (Arythea)', pts: [[9, 6, 'Hero name'], [32, 33, 'Your Level tokens go here'], [50, 72, 'Inventory: your crystals'], [55, 95, 'Crystals used only when this Hero is the Dummy player']] } },
  'figure': { pics: [['figure', 'Hero figure (Arythea)'], ['volkare-fig', 'Volkare\'s figure (Lost Legion)']] },
  'shield-token': { pics: [['shield', 'Shield token (Arythea)']] },
  'level-token': { anat: { img: 'level-tokens3d', ar: 0.482, cap: 'Level token, stats side and symbol side', pts: [[5, 12, 'Armor', [[13, 38]]], [44, 10, 'Hand limit', [[33, 36]]], [6, 90, 'Levels this token covers: the 1-2 token is on top at the start', [[19, 75]]], [95, 12, 'Symbol side: flipped, it becomes a Command token', [[81, 40]]]] } },
  'command-token': { pics: [['level-tokens3d', 'A Level token: stats side (left), symbol side = Command token (right)']] },
  'level-up': { pics: [['level-tokens3d', 'On odd Levels, flip the top Level token to its symbol side']] },
  'fame-board': { anat: { img: 'fame-board', cap: 'Fame and Reputation board', pts: [[30, 52, 'Fame track: each row is one Level'], [3, 16, 'Row start: Skill token or Level token icon'], [84, 40, 'Reputation track']] } },
  'fame': { anat: { img: 'fame-board', cap: 'Fame and Reputation board', pts: [[30, 52, 'Fame track: each row is one Level'], [3, 16, 'Row start: gain a Skill, or flip a Level token'], [84, 40, 'Reputation track']] } },
  'reputation': { anat: { img: 'fame-board', cap: 'Fame and Reputation board', pts: [[84, 40, 'Reputation track: bonus or penalty to Influence'], [30, 52, 'Fame track']] } },
  'deed-card': { pics: [['deed-back', 'Common back of all Deed cards'], ['basic-action', 'Basic Action'], ['aa', 'Advanced Action'], ['spell', 'Spell'], ['artifact', 'Artifact'], ['wound', 'Wound']] },
  'action-card': { pics: [['basic-action', 'Swiftness, a Basic Action']], anat: { img: 'action', cap: 'Action card (Tranquility)', pts: [
    [14, 6, 'Card type: when it can be played (Move, Influence, Combat, Special, Healing)'], [86, 6, 'Hero symbol: whose deck it belongs to'], [50, 25, 'Picture'], [13, 55, 'Card name'],
    [13, 66, 'Basic effect'], [33, 76, 'Gem: mana colour that powers the stronger effect'], [13, 89, 'Stronger effect']] } },
  'advanced-action': { pics: [['aa', 'Fire Bolt: golden frame, no Hero symbol']], anat: { img: 'action', cap: 'Same layout as a Basic Action', pts: [
    [14, 6, 'Card type'], [13, 55, 'Card name'], [13, 66, 'Basic effect'], [33, 76, 'Mana colour for the stronger effect'], [13, 89, 'Stronger effect']] } },
  'spell': { anat: { img: 'spell', cap: 'Spell card (Snowstorm / Blizzard)', pts: [
    [13, 14, 'Card type'], [24, 5, 'Spell name (basic)'], [15, 22, 'Mana colour needed'], [22, 28, 'Basic effect: pay one mana of the spell\'s colour'],
    [24, 55, 'Spell name (stronger)'], [15, 89, 'Black mana: stronger effect needs it, so only at Night'], [22, 78, 'Stronger effect']] } },
  'artifact': { anat: { img: 'artifact', cap: 'Artifact card (Golden Grail)', pts: [[13, 51, 'Name'], [13, 63, 'Basic effect'], [13, 85, 'Stronger effect: the Artifact is thrown away after use']] } },
  'banner': { pics: [['banner', 'Banner of Glory: assign it to a Unit']] },
  'wound': { pics: [['wound', 'Wound card']] },
  'heal': { pics: [['wound', 'Wound card']] },
  'unit': { pics: [['unit-back', 'Regular Unit back'], ['unit', 'Peasants'], ['unit-activate', 'Activating a Unit: put a Command token on it']], anat: { img: 'unit-resist', ar: 1.4, cap: 'Unit card (Guardian Golems)', pts: [
    [22, 6, 'Recruit cost in Influence'], [22, 30, 'Where it can be recruited (site icons)'], [84, 6, 'Unit Level'], [76, 43, 'Armor'], [93, 59, 'Resistances'],
    [16, 54, 'Name'], [6, 82, 'Mana cost: pay a mana of that colour to use the ability', [[17, 76], [17, 87]]], [88, 82, 'Abilities: choose one per activation', [[64, 76], [62, 88]]]] } },
  'regular-unit': { pics: [['unit-back', 'Regular Unit back (silver)'], ['unit', 'Front: Peasants, level I']] },
  'elite-unit': { pics: [['elite-back', 'Elite Unit back (gold)'], ['elite-unit', 'Front: Fire Golems, level III']], anat: { img: 'elite-unit', cap: 'Elite Unit card (Fire Golems)', ar: 1.4, pts: [[17, 13, 'Cost in Influence to recruit'], [90, 17, 'Level (III and IV are Elite)'], [33, 34, 'Where it can be recruited', [[15, 30], [15, 37]], 1], [78, 44, 'Armor'], [89, 56, 'Resistances'], [21, 68, 'Ability'], [12, 87, 'Ability that costs mana (colour shown)']] } },
  'unit-offer': { pics: [['unit-back', 'Regular Unit back']] },
  'armor': { anat: { img: 'enemy', cap: 'Enemy token (Ironclads)', pts: [[37, 14, 'Armor'], [13, 34, 'Attack'], [37, 86, 'Fame for defeating it']] } },
  'attack': { anat: { img: 'enemy', cap: 'Enemy token (Ironclads)', pts: [[13, 34, 'Enemy Attack value (the icon shows its element)'], [37, 14, 'Enemy Armor']] } },
  'enemy-token': { pics: [['token-backs', 'Backs: Orcs, Keep, Mage Tower, Dungeon and dens, Draconum, City'], ['rampaging', 'Rampaging enemies, back and face']], anat: { img: 'enemy', cap: 'Enemy token (Ironclads)', pts: [
    [37, 14, 'Armor'], [79, 16, 'Resistances and defensive abilities sit next to Armor'], [13, 34, 'Attack (icon colour shows Fire, Ice or Cold Fire)'], [90, 41, 'Special abilities'], [37, 86, 'Fame for defeating it']] } },
  'rampaging': { pics: [['rampaging', 'Orc Marauders (green) and Draconum (red)'], ['site-orc-marauders', 'Orc Marauders card'], ['site-rampaging-draconum', 'Draconum card']] },
  'orcs': { pics: [['orc-tokens', 'Orc Marauder tokens, back and face'], ['site-orc-marauders', 'Site Description card']] },
  'draconum': { pics: [['draconum-tokens', 'Draconum tokens, back and face'], ['site-rampaging-draconum', 'Site Description card']] },
  'ruins': { pics: [['ruins', 'Ruins tokens: back, an encounter, an altar'], ['site-ruins', 'Site Description card']] },
  'dungeon': { pics: [['site-dungeon', 'Site Description card'], ['monster', 'Brown monster tokens']] },
  'tomb': { pics: [['site-tomb', 'Site Description card'], ['draconum-tokens', 'Red Draconum tokens, back and face']] },
  'monsterden': { pics: [['site-monster-den', 'Site Description card'], ['monster', 'Brown monster tokens']] },
  'spawning': { pics: [['site-spawning-ground', 'Site Description card'], ['monster', 'Brown monster tokens']] },
  'keep': { pics: [['site-keep', 'Site Description card'], ['keep-token', 'Keep garrison token (gray back)']] },
  'magetower': { pics: [['site-mage-tower', 'Site Description card'], ['tower-token', 'Mage Tower defender token (violet back)']] },
  'monastery': { pics: [['site-monastery', 'Site Description card']] },
  'mine': { pics: [['site-crystal-mines', 'Site Description card']] },
  'glade': { pics: [['site-magical-glade', 'Site Description card']] },
  'maze': { pics: [['site-maze', 'Maze card'], ['site-labyrinth', 'Labyrinth card']] },
  'refugee-camp': { pics: [['site-refugee-camp', 'Site Description card']] },
  'walls': { pics: [['site-walls', 'Walls card']] },
  'map-wedge-free': { pics: [['map-start-a', 'Start: tile A with tiles 1 and 2'], ['map-wedge-free', 'Nothing may be placed beyond the coastline (dashed)']] },
  'map-wedge': { pics: [['map-wedge', 'Wedge map: no Core tiles on the coastline lanes']] },
  'map-open': { pics: [['map-open', 'Fully Open map: at most 5 columns']] },
  'map-open-limited': { pics: [['map-open4', 'Limited to 4 columns'], ['map-open3', 'Limited to 3 columns']] },
  'portal': { pics: [['portal', 'Magical Portal']] },
  'city': { pics: [['city-fig', 'Blue city figure'], ['site-city', 'Site Description card'], ['city-token', 'City garrison token (white back)']], anat: { img: 'city-card', cap: 'City card (Blue)', pts: [[8, 7, 'Bonus for the defenders'], [30, 45, 'City figure'], [70, 50, 'Garrison by city level (enemy token colours)'], [12, 88, 'Conquered: what you can buy here']] } },
  'city-card': { anat: { img: 'city-card', cap: 'City card (Blue)', pts: [[8, 7, 'Bonus for the defenders'], [30, 45, 'City figure'], [70, 50, 'Garrison by city level (enemy token colours)'], [12, 88, 'Conquered: what you can buy here']] } },
  'village': { anat: { img: 'site-village', cap: 'Site Description card: Village', pts: [[48, 9, 'Site name'], [84, 9, 'Site icon (matches Unit recruit icons)'], [96, 40, 'What you can do here'], [4, 48, 'Quick summary icons']] } },
  'site-card': { pics: [['site-keep', 'Keep'], ['site-dungeon', 'Dungeon']], anat: { img: 'site-village', cap: 'Site Description card', pts: [[48, 9, 'Site name'], [84, 9, 'Site icon (matches Unit recruit icons)'], [96, 40, 'Rules for the site'], [4, 48, 'Quick summary icons']] } },
  'skill': { pics: [['skill-front', 'Skill token front (Invocation)', 'sm'], ['skill-back', 'Skill token back (Arythea)', 'sm'], ['skill-desc', 'Skills Description card', 'full']] },
  'interactive-skill': { pics: HEROES.flatMap(h => ['competitive', 'cooperative'].map(k => ['skill-' + h.id + '-' + k, h.name + ', ' + k + ': ' + INTERACTIVE_SKILLS[h.id][k], 'sm two'])) },
  'tactics': { pics: [['tactic-backs', 'Day and Night Tactic backs'], ['early-bird', 'Early Bird: the number sets turn order']] },
  'round-order': { pics: [['round-order', 'Round Order token (Arythea)', 'sm']] },
  'achievements': { pics: [['achv-card', 'Achievement Scoring card']] },
  'countryside-tile': { pics: [['tile-backs', 'Countryside (green) and Core (brown) backs'], ['start-tile', 'Starting tile, side A'], ['tile', 'Countryside tile 1'], ['tile-symbols', 'Corner symbols: Countryside (circle) and Core (star)']] },
  'explore': { pics: [['tile-backs', 'Tile backs'], ['tile-symbols', 'Match the corner symbols when placing a tile']] },
  'volkare': { pics: [['volkare-fig', 'Volkare\'s figure'], ['volkare-token', 'Volkare\'s token']] },
  'faction-token': { pics: [['faction-tokens', 'Faction tokens: Elementalists, Dark Crusaders, a reward']] },
  'faction-leader': { pics: [['faction-dial', 'Elementalist leader dial'], ['faction-leader', 'Dark Crusader leader token']] },
  'player-area': { pics: [['player-area', 'Player area layout']] },
  'move': { pics: [['stacking', 'Stacking Move cards']] },
};

for (const k of ['spell', 'artifact']) { COMP[k].ex = COMP[k + '-ex'].ex; delete COMP[k + '-ex']; }

/* Plain words in rules text that link to a component popup. First match wins; each term links once per screen. */
const AUTOLINK = [
  [/\bplay(?:ing|s)? (?:a card|any card|more cards|cards|your cards|Move effects|Influence|Block|special|Ranged(?: or Siege)? Attacks|Ranged\/Siege attacks|Attacks?)\b/i, 'play-card'],
  [/Day\/Night board/i, 'daynight-board'],
  [/Fame and Reputation board|Fame board/i, 'fame-board'],
  [/Hero cards?/i, 'hero-card'],
  [/Hero figures?|your figure/i, 'figure'],
  [/Shield tokens?/i, 'shield-token'],
  [/Level tokens?/i, 'level-token'],
  [/Site Description cards?/i, 'site-card'],
  [/enemy tokens?/i, 'enemy-token'],
  [/City cards?/i, 'city-card'],
  [/Skill tokens?/i, 'skill'],
  [/Tactic cards?/i, 'tactics'],
  [/mana di(?:e|ce)/i, 'mana-die'],
  [/(?<!non-)Wound cards?/i, 'wound'],
  [/Round Order tokens?/i, 'round-order'],
  [/Tile deck/i, 'countryside-tile'],
  [/Unit cards?/i, 'unit'],
  [/Command tokens?/i, 'command-token'],
  [/mana tokens?/i, 'mana-token'],
  [/Achievement Scoring card/i, 'achievements'],
  [/player area/i, 'player-area'],
  [/Ruins tokens?/i, 'ruins'],
];
if (COMP.unit && COMP.unit.anat) COMP['regular-unit'].anat = COMP.unit.anat;
