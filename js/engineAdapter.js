// ===== ENGINE ADAPTER =====
// Bridges the existing match engine (engine.js) and the new Match Centre
// renderer. The renderer should never read G.matchState directly — only
// the view shape produced here.
//
// Design contract:
//   • engine.js is treated as read/advance-only via playB(ms).
//   • Adapter owns its own ephemeral state (autoplay, speed, last10
//     ring buffer, last-event flash) on window.MC.
//   • Every advance() call mutates G.matchState in place (engine
//     convention) then save()s and triggers a re-render.

(function () {
  // ---------- Module state ----------
  const MC = {
    auto: false,
    autoTimerId: null,
    speed: 0,                    // 0=1x, 1=2x, 2=4x
    aggression: 1,               // 0=def, 1=norm, 2=agg (UI level)
    flash: null,                 // {kind:'six'|'four'|'wkt', name}
    flashTimerId: null,
    bound: false,                // keyboard listener attached?
    last10: { snapshots: {} },   // { teamId: [{ov, r, w}, ...] }
  };
  window.MC = MC;

  const SPEEDS = [800, 400, 150]; // ms between balls during autoplay
  const AGG_TO_ENGINE = [30, 50, 75]; // UI 0/1/2 → engine 0..100

  // ---------- View projection ----------
  // Returns a plain JS object the renderer consumes. No DOM, no engine.
  function view() {
    const ms = G.matchState;
    if (!ms) return null;

    const live = !ms.done && !ms.ibrk;
    const battingTid = ms.bat;
    const bowlingTid = ms.bowl;
    const sc = ms.sc[battingTid];

    // First innings snapshot (visible during 2nd innings)
    let firstInn = null;
    if (ms.inn === 2 && ms.bf) {
      const f = ms.sc[ms.bf];
      firstInn = {
        team: ms.bf,
        score: f.r,
        wickets: f.w,
        oversFloat: +(f.o + f.b / 10).toFixed(1),
      };
    }

    // Striker / non-striker rows from sc.bm[]
    const strikerRow = sc.bm[ms.str] || null;
    const nonStrikerRow = sc.bm[ms.ns] || null;
    const strikerP = strikerRow ? gp(strikerRow.id) : null;
    const nonStrikerP = nonStrikerRow ? gp(nonStrikerRow.id) : null;

    // Current bowler
    const bowlerP = ms.bwi ? gp(ms.bwi) : null;
    const bowlerSc = bowlerP
      ? (sc.bw.find(b => b.id === bowlerP.id) || null)
      : null;

    // This-over balls — engine pushes {r:icon, rn, tp, plan}
    // Map to renderer ball glyph: { result, label }
    const thisOver = (ms.currentOverBalls || []).map(b => mapBall(b));

    // Commentary feed — engine unshifts newest first.
    // Map to { ts, kind, body }
    const comm = (ms.comm || []).slice(0, 50).map(c => mapComm(c));

    // Targets / required / left
    const totalOvers = (ms.rain && ms.rain.revisedOvers) || 20;
    const ballsBowled = ms.ov * 6 + ms.obl;
    const ballsLeft = Math.max(0, totalOvers * 6 - ballsBowled);
    const need = ms.tgt ? Math.max(0, ms.tgt - ms.rn) : null;

    // Run rates
    const oversFloat = ms.ov + ms.obl / 6;
    const crr = oversFloat > 0 ? sc.r / oversFloat : 0;
    const rrr = ballsLeft > 0 && need !== null ? need / (ballsLeft / 6) : 0;
    const pressure = rrr - crr;

    // Last 10 overs — adapter-maintained ring buffer
    const last10 = computeLast10(battingTid, ms.ov, sc.r, sc.w);

    return {
      live,
      done: !!ms.done,
      ibrk: !!ms.ibrk,
      result: ms.res || '',

      battingTid,
      bowlingTid,
      battingTeam: gt(battingTid),
      bowlingTeam: gt(bowlingTid),

      innings: ms.inn,
      target: ms.tgt,
      score: sc.r,
      wickets: sc.w,
      oversCompleted: ms.ov,
      ballInOver: ms.obl,
      oversStr: ms.ov + '.' + ms.obl,
      oversFloat,
      ballsLeft,
      oversLeftStr: (ballsLeft / 6).toFixed(1),
      need,
      crr,
      rrr,
      pressure,
      totalOvers,

      firstInn,

      striker: strikerP && strikerRow ? {
        id: strikerP.id, name: strikerP.name, hand: handStr(strikerP),
        role: roleStr(strikerP),
        runs: strikerRow.r, balls: strikerRow.b,
        fours: strikerRow.f, sixes: strikerRow.s,
        sr: strikerRow.b > 0 ? +(strikerRow.r / strikerRow.b * 100).toFixed(1) : 0,
      } : null,
      nonStriker: nonStrikerP && nonStrikerRow ? {
        id: nonStrikerP.id, name: nonStrikerP.name, hand: handStr(nonStrikerP),
        role: roleStr(nonStrikerP),
        runs: nonStrikerRow.r, balls: nonStrikerRow.b,
        fours: nonStrikerRow.f, sixes: nonStrikerRow.s,
        sr: nonStrikerRow.b > 0 ? +(nonStrikerRow.r / nonStrikerRow.b * 100).toFixed(1) : 0,
      } : null,
      bowler: bowlerP && bowlerSc ? {
        id: bowlerP.id, name: bowlerP.name,
        hand: bowlerP.bh || 'RA',
        kind: bowlerKindStr(bowlerP),
        // Engine convention: bwsc.b is cumulative legal balls bowled.
        // bwsc.o is completed overs (== floor(b/6)). Display N.B form.
        overs: +(Math.floor(bowlerSc.b / 6) + (bowlerSc.b % 6) / 10).toFixed(1),
        maidens: bowlerSc.m || 0,
        runs: bowlerSc.r,
        wickets: bowlerSc.w,
        econ: bowlerSc.b > 0 ? +(bowlerSc.r / (bowlerSc.b / 6)).toFixed(2) : 0,
      } : null,

      thisOver,
      partnership: { runs: ms.pship?.r || 0, balls: ms.pship?.b || 0 },
      last10,

      comm,

      aggression: MC.aggression,
      speed: MC.speed,
      autoplay: MC.auto,
      flash: MC.flash,

      // For worm chart
      wormPoints: buildWormPoints(ms, battingTid, totalOvers),
    };
  }

  // ---------- Helpers ----------
  function mapBall(b) {
    // Engine ball: { r:'icon', rn, tp, plan }
    // Renderer ball: { result: 'dot'|'run'|'four'|'six'|'wkt'|'wide', label }
    if (b.tp === 'wicket') return { result: 'wkt', label: 'W' };
    if (b.tp === 'four')   return { result: 'four', label: '4' };
    if (b.tp === 'six')    return { result: 'six', label: '6' };
    if (b.tp === 'wide' || b.tp === 'noball') {
      return { result: 'wide', label: b.tp === 'wide' ? 'wd' : 'nb' };
    }
    if (b.tp === 'dot' || (!b.rn && b.tp !== 'wicket')) {
      return { result: 'dot', label: '·' };
    }
    return { result: 'run', label: String(b.rn || 0) };
  }

  function mapComm(c) {
    // Engine: { o, r, t (HTML), tp }
    const tpToKind = {
      dot: 'dot', four: 'four', six: 'six', wicket: 'out',
      oversummary: 'over', info: 'over', drs: 'over',
    };
    return {
      ts: c.o,
      kind: tpToKind[c.tp] || 'normal',
      body: c.t, // HTML — renderer will inject as innerHTML
    };
  }

  function handStr(p) {
    return p.bh ? (p.bh === 'L' ? 'LH' : 'RH') : 'RH';
  }

  function roleStr(p) {
    const role = (p.role || '').toUpperCase();
    if (role === 'BAT')  return 'Batter';
    if (role === 'BOWL') return 'Bowler';
    if (role === 'AR')   return 'All-rounder';
    if (role === 'WK')   return 'Wicket-keeper';
    return 'Player';
  }

  function bowlerKindStr(p) {
    const bt = (p.bt || '').toLowerCase();
    if (bt === 'pace')   return 'Pace';
    if (bt === 'spin')   return 'Spin';
    if (bt === 'medium') return 'Medium';
    return 'Pace';
  }

  function buildWormPoints(ms, tid, totalOvers) {
    // Engine maintains ms.worm[tid] as a flat array of cumulative runs,
    // pushed at the end of each completed over. So entry i is the
    // total runs after over (i+1).
    const arr = (ms.worm && ms.worm[tid]) || [];
    const pts = [{ ov: 0, runs: 0 }];
    arr.forEach((runs, i) => pts.push({ ov: i + 1, runs }));
    // Append the in-progress state if we're partway through an over
    const live = ms.ov + ms.obl / 6;
    const lastOv = pts[pts.length - 1].ov;
    if (tid === ms.bat && live > lastOv) {
      pts.push({ ov: live, runs: ms.sc[tid].r });
    }
    return pts;
  }

  function computeLast10(tid, ov, runsNow, wktsNow) {
    if (!MC.last10.snapshots[tid]) MC.last10.snapshots[tid] = [];
    const buf = MC.last10.snapshots[tid];

    // Snapshot at every fresh over boundary
    const lastSnap = buf[buf.length - 1];
    if (!lastSnap || lastSnap.ov < ov) {
      buf.push({ ov, r: runsNow, w: wktsNow });
      while (buf.length > 25) buf.shift();
    }

    // Find snapshot ~10 overs ago
    const targetOv = Math.max(0, ov - 10);
    const earlier = buf.find(s => s.ov === targetOv) ||
                    buf.find(s => s.ov >= targetOv);
    if (!earlier) {
      return { runs: runsNow, wkts: wktsNow, oversCovered: ov };
    }
    return {
      runs: runsNow - earlier.r,
      wkts: wktsNow - earlier.w,
      oversCovered: ov - earlier.ov,
    };
  }

  // ---------- Commands ----------
  // Single-ball advance. Returns the latest ms.comm[0] or null if blocked.
  function advance() {
    const ms = G.matchState;
    if (!ms) return null;
    if (ms.done) { stopAuto(); return null; }

    // Innings break + super over: this is a *transition* state, not a
    // resting halt. Match tied (incl. DLS-tie) → engine sets
    // ibrk+superOver; we must run startSuperOver() to initialise SO
    // state. Without this, advance() would early-exit on the plain
    // ibrk halt below and the match would hang forever.
    if (ms.ibrk && ms.superOver && !ms.soOrig && typeof startSuperOver === 'function') {
      startSuperOver(ms);
      save();
      if (typeof render === 'function') render();
      return null;
    }
    // Plain innings break — halt; caller (UI or harness) is expected to
    // call startInn2() before the next advance.
    if (ms.ibrk) { stopAuto(); return null; }

    // Apply UI aggression -> engine
    ms.agg = AGG_TO_ENGINE[MC.aggression];

    // Halt for any user-facing decision the engine is waiting on.
    // Each surfaced as a modal overlay by matchPrompts.js / matchDayB.js.
    // Autoplay stops; user clicks through.
    //
    // Exception: when MC.autoPicks is true, the adapter resolves bowler /
    // batter picks itself so autoplay + Sim Rest run uninterrupted.
    // DRS and tactical pause still halt — those are decisions the user
    // wanted to make explicitly when they wired the modal.
    if (ms.needDRS && ms.bat === G.teamId && !MC.autoPicks) { stopAuto(); if (typeof render === 'function') render(); return null; }
    if (ms.needBowlPick && ms.bowl === G.teamId && !MC.autoPicks) { stopAuto(); if (typeof render === 'function') render(); return null; }
    if (ms.needBatPick  && ms.bat  === G.teamId && !MC.autoPicks) { stopAuto(); if (typeof render === 'function') render(); return null; }
    if (ms.tacticalPause && (ms.bat === G.teamId || ms.bowl === G.teamId) && !MC.autoPicks) {
      stopAuto(); if (typeof render === 'function') render(); return null;
    }

    // AI auto-resolution for the same flags when the user isn't
    // involved (so the sim keeps moving in background overs).
    if (ms.needBowlPick)  { ms.bwi = autoPickBowler(ms); ms.needBowlPick = false; }
    if (ms.needBatPick)   {
      // Guard against out-of-bounds nbi (esp. super-over with only 3
      // batters). Mirrors simFullMatch's SO branch.
      var bm = ms.sc[ms.bat] && ms.sc[ms.bat].bm;
      if (bm && ms.nbi < bm.length) ms.str = ms.nbi;
      ms.needBatPick = false;
    }
    if (ms.needDRS)       { ms.needDRS = false; ms.lastWkt = null; }
    if (ms.tacticalPause) { ms.tacticalPause = null; }

    // Snapshot for maiden-over detection
    const ovBefore = ms.ov;
    const bwiBefore = ms.bwi;
    const bwBefore = bwiBefore && ms.sc[ms.bat]?.bw.find(b => b.id === bwiBefore);
    const bwRunsBefore = bwBefore ? bwBefore.r : 0;
    const bwBallsBefore = bwBefore ? bwBefore.b : 0;

    // Super-over: the engine has its own ball function. The
    // ibrk+superOver setup is handled at the top of advance(); below,
    // we just dispatch to playSO() instead of playB().
    let result;
    if (ms.superOver && typeof playSO === 'function') {
      if (ms.soBreak && typeof startSOInn2 === 'function') {
        startSOInn2();
        save();
        if (typeof render === 'function') render();
        return null;
      }
      result = playSO(ms);
    } else {
      result = playB(ms);
    }

    // Maiden over detection — only meaningful in regular play.
    if (!ms.superOver && bwiBefore && ms.ov > ovBefore) {
      const bwAfter = ms.sc[ms.bat]?.bw.find(b => b.id === bwiBefore);
      if (bwAfter && (bwAfter.b - bwBallsBefore) === 6 && (bwAfter.r - bwRunsBefore) === 0) {
        bwAfter.m = (bwAfter.m || 0) + 1;
      }
    }

    // Trigger flash for 4/6/wkt — driven from the freshest comm event
    if (ms.comm && ms.comm[0]) {
      const c = ms.comm[0];
      if (c.tp === 'six' || c.tp === 'four' || c.tp === 'wicket') {
        const strRow = ms.sc[ms.bat]?.bm[ms.str] || ms.sc[ms.bat]?.bm[Math.max(0, ms.str - 1)];
        const name = strRow ? strRow.n : '';
        flash(c.tp === 'six' ? 'six' : c.tp === 'four' ? 'four' : 'wkt', name);
      }
    }

    save();
    if (typeof render === 'function') render();
    return result;
  }

  function advanceOver() {
    const ms = G.matchState;
    if (!ms) return;
    const start = ms.ov;
    let safety = 12; // legal balls + extras cap
    while (safety-- > 0 && !ms.done && !ms.ibrk && ms.ov === start) {
      advance();
    }
  }

  function simRest() {
    const ms = G.matchState;
    if (!ms || ms.done) return;
    stopAuto();
    let safety = 240;
    while (safety-- > 0 && !ms.done && !ms.ibrk) advance();
  }

  function setAuto(on) {
    if (on === MC.auto) return;
    MC.auto = on;
    if (MC.autoTimerId) { clearInterval(MC.autoTimerId); MC.autoTimerId = null; }
    if (!on) return;
    const tick = () => {
      const ms = G.matchState;
      if (!ms || ms.done || ms.ibrk) { stopAuto(); return; }
      advance();
    };
    MC.autoTimerId = setInterval(tick, SPEEDS[MC.speed] || 800);
  }
  function toggleAuto() { setAuto(!MC.auto); }
  function stopAuto() {
    if (MC.autoTimerId) clearInterval(MC.autoTimerId);
    MC.autoTimerId = null; MC.auto = false;
  }

  function setSpeed(n) {
    MC.speed = Math.max(0, Math.min(2, n));
    if (MC.auto) { stopAuto(); setAuto(true); }
  }
  function setAggression(n) { MC.aggression = Math.max(0, Math.min(2, n)); }
  function setAutoPicks(on) { MC.autoPicks = !!on; }

  function flash(kind, name) {
    MC.flash = { kind, name };
    if (MC.flashTimerId) clearTimeout(MC.flashTimerId);
    MC.flashTimerId = setTimeout(() => {
      MC.flash = null;
      if (typeof render === 'function') render();
    }, 1100);
  }

  // ---------- Public surface ----------
  window.mc = {
    view, advance, advanceOver, simRest,
    setAuto, toggleAuto, stopAuto,
    setSpeed, setAggression, setAutoPicks,
    flash,
  };
})();
