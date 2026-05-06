// ===== THEME.JS =====
// Vanilla port of design_handoff_cricket_director/theme.ts.
// CSS custom properties in tokens.css are the source of truth for layout.
// These constants exist so JS code (chart libs, inline styles, animation
// configs) can reach the same values without parsing CSS.
//
// Usage:
//   theme.bg[1]            -> '#0A0D10'
//   signal.accent          -> '#3DDC84'
//   ballColor('six')       -> '#3DDC84'
//   pressureColor(rrr,crr) -> amber if pressure, else fg-1

const theme = {
  bg:   { 0: '#06080A', 1: '#0A0D10', 2: '#12161B', 3: '#1A1F26', 4: '#232932' },
  line: { 1: '#1E242C', 2: '#2A323C', 3: '#3A4452' },
  fg:   { 1: '#F2F4F7', 2: '#C9D0D9', 3: '#8A95A3', 4: '#5A6573', 5: '#3E4753' },
  signal: {
    accent:    '#3DDC84',
    accentDim: '#2BA967',
    accentFg:  '#06140C',
    red:       '#F0556E',
    amber:     '#F0B65A',
    blue:      '#5AA9F0',
  },
  font: {
    sans: "'Inter', system-ui, -apple-system, sans-serif",
    mono: "'JetBrains Mono', ui-monospace, 'Menlo', monospace",
  },
  fs: {
    micro:'10px', xs:'11px', sm:'12px', base:'14px', md:'15px',
    lg:'18px', xl:'24px', '2xl':'30px', '3xl':'40px', display:'96px',
  },
  ls: { tight:'-0.02em', snug:'-0.01em', wide:'0.04em', wider:'0.1em', widest:'0.12em' },
  sp: { 1:2, 2:4, 3:8, 4:12, 5:16, 6:24, 7:32, 8:48, 9:64, 10:96 },
  r:  { 0:0, 1:2, 2:4, 3:8, pill:9999 },
  shadow: {
    1: '0 1px 2px rgba(0,0,0,0.3)',
    2: '0 4px 12px rgba(0,0,0,0.4)',
    3: '0 40px 80px -20px rgba(0,0,0,0.6)',
  },
  dur:  { fast: 100, base: 200, slow: 400 },
  ease: { out: 'cubic-bezier(0.2, 0.8, 0.2, 1)' },
};

const signal = theme.signal;

// ---------- Semantic helpers ----------

/**
 * Map a ball outcome to its signal color.
 * @param {'dot'|'run'|'four'|'six'|'wicket'|'wide'|'noball'} o
 * @returns {string}
 */
function ballColor(o) {
  switch (o) {
    case 'four':   return signal.blue;
    case 'six':    return signal.accent;
    case 'wicket': return signal.red;
    case 'wide':
    case 'noball': return signal.amber;
    default:       return theme.fg[1];
  }
}

/** Pressure color: amber when required RR exceeds current RR by > 1. */
function pressureColor(rrr, crr) {
  return rrr - crr > 1 ? signal.amber : theme.fg[1];
}

/** RR delta color: positive (good) accent, negative red. */
function rrDeltaColor(delta) {
  if (delta > 0.5)  return signal.accent;
  if (delta < -0.5) return signal.red;
  return theme.fg[3];
}

// ---------- Team identity scaffolding ----------
// Placeholders from theme.ts. Per Jay: existing team names in data.js
// are kept as-is; this dictionary is here for future use, not as a
// rename source. Read but do not write to data.js from this file.
const teams = {
  MUM: { code:'MUM', short:'Mumbai',    name:'Mumbai Mavericks',  primary:'#5AA9F0', tone:'linear-gradient(135deg, #1a3556, #0d1f33)' },
  CHN: { code:'CHN', short:'Chennai',   name:'Chennai Chargers',  primary:'#F0B65A', tone:'linear-gradient(135deg, #5a3a14, #2e1d0a)' },
  BLR: { code:'BLR', short:'Bangalore', name:'Bangalore Bolts',   primary:'#F0556E', tone:'linear-gradient(135deg, #5a1424, #2e0a12)' },
  KOL: { code:'KOL', short:'Kolkata',   name:'Kolkata Knights',   primary:'#9B6BF0', tone:'linear-gradient(135deg, #2a1a4d, #15082a)' },
  DEL: { code:'DEL', short:'Delhi',     name:'Delhi Dynamos',     primary:'#3DDC84', tone:'linear-gradient(135deg, #14442a, #082016)' },
  PUN: { code:'PUN', short:'Punjab',    name:'Punjab Pulse',      primary:'#F0556E', tone:'linear-gradient(135deg, #4d141d, #260a10)' },
  RAJ: { code:'RAJ', short:'Rajasthan', name:'Rajasthan Riders',  primary:'#F08AAD', tone:'linear-gradient(135deg, #4d1a35, #260c1a)' },
  HYD: { code:'HYD', short:'Hyderabad', name:'Hyderabad Hawks',   primary:'#F0B65A', tone:'linear-gradient(135deg, #4d3514, #261a0a)' },
  GUJ: { code:'GUJ', short:'Gujarat',   name:'Gujarat Giants',    primary:'#5AA9F0', tone:'linear-gradient(135deg, #14304d, #0a1826)' },
  LCK: { code:'LCK', short:'Lucknow',   name:'Lucknow Lions',     primary:'#3DDC84', tone:'linear-gradient(135deg, #144d3a, #0a261d)' },
};

/**
 * @typedef {Object} BallEvent
 * @property {string} ref         "14.3"
 * @property {'dot'|'run'|'four'|'six'|'wicket'|'wide'|'noball'} outcome
 * @property {number} runs        batter runs
 * @property {number} extras      wides + noballs
 * @property {boolean} isWicket
 * @property {'bowled'|'caught'|'lbw'|'run-out'|'stumped'|'hitwicket'} [wicketKind]
 * @property {string} striker     player id
 * @property {string} bowler      player id
 * @property {string} commentary
 */

// Expose as globals (project is vanilla, no module system).
window.theme = theme;
window.signal = signal;
window.ballColor = ballColor;
window.pressureColor = pressureColor;
window.rrDeltaColor = rrDeltaColor;
window.cdTeams = teams; // namespaced to avoid clobbering G.teams
