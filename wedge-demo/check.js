// node check.js : replays the walkthrough and tests every claim against rules.js
const W = require('./rules.js'), S = require('./steps.js');
const map = new Map([['0,0', 'start']]); let bad = 0, brown = false;
S.forEach((s, n) => {
  for (const p of s.deal || []) map.set(W.key(p), 'green');
  for (const a of s.plays) {
    const r = W.judge(map, a.p, a.c), good = r.ok === a.ok && r.touch.length === a.n && !(brown && a.c === 'green'); if (!good) bad++;
    if (a.c === 'brown') brown = true;
    console.log(good ? 'ok  ' : 'BAD ', n + 1, a.c, a.p.join(','), a.ok ? 'legal' : 'illegal', '| touches', r.touch.length, r.lane, r.why, 'way', r.way, '| hub borders', r.hubTouch.length);
    if (a.ok) map.set(W.key(a.p), a.c);
  }
});
console.log(bad ? bad + ' wrong' : 'all claims match'); process.exit(bad ? 1 : 0);
