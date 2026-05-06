// Reproduce a hung match for diagnosis.
// Boots a fresh sandbox per seed, replays the specific fixture, and
// dumps full state when the harness loop gives up.

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');

function mulberry32(seed){let s=seed>>>0;return function(){s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}
function hashSeed(str){let h=2166136261>>>0;for(let i=0;i<str.length;i++)h=Math.imul(h^str.charCodeAt(i),16777619)>>>0;return h>>>0;}

function makeSandbox() {
  const ls = {}; const localStorage = { getItem: k=>ls[k]||null, setItem:(k,v)=>{ls[k]=String(v);}, removeItem:k=>delete ls[k] };
  const fakeNode = { innerHTML:'', textContent:'', dataset:{}, classList:{add:()=>{},remove:()=>{},toggle:()=>{}}, style:{}, setAttribute:()=>{}, getAttribute:()=>null, appendChild:()=>{}, removeChild:()=>{}, addEventListener:()=>{}, removeEventListener:()=>{} };
  const document = { getElementById:()=>fakeNode, querySelector:()=>fakeNode, querySelectorAll:()=>[], createElement:()=>fakeNode, addEventListener:()=>{}, removeEventListener:()=>{}, body:fakeNode };
  const sb = {
    console, Math: Object.create(Math),
    Date, JSON, Object, Array, Set, Map, Symbol, Error, TypeError,
    parseInt, parseFloat, isNaN, isFinite, String, Number, Boolean, RegExp, Promise,
    Int8Array, Uint8Array, Int32Array, Uint32Array, Float32Array, Float64Array,
    setTimeout: ()=>0, clearTimeout: ()=>{}, setInterval: ()=>0, clearInterval: ()=>{},
    document, localStorage,
    render: ()=>{}, save: ()=>{}, showToast: ()=>{}, alert: ()=>{}, confirm: ()=>true,
    requestAnimationFrame: ()=>0, cancelAnimationFrame: ()=>{},
  };
  sb.window=sb; sb.globalThis=sb; sb.self=sb;
  vm.createContext(sb);
  return sb;
}

const HOIST = ['TEAMS','SQ','POS','COM','COM2','DEF_CAPS','G'];
const HOIST_RE = new RegExp('^(?:const|let)\\s+(' + HOIST.join('|') + ')\\b', 'gm');
function load(sb, p) {
  let code = fs.readFileSync(path.join(ROOT, p), 'utf8');
  code = code.replace(HOIST_RE, 'var $1');
  vm.runInContext(code, sb, { filename: p });
}

function boot(seed) {
  const sb = makeSandbox();
  sb.Math.random = mulberry32(seed);
  load(sb, 'js/theme.js');
  load(sb, 'js/data.js');
  load(sb, 'js/engine.js');
  load(sb, 'js/ui.js');
  load(sb, 'js/engineAdapter.js');
  return sb;
}

// Replay a fixture; return ms + history of (ov, obl, rn, wk, ibrk, done) snapshots
function replay(userTeam, fixIdx, seed, maxBalls = 2000) {
  const seasonSeed = hashSeed(`${userTeam}:season`);
  const sb = boot(seasonSeed);
  sb.initGame('QA', userTeam);
  const fix = sb.G.schedule[fixIdx];
  if (!fix) throw new Error(`No fixture ${fixIdx}`);

  sb.Math.random = mulberry32(seed);
  const G = sb.G;
  G.playingXI[fix.h] = sb.bestXI(fix.h);
  G.playingXI[fix.a] = sb.bestXI(fix.a);
  const tw = sb.Math.random()<0.5?fix.h:fix.a;
  const tc = sb.Math.random()<0.5?'bat':'bowl';
  const ms = sb.createMS(fix.h, fix.a, tw, tc);
  ms.agg = 50;
  ms.subPool[fix.h] = sb.autoSubPool(fix.h);
  ms.subPool[fix.a] = sb.autoSubPool(fix.a);
  sb.initSC(ms, ms.bf);
  sb.aiImpSub(ms, fix.h);
  sb.aiImpSub(ms, fix.a);
  G.matchState = ms;

  sb.MC.autoPicks = true;
  sb.MC.aggression = 1;

  const trail = [];
  let lastOv = -1, lastObl = -1, stuckCounter = 0;
  for (let i = 0; i < maxBalls; i++) {
    if (ms.ibrk && !ms.superOver) {
      trail.push({ tag: 'startInn2', inn: ms.inn, ov: ms.ov, obl: ms.obl, rn: ms.rn, wk: ms.wk });
      sb.startInn2(ms);
      continue;
    }
    // Probe: when both ibrk + superOver fire, what does state look like?
    if (ms.ibrk && ms.superOver) {
      trail.push({
        tag: 'IBRK+SO',
        ibrk: ms.ibrk, superOver: ms.superOver,
        hasSoOrig: !!ms.soOrig,
        soOrigKeys: ms.soOrig ? Object.keys(ms.soOrig) : null,
        startSuperOverType: typeof sb.startSuperOver,
      });
    }
    if (ms.done) { trail.push({ tag: 'done', res: ms.res }); break; }
    ms.agg = sb.aiAgg(ms);
    const before = { inn: ms.inn, ov: ms.ov, obl: ms.obl, rn: ms.rn, wk: ms.wk };
    const r = sb.mc.advance();
    const after = { inn: ms.inn, ov: ms.ov, obl: ms.obl, rn: ms.rn, wk: ms.wk, ibrk: ms.ibrk, done: ms.done, superOver: !!ms.superOver };
    trail.push({ before, after, returned: r === null ? 'null' : 'ok' });

    if (after.ov === before.ov && after.obl === before.obl && !ms.done && !ms.ibrk) stuckCounter++;
    else stuckCounter = 0;
    if (stuckCounter >= 5) { trail.push({ tag: 'STUCK', flags: { needBowlPick: ms.needBowlPick, needBatPick: ms.needBatPick, needDRS: ms.needDRS, tacticalPause: !!ms.tacticalPause, ibrk: ms.ibrk } }); break; }
  }
  return { ms, trail, sb };
}

const userTeam = process.argv[2] || 'CSK';
const fixIdx   = parseInt(process.argv[3] || '4', 10);   // 0-based; CSK fix #5 → index 4
const seed     = parseInt(process.argv[4] || '454614863', 10);

console.log(`Repro: team=${userTeam} fix#${fixIdx + 1} seed=${seed}`);
const { ms, trail } = replay(userTeam, fixIdx, seed);

console.log(`Final: done=${ms.done} ibrk=${ms.ibrk} superOver=${!!ms.superOver}`);
console.log(`  inn=${ms.inn} ov=${ms.ov}.${ms.obl} bat=${ms.bat} rn=${ms.rn} wk=${ms.wk} tgt=${ms.tgt}`);
console.log(`  bf=${ms.bf} (${ms.sc[ms.bf].r}/${ms.sc[ms.bf].w} in ${ms.sc[ms.bf].o}.${ms.sc[ms.bf].b})`);
console.log(`  bowlF=${ms.bowlF} (${ms.sc[ms.bowlF].r}/${ms.sc[ms.bowlF].w} in ${ms.sc[ms.bowlF].o}.${ms.sc[ms.bowlF].b})`);
console.log(`  flags: needBowlPick=${ms.needBowlPick} needBatPick=${ms.needBatPick} needDRS=${ms.needDRS} tacticalPause=${!!ms.tacticalPause}`);
console.log(`Last 25 trail entries:`);
for (const t of trail.slice(-25)) console.log(' ', JSON.stringify(t));
