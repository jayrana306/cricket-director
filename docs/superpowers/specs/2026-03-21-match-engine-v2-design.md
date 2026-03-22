# Match Engine V2 + Tactical System — Design Spec

**Goal:** Transform Cricket Director from a click-and-read simulator into a Football Manager-style cricket management game where decisions matter, commentary tells a story, and every match feels alive.

**Principles:**
- No sound, no flashy animations. Text and data tell the story, like FM.
- Every tactical decision should have visible cause-and-effect in commentary.
- Form, momentum, and matchups create emergent narratives across a season.
- Build deep, not wide. Get the match right before adding features on top.

**Files Modified:**
- `js/data.js` — New commentary templates, captain personalities, bowling plan definitions, bowler type field added to all players
- `js/engine.js` — Commentary engine rewrite, form system, momentum tracker, bowling plans, match events, batting tactics
- `js/ui.js` — Tactical UI, decision points, live stats panel, post-match review, captain selection, form display
- `index.html` — New CSS classes for tactical UI, form indicators, stats panel, over summary bar

**No new files.** Everything stays in the existing 3-file + HTML architecture.

**Implementation Order:** Features have interdependencies. Build in this sequence:
1. Player data additions (bowler type `bt` field)
2. Form system rewrite (replace computed `getForm` with stored form)
3. Commentary engine (all 3 layers)
4. Bowling plans + `simBall` integration
5. Batting tactics
6. Match events (drops, injuries, sledging, collapse)
7. Captain system
8. Tactical pauses (between-over decisions)
9. Live stats panel + Over summaries
10. Director feedback + Squad pulse

---

## 1. Smart Commentary Engine

### 1.1 Architecture

Replace `getCom(type, bat, bowl)` with `generateCommentary(ms, out, bat, bowl)` that receives the full match state.

The function builds commentary in layers:

```
Layer 1: Ball description (always)
Layer 2: Situation reaction (when relevant)
Layer 3: Momentum narrative (at turning points)
```

Each layer is concatenated. A dot ball in a dead match might only get Layer 1. A wicket that shifts momentum in the death overs gets all three. Atmosphere cues ("Stunned faces in the dugout", "You could hear a pin drop") are woven into Layer 2 and Layer 3 naturally, not treated as a separate system.

### 1.2 Ball Description Templates

Organized by result type AND context. Each category has 15-20 templates minimum.

**Structure per template:**
```javascript
{text: "Full delivery, driven through extra cover", bt: ["pace","any"], phase: ["any"], agg: [0,100]}
```

Templates are stored as arrays of these objects in a new `COM2` object in data.js (the old `COM` object is kept for backward compatibility with `simFullMatch` AI matches). The anti-repetition system tracks the last 15 used template indices per category in `ms.lastComms` (a plain object keyed by category name, each value an array of indices). Selection prefers templates whose index is not in the recent window.

**Bowler type (`bt` field):** Determines which templates can fire. This requires adding a `bt` field to every player in the `SQ` data in data.js:
- `'pace'` — Fast bowlers (Bumrah, Starc, Archer)
- `'spin'` — Spinners (Chahal, Rashid Khan, Kuldeep)
- `'medium'` — Medium pace all-rounders (Hardik, Holder)

The `bt` field is added to each player object in `SQ`. Example: `{n:'Jasprit Bumrah',r:'BOWL',b:12,w:95,o:0,bt:'pace'}`. For players with no bowling relevance (pure batsmen/keepers), `bt` defaults to `'medium'` as it only matters when they bowl.

**Categories with example templates:**

**Dot balls (20+ templates):**
- Pace: "Back of a length, defended off the back foot", "Bouncer! Ducked under safely", "Tight line on off stump, left alone", "Angling across, beaten outside off"
- Spin: "Tossed up, blocked back to the bowler", "Turn and bounce, beaten outside off", "Pushed to mid-on, no run", "Good length, played out watchfully"
- Death: "Slower ball, completely deceived but misses the stumps", "Good yorker, dug out to point"
- Pressure: "Another dot! That's {dotStreak} in a row"

**Singles (15+ templates):**
- "Worked off the pads to square leg, easy single"
- "Dabbed to third man, quick single taken"
- "Pushed into the off side, they scamper through for one"
- "Tapped to mid-on, rotates the strike"
- Death: "Squeezed out to point, crucial single under pressure"

**Doubles (12+ templates):**
- "Driven wide of mid-off, good running between the wickets! Two"
- "Pulled to deep midwicket, comes back for the second"
- "Placed into the gap at cover, hustled back for two"

**Fours (18+ templates):**
- Pace: "FOUR! Short and wide, cut hard past point!", "FOUR! Overpitched, driven through the covers!", "FOUR! Glanced fine off the pads!"
- Spin: "FOUR! Swept with authority behind square!", "FOUR! Danced down the track and lofted over mid-off!", "FOUR! Reverse swept past slip, audacious!"
- Death: "FOUR! Full toss punished through midwicket!", "FOUR! Slower ball spotted early, crashed through extra cover!"
- Plan-reactive: "FOUR! The short ball plan backfires, pulled to the boundary!", "FOUR! Too full for the yorker plan, driven straight!"

**Sixes (18+ templates):**
- Pace: "SIX! Picked up from outside off, launched over long-on!", "SIX! Short ball, swiveled and pulled over midwicket! Massive!"
- Spin: "SIX! Down the track, lifted clean over the sightscreen!", "SIX! Slog sweep, that's gone into the second tier!"
- Death: "SIX! Slot ball, dispatched into the stands! No mercy!", "SIX! Full toss, helped over fine leg!"
- Big moments: "SIX! That's gone 90 meters!", "SIX! Against the run of play, that could shift the momentum!"

**Wickets (20+ templates):**
- Bowled: "OUT! Bowled him! Clean through the gate!", "OUT! Off stump cartwheeling! What a delivery!", "OUT! Played all around it, the stumps are in a mess!"
- Caught: "OUT! Edged and taken at slip! The plan worked!", "OUT! Skied it! Simple catch at mid-off", "OUT! Caught at deep midwicket, went for one too many!"
- LBW: "OUT! Trapped in front! Plumb LBW!", "OUT! Nipping back in, struck on the pad, umpire raises the finger!"
- Run out: "OUT! Direct hit! Brilliant fielding!", "OUT! Hesitation between the wickets, run out by a mile!"
- Stumped: "OUT! Stumped! Down the track and missed, keeper does the rest!"
- Plan-reactive: "OUT! The short ball plan pays off! Top edged to fine leg!", "OUT! Yorker plan works, bowled trying to dig it out!"

**Wides (8+ templates):**
- "Wide ball. Sprayed down leg side, pressure getting to the bowler"
- "Called wide, tried the bouncer but too far outside off"
- "Wide. Losing the line here"

**No balls (6+ templates):**
- "No ball! Overstepping, free hit coming up!"
- "No ball! Front foot transgression, {batsman} gets a free swing"

### 1.3 Situation Reactions (Layer 2)

Appended to the ball description when conditions are met. Multiple can stack.

**Batting milestones:**
- Runs: 25 ("Brings up a handy 25 off {balls} balls"), 50 ("FIFTY! {name} raises the bat! {runs} off {balls}, {fours} fours and {sixes} sixes"), 75, 100 ("CENTURY! What an innings from {name}! The dressing room is on its feet!")
- Fastest 50/100 this season tracked
- First boundary after drought: "Relief! First boundary in {balls} balls"

**Bowling milestones:**
- Maiden over: "Maiden! Outstanding over from {bowler}"
- 2 wickets in over: "Two in the over! {bowler} is on fire!"
- 3-wicket haul: "Three wickets for {bowler} now"
- 5-wicket haul: "FIVE-FOR! Extraordinary bowling from {bowler}!"
- Hat-trick ball: "HAT-TRICK BALL! The whole ground is on edge..."
- Hat-trick: "HAT-TRICK! Unbelievable! {bowler} is mobbed by teammates!"

**Dot pressure tracking (requires `ms.dotStreak`):**
- 3 consecutive dots: "Building pressure here, {dotStreak} dots in a row"
- 5 consecutive dots: "Scoring completely dried up, excellent discipline"
- 6 consecutive dots (maiden): "MAIDEN! That's a stranglehold"
- Pressure broken by boundary: "Pressure released! That was badly needed"
- Pressure broken by wicket: "The pressure tells! That was coming"

**Boundary streaks (requires `ms.boundaryCount` for current over):**
- 3 boundaries in an over: "He's taking {bowler} apart! Three to the fence already"
- 20+ run over: "This over has gone for {runs}! Carnage!"
- Consecutive sixes (requires `ms.sixStreak`): "Back-to-back sixes! He's in the zone!"

**Partnership tracking (uses existing `ms.pship`):**
- Every 25 runs: "Partnership worth {runs} now, these two are well set"
- Partnership broken: "Huge breakthrough! That stand was worth {runs} off {balls}"
- New batsman: "Fresh legs at the crease. Can {name} maintain the tempo?"

**Chase tracking (2nd innings):**
- Required rate brackets with context:
  - Below 6: "Cruising. {team} have this well under control"
  - 6-8: "Very gettable. Just need to keep wickets in hand"
  - 8-10: "Getting tougher. Need boundaries to keep up"
  - 10-12: "Under serious pressure now. Need something special"
  - 12-14: "This is slipping away. Required rate climbing fast"
  - 14+: "Almost impossible from here. Need a miracle"
- Last 30 balls: "Need {runs} from {balls}. Game on."
- Last 12 balls: "This is it. {runs} from the last 2 overs"
- Last 6 balls: "{runs} off the final over. Everything on the line."
- Equation update on each boundary/wicket during chase tension

**Form-based commentary:**
- Hot form batsman (form 7+): "He's in sensational form, that's his third fifty in a row!"
- Cold form batsman (form -3 or less): "Struggling for runs lately, under real pressure today"
- Hot bowler strikes: "The in-form bowler strikes again!"

### 1.4 Momentum Narrative (Layer 3)

**Momentum score:** Hidden value stored in `ms.momentum`, ranging from -100 (bowling team dominant) to +100 (batting team dominant). Not shown as a number, expressed through commentary only.

**What moves momentum:**
- Boundary: +8
- Six: +15
- Dot: -5
- Wicket: -25
- Maiden: -20
- Back-to-back wickets: -40
- 20+ run over: +30
- Each ball decays momentum 2% toward 0

**Momentum commentary triggers:**
- Momentum crosses +50: "Complete domination from {battingTeam} in this phase"
- Momentum crosses -50: "{bowlingTeam} have wrestled back control"
- Momentum swings 60+ points in 2 overs: "What a turnaround! The game has completely shifted"
- Momentum near 0 after being extreme: "The game is back in the balance"

**Phase summaries (auto-generated, inserted as commentary entries with `tp:'phase'`):**
- End of powerplay (over 6): "Powerplay: {team} {runs}/{wkts}. {assessment based on runs/wkts}"
- Mid-innings (over 10): "Halfway: {team} {runs}/{wkts}. {run rate analysis}"
- Entering death (over 15): "Death overs approaching. {situation summary}"

### 1.5 Anti-Repetition System

- Track last 15 used template indices per category in `ms.lastComms` (object: `{dot:[3,7,1,...], four:[2,5,...], ...}`)
- When selecting a template, filter out indices present in the recent window
- If all templates in a category have been recently used, clear the window for that category
- Contextual suffixes added dynamically so same base template feels different:
  - Base: "Driven through covers"
  - With context: "Driven through covers, that's his 4th four" / "Driven through covers, the gap was always there with that field"

---

## 2. Bowling Tactics

### 2.1 Bowling Plans

When the user picks a bowler (or between overs when bowling), they also select a bowling plan. The plan modifies `simBall` probabilities via multipliers (same mechanism as existing field settings).

**Plans available:**

| Plan | Multipliers | Restricted To | Risk Multiplier |
|------|------------|---------------|-----------------|
| Full & Straight | `wkMod*=1.15, dotMod*=1.10` | Any | `fourMod*=1.15` |
| Short & Hostile | `dotMod*=1.20, wkMod*=1.10` | Pace only (`bt:'pace'`) | `sixMod*=1.20` |
| Wide Outside Off | `dotMod*=1.15, wkMod*=1.10` | Pace/Medium | Low risk, low reward |
| Yorker Length | `dotMod*=1.20, wkMod*=1.10` (death only: doubled) | Any pace | `fourMod*=1.25` (bad execution) |
| Flight & Spin | `wkMod*=1.15` (stumping bias) | Spin only (`bt:'spin'`) | `sixMod*=1.20` |
| Stump to Stump | No modifiers | Any | No risk |

**Plan success scaling:** Low-skill bowlers (bowl < 60) have plan bonuses halved and risk multipliers doubled. High-skill bowlers (bowl > 80) get full bonuses and halved risks. This is applied as: `planBonus = baseMod * (0.5 + bowlSkill/200)` and `planRisk = baseRisk * (1.5 - bowlSkill/200)`.

**Plan stored in:** `ms.bowlPlan` (string). Defaults to `'stump'`. Set when bowler is picked via the bowler picker UI (new plan selector added below bowler list).

### 2.2 Matchup Hints

Before picking a bowler, a small insight line appears for each available bowler.

**Implementation:** `getMatchupHint(ms, bowlerId)` function. Reads:
- Current striker's scorecard entry from `ms.sc[ms.bat].bm[ms.str]` for runs/balls
- Bowler's bowling entry from `ms.sc[ms.bat].bw` for economy/wickets this match
- Bowler's `bt` field vs batsman's scoring pattern this innings

**Tracking per-bowler-type scoring:** Add `ms.batVsPace` and `ms.batVsSpin` objects: `{playerId: {runs: 0, balls: 0}}`. Updated in `playB()` based on the current bowler's `bt` field. Reset each innings in `startInn2()`.

**Example outputs:**
- "Kohli: 34(18) vs pace, 2(7) vs spin. Try spin"
- "Bumrah: 1-18 this match. Dominant"
- "New batsman, 0(2). Attack early"

### 2.3 Field-Plan Interaction

Field settings now have bonus effects when paired with specific bowling plans. These are additional multiplier boosts applied on top of both the field and plan modifiers:

| Combo | Bonus |
|-------|-------|
| Slip Cordon + Wide Outside Off | `wkMod *= 1.15` (edge catch) |
| Attacking + Short & Hostile | `wkMod *= 1.10` (top-edge catch) |
| Spread + Yorker | `fourMod *= 0.85` (contains damage) |
| Defensive + Full & Straight | `dotMod *= 1.10` |
| Attacking + Flight & Spin | `wkMod *= 1.12` (close catchers) |

Commentary reflects combinations: "Slip cordon set with the outside-off line. Classic trap." or "Attacking field with the short ball. Brave call."

### 2.4 Over Summary (Post-Over Feedback)

After every over, a summary line is generated and inserted into `ms.comm` with `tp: 'oversummary'`.

**Tracking current over:** `ms.currentOverBalls = []` — array of result objects for the current over. Reset when `ms.obl` resets to 0 in `playB()`. Each entry: `{r: '4', rn: 4, tp: 'four', plan: 'short'}`.

**Summary format:**
```
Over 8 | Bumrah | Short & Hostile + Attacking | 1-0-4-1
"Plan worked. Top edge caught at fine leg. But that six off the bouncer was costly."
```

**Assessment logic:**
- Plan worked: wickets taken AND boundaries came from plan's risk area
- Plan backfired: boundaries conceded AND no wickets
- Disciplined: economy < 6, plan created dots
- Expensive: economy > 10 regardless of plan
- Mixed: both wickets and boundaries

---

## 3. Batting Tactics

### 3.1 Phase Approach (Set Before Innings)

Before your batting innings starts, you set an approach for each phase:

| Phase | Options | Aggression Range |
|-------|---------|-----------------|
| Powerplay (1-6) | Aggressive / Steady / Default | 65-80 / 40-55 / slider |
| Middle (7-15) | Accumulate / Accelerate / Default | 35-50 / 55-70 / slider |
| Death (16-20) | All Out Attack / Controlled / Default | 75-95 / 60-75 / slider |

**Implementation:** `ms.phaseApproach = {pp: 'aggressive', mid: 'default', death: 'allout'}` or `null` for fully manual.

**How `sri()` and `poo()` use it:** When `ms.bat === G.teamId` and `ms.phaseApproach` is set:
```javascript
var phase = getPhase(ms.ov);
var approach = ms.phaseApproach[phase === 'pp' ? 'pp' : phase === 'mid' ? 'mid' : 'death'];
if (approach === 'aggressive' || approach === 'allout') ms.agg = 65 + Math.floor(Math.random() * 20);
else if (approach === 'steady' || approach === 'accumulate') ms.agg = 35 + Math.floor(Math.random() * 20);
else if (approach === 'accelerate' || approach === 'controlled') ms.agg = 55 + Math.floor(Math.random() * 20);
// 'default' leaves ms.agg unchanged (user's slider value)
```

When playing ball-by-ball (`pob()`), individual aggression sliders always take priority over phase approach.

### 3.2 Targeted Bowler

Mark one bowler as "target" and one as "respect":

- **Target** (`ms.targetBowler = bowlerId`): Aggression +15 when this bowler is bowling
- **Respect** (`ms.respectBowler = bowlerId`): Aggression -15 when this bowler is bowling

Applied in `playB()` before calling `simBall()`. Commentary reflects it: "Targeting {name} here, going after the spinner" or "Content to see off {name}'s over"

### 3.3 Running Between Wickets

Toggle: `ms.runningStyle = 'safe' | 'aggressive'`

- **Safe:** No run-out risk. No conversion of dots to singles.
- **Aggressive:** After each dot ball result, 12% chance it becomes a single (quick running). But 3% of all balls carry a run-out risk (wicket with "run out" dismissal). Commentary: "Quick running! They've turned that into a single" or "RUN OUT! The gamble didn't pay off!"

### 3.4 Intent Against Defensive Fields

When opponent sets spread/defensive field and user is batting, a one-time prompt appears:

- **Rotate** — Take singles, low risk. `dotMod += 0.05` for opponent but `p1 += 0.05` for batsman.
- **Go Aerial** — Bypass the field. `sixMod *= 1.15` but `wkMod *= 1.10`.

Stored as `ms.aerialIntent = true/false`. Resets when field changes.

---

## 4. Match Events

Random events that create emergent drama. Each has a trigger condition and probability.

### 4.1 Dropped Catches

**Trigger:** On any wicket result in `simBall`
**Probability:** 12%
**Effect:**
- Wicket converted to dot ball (0 runs)
- Commentary: "DROPPED! Put down at {position}! {batsman} survives on {runs}!"
- Tracked in `ms.droppedCatches = [{batId, runs, over}]` for narrative callback. When that batsman reaches 50+: "He was dropped on {runs}, and he's made them pay!"
- Momentum: +20 to batting team

### 4.2 Close Calls (Umpire Decisions)

**Trigger:** On any LBW/caught-behind wicket (determined by dismissal type)
**Probability:** 8%
**Effect:**
- Wicket converted to dot
- Commentary: "Big appeal! The umpire says NOT OUT. Looked very close!"
- If user is bowling and has DRS: triggers `ms.needDRS = true` with "Close call" context
- Momentum: +10 to batting team

### 4.3 Bowler Injury

**Trigger:** Pace bowler (`bt:'pace'`) who has bowled 3+ overs, after over 12
**Probability:** 2% per ball bowled after the trigger point
**Effect:**
- Bowler added to `ms.injuredBowlers = [bowlerId]`
- Can't bowl again this match (filtered out in `getAvailBowlers`)
- Commentary: "Oh no! {bowler} has pulled up. He's off the field"
- If user bowling: bowler picker shown immediately for next over

### 4.4 Sledging/Heated Moments

**Trigger:** Batsman `bat >= 75` facing bowler `bowl >= 75`
**Probability:** 5% per ball
**Effect:**
- Commentary: "Words exchanged between {batsman} and {bowler}! Heated out there!"
- Both get a temporary modifier stored in `ms.tempModifiers = [{playerId, modifier, ballsRemaining}]`
- 50% chance: both get `modifier: +5` (fired up)
- 50% chance: one gets `+5`, other gets `-5` (rattled)
- `ballsRemaining` starts at 6, decremented each ball in `playB()`
- Follow-up commentary on next ball: "{batsman} channels the anger!" or "{bowler} has the last laugh!"

### 4.5 Batting Collapse Pressure

**Trigger:** 3 wickets within 12 balls (automatic, tracked via `ms.recentWicketBalls = []` — stores ball numbers of recent wickets)
**Effect:**
- `ms.collapseTimer = 12` (balls remaining)
- All batsmen get `-3` to effective form (applied in `simBall` as temporary penalty)
- Commentary: "The dressing room is tense. Three wickets in quick succession"
- Captain type modifies penalty:
  - Calm: penalty reduced to `-1`, commentary: "The captain steadies the ship"
  - Tactical: penalty `-2`
  - Aggressive: full `-3`
- Strategic timeout during collapse: clears `ms.collapseTimer` to 0

---

## 5. Between-Over Decision Points

The game pauses at key moments. `ms.tacticalPause` is checked in `playB()` (returns null if set), `poo()` loop condition, and `sri()` loop condition — same pattern as `needBowlPick`/`needBatPick`/`needDRS`.

### 5.1 Trigger Points

Tactical pauses are set at the END of specific overs (when `ms.obl` resets to 0 in `playB()`):

**When bowling:**
- Over 6 (end of powerplay): "Powerplay report. Adjust your middle-overs plan?"
- After any over where 18+ runs were conceded: "That over went for {runs}. Change approach?"
- After 2 wickets in last 2 overs: "You're on top. Push for the kill or consolidate?"
- Over 15 (entering death): "Death overs. Switch to yorker plans?"
- When `ms.pship.r >= 50` and no pause yet for this partnership: "Partnership hurting you. Try something different?"

**When batting:**
- Over 6: "Powerplay: {runs}/{wkts}. Set middle-overs approach"
- After 2 wickets in 12 balls: "Under pressure. Consolidate or counterattack?"
- Over 15: "Death overs. Go all out?"
- When required rate exceeds 12 (2nd innings): "Need {runs} from {balls}. Throw caution to the wind?"

### 5.2 Decision Format

Each decision point sets `ms.tacticalPause = {type, summary, options, captainRec}`:

```javascript
ms.tacticalPause = {
  type: 'endPP',
  summary: 'MI 58/1 after 6 overs. Good start but Rohit fell early.',
  options: [
    {label: 'Accumulate', desc: 'Protect wickets, build for death', action: {phaseApproach: {mid:'accumulate'}}},
    {label: 'Keep Pushing', desc: 'Maintain this rate, target 180+', action: {phaseApproach: {mid:'accelerate'}}},
    {label: 'Target Spinner', desc: 'Chahal has gone for 23', action: {targetBowler: 'chahalId'}}
  ],
  captainRec: 0, // index of recommended option
  captainMsg: "We've got wickets in hand. Let's not throw them away."
};
```

Rendered as a modal overlay (similar to DRS prompt). Selecting an option applies the `action` object to `ms` and clears `ms.tacticalPause`.

### 5.3 Render Integration

In the match render flow (ui.js rMatch), check `ms.tacticalPause` BEFORE `ms.needDRS`:
```
if(ms.tacticalPause) return rTacticalPause(ms);
if(ms.needDRS) return rDRS(ms);
...
```

---

## 6. Live Match Stats Panel

### 6.1 Layout

A compact card rendered within the match screen's right column (between commentary and worm chart). Function: `rStatsPanel(ms)`.

The match screen already uses a `match-body > match-left + match-right` layout. The stats panel goes in `match-right`, above `rWorm(ms)`.

### 6.2 Content

**This Over (ball-by-ball dots):**
```
This Over: • • 4 1 W •   (3 runs, 1 wkt)
```
Read from `ms.currentOverBalls`. Dots as `•`, runs as numbers, `W` for wicket. Colored by CSS classes.

**Run Rate Line:**
```
RR: 7.8  |  Req: 9.2  |  Last 5ov: 8.4
```

**Phase Summary:**
```
PP: 48/1 (8.0)  Mid: 32/2 (5.3)  Death: —
```
Tracked in `ms.phaseStats = {pp: {r,w,o}, mid: {r,w,o}, death: {r,w,o}}`. Updated in `playB()` at phase transitions.

**Current Matchup:**
```
Bumrah vs Kohli: 2 balls, 1 run, 0 wkts
```
Read from `ms.batVsPace`/`ms.batVsSpin` + current bowler info.

**Momentum (text only):**
```
Momentum: → Batting ++
```
Derived from `ms.momentum`: >30 = "Batting ++", >60 = "Batting +++", <-30 = "Bowling ++", etc. Color: green positive, red negative.

---

## 7. Captain System

### 7.1 Captain Selection

In the squad screen, any player in the XI can be made captain by clicking the existing captain badge (`cap-badge` element). Current captain shows gold "C" badge. The captain type is displayed next to the badge.

### 7.2 Captain Personality Types

Derived from player stats:

```javascript
function getCaptainType(player) {
  if (player.role === 'WK') return 'calm';
  if (player.bat >= 80 && player.bowl < 40) return 'aggressive';
  if (player.bowl >= 60 || player.role === 'AR') return 'tactical';
  if (player.bat >= 70) return 'aggressive';
  return 'calm';
}
```

**Display:** "C 🔥 Aggressive" / "C 🧘 Calm" / "C 🧠 Tactical"

### 7.3 Captain Effects

| Trait | Field Suggestions | DRS Accuracy | Collapse Penalty | Special |
|-------|------------------|--------------|-----------------|---------|
| Aggressive 🔥 | Attacking after boundaries | 55% | Full -3 | +5 team agg for 6 balls after taking wicket |
| Tactical 🧠 | Based on batsman zones | 75% | -2 | Better matchup hints |
| Calm 🧘 | Defensive under pressure | 65% | -1 | Partnership bonus (+2% partnership survival) |

### 7.4 Captain Suggestions

Triggered by specific match events. Stored as `ms.captainSuggestion = {text, action, expiresIn}`. Rendered as a subtle bar below the match header. Auto-expires after `expiresIn` balls if not acted on.

**Triggers:**
- After 2 consecutive boundaries conceded (40% chance): "💬 Captain: Change the field? They're finding gaps"
- After a maiden over (30% chance): "💬 Captain: Keep this plan going, it's working"
- After a wicket (50% chance): "💬 Captain: Attack now while they're unsettled"
- New batsman arrives (60% chance): "💬 Captain: Try {plan} against the new batsman"
- Partnership crosses 40 (70% chance): "💬 Captain: This partnership is settling. Mix it up?"

User clicks to accept (applies `action` to match state) or ignores (auto-dismisses).

---

## 8. Player Form System

### 8.1 Form Rating

Each player has a persistent form value from -10 to +10, stored in `G.pstats[playerId].form`. Initial value: 0.

**Replaces the existing computed `getForm()` function.** The new `getForm(pid)` simply returns `G.pstats[pid].form || 0`. The old dynamic calculation (from `recent` scores array) is removed entirely.

### 8.2 Form Changes

Applied in `collectMatchStats()` after each match:

**Batting:**
- 50+ runs: +3
- 30-49 runs: +1
- 15-29 runs: 0
- Under 15 (batted 10+ balls): -1
- Duck (0 runs, out): -2
- Three consecutive innings under 15 (check `G.pstats[pid].recent`): additional -2
- Match-winning knock (top scorer in winning chase): +3

**Bowling:**
- 3+ wickets: +3
- 2 wickets: +1
- 0 wickets, economy under 7: +1
- 0 wickets, economy over 10: -2
- 5-wicket haul: +4

**Decay:** Each match a player doesn't play, form moves 1 point toward 0.

**Caps:** Clamped to [-10, +10].

**Feedback shield:** If `G.pstats[pid].feedbackShield === true` (from "Stay Grounded" feedback), the next negative form change is halved (rounded down). Shield consumed after one use.

### 8.3 Form Effects on Gameplay

Form modifies `simBall` through `getForm()` which returns the stored value. The existing `bs + bf` and `ws + wf` calculations in `simBall` already apply form (divided by 200), so no `simBall` changes needed for basic form effects.

**Additional visual effects by form bracket:**

| Form | Icon | Commentary Flavor |
|------|------|-------------------|
| 7 to 10 | 🔥 | "In the form of his life" |
| 3 to 6 | (none) | Normal |
| -2 to 2 | (none) | Normal |
| -3 to -6 | ❄️ | "Been struggling for runs" |
| -7 to -10 | 🥶 | "Under serious pressure to perform" |

### 8.4 Form Display

**Squad screen:** Form icon shown next to player name in the lineup table. Form value shown in a new "FORM" column.

**Batsman picker:** Form icon shown next to each player's name.

**Match commentary:** Form referenced in Layer 2 when batsman reaches milestones or when cold-form batsman gets out cheaply.

---

## 9. Director Feedback System

### 9.1 Post-Match Review Screen

After the match result screen (before "Continue" button), a "Post-Match Review" section shows 2-3 notable performers.

**Who appears:**
- Top scorer from user's team (if scored 30+)
- Top wicket-taker from user's team (if took 2+)
- Worst performer from user's team (duck, or economy 12+ with 2+ overs bowled)

### 9.2 Feedback Options

**For good performances:**

| Option | Effect | Risk |
|--------|--------|------|
| Praise — "Outstanding, keep it up" | +1 form | None |
| Stay Grounded — "Good, but stay focused" | +0 form, sets `feedbackShield = true` | None |
| Challenge — "I expect this every match" | +2 if `confident`, -1 otherwise | Depends on personality |

**For bad performances:**

| Option | Effect | Risk |
|--------|--------|------|
| Encourage — "I believe in you" | Prevents further form drop this cycle | None |
| Criticize — "Not acceptable" | +1 if `confident`, -2 otherwise | Can backfire |
| Drop Hint — "Your place is under threat" | 50%: +3 motivation, 50%: -3 | Coin flip |

### 9.3 Player Personality

Derived from stats, cached in `G.pstats[pid].personality`:

```javascript
function getPersonality(player) {
  if (player.bat >= 80 && player.bowl >= 60) return 'confident'; // elite AR
  if (player.bat >= 80) return 'confident';
  if (player.bowl >= 75) return 'disciplined';
  return 'neutral';
}
```

### 9.4 Feedback Results

Shown immediately after choosing:
- "KL Rahul appreciated your encouragement. Form holding steady."
- "Starc didn't take the criticism well. Confidence: ↓"
- "Kohli thrived under your challenge. Fired up! Form: ↑↑"

### 9.5 Squad Pulse (Every 5 Matches)

Every 5th match day, an "Analyst Report" card appears on the dashboard:

- "3 players in poor form. Consider rotating the squad."
- "Bench players getting frustrated. {name} wants a chance."
- "Team morale: High / Steady / Fragile" (based on average form of XI)

Form-based observations only. No fatigue/rest system in this version (deferred to Layer 2: Player Development).

---

## 10. Over Summary Bar

### 10.1 Format

After each over, a compact summary inserted into `ms.comm` with `tp: 'oversummary'`:

```
Over 14 | Bumrah | Short & Hostile + Attacking | 1-0-4-1
"Short ball plan on the money. Top edge caught at fine leg."
```

### 10.2 Assessment Logic

Generated from `ms.currentOverBalls` array when the over ends:

- **Plan worked:** Wickets taken AND runs < 8
- **Plan backfired:** No wickets AND runs > 12
- **Disciplined:** Runs < 6, plan created pressure (3+ dots)
- **Expensive:** Runs > 12 regardless
- **Mixed:** Wickets taken but also expensive (10+ runs)

### 10.3 CSS

Over summaries styled distinctly with `.over-summary` class: monospace stats, subtle purple left border, slightly different background from regular commentary.

---

## Data Model Changes Summary

**New field on player data (`SQ` in data.js):**
```javascript
bt: 'pace' | 'spin' | 'medium'  // bowler type, added to every player
```

**New properties on `ms` (match state):**
```javascript
ms.momentum = 0;              // -100 to +100
ms.bowlPlan = 'stump';        // current bowling plan
ms.phaseApproach = null;       // {pp, mid, death} or null for manual
ms.targetBowler = null;        // bowler ID to attack
ms.respectBowler = null;       // bowler ID to respect
ms.runningStyle = 'safe';      // 'safe' | 'aggressive'
ms.aerialIntent = false;       // true if user chose "go aerial"
ms.tacticalPause = null;       // {type, summary, options, captainRec, captainMsg}
ms.droppedCatches = [];        // [{batId, runs, over}]
ms.injuredBowlers = [];        // [bowlerId]
ms.captainSuggestion = null;   // {text, action, expiresIn}
ms.lastComms = {};             // {category: [recentIndices]} for anti-repeat
ms.collapseTimer = 0;          // balls remaining on collapse penalty
ms.dotStreak = 0;              // consecutive dot balls
ms.boundaryCount = 0;          // boundaries in current over
ms.sixStreak = 0;              // consecutive sixes
ms.currentOverBalls = [];      // [{r, rn, tp, plan}] for current over
ms.overSummary = null;         // latest over summary text
ms.tempModifiers = [];         // [{playerId, modifier, ballsRemaining}]
ms.recentWicketBalls = [];     // [ballNumber] for collapse detection
ms.totalBalls = 0;             // total balls bowled this innings (for collapse tracking)
ms.batVsPace = {};             // {playerId: {runs, balls}}
ms.batVsSpin = {};             // {playerId: {runs, balls}}
ms.phaseStats = {pp:{r:0,w:0,o:0}, mid:{r:0,w:0,o:0}, death:{r:0,w:0,o:0}}
ms.pausedForPartnership = false // prevents re-triggering partnership pause
```

**New/modified properties on `G.pstats[playerId]`:**
```javascript
form: 0,              // -10 to +10 (REPLACES computed getForm)
personality: null,     // cached: 'confident' | 'disciplined' | 'neutral'
feedbackShield: false  // prevents next form crash
```

**New properties on `G`:**
```javascript
G.captainType = {};    // {teamId: 'aggressive'|'tactical'|'calm'} cached
```

---

## CSS Changes Summary

New classes added to `index.html`:

- `.over-summary` — styled bar for over summaries (purple left border, monospace stats, subtle bg)
- `.tactical-pause` — modal overlay for decision points (similar to existing `.ov` overlay)
- `.tactical-option` — clickable option card within tactical pause
- `.tactical-option:hover` — highlight on hover
- `.captain-suggestion` — subtle bar below match header for captain tips (dismissible)
- `.stats-panel` — compact live stats card
- `.stats-row` — individual stat line within panel
- `.form-hot` / `.form-cold` / `.form-terrible` — form indicator styling (glow, tint, warning)
- `.momentum-text` — colored momentum label
- `.matchup-hint` — small hint text in bowler picker (italic, muted color)
- `.over-dots` — ball-by-ball dots display (inline flex, colored spans)
- `.phase-badge` — colored badge showing current phase approach
- `.bowling-plan-selector` — plan picker grid shown with bowler selection
- `.plan-option` / `.plan-option.active` — individual plan button styling
- `.feedback-card` — post-match player feedback card
- `.feedback-option` — clickable feedback response
- `.pulse-card` — squad pulse analyst report card
