/* Scripted "how to assign damage" animation. Example: Tovak (level 1, Armor 2, Hand limit 5)
   with the Utem Crossbowmen (Armor 4) and two unblocked enemies: Prowlers (Attack 4), Wolf Riders (Attack 3, Swift). */
const DMG_STEPS = [
  { c: 'Two enemies were <b>not blocked</b>. Handle them one at a time, in any order you like.', on: ['prow', 'wolf'] },
  { c: '<b>Prowlers:</b> Attack 4, so <b>4 damage</b>. You choose who takes it: an unwounded Unit or your Hero.', on: ['prow', 'unit', 'hero'], dmg: 4, at: 'prow' },
  { c: 'You give it to the <b>Crossbowmen</b>. A Wound card goes on the Unit.', on: ['prow', 'unit'], dmg: 4, at: 'prow', w: ['unit'] },
  { c: 'Subtract the Unit\'s <b>Armor 4</b>: 4 − 4 = <b>0</b>. All of it is absorbed. The Prowlers are done.', on: ['unit'], dmg: 0, at: 'prow', w: ['unit'], done: ['prow'] },
  { c: '<b>Wolf Riders:</b> Attack 3, so <b>3 damage</b>. Swift only matters when blocking, so it is not doubled.', on: ['wolf'], dmg: 3, at: 'wolf', w: ['unit'], done: ['prow'] },
  { c: 'The Crossbowmen are already Wounded, so they <b>cannot take more</b>. All 3 goes to <b>Tovak</b>.', on: ['wolf', 'hero'], dmg: 3, at: 'wolf', w: ['unit'], done: ['prow'], x: 1 },
  { c: 'A Wound card goes into Tovak\'s <b>hand</b>. Subtract his <b>Armor 2</b>: 3 − 2 = <b>1</b> left.', on: ['hero'], dmg: 1, at: 'wolf', w: ['unit', 'hand1'], done: ['prow'], x: 1 },
  { c: 'Damage is still left, so <b>another Wound</b> goes into his hand: 1 − 2 → <b>0</b>.', on: ['hero'], dmg: 0, at: 'wolf', w: ['unit', 'hand1', 'hand2'], done: ['prow', 'wolf'], x: 1 },
  { c: '<b>Done.</b> The Crossbowmen are Wounded and Tovak has 2 Wounds in hand. That is below his <b>Hand limit 5</b>, so he is not knocked out.', on: [], w: ['unit', 'hand1', 'hand2'], done: ['prow', 'wolf'], x: 1 }
];
const DMG_POS = { pile: [548, 16, 0], unit: [92, 222, -8], hand1: [432, 258, -6], hand2: [478, 262, 7] };
function openDmgAnim() {
  if (document.querySelector('.dmgov')) return;
  const z = document.createElement('div'); z.className = 'dmgov';
  const A = 'combat-demo/img/';
  z.innerHTML = '<div class="dmgbox" role="dialog" aria-label="How to assign damage, animated">' +
    '<div class="dmghd"><b>Assigning damage</b><button class="dmgx" aria-label="Close">✕</button></div>' +
    '<div class="dmgwrap"><div class="dmgstage">' +
      '<div class="dl" style="left:60px;top:6px">Unblocked enemies</div>' +
      '<div class="dt en" data-k="prow" style="left:60px;top:30px"><img alt="Prowlers" src="' + A + 'prowlers.webp"><span>Attack 4</span></div>' +
      '<div class="dt en" data-k="wolf" style="left:210px;top:30px"><img alt="Wolf Riders" src="' + A + 'wolf-riders.webp"><span>Attack 3 · Swift</span></div>' +
      '<div class="dmgn"></div>' +
      '<div class="dl" style="left:548px;top:-2px">Wounds</div>' +
      '<div class="dpile"><img alt="" src="' + A + 'wound.webp"></div>' +
      '<div class="dl" style="left:70px;top:186px">Your Unit</div>' +
      '<div class="dt un" data-k="unit" style="left:70px;top:210px"><img alt="Utem Crossbowmen" src="' + A + 'crossbowmen.webp"><span>Armor 4</span><i class="nx">Wounded: no more damage</i></div>' +
      '<div class="dl" style="left:270px;top:186px">Your Hero</div>' +
      '<div class="dt he" data-k="hero" style="left:262px;top:214px"><img alt="Tovak" src="' + A + 'tovak-token.webp"><img class="lv" alt="Level token" src="' + A + 'level-1-2.webp"><span>Armor 2 · Hand limit 5</span></div>' +
      '<div class="dl" style="left:440px;top:232px">Hand</div><div class="dhand"></div>' +
      ['w1', 'w2', 'w3'].map(k => '<img class="dw" data-w="' + k + '" alt="Wound card" src="' + A + 'wound.webp">').join('') +
    '</div></div>' +
    '<p class="dmgc" aria-live="polite"></p>' +
    '<div class="dmgnav"><button class="big alt" data-dm="back">Back</button><span class="dmgdots"></span><button class="big alt" data-dm="play">Play</button><button class="big" data-dm="next">Next</button></div></div>';
  document.body.appendChild(z);
  let i = 0, timer = null;
  const st = z.querySelector('.dmgstage'), wrap = z.querySelector('.dmgwrap');
  const fit = () => { const s = Math.min(1, wrap.clientWidth / 640); st.style.transform = 'scale(' + s + ')'; wrap.style.height = (400 * s) + 'px'; };
  const show = () => {
    const s = DMG_STEPS[i];
    z.querySelectorAll('.dt').forEach(e => { const k = e.dataset.k; e.classList.toggle('on', s.on.includes(k)); e.classList.toggle('done', (s.done || []).includes(k)); });
    z.querySelector('[data-k=unit]').classList.toggle('full', !!s.x);
    const n = z.querySelector('.dmgn');
    if (s.dmg === undefined) n.classList.remove('vis'); else { n.classList.add('vis'); n.textContent = s.dmg; n.style.left = (s.at === 'wolf' ? 306 : 156) + 'px'; n.classList.toggle('zero', s.dmg === 0); }
    const w = s.w || [];
    ['w1', 'w2', 'w3'].forEach((k, j) => { const p = DMG_POS[w[j] || 'pile']; const e = z.querySelector('[data-w=' + k + ']'); e.style.transform = 'translate(' + p[0] + 'px,' + p[1] + 'px) rotate(' + p[2] + 'deg)'; e.style.opacity = w[j] ? 1 : 0; });
    z.querySelector('.dmgc').innerHTML = s.c;
    z.querySelector('.dmgdots').innerHTML = DMG_STEPS.map((_, j) => '<i class="' + (j === i ? 'cur' : '') + '"></i>').join('');
    z.querySelector('[data-dm=back]').disabled = i === 0;
    z.querySelector('[data-dm=next]').textContent = i === DMG_STEPS.length - 1 ? 'Replay' : 'Next';
  };
  const stop = () => { clearInterval(timer); timer = null; z.querySelector('[data-dm=play]').textContent = 'Play'; };
  const close = () => { stop(); window.removeEventListener('resize', fit); z.remove(); };
  z.addEventListener('click', e => {
    e.stopPropagation();
    if (e.target === z || e.target.closest('.dmgx')) { close(); return; }
    const b = e.target.closest('[data-dm]'); if (!b) return;
    const a = b.dataset.dm;
    if (a === 'play') { if (timer) { stop(); return; } if (i === DMG_STEPS.length - 1) i = 0; show(); b.textContent = 'Pause'; timer = setInterval(() => { if (i < DMG_STEPS.length - 1) { i++; show(); } if (i === DMG_STEPS.length - 1) stop(); }, 3200); return; }
    stop();
    if (a === 'back' && i > 0) i--;
    else if (a === 'next') i = i === DMG_STEPS.length - 1 ? 0 : i + 1;
    show();
  });
  window.addEventListener('resize', fit); fit(); show();
}
