// ===== LANDING PAGE =====
// Marketing surface. Replaces the legacy rHome() when there's no save
// or the user explicitly returns to home.
//
// Sections:
//   1. Sticky topbar (logo · nav · GitHub · Play Now)
//   2. Hero (tag pills, title, sub, CTAs, meta strip, mock scoreboard)
//   3. Features (4 cards: Squad / Engine / Rules / Career)
//   4. Screenshots (5 mini panels)
//   5. About (solo dev story + project_status.json card)
//   6. Support (Ko-fi card + server bill side)
//   7. Footer

(function () {
  function rLanding() {
    const hasSave = !!localStorage.getItem('cd5');
    return [
      `<div class="lp-root">`,
        renderTopbar(hasSave),
        renderHero(hasSave),
        renderFeatures(),
        renderScreens(),
        renderAbout(),
        renderSupport(),
        renderFooter(),
      `</div>`,
    ].join('');
  }

  function renderTopbar(hasSave) {
    return `
      <header class="lp-topbar">
        <div class="lp-topbar-inner">
          <div class="lp-brand">
            <div class="lp-brand-mark">CD</div>
            <div class="lp-brand-name">Cricket Director</div>
          </div>
          <nav class="lp-topnav">
            <a href="#features">Features</a>
            <a href="#screens">Screens</a>
            <a href="#about">About</a>
            <a href="#support">Support</a>
          </nav>
          <div class="lp-spacer"></div>
          <a class="lp-btn lp-btn-ghost" href="https://github.com/jayrana306/cricket-director" target="_blank" rel="noopener">
            <svg class="lp-ico" viewBox="0 0 24 24"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-4a3.4 3.4 0 0 0-1-2.6c3.3-.4 6.7-1.6 6.7-7.3a5.7 5.7 0 0 0-1.6-4 5.3 5.3 0 0 0-.1-3.9s-1.3-.4-4 1.5a13.4 13.4 0 0 0-7 0c-2.7-1.9-4-1.5-4-1.5a5.3 5.3 0 0 0-.1 3.9 5.7 5.7 0 0 0-1.6 4c0 5.7 3.4 6.9 6.7 7.3a3.4 3.4 0 0 0-1 2.6V22"/></svg>
            GitHub
          </a>
          <button class="lp-btn lp-btn-primary" onclick="lpPlayNow()">
            <svg class="lp-ico" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
            ${hasSave ? 'Continue' : 'Play Now'}
          </button>
        </div>
      </header>`;
  }

  function renderHero(hasSave) {
    return `
      <section class="lp-hero">
        <div class="lp-hero-grid-bg"></div>
        <div class="lp-hero-glow"></div>
        <div class="lp-hero-inner">
          <div class="lp-hero-tag-row">
            <span class="lp-pill"><span class="dot"></span>SEASON 1 · LIVE NOW</span>
            <span class="lp-pill"><span class="dot amber"></span>FREE FOREVER</span>
            <span class="lp-pill">v0.9 BETA</span>
          </div>

          <h1 class="lp-hero-title">Manage every<br/>ball of <em>the season.</em></h1>

          <p class="lp-hero-sub">A browser-based cricket simulation that takes the manager-sim genre to the pitch. 250 players, full match engine, DRS, Super Overs — and the only thing between you and the trophy is your tactics.</p>

          <div class="lp-hero-cta-row">
            <button class="lp-btn lp-btn-primary lp-btn-xl" onclick="lpPlayNow()">
              <svg class="lp-ico lp-ico-lg" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
              ${hasSave ? 'Continue Season' : 'Play Now — Free'}
              <span class="lp-kbd">↵</span>
            </button>
            <a class="lp-btn lp-btn-secondary lp-btn-lg" href="#screens">
              See it in action
              <svg class="lp-ico" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
            </a>
            ${hasSave ? `
              <button class="lp-btn lp-btn-ghost lp-btn-lg" onclick="lpNewGame()">Start fresh</button>
            ` : ''}
          </div>

          <div class="lp-hero-meta">
            <div class="lp-hero-meta-item"><strong class="num">250</strong> players</div>
            <div class="lp-hero-meta-item"><strong class="num">10</strong> teams</div>
            <div class="lp-hero-meta-item"><strong class="num">70</strong> matches / season</div>
            <div class="lp-hero-meta-item"><strong class="num">0</strong> ads, ever</div>
            <div class="lp-hero-meta-item"><strong>Browser-based ·</strong> no install</div>
          </div>

          ${renderHeroMock()}
        </div>
      </section>`;
  }

  function renderHeroMock() {
    return `
      <div class="lp-hero-mock-wrap">
        <div class="lp-hero-mock">
          <div class="lp-mock-window-bar">
            <span class="dot"></span><span class="dot"></span><span class="dot"></span>
            <span class="url">cricket-director.app / match · live</span>
            <span class="live"><span class="lp-badge-live">LIVE · <span class="num">14.3</span> OV</span></span>
          </div>
          <div class="lp-mock-board">
            <div class="lp-mock-teams">
              <div class="lp-mock-team">
                <div class="lp-mock-crest" style="background:linear-gradient(135deg,#1a3556,#0d1f33);color:var(--blue);border-color:#1f4a7a">MUM</div>
                <div>
                  <div class="lp-mock-team-name">Mumbai Mavericks</div>
                  <div class="lp-mock-team-score num">189<span style="color:var(--fg-3);font-size:18px">/4</span></div>
                  <div class="lp-mock-team-overs num">20.0 ov · target set</div>
                </div>
              </div>
              <div class="lp-mock-vs">VS</div>
              <div class="lp-mock-team right">
                <div class="lp-mock-crest" style="background:linear-gradient(135deg,#5a3a14,#2e1d0a);color:var(--amber);border-color:#6e4a1f">CHN</div>
                <div>
                  <div class="lp-mock-team-name">Chennai Chargers</div>
                  <div class="lp-mock-team-score num">142<span style="color:var(--fg-3);font-size:18px">/3</span></div>
                  <div class="lp-mock-team-overs num">14.3 ov · need 48</div>
                </div>
              </div>
            </div>
            <div class="lp-mock-divider"></div>
            <div class="lp-mock-info-row">
              <div class="lp-mock-info"><div class="label">Required RR</div><div class="val warn num">8.73</div></div>
              <div class="lp-mock-info"><div class="label">Current RR</div><div class="val num">9.79</div></div>
              <div class="lp-mock-info"><div class="label">Partnership</div><div class="val num">62 (38)</div></div>
              <div class="lp-mock-info"><div class="label">Last 10 ov</div><div class="val num">94/2</div></div>
            </div>
            <div class="lp-mock-balls">
              <span class="lp-mock-balls-label">OVER 15:</span>
              <div class="ball dot">·</div>
              <div class="ball r">1</div>
              <div class="ball f">4</div>
              <div class="ball dot">·</div>
              <div class="ball s">6</div>
              <div class="ball r">2</div>
              <span class="lp-mock-balls-label" style="margin-left:auto"><span class="num">13</span> RUNS</span>
            </div>
          </div>
        </div>
      </div>`;
  }

  function renderFeatures() {
    return `
      <section class="lp-sec with-mock" id="features">
        <div class="lp-sec-inner">
          <div class="lp-sec-head">
            <span class="lp-sec-num">/01</span>
            <div style="flex:1">
              <h2 class="lp-sec-title">Built like a manager sim,<br/>plays like a cricket match.</h2>
              <p class="lp-sec-sub">Cricket Director isn't a bat-and-ball game. It's a tactical sim where every decision — line-up, aggression, field set — actually changes the outcome.</p>
            </div>
          </div>

          <div class="lp-features">
            <div class="lp-feature">
              <div class="num-tag">
                <span class="n">01 / SQUAD</span>
                <div class="ico-wrap"><svg class="lp-ico lp-ico-lg" viewBox="0 0 24 24"><path d="M12 2l9 4v6c0 5-4 9-9 10C7 21 3 17 3 12V6z"/></svg></div>
              </div>
              <div class="stat num">250<span class="unit">players</span></div>
              <h3>The full pool</h3>
              <p>10 teams, full squads with real ratings. Each player has form, fatigue, batting style, bowling type, and matchup-specific stats.</p>
            </div>

            <div class="lp-feature">
              <div class="num-tag">
                <span class="n">02 / ENGINE</span>
                <div class="ico-wrap"><svg class="lp-ico lp-ico-lg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9 8c1.5 1.5 4.5 6.5 6 8M15 8c-1.5 1.5-4.5 6.5-6 8"/></svg></div>
              </div>
              <div class="stat num">120<span class="unit">balls / innings</span></div>
              <h3>Match engine</h3>
              <p>Ball-by-ball simulation. Pitch type, weather, dew factor, batter/bowler matchups, and form all factor into every delivery.</p>
            </div>

            <div class="lp-feature">
              <div class="num-tag">
                <span class="n">03 / RULES</span>
                <div class="ico-wrap"><svg class="lp-ico lp-ico-lg" viewBox="0 0 24 24"><path d="M3 6h18M3 12h18M3 18h18"/></svg></div>
              </div>
              <div class="stat">Full<span class="unit">ruleset</span></div>
              <h3>DRS, Super Over, DLS</h3>
              <p>Reviews on tight lbw calls. Super Overs when scores tie. Duckworth-Lewis-Stern when rain rolls in. None of it skipped.</p>
            </div>

            <div class="lp-feature">
              <div class="num-tag">
                <span class="n">04 / CAREER</span>
                <span class="badge-soon">SOON</span>
              </div>
              <div class="stat" style="color:var(--fg-3)">Multi<span class="unit">season</span></div>
              <h3>Career mode</h3>
              <p>Multi-season careers, player ageing, retirements, draft cycles, contract negotiations. In active development for v1.0.</p>
            </div>
          </div>
        </div>
      </section>`;
  }

  function renderScreens() {
    return `
      <section class="lp-sec" id="screens">
        <div class="lp-sec-inner">
          <div class="lp-sec-head">
            <span class="lp-sec-num">/02</span>
            <div style="flex:1">
              <h2 class="lp-sec-title">Built for the second-screen crowd.</h2>
              <p class="lp-sec-sub">Dense, data-forward, no fluff. The interface gets out of the way so you can read the match.</p>
            </div>
          </div>

          <div class="lp-shots">
            <div class="lp-shot tall">
              <div class="lp-shot-head">
                <span class="label">/ match · live</span>
                <span class="badge-mini">14.3 OV</span>
              </div>
              <div class="lp-shot-body">
                <div class="lp-ss-board">
                  <div class="lp-ss-team">
                    <div class="lp-ss-crest" style="background:#1a3556;color:var(--blue)">MUM</div>
                    <div>
                      <div class="lp-ss-name">MUMBAI</div>
                      <div class="lp-ss-score">189/4</div>
                    </div>
                  </div>
                  <div class="lp-ss-vs">VS</div>
                  <div class="lp-ss-team right">
                    <div class="lp-ss-crest" style="background:#5a3a14;color:var(--amber)">CHN</div>
                    <div>
                      <div class="lp-ss-name">CHENNAI</div>
                      <div class="lp-ss-score">142/3</div>
                    </div>
                  </div>
                </div>
                <div class="lp-ss-row">
                  <div class="lp-ss-stat"><div class="l">RRR</div><div class="v" style="color:var(--amber)">8.73</div></div>
                  <div class="lp-ss-stat"><div class="l">CRR</div><div class="v">9.79</div></div>
                  <div class="lp-ss-stat"><div class="l">P'SHIP</div><div class="v">62(38)</div></div>
                  <div class="lp-ss-stat"><div class="l">NEED</div><div class="v">48 / 33</div></div>
                </div>
                <div class="lp-ss-comm">
                  <div class="row"><span class="ts">14.3</span><span><span class="six">SIX</span>Sharma launches over long-on, into the second tier.</span></div>
                  <div class="row"><span class="ts">14.2</span><span>Length ball, driven to mid-off for a quick single.</span></div>
                  <div class="row"><span class="ts">14.1</span><span><span class="four">FOUR</span>Backfoot punch through covers, perfectly timed.</span></div>
                  <div class="row"><span class="ts">13.6</span><span>Dot ball. Khan defends from the crease.</span></div>
                  <div class="row"><span class="ts">13.5</span><span><span class="out">OUT</span>Iyer caught at deep midwicket, top edge.</span></div>
                </div>
              </div>
            </div>

            <div class="lp-shot">
              <div class="lp-shot-head">
                <span class="label">/ scorecard · batting</span>
                <span class="badge-mini">2ND INN</span>
              </div>
              <div class="lp-shot-body">
                <table class="lp-ss-tbl">
                  <thead><tr><th>BATTER</th><th class="n">R</th><th class="n">B</th><th class="n">SR</th></tr></thead>
                  <tbody>
                    <tr><td>V. Sharma *</td><td class="n">64</td><td class="n">42</td><td class="n">152.4</td></tr>
                    <tr><td>A. Khan</td><td class="n">38</td><td class="n">29</td><td class="n">131.0</td></tr>
                    <tr><td>R. Iyer</td><td class="n">12</td><td class="n">9</td><td class="n">133.3</td></tr>
                    <tr><td>D. Singh</td><td class="n">7</td><td class="n">11</td><td class="n">63.6</td></tr>
                    <tr><td style="color:var(--fg-3)">Extras</td><td class="n">9</td><td class="n">—</td><td class="n">—</td></tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div class="lp-shot">
              <div class="lp-shot-head">
                <span class="label">/ wagon wheel</span>
                <span class="badge-mini">V. SHARMA</span>
              </div>
              <div class="lp-shot-body" style="display:flex;flex-direction:column;align-items:center;gap:6px">
                <div class="lp-ww">
                  <svg viewBox="0 0 100 100" style="position:absolute;inset:0;width:100%;height:100%">
                    <line x1="50" y1="50" x2="92" y2="60" stroke="var(--blue)" stroke-width="1.2"/>
                    <line x1="50" y1="50" x2="78" y2="12" stroke="var(--blue)" stroke-width="1.2"/>
                    <line x1="50" y1="50" x2="20" y2="20" stroke="var(--blue)" stroke-width="1.2"/>
                    <line x1="50" y1="50" x2="6"  y2="60" stroke="var(--accent)" stroke-width="1.5"/>
                    <line x1="50" y1="50" x2="22" y2="92" stroke="var(--accent)" stroke-width="1.5"/>
                    <line x1="50" y1="50" x2="68" y2="6"  stroke="var(--accent)" stroke-width="1.5"/>
                    <line x1="50" y1="50" x2="88" y2="35" stroke="var(--blue)" stroke-width="1.2"/>
                    <line x1="50" y1="50" x2="94" y2="48" stroke="var(--accent)" stroke-width="1.5"/>
                    <circle cx="50" cy="50" r="3" fill="var(--accent)"/>
                  </svg>
                </div>
                <div style="font-family:var(--font-mono);font-size:var(--fs-micro);color:var(--fg-4);letter-spacing:0.08em">7×4 · 3×6 · OFF-SIDE 64%</div>
              </div>
            </div>

            <div class="lp-shot">
              <div class="lp-shot-head">
                <span class="label">/ tactics · field</span>
                <span class="badge-mini">DEFENSIVE</span>
              </div>
              <div class="lp-shot-body" style="position:relative">
                <svg viewBox="0 0 200 120" style="width:100%;height:100%">
                  <ellipse cx="100" cy="60" rx="92" ry="52" fill="none" stroke="var(--line-2)" stroke-width="1"/>
                  <ellipse cx="100" cy="60" rx="40" ry="22" fill="none" stroke="var(--line-2)" stroke-width="1" stroke-dasharray="2 2"/>
                  <rect x="92" y="50" width="16" height="20" fill="none" stroke="var(--accent)" stroke-width="1"/>
                  <line x1="100" y1="50" x2="100" y2="70" stroke="var(--accent)" stroke-width="1"/>
                  <circle cx="100" cy="60" r="2" fill="var(--accent)"/>
                  <circle cx="160" cy="40" r="3" fill="var(--blue)"/>
                  <circle cx="170" cy="70" r="3" fill="var(--blue)"/>
                  <circle cx="140" cy="100" r="3" fill="var(--blue)"/>
                  <circle cx="60"  cy="100" r="3" fill="var(--blue)"/>
                  <circle cx="30"  cy="70"  r="3" fill="var(--blue)"/>
                  <circle cx="40"  cy="40"  r="3" fill="var(--blue)"/>
                  <circle cx="80"  cy="20"  r="3" fill="var(--blue)"/>
                  <circle cx="120" cy="20"  r="3" fill="var(--blue)"/>
                  <circle cx="118" cy="65"  r="3" fill="var(--red)"/>
                </svg>
              </div>
            </div>

            <div class="lp-shot">
              <div class="lp-shot-head">
                <span class="label">/ standings</span>
                <span class="badge-mini">WK 7</span>
              </div>
              <div class="lp-shot-body">
                <table class="lp-ss-tbl">
                  <thead><tr><th>#</th><th>TEAM</th><th class="n">P</th><th class="n">W</th><th class="n">PTS</th></tr></thead>
                  <tbody>
                    <tr><td>1</td><td>MUM</td><td class="n">9</td><td class="n">7</td><td class="n" style="color:var(--accent)">14</td></tr>
                    <tr><td>2</td><td>BLR</td><td class="n">9</td><td class="n">6</td><td class="n">12</td></tr>
                    <tr><td>3</td><td>CHN</td><td class="n">9</td><td class="n">5</td><td class="n">10</td></tr>
                    <tr><td>4</td><td>KOL</td><td class="n">9</td><td class="n">5</td><td class="n">10</td></tr>
                    <tr><td>5</td><td>DEL</td><td class="n">9</td><td class="n">4</td><td class="n">8</td></tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </section>`;
  }

  function renderAbout() {
    return `
      <section class="lp-sec" id="about">
        <div class="lp-sec-inner">
          <div class="lp-sec-head">
            <span class="lp-sec-num">/03</span>
            <h2 class="lp-sec-title">Solo dev. No publisher. No ads.</h2>
          </div>

          <div class="lp-about-grid">
            <div>
              <p style="font-size:19px;line-height:1.6;color:var(--fg-2);margin:0 0 24px">I'm a cricket fan who couldn't find the manager-sim experience I wanted, so I wrote one. Cricket Director is built in my evenings — no team, no funding, no roadmap committee. Just one person and a match engine.</p>
              <p style="color:var(--fg-3);margin:0 0 24px">It will stay free. There won't be ads, paywalls, premium teams, or "energy" timers. If you enjoy it, the Ko-fi link below is the only ask — and even that's optional.</p>
              <p style="color:var(--fg-3);margin:0">Bug reports, balance feedback, and pull requests are welcome on GitHub.</p>
            </div>

            <div class="lp-about-card">
              <div style="font-family:var(--font-mono);font-size:var(--fs-micro);letter-spacing:var(--ls-widest);text-transform:uppercase;color:var(--fg-4);margin-bottom:12px">// project_status.json</div>
              <pre style="font-family:var(--font-mono);font-size:var(--fs-sm);color:var(--fg-2);margin:0;line-height:1.7">{
  "version":  "0.9.2-beta",
  "stage":    "<span style="color:var(--accent)">public-beta</span>",
  "license":  "MIT",
  "ads":      <span style="color:var(--accent)">false</span>,
  "trackers": <span style="color:var(--accent)">false</span>,
  "price":    "<span style="color:var(--accent)">free forever</span>"
}</pre>

              <div class="lp-about-meta-row">
                <div><div class="l">Built since</div><div class="v">JAN 2025</div></div>
                <div><div class="l">Players</div><div class="v accent num">250</div></div>
                <div><div class="l">Match engine</div><div class="v">v3.1</div></div>
                <div><div class="l">Last update</div><div class="v">live</div></div>
              </div>
            </div>
          </div>
        </div>
      </section>`;
  }

  function renderSupport() {
    return `
      <section class="lp-sec" id="support">
        <div class="lp-sec-inner">
          <div class="lp-support">
            <div>
              <div style="font-family:var(--font-mono);font-size:var(--fs-xs);letter-spacing:var(--ls-widest);text-transform:uppercase;color:var(--accent);margin-bottom:16px">/// SUPPORT THE PROJECT</div>
              <h2 style="font-size:36px;font-weight:600;letter-spacing:var(--ls-tight);margin:0 0 16px">Like the game?<br/>Buy the dev a coffee.</h2>
              <p style="color:var(--fg-3);margin:0 0 28px;max-width:460px;font-size:var(--fs-md)">Cricket Director is free and will stay free. If you'd like to chip in toward server costs, more leagues, or career mode — Ko-fi tips help me ship faster.</p>
              <div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap">
                <a class="lp-btn lp-btn-primary lp-btn-lg" href="https://ko-fi.com/sixandout" target="_blank" rel="noopener">
                  <svg class="lp-ico lp-ico-lg" viewBox="0 0 24 24"><path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4z"/><path d="M6 1v3M10 1v3M14 1v3"/></svg>
                  Tip on Ko-fi
                </a>
                <a class="lp-btn lp-btn-ghost lp-btn-lg" href="https://github.com/jayrana306/cricket-director" target="_blank" rel="noopener">⭐ Star on GitHub</a>
              </div>
            </div>

            <div class="lp-support-side">
              <div style="font-family:var(--font-mono);font-size:var(--fs-micro);letter-spacing:var(--ls-widest);text-transform:uppercase;color:var(--fg-4);margin-bottom:8px">Server bill, this month</div>
              <div class="fig">$<span style="color:var(--accent)" class="num">12</span><span style="color:var(--fg-4);font-size:18px"> / $40</span></div>
              <div class="ssub">30% covered by tips</div>
              <div class="lp-support-rows">
                <div class="lp-support-row"><span>Domain</span><strong class="num">$1</strong></div>
                <div class="lp-support-row"><span>Hosting</span><strong class="num">$0</strong></div>
                <div class="lp-support-row"><span>CDN + assets</span><strong class="num">$8</strong></div>
                <div class="lp-support-row" style="border:0"><span>Coffee fund</span><strong class="num">$31</strong></div>
              </div>
            </div>
          </div>
        </div>
      </section>`;
  }

  function renderFooter() {
    return `
      <footer class="lp-footer">
        <div class="lp-foot-inner">
          <div class="lp-foot-grid">
            <div class="lp-foot-col">
              <div class="lp-brand" style="margin-bottom:12px">
                <div class="lp-brand-mark">CD</div>
                <div class="lp-brand-name">Cricket Director</div>
              </div>
              <p style="color:var(--fg-3);font-size:13px;margin:0;max-width:300px">A free, browser-based cricket simulation. Manager sim for the pitch.</p>
            </div>
            <div class="lp-foot-col">
              <h5>Product</h5>
              <a href="#features">Features</a>
              <a href="#screens">Screens</a>
              <a href="#about">About</a>
            </div>
            <div class="lp-foot-col">
              <h5>Community</h5>
              <a href="https://github.com/jayrana306/cricket-director" target="_blank" rel="noopener">GitHub</a>
              <a href="https://github.com/jayrana306/cricket-director/issues" target="_blank" rel="noopener">Report a bug</a>
              <a href="https://ko-fi.com/sixandout" target="_blank" rel="noopener">Ko-fi</a>
            </div>
            <div class="lp-foot-col">
              <h5>Legal</h5>
              <a href="#">Privacy</a>
              <a href="#">Terms</a>
            </div>
          </div>
          <div class="lp-foot-bottom">
            <span>© 2026 Cricket Director · Built solo</span>
            <span>v0.9.2-beta · MIT</span>
          </div>
        </div>
      </footer>`;
  }

  // ---------- Actions ----------
  window.lpPlayNow = function () {
    if (load && load()) {
      G.screen = 'dashboard';
      render();
      if (typeof showToast === 'function') showToast('Welcome back!');
    } else {
      lpNewGame();
    }
  };
  window.lpNewGame = function () {
    G._ss = 1; G._sn = ''; G._st = '';
    G.screen = 'setup';
    render();
  };

  window.rLanding = rLanding;
})();
