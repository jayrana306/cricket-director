// ===== MATCH PROMPTS =====
// In-game decision overlays. The engine sets flags (needBowlPick,
// needBatPick, tacticalPause) and refuses to advance until each is
// cleared. Earlier the adapter auto-cleared them — that silently
// took control away from the user. This module surfaces them as
// modal overlays on top of the live centre.
//
// Plus an Impact Sub modal (one sub per innings, drawn from the
// pre-match sub pool).

(function () {
  function rPromptOverlay() {
    const ms = G.matchState;
    if (!ms || ms.done) return '';

    // Tactical pause first — it's the most informational.
    if (ms.tacticalPause && (ms.bat === G.teamId || ms.bowl === G.teamId)) {
      return rTacticalPause(ms);
    }
    // Bowler pick (start of over, user is bowling)
    if (ms.needBowlPick && ms.bowl === G.teamId) {
      return rBowlerPick(ms);
    }
    // Batter pick (wicket fell, user is batting)
    if (ms.needBatPick && ms.bat === G.teamId) {
      return rBatterPick(ms);
    }
    // Impact-sub modal (opened on demand via button)
    if (window.MC && MC.impSubOpen && (ms.bat === G.teamId || ms.bowl === G.teamId)) {
      return rImpactSub(ms);
    }
    return '';
  }

  // ====================================================================
  // BOWLER PICK
  // ====================================================================
  function rBowlerPick(ms) {
    const list = (typeof getAvailBowlers === 'function')
      ? getAvailBowlers(ms)
      : [];
    const rows = list.map(b => {
      const overs = b.overs || 0;
      const stats = getPS(b.id);
      const econ = bowlEco(stats);
      const disabled = !b.canBowl;
      return `
        <button class="md-pick-row${disabled ? ' disabled' : ''}" ${disabled ? 'disabled' : ''} onclick="pickBowler('${b.id}')">
          <span class="md-pick-name">${esc(b.name)}</span>
          <span class="md-role-tag ${(b.role || '').toLowerCase()}">${esc(b.role || 'BOWL')}</span>
          <span class="md-pick-stat"><span class="l">OVS</span><span class="v num">${overs}/4</span></span>
          <span class="md-pick-stat"><span class="l">ECON</span><span class="v num">${econ || '—'}</span></span>
          <span class="md-pick-stat"><span class="l">RATING</span><span class="v num">${b.bowl}</span></span>
          ${disabled ? '<span class="md-pick-blocked">QUOTA / CONSEC</span>' : ''}
        </button>`;
    }).join('');

    return shellModal({
      title: 'PICK A BOWLER',
      sub: `OVER ${ms.ov + 1} · ${esc(gt(ms.bowl).short)} BOWLING`,
      body: `<div class="md-pick-list">${rows || '<div style="color:var(--fg-3);text-align:center;padding:24px">No bowlers available</div>'}</div>`,
    });
  }

  window.pickBowler = function (pid) {
    const ms = G.matchState;
    if (!ms || !ms.needBowlPick) return;
    ms.bwi = pid;
    ms.needBowlPick = false;
    if (typeof save === 'function') save();
    if (typeof render === 'function') render();
  };

  // ====================================================================
  // BATTER PICK
  // ====================================================================
  function rBatterPick(ms) {
    const sc = ms.sc[ms.bat];
    // Eligible: not yet batted (b===0 && r===0) AND not currently the
    // non-striker AND not already out.
    const eligible = (sc.bm || []).map((b, idx) => ({ b, idx }))
      .filter(x => !x.b.out && x.idx !== ms.ns && x.b.b === 0 && x.b.r === 0);

    const lastWkt = sc.fow && sc.fow.length ? sc.fow[sc.fow.length - 1] : null;

    const rows = eligible.map(({ b, idx }) => {
      const p = gp(b.id);
      const stats = getPS(b.id);
      const sr = batSR(stats);
      const formVal = getForm(b.id);
      const formStr = formVal > 0 ? `+${formVal}` : `${formVal}`;
      return `
        <button class="md-pick-row" onclick="pickBatter(${idx})">
          <span class="md-pick-name">${esc(b.n)}</span>
          <span class="md-role-tag ${(p?.role || '').toLowerCase()}">${esc(p?.role || 'BAT')}</span>
          <span class="md-pick-stat"><span class="l">RATING</span><span class="v num">${p?.bat || 0}</span></span>
          <span class="md-pick-stat"><span class="l">SEASON SR</span><span class="v num">${sr || '—'}</span></span>
          <span class="md-pick-stat"><span class="l">FORM</span><span class="v num" style="color:${formVal > 0 ? 'var(--accent)' : formVal < 0 ? 'var(--red)' : 'var(--fg-3)'}">${formStr}</span></span>
        </button>`;
    }).join('');

    return shellModal({
      title: 'NEXT BATTER',
      sub: lastWkt
        ? `WKT FELL · ${esc(lastWkt.bn || '')} OUT · ${esc(gt(ms.bat).short)} <span class="num">${sc.r}/${sc.w}</span>`
        : `${esc(gt(ms.bat).short)} <span class="num">${sc.r}/${sc.w}</span>`,
      body: `<div class="md-pick-list">${rows || '<div style="color:var(--fg-3);text-align:center;padding:24px">No batters left</div>'}</div>`,
    });
  }

  window.pickBatter = function (idx) {
    const ms = G.matchState;
    if (!ms || !ms.needBatPick) return;
    ms.str = idx;
    ms.needBatPick = false;
    if (typeof save === 'function') save();
    if (typeof render === 'function') render();
  };

  // ====================================================================
  // TACTICAL PAUSE
  // ====================================================================
  function rTacticalPause(ms) {
    const tp = ms.tacticalPause;
    const cap = G.captains && G.captains[G.teamId];
    const capName = cap ? (gp(cap)?.name || 'Captain') : 'Captain';

    const opts = (tp.options || []).map((o, i) => {
      const isRec = i === tp.captainRec;
      return `
        <button class="md-tp-opt${isRec ? ' rec' : ''}" onclick="applyTactical(${i})">
          <div class="md-tp-opt-head">
            <span class="md-tp-opt-label">${esc(o.label)}${isRec ? ' <span class="md-tp-rec">CAPTAIN ✓</span>' : ''}</span>
          </div>
          <div class="md-tp-opt-desc">${esc(o.desc || '')}</div>
        </button>`;
    }).join('');

    return shellModal({
      title: 'TACTICAL PAUSE',
      sub: esc(tp.summary || ''),
      body: `
        <div class="md-tp-options">${opts}</div>
        <div class="md-tp-quote">
          <span class="md-tp-quote-name">${esc(capName)}:</span>
          <span class="md-tp-quote-msg">${esc(tp.captainMsg || '')}</span>
        </div>`,
    });
  }

  // applyTactical already exists in legacy ui.js. We don't override it.

  // ====================================================================
  // IMPACT SUB
  // ====================================================================
  function rImpactSub(ms) {
    const tid = ms.bat === G.teamId ? ms.bat : ms.bowl;
    const used = impSubUsed(ms, tid);
    const xi = G.playingXI[tid] || [];

    // "Bring in" pool = the 5 nominees minus anyone already swapped in.
    // getImpSubBench filters subPool by !XI.includes — covers that case.
    const inPool = (typeof getImpSubBench === 'function')
      ? getImpSubBench(tid)
      : ((ms.subPool && ms.subPool[tid]) || []).map(id => gp(id)).filter(Boolean);

    // "Send out" = full XI, excluding already-dismissed batters
    // (they're gone from the match anyway). Captain can be subbed out;
    // legacy doImpSub() reassigns captaincy.
    const sc = ms.sc[tid];
    const dismissed = new Set((sc?.bm || []).filter(b => b.out).map(b => b.id));
    const outPool = xi.map(id => gp(id)).filter(p => p && !dismissed.has(p.id));

    let bodyHtml;
    if (used) {
      const u = ms.impSub[tid + '_match'];
      const outName = u && u.outId ? (gp(u.outId)?.name || '—') : '—';
      const inName  = u && u.inId  ? (gp(u.inId)?.name  || '—') : '—';
      bodyHtml = `
        <div style="text-align:center;color:var(--fg-2);padding:24px">
          <div class="micro" style="margin-bottom:8px">IMPACT SUB ALREADY USED</div>
          <div style="font-size:15px">${esc(inName)} <span style="color:var(--fg-3)">replaced</span> ${esc(outName)}</div>
        </div>`;
    } else if (!inPool.length) {
      bodyHtml = `<div style="text-align:center;color:var(--fg-3);padding:24px">No sub pool was set pre-match. Pick 5 reserves in Squad → Impact Subs.</div>`;
    } else {
      const inRows = inPool.map(p => {
        const stats = getPS(p.id);
        const sel = MC.impSubIn === p.id;
        return `
          <div class="md-pick-row${sel ? ' selected-in' : ''}" onclick="MC.impSubIn='${p.id}';render()">
            <span class="md-pick-name">${esc(p.name)}</span>
            <span class="md-role-tag ${p.role.toLowerCase()}">${esc(p.role)}</span>
            <span class="md-pick-stat"><span class="l">BAT</span><span class="v num">${p.bat}</span></span>
            <span class="md-pick-stat"><span class="l">BOWL</span><span class="v num">${p.bowl}</span></span>
          </div>`;
      }).join('');

      const outRows = outPool.map(p => {
        const stats = getPS(p.id);
        const sel = MC.impSubOut === p.id;
        const sub = ms.bat === tid && (sc?.bm || []).find(b => b.id === p.id);
        const sub2 = ms.bowl === tid && (ms.sc[ms.bat]?.bw || []).find(b => b.id === p.id);
        const stat = sub
          ? `<span class="v num">${sub.r}(${sub.b})</span>`
          : sub2
            ? `<span class="v num">${sub2.w}/${sub2.r}</span>`
            : `<span class="v num">${p.bat}/${p.bowl}</span>`;
        const lbl = sub ? 'BAT' : sub2 ? 'BOWL' : 'RATING';
        return `
          <div class="md-pick-row${sel ? ' selected-out' : ''}" onclick="MC.impSubOut='${p.id}';render()">
            <span class="md-pick-name">${esc(p.name)}</span>
            <span class="md-role-tag ${p.role.toLowerCase()}">${esc(p.role)}</span>
            <span class="md-pick-stat"><span class="l">${lbl}</span>${stat}</span>
          </div>`;
      }).join('');

      const ready = MC.impSubIn && MC.impSubOut;
      bodyHtml = `
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">
          <div>
            <div class="micro" style="margin-bottom:8px">BRING IN ↓ · <span class="num">${inPool.length}</span> AVAILABLE</div>
            <div class="md-pick-list">${inRows}</div>
          </div>
          <div>
            <div class="micro" style="margin-bottom:8px">SEND OUT ↑ · <span class="num">${outPool.length}</span> XI</div>
            <div class="md-pick-list">${outRows}</div>
          </div>
        </div>
        <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:16px">
          <button class="md-btn md-btn-secondary" onclick="closeImpSub()">Cancel</button>
          <button class="md-btn md-btn-primary" onclick="confirmImpSub()" ${ready ? '' : 'disabled'}>Make sub</button>
        </div>`;
    }

    return shellModal({
      title: 'IMPACT SUB',
      sub: `${esc(gt(tid).short)} · 1 PER MATCH`,
      body: bodyHtml,
      onClose: 'closeImpSub()',
    });
  }

  // Per-match (IRL rule), tracked separately from legacy per-innings flag.
  function impSubUsed(ms, tid) {
    return !!(ms.impSub && ms.impSub[tid + '_match']);
  }

  window.openImpSub = function () {
    if (!window.MC) window.MC = {};
    MC.impSubOpen = true;
    MC.impSubIn = null;
    MC.impSubOut = null;
    if (typeof render === 'function') render();
  };
  window.closeImpSub = function () {
    if (window.MC) { MC.impSubOpen = false; MC.impSubIn = null; MC.impSubOut = null; }
    if (typeof render === 'function') render();
  };
  window.confirmImpSub = function () {
    const ms = G.matchState; if (!ms) return;
    if (!MC.impSubIn || !MC.impSubOut) return;
    const tid = ms.bat === G.teamId ? ms.bat : ms.bowl;
    if (impSubUsed(ms, tid)) { closeImpSub(); return; }

    // Use the legacy doImpSub for the actual swap — handles XI swap,
    // scorecard rows, captain transfer, commentary line.
    if (typeof doImpSub === 'function') {
      doImpSub(ms, tid, MC.impSubOut, MC.impSubIn);
    }
    // Mark per-match (IRL rule). Legacy doImpSub sets per-innings keys
    // too; we add our own to enforce the once-per-match rule.
    if (!ms.impSub) ms.impSub = {};
    ms.impSub[tid + '_match'] = { outId: MC.impSubOut, inId: MC.impSubIn, ov: ms.ov, inn: ms.inn };

    if (typeof showToast === 'function') showToast('Impact sub made');
    if (typeof save === 'function') save();
    closeImpSub();
  };

  // ====================================================================
  // Shared modal shell
  // ====================================================================
  function shellModal({ title, sub, body, onClose }) {
    return `
      <div class="md-drs-overlay">
        <div class="md-drs-modal" style="max-width:720px">
          <div class="md-drs-head">
            <div>
              <div class="md-drs-title">${title}</div>
              <div class="md-drs-sub">${sub}</div>
            </div>
            ${onClose ? `<button class="md-btn md-btn-ghost" onclick="${onClose}">×</button>` : ''}
          </div>
          <div style="padding:20px">${body}</div>
        </div>
      </div>`;
  }

  function esc(s) {
    return String(s ?? '').replace(/[&<>"']/g, c =>
      c === '&' ? '&amp;'
      : c === '<' ? '&lt;'
      : c === '>' ? '&gt;'
      : c === '"' ? '&quot;'
      : '&#39;');
  }

  window.rPromptOverlay = rPromptOverlay;
})();
