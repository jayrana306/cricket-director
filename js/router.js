// ===== ROUTER =====
// Minimal hash router for match-day sub-routes.
// URL shape:
//   #/<screen>            e.g. #/match, #/squad
//   #/<screen>/<tab>      e.g. #/match/scorecard, #/match/result
//
// The legacy code mutates G.screen directly (no router awareness).
// This router runs alongside it: it watches hashchange and syncs
// state into G. It does NOT auto-write the hash on every legacy
// G.screen flip — only the new match-day nav uses router.nav() to
// drive the hash. So legacy paths keep working unchanged.

(function () {
  function parseHash() {
    const raw = (location.hash || '').replace(/^#\/?/, '');
    if (!raw) return { screen: null, tab: null };
    const parts = raw.split('/').filter(Boolean);
    return { screen: parts[0] || null, tab: parts[1] || null };
  }

  function applyHash() {
    const p = parseHash();
    if (!p.screen) {
      G.matchTab = null;
      return;
    }
    G.screen = p.screen;
    G.matchTab = p.tab || null;
    if (typeof render === 'function') render();
  }

  function nav(path) {
    const next = '#/' + path.replace(/^\/+/, '');
    if (location.hash === next) {
      // Force a re-apply if same hash (e.g. tab → tab via fresh click).
      applyHash();
    } else {
      location.hash = next;
    }
  }

  function isActive(path) {
    return location.hash === '#/' + path.replace(/^\/+/, '');
  }

  window.addEventListener('hashchange', applyHash);

  // Boot: if a hash is present at load, honor it after legacy boot has run.
  // Wait one tick so engine.js / ui.js can finish their own init.
  setTimeout(() => {
    if (location.hash) applyHash();
  }, 0);

  window.router = { nav, parseHash, applyHash, isActive };
})();
