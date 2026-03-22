# Match Engine V2 + Tactical System — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Transform Cricket Director into a Football Manager-style cricket management game with smart commentary, bowling/batting tactics, match events, captain system, player form, director feedback, and tactical decision points.

**Architecture:** All changes go into the existing 4-file architecture (data.js, engine.js, ui.js, index.html). No new files. The build order follows dependency chains: data changes first, then engine logic, then UI rendering. Each task produces a working game — no task leaves the game in a broken state.

**Tech Stack:** Vanilla JavaScript, HTML5, CSS3. No build tools. Validation: `cat js/data.js js/engine.js js/ui.js > /tmp/test.js && node --check /tmp/test.js`

**Spec:** `docs/superpowers/specs/2026-03-21-match-engine-v2-design.md`

---

### Task 1: Add bowler type field to all players

**Files:**
- Modify: `js/data.js` (lines 16-26, the `SQ` object)

Every player needs a `bt` field: `'pace'`, `'spin'`, or `'medium'`. This is required before bowling plans and commentary templates can work.

- [ ] **Step 1: Add `bt` field to CSK squad**

In `js/data.js`, modify the CSK array in `SQ` (line 17). Add `bt` to each player. Rules:
- BOWL role: classify by real-world type (Khaleel=pace, Noor Ahmad=spin, etc.)
- AR role: check if pace or spin AR (Jamie Overton=pace, Akeal Hosein=spin, etc.)
- BAT/WK role: set `bt:'medium'` (doesn't matter, they rarely bowl)

Example transformation:
```javascript
// Before:
{n:'Khaleel Ahmed',r:'BOWL',b:8,w:76,o:0}
// After:
{n:'Khaleel Ahmed',r:'BOWL',b:8,w:76,o:0,bt:'pace'}
```

Apply to all 25 CSK players.

- [ ] **Step 2: Add `bt` field to DC, GT, KKR squads**

Same rules. Key classifications:
- DC: Starc=pace, Kuldeep=spin, Axar=spin, Chameera=pace, Ngidi=pace
- GT: Rabada=pace, Rashid Khan=spin, Siraj=pace, Sai Kishore=spin, Washington=spin
- KKR: Varun=spin, Pathirana=pace, Narine=spin, Harshit Rana=pace, Umran=pace

- [ ] **Step 3: Add `bt` field to LSG, MI, PBKS squads**

Key classifications:
- LSG: Shami=pace, Nortje=pace, Hasaranga=spin, Avesh=pace, Mayank Yadav=pace
- MI: Bumrah=pace, Boult=pace, Santner=spin, Ghazanfar=spin, Deepak Chahar=pace
- PBKS: Arshdeep=pace, Ferguson=pace, Chahal=spin, Marco Jansen=pace, Omarzai=pace

- [ ] **Step 4: Add `bt` field to RR, RCB, SRH squads**

Key classifications:
- RR: Archer=pace, Bishnoi=spin, Sam Curran=medium, Jadeja=spin, Burger=pace
- RCB: Hazlewood=pace, Bhuvneshwar=pace, Krunal=spin, Shepherd=pace, Thushara=pace
- SRH: Cummins=pace, Harshal=pace, Carse=pace, Kamindu=spin, Liam Livingstone=spin

- [ ] **Step 5: Validate syntax**

Run: `cat js/data.js js/engine.js js/ui.js > /tmp/test.js && node --check /tmp/test.js`

- [ ] **Step 6: Commit**

```bash
git add js/data.js
git commit -m "feat: add bowler type (bt) field to all 250 players"
```

---

### Task 2: Rewrite form system (stored form replaces computed)

**Files:**
- Modify: `js/engine.js` (lines 6, 15, 155-165)

Replace the dynamic `getForm()` calculation with a stored `form` value on `G.pstats[pid]`.

- [ ] **Step 1: Add `form` to `defPS()` and migration**

In `js/engine.js`, line 6, find `defPS()` and add `form:0` to the return object:
```javascript
function defPS(){return{inn:0,no:0,runs:0,balls:0,fours:0,sixes:0,hs:0,fifties:0,hundreds:0,binn:0,overs:0,bowlBalls:0,runsCon:0,wkts:0,bestW:0,bestR:999,fourWH:0,threeWH:0,recent:[],recentWkts:[],form:0,personality:null,feedbackShield:false};}
```

In the `load()` function migration block (where `if(!G.pstats[_k].recent)` is), add:
```javascript
if(typeof G.pstats[_k].form==='undefined')G.pstats[_k].form=0;
if(typeof G.pstats[_k].feedbackShield==='undefined')G.pstats[_k].feedbackShield=false;
```

- [ ] **Step 2: Rewrite `getForm()` to return stored value**

Replace the entire `getForm` function (engine.js line 155) with:
```javascript
function getForm(pid){var s=getPS(pid);return s.form||0;}
```

- [ ] **Step 3: Add `updateForm()` function for post-match form changes**

Add after the new `getForm()`:
```javascript
function updateForm(pid,ms,tid){
  var s=getPS(pid);var delta=0;
  // Batting form
  var sc=ms.sc[tid];if(sc&&sc.bm){
    var bm=sc.bm.find(function(b){return b.id===pid;});
    if(bm&&(bm.b>0||bm.out)){
      if(bm.r>=50)delta+=3;
      else if(bm.r>=30)delta+=1;
      else if(bm.r<15&&bm.b>=10)delta-=1;
      if(bm.r===0&&bm.out)delta-=2;
      // Three consecutive low scores
      var rec=s.recent||[];if(rec.length>=3&&rec.slice(-3).every(function(r){return r<15;}))delta-=2;
    }
  }
  // Bowling form
  if(sc&&sc.bw){
    var bw=sc.bw.find(function(b){return b.id===pid;});
    if(bw&&(bw.o>0||bw.b>0)){
      if(bw.w>=5)delta+=4;
      else if(bw.w>=3)delta+=3;
      else if(bw.w>=2)delta+=1;
      else if(bw.w===0&&bw.o>0){var eco=bw.r/bw.o;if(eco<7)delta+=1;else if(eco>10)delta-=2;}
    }
  }
  // Match-winning knock bonus: top scorer in winning chase gets +3
  if(ms.inn===2&&ms.done&&ms.bat===tid){var winner=ms.res.includes(gt(tid).name);if(winner&&bm&&bm.r>0){var topR=0;sc.bm.forEach(function(b2){if(b2.r>topR)topR=b2.r;});if(bm.r===topR)delta+=3;}}
  // Feedback shield
  if(delta<0&&s.feedbackShield){delta=Math.ceil(delta/2);s.feedbackShield=false;}
  s.form=Math.max(-10,Math.min(10,s.form+delta));
}
```

- [ ] **Step 4: Call `updateForm()` from `collectMatchStats()`**

In `collectMatchStats(ms)` (engine.js line 15), at the END of the function (after all stats are collected), add:
```javascript
[ms.hid,ms.aid].forEach(function(tid){var sc=ms.sc[tid];if(!sc)return;sc.bm.forEach(function(bm){updateForm(bm.id,ms,tid);});sc.bw.forEach(function(bw){if(bw.o>0||bw.b>0)updateForm(bw.id,ms,tid);});});
```

- [ ] **Step 5: Add form decay for unplayed matches**

In `collectMatchStats(ms)`, add form decay for players NOT in this match. After the updateForm calls above:
```javascript
// Decay form for players who didn't play
[ms.hid,ms.aid].forEach(function(tid){var xi=G.playingXI[tid]||[];G.players[tid].forEach(function(p){if(!xi.includes(p.id)){var s=getPS(p.id);if(s.form>0)s.form--;else if(s.form<0)s.form++;}});});
```

- [ ] **Step 6: Validate syntax**

Run: `cat js/data.js js/engine.js js/ui.js > /tmp/test.js && node --check /tmp/test.js`

- [ ] **Step 7: Commit**

```bash
git add js/engine.js
git commit -m "feat: rewrite form system - stored form replaces computed getForm"
```

---

### Task 3: Add match state tracking properties

**Files:**
- Modify: `js/engine.js` (line 235, `createMS()` function; line 247, `playB()` function; line 264, `startInn2()`)

Add all new tracking state to the match state object and update/reset in the right places.

- [ ] **Step 1: Add new properties to `createMS()` return object**

In `createMS()` (engine.js line 235), add these properties to the returned object (before the closing `}`):

```javascript
momentum:0,bowlPlan:'stump',phaseApproach:null,targetBowler:null,respectBowler:null,runningStyle:'safe',aerialIntent:false,tacticalPause:null,droppedCatches:[],injuredBowlers:[],captainSuggestion:null,lastComms:{},collapseTimer:0,dotStreak:0,boundaryCount:0,sixStreak:0,currentOverBalls:[],overSummary:null,tempModifiers:[],recentWicketBalls:[],totalBalls:0,batVsPace:{},batVsSpin:{},phaseStats:{pp:{r:0,w:0,o:0},mid:{r:0,w:0,o:0},death:{r:0,w:0,o:0}},pausedForPartnership:false
```

- [ ] **Step 2: Reset per-innings state in `startInn2()`**

In `startInn2()` (engine.js line 264), add resets after the existing resets:

```javascript
ms.momentum=0;ms.bowlPlan='stump';ms.dotStreak=0;ms.boundaryCount=0;ms.sixStreak=0;ms.currentOverBalls=[];ms.overSummary=null;ms.tempModifiers=[];ms.recentWicketBalls=[];ms.totalBalls=0;ms.batVsPace={};ms.batVsSpin={};ms.phaseStats={pp:{r:0,w:0,o:0},mid:{r:0,w:0,o:0},death:{r:0,w:0,o:0}};ms.droppedCatches=[];ms.injuredBowlers=[];ms.captainSuggestion=null;ms.tacticalPause=null;ms.pausedForPartnership=false;ms.collapseTimer=0;
```

- [ ] **Step 3: Update tracking state in `playB()` per-ball**

In `playB()`, after each ball result is determined and BEFORE the end-of-over/innings checks, add tracking updates. Find the line where `ms.comm.unshift(...)` happens (currently the last operation before end-of-innings checks). Add BEFORE it:

```javascript
// Track streaks and per-ball state
ms.totalBalls++;if(ms.collapseTimer>0)ms.collapseTimer--;
// Decrement temp modifiers
ms.tempModifiers=ms.tempModifiers.filter(function(m){m.ballsRemaining--;return m.ballsRemaining>0;});
// Decay momentum toward 0
ms.momentum=Math.round(ms.momentum*0.98);
// Track current over balls
ms.currentOverBalls.push({r:rd,rn:out.rn||0,tp:out.t,plan:ms.bowlPlan});
// Dot streak tracking
if(out.t==='dot'||rd==='0'){ms.dotStreak++;ms.sixStreak=0;}
else{if(ms.dotStreak>=3&&(out.t==='four'||out.t==='six'))ms.dotStreak=-1;else ms.dotStreak=0;}
// Boundary/six streak tracking
if(out.t==='four'||out.t==='six'){ms.boundaryCount++;ms.momentum+=out.t==='six'?15:8;if(out.t==='six')ms.sixStreak++;else ms.sixStreak=0;}else{ms.sixStreak=0;}
// Momentum from dots/wickets
if(out.t==='dot'||rd==='0')ms.momentum-=5;
if(out.t==='wicket'){ms.momentum-=25;ms.recentWicketBalls.push(ms.totalBalls);ms.recentWicketBalls=ms.recentWicketBalls.filter(function(b){return ms.totalBalls-b<=12;});}
ms.momentum=Math.max(-100,Math.min(100,ms.momentum));
// Track bat vs pace/spin (null-safe)
var bwPlayer=ms.bwi?gp(ms.bwi):null;if(bwPlayer&&bwPlayer.bt){var bvKey=bwPlayer.bt==='spin'?'batVsSpin':'batVsPace';var strId=sc.bm[ms.str].id;if(!ms[bvKey][strId])ms[bvKey][strId]={runs:0,balls:0};ms[bvKey][strId].balls++;if(out.rn)ms[bvKey][strId].runs+=out.rn;}
// Phase stats
var curPhase=getPhase(ms.ov);var ps=ms.phaseStats[curPhase==='pp'?'pp':curPhase==='mid'?'mid':'death'];if(out.t!=='wide'&&out.t!=='noball'){ps.r+=out.rn||0;if(out.t==='wicket')ps.w++;}
```

- [ ] **Step 4: Reset per-over state when over ends**

In `playB()`, inside the `if(ms.obl>=6)` block (where the over ends), add:

```javascript
ms.boundaryCount=0;ms.currentOverBalls=[];
// Update phase overs
var prevPhase=getPhase(ms.ov-1);ms.phaseStats[prevPhase==='pp'?'pp':prevPhase==='mid'?'mid':'death'].o++;
```

- [ ] **Step 5: Add `tacticalPause` to play loop guards**

In `playB()`, add `ms.tacticalPause` to the early return check at the top:
```javascript
if(ms.done||ms.ibrk||ms.needBowlPick||ms.needBatPick||ms.needDRS||ms.tacticalPause)return null;
```

In `ui.js`, update `poo()` loop condition:
```javascript
while(!ms.done&&!ms.ibrk&&!ms.needBowlPick&&!ms.needBatPick&&!ms.needDRS&&!ms.tacticalPause&&ms.ov===so)
```

In `ui.js`, update `sri()` loop condition:
```javascript
while(!ms.done&&!ms.ibrk&&!ms.needBatPick&&!ms.needDRS&&!ms.tacticalPause)
```

- [ ] **Step 6: Validate syntax**

Run: `cat js/data.js js/engine.js js/ui.js > /tmp/test.js && node --check /tmp/test.js`

- [ ] **Step 7: Commit**

```bash
git add js/engine.js js/ui.js
git commit -m "feat: add match state tracking - momentum, streaks, phase stats, temp modifiers"
```

---

### Task 4: Build commentary engine (Layer 1 - Ball descriptions)

**Files:**
- Modify: `js/data.js` — Add `COM2` template object
- Modify: `js/engine.js` — Replace `getCom()` with `generateCommentary()`

- [ ] **Step 1: Add `COM2` commentary templates to data.js**

Add after the existing `COM` object (line 53) in data.js. This is a large block of structured templates. Each template is `{text, bt, phase, agg}`:

```javascript
const COM2={
dot:[
{text:'Back of a length, defended off the back foot',bt:['pace','medium'],phase:['any'],agg:[0,100]},
{text:'Bouncer! Ducked under safely',bt:['pace'],phase:['any'],agg:[0,100]},
{text:'Tight line on off stump, left alone',bt:['pace','medium'],phase:['any'],agg:[0,60]},
{text:'Good length, pushed back down the pitch',bt:['any'],phase:['any'],agg:[0,100]},
{text:'Angling across, beaten outside off',bt:['pace'],phase:['any'],agg:[0,100]},
{text:'Quick delivery, defended solidly',bt:['pace'],phase:['any'],agg:[0,100]},
{text:'Tossed up, blocked back to the bowler',bt:['spin'],phase:['any'],agg:[0,100]},
{text:'Turn and bounce, beaten outside off',bt:['spin'],phase:['any'],agg:[0,100]},
{text:'Pushed to mid-on, called through but sent back',bt:['any'],phase:['any'],agg:[0,100]},
{text:'Arm ball, played off the back foot to point',bt:['spin'],phase:['any'],agg:[0,100]},
{text:'Slower ball, completely deceived but misses the stumps',bt:['pace','medium'],phase:['death'],agg:[0,100]},
{text:'Good yorker, dug out to point',bt:['pace'],phase:['death'],agg:[0,100]},
{text:'Short of a length, watchfully defended',bt:['any'],phase:['mid'],agg:[0,50]},
{text:'Tight over the wicket, no room to work with',bt:['any'],phase:['any'],agg:[0,100]},
{text:'In the channel, left alone wisely',bt:['pace'],phase:['any'],agg:[0,50]},
{text:'Loopy delivery, smothered on the front foot',bt:['spin'],phase:['any'],agg:[0,100]},
{text:'Nips back in, rapped on the pad but not out',bt:['pace','medium'],phase:['any'],agg:[0,100]},
{text:'Full and straight, jammed out to the off side',bt:['any'],phase:['death'],agg:[50,100]},
{text:'Dragged short, pulled but finds the fielder',bt:['any'],phase:['any'],agg:[50,100]},
{text:'Good length on middle, no room to free the arms',bt:['any'],phase:['any'],agg:[0,100]}
],
single:[
{text:'Worked off the pads to square leg, easy single',bt:['any'],phase:['any'],agg:[0,100]},
{text:'Dabbed to third man, quick single taken',bt:['pace'],phase:['any'],agg:[0,100]},
{text:'Pushed into the off side, they scamper through for one',bt:['any'],phase:['any'],agg:[0,100]},
{text:'Tapped to mid-on, rotates the strike',bt:['any'],phase:['any'],agg:[0,100]},
{text:'Nudged off the hip, single to fine leg',bt:['any'],phase:['any'],agg:[0,100]},
{text:'Clipped to midwicket, easy one',bt:['any'],phase:['any'],agg:[0,100]},
{text:'Driven to cover, quick call and they cross',bt:['any'],phase:['any'],agg:[0,100]},
{text:'Guided to point, sharp single',bt:['any'],phase:['any'],agg:[30,100]},
{text:'Flicked off the toes to square leg, one run',bt:['pace','medium'],phase:['any'],agg:[0,100]},
{text:'Swept to fine leg, comfortable single',bt:['spin'],phase:['any'],agg:[0,100]},
{text:'Squeezed out to point, crucial single under pressure',bt:['any'],phase:['death'],agg:[0,100]},
{text:'Punched off the back foot, finds the gap for one',bt:['pace'],phase:['any'],agg:[0,100]},
{text:'Mistimed but placed well enough, single taken',bt:['any'],phase:['any'],agg:[0,100]},
{text:'Inside edge, rolls to fine leg, one run',bt:['any'],phase:['any'],agg:[0,100]},
{text:'Turned to leg, good running gets them through',bt:['spin'],phase:['any'],agg:[0,100]}
],
double:[
{text:'DRIVEN wide of mid-off, good running! Two',bt:['any'],phase:['any'],agg:[0,100]},
{text:'Pulled to deep midwicket, comes back for the second',bt:['pace'],phase:['any'],agg:[40,100]},
{text:'Placed into the gap at cover, hustled back for two',bt:['any'],phase:['any'],agg:[0,100]},
{text:'Cut past point, fielder chases, two taken',bt:['any'],phase:['any'],agg:[30,100]},
{text:'Flicked to deep square leg, they push for two',bt:['any'],phase:['any'],agg:[0,100]},
{text:'Swept wide of fine leg, easy two',bt:['spin'],phase:['any'],agg:[0,100]},
{text:'Punched through extra cover, smart running for two',bt:['any'],phase:['mid','death'],agg:[0,100]},
{text:'Clipped to the deep, comfortable two',bt:['any'],phase:['any'],agg:[0,100]},
{text:'Down the ground, long-on fumbles, they come back for two',bt:['any'],phase:['any'],agg:[0,100]},
{text:'Off the back foot past cover, two more',bt:['pace'],phase:['any'],agg:[0,100]},
{text:'Lofted but not timed, lands safely, two runs',bt:['spin'],phase:['any'],agg:[40,100]},
{text:'Wide delivery, slashed to deep point, two taken',bt:['pace'],phase:['any'],agg:[0,100]}
],
triple:[
{text:'Driven to the deep, misfield! They scramble three',bt:['any'],phase:['any'],agg:[0,100]},
{text:'Excellent running between the wickets! Three taken',bt:['any'],phase:['any'],agg:[0,100]}
],
four:[
{text:'FOUR! Short and wide, cut hard past point!',bt:['pace','medium'],phase:['any'],agg:[0,100]},
{text:'FOUR! Overpitched, driven through the covers!',bt:['any'],phase:['any'],agg:[0,100]},
{text:'FOUR! Glanced fine off the pads, races to the fence!',bt:['pace'],phase:['any'],agg:[0,100]},
{text:'FOUR! Pulled with authority, no chance for deep midwicket!',bt:['pace'],phase:['any'],agg:[40,100]},
{text:'FOUR! Crunched through extra cover, textbook!',bt:['any'],phase:['any'],agg:[0,100]},
{text:'FOUR! Late cut, delicate touch past the keeper!',bt:['pace'],phase:['any'],agg:[0,70]},
{text:'FOUR! Swept with authority behind square!',bt:['spin'],phase:['any'],agg:[30,100]},
{text:'FOUR! Danced down the track and lofted over mid-off!',bt:['spin'],phase:['any'],agg:[50,100]},
{text:'FOUR! Reverse swept past slip, audacious!',bt:['spin'],phase:['any'],agg:[50,100]},
{text:'FOUR! Full toss punished through midwicket!',bt:['any'],phase:['death'],agg:[0,100]},
{text:'FOUR! Slower ball spotted early, crashed through extra cover!',bt:['pace','medium'],phase:['death'],agg:[40,100]},
{text:'FOUR! Width offered, slashed over point!',bt:['pace'],phase:['pp'],agg:[0,100]},
{text:'FOUR! On the pads, helped on its way to fine leg!',bt:['any'],phase:['any'],agg:[0,100]},
{text:'FOUR! Stand and deliver! Hammered down the ground!',bt:['any'],phase:['death'],agg:[60,100]},
{text:'FOUR! Edged but safe! Races to the third man boundary!',bt:['pace'],phase:['any'],agg:[0,100]},
{text:'FOUR! Back foot punch, the gap was always there!',bt:['pace'],phase:['any'],agg:[0,80]},
{text:'FOUR! Slog sweep, gets enough on it to beat deep square!',bt:['spin'],phase:['mid','death'],agg:[50,100]},
{text:'FOUR! Flicked off the toes, perfectly placed!',bt:['any'],phase:['any'],agg:[0,100]}
],
six:[
{text:'SIX! Picked up from outside off, launched over long-on!',bt:['pace'],phase:['any'],agg:[50,100]},
{text:'SIX! Short ball, swiveled and pulled over midwicket! Massive!',bt:['pace'],phase:['any'],agg:[50,100]},
{text:'SIX! Down the track, lifted clean over the sightscreen!',bt:['spin'],phase:['any'],agg:[50,100]},
{text:'SIX! Slog sweep, that has gone miles into the stands!',bt:['spin'],phase:['any'],agg:[50,100]},
{text:'SIX! Slot ball, dispatched into the stands! No mercy!',bt:['any'],phase:['death'],agg:[60,100]},
{text:'SIX! Full toss, helped over fine leg!',bt:['any'],phase:['death'],agg:[40,100]},
{text:'SIX! That has gone 90 meters! What a strike!',bt:['any'],phase:['any'],agg:[60,100]},
{text:'SIX! Against the run of play! That could shift the momentum!',bt:['any'],phase:['any'],agg:[0,100]},
{text:'SIX! Steps out and launches it downtown!',bt:['spin'],phase:['mid','death'],agg:[50,100]},
{text:'SIX! Short and punished! Pulled over cow corner!',bt:['pace'],phase:['any'],agg:[50,100]},
{text:'SIX! Incredible power! Over long-off like a tracer bullet!',bt:['any'],phase:['death'],agg:[70,100]},
{text:'SIX! Deposited into the second tier! The fans go wild!',bt:['any'],phase:['any'],agg:[60,100]},
{text:'SIX! Lofted inside-out over extra cover! Class!',bt:['spin'],phase:['any'],agg:[40,100]},
{text:'SIX! Upper cut over third man! Outrageous!',bt:['pace'],phase:['any'],agg:[50,100]},
{text:'SIX! On one knee, scooped over fine leg!',bt:['pace'],phase:['any'],agg:[50,100]},
{text:'SIX! Charges and clears long-on with ease!',bt:['spin'],phase:['mid'],agg:[50,100]},
{text:'SIX! Brute force! That has disappeared into the night!',bt:['any'],phase:['death'],agg:[70,100]},
{text:'SIX! Back foot, over midwicket, absolutely clobbered!',bt:['pace','medium'],phase:['any'],agg:[50,100]}
],
wicket:[
{text:'OUT! Bowled him! Clean through the gate!',bt:['pace','medium'],phase:['any'],agg:[0,100]},
{text:'OUT! Off stump cartwheeling! What a delivery!',bt:['pace'],phase:['any'],agg:[0,100]},
{text:'OUT! Played all around it, the stumps are in a mess!',bt:['any'],phase:['any'],agg:[60,100]},
{text:'OUT! Edged and taken at slip! The cordon strikes!',bt:['pace'],phase:['any'],agg:[0,60]},
{text:'OUT! Skied it! Simple catch at mid-off!',bt:['any'],phase:['any'],agg:[50,100]},
{text:'OUT! Caught at deep midwicket, went for one too many!',bt:['any'],phase:['mid','death'],agg:[50,100]},
{text:'OUT! Trapped in front! Plumb LBW!',bt:['any'],phase:['any'],agg:[0,100]},
{text:'OUT! Nipping back in, struck on the pad, finger goes up!',bt:['pace','medium'],phase:['any'],agg:[0,100]},
{text:'OUT! Direct hit! Brilliant fielding in the deep!',bt:['any'],phase:['any'],agg:[0,100]},
{text:'OUT! Stumped! Charged down and missed, keeper whips the bails off!',bt:['spin'],phase:['any'],agg:[50,100]},
{text:'OUT! Top edge! Swirling catch taken at fine leg!',bt:['pace'],phase:['any'],agg:[50,100]},
{text:'OUT! Caught behind! Faint edge, keeper takes a good catch!',bt:['pace','medium'],phase:['any'],agg:[0,70]},
{text:'OUT! Holed out to long-on! Didn\'t get the distance!',bt:['any'],phase:['death'],agg:[60,100]},
{text:'OUT! Turned sharply, bat-pad catch at short leg!',bt:['spin'],phase:['any'],agg:[0,60]},
{text:'OUT! Slogged across the line, bowled middle stump!',bt:['spin'],phase:['any'],agg:[60,100]},
{text:'OUT! Dragged on! Inside edge onto the stumps!',bt:['any'],phase:['any'],agg:[0,100]},
{text:'OUT! Caught at point! Couldn\'t keep the cut down!',bt:['any'],phase:['any'],agg:[30,80]},
{text:'OUT! Spectacular catch in the deep! One-handed!',bt:['any'],phase:['any'],agg:[40,100]},
{text:'OUT! Run out by a direct hit! Hesitation between the wickets!',bt:['any'],phase:['any'],agg:[0,100]},
{text:'OUT! Leading edge, simple catch to cover!',bt:['any'],phase:['any'],agg:[40,100]}
],
wide:[
{text:'Wide ball. Sprayed down leg side',bt:['any'],phase:['any'],agg:[0,100]},
{text:'Called wide, too far outside off',bt:['any'],phase:['any'],agg:[0,100]},
{text:'Wide. Losing the line here',bt:['any'],phase:['any'],agg:[0,100]},
{text:'Wide down the leg side, pressure on the bowler',bt:['any'],phase:['death'],agg:[0,100]},
{text:'Wide! Tried the bouncer but no control',bt:['pace'],phase:['any'],agg:[0,100]},
{text:'Drifting down leg, called wide',bt:['spin'],phase:['any'],agg:[0,100]},
{text:'Wide outside off, batsman left it alone',bt:['any'],phase:['any'],agg:[0,50]},
{text:'Wide. The nerves showing now',bt:['any'],phase:['death'],agg:[0,100]}
],
noball:[
{text:'No ball! Overstepping, free hit coming up!',bt:['any'],phase:['any'],agg:[0,100]},
{text:'No ball! Front foot transgression!',bt:['any'],phase:['any'],agg:[0,100]},
{text:'No ball! Above waist height, free hit!',bt:['pace'],phase:['any'],agg:[0,100]},
{text:'No ball! Over the limit for bouncers this over!',bt:['pace'],phase:['any'],agg:[0,100]},
{text:'No ball! Called for height, dangerous delivery',bt:['pace'],phase:['any'],agg:[0,100]},
{text:'No ball! Overstepping again, discipline lapsing',bt:['any'],phase:['any'],agg:[0,100]}
]
};
```

- [ ] **Step 1b: Add plan-reactive templates to COM2**

Add to the `four` array in `COM2`:
```javascript
{text:'FOUR! The short ball plan backfires, pulled to the boundary!',bt:['pace'],phase:['any'],agg:[40,100]},
{text:'FOUR! Too full for the yorker plan, driven straight!',bt:['pace'],phase:['death'],agg:[0,100]},
{text:'FOUR! Flighted too generously, smashed over mid-off!',bt:['spin'],phase:['any'],agg:[40,100]},
{text:'FOUR! Width offered outside off, cut away easily!',bt:['any'],phase:['any'],agg:[0,100]}
```

Add to the `six` array:
```javascript
{text:'SIX! Short ball plan punished! Hooked over fine leg!',bt:['pace'],phase:['any'],agg:[50,100]},
{text:'SIX! Came down the track against the flight plan, deposited over long-on!',bt:['spin'],phase:['any'],agg:[50,100]}
```

Add to the `wicket` array:
```javascript
{text:'OUT! Short ball plan pays off! Top edged to fine leg!',bt:['pace'],phase:['any'],agg:[40,100]},
{text:'OUT! Yorker plan works! Bowled trying to dig it out!',bt:['pace'],phase:['death'],agg:[0,100]},
{text:'OUT! Flight plan pays dividends! Stumped charging down!',bt:['spin'],phase:['any'],agg:[40,100]},
{text:'OUT! The outside-off line gets the edge! Caught behind!',bt:['pace','medium'],phase:['any'],agg:[0,70]}
```

These plan-reactive templates will be selected by the commentary engine when their `bt`/`phase`/`agg` filters match. The bowling plan context makes them fire naturally when the right plan is active.

- [ ] **Step 2: Write `generateCommentary()` function (Layer 1 only)**

In `js/engine.js`, replace `getCom()` (line 202) with:

```javascript
function getBowlerType(pid){var p=gp(pid);return p&&p.bt?p.bt:'medium';}
function pickTemplate(category,bt,phase,agg,lastUsed){
  var pool=COM2[category]||COM2.dot;
  var recent=lastUsed||[];
  var valid=[];
  for(var i=0;i<pool.length;i++){
    var t=pool[i];
    if(recent.indexOf(i)>=0)continue;
    var btOk=t.bt.indexOf('any')>=0||t.bt.indexOf(bt)>=0;
    var phOk=t.phase.indexOf('any')>=0;
    if(!phOk)for(var j=0;j<t.phase.length;j++){if(t.phase[j]===phase){phOk=true;break;}}
    var aggOk=agg>=t.agg[0]&&agg<=t.agg[1];
    if(btOk&&phOk&&aggOk)valid.push(i);
  }
  if(!valid.length){valid=[];for(var i=0;i<pool.length;i++){if(recent.indexOf(i)<0)valid.push(i);}};
  if(!valid.length){for(var i=0;i<pool.length;i++)valid.push(i);};
  var pick=valid[Math.floor(Math.random()*valid.length)];
  return{text:pool[pick].text,idx:pick};
}
function generateCommentary(ms,out,bat,bowl){
  var bt=getBowlerType(ms.bwi);
  var phase=getPhase(ms.ov);
  var agg=(ms.isUserBatting&&ms.batAgg&&ms.batAgg[bat.id])?ms.batAgg[bat.id]:ms.agg;
  var category=out.t==='dot'?'dot':out.t;
  if(!ms.lastComms)ms.lastComms={};
  if(!ms.lastComms[category])ms.lastComms[category]=[];
  var result=pickTemplate(category,bt,phase,agg,ms.lastComms[category]);
  ms.lastComms[category].push(result.idx);
  if(ms.lastComms[category].length>15)ms.lastComms[category].shift();
  return'<strong>'+bowl.name+'</strong> to <strong>'+bat.name+'</strong>, '+result.text;
}
// Keep old getCom for simFullMatch AI matches
function getCom(t,bat,bowl){const tpl=COM[t]||COM.dot;return'<strong>'+bowl.name+'</strong> to <strong>'+bat.name+'</strong>, '+tpl[Math.floor(Math.random()*tpl.length)];}
```

- [ ] **Step 3: Use `generateCommentary()` in `playB()` for user matches**

In `playB()`, find where `ct=getCom(out.t,str,bw)` is called. Replace with:

```javascript
ms._commStrIdx=ms.str;var ct=ms.bat===G.teamId||ms.bowl===G.teamId?generateCommentary(ms,out,str,bw):getCom(out.t,str,bw);
```

This uses the rich commentary for user matches and fast templates for simulated AI matches.

- [ ] **Step 4: Validate syntax**

Run: `cat js/data.js js/engine.js js/ui.js > /tmp/test.js && node --check /tmp/test.js`

- [ ] **Step 5: Commit**

```bash
git add js/data.js js/engine.js
git commit -m "feat: add Layer 1 commentary engine with 120+ context-aware templates"
```

---

### Task 5: Build commentary Layers 2 and 3 (Situation + Momentum)

**Files:**
- Modify: `js/engine.js` — Extend `generateCommentary()` with situation reactions and momentum narrative

- [ ] **Step 1: Add Layer 2 situation reactions to `generateCommentary()`**

After the Layer 1 text is built in `generateCommentary()`, add Layer 2 checks. Replace the return statement with:

```javascript
  var layer2='';
  // Batting milestones — use strIdx passed from playB, not ms.str (which may have changed after wicket)
  var strIdx=ms._commStrIdx!==undefined?ms._commStrIdx:ms.str;
  var bsc=ms.sc[ms.bat].bm[strIdx];
  if(bsc&&out.t!=='wicket'){
    var prevR=bsc.r-(out.rn||0);
    if(prevR<25&&bsc.r>=25)layer2+=' Brings up a handy 25 off '+bsc.b+' balls.';
    if(prevR<50&&bsc.r>=50)layer2+=' <strong>FIFTY!</strong> '+bat.name+' raises the bat! '+bsc.r+' off '+bsc.b+' balls.';
    if(prevR<75&&bsc.r>=75)layer2+=' 75 up! Magnificent innings from '+bat.name+'!';
    if(prevR<100&&bsc.r>=100)layer2+=' <strong>CENTURY!</strong> What an innings from '+bat.name+'! The dressing room is on its feet!';
  }
  // Dot pressure
  if(ms.dotStreak===3)layer2+=' Building pressure, '+ms.dotStreak+' dots in a row.';
  else if(ms.dotStreak===5)layer2+=' Scoring completely dried up. Excellent discipline.';
  else if(ms.dotStreak===-1)layer2+=' Pressure released! That boundary was badly needed.';
  // Boundary streaks
  if(ms.boundaryCount===3)layer2+=' Three boundaries already this over! Taking '+bowl.name+' apart!';
  if(ms.sixStreak===2)layer2+=' Back-to-back sixes! In the zone!';
  // Partnership milestones (use existing ms.pship) — threshold crossing
  if(ms.pship&&out.t!=='wicket'&&out.rn>0){var prevPship=ms.pship.r-(out.rn||0);if((prevPship<25&&ms.pship.r>=25)||(prevPship<50&&ms.pship.r>=50)||(prevPship<75&&ms.pship.r>=75)||(prevPship<100&&ms.pship.r>=100))layer2+=' Partnership worth '+ms.pship.r+' now. These two are well set.';}
  if(out.t==='wicket'&&ms.pship&&ms.lastPship&&ms.lastPship.r>=20)layer2+=' Huge breakthrough! That stand was worth '+ms.lastPship.r+'.';
  // Chase tracking (2nd innings)
  if(ms.inn===2&&ms.tgt){
    var need=ms.tgt-ms.rn;var maxOv=ms.rain&&ms.rain.revisedOvers?ms.rain.revisedOvers:20;
    var ballsLeft=Math.max(1,(maxOv-ms.ov)*6-ms.obl);
    if(ballsLeft<=6)layer2+=' '+need+' off the final over. Everything on the line.';
    else if(ballsLeft<=12)layer2+=' This is it. '+need+' from '+ballsLeft+' balls.';
    else if(ballsLeft<=30&&need>0)layer2+=' Need '+need+' from '+ballsLeft+' balls. Game on.';
  }
  // Bowling milestones
  var bwsc=ms.sc[ms.bat].bw.find(function(b){return b.id===ms.bwi;});
  if(bwsc&&out.t==='wicket'){
    if(bwsc.w===3)layer2+=' Three wickets for '+bowl.name+' now!';
    if(bwsc.w===5)layer2+=' <strong>FIVE-FOR!</strong> Extraordinary bowling from '+bowl.name+'!';
  }
  // Collapse detection
  if(ms.recentWicketBalls.length>=3&&out.t==='wicket'){
    var inWindow=ms.recentWicketBalls.filter(function(b){return ms.totalBalls-b<=12;}).length;
    if(inWindow>=3)layer2+=' Three wickets in quick succession! The dressing room is tense.';
  }
  // Form commentary
  var batForm=getForm(bat.id);
  if(bsc&&bsc.r>=50&&batForm>=7)layer2=layer2.replace('raises the bat','raises the bat — in the form of his life');
  if(out.t==='wicket'&&bsc&&bsc.r<10&&batForm<=-3)layer2+=' Struggling for runs lately. Under real pressure.';
```

- [ ] **Step 2: Add Layer 3 momentum narrative**

Continue in `generateCommentary()`, after Layer 2:

```javascript
  var layer3='';
  // Momentum triggers
  if(ms.momentum>50&&ms.momentum-((out.t==='six')?15:(out.t==='four')?8:0)<=50)
    layer3+=' Complete domination from '+gt(ms.bat).short+' in this phase!';
  if(ms.momentum<-50&&ms.momentum+(out.t==='wicket'?25:0)>=-50)
    layer3+=' '+gt(ms.bowl).short+' have wrestled back control!';
  // Phase summaries — check if this is the last ball of a key over (obl===5 means 6th ball, about to end)
  if(ms.obl===5){
    if(ms.ov===5){var pp=ms.phaseStats.pp;var rr6=(pp.r/6).toFixed(1);layer3+=' Powerplay done: '+gt(ms.bat).short+' '+(pp.r+(out.rn||0))+'/'+pp.w+' (RR: '+rr6+').';}
    if(ms.ov===9){layer3+=' Halfway: '+gt(ms.bat).short+' '+ms.rn+'/'+ms.wk+'.';}
    if(ms.ov===14){layer3+=' Death overs approaching. '+ms.rn+'/'+ms.wk+'.';}
  }
  // Big over alert (fires on first ball of new over, looking at previous over summary)
  if(ms.obl===0&&ms.overSummary&&ms.overSummary.runs>=20)
    layer3+=' Last over went for '+ms.overSummary.runs+'! Carnage!';

  return'<strong>'+bowl.name+'</strong> to <strong>'+bat.name+'</strong>, '+result.text+layer2+layer3;
```

- [ ] **Step 3: Validate syntax**

Run: `cat js/data.js js/engine.js js/ui.js > /tmp/test.js && node --check /tmp/test.js`

- [ ] **Step 4: Commit**

```bash
git add js/engine.js
git commit -m "feat: add commentary Layers 2+3 - milestones, pressure, chase, momentum"
```

---

### Task 6: Implement bowling plans

**Files:**
- Modify: `js/engine.js` — Add plan modifiers to `simBall()`
- Modify: `js/ui.js` — Add plan selector to bowler picker

- [ ] **Step 1: Add bowling plan modifiers to `simBall()`**

In `simBall()` (engine.js line 170), after the existing field/pitch modifiers block and before the probability calculation, add:

```javascript
  // Bowling plan modifiers
  if(ms&&ms.bowlPlan&&ms.bowlPlan!=='stump'){
    var bwSkill=bowl.bowl/100;var planScale=0.5+bwSkill/2;var riskScale=1.5-bwSkill/2;
    var bowlBt=bowl.bt||'medium';
    if(ms.bowlPlan==='full'){wkMod*=1+(0.15*planScale);dotMod*=1+(0.10*planScale);fourMod*=1+(0.15*riskScale);}
    else if(ms.bowlPlan==='short'&&(bowlBt==='pace'||bowlBt==='medium')){dotMod*=1+(0.20*planScale);wkMod*=1+(0.10*planScale);sixMod*=1+(0.20*riskScale);}
    else if(ms.bowlPlan==='outside'){dotMod*=1+(0.15*planScale);wkMod*=1+(0.10*planScale);}
    else if(ms.bowlPlan==='yorker'){dotMod*=1+(0.20*planScale*(phase==='death'?2:1));wkMod*=1+(0.10*planScale);fourMod*=1+(0.25*riskScale);}
    else if(ms.bowlPlan==='flight'&&bowlBt==='spin'){wkMod*=1+(0.15*planScale);sixMod*=1+(0.20*riskScale);}
    // Field-plan combos
    if(ms.field==='slip_cordon'&&ms.bowlPlan==='outside')wkMod*=1.15;
    if(ms.field==='attacking'&&ms.bowlPlan==='short')wkMod*=1.10;
    if(ms.field==='spread'&&ms.bowlPlan==='yorker')fourMod*=0.85;
    if(ms.field==='defensive'&&ms.bowlPlan==='full')dotMod*=1.10;
    if(ms.field==='attacking'&&ms.bowlPlan==='flight')wkMod*=1.12;
  }
```

- [ ] **Step 2: Add plan selector UI to bowler picker**

In `ui.js`, find the bowler picker section in `rMatch()` (where `ms.needBowlPick` is checked, around line 81). After the bowler list and before the closing `</div>`, add a plan selector:

```javascript
// Add after the bpk-list div, before closing the bowler picker section
var planOpts=['stump','full','short','outside','yorker','flight'];
var planLabels={stump:'Stump to Stump',full:'Full & Straight',short:'Short & Hostile',outside:'Wide Outside Off',yorker:'Yorker Length',flight:'Flight & Spin'};
var planDescs={stump:'Balanced, safe',full:'Target stumps, risk drives',short:'Bouncers, pace only',outside:'Tempt the edge',yorker:'Death specialist',flight:'Spin only, stumping chance'};
var planSel='<div class="bowling-plan-selector" style="margin-top:0.75rem"><div style="font-family:Sora,sans-serif;font-weight:700;font-size:0.8rem;margin-bottom:0.4rem">🎯 Bowling Plan</div><div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:0.3rem">'+planOpts.map(function(p){return'<div class="plan-option'+(ms.bowlPlan===p?' active':'')+'" onclick="G.matchState.bowlPlan=\''+p+'\';render()" style="padding:0.4rem;border-radius:8px;border:1px solid '+(ms.bowlPlan===p?'rgba(0,229,155,0.3)':'var(--bd)')+';background:'+(ms.bowlPlan===p?'rgba(0,229,155,0.06)':'var(--glass)')+';cursor:pointer;text-align:center;font-size:0.68rem"><div style="font-weight:700;color:'+(ms.bowlPlan===p?'var(--g)':'var(--t)')+'">'+planLabels[p]+'</div><div style="color:var(--t3);font-size:0.58rem;margin-top:0.1rem">'+planDescs[p]+'</div></div>';}).join('')+'</div></div>';
```

Then include `planSel` in the bowler picker HTML output (append before the final `rComm(ms)`).

- [ ] **Step 3: Add matchup hints to bowler picker**

In the bowler picker rendering, add a hint line for each bowler. In the `.bpk-item` rendering, after the overs span, add:

```javascript
var hint=getMatchupHint(ms,b.id);
// Add to each bpk-item: +(hint?'<div class="matchup-hint" style="font-size:0.58rem;color:var(--t3);font-style:italic;width:100%;margin-top:0.15rem">'+hint+'</div>':'')
```

And add the `getMatchupHint` function to engine.js:

```javascript
function getMatchupHint(ms,bowlerId){
  if(!ms||!ms.sc||!ms.sc[ms.bat])return'';
  var strBm=ms.sc[ms.bat].bm[ms.str];if(!strBm)return'';
  var bw=gp(bowlerId);if(!bw)return'';
  var bt=bw.bt||'medium';var isSpin=bt==='spin';
  var key=isSpin?'batVsSpin':'batVsPace';
  var vs=ms[key]&&ms[key][strBm.id];
  if(vs&&vs.balls>=3){var sr=Math.round(vs.runs/vs.balls*100);return strBm.n+': '+vs.runs+'('+vs.balls+') vs '+(isSpin?'spin':'pace')+' SR:'+sr;}
  if(strBm.b<5)return'New batsman, only '+strBm.b+' balls faced. Attack early?';
  if(strBm.r>30)return strBm.n+' on '+strBm.r+'('+strBm.b+'), well set.';
  return'';
}
```

- [ ] **Step 4: Add over summary generation**

In `playB()`, inside the `if(ms.obl>=6)` block, after the existing over-end logic, add:

```javascript
// Generate over summary
var prevOverBalls=ms.currentOverBalls.slice();
if(prevOverBalls.length){var ovRuns=0,ovWkts=0;prevOverBalls.forEach(function(b){ovRuns+=b.rn;if(b.tp==='wicket')ovWkts++;});
var bowlName=bw?bw.name:'Bowler';var planLabel={stump:'Stump to Stump',full:'Full & Straight',short:'Short & Hostile',outside:'Wide Outside Off',yorker:'Yorker Length',flight:'Flight & Spin'}[ms.bowlPlan]||'';
var assess=ovWkts>0&&ovRuns<8?'Plan worked.':ovWkts===0&&ovRuns>12?'Expensive over.':ovWkts>0&&ovRuns>=10?'Mixed bag.':ovRuns<6?'Disciplined.':'Decent over.';
ms.overSummary={runs:ovRuns,wkts:ovWkts};
ms.comm.unshift({o:'Over '+(ms.ov),r:'📊',t:'<strong>Over '+(ms.ov)+' | '+bowlName+' | '+planLabel+' | '+ovWkts+'-'+ovRuns+'</strong> '+assess,tp:'oversummary'});}
```

- [ ] **Step 5: Add CSS for bowling plan selector and over summary**

In `index.html`, before `</style>`, add:

```css
.plan-option{transition:all 0.2s}.plan-option:hover{border-color:rgba(255,255,255,0.12)!important;background:rgba(255,255,255,0.03)!important}
.plan-option.active{border-color:rgba(0,229,155,0.3)!important;background:rgba(0,229,155,0.06)!important}
.matchup-hint{font-size:0.58rem;color:var(--t3);font-style:italic}
```

- [ ] **Step 6: Validate syntax**

Run: `cat js/data.js js/engine.js js/ui.js > /tmp/test.js && node --check /tmp/test.js`

- [ ] **Step 7: Commit**

```bash
git add js/data.js js/engine.js js/ui.js index.html
git commit -m "feat: add bowling plans, matchup hints, field-plan combos, over summaries"
```

---

### Task 7: Implement batting tactics

**Files:**
- Modify: `js/ui.js` — Phase approach UI, target/respect bowler, running style
- Modify: `js/engine.js` — Apply batting tactical modifiers in `playB()`

- [ ] **Step 1: Add phase approach setter UI**

In `ui.js`, in the innings break section (`ms.ibrk` check in rMatch), when user's team is about to bat (2nd innings), add a phase approach selector before the "Start 2nd Innings" button. Also add it in the pre-match screen when user bats first.

Add a new render function:

```javascript
function rPhaseApproach(ms){
  var pa=ms.phaseApproach||{pp:'default',mid:'default',death:'default'};
  var phases=[{key:'pp',label:'Powerplay (1-6)',opts:[{v:'aggressive',l:'🔥 Aggressive',d:'Go hard for boundaries'},{v:'steady',l:'🛡️ Steady',d:'Build a platform'},{v:'default',l:'⚙️ Manual',d:'Use aggression sliders'}]},
  {key:'mid',label:'Middle (7-15)',opts:[{v:'accumulate',l:'🔄 Accumulate',d:'Rotate strike safely'},{v:'accelerate',l:'⚡ Accelerate',d:'Push the run rate'},{v:'default',l:'⚙️ Manual',d:'Use aggression sliders'}]},
  {key:'death',label:'Death (16-20)',opts:[{v:'allout',l:'🔥 All Out Attack',d:'Swing at everything'},{v:'controlled',l:'⚔️ Controlled',d:'Pick your balls'},{v:'default',l:'⚙️ Manual',d:'Use aggression sliders'}]}];
  return'<div class="c" style="margin-top:0.75rem"><div class="ch"><span class="ct">📋 Batting Approach</span></div>'+phases.map(function(ph){return'<div style="margin-bottom:0.5rem"><div style="font-size:0.72rem;font-weight:700;color:var(--t2);margin-bottom:0.25rem">'+ph.label+'</div><div style="display:flex;gap:0.3rem;flex-wrap:wrap">'+ph.opts.map(function(o){var sel=pa[ph.key]===o.v;return'<div style="flex:1;min-width:80px;padding:0.35rem 0.5rem;border-radius:8px;border:1px solid '+(sel?'rgba(0,229,155,0.3)':'var(--bd)')+';background:'+(sel?'rgba(0,229,155,0.06)':'var(--glass)')+';cursor:pointer;text-align:center" onclick="if(!G.matchState.phaseApproach)G.matchState.phaseApproach={pp:\'default\',mid:\'default\',death:\'default\'};G.matchState.phaseApproach.'+ph.key+'=\''+o.v+'\';render()"><div style="font-size:0.68rem;font-weight:700;color:'+(sel?'var(--g)':'var(--t)')+'">'+o.l+'</div><div style="font-size:0.55rem;color:var(--t3)">'+o.d+'</div></div>';}).join('')+'</div></div>';}).join('')+'</div>';
}
```

- [ ] **Step 2: Add batting target/respect bowler toggles**

In the match screen, when user is batting (the `match-left` column), add a small section below the aggression sliders for target/respect bowler. Add to the match view rendering:

```javascript
function rBatTactics(ms){
  if(ms.bat!==G.teamId)return'';
  var bwList=ms.sc[ms.bat].bw.filter(function(b){return b.o>0||b.b>0;});
  if(!bwList.length)return'';
  var runStyle=ms.runningStyle||'safe';
  return'<div class="c cs" style="margin-bottom:0.5rem"><div style="font-size:0.72rem;font-weight:700;margin-bottom:0.3rem">⚔️ Tactics</div><div style="display:flex;gap:0.3rem;margin-bottom:0.3rem;flex-wrap:wrap">'+bwList.slice(0,5).map(function(b){var isTgt=ms.targetBowler===b.id;var isRsp=ms.respectBowler===b.id;return'<div style="padding:0.2rem 0.4rem;border-radius:6px;font-size:0.6rem;border:1px solid '+(isTgt?'rgba(255,77,106,0.3)':isRsp?'rgba(61,139,253,0.3)':'var(--bd)')+';background:'+(isTgt?'rgba(255,77,106,0.06)':isRsp?'rgba(61,139,253,0.06)':'transparent')+';cursor:pointer" onclick="var ms=G.matchState;if(ms.targetBowler===\''+b.id+'\')ms.targetBowler=null;else if(ms.respectBowler===\''+b.id+'\')ms.respectBowler=null;else if(!ms.targetBowler)ms.targetBowler=\''+b.id+'\';else ms.respectBowler=\''+b.id+'\';render()"><span style="font-weight:700;color:'+(isTgt?'var(--r)':isRsp?'var(--b)':'var(--t)')+'">'+b.n.split(\' \').pop()+'</span> <span style="color:var(--t3)">'+b.o+'-'+b.w+'-'+b.r+'</span>'+(isTgt?' 🎯':'')+(isRsp?' 🛡️':'')+'</div>';}).join('')+'</div><div style="display:flex;gap:0.3rem;font-size:0.6rem"><span style="color:var(--t3)">🏃 Running:</span><span style="cursor:pointer;padding:0.15rem 0.35rem;border-radius:5px;border:1px solid '+(runStyle==='safe'?'rgba(0,229,155,0.2)':'var(--bd)')+';color:'+(runStyle==='safe'?'var(--g)':'var(--t3)')+'" onclick="G.matchState.runningStyle=\'safe\';render()">Safe</span><span style="cursor:pointer;padding:0.15rem 0.35rem;border-radius:5px;border:1px solid '+(runStyle==='aggressive'?'rgba(255,77,106,0.2)':'var(--bd)')+';color:'+(runStyle==='aggressive'?'var(--r)':'var(--t3)')+'" onclick="G.matchState.runningStyle=\'aggressive\';render()">Push</span></div></div>';
}
```

- [ ] **Step 3: Apply batting tactics in `playB()`**

In `playB()`, before calling `simBall()`, apply target/respect bowler and running style modifiers:

```javascript
// Target/respect bowler aggression modifier
if(ms.isUserBatting){
  if(ms.targetBowler&&ms.bwi===ms.targetBowler)strAgg=Math.min(100,strAgg+15);
  if(ms.respectBowler&&ms.bwi===ms.respectBowler)strAgg=Math.max(10,strAgg-15);
}
```

Note: Aggressive running logic is handled in Task 8 Step 1 (match events), not here.

Apply phase approach in `sri()` and `poo()`:
```javascript
// In sri() and poo(), before playB(ms), when user is batting:
if(ms.bat===G.teamId&&ms.phaseApproach){
  var phase=getPhase(ms.ov);var pk=phase==='pp'?'pp':phase==='mid'?'mid':'death';
  var appr=ms.phaseApproach[pk];
  if(appr==='aggressive'||appr==='allout')ms.agg=65+Math.floor(Math.random()*20);
  else if(appr==='steady'||appr==='accumulate')ms.agg=35+Math.floor(Math.random()*20);
  else if(appr==='accelerate'||appr==='controlled')ms.agg=55+Math.floor(Math.random()*20);
}
```

- [ ] **Step 3b: Add aerial intent modifier**

In `simBall()`, after the bowling plan modifiers and before the probability calculation, add:

```javascript
// Aerial intent against defensive fields
if(ms&&ms.aerialIntent&&(ms.field==='spread'||ms.field==='defensive')){sixMod*=1.15;wkMod*=1.10;}
```

In `playB()`, when opponent changes field to spread/defensive and user is batting, set a flag to prompt. Add after `aiSetField(ms)` is called:

```javascript
// Prompt aerial intent when opponent goes defensive
if(ms.isUserBatting&&!ms.aerialIntent&&(ms.field==='spread'||ms.field==='defensive')&&!ms._aerialPrompted){
  ms._aerialPrompted=true;
  ms.comm.unshift({o:ms.ov+'.'+ms.obl,r:'📋',t:'Opponent has set a '+ms.field+' field. <strong>Rotate strike or go aerial?</strong> (Set in batting tactics panel)',tp:'info'});
}
```

Add the aerial toggle to `rBatTactics()` output, after the running style toggle:

```javascript
+'<span style="cursor:pointer;padding:0.15rem 0.35rem;border-radius:5px;border:1px solid '+(ms.aerialIntent?'rgba(255,176,32,0.2)':'var(--bd)')+';color:'+(ms.aerialIntent?'var(--o)':'var(--t3)')+'" onclick="G.matchState.aerialIntent=!G.matchState.aerialIntent;render()">'+( ms.aerialIntent?'🎯 Aerial':'🔄 Rotate')+'</span>'
```

- [ ] **Step 4: Wire batting tactics into the match screen render**

In the match view (rMatch, the normal play view section), add `rBatTactics(ms)` call in the `match-left` div, after the aggression sliders and before `rCrease(ms)`.

Add `rPhaseApproach(ms)` call in the innings break screen (when user's team bats next) and in the pre-match confirmation screen.

- [ ] **Step 5: Validate syntax**

Run: `cat js/data.js js/engine.js js/ui.js > /tmp/test.js && node --check /tmp/test.js`

- [ ] **Step 6: Commit**

```bash
git add js/engine.js js/ui.js
git commit -m "feat: add batting tactics - phase approach, target/respect bowler, running style"
```

---

### Task 8: Implement match events

**Files:**
- Modify: `js/engine.js` — Dropped catches, close calls, injuries, sledging, collapse

- [ ] **Step 1: Add dropped catches and close calls to `playB()`**

In `playB()`, AFTER `simBall()` is called but BEFORE the `if(out.t==='wide')...else if(out.t==='wicket')...else{...}` branching block, add event checks that can modify `out`:

```javascript
// === MATCH EVENTS (modify out BEFORE the result processing branches) ===
// Dropped catch: 12% of wickets become dots
if(out.t==='wicket'&&Math.random()<0.12){
  out={t:'dot',rn:0,p:0};
  ms.droppedCatches.push({batId:sc.bm[ms.str].id,runs:sc.bm[ms.str].r,over:ms.ov+'.'+ms.obl});
  ct='<strong>DROPPED!</strong> Put down in the field! <strong>'+str.name+'</strong> survives on '+sc.bm[ms.str].r+'!';
  ms.momentum=Math.min(100,ms.momentum+20);
}
// Close call: 8% of remaining wickets become dots + optional DRS trigger
else if(out.t==='wicket'&&Math.random()<0.08){
  out={t:'dot',rn:0,p:0};
  ct='<strong>BIG APPEAL!</strong> The umpire says NOT OUT. Looked very close! <strong>'+str.name+'</strong> survives!';
  ms.momentum=Math.min(100,ms.momentum+10);
  // If user is bowling and has DRS, trigger review opportunity
  if(ms.bowl===G.teamId&&ms.drs&&ms.drs[G.teamId]>0){
    ms.needDRS=true;
    ms.lastWkt={strIdx:ms.str,nsIdx:ms.ns,bscIdx:ms.str,bwId:bw.id,ho:'close call',batName:str.name,bowlName:bw.name,dismissal:'Close call - umpire gave not out'};
  }
}
// Aggressive running: convert some dots to singles, with run-out risk
if(ms.runningStyle==='aggressive'&&out.t==='dot'&&!ms.droppedCatches.find(function(d){return d.over===ms.ov+'.'+ms.obl;})){
  if(Math.random()<0.03){out={t:'wicket',rn:0,p:0};ct='<strong>RUN OUT!</strong> Risky running and a direct hit! <strong>'+str.name+'</strong> has to go!';}
  else if(Math.random()<0.12){out={t:'single',rn:1,p:0};ct+=' Quick running! They\'ve turned it into a single.';}
}
// === END MATCH EVENTS ===
```

This placement ensures `out` is finalized before the existing processing branches read it. The commentary `ct` is also regenerated for events, overriding the template-based commentary.

Note: The aggressive running check was previously in Task 7 Step 3. It is moved here instead. Remove the aggressive running code from Task 7 Step 3.

- [ ] **Step 3: Add bowler injury event**

In `playB()`, at the end of each ball (before the comm unshift), add:

```javascript
// Bowler injury check
var bwP=gp(ms.bwi);if(bwP&&bwP.bt==='pace'&&ms.ov>=12){
  var bwOv=ms.sc[ms.bat].bw.find(function(b){return b.id===ms.bwi;});
  if(bwOv&&bwOv.o>=3&&Math.random()<0.02&&ms.injuredBowlers.indexOf(ms.bwi)<0){
    ms.injuredBowlers.push(ms.bwi);
    ms.comm.unshift({o:ms.ov+'.'+ms.obl,r:'🏥',t:'<strong>INJURY!</strong> '+bwP.name+' has pulled up! Off the field.',tp:'info'});
  }
}
```

Update `getAvailBowlers()` to filter out injured bowlers:
```javascript
// In getAvailBowlers, add filter: .filter(function(b){return ms.injuredBowlers.indexOf(b.id)<0;})
```

- [ ] **Step 4: Add sledging events**

In `playB()`, before `simBall()` is called, add:

```javascript
// Sledging check
if(str.bat>=75&&bw.bowl>=75&&Math.random()<0.05&&!ms.tempModifiers.find(function(m){return m.playerId===str.id||m.playerId===bw.id;})){
  var bothFired=Math.random()<0.5;
  ms.tempModifiers.push({playerId:str.id,modifier:bothFired?5:-5,ballsRemaining:6});
  ms.tempModifiers.push({playerId:bw.id,modifier:bothFired?5:5,ballsRemaining:6});
  ms.comm.unshift({o:ms.ov+'.'+ms.obl,r:'🗣️',t:'<strong>Words exchanged!</strong> Heated moment between <strong>'+str.name+'</strong> and <strong>'+bw.name+'</strong>!',tp:'info'});
}
// Apply temp modifiers to form
var strTempMod=ms.tempModifiers.find(function(m){return m.playerId===str.id;});
var bwTempMod=ms.tempModifiers.find(function(m){return m.playerId===bw.id;});
if(strTempMod)strAgg+=strTempMod.modifier;
```

- [ ] **Step 5: Add collapse pressure**

In `playB()`, after the wicket handling, check for collapse:

```javascript
// Collapse check
if(out.t==='wicket'){
  var recentWkts=ms.recentWicketBalls.filter(function(b){return ms.totalBalls-b<=12;}).length;
  if(recentWkts>=3&&ms.collapseTimer===0){
    var capId2=G.captains[ms.bat];var capType=capId2?getCaptainType(capId2):'aggressive';
    ms.collapseTimer=12;
    if(capType==='calm')ms.collapseTimer=6;// reduced effect
  }
}
```

In `simBall()`, apply collapse penalty:
```javascript
if(ms&&ms.collapseTimer>0){var capId=G.captains[ms.bat];var capType=capId?getCaptainType(capId):'aggressive';var pen=capType==='calm'?-1:capType==='tactical'?-2:-3;bs+=pen/200;}
```

- [ ] **Step 6: Add dropped catch narrative callback**

In `generateCommentary()`, after Layer 1, check if this batsman was previously dropped:

```javascript
// Dropped catch callback
if(ms.droppedCatches&&ms.droppedCatches.length){
  var drop=ms.droppedCatches.find(function(d){return d.batId===bat.id;});
  if(drop&&bsc&&bsc.r>=50&&bsc.r-out.rn<50)layer2+=' He was dropped on '+drop.runs+', and he\'s made them pay!';
}
```

- [ ] **Step 7: Validate syntax**

Run: `cat js/data.js js/engine.js js/ui.js > /tmp/test.js && node --check /tmp/test.js`

- [ ] **Step 8: Commit**

```bash
git add js/engine.js
git commit -m "feat: add match events - dropped catches, injuries, sledging, collapse pressure"
```

---

### Task 9: Implement captain system

**Files:**
- Modify: `js/engine.js` — Captain type derivation, DRS accuracy
- Modify: `js/ui.js` — Captain type display in squad, captain suggestions in match

- [ ] **Step 1: Add `getCaptainType()` function**

In `engine.js`, add:

```javascript
function getCaptainType(pid){var p=gp(pid);if(!p)return'calm';if(p.role==='WK')return'calm';if(p.bat>=80&&p.bowl<40)return'aggressive';if(p.bowl>=60||p.role==='AR')return'tactical';if(p.bat>=70)return'aggressive';return'calm';}
```

- [ ] **Step 2: Show captain type in squad screen**

In `ui.js`, in `rSquad()`, update the captain badge display to include type. Find where `capTag(pid)` is used and ensure it shows the captain type. Add a helper:

```javascript
function capTypeLabel(pid){var ct=getCaptainType(pid);return ct==='aggressive'?'🔥':ct==='tactical'?'🧠':'🧘';}
```

Update the captain badge in the squad table to show the type icon.

- [ ] **Step 3: Add captain suggestions during match**

In `playB()`, after each ball, check if captain should suggest something:

```javascript
// Captain suggestion
if((ms.bat===G.teamId||ms.bowl===G.teamId)&&!ms.captainSuggestion){
  var capId=G.captains[G.teamId];var capType=getCaptainType(capId);
  // After 2 consecutive boundaries conceded (when bowling)
  if(ms.bowl===G.teamId&&ms.boundaryCount>=2&&Math.random()<0.4){
    ms.captainSuggestion={text:'💬 Captain: They\'re finding gaps. Change the field?',action:'field',expiresIn:3};
  }
  // After a wicket taken (when bowling)
  if(ms.bowl===G.teamId&&out.t==='wicket'&&Math.random()<0.5){
    ms.captainSuggestion={text:'💬 Captain: Attack now while they\'re unsettled!',action:'attack',expiresIn:3};
  }
}
if(ms.captainSuggestion){ms.captainSuggestion.expiresIn--;if(ms.captainSuggestion.expiresIn<=0)ms.captainSuggestion=null;}
```

- [ ] **Step 4: Render captain suggestion bar**

In `rMatch()`, after `rMatchHeader(ms)`, add:

```javascript
var capSug=ms.captainSuggestion?'<div class="captain-suggestion" style="padding:0.4rem 0.8rem;background:rgba(255,176,32,0.06);border:1px solid rgba(255,176,32,0.12);border-radius:8px;font-size:0.72rem;color:var(--o);margin-bottom:0.5rem;display:flex;justify-content:space-between;align-items:center"><span>'+ms.captainSuggestion.text+'</span><span style="font-size:0.6rem;color:var(--t3);cursor:pointer" onclick="G.matchState.captainSuggestion=null;render()">✕</span></div>':'';
```

Include `capSug` in the match view HTML after the header.

- [ ] **Step 5: Modify DRS accuracy based on captain type**

In `drsReview()` (engine.js), replace the fixed 35% success rate with captain-adjusted rate:

```javascript
var capType=getCaptainType(G.captains[G.teamId]);
var drsChance=capType==='tactical'?0.45:capType==='calm'?0.38:0.30;
var success=Math.random()<drsChance;
```

- [ ] **Step 6: Validate syntax**

Run: `cat js/data.js js/engine.js js/ui.js > /tmp/test.js && node --check /tmp/test.js`

- [ ] **Step 7: Commit**

```bash
git add js/engine.js js/ui.js
git commit -m "feat: add captain system - types, suggestions, DRS accuracy"
```

---

### Task 10: Implement tactical pauses (between-over decisions)

**Files:**
- Modify: `js/engine.js` — Trigger tactical pauses at key moments
- Modify: `js/ui.js` — Render tactical pause overlay, handle responses
- Modify: `index.html` — CSS for tactical pause

- [ ] **Step 1: Add tactical pause triggers in `playB()`**

In `playB()`, inside the `if(ms.obl>=6)` block (at over boundaries), add:

```javascript
// Tactical pause triggers
if(ms.bat===G.teamId||ms.bowl===G.teamId){
  var isUserBowling=ms.bowl===G.teamId;
  var isUserBatting=ms.bat===G.teamId;
  // End of powerplay
  if(ms.ov===6&&!ms.tacticalPause){
    var pp=ms.phaseStats.pp;
    if(isUserBowling){ms.tacticalPause={type:'endPP_bowl',summary:gt(ms.bat).short+' '+pp.r+'/'+pp.w+' after powerplay.',options:[{label:'Stump to Stump',desc:'Safe, contain',action:{bowlPlan:'stump'}},{label:'Full & Straight',desc:'Attack the stumps',action:{bowlPlan:'full'}},{label:'Wide Outside Off',desc:'Tempt the edge',action:{bowlPlan:'outside'}}],captainRec:1,captainMsg:'Time to tighten up in the middle overs.'};}
    if(isUserBatting){ms.tacticalPause={type:'endPP_bat',summary:gt(ms.bat).short+' '+pp.r+'/'+pp.w+'. Set middle overs plan.',options:[{label:'Accumulate',desc:'Rotate, protect wickets',action:{phaseApproach:{mid:'accumulate'}}},{label:'Accelerate',desc:'Push the rate',action:{phaseApproach:{mid:'accelerate'}}},{label:'Manual',desc:'Use sliders',action:{phaseApproach:{mid:'default'}}}],captainRec:pp.w>=2?0:1,captainMsg:pp.w>=2?'We\'ve lost wickets. Let\'s rebuild.':'Good platform. Keep pushing.'};}
  }
  // Entering death overs
  if(ms.ov===15&&!ms.tacticalPause){
    if(isUserBowling){ms.tacticalPause={type:'death_bowl',summary:'Death overs. '+gt(ms.bat).short+' '+ms.rn+'/'+ms.wk+'.',options:[{label:'Yorker Length',desc:'Death specialist',action:{bowlPlan:'yorker'}},{label:'Short & Hostile',desc:'Bouncers',action:{bowlPlan:'short'}},{label:'Keep Current',desc:'Stay with '+ms.bowlPlan,action:{}}],captainRec:0,captainMsg:'Yorkers at the death. Trust the plan.'};}
    if(isUserBatting){ms.tacticalPause={type:'death_bat',summary:'Death overs. Need to accelerate.',options:[{label:'All Out Attack',desc:'Swing hard',action:{phaseApproach:{death:'allout'}}},{label:'Controlled',desc:'Pick your balls',action:{phaseApproach:{death:'controlled'}}},{label:'Manual',desc:'Use sliders',action:{phaseApproach:{death:'default'}}}],captainRec:ms.wk>=6?1:0,captainMsg:ms.wk>=6?'Wickets in hand is key.':'Time to go big!'};}
  }
  // After expensive over (18+ runs)
  if(isUserBowling&&ms.overSummary&&ms.overSummary.runs>=18&&!ms.tacticalPause){ms.tacticalPause={type:'expensive',summary:'That over went for '+ms.overSummary.runs+'! Change approach?',options:[{label:'Change Plan',desc:'Try something different',action:{bowlPlan:ms.bowlPlan==='stump'?'full':'stump'}},{label:'Stay Course',desc:'Back the current plan',action:{}}],captainRec:0,captainMsg:'Need to change something here.'};}
  // Partnership hurting
  if(isUserBowling&&ms.pship&&ms.pship.r>=50&&!ms.pausedForPartnership&&!ms.tacticalPause){ms.pausedForPartnership=true;ms.tacticalPause={type:'partnership',summary:'Partnership worth '+ms.pship.r+'. Need a breakthrough.',options:[{label:'Change Bowler',desc:'Fresh approach',action:{}},{label:'Short Ball Plan',desc:'Test the hook',action:{bowlPlan:'short'}},{label:'Spin',desc:'Try flight',action:{bowlPlan:'flight'}}],captainRec:0,captainMsg:'This partnership is hurting us. Mix it up.'};}
}
```

- [ ] **Step 2: Add tactical pause renderer in ui.js**

```javascript
function rTacticalPause(ms){
  var tp=ms.tacticalPause;if(!tp)return'';
  var capId=G.captains[G.teamId];var capP=gp(capId);var capName=capP?capP.name:'Captain';
  return'<div class="ph"><h1>⏸️ Tactical Pause</h1></div><div class="c" style="padding:1.5rem"><h2 style="font-size:1rem;margin-bottom:0.5rem">'+tp.summary+'</h2><div style="display:flex;flex-direction:column;gap:0.4rem;margin:1rem 0">'+tp.options.map(function(o,i){var rec=i===tp.captainRec;return'<div class="tactical-option" style="padding:0.65rem 0.85rem;border-radius:10px;border:1px solid '+(rec?'rgba(0,229,155,0.25)':'var(--bd)')+';background:'+(rec?'rgba(0,229,155,0.04)':'var(--glass)')+';cursor:pointer;transition:all 0.2s" onclick="applyTactical('+i+')"><div style="display:flex;justify-content:space-between;align-items:center"><span style="font-weight:700;font-size:0.85rem">'+o.label+(rec?' ✓':'')+'</span></div><div style="font-size:0.7rem;color:var(--t3);margin-top:0.15rem">'+o.desc+'</div></div>';}).join('')+'</div><div style="padding:0.5rem 0.7rem;background:rgba(255,176,32,0.04);border:1px solid rgba(255,176,32,0.1);border-radius:8px;font-size:0.72rem"><span style="color:var(--o)">💬 '+capName+':</span> <span style="color:var(--t2)">'+tp.captainMsg+'</span></div></div>';
}
function applyTactical(idx){
  var ms=G.matchState;if(!ms||!ms.tacticalPause)return;
  var action=ms.tacticalPause.options[idx].action;
  for(var key in action){
    if(key==='phaseApproach'){if(!ms.phaseApproach)ms.phaseApproach={pp:'default',mid:'default',death:'default'};for(var pk in action[key])ms.phaseApproach[pk]=action[key][pk];}
    else{ms[key]=action[key];}
  }
  ms.tacticalPause=null;save();render();
}
```

- [ ] **Step 3: Wire tactical pause into render flow**

In `rMatch()`, add the check BEFORE `ms.needDRS`:

```javascript
if(ms.tacticalPause)return rTacticalPause(ms);
```

- [ ] **Step 4: Add CSS**

In `index.html`, before `</style>`:

```css
.tactical-option:hover{border-color:rgba(0,229,155,0.4)!important;background:rgba(0,229,155,0.06)!important;transform:translateX(3px)}
```

- [ ] **Step 5: Validate syntax**

Run: `cat js/data.js js/engine.js js/ui.js > /tmp/test.js && node --check /tmp/test.js`

- [ ] **Step 6: Commit**

```bash
git add js/engine.js js/ui.js index.html
git commit -m "feat: add tactical pauses - decision points at key match moments"
```

---

### Task 11: Implement live stats panel

**Files:**
- Modify: `js/ui.js` — `rStatsPanel()` function
- Modify: `index.html` — CSS for stats panel

- [ ] **Step 1: Create `rStatsPanel()` function**

In `ui.js`, add:

```javascript
function rStatsPanel(ms){
  if(!ms||!ms.sc||!ms.sc[ms.bat])return'';
  var sc=ms.sc[ms.bat];
  // This over dots
  var overDots=ms.currentOverBalls.map(function(b){
    var cls=b.tp==='wicket'?'color:var(--r)':b.rn>=4?'color:var(--g)':b.rn===0?'color:var(--t3)':'color:var(--b)';
    return'<span style="'+cls+';font-weight:700;font-family:JetBrains Mono,monospace;font-size:0.7rem">'+(b.tp==='wicket'?'W':b.r)+'</span>';
  }).join(' ');
  // Run rates
  var rr=ms.ov>0?(ms.rn/(ms.ov+ms.obl/6)).toFixed(1):'0.0';
  var reqRR='';if(ms.inn===2&&ms.tgt){var need=ms.tgt-ms.rn;var maxOv=ms.rain&&ms.rain.revisedOvers?ms.rain.revisedOvers:20;var bl=Math.max(1,(maxOv-ms.ov)*6-ms.obl);reqRR=(need/(bl/6)).toFixed(1);}
  // Phase stats
  var ps=ms.phaseStats;
  var phaseStr='PP: '+ps.pp.r+'/'+ps.pp.w+(ps.pp.o>0?' ('+((ps.pp.r/ps.pp.o).toFixed(1))+')':'')+' · Mid: '+ps.mid.r+'/'+ps.mid.w+(ps.mid.o>0?' ('+((ps.mid.r/ps.mid.o).toFixed(1))+')':'')+' · Death: '+ps.death.r+'/'+ps.death.w;
  // Momentum
  var mom=ms.momentum;var momStr=mom>60?'Batting +++':mom>30?'Batting ++':mom>10?'Batting +':mom<-60?'Bowling +++':mom<-30?'Bowling ++':mom<-10?'Bowling +':'Even';
  var momColor=mom>10?'var(--g)':mom<-10?'var(--r)':'var(--t3)';
  // Matchup
  var matchup='';if(ms.bwi){var bwP=gp(ms.bwi);var strBm=sc.bm[ms.str];if(bwP&&strBm){var bwsc=sc.bw.find(function(b){return b.id===ms.bwi;});matchup=bwP.name.split(' ').pop()+' vs '+strBm.n.split(' ').pop();}}
  return'<div class="c cs stats-panel" style="margin-bottom:0.75rem;font-size:0.68rem"><div style="margin-bottom:0.3rem"><span style="color:var(--t3)">This Over: </span>'+(!overDots?'<span style="color:var(--t3)">—</span>':overDots)+'</div><div style="display:flex;gap:0.6rem;flex-wrap:wrap;margin-bottom:0.3rem"><span>RR: <strong class="mono">'+rr+'</strong></span>'+(reqRR?'<span>Req: <strong class="mono" style="color:var(--o)">'+reqRR+'</strong></span>':'')+'<span style="color:'+momColor+'">'+momStr+'</span></div><div style="color:var(--t3);margin-bottom:0.2rem">'+phaseStr+'</div>'+(matchup?'<div style="color:var(--t3)">'+matchup+'</div>':'')+'</div>';
}
```

- [ ] **Step 2: Wire into match screen**

In the match view's `match-right` div, add `rStatsPanel(ms)` before `rComm(ms)`.

- [ ] **Step 3: Validate syntax**

Run: `cat js/data.js js/engine.js js/ui.js > /tmp/test.js && node --check /tmp/test.js`

- [ ] **Step 4: Commit**

```bash
git add js/ui.js
git commit -m "feat: add live stats panel - over dots, run rates, phase stats, momentum"
```

---

### Task 12: Implement director feedback and squad pulse

**Files:**
- Modify: `js/ui.js` — Post-match review screen, feedback options, squad pulse
- Modify: `js/engine.js` — Personality derivation, feedback effects

- [ ] **Step 1: Add `getPersonality()` function**

In `engine.js`, add:

```javascript
function getPersonality(pid){var p=gp(pid);if(!p)return'neutral';var s=getPS(pid);if(s.personality)return s.personality;var pers=p.bat>=80&&p.bowl>=60?'confident':p.bat>=80?'confident':p.bowl>=75?'disciplined':'neutral';s.personality=pers;return pers;}
```

- [ ] **Step 2: Create post-match review render function**

In `ui.js`, add:

```javascript
function rPostMatch(ms){
  if(!ms||!ms.done)return'';
  var myTeam=G.teamId;var mySc=ms.sc[myTeam];if(!mySc)return'';
  var performers=[];
  // Top scorer
  var topBat=mySc.bm.filter(function(b){return b.r>=30;}).sort(function(a,b){return b.r-a.r;})[0];
  if(topBat)performers.push({id:topBat.id,name:topBat.n,type:'good',desc:topBat.r+'('+topBat.b+') — '+topBat.f+' fours, '+topBat.s+' sixes'});
  // Top wicket-taker
  var oppTeam=myTeam===ms.hid?ms.aid:ms.hid;var oppSc=ms.sc[oppTeam];
  if(oppSc){var topBowl=oppSc.bw.filter(function(b){return b.w>=2;}).sort(function(a,b){return b.w-a.w;})[0];
  if(topBowl)performers.push({id:topBowl.id,name:topBowl.n,type:'good',desc:topBowl.w+'/'+topBowl.r+' in '+topBowl.o+' overs'});}
  // Worst performer
  var worstBat=mySc.bm.filter(function(b){return b.out&&b.r===0;}).sort(function(a,b){return a.b-b.b;})[0];
  if(worstBat)performers.push({id:worstBat.id,name:worstBat.n,type:'bad',desc:'Duck ('+worstBat.b+' balls)'});
  if(!performers.length)return'';
  return'<div class="c" style="margin-top:0.75rem;margin-bottom:0.75rem"><div class="ch"><span class="ct">📋 Post-Match Review</span></div>'+performers.map(function(perf){
    var pers=getPersonality(perf.id);var form=getForm(perf.id);
    var opts=perf.type==='good'?[
      {label:'👏 Praise',desc:'"Outstanding, keep it up"',effect:'praise'},
      {label:'🧘 Stay Grounded',desc:'"Good, but stay focused"',effect:'ground'},
      {label:'⚡ Challenge',desc:'"I expect this every match"',effect:'challenge'}
    ]:[
      {label:'💪 Encourage',desc:'"I believe in you"',effect:'encourage'},
      {label:'😤 Criticize',desc:'"Not acceptable"',effect:'criticize'},
      {label:'⚠️ Drop Hint',desc:'"Your place is under threat"',effect:'drophint'}
    ];
    return'<div style="padding:0.6rem;border:1px solid var(--bd);border-radius:10px;margin-bottom:0.4rem"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.3rem"><span style="font-weight:700;font-size:0.82rem">'+perf.name+'</span><span style="font-size:0.68rem;color:var(--t3)">'+perf.desc+'</span></div><div style="display:flex;gap:0.3rem;flex-wrap:wrap">'+opts.map(function(o){return'<button class="btn bs bsm" onclick="giveFeedback(\''+perf.id+'\',\''+o.effect+'\',\''+pers+'\');this.parentElement.parentElement.style.opacity=0.3;this.parentElement.innerHTML=\'✓ Noted\'">'+o.label+'</button>';}).join('')+'</div></div>';
  }).join('')+'</div>';
}
```

- [ ] **Step 3: Add `giveFeedback()` function**

In `ui.js`:

```javascript
function giveFeedback(pid,effect,pers){
  var s=getPS(pid);if(!s)return;
  var msg='';
  if(effect==='praise'){s.form=Math.min(10,s.form+1);msg=gp(pid).name+' appreciated the praise. Form: steady.';}
  else if(effect==='ground'){s.feedbackShield=true;msg=gp(pid).name+' took it well. Grounded.';}
  else if(effect==='challenge'){if(pers==='confident'){s.form=Math.min(10,s.form+2);msg=gp(pid).name+' thrived under the challenge! Form: ↑↑';}else{s.form=Math.max(-10,s.form-1);msg=gp(pid).name+' didn\'t respond well. Form: ↓';}}
  else if(effect==='encourage'){msg=gp(pid).name+' appreciated the support. Form holding.';}
  else if(effect==='criticize'){if(pers==='confident'){s.form=Math.min(10,s.form+1);msg=gp(pid).name+' channeled the criticism. Form: ↑';}else{s.form=Math.max(-10,s.form-2);msg=gp(pid).name+' didn\'t take it well. Confidence: ↓↓';}}
  else if(effect==='drophint'){if(Math.random()<0.5){s.form=Math.min(10,s.form+3);msg=gp(pid).name+' is fired up! Form: ↑↑↑';}else{s.form=Math.max(-10,s.form-3);msg=gp(pid).name+' is rattled. Form: ↓↓↓';}}
  save();showToast(msg);
}
```

- [ ] **Step 4: Wire post-match review into match result screen**

In `rMatch()`, in the `ms.done` block, add `rPostMatch(ms)` before the "Continue →" button.

- [ ] **Step 5: Add squad pulse to dashboard**

In `rDash()`, add a squad pulse card every 5 matches:

```javascript
// Add at end of rDash, before the news feed
var pulseHtml='';
if(G.matchDay>0&&G.matchDay%5===0){
  var xi=G.playingXI[G.teamId]||[];
  var coldPlayers=xi.filter(function(id){return getForm(id)<=-3;});
  var hotPlayers=xi.filter(function(id){return getForm(id)>=7;});
  var avgForm=xi.reduce(function(sum,id){return sum+getForm(id);},0)/xi.length;
  var morale=avgForm>3?'High':avgForm>0?'Steady':avgForm>-3?'Fragile':'Low';
  pulseHtml='<div class="c" style="margin-top:0.85rem"><div class="ch"><span class="ct">📊 Analyst Report</span><span class="cb" style="background:rgba(167,139,250,0.08);color:var(--p)">Every 5 matches</span></div>';
  pulseHtml+='<div style="font-size:0.78rem;color:var(--t2);display:flex;flex-direction:column;gap:0.3rem">';
  pulseHtml+='<div>Team Morale: <strong style="color:'+(morale==='High'?'var(--g)':morale==='Steady'?'var(--o)':'var(--r)')+'">'+morale+'</strong></div>';
  if(coldPlayers.length)pulseHtml+='<div>❄️ '+coldPlayers.length+' player'+(coldPlayers.length>1?'s':'')+' in poor form. Consider rotation.</div>';
  if(hotPlayers.length)pulseHtml+='<div>🔥 '+hotPlayers.length+' player'+(hotPlayers.length>1?'s':'')+' in hot form. Ride the wave!</div>';
  pulseHtml+='</div></div>';
}
```

- [ ] **Step 6: Add form display to squad screen**

In `rSquad()`, in the XI table, add a FORM column. In the header row, add `<th>FORM</th>`. In each player row, add:

```javascript
var formVal=getForm(pid);var formIcon=formVal>=7?'🔥':formVal<=-7?'🥶':formVal<=-3?'❄️':'';
// Add td: '<td style="text-align:center;font-size:0.7rem">'+formIcon+(formVal!==0?'<span class="mono" style="font-size:0.6rem;color:'+(formVal>0?'var(--g)':'var(--r)')+'">'+formVal+'</span>':'')+'</td>'
```

- [ ] **Step 7: Validate syntax**

Run: `cat js/data.js js/engine.js js/ui.js > /tmp/test.js && node --check /tmp/test.js`

- [ ] **Step 8: Commit**

```bash
git add js/engine.js js/ui.js
git commit -m "feat: add director feedback, squad pulse, form display in squad"
```

---

### Task 13: Final integration and polish

**Files:**
- Modify: `js/engine.js` — Wire everything together, edge cases
- Modify: `js/ui.js` — Final UI polish
- Modify: `index.html` — Any remaining CSS

- [ ] **Step 1: Ensure `simFullMatch()` handles new state gracefully**

In `simFullMatch()`, the new match state properties need defaults. Since `createMS()` now includes them, this should work. But verify that `simFullMatch` doesn't break when tactical pauses fire (it shouldn't because the AI match loops already handle `needBowlPick`/`needBatPick`). Add tactical pause clearing to the sim loops:

```javascript
if(ms.tacticalPause){ms.tacticalPause=null;}
```

Add this line inside both innings loops in `simFullMatch()`.

- [ ] **Step 2: Handle save/load migration for new state**

In `load()`, add migration for existing saves:

```javascript
if(G.matchState){
  var ms=G.matchState;
  if(typeof ms.momentum==='undefined')ms.momentum=0;
  if(!ms.bowlPlan)ms.bowlPlan='stump';
  if(!ms.currentOverBalls)ms.currentOverBalls=[];
  if(!ms.tempModifiers)ms.tempModifiers=[];
  if(!ms.recentWicketBalls)ms.recentWicketBalls=[];
  if(!ms.droppedCatches)ms.droppedCatches=[];
  if(!ms.injuredBowlers)ms.injuredBowlers=[];
  if(!ms.phaseStats)ms.phaseStats={pp:{r:0,w:0,o:0},mid:{r:0,w:0,o:0},death:{r:0,w:0,o:0}};
  if(!ms.batVsPace)ms.batVsPace={};
  if(!ms.batVsSpin)ms.batVsSpin={};
  if(!ms.lastComms)ms.lastComms={};
}
```

- [ ] **Step 3: Full syntax validation**

Run: `cat js/data.js js/engine.js js/ui.js > /tmp/test.js && node --check /tmp/test.js`

- [ ] **Step 4: Open in browser and play-test**

Run: `open /Users/jayrana/Desktop/cricket-director/index.html`

Test checklist:
- Start new game, verify no console errors
- Play a match ball-by-ball, verify contextual commentary
- Verify bowling plan selector appears when picking bowler
- Verify plan-reactive commentary ("short ball plan pays off")
- Verify batting tactics (target bowler, running style)
- Verify tactical pauses fire at over 6 and 15
- Verify captain suggestions appear
- Verify dropped catches occasionally happen
- Verify collapse pressure after 3 quick wickets
- Verify form icons in squad screen
- Verify post-match review with feedback options
- Verify squad pulse appears every 5 matches
- Verify sim innings still works without errors
- Verify over summaries in commentary

- [ ] **Step 5: Commit all remaining changes**

```bash
git add -A
git commit -m "feat: match engine v2 complete - FM-style cricket management"
```
