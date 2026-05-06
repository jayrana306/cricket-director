// ===== MATCH DAY SUB-ROUTES =====
// rScorecard() and rResult() — read-only projections of G.matchState.
// Returned HTML is injected by ui.js's render() when:
//   G.screen === 'match' AND G.matchTab === 'scorecard' | 'result'
// matchCentre.js's rMatchCentre() dispatches to these.

(function () {
  // ---------- Shared topbar (same chrome as match centre) ----------
  function topbar(currentTab, isLive) {
    const tab = (t, label, hidden) => {
      if (hidden) return '';
      const active = currentTab === t ? ' active' : '';
      const path = t === 'live' ? 'match' : `match/${t}`;
      return `<a class="${active.trim()}" href="#/${path}" onclick="event.preventDefault();router.nav('${path}')">${label}</a>`;
    };
    const ms = G.matchState;
    const isDone = ms && ms.done;
    const liveBadge = isDone
      ? `<span class="md-badge-final">FT · ${esc(shortRes(ms))}</span>`
      : isLive
        ? `<span class="mc-badge-live">LIVE · <span class="num">${ms ? ms.ov + '.' + ms.obl : '—'}</span> OV</span>`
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
          ${tab('result', 'Result', !isDone)}
        </nav>
        <div class="mc-spacer"></div>
        ${liveBadge}
        <a class="mc-btn mc-btn-ghost" href="#/dashboard" onclick="event.preventDefault();G.matchTab=null;G.screen='dashboard';render()" style="margin-left:8px">Exit</a>
      </header>`;
  }

  function shortRes(ms) {
    // Shorten "Mumbai Mavericks won by 47 runs" to "MUM WIN BY 47"
    if (!ms.res) return '';
    const m = ms.res.match(/^(.+?) won by (\d+) (run|wicket)/i);
    if (!m) return ms.res.toUpperCase();
    const team = Object.values(G.teams).find(t => m[1] === t.name);
    const code = team ? team.short.toUpperCase() : m[1].toUpperCase();
    return `${code} WIN BY ${m[2]} ${m[3] === 'run' ? 'R' : 'W'}`;
  }

  // ====================================================================
  // SCORECARD
  // ====================================================================
  function rScorecard() {
    const ms = G.matchState;
    if (!ms) return null;

    // Pick which innings to show. Default: most recent / current.
    const requested = G._scInn;
    const defaultInn = ms.inn === 2 || ms.done ? 2 : 1;
    const inn = requested || defaultInn;

    const battingTid = inn === 1 ? ms.bf : ms.bowlF;
    const bowlingTid = inn === 1 ? ms.bowlF : ms.bf;
    const sc = ms.sc[battingTid];
    const oppSc = ms.sc[bowlingTid];
    if (!sc) return null;

    const t1 = gt(ms.bf), t2 = gt(ms.bowlF);
    const i1 = ms.sc[ms.bf];
    const i2 = ms.sc[ms.bowlF];

    const tabBtn = (n, label) =>
      `<button class="md-sc-tab${inn === n ? ' active' : ''}" onclick="G._scInn=${n};render()">${label}</button>`;

    return [
      `<div class="mc-app">`,
        topbar('scorecard', !ms.done && !ms.ibrk),
        `<div class="md-page-head">
           <div class="md-ph-row">
             <span class="md-ph-num">/01</span>
             <h1 class="md-ph-title">Scorecard — ${esc(gt(ms.bf).short)} vs ${esc(gt(ms.bowlF).short)}</h1>
             <span class="md-ph-meta">MATCH ${ms.mid !== null && ms.mid !== undefined ? Number(ms.mid) + 1 : ''}</span>
           </div>
         </div>`,
        `<div class="md-page">`,
          `<div class="md-sc-tabs">
             ${tabBtn(1, `1st Innings · ${esc(t1.short)} <span class="num">${i1.r}/${i1.w}</span>`)}
             ${i2 && (i2.bm || []).some(b => b.b > 0)
               ? tabBtn(2, `2nd Innings · ${esc(t2.short)} <span class="num">${i2.r}/${i2.w}${ms.inn === 2 && !ms.done ? ' (' + ms.ov + '.' + ms.obl + ')' : ''}</span>`)
               : ''}
           </div>`,
          renderBattingPanel(battingTid, sc, ms, inn),
          renderBowlingPanel(bowlingTid, oppSc, ms, inn),
        `</div>`,
      `</div>`,
    ].join('');
  }

  function renderBattingPanel(tid, sc, ms, inn) {
    const t = gt(tid);
    const oversFloat = sc.o + sc.b / 10;
    const totalBalls = sc.o * 6 + sc.b;
    const rr = totalBalls > 0 ? (sc.r / (totalBalls / 6)).toFixed(2) : '0.00';
    const total = `${sc.r}/${sc.w}`;

    const rows = (sc.bm || []).filter(b => b.b > 0 || b.out).map(b => {
      const dis = b.out ? (b.ho || 'out') : 'not out';
      const sr = b.b > 0 ? (b.r / b.b * 100).toFixed(1) : '0.0';
      const cls = b.out ? 'out' : 'notout';
      return `
        <tr class="${cls}">
          <td class="player">${esc(b.n)}</td>
          <td style="color:var(--fg-3)">${esc(dis)}</td>
          <td class="num">${b.r}</td>
          <td class="num">${b.b}</td>
          <td class="num">${b.f}</td>
          <td class="num">${b.s}</td>
          <td class="num">${sr}</td>
        </tr>`;
    }).join('');

    const fow = (sc.fow || []).map(f => `
      <span class="md-fall-item">
        <span class="runs num">${f.r}-${f.w}</span>
        <span class="who">(${esc(f.bn || '')})</span>
      </span>`).join('');

    return `
      <div class="md-panel">
        <div class="md-panel-head">
          <div style="display:flex;align-items:center;gap:12px">
            <div class="md-crest" style="background:${t.bg}">${esc(t.short)}</div>
            <h4>${esc(t.name)} · Batting</h4>
          </div>
          <span class="micro num">${total} · ${oversFloat.toFixed(1)} ov · RR ${rr}</span>
        </div>
        <table class="md-tbl">
          <thead>
            <tr>
              <th>Batter</th><th>Dismissal</th>
              <th class="num">R</th><th class="num">B</th>
              <th class="num">4s</th><th class="num">6s</th><th class="num">SR</th>
            </tr>
          </thead>
          <tbody>${rows || `<tr><td colspan="7" style="text-align:center;color:var(--fg-3);padding:16px">No batting yet</td></tr>`}</tbody>
        </table>
        ${fow ? `
          <div class="md-extras-row" style="border-top:1px solid var(--line-1)">
            <span style="letter-spacing:var(--ls-wider);text-transform:uppercase;color:var(--fg-4)">Fall:</span>
            ${fow}
          </div>` : ''}
      </div>`;
  }

  function renderBowlingPanel(tid, oppSc, ms, inn) {
    const t = gt(tid);
    const battingTid = inn === 1 ? ms.bf : ms.bowlF;
    const battingSc = ms.sc[battingTid];
    // Engine convention: bw.b is cumulative legal balls bowled (NOT 0..5).
    // bw.o is completed overs == floor(b/6). Format N.B from b alone.
    const bowls = (battingSc.bw || []).filter(b => b.b > 0);
    const teamBalls = bowls.reduce((acc, b) => acc + b.b, 0);
    const totalRuns = bowls.reduce((acc, b) => acc + b.r, 0);
    const totalWkts = bowls.reduce((acc, b) => acc + b.w, 0);
    const teamOversStr = `${Math.floor(teamBalls / 6)}.${teamBalls % 6}`;
    const teamEcon = teamBalls > 0 ? (totalRuns / (teamBalls / 6)).toFixed(2) : '0.00';

    const rows = bowls.map(b => {
      const ovStr = `${Math.floor(b.b / 6)}.${b.b % 6}`;
      const e = b.b > 0 ? (b.r / (b.b / 6)).toFixed(2) : '0.00';
      return `
        <tr>
          <td class="player">${esc(b.n)}</td>
          <td class="num">${ovStr}</td>
          <td class="num">${b.m || 0}</td>
          <td class="num">${b.r}</td>
          <td class="num" style="color:${b.w > 0 ? 'var(--accent)' : 'var(--fg-1)'}">${b.w}</td>
          <td class="num">${e}</td>
        </tr>`;
    }).join('');

    return `
      <div class="md-panel">
        <div class="md-panel-head">
          <div style="display:flex;align-items:center;gap:12px">
            <div class="md-crest" style="background:${t.bg}">${esc(t.short)}</div>
            <h4>${esc(t.name)} · Bowling</h4>
          </div>
          <span class="micro num">${teamOversStr} ov · ${totalWkts} wkts · ${teamEcon} econ</span>
        </div>
        <table class="md-tbl">
          <thead>
            <tr>
              <th>Bowler</th><th class="num">O</th><th class="num">M</th>
              <th class="num">R</th><th class="num">W</th><th class="num">Econ</th>
            </tr>
          </thead>
          <tbody>${rows || `<tr><td colspan="6" style="text-align:center;color:var(--fg-3);padding:16px">No bowling yet</td></tr>`}</tbody>
        </table>
      </div>`;
  }

  // ====================================================================
  // RESULT
  // ====================================================================
  function rResult() {
    const ms = G.matchState;
    if (!ms || !ms.done) return null;

    const t1 = gt(ms.bf);
    const t2 = gt(ms.bowlF);
    const i1 = ms.sc[ms.bf];
    const i2 = ms.sc[ms.bowlF];

    // Winner detection from result string
    const winnerName = (ms.res.match(/^(.+?) won/) || [])[1];
    const winnerTid = winnerName === t1.name ? ms.bf : winnerName === t2.name ? ms.bowlF : null;

    const mom = bestPerformer(ms);
    const topBowl = bestBowler(ms);

    const standings = G.standings || {};
    const winnerPts = winnerTid && standings[winnerTid] ? standings[winnerTid].pts : null;
    const loserTid = winnerTid === ms.bf ? ms.bowlF : ms.bf;
    const loserPts = loserTid && standings[loserTid] ? standings[loserTid].pts : null;
    const ranked = (typeof getSt === 'function') ? getSt() : [];
    const winnerPos = winnerTid ? ranked.findIndex(s => s.id === winnerTid) + 1 : null;
    const loserPos  = loserTid  ? ranked.findIndex(s => s.id === loserTid)  + 1 : null;

    const moments = pickKeyMoments(ms, 5);
    const userWon = winnerTid === G.teamId;

    return [
      `<div class="mc-app">`,
        topbar('result', false),
        `<div class="md-page-head">
           <div class="md-ph-row">
             <span class="md-ph-num">/05</span>
             <h1 class="md-ph-title">Match Result</h1>
             <span class="md-ph-meta">MATCH ${ms.mid !== null && ms.mid !== undefined ? Number(ms.mid) + 1 : ''}</span>
           </div>
         </div>`,
        `<div class="md-page">`,

          `<div class="md-em-hero">
             <div class="md-em-result${userWon === false ? ' lost' : ''}">/// FULL TIME · ${esc((ms.res || '').toUpperCase())}</div>
             <h2 class="md-em-headline">${headlineFor(ms, mom, topBowl)}</h2>
             <div class="md-em-scores">
               ${teamScoreCard(t1, i1, winnerTid === ms.bf)}
               ${teamScoreCard(t2, i2, winnerTid === ms.bowlF)}
             </div>
           </div>`,

          `<div class="md-em-grid">
             <div class="md-panel">
               <div class="md-panel-head"><h4>Player of the match</h4></div>
               ${mom ? `
                 <div class="md-em-mom">
                   <div class="md-em-mom-photo">${esc(initials(mom.name))}</div>
                   <div>
                     <div class="md-em-mom-name">${esc(mom.name)}</div>
                     <div class="md-em-mom-line">${esc(mom.line)}</div>
                   </div>
                 </div>` : `<div class="md-em-mom"><div style="color:var(--fg-3)">—</div></div>`}
             </div>
             <div class="md-panel">
               <div class="md-panel-head"><h4>Top bowler</h4></div>
               ${topBowl ? `
                 <div class="md-em-mom">
                   <div class="md-em-mom-photo" style="color:var(--blue)">${esc(initials(topBowl.name))}</div>
                   <div>
                     <div class="md-em-mom-name">${esc(topBowl.name)}</div>
                     <div class="md-em-mom-line">${esc(topBowl.line)}</div>
                   </div>
                 </div>` : `<div class="md-em-mom"><div style="color:var(--fg-3)">—</div></div>`}
             </div>
             <div class="md-panel">
               <div class="md-panel-head"><h4>Standings impact</h4></div>
               <div class="md-panel-body" style="display:flex;flex-direction:column;gap:8px">
                 ${winnerTid ? `
                   <div style="display:flex;justify-content:space-between;font-family:var(--font-mono);font-size:13px">
                     <span><strong style="color:var(--accent)">${winnerPos ? '#' + winnerPos : '↑'}</strong> ${esc(gt(winnerTid).short)}</span>
                     <span class="num">${winnerPts !== null ? winnerPts + ' pts' : ''}</span>
                   </div>` : ''}
                 ${loserTid ? `
                   <div style="display:flex;justify-content:space-between;font-family:var(--font-mono);font-size:13px;color:var(--fg-3)">
                     <span><strong style="color:var(--red)">${loserPos ? '#' + loserPos : '↓'}</strong> ${esc(gt(loserTid).short)}</span>
                     <span class="num">${loserPts !== null ? loserPts + ' pts' : ''}</span>
                   </div>` : ''}
               </div>
             </div>
           </div>`,

          moments.length ? `
            <div class="md-panel">
              <div class="md-panel-head"><h4>Key moments</h4></div>
              <div class="md-em-moments">
                ${moments.map(m => `
                  <div class="md-em-moment">
                    <span class="md-em-moment-ts num">${esc(m.ts)}</span>
                    <span><span class="md-em-moment-tag ${m.tag}">${m.tagLabel}</span>${m.body}</span>
                    <span class="micro">${esc(m.context || '')}</span>
                  </div>`).join('')}
              </div>
            </div>` : '',

          `<div style="display:flex;gap:8px;flex-wrap:wrap">
             <button class="md-btn md-btn-primary md-btn-lg" style="flex:1;min-width:200px" onclick="endMatchContinue()">Continue to next fixture →</button>
             <button class="md-btn md-btn-secondary md-btn-lg" onclick="router.nav('match/scorecard')">View full scorecard</button>
           </div>`,
        `</div>`,
      `</div>`,
    ].join('');
  }

  function teamScoreCard(team, sc, isWinner) {
    const ovStr = (sc.o + sc.b / 10).toFixed(1);
    const balls = sc.o * 6 + sc.b;
    const rr = balls > 0 ? (sc.r / (balls / 6)).toFixed(2) : '0.00';
    return `
      <div class="md-em-team${isWinner ? ' winner' : ''}">
        <div class="md-crest lg" style="background:${team.bg}">${esc(team.short)}</div>
        <div>
          <div class="md-em-team-name">${esc(team.name)}${isWinner ? ' · WIN' : ''}</div>
          <div class="md-em-team-score num">${sc.r}/${sc.w}</div>
          <div class="md-em-team-overs num">${ovStr} ov · RR ${rr}</div>
        </div>
      </div>`;
  }

  function headlineFor(ms, mom, topBowl) {
    if (mom && topBowl && mom.name !== topBowl.name) {
      return `${esc(lastName(mom.name))}'s <em>${esc(mom.short)}</em> and ${esc(lastName(topBowl.name))}'s <em>${esc(topBowl.short)}</em> seal it.`;
    }
    if (mom) return `${esc(lastName(mom.name))}'s <em>${esc(mom.short)}</em> seals it.`;
    return esc(ms.res || '');
  }

  function bestPerformer(ms) {
    // Highest impact across both innings: prefer top run-scorer.
    let best = null;
    [ms.bf, ms.bowlF].forEach(tid => {
      (ms.sc[tid].bm || []).forEach(b => {
        if (b.r === 0 && b.b === 0) return;
        const score = b.r + b.s * 4 + b.f * 2;
        if (!best || score > best._score) {
          best = {
            _score: score,
            name: b.n,
            line: `${b.r} (${b.b}) · ${b.f}×4 · ${b.s}×6 · SR ${b.b > 0 ? (b.r / b.b * 100).toFixed(1) : '0.0'}`,
            short: `${b.r} (${b.b})`,
          };
        }
      });
    });
    return best;
  }

  function bestBowler(ms) {
    let best = null;
    [ms.bf, ms.bowlF].forEach(tid => {
      (ms.sc[tid].bw || []).forEach(b => {
        if (!b.b) return;
        const econ = b.r / (b.b / 6);
        const score = b.w * 100 - econ;
        if (!best || score > best._score) {
          const ovStr = `${Math.floor(b.b / 6)}.${b.b % 6}`;
          best = {
            _score: score,
            name: b.n,
            line: `${ovStr}-${b.m || 0}-${b.r}-${b.w} · econ ${econ.toFixed(2)}`,
            short: `${b.w}-fer`,
          };
        }
      });
    });
    return best;
  }

  function pickKeyMoments(ms, max) {
    const items = (ms.comm || []).filter(c =>
      c.tp === 'six' || c.tp === 'four' || c.tp === 'wicket'
    );
    // Pick wickets first, then sixes, then fours, latest first.
    const wkts  = items.filter(c => c.tp === 'wicket').slice(0, 3);
    const sixes = items.filter(c => c.tp === 'six').slice(0, 2);
    const fours = items.filter(c => c.tp === 'four').slice(0, 1);
    const merged = [...wkts, ...sixes, ...fours].slice(0, max);
    return merged.map(c => ({
      ts: c.o,
      tag: c.tp === 'wicket' ? 'out' : c.tp,
      tagLabel: c.tp === 'wicket' ? 'OUT' : c.tp.toUpperCase(),
      body: c.t,
      context: '',
    }));
  }

  function lastName(n) {
    const parts = String(n || '').split(' ');
    return parts[parts.length - 1] || n;
  }
  function initials(n) {
    return String(n || '').split(' ').map(s => s[0]).filter(Boolean).slice(0, 2).join('');
  }
  function esc(s) {
    return String(s ?? '').replace(/[&<>"']/g, c =>
      c === '&' ? '&amp;'
      : c === '<' ? '&lt;'
      : c === '>' ? '&gt;'
      : c === '"' ? '&quot;'
      : '&#39;');
  }

  // ---------- Continue button: clear matchState, advance ----------
  // Mirrors the legacy post-match flow at ui.js:461.
  window.endMatchContinue = function endMatchContinue() {
    G.matchState = null;
    G.matchTab = null;
    G.matchDay++;
    if (typeof save === 'function') save();
    router.nav('dashboard');
  };

  // ---------- Public ----------
  window.rScorecard = rScorecard;
  window.rResult = rResult;
})();
