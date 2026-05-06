// ===== MATCH CENTRE RENDERER =====
// Vanilla DOM port of design_handoff/match.html. Returns a full-page
// HTML string; ui.js's render() uses it when G.screen==='match' AND
// the engine is live (post-toss / not on innings break / not done).
//
// Read state via mc.view(); never touch G.matchState directly.

(function () {
  // ---------- Public render entry ----------
  // Dispatches on G.matchTab:
  //   'scorecard' / 'result' → matchDay.js sub-renderers
  //   null / 'live'         → the live centre below (or null if pre-match
  //                           / toss / innings break, which falls through
  //                           to legacy rMatch()).
  function rMatchCentre() {
    if (!G.matchState || G.matchState.preMatch) return null;
    const ms = G.matchState;
    if (G._toss && !G._toss.won) return null;

    const tab = G.matchTab;
    if (tab === 'scorecard' && typeof rScorecard === 'function') return rScorecard();
    if (tab === 'result'    && typeof rResult    === 'function') return rResult();
    if (tab === 'tactics'   && typeof rTactics   === 'function') return rTactics();

    // Live centre — only when innings is in progress.
    // When the match is done with no explicit tab, default to Result.
    if (ms.done && typeof rResult === 'function') return rResult();
    if (ms.ibrk) return rInningsBreak(ms);

    bindOnce(); // attach keyboard listener once

    const v = mc.view();
    if (!v) return null;

    const t1 = v.firstInn ? gt(v.firstInn.team) : null;

    return [
      `<div class="mc-app">`,
        renderTopbar(v),
        renderScoreband(v, t1),
        renderOverRow(v),
        renderGrid(v),
        renderControls(v),
        renderFlash(v),
      `</div>`,
      typeof rDRSOverlay === 'function' ? rDRSOverlay() : '',
      typeof rPromptOverlay === 'function' ? rPromptOverlay() : '',
    ].join('');
  }

  // ---------- Innings break ----------
  function rInningsBreak(ms) {
    // Super-over branch — match tied, going to SO
    if (ms.superOver) {
      return rSuperOverBreak(ms);
    }
    const t1 = gt(ms.bf), t2 = gt(ms.bowlF);
    const i1 = ms.sc[ms.bf];
    const ovStr = `${i1.o}.${i1.b}`;
    const target = ms.tgt;
    const rrr = (target / 20).toFixed(2);
    return [
      `<div class="mc-app">`,
        `<header class="mc-topbar">
           <div class="mc-brand">
             <div class="mc-brand-mark">CD</div>
             <div class="mc-brand-name">Cricket Director</div>
           </div>
           <nav>
             <a class="active">Innings Break</a>
             <a href="#/match/scorecard" onclick="event.preventDefault();router.nav('match/scorecard')">Scorecard</a>
           </nav>
           <div class="mc-spacer"></div>
           <span class="md-badge-final">INN BREAK</span>
         </header>`,
        `<div class="md-page-head">
           <div class="md-ph-row">
             <span class="md-ph-num">/INT</span>
             <h1 class="md-ph-title">End of 1st innings</h1>
             <span class="md-ph-meta">${esc(t1.short)} POSTED <span class="num">${i1.r}</span> · ${esc(t2.short)} TO CHASE</span>
           </div>
         </div>`,
        `<div class="md-page">
           <div class="md-break-hero">
             <div class="md-break-label">/// TARGET FOR ${esc(t2.short.toUpperCase())}</div>
             <div class="md-break-target num">${target}</div>
             <div class="md-break-sub">${esc(t1.short)} <span class="num">${i1.r}/${i1.w}</span> in <span class="num">${ovStr}</span> ov · need <span class="num">${rrr}</span> RPO</div>
             <div style="display:flex;gap:8px;justify-content:center;margin-top:24px;flex-wrap:wrap">
               <button class="md-btn md-btn-primary md-btn-lg" onclick="startInn2(G.matchState);save();render()">Start 2nd innings →</button>
               <button class="md-btn md-btn-secondary md-btn-lg" onclick="router.nav('match/scorecard')">View 1st innings scorecard</button>
             </div>
           </div>
         </div>`,
      `</div>`,
    ].join('');
  }

  // ---------- Super over break ----------
  function rSuperOverBreak(ms) {
    const t1 = gt(ms.bf), t2 = gt(ms.bowlF);
    const i1 = ms.sc[ms.bf], i2 = ms.sc[ms.bowlF];
    return [
      `<div class="mc-app">`,
        `<header class="mc-topbar">
           <div class="mc-brand">
             <div class="mc-brand-mark">CD</div>
             <div class="mc-brand-name">Cricket Director</div>
           </div>
           <nav><a class="active">Super Over</a></nav>
           <div class="mc-spacer"></div>
           <span class="md-badge-final" style="background:var(--amber-bg);color:var(--amber);border-color:rgba(240,182,90,0.3)">SUPER OVER</span>
           <button class="mc-btn mc-btn-ghost" onclick="if(confirm('Abandon match?')){G.matchState=null;G.matchTab=null;G.screen='dashboard';save();render();}" style="margin-left:8px;color:var(--red)">⊘</button>
         </header>`,
        `<div class="md-page-head">
           <div class="md-ph-row">
             <span class="md-ph-num">/SO</span>
             <h1 class="md-ph-title">Match tied — Super Over</h1>
             <span class="md-ph-meta">${esc(t1.short)} <span class="num">${i1.r}/${i1.w}</span> · ${esc(t2.short)} <span class="num">${i2.r}/${i2.w}</span></span>
           </div>
         </div>`,
        `<div class="md-page">
           <div class="md-break-hero">
             <div class="md-break-label" style="color:var(--amber)">/// SUPER OVER</div>
             <div class="md-break-headline">6 balls. 3 batters. One innings each. Win or lose.</div>
             <p style="color:var(--fg-3);margin:0 auto 24px;max-width:480px">Both sides ended on the same total. Each team gets one over to settle it.</p>
             <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">
               <button class="md-btn md-btn-primary md-btn-lg" onclick="mc.advance()">Bowl Super Over →</button>
               <button class="md-btn md-btn-secondary md-btn-lg" onclick="router.nav('match/scorecard')">View scorecard</button>
             </div>
           </div>
         </div>`,
      `</div>`,
    ].join('');
  }

  // ---------- Topbar ----------
  function renderTopbar(v) {
    const isDone = G.matchState && G.matchState.done;
    return `
      <header class="mc-topbar">
        <div class="mc-brand">
          <div class="mc-brand-mark">CD</div>
          <div class="mc-brand-name">Cricket Director</div>
        </div>
        <nav>
          <a class="active" href="#/match" onclick="event.preventDefault();router.nav('match')">Match</a>
          <a href="#/match/scorecard" onclick="event.preventDefault();router.nav('match/scorecard')">Scorecard</a>
          ${G.matchState && G.matchState.bowl === G.teamId ? `<a href="#/match/tactics" onclick="event.preventDefault();router.nav('match/tactics')">Tactics</a>` : ''}
          ${isDone ? `<a href="#/match/result" onclick="event.preventDefault();router.nav('match/result')">Result</a>` : ''}
        </nav>
        <div class="mc-spacer"></div>
        <span class="mc-badge-live">LIVE · <span class="num">${v.oversStr}</span> OV</span>
        <a class="mc-btn mc-btn-ghost" href="#/dashboard" onclick="event.preventDefault();G.matchTab=null;G.screen='dashboard';render()" style="margin-left:8px">Exit</a>
        <button class="mc-btn mc-btn-ghost" onclick="if(confirm('Abandon this match? Match state will be cleared and you can replay it.')){G.matchState=null;G.matchTab=null;G.screen='dashboard';if(typeof save==='function')save();render();}" style="margin-left:4px;color:var(--red)" title="Abandon match (recovers from stuck state)">⊘</button>
      </header>`;
  }

  // ---------- Scoreband ----------
  function renderScoreband(v, t1) {
    const battingTeam = v.battingTeam;
    const fi = v.firstInn;

    const leftCol = fi
      ? renderTeamCol(t1, fi.score, fi.wickets, `${fi.oversFloat.toFixed(1)} ov`, `target set <span class="accent num">${v.target}</span>`, false)
      : renderTeamCol(v.bowlingTeam, '—', '', 'yet to bat', '', false);

    const rightCol = renderTeamCol(
      battingTeam, v.score, v.wickets, `${v.oversStr} ov`,
      v.need !== null
        ? `need <span class="accent num">${v.need}</span> from <span class="accent num">${v.ballsLeft}</span>`
        : `${v.totalOvers}-over innings`,
      true,
    );

    const vsCol = v.target
      ? `<div class="mc-vs-col">
           <span>VS</span>
           <div class="target">
             <span class="label">TARGET</span>
             <span class="num">${v.target}</span>
           </div>
           <span style="margin-top:4px"><span class="num">${v.ballsLeft}</span> BALLS LEFT</span>
         </div>`
      : `<div class="mc-vs-col"><span>VS</span></div>`;

    return `
      <div class="mc-scoreband">
        <div class="mc-matchup">
          ${leftCol}
          ${vsCol}
          ${rightCol}
        </div>
        ${renderRRStrip(v)}
      </div>`;
  }

  function renderTeamCol(team, score, wickets, metaLeft, metaRight, isRight) {
    const teamName = team ? esc(team.name) : '—';
    const short = team ? esc(team.short) : '—';
    const bg = team ? team.bg : 'var(--bg-3)';
    const wktsHtml = wickets === '' ? '' : `<span class="wkts">/${wickets}</span>`;
    const meta = metaRight
      ? `<div class="mc-team-meta num">${metaLeft} · ${metaRight}</div>`
      : `<div class="mc-team-meta num">${metaLeft}</div>`;
    return `
      <div class="mc-team${isRight ? ' right' : ''}">
        <div class="mc-crest" style="background:${bg}">${short}</div>
        <div class="mc-team-info">
          <div class="mc-team-name">${teamName}</div>
          <div class="mc-team-score num">${score}${wktsHtml}</div>
          ${meta}
        </div>
      </div>`;
  }

  function renderRRStrip(v) {
    const showRRR = v.target !== null && v.innings === 2;
    const pressure = v.pressure;
    const rrrCls = pressure > 1 ? 'warn' : '';
    const subSign = pressure > 0 ? '+' : '';
    const psBalls = v.partnership.balls || 1;
    const psSr = ((v.partnership.runs / psBalls) * 100).toFixed(1);
    const last10rr = v.last10.oversCovered > 0
      ? (v.last10.runs / Math.max(1, v.last10.oversCovered)).toFixed(2)
      : '—';

    return `
      <div class="mc-rr-strip">
        <div class="mc-rr-cell">
          <div class="l">${showRRR ? 'Required RR' : 'Innings RR'}</div>
          <div class="v num ${showRRR ? rrrCls : 'good'}">${(showRRR ? v.rrr : v.crr).toFixed(2)}</div>
          <div class="sub ${showRRR ? rrrCls : ''}">${
            showRRR
              ? `${subSign}${pressure.toFixed(2)} vs CRR`
              : `${v.score} runs · ${v.oversStr} ov`
          }</div>
        </div>
        <div class="mc-rr-cell">
          <div class="l">Current RR</div>
          <div class="v num good">${v.crr.toFixed(2)}</div>
          <div class="sub">${v.score} runs · ${v.oversStr} ov</div>
        </div>
        <div class="mc-rr-cell">
          <div class="l">Partnership</div>
          <div class="v num">${v.partnership.runs}<span style="color:var(--fg-3);font-size:var(--fs-sm)"> (${v.partnership.balls})</span></div>
          <div class="sub">SR ${psSr}</div>
        </div>
        <div class="mc-rr-cell">
          <div class="l">Last 10 ov</div>
          <div class="v num">${v.last10.runs}/${v.last10.wkts}</div>
          <div class="sub">RR ${last10rr}</div>
        </div>
      </div>`;
  }

  // ---------- This-over strip ----------
  function renderOverRow(v) {
    const slots = [];
    for (let i = 0; i < 6; i++) {
      const b = v.thisOver[i];
      if (!b) {
        slots.push(`<div class="mc-ball empty">·</div>`);
      } else {
        slots.push(`<div class="mc-ball ${b.result === 'run' ? 'run' : b.result}">${b.label}</div>`);
      }
    }

    const overRuns = v.thisOver.reduce((acc, b) => {
      if (b.result === 'run') return acc + Number(b.label || 0);
      if (b.result === 'four') return acc + 4;
      if (b.result === 'six')  return acc + 6;
      return acc;
    }, 0);
    const overWkts = v.thisOver.filter(b => b.result === 'wkt').length;

    return `
      <div class="mc-over-row">
        <span class="mc-over-label">Over <span class="num">${v.oversCompleted + 1}</span></span>
        <div class="mc-over-balls">${slots.join('')}</div>
        <span class="mc-over-tally num">${overRuns} RUNS${overWkts ? `<span class="wkts-mark">· ${overWkts} WKT</span>` : ''}</span>
      </div>`;
  }

  // ---------- Main grid ----------
  function renderGrid(v) {
    return `
      <div class="mc-grid">
        <div class="mc-col">
          ${renderBattersSection(v)}
          ${renderBowlerSection(v)}
          ${renderWormSection(v)}
        </div>
        <div class="mc-col">
          <section style="flex:1;display:flex;flex-direction:column">
            <div class="mc-sec-head">
              <h3>Live commentary</h3>
              <span class="meta"><span class="num">${v.comm.length}</span> EVENTS</span>
            </div>
            ${renderComm(v)}
          </section>
        </div>
      </div>`;
  }

  function renderBattersSection(v) {
    return `
      <section>
        <div class="mc-sec-head">
          <h3>Batters at the crease</h3>
          <span class="meta">P'SHIP <span class="num">${v.partnership.runs} (${v.partnership.balls})</span></span>
        </div>
        ${renderBatterRow(v.striker, true)}
        ${renderBatterRow(v.nonStriker, false)}
      </section>`;
  }

  function renderBatterRow(b, isStriker) {
    if (!b) return '';
    return `
      <div class="mc-player-row">
        <div class="mc-p-meta">
          <div class="mc-p-name">${esc(b.name)} ${isStriker ? '<span class="star">*</span>' : ''}</div>
          <div class="mc-p-sub">${b.hand} · ${esc(b.role)}</div>
        </div>
        <div class="mc-p-stat">
          <div class="l">Runs</div>
          <div class="v lg num">${b.runs}<span class="sub"> (${b.balls})</span></div>
        </div>
        <div class="mc-p-stat hide-sm">
          <div class="l">SR</div>
          <div class="v num">${b.sr.toFixed(1)}</div>
        </div>
        <div class="mc-p-stat">
          <div class="l">4s</div>
          <div class="v num">${b.fours}</div>
        </div>
        <div class="mc-p-stat">
          <div class="l">6s</div>
          <div class="v num">${b.sixes}</div>
        </div>
        <div class="mc-p-stat hide-sm">
          <div class="l">BF</div>
          <div class="v num">${b.balls}</div>
        </div>
      </div>`;
  }

  function renderBowlerSection(v) {
    if (!v.bowler) return '';
    const b = v.bowler;
    return `
      <section>
        <div class="mc-sec-head">
          <h3>Current bowler</h3>
          <span class="meta">SPELL · <span class="num">${b.overs.toFixed(1)}</span> OV</span>
        </div>
        <div class="mc-player-row">
          <div class="mc-p-meta">
            <div class="mc-p-name">${esc(b.name)}</div>
            <div class="mc-p-sub">${b.hand} · ${esc(b.kind)}</div>
          </div>
          <div class="mc-p-stat">
            <div class="l">O</div>
            <div class="v num">${b.overs.toFixed(1)}</div>
          </div>
          <div class="mc-p-stat hide-sm">
            <div class="l">M</div>
            <div class="v num">${b.maidens}</div>
          </div>
          <div class="mc-p-stat">
            <div class="l">R</div>
            <div class="v num">${b.runs}</div>
          </div>
          <div class="mc-p-stat">
            <div class="l">W</div>
            <div class="v lg num accent">${b.wickets}</div>
          </div>
          <div class="mc-p-stat">
            <div class="l">Econ</div>
            <div class="v num">${b.econ.toFixed(2)}</div>
          </div>
        </div>
      </section>`;
  }

  function renderWormSection(v) {
    return `
      <section>
        <div class="mc-sec-head">
          <h3>Innings progress</h3>
          <span class="meta">${v.battingTeam.short} ${v.need !== null ? `need <span class="num">${v.need}</span> from <span class="num">${v.oversLeftStr}</span> ov` : `${v.score}/${v.wickets} (${v.oversStr})`}</span>
        </div>
        ${renderWorm(v)}
      </section>`;
  }

  function renderWorm(v) {
    const W = 600, H = 64;
    const totalOvers = v.totalOvers;
    const target = v.target || (v.score + 1);

    const pts = (v.wormPoints || []).map(p => {
      const x = (p.ov / totalOvers) * W;
      const y = H - Math.min(H, (p.runs / target) * H);
      return [x, y];
    });
    const path = pts.length > 1 ? 'M' + pts.map(p => p.join(',')).join(' L') : '';
    const last = pts[pts.length - 1];

    return `
      <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:${H}px;background:var(--bg-2);border:1px solid var(--line-1);border-radius:var(--r-1)">
        ${[0, 0.25, 0.5, 0.75, 1].map(y => `<line x1="0" x2="${W}" y1="${H * y}" y2="${H * y}" stroke="var(--line-1)" stroke-width="1"/>`).join('')}
        ${[0.25, 0.5, 0.75].map(x => `<line x1="${W * x}" x2="${W * x}" y1="0" y2="${H}" stroke="var(--line-1)" stroke-width="1" stroke-dasharray="2 3"/>`).join('')}
        ${v.target ? `<line x1="0" y1="${H}" x2="${W}" y2="0" stroke="var(--amber)" stroke-width="1" stroke-dasharray="3 4" opacity="0.6"/>` : ''}
        ${path ? `<path d="${path}" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>` : ''}
        ${last ? `<circle cx="${last[0]}" cy="${last[1]}" r="3" fill="var(--accent)" stroke="var(--bg-1)" stroke-width="1.5"/>` : ''}
      </svg>
      <div class="mc-worm-axis">
        <span>0 OV</span>
        <span><span class="legend-good">● Score</span> · <span class="legend-tgt">┄ Target line</span></span>
        <span class="num">${totalOvers} OV</span>
      </div>`;
  }

  function renderComm(v) {
    const items = v.comm.map((c, i) => {
      const flashCls = i === 0 && (c.kind === 'six' || c.kind === 'four') ? ' flash'
                     : i === 0 && c.kind === 'out' ? ' flash-wkt' : '';
      const tag = c.kind === 'six'  ? `<span class="mc-comm-tag six">SIX</span>`
                : c.kind === 'four' ? `<span class="mc-comm-tag four">FOUR</span>`
                : c.kind === 'out'  ? `<span class="mc-comm-tag out">OUT</span>`
                : c.kind === 'over' ? `<span class="mc-comm-tag over">OVER</span>`
                : '';
      return `
        <div class="mc-comm-item${flashCls}">
          <div class="mc-comm-ts num">${esc(c.ts)}</div>
          <div class="mc-comm-body">${tag}${c.body}</div>
        </div>`;
    });
    return `<div class="mc-comm-feed">${items.join('')}</div>`;
  }

  // ---------- Controls ----------
  function renderControls(v) {
    const aggBtn = (idx, label, cls) =>
      `<button class="${cls}" aria-selected="${v.aggression === idx}" onclick="mc.setAggression(${idx});render()">${label}</button>`;
    const spdBtn = (idx, label) =>
      `<button aria-selected="${v.speed === idx}" onclick="mc.setSpeed(${idx});render()">${label}</button>`;

    const disabled = v.done ? 'disabled' : '';
    const autoLabel = v.autoplay ? 'Pause' : 'Auto';
    const autoIcon = v.autoplay
      ? `<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14"/><rect x="14" y="5" width="4" height="14"/></svg>`
      : `<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>`;

    return `
      <div class="mc-controls">
        <button class="mc-btn mc-btn-primary mc-btn-lg" onclick="mc.advance()" ${disabled}>
          Next Ball <span class="mc-kbd">N</span>
        </button>
        <button class="mc-btn mc-btn-secondary" onclick="mc.advanceOver()" ${disabled}>
          Next Over <span class="mc-kbd">O</span>
        </button>
        <button class="mc-btn ${v.autoplay ? 'mc-btn-primary' : 'mc-btn-secondary'}" onclick="mc.toggleAuto();render()" ${disabled}>
          ${autoIcon} ${autoLabel} <span class="mc-kbd">A</span>
        </button>
        <button class="mc-btn mc-btn-ghost" onclick="mc.simRest()" ${disabled}>
          Sim Rest
        </button>
        <button class="mc-btn mc-btn-ghost" onclick="openImpSub()" title="Impact Sub" ${disabled}>
          Impact Sub
        </button>

        <div class="mc-control-spacer"></div>

        <span class="mc-control-label">Aggression</span>
        <div class="mc-seg">
          ${aggBtn(0, 'Defensive', 'def')}
          ${aggBtn(1, 'Normal', 'norm')}
          ${aggBtn(2, 'Aggressive', 'agg')}
        </div>

        <span class="mc-control-label" style="margin-left:8px">Speed</span>
        <div class="mc-seg">
          ${spdBtn(0, '1×')}
          ${spdBtn(1, '2×')}
          ${spdBtn(2, '4×')}
        </div>

        <span class="mc-control-label" style="margin-left:8px">Picks</span>
        <div class="mc-seg" title="Manual: pause for bowler/batter picks. Auto: engine auto-picks during autoplay.">
          <button aria-selected="${!(MC && MC.autoPicks)}" onclick="mc.setAutoPicks(false);render()">Manual</button>
          <button aria-selected="${!!(MC && MC.autoPicks)}" onclick="mc.setAutoPicks(true);render()">Auto</button>
        </div>
      </div>`;
  }

  // ---------- Event flash modal ----------
  function renderFlash(v) {
    const f = v.flash;
    if (!f) return '';
    const isWkt = f.kind === 'wkt';
    const label = f.kind === 'six' ? 'SIX!' : f.kind === 'four' ? 'FOUR!' : 'WICKET!';
    return `
      <div class="mc-event-flash show">
        <div class="card${isWkt ? ' wkt' : ''}">
          <div class="label">${label}</div>
          <div class="name num">${esc(f.name || '')}</div>
        </div>
      </div>`;
  }

  // ---------- Helpers ----------
  function esc(s) {
    return String(s ?? '').replace(/[&<>"']/g, c =>
      c === '&' ? '&amp;'
      : c === '<' ? '&lt;'
      : c === '>' ? '&gt;'
      : c === '"' ? '&quot;'
      : '&#39;');
  }

  function bindOnce() {
    if (window.MC && window.MC.bound) return;
    window.MC.bound = true;
    window.addEventListener('keydown', (e) => {
      if (G.screen !== 'match') return;
      if (!G.matchState || G.matchState.done || G.matchState.ibrk) return;
      const target = e.target;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return;
      if (e.key === 'n' || e.key === 'N' || e.key === ' ') { e.preventDefault(); mc.advance(); }
      else if (e.key === 'o' || e.key === 'O') { e.preventDefault(); mc.advanceOver(); }
      else if (e.key === 'a' || e.key === 'A') { e.preventDefault(); mc.toggleAuto(); render(); }
    });
  }

  // ---------- Public ----------
  window.rMatchCentre = rMatchCentre;
})();
