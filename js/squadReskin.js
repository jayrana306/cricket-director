// ===== SQUAD LINEUP RESKIN =====
// Replaces the lineup view of legacy rSquad() with the prototype's
// match-day Squad layout. All existing interactions (sqSelect,
// sqSwapBench, setCaptain, drag-to-reorder via Sortable, auto-pick)
// are preserved by keeping the same DOM ids and inline handlers.

(function () {
  function rSquadLineupNew() {
    const tid = G.teamId;
    const pl = G.players[tid] || [];
    const xi = G.playingXI[tid] || [];
    const team = gt(tid);

    // Filter pills
    const f = G.sqFilter || 'ALL';
    const filterPill = (k, label, count) =>
      `<button class="md-sq-fpill${f === k ? ' active' : ''}" onclick="G.sqFilter='${k}';render()">${label}${count != null ? ` <span class="num">(${count})</span>` : ''}</button>`;

    // Status counts
    const ocCount = xi.filter(id => { const p = gp(id); return p && p.overseas; }).length;
    const roleCount = { BAT: 0, WK: 0, AR: 0, BOWL: 0 };
    xi.forEach(id => { const p = gp(id); if (p && roleCount.hasOwnProperty(p.role)) roleCount[p.role]++; });
    const xiOk = xi.length === 11;
    const hasWK = roleCount.WK >= 1;
    const ocOver = ocCount > 4;

    // Selection state from legacy
    const sel = (window.sqSelected != null && xi[window.sqSelected]) ? gp(xi[window.sqSelected]) : null;

    // XI rows (preserve existing sort if applied)
    const slk = G.sqSortLineup || null, sld = G.sqSortLineupDir || -1;
    let xiOrder = xi.map((pid, i) => ({ pid, idx: i }));
    if (slk) {
      xiOrder.sort((a, b) => {
        const pa = gp(a.pid), pb = gp(b.pid);
        if (!pa || !pb) return 0;
        const sa = getPS(a.pid), sb = getPS(b.pid);
        let va, vb;
        if (slk === 'bat')  { va = pa.bat; vb = pb.bat; }
        else if (slk === 'bowl') { va = pa.bowl; vb = pb.bowl; }
        else if (slk === 'field') { va = pa.field || 60; vb = pb.field || 60; }
        else if (slk === 'runs') { va = sa.runs || 0; vb = sb.runs || 0; }
        else if (slk === 'wkts') { va = sa.wkts || 0; vb = sb.wkts || 0; }
        else if (slk === 'eco')  { va = bowlEco(sa) || 999; vb = bowlEco(sb) || 999; }
        else if (slk === 'form') { va = getForm(a.pid); vb = getForm(b.pid); }
        else { va = 0; vb = 0; }
        return (vb - va) * sld;
      });
    }

    // Bench (filtered by role pill)
    const bench = pl.filter(p => !xi.includes(p.id) && (f === 'ALL' || p.role === f));

    // Detail panel target — selected swap target, else first XI player
    const detailPid = (window.sqSelected != null && xi[window.sqSelected]) ? xi[window.sqSelected] : xi[0];
    const detailP = detailPid ? gp(detailPid) : null;
    const detailS = detailPid ? getPS(detailPid) : null;

    return [
      `<div class="md-page-head">
         <div class="md-ph-row">
           <span class="md-ph-num">/02</span>
           <h1 class="md-ph-title">Squad — ${esc(team.name)}</h1>
           <span class="md-ph-meta">WK <span class="num">${G.matchDay + 1}</span> · <span class="num">${pl.length}</span> PLAYERS</span>
         </div>
       </div>`,
      `<div class="md-page">`,

        renderTopRowTabs(),
        renderStatusBar(xi.length, xiOk, ocCount, ocOver, hasWK),

        sel ? `
          <div class="md-sq-swap-banner">
            Swapping <strong>${esc(sel.name)}</strong> — pick a target row to swap, or click the same row to cancel.
          </div>` : '',

        `<div class="md-sq-grid">
           <div>
             ${renderXIPanel(xiOrder, xi, slk, sld)}
             ${renderBenchPanel(bench)}
           </div>
           <div style="display:flex;flex-direction:column;gap:16px">
             ${renderDetailPanel(detailP, detailS, detailPid)}
             ${renderActions(xiOk)}
           </div>
         </div>`,

        renderFilterRow(pl, f, filterPill),
      `</div>`,
    ].join('');
  }

  function renderTopRowTabs() {
    const v = G.sqView || 'lineup';
    const tab = (k, label) =>
      `<button class="md-sc-tab${v === k ? ' active' : ''}" onclick="G.sqView='${k}';${k === 'batstats' ? "G.sqSort='runs';G.sqSortDir=-1;" : k === 'bowlstats' ? "G.sqSort='wkts';G.sqSortDir=-1;" : ''}render()">${label}</button>`;
    return `
      <div class="md-sc-tabs">
        ${tab('lineup', 'Lineup')}
        ${tab('batstats', 'Batting stats')}
        ${tab('bowlstats', 'Bowling stats')}
        ${tab('impsubs', 'Impact subs')}
      </div>`;
  }

  function renderStatusBar(xiLen, xiOk, ocCount, ocOver, hasWK) {
    const pill = (cls, label) => `<span class="md-sq-pill ${cls}">${label}</span>`;
    return `
      <div class="md-sq-status">
        ${pill(xiOk ? 'ok' : 'warn', `${xiOk ? '✓' : '⚠'} <span class="num">${xiLen}/11</span>`)}
        ${pill(ocOver ? 'warn' : ocCount === 4 ? 'full' : 'ok', `🌍 <span class="num">${ocCount}/4</span> OVERSEAS`)}
        ${pill(hasWK && xiOk ? 'ok' : 'warn', hasWK && xiOk ? '✓ READY' : (hasWK ? '⚠ NEED 11' : '⚠ NO WK'))}
      </div>`;
  }

  function renderFilterRow(pl, f, filterPill) {
    const counts = { ALL: pl.length, BAT: 0, WK: 0, AR: 0, BOWL: 0 };
    pl.forEach(p => { if (counts.hasOwnProperty(p.role)) counts[p.role]++; });
    return `
      <div class="md-sq-filters">
        <span class="micro" style="margin-right:8px">FILTER BENCH</span>
        ${filterPill('ALL', 'All', counts.ALL)}
        ${filterPill('BAT', 'BAT', counts.BAT)}
        ${filterPill('WK', 'WK', counts.WK)}
        ${filterPill('AR', 'AR', counts.AR)}
        ${filterPill('BOWL', 'BOWL', counts.BOWL)}
      </div>`;
  }

  function renderXIPanel(xiOrder, xi, slk, sld) {
    return `
      <div class="md-panel">
        <div class="md-panel-head">
          <h4>Playing XI · drag to reorder</h4>
          <span class="micro">AVG <span class="num">${avgRating(xi)}</span></span>
        </div>
        <div id="sq-xi-body">
          ${xiOrder.map(({ pid, idx }) => renderXIRow(pid, idx)).join('')}
        </div>
      </div>`;
  }

  function avgRating(xi) {
    if (!xi.length) return 0;
    let total = 0, n = 0;
    xi.forEach(id => {
      const p = gp(id); if (!p) return;
      total += Math.round((p.bat + p.bowl + (p.field || 60)) / 3);
      n++;
    });
    return n > 0 ? Math.round(total / n) : 0;
  }

  function renderXIRow(pid, idx) {
    const p = gp(pid); if (!p) return '';
    const s = getPS(pid);
    const isSel = window.sqSelected === idx;
    const isTarget = window.sqSelected != null && window.sqSelected !== idx;
    const cap = isCaptain(pid);
    const formVal = getForm(pid);
    const rating = Math.round((p.bat + p.bowl + (p.field || 60)) / 3);

    return `
      <div class="md-sq-row${isSel ? ' selected' : ''}${isTarget ? ' target' : ''}${p.overseas ? ' overseas' : ''}" onclick="sqSelect(${idx})">
        <span class="md-sq-handle drag-handle" title="Drag to reorder">⠿</span>
        <span class="md-sq-pos num">${idx + 1}</span>
        <div class="md-sq-meta">
          <div class="md-sq-name">
            ${esc(p.name)}
            <span class="md-sq-cap${cap ? ' on' : ''}" onclick="event.stopPropagation();setCaptain('${pid}')" title="Set captain">${cap ? 'C' : 'c'}</span>
            ${p.overseas ? `<span class="md-sq-overseas" title="Overseas">🌍</span>` : ''}
          </div>
          <div class="md-sq-sub">${esc(handStr(p))} · ${esc(roleSubLabel(p))}</div>
        </div>
        <span class="md-role-tag ${p.role.toLowerCase()}">${esc(p.role)}</span>
        <div class="md-sq-rating">
          <div class="md-rating-bar"><div style="width:${Math.min(100, rating)}%"></div></div>
          <span class="md-rating-num num">${rating}</span>
        </div>
        ${renderFormDots(s.recent || [], formVal)}
      </div>`;
  }

  function renderBenchPanel(bench) {
    const rows = bench.map(p => renderBenchRow(p)).join('');
    return `
      <div class="md-panel" style="margin-top:16px">
        <div class="md-panel-head">
          <h4>Bench</h4>
          <span class="micro"><span class="num">${bench.length}</span> PLAYERS</span>
        </div>
        <div>${rows || `<div style="padding:24px;text-align:center;color:var(--fg-3)">No bench players match this filter</div>`}</div>
      </div>`;
  }

  function renderBenchRow(p) {
    const s = getPS(p.id);
    const isTarget = window.sqSelected != null;
    const xi = G.playingXI[G.teamId] || [];
    let wouldExceed = false;
    if (isTarget && p.overseas) {
      const selOut = gp(xi[window.sqSelected]);
      let curOC = xi.filter(id => { const pp = gp(id); return pp && pp.overseas; }).length;
      if (selOut && selOut.overseas) curOC--;
      if (curOC >= 4) wouldExceed = true;
    }
    const click = isTarget && !wouldExceed ? `sqSwapBench('${p.id}')` : '';
    const rating = Math.round((p.bat + p.bowl + (p.field || 60)) / 3);
    const formVal = getForm(p.id);

    return `
      <div class="md-sq-row bench${isTarget ? ' target' : ''}${wouldExceed ? ' blocked' : ''}" onclick="${click}">
        <span class="md-sq-handle">·</span>
        <span class="md-sq-pos">—</span>
        <div class="md-sq-meta">
          <div class="md-sq-name" style="color:var(--fg-2)">
            ${esc(p.name)}
            ${p.overseas ? `<span class="md-sq-overseas" title="Overseas">🌍</span>` : ''}
          </div>
          <div class="md-sq-sub">${esc(handStr(p))} · ${esc(roleSubLabel(p))}</div>
        </div>
        <span class="md-role-tag ${p.role.toLowerCase()}">${esc(p.role)}</span>
        <div class="md-sq-rating">
          <div class="md-rating-bar"><div style="width:${Math.min(100, rating)}%;background:var(--fg-4)"></div></div>
          <span class="md-rating-num num" style="color:var(--fg-3)">${rating}</span>
        </div>
        ${renderFormDots(s.recent || [], formVal)}
      </div>`;
  }

  function renderFormDots(recent, formVal) {
    // Use last 5 entries of recent for color: positive→win, neutral→ok, negative→bad
    const slots = [];
    for (let i = 0; i < 5; i++) {
      const v = recent[recent.length - 5 + i];
      let cls = 'none';
      if (v === undefined) cls = 'none';
      else if (v >= 30) cls = 'win';
      else if (v >= 10) cls = 'ok';
      else cls = 'bad';
      slots.push(`<span class="d ${cls}"></span>`);
    }
    return `<div class="md-form-dots" title="Form: ${formVal}">${slots.join('')}</div>`;
  }

  function renderDetailPanel(p, s, pid) {
    if (!p) {
      return `
        <div class="md-panel">
          <div class="md-panel-body" style="text-align:center;color:var(--fg-3);padding:32px">
            Click a player to see details
          </div>
        </div>`;
    }
    const fitness = Math.max(40, 100 - Math.min(60, (s.binn || 0) * 4));
    const fatigue = Math.min(100, (s.binn || 0) * 6);
    const formVal = getForm(pid);
    const formBreakdown = (s.recent || []).slice(-5).reduce((a, v) => {
      if (v >= 30) a.W++;
      else if (v >= 10) a.O++;
      else a.B++;
      return a;
    }, { W: 0, O: 0, B: 0 });
    const cap = isCaptain(pid);
    const rating = Math.round((p.bat + p.bowl + (p.field || 60)) / 3);

    return `
      <div class="md-panel">
        <div class="md-panel-head">
          <h4>Selected · ${esc(p.name)}</h4>
          <span class="md-role-tag ${p.role.toLowerCase()}">${esc(p.role)}</span>
        </div>
        <div class="md-panel-body">
          <div style="font-size:18px;font-weight:600">${esc(p.name)} ${cap ? '<span class="md-sq-cap on" style="margin-left:6px">C</span>' : ''}</div>
          <div class="micro" style="margin-top:4px">${esc(handStr(p))} · ${esc(roleSubLabel(p))}${p.overseas ? ' · OVERSEAS' : ''}</div>

          <div class="md-sq-detail-grid">
            <div><div class="l">Rating</div><div class="v" style="color:var(--accent)">${rating}</div></div>
            <div><div class="l">Form (5)</div><div class="v num">${formBreakdown.W}W·${formBreakdown.O}O·${formBreakdown.B}B</div></div>
            <div><div class="l">Fitness</div><div class="v num">${fitness}%</div></div>
            <div><div class="l">Fatigue</div><div class="v num" style="color:${fatigue > 50 ? 'var(--amber)' : 'var(--fg-1)'}">${fatigue}</div></div>
          </div>

          <div class="md-sq-attrs">
            <div class="row"><span>Batting</span><div class="bar"><div style="width:${p.bat}%;background:var(--blue)"></div></div><span class="num">${p.bat}</span></div>
            <div class="row"><span>Bowling</span><div class="bar"><div style="width:${p.bowl}%;background:var(--amber)"></div></div><span class="num">${p.bowl}</span></div>
            <div class="row"><span>Fielding</span><div class="bar"><div style="width:${p.field || 60}%;background:var(--accent)"></div></div><span class="num">${p.field || 60}</span></div>
          </div>

          <table class="md-tbl" style="margin-top:16px;font-size:12px">
            <thead><tr><th>STAT</th><th class="num">SEASON</th><th class="num">CAREER</th></tr></thead>
            <tbody>
              <tr><td>Innings</td><td class="num">${s.inn || 0}</td><td class="num">${s.inn || 0}</td></tr>
              <tr><td>Runs</td><td class="num">${s.runs || 0}</td><td class="num">${s.runs || 0}</td></tr>
              <tr><td>Avg</td><td class="num">${batAvg(s) === 999 ? '∞' : (batAvg(s) || '—')}</td><td class="num">${batAvg(s) === 999 ? '∞' : (batAvg(s) || '—')}</td></tr>
              <tr><td>SR</td><td class="num">${batSR(s) || '—'}</td><td class="num">${batSR(s) || '—'}</td></tr>
              <tr><td>Wkts / Eco</td><td class="num">${s.wkts || 0} / ${bowlEco(s) || '—'}</td><td class="num">${s.wkts || 0} / ${bowlEco(s) || '—'}</td></tr>
            </tbody>
          </table>
        </div>
      </div>`;
  }

  function renderActions(xiOk) {
    const confirm = xiOk
      ? `<button class="md-btn md-btn-primary md-btn-lg" style="flex:1" onclick="if(G._returnToMatch){G._returnToMatch=false;}G.screen='match';render()">✓ Confirm Playing XI</button>`
      : `<button class="md-btn md-btn-secondary md-btn-lg" style="flex:1" disabled>Pick 11 first</button>`;
    return `
      <div style="display:flex;gap:8px">
        ${confirm}
        <button class="md-btn md-btn-secondary md-btn-lg" onclick="sqSelected=null;G.playingXI[G.teamId]=bestXI(G.teamId);save();render()">Auto-pick</button>
      </div>`;
  }

  // ---------- helpers ----------
  function handStr(p) { return p.bh ? (p.bh === 'L' ? 'LH' : 'RH') : 'RH'; }
  function roleSubLabel(p) {
    const r = (p.role || '').toUpperCase();
    if (r === 'BAT')  return 'Batter';
    if (r === 'BOWL') return 'Bowler';
    if (r === 'AR')   return 'All-rounder';
    if (r === 'WK')   return 'Wicket-keeper';
    return 'Player';
  }
  function esc(s) {
    return String(s ?? '').replace(/[&<>"']/g, c =>
      c === '&' ? '&amp;'
      : c === '<' ? '&lt;'
      : c === '>' ? '&gt;'
      : c === '"' ? '&quot;'
      : '&#39;');
  }

  window.rSquadLineupNew = rSquadLineupNew;
})();
