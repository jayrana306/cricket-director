// ===== MATCH DAY (Step 3b) =====
// DRS modal overlay + Tactics tab.
//
// DRS:
//   • Triggered when ms.needDRS && ms.bat === G.teamId.
//   • Renders as an overlay on top of the live centre (rMatchCentre
//     concatenates rDRSOverlay() at the end of its output).
//   • User picks Review / Don't review. drsReviewUI runs the scan
//     animation, then calls engine's drsReview(ms).
//
// Tactics: full sub-route at #/match/tactics. SVG ground with
// draggable fielders, presets, bowling plan (line/length/variation),
// per-phase batter aggression. Apply button writes to ms.field +
// ms.bowlPlan and re-renders.

(function () {
  // ====================================================================
  // DRS
  // ====================================================================
  function rDRSOverlay() {
    const ms = G.matchState;
    if (!ms || !ms.needDRS || !ms.lastWkt) return '';
    if (ms.bat !== G.teamId) return '';

    const phase = (window.MC && MC.drsPhase) || 'review';   // review | scanning | verdict
    const verdict = (window.MC && MC.drsVerdict) || null;   // 'out' | 'notout'
    const wkt = ms.lastWkt;
    const ovStr = ms.ov + '.' + ms.obl;
    const reviewsLeft = (ms.drs && ms.drs[G.teamId]) || 0;

    if (phase === 'review') {
      return `
        <div class="md-drs-overlay">
          <div class="md-drs-modal">
            <div class="md-drs-head">
              <div>
                <div class="md-drs-title">DRS · ON-FIELD CALL</div>
                <div class="md-drs-sub">${esc(ovStr)} — ${esc(wkt.bowlName)} TO ${esc(wkt.batName)} · ${esc((wkt.dismissal || '').toUpperCase())}</div>
              </div>
              <span class="micro" style="color:var(--amber)"><span class="num">${reviewsLeft}</span> REVIEWS LEFT</span>
            </div>
            <div class="md-drs-prompt">
              <div class="micro" style="color:var(--amber);margin-bottom:12px;letter-spacing:0.2em">UMPIRE'S CALL · OUT</div>
              <p class="lead">${esc(wkt.batName)} given <strong>out</strong> — ${esc(wkt.dismissal || 'dismissal')}.</p>
              <p class="sub">Use a review to challenge the on-field decision?</p>
              <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap">
                <button class="md-btn md-btn-primary md-btn-lg" onclick="drsReviewUI()" ${reviewsLeft > 0 ? '' : 'disabled'}>
                  Review the call
                </button>
                <button class="md-btn md-btn-secondary md-btn-lg" onclick="drsAccept(G.matchState)">Don't review</button>
              </div>
            </div>
          </div>
        </div>`;
    }

    // scanning / verdict — show ball-tracking modal
    return `
      <div class="md-drs-overlay">
        <div class="md-drs-modal">
          <div class="md-drs-head">
            <div>
              <div class="md-drs-title">DRS · BALL TRACKING</div>
              <div class="md-drs-sub">${esc(ovStr)} — ${esc(wkt.bowlName)} TO ${esc(wkt.batName)} · ${esc((wkt.dismissal || '').toUpperCase())}</div>
            </div>
          </div>
          <div class="md-drs-body">
            ${drsTile('PITCHING', phase, drsPitching(phase, verdict))}
            ${drsTile('IMPACT', phase, drsImpact(phase, verdict))}
            ${drsTile('WICKETS', phase, drsWickets(phase, verdict))}
          </div>
          <div class="md-drs-verdict ${phase === 'verdict' ? verdict : ''}">
            <div>
              <div class="micro" style="margin-bottom:4px">${phase === 'scanning' ? 'PROCESSING…' : 'DECISION'}</div>
              <div class="md-verdict-text ${phase === 'verdict' ? verdict : ''}">
                ${phase === 'scanning' ? '— — —' : (verdict === 'out' ? 'OUT · DECISION UPHELD' : 'NOT OUT · OVERTURNED')}
              </div>
            </div>
            ${phase === 'verdict'
              ? `<button class="md-btn md-btn-lg ${verdict === 'out' ? 'md-btn-secondary' : 'md-btn-primary'}" onclick="drsCloseUI()">Continue →</button>`
              : ''}
          </div>
        </div>
      </div>`;
  }

  function drsTile(label, phase, svgInner) {
    return `
      <div class="md-drs-tile${phase === 'scanning' ? ' scanning' : ''}">
        <span class="md-drs-tile-label">${label}</span>
        <svg viewBox="0 0 200 150" style="width:100%;height:100%">${svgInner}</svg>
      </div>`;
  }

  function drsPitching(phase, verdict) {
    const reveal = phase === 'verdict';
    const inLine = verdict === 'out';
    return `
      <rect x="80" y="20" width="40" height="110" fill="#3a2818" stroke="#5a4030" stroke-width="1"/>
      <line x1="80" y1="50" x2="120" y2="50" stroke="#5a4030"/>
      <line x1="80" y1="100" x2="120" y2="100" stroke="#5a4030"/>
      ${reveal ? `
        <path d="M 100 30 Q ${inLine ? 95 : 70} 60 ${inLine ? 92 : 60} 88" fill="none" stroke="${inLine ? 'var(--accent)' : 'var(--red)'}" stroke-width="2" stroke-dasharray="3 2" style="animation:fadeIn 0.5s"/>
        <circle cx="${inLine ? 92 : 60}" cy="88" r="4" fill="${inLine ? 'var(--accent)' : 'var(--red)'}" style="animation:fadeIn 0.5s 0.3s both"/>
        <text x="100" y="140" font-size="10" fill="${inLine ? '#3DDC84' : '#F0556E'}" text-anchor="middle" font-family="JetBrains Mono" font-weight="600">${inLine ? 'IN LINE' : 'OUTSIDE LINE'}</text>
      ` : ''}`;
  }
  function drsImpact(phase, verdict) {
    const reveal = phase === 'verdict';
    const inLine = verdict === 'out';
    return `
      <ellipse cx="100" cy="80" rx="35" ry="60" fill="#0d2818" stroke="#5a4030" stroke-width="1"/>
      <line x1="100" y1="20" x2="100" y2="140" stroke="#3A4452" stroke-width="0.5" stroke-dasharray="2 2"/>
      ${reveal ? `
        <circle cx="${inLine ? 100 : 70}" cy="78" r="5" fill="${inLine ? 'var(--accent)' : 'var(--red)'}" style="animation:fadeIn 0.5s 0.6s both"/>
        <text x="100" y="140" font-size="10" fill="${inLine ? '#3DDC84' : '#F0556E'}" text-anchor="middle" font-family="JetBrains Mono" font-weight="600">${inLine ? 'IN LINE' : 'OUTSIDE LINE'}</text>
      ` : ''}`;
  }
  function drsWickets(phase, verdict) {
    const reveal = phase === 'verdict';
    return `
      <line x1="80" y1="40" x2="80" y2="120" stroke="#fff" stroke-width="2"/>
      <line x1="100" y1="40" x2="100" y2="120" stroke="#fff" stroke-width="2"/>
      <line x1="120" y1="40" x2="120" y2="120" stroke="#fff" stroke-width="2"/>
      <line x1="78" y1="40" x2="122" y2="40" stroke="#fff" stroke-width="1.5"/>
      ${reveal && verdict === 'out' ? `
        <circle cx="100" cy="65" r="6" fill="var(--red)" style="animation:fadeIn 0.5s 0.9s both"/>
        <text x="100" y="140" font-size="10" fill="#F0556E" text-anchor="middle" font-family="JetBrains Mono" font-weight="600">HITTING MIDDLE</text>
      ` : ''}
      ${reveal && verdict === 'notout' ? `
        <circle cx="135" cy="65" r="6" fill="var(--accent)" style="animation:fadeIn 0.5s 0.9s both"/>
        <text x="100" y="140" font-size="10" fill="#3DDC84" text-anchor="middle" font-family="JetBrains Mono" font-weight="600">MISSING OFF</text>
      ` : ''}`;
  }

  // User clicked "Review the call". Pre-decide the verdict using the
  // same dice the engine uses (mirrors drsReview's drsChance), then
  // play the scan animation, then commit via engine.drsReview.
  window.drsReviewUI = function () {
    const ms = G.matchState;
    if (!ms || !ms.needDRS || !ms.lastWkt) return;
    const cap = G.captains && G.captains[G.teamId];
    const ct = cap ? getCaptainType(cap) : 'calm';
    const drsChance = ct === 'tactical' ? 0.45 : ct === 'calm' ? 0.38 : 0.30;
    const success = Math.random() < drsChance;
    // success === true → wicket overturned → "notout"
    MC.drsPhase = 'scanning';
    MC.drsVerdict = success ? 'notout' : 'out';
    MC.drsPredecided = success;
    if (typeof render === 'function') render();

    setTimeout(() => {
      MC.drsPhase = 'verdict';
      // Apply engine resolution. drsReview() will roll its own dice;
      // override Math.random briefly to honor MC.drsPredecided so the
      // visual verdict matches the actual outcome.
      const realRandom = Math.random;
      Math.random = () => MC.drsPredecided ? 0 : 0.99;
      try { drsReview(ms); } finally { Math.random = realRandom; }
      // drsReview() calls render() — that re-render sees MC.drsPhase
      // === 'verdict' and shows the result tiles + verdict bar.
      if (typeof render === 'function') render();
    }, 1600);
  };

  window.drsCloseUI = function () {
    MC.drsPhase = null;
    MC.drsVerdict = null;
    MC.drsPredecided = null;
    if (typeof render === 'function') render();
  };

  // ====================================================================
  // TACTICS
  // ====================================================================
  // Default field positions (% of ground). Mirror the prototype's PRESETS.
  const TAC_PRESETS = {
    defensive: [
      { id:1, x:50, y:8,  name:'Long-on' },
      { id:2, x:78, y:18, name:'Long-off' },
      { id:3, x:90, y:50, name:'Deep cover' },
      { id:4, x:84, y:80, name:'Deep point' },
      { id:5, x:50, y:92, name:'Third man' },
      { id:6, x:16, y:80, name:'Fine leg' },
      { id:7, x:10, y:50, name:'Deep midwicket' },
      { id:8, x:22, y:18, name:'Long-on (LH)' },
      { id:9, x:65, y:60, name:'Mid-off' },
    ],
    attacking: [
      { id:1, x:60, y:38, name:'Slip' },
      { id:2, x:65, y:32, name:'Gully' },
      { id:3, x:72, y:50, name:'Point' },
      { id:4, x:64, y:60, name:'Cover' },
      { id:5, x:50, y:68, name:'Mid-off' },
      { id:6, x:40, y:60, name:'Mid-on' },
      { id:7, x:35, y:52, name:'Square leg' },
      { id:8, x:35, y:42, name:'Fine leg in' },
      { id:9, x:50, y:88, name:'Third man' },
    ],
    standard: [
      { id:1, x:70, y:22, name:'Long-off' },
      { id:2, x:88, y:50, name:'Deep cover' },
      { id:3, x:70, y:78, name:'Deep point' },
      { id:4, x:30, y:78, name:'Fine leg' },
      { id:5, x:12, y:50, name:'Deep midwicket' },
      { id:6, x:30, y:22, name:'Long-on' },
      { id:7, x:60, y:60, name:'Cover' },
      { id:8, x:40, y:60, name:'Mid-on' },
      { id:9, x:50, y:20, name:'Mid-off in' },
    ],
  };

  // Engine field codes mapped to UI presets
  const FIELD_TO_PRESET = {
    attacking: 'attacking',
    defensive: 'defensive',
    balanced:  'standard',
    spread:    'defensive',
    slip_cordon: 'attacking',
  };
  const PRESET_TO_FIELD = {
    attacking: 'attacking',
    standard:  'balanced',
    defensive: 'defensive',
  };

  // Bowling plan options + mappings
  const BPLAN_LINES   = [['off','Off'], ['stump','Stump'], ['leg','Leg']];
  const BPLAN_LENGTHS = [['yorker','Yorker'], ['full','Full'], ['good','Good'], ['short','Short']];
  // Engine recognises a single 'bowlPlan' string (e.g. 'short', 'yorker', 'full', 'outside', 'stump', 'flight').
  // For UI we expose line + length; combine on Apply.
  function combineBowlPlan(line, length) {
    if (length === 'yorker') return 'yorker';
    if (length === 'short')  return 'short';
    if (length === 'full')   return 'full';
    if (line === 'off')      return 'outside';
    return 'stump';
  }
  function splitBowlPlan(plan) {
    if (plan === 'yorker') return { line: 'stump', length: 'yorker' };
    if (plan === 'short')  return { line: 'stump', length: 'short' };
    if (plan === 'full')   return { line: 'stump', length: 'full' };
    if (plan === 'outside') return { line: 'off', length: 'good' };
    if (plan === 'flight') return { line: 'stump', length: 'good' };
    return { line: 'stump', length: 'good' };
  }

  function rTactics() {
    const ms = G.matchState;
    if (!ms) return null;

    // Tactics is meaningful only when the user is bowling.
    if (ms.bowl !== G.teamId) {
      return wrapTacticsShell(`
        <div class="md-page">
          <div class="md-panel">
            <div class="md-panel-body" style="text-align:center;color:var(--fg-3);padding:48px">
              <div style="font-size:18px;font-weight:600;color:var(--fg-1);margin-bottom:8px">You're batting this innings.</div>
              <div>Field setup is locked while the AI bowls. Tactics will unlock when you bowl.</div>
            </div>
          </div>
        </div>`, ms);
    }

    if (!window.MC) window.MC = {};
    const tac = MC.tac = MC.tac || {};
    if (!tac.preset) tac.preset = FIELD_TO_PRESET[ms.field] || 'standard';
    if (!tac.fielders) tac.fielders = TAC_PRESETS[tac.preset].map(f => ({ ...f }));
    const split = splitBowlPlan(ms.bowlPlan || 'stump');
    if (!tac.line)   tac.line = split.line;
    if (!tac.length) tac.length = split.length;
    if (tac.variation == null) tac.variation = 30;
    if (!tac.aggByPhase) tac.aggByPhase = { 0: 1, 1: 1, 2: 1 };

    // Count fielders inside the 30-yard circle (approx: distance from
    // center 50,50 less than 28 in our coordinate system).
    const inCircle = tac.fielders.filter(f => {
      const dx = f.x - 50, dy = f.y - 50;
      return Math.sqrt(dx * dx + dy * dy) <= 28;
    }).length;
    const outCircle = tac.fielders.length - inCircle;

    const fielderNodes = tac.fielders.map(f => `
      <g class="md-fielder" data-fid="${f.id}" onmousedown="tacStartDrag(event,${f.id})" ontouchstart="tacStartDrag(event,${f.id})">
        <circle class="dot" cx="${f.x}" cy="${f.y}" r="2.2" fill="var(--accent)" stroke="#0A0D10" stroke-width="0.4"/>
        <text x="${f.x}" y="${f.y - 3.5}" font-size="2" fill="#C9D0D9" text-anchor="middle" font-family="JetBrains Mono">${esc(f.name)}</text>
      </g>`).join('');

    const presetBtn = (k, label) =>
      `<button class="${tac.preset === k ? 'active' : ''}" onclick="tacApplyPreset('${k}')">${label}</button>`;

    const planBtn = (kind, key, label) =>
      `<button class="${tac[kind] === key ? 'active' : ''}" onclick="tacSetPlan('${kind}','${key}')">${label}</button>`;

    const phaseLabel = ['Powerplay (1-6)', 'Middle (7-15)', 'Death (16-20)'];
    const aggLabel = ['Defensive', 'Normal', 'Aggressive'];
    const phaseBlocks = [0, 1, 2].map(i => {
      const cur = tac.aggByPhase[i];
      const seg = [0, 1, 2].map(a =>
        `<button aria-selected="${cur === a}" onclick="tacSetAgg(${i},${a})">${['Def','Norm','Agg'][a]}</button>`
      ).join('');
      return `
        <div class="md-phase-row">
          <div class="head">
            <span class="micro">${phaseLabel[i]}</span>
            <span class="num" style="font-size:11px;color:var(--accent)">${aggLabel[cur]}</span>
          </div>
          <div class="md-phase-seg">${seg}</div>
        </div>`;
    }).join('');

    const bowlerName = ms.bwi ? (gp(ms.bwi)?.name || '') : '—';

    return wrapTacticsShell(`
      <div class="md-page">
        <div class="md-tac-grid">
          <div>
            <div class="md-panel">
              <div class="md-field-presets">
                <span class="micro" style="padding:6px 8px">PRESET</span>
                ${presetBtn('attacking', 'Attacking')}
                ${presetBtn('standard', 'Standard')}
                ${presetBtn('defensive', 'Defensive')}
                <span style="flex:1"></span>
              </div>
              <div class="md-ground-wrap" id="tacGround"
                   onmousemove="tacMove(event)" onmouseup="tacEndDrag()" onmouseleave="tacEndDrag()"
                   ontouchmove="tacMove(event)" ontouchend="tacEndDrag()">
                <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet">
                  <circle cx="50" cy="50" r="48" fill="#0d2818" stroke="#2A323C" stroke-width="0.4"/>
                  <ellipse cx="50" cy="50" rx="28" ry="28" fill="none" stroke="#2A323C" stroke-width="0.4" stroke-dasharray="1.5 1.5"/>
                  <rect x="46" y="38" width="8" height="24" fill="#3a2818" stroke="#2A323C" stroke-width="0.3"/>
                  <line x1="46" y1="44" x2="54" y2="44" stroke="#5a4030" stroke-width="0.3"/>
                  <line x1="46" y1="56" x2="54" y2="56" stroke="#5a4030" stroke-width="0.3"/>
                  <line x1="50" y1="38" x2="50" y2="40" stroke="#fff" stroke-width="0.6"/>
                  <line x1="50" y1="60" x2="50" y2="62" stroke="#fff" stroke-width="0.6"/>
                  <g>
                    <circle cx="50" cy="34" r="1.6" fill="#5AA9F0" stroke="#0A0D10" stroke-width="0.3"/>
                    <text x="50" y="30" font-size="2.2" fill="#8A95A3" text-anchor="middle" font-family="JetBrains Mono">WK</text>
                  </g>
                  <circle cx="50" cy="66" r="1.6" fill="var(--red)" stroke="#0A0D10" stroke-width="0.3"/>
                  <text x="50" y="71" font-size="2.2" fill="#8A95A3" text-anchor="middle" font-family="JetBrains Mono">BWL</text>
                  ${fielderNodes}
                </svg>
              </div>
              <div class="md-tac-row">
                <span class="micro"><span class="num">${tac.fielders.length}</span> FIELDERS · <span class="num">${inCircle}</span> IN CIRCLE · <span class="num">${outCircle}</span> OUT</span>
                <span class="micro" style="color:var(--accent)">● DRAG TO REPOSITION</span>
              </div>
            </div>
          </div>

          <div style="display:flex;flex-direction:column;gap:16px">
            <div class="md-panel">
              <div class="md-panel-head"><h4>Bowling plan</h4></div>
              <div class="md-panel-body">
                <div class="micro" style="margin-bottom:8px">LINE</div>
                <div class="md-plan-btns" style="margin-bottom:16px">
                  ${BPLAN_LINES.map(([k, l]) => planBtn('line', k, l)).join('')}
                </div>
                <div class="micro" style="margin-bottom:8px">LENGTH</div>
                <div class="md-plan-btns" style="margin-bottom:16px">
                  ${BPLAN_LENGTHS.map(([k, l]) => planBtn('length', k, l)).join('')}
                </div>
                <div class="micro" style="margin-bottom:8px">VARIATION FREQUENCY · <span class="num">${tac.variation}%</span></div>
                <input type="range" min="0" max="100" value="${tac.variation}" oninput="tacSetVariation(this.value)" style="width:100%;accent-color:var(--accent)"/>
              </div>
            </div>

            <div class="md-panel">
              <div class="md-panel-head"><h4>Batter aggression / phase</h4></div>
              <div class="md-panel-body">${phaseBlocks}</div>
            </div>

            <div style="display:flex;gap:8px">
              <button class="md-btn md-btn-primary md-btn-lg" style="flex:1" onclick="tacApply()">Apply tactics</button>
              <button class="md-btn md-btn-secondary md-btn-lg" onclick="tacReset()">Reset</button>
            </div>
          </div>
        </div>
      </div>`, ms, bowlerName);
  }

  function wrapTacticsShell(body, ms, bowlerName) {
    return [
      `<div class="mc-app">`,
        topbar('tactics'),
        `<div class="md-page-head">
           <div class="md-ph-row">
             <span class="md-ph-num">/03</span>
             <h1 class="md-ph-title">Tactics — Field setup</h1>
             <span class="md-ph-meta">${bowlerName ? 'BOWLER · ' + esc(bowlerName.toUpperCase()) + ' · OV ' + (ms.ov + 1) : ''}</span>
           </div>
         </div>`,
        body,
      `</div>`,
    ].join('');
  }

  // Topbar shared with matchDay.js (kept here to avoid cross-file coupling).
  function topbar(currentTab) {
    const ms = G.matchState;
    const isDone = ms && ms.done;
    const isLive = ms && !ms.done && !ms.ibrk;
    const ovStr = ms ? ms.ov + '.' + ms.obl : '—';
    const tab = (t, label, hidden) => {
      if (hidden) return '';
      const active = currentTab === t ? ' active' : '';
      const path = t === 'live' ? 'match' : `match/${t}`;
      return `<a class="${active.trim()}" href="#/${path}" onclick="event.preventDefault();router.nav('${path}')">${label}</a>`;
    };
    const badge = isDone
      ? `<span class="md-badge-final">FT</span>`
      : isLive
        ? `<span class="mc-badge-live">LIVE · <span class="num">${ovStr}</span> OV</span>`
        : '';
    return `
      <header class="mc-topbar">
        <div class="mc-brand">
          <div class="mc-brand-mark">CD</div>
          <div class="mc-brand-name">Cricket Director</div>
        </div>
        <nav>
          ${tab('live', 'Match')}
          ${tab('scorecard', 'Scorecard')}
          ${tab('tactics', 'Tactics', !ms || ms.bowl !== G.teamId)}
          ${tab('result', 'Result', !isDone)}
        </nav>
        <div class="mc-spacer"></div>
        ${badge}
        <a class="mc-btn mc-btn-ghost" href="#/dashboard" onclick="event.preventDefault();G.matchTab=null;G.screen='dashboard';render()" style="margin-left:8px">Exit</a>
      </header>`;
  }

  // ---------- Tactics actions (window globals so inline handlers work) ----------
  window.tacApplyPreset = function (key) {
    const tac = (MC.tac = MC.tac || {});
    tac.preset = key;
    tac.fielders = TAC_PRESETS[key].map(f => ({ ...f }));
    if (typeof render === 'function') render();
  };
  window.tacSetPlan = function (kind, key) {
    const tac = (MC.tac = MC.tac || {});
    tac[kind] = key;
    if (typeof render === 'function') render();
  };
  window.tacSetVariation = function (v) {
    const tac = (MC.tac = MC.tac || {});
    tac.variation = Math.max(0, Math.min(100, parseInt(v, 10) || 0));
    // Don't re-render every input event — just update the label text.
    const lbl = document.querySelector('.md-panel-body .micro .num');
    if (lbl) lbl.textContent = tac.variation;
  };
  window.tacSetAgg = function (phase, level) {
    const tac = (MC.tac = MC.tac || {});
    tac.aggByPhase = tac.aggByPhase || { 0:1, 1:1, 2:1 };
    tac.aggByPhase[phase] = level;
    if (typeof render === 'function') render();
  };
  window.tacReset = function () {
    const tac = (MC.tac = MC.tac || {});
    tac.preset = 'standard';
    tac.fielders = TAC_PRESETS.standard.map(f => ({ ...f }));
    tac.line = 'stump'; tac.length = 'good'; tac.variation = 30;
    tac.aggByPhase = { 0:1, 1:1, 2:1 };
    if (typeof render === 'function') render();
  };
  window.tacApply = function () {
    const ms = G.matchState; if (!ms) return;
    const tac = MC.tac || {};
    ms.field = PRESET_TO_FIELD[tac.preset] || 'balanced';
    ms.bowlPlan = combineBowlPlan(tac.line, tac.length);
    // Wire per-phase batter aggression into engine's phaseApproach.
    // Engine tokens: 'accumulate' / 'default' / 'accelerate' (mid),
    // 'controlled' / 'default' / 'allout' (death). PP just stays default.
    const aggToBatPP    = ['accumulate', 'default', 'accelerate'];
    const aggToBatMid   = ['accumulate', 'default', 'accelerate'];
    const aggToBatDeath = ['controlled', 'default',  'allout'];
    if (!ms.phaseApproach) ms.phaseApproach = { pp: 'default', mid: 'default', death: 'default' };
    ms.phaseApproach.pp    = aggToBatPP[tac.aggByPhase[0]]    || 'default';
    ms.phaseApproach.mid   = aggToBatMid[tac.aggByPhase[1]]   || 'default';
    ms.phaseApproach.death = aggToBatDeath[tac.aggByPhase[2]] || 'default';
    if (typeof showToast === 'function') showToast('Tactics applied');
    if (typeof save === 'function') save();
    router.nav('match');
  };

  // SVG drag — pointer-position to %-coords
  let _drag = null;
  window.tacStartDrag = function (e, id) {
    e.preventDefault();
    _drag = id;
  };
  window.tacEndDrag = function () { _drag = null; };
  window.tacMove = function (e) {
    if (_drag == null) return;
    const ground = document.getElementById('tacGround');
    if (!ground) return;
    const svg = ground.querySelector('svg');
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const point = e.touches ? e.touches[0] : e;
    const x = ((point.clientX - rect.left) / rect.width) * 100;
    const y = ((point.clientY - rect.top) / rect.height) * 100;
    const tac = (MC.tac = MC.tac || {});
    if (!tac.fielders) return;
    tac.fielders = tac.fielders.map(f =>
      f.id === _drag
        ? { ...f, x: Math.max(2, Math.min(98, x)), y: Math.max(2, Math.min(98, y)) }
        : f
    );
    // Update DOM directly to keep drag smooth without full re-render.
    const node = svg.querySelector(`g.md-fielder[data-fid="${_drag}"]`);
    if (node) {
      const f = tac.fielders.find(x => x.id === _drag);
      const c = node.querySelector('circle.dot');
      const t = node.querySelector('text');
      if (c) { c.setAttribute('cx', f.x); c.setAttribute('cy', f.y); }
      if (t) { t.setAttribute('x', f.x); t.setAttribute('y', f.y - 3.5); }
    }
  };

  function esc(s) {
    return String(s ?? '').replace(/[&<>"']/g, c =>
      c === '&' ? '&amp;'
      : c === '<' ? '&lt;'
      : c === '>' ? '&gt;'
      : c === '"' ? '&quot;'
      : '&#39;');
  }

  // ---------- Public ----------
  window.rDRSOverlay = rDRSOverlay;
  window.rTactics = rTactics;
})();
