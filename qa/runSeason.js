// ============================================================
// QA harness for Cricket Director.
// Phase 1: build the rig + sim ONE match end-to-end as plumbing proof.
// Phase 2: full sweep across all 10 teams (run with `--full`).
//
// Loads js/data.js, js/engine.js, js/theme.js, js/engineAdapter.js
// into a Node `vm` sandbox. Stubs the minimum browser surface
// (window/document/localStorage/render/save/timers). Drives matches
// through engineAdapter.mc.advance() with MC.autoPicks=true so the
// engine runs hands-off — same code path the new UI uses.
//
// Math.random is replaced by a seedable PRNG (mulberry32). Seed is
// derived from `${userTeam}:${matchId}` so any failure is reproducible.
// ============================================================

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');

// ---------- seedable PRNG ----------
function mulberry32(seed) {
  let s = seed >>> 0;
  return function () {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function hashSeed(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619) >>> 0;
  return h >>> 0;
}

// ---------- minimal browser sandbox ----------
function makeSandbox() {
  const localStorageStore = {};
  const localStorage = {
    getItem: k => localStorageStore[k] || null,
    setItem: (k, v) => { localStorageStore[k] = String(v); },
    removeItem: k => { delete localStorageStore[k]; },
    clear: () => { for (const k of Object.keys(localStorageStore)) delete localStorageStore[k]; },
  };
  // The real engine.js defines showToast() that pokes a #toast element;
  // it overrides our sandbox stub when engine.js loads. Give it enough
  // surface so it doesn't throw.
  const fakeNode = {
    innerHTML: '', textContent: '', dataset: {},
    classList: { add: () => {}, remove: () => {}, toggle: () => {} },
    style: {}, setAttribute: () => {}, getAttribute: () => null,
    appendChild: () => {}, removeChild: () => {},
    addEventListener: () => {}, removeEventListener: () => {},
  };
  const document = {
    getElementById: () => fakeNode,
    querySelector: () => fakeNode,
    querySelectorAll: () => [],
    createElement: () => fakeNode,
    addEventListener: () => {},
    removeEventListener: () => {},
    body: fakeNode,
  };

  const sandbox = {
    console,
    // Math methods are non-enumerable, so use a delegating object —
    // sandbox.Math.random can be overridden per-match without losing
    // the rest of Math (floor, random walks, etc.).
    Math: Object.create(Math),
    Date, JSON, Object, Array, Set, Map, Symbol, Error, TypeError,
    parseInt, parseFloat, isNaN, isFinite,
    String, Number, Boolean, RegExp, Promise,
    Int8Array, Uint8Array, Int32Array, Uint32Array, Float32Array, Float64Array,
    setTimeout: (fn) => { /* no-op for QA */ return 0; },
    clearTimeout: () => {},
    setInterval: () => 0,
    clearInterval: () => {},
    document,
    localStorage,
    render: () => {},   // QA harness does not render; stat collection happens after match
    save: () => { /* persist not needed in-memory */ },
    showToast: () => {},
    alert: () => {},
    confirm: () => true,
    requestAnimationFrame: (fn) => { /* skip */ return 0; },
    cancelAnimationFrame: () => {},
  };
  sandbox.window = sandbox;     // self-ref so `window.foo = …` writes to sandbox
  sandbox.globalThis = sandbox;
  sandbox.self = sandbox;
  vm.createContext(sandbox);
  return sandbox;
}

// Top-level `const` and `let` declarations don't attach to the vm
// sandbox global object — only `var` and `function` declarations do.
// So for QA purposes we rewrite known top-level const/let declarations
// to var IN MEMORY before evaluating. We do not modify production files.
const HOIST_NAMES = [
  // data.js
  'TEAMS', 'SQ', 'POS', 'COM', 'COM2', 'DEF_CAPS',
  // engine.js
  'G',
];
const HOIST_RE = new RegExp(
  '^(?:const|let)\\s+(' + HOIST_NAMES.join('|') + ')\\b',
  'gm'
);
function loadScript(sandbox, relPath) {
  let code = fs.readFileSync(path.join(ROOT, relPath), 'utf8');
  code = code.replace(HOIST_RE, 'var $1');
  vm.runInContext(code, sandbox, { filename: relPath });
}

function bootEngine(seed) {
  const sb = makeSandbox();
  // Seed the PRNG before any engine code runs
  sb.Math.random = mulberry32(seed);

  loadScript(sb, 'js/theme.js');
  loadScript(sb, 'js/data.js');
  loadScript(sb, 'js/engine.js');
  // ui.js holds the impact-sub helpers (autoSubPool, aiImpSub,
  // doImpSub, getImpSubBench, canImpSub) plus a few match-flow
  // utilities. Its render() is never invoked from the harness.
  loadScript(sb, 'js/ui.js');
  loadScript(sb, 'js/engineAdapter.js');
  return sb;
}

// ---------- match driver ----------
function simMatch(sb, h, a, seed) {
  // Re-seed for this match
  sb.Math.random = mulberry32(seed);

  const G = sb.G;
  // Build XIs and a fresh ms by mirroring engine.simFullMatch's setup,
  // then drive each ball through the adapter.
  G.playingXI[h] = sb.bestXI(h);
  G.playingXI[a] = sb.bestXI(a);
  const tossWin = sb.Math.random() < 0.5 ? h : a;
  const tossChoice = sb.Math.random() < 0.5 ? 'bat' : 'bowl';
  const ms = sb.createMS(h, a, tossWin, tossChoice);
  ms.agg = 50;
  ms.subPool[h] = sb.autoSubPool(h);
  ms.subPool[a] = sb.autoSubPool(a);
  sb.initSC(ms, ms.bf);
  sb.aiImpSub(ms, h);
  sb.aiImpSub(ms, a);
  G.matchState = ms;

  // Adapter runs hands-off — auto-resolves bowler/batter picks + tactical pause
  sb.MC.autoPicks = true;
  sb.MC.aggression = 1;
  sb.MC.auto = false;

  let safety = 2000;
  let aiAggUpdates = 0;
  while (!ms.done && safety-- > 0) {
    // Innings break (regular): need to start innings 2 explicitly
    if (ms.ibrk && !ms.superOver) {
      sb.startInn2(ms);
      continue;
    }
    // Refresh AI aggression based on situation (mirrors simFullMatch loop)
    ms.agg = sb.aiAgg(ms);
    aiAggUpdates++;

    const before = { ov: ms.ov, obl: ms.obl, rn: ms.rn, wk: ms.wk, done: ms.done };
    const r = sb.mc.advance();
    // If advance returned null because of a halt-flag we don't expect with
    // autoPicks, log and break to avoid infinite loop.
    if (r === null && ms.ov === before.ov && ms.obl === before.obl && !ms.done && !ms.ibrk) {
      // Double-check we're not stuck on a flag we missed
      if (!ms.needBowlPick && !ms.needBatPick && !ms.tacticalPause && !ms.needDRS) {
        break; // genuine no-progress
      }
    }
  }
  return { ms, safetyLeft: safety, hung: safety <= 0, aiAggUpdates };
}

// ---------- snapshot ----------
function snapshot(ms) {
  const sc1 = ms.sc[ms.bf], sc2 = ms.sc[ms.bowlF];
  return {
    bf: ms.bf,
    bowlF: ms.bowlF,
    inn1: { tid: ms.bf, r: sc1.r, w: sc1.w, o: sc1.o, b: sc1.b },
    inn2: { tid: ms.bowlF, r: sc2.r, w: sc2.w, o: sc2.o, b: sc2.b },
    res: ms.res || '(no result)',
    superOver: !!ms.superOver,
    bowlersInn1: sc1.bw.filter(b => b.b > 0).map(b => ({ n: b.n, o: Math.floor(b.b/6) + (b.b%6)/10, balls: b.b, r: b.r, w: b.w, m: b.m||0 })),
    bowlersInn2: sc2.bw.filter(b => b.b > 0).map(b => ({ n: b.n, o: Math.floor(b.b/6) + (b.b%6)/10, balls: b.b, r: b.r, w: b.w, m: b.m||0 })),
    fowInn1: sc1.fow,
    fowInn2: sc2.fow,
    tgt: ms.tgt,
    done: ms.done,
  };
}

function fmtBowler(b) {
  return `${b.n.padEnd(22)} ${String(b.o.toFixed(1)).padStart(4)}-${b.m}-${String(b.r).padStart(3)}-${b.w}`;
}

function printMatch(snap, sb, seed, h, a) {
  const t1 = sb.gt(snap.bf), t2 = sb.gt(snap.bowlF);
  const i1 = snap.inn1, i2 = snap.inn2;
  console.log(`\n--- Match: ${t1.short} (1st) vs ${t2.short} (2nd) | seed ${seed} ---`);
  console.log(`  ${t1.short.padEnd(4)} ${i1.r}/${i1.w} (${i1.o}.${i1.b})${snap.tgt ? ` · target set ${snap.tgt}` : ''}`);
  console.log(`  ${t2.short.padEnd(4)} ${i2.r}/${i2.w} (${i2.o}.${i2.b})`);
  console.log(`  Result: ${snap.res}${snap.superOver ? '  [SUPER OVER]' : ''}`);
  console.log(`  Bowling — ${t2.short}:`);
  for (const b of snap.bowlersInn1) console.log('    ' + fmtBowler(b));
  console.log(`  Bowling — ${t1.short}:`);
  for (const b of snap.bowlersInn2) console.log('    ' + fmtBowler(b));
  console.log(`  FoW inn1: ${snap.fowInn1.map(f => `${f.r}-${f.w} (${f.bn})`).join(', ') || '—'}`);
  console.log(`  FoW inn2: ${snap.fowInn2.map(f => `${f.r}-${f.w} (${f.bn})`).join(', ') || '—'}`);
}

// ============================================================
// Phase 2 — sanity checks + sweep
// ============================================================

const BUG_FILE   = path.join(__dirname, 'BUGS.md');
const REPORT_FILE = path.join(__dirname, 'REPORT.md');

// Strip player names + numbers so commentary text can be deduplicated
function stripDynamic(t) {
  if (!t) return '';
  return String(t)
    .replace(/<[^>]+>/g, '')                   // HTML tags
    .replace(/[\u{1F300}-\u{1FAFF}]/gu, '')   // emoji
    .replace(/\b\d+(\.\d+)?\b/g, '#')          // numbers
    .replace(/[A-Z]\.\s*[A-Z][a-z]+/g, 'PLAYER')// "V. Sharma"
    .replace(/[A-Z][a-z]+/g, 'NAME')           // remaining names
    .replace(/\s+/g, ' ')
    .trim();
}

// One row per detected violation
function bug(severity, area, match, msg, extra = {}) {
  return { severity, area, match, msg, ...extra };
}

function sanityCheck(ms, sb, ctx) {
  const bugs = [];
  const m = ctx; // {team, fix, seed, hung}
  if (m.hung) {
    bugs.push(bug('P0', 'flow', m, `Match hung — flags ${JSON.stringify({needBowlPick:ms.needBowlPick, needBatPick:ms.needBatPick, needDRS:ms.needDRS, tacticalPause:!!ms.tacticalPause, ibrk:ms.ibrk})}`));
    return bugs;
  }
  if (!ms.done) bugs.push(bug('P0', 'flow', m, `Match did not reach done=true (ov=${ms.ov}.${ms.obl})`));

  for (const tid of [ms.bf, ms.bowlF]) {
    const sc = ms.sc[tid];
    const t  = sb.gt(tid);
    const tag = `${t.short} inn${tid === ms.bf ? '1' : '2'}`;

    // P0 — corruption
    if (!Number.isFinite(sc.r)) bugs.push(bug('P0', 'data', m, `${tag} score not finite: ${sc.r}`));
    if (!Number.isFinite(sc.w)) bugs.push(bug('P0', 'data', m, `${tag} wickets not finite: ${sc.w}`));
    if (sc.r < 0)               bugs.push(bug('P0', 'data', m, `${tag} negative score: ${sc.r}`));
    if (sc.w < 0)               bugs.push(bug('P0', 'data', m, `${tag} negative wickets: ${sc.w}`));
    if (sc.w > 10)              bugs.push(bug('P0', 'data', m, `${tag} wickets > 10: ${sc.w}`));
    // ms.ov caps at 20 normally. Super over inflates it; ignore if SO ran.
    if (!ms.superOver && sc.o > 20) bugs.push(bug('P0', 'data', m, `${tag} overs > 20: ${sc.o}.${sc.b}`));

    // Total possible runs ≤ 6×120 + extras (~30). Anything wildly over is corruption.
    if (sc.r > 800)             bugs.push(bug('P0', 'data', m, `${tag} score absurdly high: ${sc.r}`));

    // P1 — rules
    const battersUsed = (sc.bm || []).filter(b => (b.b > 0) || b.out).length;
    if (battersUsed > 11)       bugs.push(bug('P1', 'rules', m, `${tag} more than 11 batters used: ${battersUsed}`));

    // Bowler 4-over cap (T20). bw.b is cumulative legal balls.
    for (const b of (sc.bw || [])) {
      if (b.b > 24)             bugs.push(bug('P1', 'rules', m, `${tag} bowler ${b.n} bowled ${(b.b/6).toFixed(1)} overs (>4)`));
      if (b.b > 0 && b.r < 0)   bugs.push(bug('P0', 'data', m, `${tag} bowler ${b.n} negative runs ${b.r}`));
      if (b.w < 0)              bugs.push(bug('P0', 'data', m, `${tag} bowler ${b.n} negative wickets ${b.w}`));
    }
    // Engine consistency: bw.o should equal floor(bw.b/6) since engine
    // increments .o only on completed overs and .b on every legal ball.
    for (const b of (sc.bw || [])) {
      const expectedO = Math.floor(b.b / 6);
      if (b.b > 0 && b.o !== expectedO) {
        bugs.push(bug('P1', 'display', m, `${tag} bowler ${b.n} o=${b.o} but b=${b.b} (expected o=${expectedO})`));
      }
    }
  }

  // P1 — last-ball tie that didn't go to super over
  const i1 = ms.sc[ms.bf], i2 = ms.sc[ms.bowlF];
  if (ms.done && i1.r === i2.r && !ms.superOver) {
    // Only a bug if neither side was bowled out — engine treats all-out as a win
    if (i1.w < 10 && i2.w < 10) {
      bugs.push(bug('P1', 'rules', m, `Tied scores ${i1.r}-${i2.r} but no super over (no all-out)`));
    }
  }

  // Super-over budget
  if (ms.superOver && ms.soOrig) {
    // SO innings stored in ms.sc are post-restore. We can't easily check
    // SO ball count here without snapshotting during the SO; skip in-depth.
  }

  // P2 — balance vs IPL norms
  const inn1Total = i1.r;
  if (inn1Total < 100 || inn1Total > 250) {
    bugs.push(bug('P2', 'balance', m, `1st innings total ${inn1Total} outside reasonable [100,250]`));
  }
  const inn1Wkts = i1.w;
  if (inn1Wkts < 1 || inn1Wkts > 10) {
    if (inn1Wkts !== 10) bugs.push(bug('P2', 'balance', m, `1st innings wickets ${inn1Wkts} unusual`));
  }
  // Top-3 SR
  const top3 = (i1.bm || []).filter(b => b.b > 5).slice(0, 3);
  for (const b of top3) {
    const sr = b.r / b.b * 100;
    if (sr < 90 || sr > 200) {
      bugs.push(bug('P2', 'balance', m, `${sb.gt(ms.bf).short} top-order ${b.n} SR ${sr.toFixed(1)} (b=${b.b}, r=${b.r})`));
    }
  }
  // Bowler economies (only those with ≥18 balls)
  for (const tid of [ms.bf, ms.bowlF]) {
    for (const b of (ms.sc[tid].bw || [])) {
      if (b.b >= 18) {
        const econ = b.r / (b.b / 6);
        if (econ < 3 || econ > 16) {
          bugs.push(bug('P2', 'balance', m, `${sb.gt(tid).short} bowler ${b.n} econ ${econ.toFixed(2)} extreme (b=${b.b}, r=${b.r})`));
        }
      }
    }
  }

  // P3 — commentary repetition. Layer-2 modifier strings appended to
  // the ball commentary should not appear >3 times per innings.
  const layer2Markers = [
    'Under serious pressure now.',
    'Cruising. Well under control.',
    'Slipping away. Required rate climbing fast.',
    'Almost impossible from here.',
    'Three boundaries already this over!',
    'Building pressure, 3 dots in a row.',
  ];
  const counts = {};
  for (const c of (ms.comm || [])) {
    if (!c.t) continue;
    for (const marker of layer2Markers) {
      if (c.t.includes(marker)) counts[marker] = (counts[marker] || 0) + 1;
    }
  }
  // Per-phrase cap. Per-over phrases ("Three boundaries already this
  // over!") legit fire once per over and a hot match can hit 6+
  // qualifying overs — flag only above 12. Banded-state phrases
  // ("Under serious pressure now.") should never repeat much; flag
  // above 6 (the rate limiter caps them at 3/innings = 6/match).
  const phraseCap = {
    'Under serious pressure now.': 6,
    'Cruising. Well under control.': 6,
    'Slipping away. Required rate climbing fast.': 6,
    'Almost impossible from here.': 6,
    'Three boundaries already this over!': 12,
    'Building pressure, 3 dots in a row.': 10,
  };
  for (const marker of Object.keys(counts)) {
    const cap = phraseCap[marker] != null ? phraseCap[marker] : 6;
    if (counts[marker] > cap) {
      bugs.push(bug('P3', 'comm-spam', m, `Layer-2 phrase fired ${counts[marker]}× in match: "${marker}" (cap ${cap})`));
    }
  }

  return bugs;
}

function matchRecord(ms, sb) {
  const i1 = ms.sc[ms.bf], i2 = ms.sc[ms.bowlF];
  // Tag each bowler economy with their bowl-type so the report can
  // slice "spinner econ on spinning pitch" etc.
  const econsByType = (sc) => (sc.bw||[]).filter(b=>b.b>=12).map(b => {
    const p = sb.gp(b.id);
    return { econ: b.r / (b.b/6), bt: (p?.bt || 'medium').toLowerCase() };
  });
  return {
    res: ms.res,
    superOver: !!ms.superOver,
    venue: ms.pitch?.venue || null,
    pitchType: ms.pitch?.type || null,
    dew: !!(ms.pitch && ms.pitch.dew),
    inn1: { tid: ms.bf, r: i1.r, w: i1.w, balls: i1.o*6 + i1.b },
    inn2: { tid: ms.bowlF, r: i2.r, w: i2.w, balls: i2.o*6 + i2.b },
    bowlerEcons: [...econsByType(i1), ...econsByType(i2)],
  };
}

function commentaryHits(ms) {
  const counts = new Map();
  for (const c of (ms.comm || [])) {
    const key = stripDynamic(c.t).slice(0, 120);
    if (!key) continue;
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  return counts;
}

function histogram(values, bucketSize, min, max) {
  const out = new Map();
  for (const v of values) {
    if (v < min || v > max) continue;
    const b = Math.floor(v / bucketSize) * bucketSize;
    out.set(b, (out.get(b) || 0) + 1);
  }
  return out;
}

function fmtHist(hist, bucketSize, label) {
  const keys = [...hist.keys()].sort((a, b) => a - b);
  const max = Math.max(...hist.values(), 1);
  const lines = [`### ${label}`, '```'];
  for (const k of keys) {
    const n = hist.get(k);
    const bar = '█'.repeat(Math.round((n / max) * 32));
    lines.push(`${String(k).padStart(5)}–${String(k+bucketSize-1).padStart(3)}  ${String(n).padStart(4)}  ${bar}`);
  }
  lines.push('```');
  return lines.join('\n');
}

function runFullSweep() {
  const teamIds = ['MI','CSK','DC','GT','KKR','LSG','PBKS','RR','RCB','SRH'];
  const allBugs = [];
  const allMatches = [];
  const commGlobal = new Map();
  let totalMatches = 0;
  let totalHung = 0;
  let totalThrown = 0;

  console.log('\n=== Phase 2 — Full sweep ===\n');
  const t0 = Date.now();

  for (const teamId of teamIds) {
    const seasonSeed = hashSeed(`${teamId}:season`);
    let sb;
    try {
      sb = bootEngine(seasonSeed);
      sb.initGame('QA Tester', teamId);
      // Expose venue metadata for the report (only need to do once)
      if (!global.__QA_VENUES__ && sb.VENUES) global.__QA_VENUES__ = sb.VENUES;
    } catch (e) {
      allBugs.push(bug('P0', 'boot', { team: teamId }, `Boot/initGame threw: ${e.message}`, { stack: e.stack }));
      continue;
    }

    const fixtures = sb.G.schedule;
    const tTeam = Date.now();
    let teamBugs = 0;

    for (const f of fixtures) {
      const seed = hashSeed(`${teamId}:m${f.id}`);
      const ctx = { team: teamId, fix: f.id, seed };

      let ms = null, hung = false;
      try {
        const result = simMatch(sb, f.h, f.a, seed);
        ms = result.ms;
        hung = result.hung;
        if (hung) totalHung++;
      } catch (e) {
        totalThrown++;
        allBugs.push(bug('P0', 'throw', ctx, e.message, { stack: e.stack }));
        continue;
      }

      const violations = sanityCheck(ms, sb, { ...ctx, hung });
      teamBugs += violations.length;
      allBugs.push(...violations);
      // matchRecord needs sb.gp; bind it by closure
      const rec = matchRecord(ms, sb);
      allMatches.push(rec);

      // accumulate commentary stats
      const ch = commentaryHits(ms);
      for (const [k, v] of ch) commGlobal.set(k, (commGlobal.get(k) || 0) + v);

      totalMatches++;
    }

    console.log(`  [${teamId}] ${fixtures.length} fixtures · ${teamBugs} violations · ${Date.now() - tTeam}ms`);
  }

  const elapsed = ((Date.now() - t0) / 1000).toFixed(1);
  console.log(`\nSwept ${totalMatches} matches in ${elapsed}s · ${allBugs.length} violations · ${totalHung} hung · ${totalThrown} threw\n`);

  writeBugs(allBugs);
  writeReport(allBugs, allMatches, commGlobal, totalMatches, elapsed);
}

function writeBugs(bugs) {
  const bySev = { P0: [], P1: [], P2: [], P3: [] };
  for (const b of bugs) (bySev[b.severity] || (bySev[b.severity] = [])).push(b);

  const out = ['# Cricket Director — QA Bug Report', ''];
  out.push(`Total violations: **${bugs.length}** (P0: ${bySev.P0.length} · P1: ${bySev.P1.length} · P2: ${bySev.P2.length} · P3: ${bySev.P3.length})`);
  out.push('');

  for (const sev of ['P0','P1','P2','P3']) {
    const list = bySev[sev] || [];
    if (!list.length) continue;
    out.push(`## ${sev} — ${list.length}`, '');
    // collapse identical messages
    const grouped = new Map();
    for (const b of list) {
      const key = `${b.area}: ${b.msg.replace(/\d+(\.\d+)?/g, '#')}`;
      if (!grouped.has(key)) grouped.set(key, { count: 0, sample: b });
      grouped.get(key).count++;
    }
    const sorted = [...grouped.entries()].sort((a, b) => b[1].count - a[1].count);
    for (const [key, { count, sample }] of sorted) {
      out.push(`- **${count}×** ${key}`);
      out.push(`  - sample: team \`${sample.match?.team || '?'}\` · fix \`#${(sample.match?.fix ?? -1) + 1}\` · seed \`${sample.match?.seed}\``);
      out.push(`  - msg: ${sample.msg}`);
    }
    out.push('');
  }

  fs.writeFileSync(BUG_FILE, out.join('\n'));
  console.log(`  ✓ Wrote ${BUG_FILE}`);
}

function writeReport(bugs, matches, commGlobal, total, elapsed) {
  const out = ['# Cricket Director — QA Sweep Report', ''];
  out.push(`Sweep ran across **${total}** matches in **${elapsed}s**.`);
  out.push('');

  // Bug totals
  const sev = { P0:0, P1:0, P2:0, P3:0 };
  for (const b of bugs) sev[b.severity] = (sev[b.severity] || 0) + 1;
  out.push('## Violations by severity');
  out.push('');
  out.push(`- **P0** (crash / data corruption): ${sev.P0}`);
  out.push(`- **P1** (rules / display): ${sev.P1}`);
  out.push(`- **P2** (balance vs IPL norms): ${sev.P2}`);
  out.push(`- **P3** (commentary / UX): ${sev.P3}`);
  out.push('');

  // Top 10 most common bug types
  const typeCounts = new Map();
  for (const b of bugs) {
    const k = `${b.severity} · ${b.area} · ${b.msg.replace(/\d+(\.\d+)?/g, '#').slice(0, 80)}`;
    typeCounts.set(k, (typeCounts.get(k) || 0) + 1);
  }
  const top10 = [...typeCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10);
  out.push('## Top 10 most common bug types', '');
  out.push('| Count | Bug |', '|---:|---|');
  for (const [k, v] of top10) out.push(`| ${v} | ${k} |`);
  out.push('');

  // Top 5 most-fired commentary lines
  const topComm = [...commGlobal.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10);
  out.push('## Top 10 most-fired commentary patterns', '');
  out.push('| Hits | Pattern (player names / numbers normalised) |', '|---:|---|');
  for (const [k, v] of topComm) out.push(`| ${v} | \`${k.slice(0, 100)}\` |`);
  out.push('');

  // Inn1 totals histogram
  const inn1 = matches.map(m => m.inn1.r);
  out.push(fmtHist(histogram(inn1, 10, 50, 260), 10, '1st-innings total distribution (10-run buckets)'));
  out.push('');

  // Bowler econ histogram — bowlerEcons is [{econ, bt}, ...]
  const econs = [];
  for (const m of matches) for (const e of m.bowlerEcons) econs.push(e.econ);
  const econHist = new Map();
  for (const e of econs) {
    if (!Number.isFinite(e)) continue;
    const k = Math.floor(e * 2) / 2;
    econHist.set(k, (econHist.get(k) || 0) + 1);
  }
  const keys = [...econHist.keys()].sort((a, b) => a - b);
  const max = Math.max(...econHist.values(), 1);
  out.push('### Bowler economy distribution (0.5 buckets, ≥12 balls bowled)', '```');
  for (const k of keys) {
    const n = econHist.get(k);
    const bar = '█'.repeat(Math.round((n / max) * 32));
    out.push(`${k.toFixed(1).padStart(5)}  ${String(n).padStart(4)}  ${bar}`);
  }
  out.push('```', '');

  // Wins / super overs / ties
  const so = matches.filter(m => m.superOver).length;
  out.push(`## Match outcomes`);
  out.push('');
  out.push(`- Super overs: **${so}** (${(so / total * 100).toFixed(1)}%)`);
  out.push('');

  // Per-venue 1st-innings averages — calibration check vs IRL par ranges
  out.push('## Per-venue 1st-innings averages');
  out.push('');
  out.push('| Venue | n | avg | median | min | max | <100% | IRL par |');
  out.push('|---|---:|---:|---:|---:|---:|---:|---|');
  const byVenue = new Map();
  for (const m of matches) {
    if (!m.venue) continue;
    if (!byVenue.has(m.venue)) byVenue.set(m.venue, []);
    byVenue.get(m.venue).push(m.inn1.r);
  }
  // Use whichever sandbox we have access to here — pull VENUES via globalThis stash
  const venuesRef = global.__QA_VENUES__ || {};
  for (const [vk, scores] of [...byVenue.entries()].sort()) {
    scores.sort((a, b) => a - b);
    const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
    const median = scores[Math.floor(scores.length / 2)];
    const sub100 = (scores.filter(r => r < 100).length / scores.length * 100).toFixed(1);
    const v = venuesRef[vk] || {};
    const par = v.parRange ? `${v.parRange[0]}–${v.parRange[1]}` : '—';
    out.push(`| ${v.short || vk} | ${scores.length} | ${avg.toFixed(0)} | ${median} | ${scores[0]} | ${scores[scores.length-1]} | ${sub100}% | ${par} |`);
  }
  out.push('');

  // Per-pitch-type 1st-innings averages
  out.push('## Per-pitch-type 1st-innings averages');
  out.push('');
  out.push('| Pitch | n | avg | median |');
  out.push('|---|---:|---:|---:|');
  const byPitch = new Map();
  for (const m of matches) {
    if (!m.pitchType) continue;
    if (!byPitch.has(m.pitchType)) byPitch.set(m.pitchType, []);
    byPitch.get(m.pitchType).push(m.inn1.r);
  }
  for (const [pk, scores] of [...byPitch.entries()].sort()) {
    scores.sort((a, b) => a - b);
    const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
    const median = scores[Math.floor(scores.length / 2)];
    out.push(`| ${pk} | ${scores.length} | ${avg.toFixed(0)} | ${median} |`);
  }
  out.push('');

  // Bowler-type × pitch-type economy matrix
  out.push('## Bowler-type × pitch-type economy (avg econ, ≥12 balls)');
  out.push('');
  out.push('| Pitch \\ Bowler | pace | medium | spin |');
  out.push('|---|---:|---:|---:|');
  const matrix = {};
  for (const m of matches) {
    if (!m.pitchType) continue;
    matrix[m.pitchType] = matrix[m.pitchType] || { pace: [], medium: [], spin: [] };
    for (const e of m.bowlerEcons) {
      if (matrix[m.pitchType][e.bt]) matrix[m.pitchType][e.bt].push(e.econ);
    }
  }
  for (const pk of ['batting', 'balanced', 'seaming', 'spinning']) {
    if (!matrix[pk]) continue;
    const row = matrix[pk];
    const fmt = (arr) => arr.length ? `${(arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(2)} (n=${arr.length})` : '—';
    out.push(`| ${pk} | ${fmt(row.pace)} | ${fmt(row.medium)} | ${fmt(row.spin)} |`);
  }
  out.push('');

  // Dew chase win-rate
  out.push('## Dew chase advantage');
  out.push('');
  let dewMatches = 0, dewChaseWins = 0, noDewMatches = 0, noDewChaseWins = 0;
  for (const m of matches) {
    const chasingTid = m.inn2.tid;
    const chaseWon = m.res && m.res.includes('won by') && /wicket/.test(m.res);
    if (m.dew) { dewMatches++; if (chaseWon) dewChaseWins++; }
    else       { noDewMatches++; if (chaseWon) noDewChaseWins++; }
  }
  out.push(`- With dew:    ${dewMatches} matches, chase-win rate ${dewMatches?(dewChaseWins/dewMatches*100).toFixed(1):'—'}%`);
  out.push(`- Without dew: ${noDewMatches} matches, chase-win rate ${noDewMatches?(noDewChaseWins/noDewMatches*100).toFixed(1):'—'}%`);
  out.push('');

  fs.writeFileSync(REPORT_FILE, out.join('\n'));
  console.log(`  ✓ Wrote ${REPORT_FILE}`);
}

// ---------- entry ----------
function main() {
  const args = process.argv.slice(2);
  const full = args.includes('--full');

  if (full) {
    runFullSweep();
    return;
  }

  console.log('Cricket Director QA harness — Phase 1 (plumbing proof)');
  console.log(`  ROOT: ${ROOT}`);
  const t0 = Date.now();
  const userTeam = 'MI';
  const seasonSeed = hashSeed(`${userTeam}:season`);
  const sb = bootEngine(seasonSeed);
  console.log(`  ✓ booted (TEAMS=${sb.TEAMS.length})`);
  sb.initGame('QA Tester', userTeam);
  console.log(`  ✓ Season initialised: ${sb.G.schedule.length} fixtures`);
  const userMatch = sb.G.schedule.find(m => m.h === userTeam || m.a === userTeam);
  const matchSeed = hashSeed(`${userTeam}:m${userMatch.id}`);
  const tStart = Date.now();
  const { ms, hung, safetyLeft } = simMatch(sb, userMatch.h, userMatch.a, matchSeed);
  if (hung) { console.error('Match hung'); process.exit(2); }
  printMatch(snapshot(ms), sb, matchSeed, userMatch.h, userMatch.a);
  console.log(`\n  ⏱  ${Date.now() - tStart}ms  ·  total ${Date.now() - t0}ms`);
}

main();
