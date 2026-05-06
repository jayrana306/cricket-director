# UI Redesign Phase 1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redesign the match screen (two-column dashboard layout) and squad management screen (drag + click-to-swap) to a premium gaming aesthetic.

**Architecture:** CSS-first approach. Add new CSS classes to index.html, then rewrite the render functions in ui.js. Engine.js and data.js are NOT modified. The existing single-line string concatenation pattern in ui.js is preserved. New drag-and-drop event handlers added as global functions following the existing pattern.

**Tech Stack:** Vanilla JavaScript, HTML5 Drag and Drop API, CSS3 animations

**Validation:** `cat js/data.js js/engine.js js/ui.js > /tmp/test.js && node --check /tmp/test.js`

**Spec:** `docs/superpowers/specs/2026-03-21-ui-redesign-phase1-design.md`

---

### Task 1: Add new CSS classes to index.html

**Files:**
- Modify: `index.html` (add new CSS classes before the closing `</style>` tag)

This task adds ALL the CSS needed for both the match screen and squad redesign. No JS changes.

- [ ] **Step 1: Add match screen CSS**

Add before `</style>` in index.html:

```css
/* MATCH LAYOUT */
.match-header{position:sticky;top:50px;z-index:50;padding:0.8rem 1.25rem;background:rgba(7,9,15,0.95);backdrop-filter:blur(20px);border-bottom:1px solid var(--bd);border-radius:0 0 16px 16px}
.match-header-inner{display:flex;align-items:center;justify-content:center;gap:2rem}
.match-team{display:flex;flex-direction:column;align-items:center;gap:0.35rem;min-width:100px}
.match-badge{width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:0.5rem;color:#fff;box-shadow:0 4px 15px rgba(0,0,0,0.3)}
.match-score{font-family:'JetBrains Mono',monospace;font-size:1.6rem;font-weight:800;letter-spacing:-0.03em;line-height:1}
.match-overs{font-size:0.7rem;color:var(--t3);margin-top:0.1rem}
.match-center{display:flex;flex-direction:column;align-items:center;gap:0.3rem}
.match-target{font-size:0.72rem;color:var(--g);font-weight:600;text-align:center}
.match-need{font-size:0.68rem;color:var(--t2);text-align:center}
.match-body{display:flex;gap:1rem;margin-top:0.85rem;min-height:0}
.match-left{flex:1;display:flex;flex-direction:column;gap:0.75rem;min-width:0}
.match-right{flex:1;display:flex;flex-direction:column;gap:0.75rem;min-width:0}
.match-controls{position:sticky;bottom:0;z-index:50;display:flex;align-items:center;gap:0.4rem;padding:0.6rem 1rem;background:rgba(7,9,15,0.95);backdrop-filter:blur(20px);border-top:1px solid var(--bd);border-radius:16px 16px 0 0;margin-top:0.85rem;flex-wrap:wrap}
.match-controls .btn-play{flex:1;max-width:180px}
.match-controls .divider{width:1px;height:24px;background:var(--bd2);margin:0 0.2rem}
.ctrl-group{display:flex;gap:0.3rem;align-items:center}

/* BALL BADGES */
.ball-0{background:rgba(255,255,255,0.04);color:var(--t3)}
.ball-1,.ball-2,.ball-3{background:rgba(61,139,253,0.12);color:var(--b)}
.ball-4{background:rgba(0,229,155,0.15);color:var(--g)}
.ball-6{background:rgba(255,176,32,0.15);color:var(--o)}
.ball-W{background:rgba(255,77,106,0.15);color:var(--r)}
.ball-WD,.ball-NB{background:rgba(255,255,255,0.04);color:var(--t3)}
.ball-DRS{background:rgba(255,176,32,0.12);color:var(--o)}
.ball-SUB{background:rgba(167,139,250,0.12);color:var(--p)}

/* COMMENTARY ANIMATIONS */
@keyframes wicketFlash{0%{background:rgba(255,77,106,0.15)}100%{background:transparent}}
@keyframes sixGlow{0%{background:rgba(255,176,32,0.12)}100%{background:transparent}}
.comm-wicket{animation:wicketFlash 1.5s ease-out}
.comm-six{animation:sixGlow 1.5s ease-out}

/* PARTNERSHIP BOX */
.pship-box{display:flex;align-items:center;gap:0.6rem;padding:0.6rem 0.8rem;background:rgba(167,139,250,0.04);border:1px solid rgba(167,139,250,0.1);border-radius:10px}
.pship-runs{font-family:'JetBrains Mono',monospace;font-size:1.1rem;font-weight:700;color:var(--p)}
.pship-label{font-size:0.65rem;color:var(--t3)}
```

- [ ] **Step 2: Add squad management CSS**

Add after the match CSS:

```css
/* SQUAD REDESIGN */
.sq-header{display:flex;justify-content:space-between;align-items:center;padding:0.6rem 0;flex-wrap:wrap;gap:0.5rem}
.sq-header-left{display:flex;flex-direction:column;gap:0.15rem}
.sq-header-title{font-family:'Sora',sans-serif;font-weight:800;font-size:0.92rem;letter-spacing:0.03em}
.sq-header-sub{font-size:0.72rem;color:var(--t3)}
.sq-header-right{display:flex;gap:0.4rem;align-items:center}
.sq-overseas{display:flex;align-items:center;gap:0.2rem;background:rgba(255,176,32,0.08);border:1px solid rgba(255,176,32,0.15);padding:0.25rem 0.55rem;border-radius:8px;font-size:0.72rem;font-weight:700;color:var(--o);font-family:'JetBrains Mono',monospace}
.sq-overseas.full{color:var(--r);border-color:rgba(255,77,106,0.2);background:rgba(255,77,106,0.08)}
.sq-comp{display:flex;gap:0.6rem;padding:0.35rem 0.8rem;background:rgba(255,255,255,0.015);border-bottom:1px solid var(--bd);margin-bottom:0.5rem;flex-wrap:wrap;align-items:center}
.sq-comp-item{display:flex;align-items:center;gap:0.2rem;font-size:0.68rem;color:var(--t3)}
.sq-comp-dot{width:5px;height:5px;border-radius:1px}
.sq-comp-status{margin-left:auto;font-size:0.68rem;font-weight:600}

/* SQUAD ROWS */
.sq-row{display:flex;align-items:center;gap:0.45rem;padding:0.5rem 0.6rem;border-radius:9px;background:linear-gradient(90deg,rgba(255,255,255,0.02),transparent);cursor:pointer;transition:all 0.2s cubic-bezier(0.4,0,0.2,1);border:1px solid transparent;margin-bottom:2px;position:relative}
.sq-row:hover{background:rgba(255,255,255,0.03);transform:translateX(2px)}
.sq-row.role-bat{border-left:2px solid var(--b)}
.sq-row.role-wk{border-left:2px solid var(--o)}
.sq-row.role-ar{border-left:2px solid var(--p)}
.sq-row.role-bowl{border-left:2px solid var(--g)}
.sq-row.selected{background:linear-gradient(90deg,rgba(0,229,155,0.06),rgba(0,229,155,0.02));border:1px solid rgba(0,229,155,0.25);box-shadow:0 0 20px rgba(0,229,155,0.06)}
.sq-row.selected .sq-name{color:var(--g)}
.sq-row.selected .sq-pos{color:var(--g)}
.sq-row.selected .sq-rating{color:var(--g)}
.sq-row.swap-target{border:1px dashed rgba(0,229,155,0.2);cursor:pointer}
.sq-row.swap-target:hover{border-color:rgba(0,229,155,0.4);background:rgba(0,229,155,0.04);transform:translateX(4px)}
.sq-row.dragging{opacity:0.4;transform:scale(0.98)}
.sq-row.drag-over{border-top:2px solid var(--p)}
.sq-row.bench-row{opacity:0.55;border-left:2px solid var(--bd)}
.sq-row.bench-row:hover{opacity:0.8}
.sq-row.bench-row.swap-target{opacity:0.8;border:1px dashed rgba(0,229,155,0.2);border-left:2px solid var(--bd)}
.sq-row.overseas-blocked{opacity:0.25;pointer-events:none}
.sq-drag{display:flex;flex-direction:column;gap:2px;opacity:0.25;cursor:grab;padding:0.15rem;flex-shrink:0}
.sq-drag:hover{opacity:0.6}
.sq-drag-dot{width:3px;height:3px;background:var(--t3);border-radius:50%}
.sq-pos{font-family:'JetBrains Mono',monospace;font-size:0.72rem;font-weight:800;width:18px;text-align:center;flex-shrink:0}
.sq-info{flex:1;min-width:0}
.sq-name{font-weight:700;font-size:0.82rem;letter-spacing:-0.01em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sq-stats{font-size:0.62rem;color:var(--t3);margin-top:0.1rem}
.sq-role{font-size:0.58rem;padding:0.12rem 0.35rem;border-radius:5px;font-weight:700;letter-spacing:0.03em;flex-shrink:0}
.sq-rating{font-family:'JetBrains Mono',monospace;font-size:0.85rem;font-weight:800;min-width:28px;text-align:right;flex-shrink:0}
.sq-bench-divider{display:flex;align-items:center;gap:0.5rem;padding:0.5rem 0.6rem;margin:0.5rem 0}
.sq-bench-divider::before,.sq-bench-divider::after{content:'';flex:1;height:1px;background:var(--bd)}
.sq-bench-label{font-size:0.68rem;color:var(--t3);font-weight:700;letter-spacing:0.05em;white-space:nowrap}
.sq-drop-indicator{height:2px;background:var(--p);border-radius:1px;margin:0 0.6rem;transition:opacity 0.15s;opacity:0}
.sq-drop-indicator.visible{opacity:1}

/* SWAP ANIMATION */
@keyframes swapPulse{0%,100%{border-color:rgba(0,229,155,0.15)}50%{border-color:rgba(0,229,155,0.35)}}
.sq-row.swap-target{animation:swapPulse 2s ease-in-out infinite}

/* MOBILE MATCH */
@media(max-width:768px){
  .match-body{flex-direction:column}
  .match-header-inner{gap:1rem}
  .match-score{font-size:1.2rem}
  .match-controls{flex-wrap:wrap;gap:0.3rem}
  .match-controls .btn-play{max-width:none;flex:1 1 100%}
}
```

- [ ] **Step 3: Validate syntax**

Run: `cat js/data.js js/engine.js js/ui.js > /tmp/test.js && node --check /tmp/test.js`
(CSS changes won't affect JS syntax, but verify nothing was accidentally corrupted)

---

### Task 2: Rewrite match screen render function

**Files:**
- Modify: `js/ui.js` - rewrite the match screen section inside the `render()` function

**Context:** The `render()` function in ui.js has a large block that handles `G.screen==='match'`. This block needs to be rewritten to use the new two-column layout. The existing helper functions (`rLiveBat`, `rLiveBowl`, `rComm`, `rWorm`, `rBatPick`, `rScorecardInns`) are reused where possible and modified where needed.

**Important patterns:**
- All rendering is done via string concatenation assigned to innerHTML
- `ms` = `G.matchState`
- `ub` = user batting = `ms.bat === G.teamId`
- Score header uses `gt(tid)` to get team info (name, short, bg, c)
- Controls check various ms flags (needBowlPick, needBatPick, needDRS, ibrk, done, preMatch, superOver)

- [ ] **Step 1: Create new match header render function**

Add this function in ui.js before the `render()` function:

```javascript
function rMatchHeader(ms){var bt=gt(ms.bat),blt=gt(ms.bowl);var sc1=ms.sc[ms.bf],sc2=ms.sc[ms.bowlF];var inn2=ms.inn>=2;var tgtStr=ms.tgt?'<div class="match-target">Target: '+ms.tgt+'</div>':'';var needStr='';if(ms.tgt&&ms.inn===2){var need=ms.tgt-ms.rn;var bl=Math.max(1,(ms.rain&&ms.rain.revisedOvers?ms.rain.revisedOvers:20)-ms.ov)*6-ms.obl;var rrr=bl>0?(need/(bl/6)).toFixed(2):'0';needStr='<div class="match-need">'+bt.short+' need '+need+' from '+bl+' balls \u00b7 RRR: '+rrr+'</div>';}return'<div class="match-header"><div class="match-header-inner"><div class="match-team"><div class="match-badge" style="background:'+gt(ms.bf).bg+';box-shadow:0 4px 15px '+gt(ms.bf).c+'33">'+gt(ms.bf).short+'</div><div class="match-score">'+sc1.r+'/'+sc1.w+'</div><div class="match-overs">('+sc1.o+'.'+sc1.b+' ov)</div></div><div class="match-center">'+tgtStr+needStr+'<div class="mvs">'+(ms.superOver?'SUPER OVER':'INN '+(ms.inn>2?'SO':ms.inn))+'</div></div><div class="match-team"><div class="match-badge" style="background:'+gt(ms.bowlF).bg+';box-shadow:0 4px 15px '+gt(ms.bowlF).c+'33">'+gt(ms.bowlF).short+'</div><div class="match-score">'+sc2.r+'/'+sc2.w+'</div><div class="match-overs">('+sc2.o+'.'+sc2.b+' ov)</div></div></div></div>';}
```

- [ ] **Step 2: Create new match controls render function**

Add this function in ui.js:

```javascript
function rMatchControls(ms){var ub=ms.bat===G.teamId;var ubowl=ms.bowl===G.teamId;var canSub=ubowl?canImpSub(ms,G.teamId):canImpSub(ms,G.teamId);var canTO=ms.timeout&&ms.timeout[G.teamId]>0;var drsLeft=ms.drs?ms.drs[G.teamId]:0;var fieldBtns='';if(ubowl){fieldBtns='<select onchange="setField(this.value)" style="background:var(--bg3);border:1px solid var(--bd2);color:var(--t);padding:0.3rem 0.5rem;border-radius:8px;font-family:DM Sans;font-size:0.72rem;cursor:pointer"><option value="balanced"'+(ms.field==='balanced'?' selected':'')+'>Balanced</option><option value="attacking"'+(ms.field==='attacking'?' selected':'')+'>Attacking</option><option value="defensive"'+(ms.field==='defensive'?' selected':'')+'>Defensive</option><option value="slip_cordon"'+(ms.field==='slip_cordon'?' selected':'')+'>Slip Cordon</option><option value="spread"'+(ms.field==='spread'?' selected':'')+'>Spread</option></select>';}return'<div class="match-controls"><div class="ctrl-group"><button class="btn bg btn-play bsm" onclick="pob()">▶ Play Ball</button><button class="btn bs bsm" onclick="poo()">Play Over</button><button class="btn bs bsm" onclick="sri()">Sim Innings</button></div><div class="divider"></div><div class="ctrl-group">'+fieldBtns+(canSub?'<button class="btn bs bsm" onclick="startImpSub()" style="border-color:rgba(167,139,250,0.2)">🔄 Sub</button>':'')+(canTO?'<button class="btn bs bsm" onclick="useTimeout()">⏱ TO</button>':'')+'</div></div>';}
```

- [ ] **Step 3: Create partnership render function**

```javascript
function rPartnership(ms){if(!ms.pship)return'';var bo=gbo(ms.bat);var p1=bo[ms.str],p2=bo[ms.ns];return'<div class="pship-box"><div><div class="pship-runs">'+ms.pship.r+'<span style="font-size:0.7rem;color:var(--t3)">('+ms.pship.b+')</span></div><div class="pship-label">Partnership</div></div><div style="flex:1;font-size:0.68rem;color:var(--t2)">'+(p1?p1.name:'')+' & '+(p2?p2.name:'')+'</div></div>';}
```

- [ ] **Step 4: Update rComm for new ball badge styling**

Replace the existing `rComm` function with this updated version that uses ball-badge CSS classes and adds wicket/six animations:

```javascript
function rComm(ms){return'<div class="c" style="flex:1;display:flex;flex-direction:column"><div class="ch"><span class="ct">Commentary</span><span class="cb" style="background:rgba(255,255,255,0.03);color:var(--t2)">'+getPhase(ms.ov).toUpperCase()+'</span></div><div class="cf" style="flex:1">'+ms.comm.slice(0,25).map(function(c){var ballClass='ball-'+c.r;var animClass=c.tp==='wicket'?' comm-wicket':(c.r==='6'?' comm-six':'');return'<div class="cb2'+animClass+'"><span class="cov">'+c.o+'</span><span class="cr '+ballClass+'">'+c.r+'</span><span class="ctx">'+c.t+'</span></div>';}).join('')+(!ms.comm.length?'<p style="color:var(--t3);text-align:center;padding:0.85rem">Match about to begin...</p>':'')+'</div></div>';}
```

- [ ] **Step 5: Rewrite the match screen block in render()**

In the `render()` function, find the block that handles match screen rendering (where it builds the match play view with commentary, scorecards, etc.). This is the section that shows when `G.screen==='match'` and `ms` exists and `!ms.preMatch` and `!ms.done`. Replace the match play view to use the two-column layout:

The match play section should render:
```
rMatchHeader(ms) +
'<div class="match-body">' +
  '<div class="match-left">' + rLiveBat(ms) + rLiveBowl(ms) + rPartnership(ms) + aggression sliders + '</div>' +
  '<div class="match-right">' + rComm(ms) + rWorm(ms) + '</div>' +
'</div>' +
rMatchControls(ms)
```

The exact implementation depends on reading the current render() function to find the right insertion point. The key changes:
- Wrap batting card + bowling card + partnership + aggression in `match-left` div
- Wrap commentary + worm in `match-right` div
- Replace inline control buttons with `rMatchControls(ms)`
- Add `rMatchHeader(ms)` at the top instead of the current `.mh` div

- [ ] **Step 6: Validate syntax**

Run: `cat js/data.js js/engine.js js/ui.js > /tmp/test.js && node --check /tmp/test.js`

---

### Task 3: Rewrite squad management screen

**Files:**
- Modify: `js/ui.js` - rewrite the squad rendering section + add drag/swap handlers

**Context:** The squad screen is rendered when `G.screen==='squad'`. Currently it uses `.pr` class rows with `.orb` up/down buttons. We're replacing this with:
- Drag-to-reorder (HTML5 drag and drop)
- Click-to-swap (click one player, click another to swap positions)
- Bench panel for swapping players in/out of XI
- New global variable `sqSelected` to track click-to-swap state

**Important:**
- `G.playingXI[G.teamId]` is an array of player IDs (the Playing XI)
- `G.players[G.teamId]` is the full 25-player squad
- `moveP(idx, dir)` already exists for reordering - we keep it as fallback
- Overseas players have `p.overseas === 1`
- Max 4 overseas in XI

- [ ] **Step 1: Add squad state variable and handler functions**

Add these at the top of ui.js (after the existing global variables):

```javascript
var sqSelected=null;
function sqSelect(idx){if(sqSelected===null){sqSelected=idx;render();}else if(sqSelected===idx){sqSelected=null;render();}else{var xi=G.playingXI[G.teamId];var tmp=xi[sqSelected];xi[sqSelected]=xi[idx];xi[idx]=tmp;sqSelected=null;save();render();}}
function sqSwapBench(pid){if(sqSelected===null)return;var xi=G.playingXI[G.teamId];var outId=xi[sqSelected];var outP=gp(outId);var inP=gp(pid);if(inP.overseas&&!outP.overseas){var oc=xi.filter(function(id){var p=gp(id);return p&&p.overseas;}).length;if(oc>=4){showToast('Cannot exceed 4 overseas players!');return;}}xi[sqSelected]=pid;sqSelected=null;save();render();}
function sqDragStart(e,idx){e.dataTransfer.setData('text/plain',idx);e.target.classList.add('dragging');}
function sqDragEnd(e){e.target.classList.remove('dragging');}
function sqDragOver(e,idx){e.preventDefault();var rows=document.querySelectorAll('.sq-row');rows.forEach(function(r){r.classList.remove('drag-over');});e.currentTarget.classList.add('drag-over');}
function sqDrop(e,idx){e.preventDefault();e.currentTarget.classList.remove('drag-over');var from=parseInt(e.dataTransfer.getData('text/plain'));if(isNaN(from)||from===idx)return;var xi=G.playingXI[G.teamId];var tmp=xi[from];xi[from]=xi[idx];xi[idx]=tmp;save();render();}
```

- [ ] **Step 2: Create new squad render function**

Create a new `rSquad` function that replaces the current squad rendering. This function should:

- Show header with team name, overseas counter, auto-pick button
- Show team composition bar (count per role with colored dots)
- Show role filter tabs (existing `G.sqFilter`)
- Render each XI player as a `.sq-row` with:
  - Drag handle (`.sq-drag` with three `.sq-drag-dot` divs)
  - Position number (`.sq-pos`) colored by role
  - Name (`.sq-name`) with captain badge and overseas emoji
  - Stats line (`.sq-stats`) showing form, SR, avg from `getPS()`
  - Role badge (`.sq-role`)
  - Rating (`.sq-rating`)
  - `draggable="true"` attribute
  - `ondragstart`, `ondragend`, `ondragover`, `ondrop` handlers
  - `onclick="sqSelect(idx)"` handler
  - CSS class: `.sq-row .role-{role}` + `.selected` if `sqSelected===idx` + `.swap-target` if `sqSelected!==null && sqSelected!==idx`
- Show bench divider
- Render bench players as `.sq-row.bench-row` with:
  - No drag handle, no position number
  - Same name/role/rating layout
  - If `sqSelected!==null`, add `.swap-target` class and `onclick="sqSwapBench('pid')"`
  - If swapping in would exceed overseas limit, add `.overseas-blocked` class

- [ ] **Step 3: Wire rSquad into the render function**

Replace the squad section in `render()` to call the new `rSquad()` function.

- [ ] **Step 4: Validate syntax**

Run: `cat js/data.js js/engine.js js/ui.js > /tmp/test.js && node --check /tmp/test.js`

---

### Task 4: Polish and integration testing

**Files:**
- Modify: `index.html` (minor CSS tweaks if needed)
- Modify: `js/ui.js` (fix any rendering issues found during testing)

- [ ] **Step 1: Validate full syntax**

Run: `cat js/data.js js/engine.js js/ui.js > /tmp/test.js && node --check /tmp/test.js`

- [ ] **Step 2: Open in browser and test match screen**

Run: `open /Users/jayrana/Desktop/cricket-director/index.html`

Test checklist:
- Start new game, select team, begin match
- Verify two-column layout (batting/bowling left, commentary right)
- Verify sticky score header with target/RRR
- Verify sticky controls bar at bottom
- Play balls, verify commentary animations (wicket flash, six glow)
- Verify bowler picker overlay works
- Verify batsman picker after wicket works
- Verify DRS prompt works
- Verify aggression sliders work
- Verify worm chart displays
- Verify impact sub flow works
- Verify strategic timeout works
- Verify field position selector works when bowling

- [ ] **Step 3: Test squad management**

Test checklist:
- Go to squad screen
- Verify color-coded role borders on each player
- Verify overseas counter shows correct count
- Verify team composition bar
- Click a player - verify green glow selection
- Click another player - verify swap happens
- Click bench player while XI player selected - verify swap in/out
- Try swapping in 5th overseas player - verify block + toast
- Drag a player to new position - verify reorder works
- Verify captain badge shows
- Verify role filter tabs work

- [ ] **Step 4: Fix any issues found**

Address any rendering bugs, misaligned elements, or broken interactions.

- [ ] **Step 5: Validate final syntax**

Run: `cat js/data.js js/engine.js js/ui.js > /tmp/test.js && node --check /tmp/test.js`
