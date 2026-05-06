# Cricket Director UI Redesign - Phase 1 Design Spec

**Phase 1 scope:** Match screen + Squad management screen
**Phase 2 (later):** Home, dashboard, stats, playoffs, achievements

## Design Principles

- Dark premium gaming aesthetic (keep current color palette, elevate polish)
- No scrolling during match play - everything visible at once
- Color-coded player roles throughout: blue=BAT, gold=WK, purple=AR, green=BOWL
- Monospace numbers for scores/stats, clean sans-serif for labels
- Subtle animations for state changes (wickets, boundaries, selection)
- Works on desktop and mobile (responsive)

## Color System (unchanged, just used more consistently)

```
--bg: #07090f          (page background)
--bg2: #0d1117         (sidebar, panels)
--bg3: #151b28         (cards, elevated surfaces)
--g: #00e59b           (primary accent, success, active states)
--b: #3d8bfd           (BAT role, info, secondary accent)
--o: #ffb020           (WK role, captain, warnings)
--r: #ff4d6a           (wickets, danger, errors)
--p: #a78bfa           (AR role, impact subs, special)
--bowl-green: #00e59b  (BOWL role - same as primary)
--t: #eef2f7           (primary text)
--t2: #8b97a8          (secondary text)
--t3: #556171          (muted text)
```

---

## 1. Match Screen Redesign

### Layout: Three-zone vertical stack

```
┌─────────────────────────────────────────────┐
│  SCORE HEADER (sticky, always visible)      │
│  [Team1 Badge] 186/4 (18.2)  VS  142/6     │
│  Target: 187 • Need 45 from 28 • RRR: 9.64 │
├─────────────────────┬───────────────────────┤
│  LEFT PANEL         │  RIGHT PANEL          │
│                     │                       │
│  Live Batting Card  │  Commentary Feed      │
│  (striker *, non-*) │  (scrollable)         │
│                     │                       │
│  Live Bowling Card  │  Worm Chart           │
│  (current bowler)   │  (collapsible)        │
│                     │                       │
│  Partnership        │                       │
│  Aggression Slider  │                       │
│                     │                       │
├─────────────────────┴───────────────────────┤
│  CONTROLS BAR (sticky bottom)               │
│  [▶ Play Ball] [Play Over] [Sim Innings]    │
│  [DRS] [Impact Sub] [Timeout] [Field]       │
└─────────────────────────────────────────────┘
```

### Score Header

- Sticky at top of match area (below topnav)
- Team badges: 36px round with team gradient + box-shadow glow
- Score in large monospace (1.5rem), overs in small muted text
- Center: target/required runs/required run rate in accent color
- Innings indicator dot (Inn 1 / Inn 2)
- Background: subtle gradient tint using batting team's color

### Left Panel - Live Scorecards

**Batting card:**
- Only shows batsmen who have batted (not full XI)
- Striker marked with green dot + slightly brighter row
- Non-striker marked with blue dot
- Columns: Batsman | R | B | 4s | 6s | SR
- SR color-coded: green >150, white 100-150, red <100
- Out batsmen shown with strikethrough + muted opacity
- FOW shown as small chips below the table

**Bowling card:**
- Current bowler highlighted with green row
- Columns: Bowler | O | R | W | Eco
- W color-coded: green >=3
- Eco color-coded: green <6, red >10

**Partnership box:**
- Small card showing current partnership runs(balls)
- Two batsman names with a connecting bar

**Aggression controls:**
- Per-batsman aggression sliders (existing feature)
- Show current striker's slider prominently
- Label with emoji: Defensive/Cautious/Balanced/Aggressive/All-Out
- Gradient bar from blue to red

### Right Panel - Commentary + Worm

**Commentary feed:**
- Scrollable, max height fills available space
- Each ball: [Over.Ball] [Runs badge] [Text]
- Runs badge color-coded: 0=gray, 1=blue, 2=blue, 4=green, 6=gold, W=red, WD/NB=gray
- New ball entries animate in (slide up)
- Wicket entries get a subtle red background flash
- Six entries get a gold glow

**Worm chart:**
- Below commentary or collapsible
- SVG with team-colored lines
- Target line in red dashed (2nd innings)
- Shows both teams' run progression

### Controls Bar

- Sticky at bottom of match area
- Left group: [▶ Play Ball (primary green)] [Play Over (secondary)] [Sim Innings (secondary)]
- Right group: [DRS with review count badge] [Impact Sub] [Timeout] [Field Position dropdown]
- Divider line between play controls and tactical controls
- Disabled buttons show at 25% opacity
- Play Ball button is large and prominent (the main action)

### Match Screen - Special States

**Bowler picker (when user is bowling):**
- Slides in as an overlay panel on the right side
- Shows available bowlers with overs bowled, economy
- Maxed-out bowlers (4 overs) shown disabled
- Last-over bowler shown disabled
- Click to select, panel closes

**Batsman picker (after wicket):**
- Same overlay pattern as bowler picker
- Shows remaining batsmen with their batting rating
- Out batsmen shown disabled with score
- Currently at crease shown with green indicator

**DRS prompt:**
- Modal overlay (existing pattern, polished)
- "Review or Accept?" with two clear buttons
- Shows reviews remaining

### Mobile Match Layout

On screens < 768px:
- Single column, score header stays sticky
- Batting card, then bowling card
- Commentary below (shorter max-height)
- Controls bar sticky at bottom (above mobile nav)
- Worm chart hidden on mobile (accessible via tab)

---

## 2. Squad Management Redesign

### Layout

```
┌─────────────────────────────────────────────┐
│  HEADER                                     │
│  "PLAYING XI" | Team Name                   │
│  [Overseas 3/4] [Auto Pick] [Reset]         │
├─────────────────────────────────────────────┤
│  TEAM COMPOSITION BAR                       │
│  ● 4 BAT  ● 1 WK  ● 3 AR  ● 3 BOWL  ✓    │
├─────────────────────────────────────────────┤
│  ROLE FILTER TABS                           │
│  [ALL] [BAT] [WK] [AR] [BOWL]              │
├─────────────────────────────────────────────┤
│  PLAYING XI (11 players)                    │
│  Each row:                                  │
│  [drag] [##] [Name + C badge] [form] [role] [rating] │
│  Color-coded left border by role            │
│  Click to select, click another to swap     │
│  Drag handle to reorder batting position    │
│                                             │
│  ─────── BENCH · 14 players ───────         │
│                                             │
│  Bench players (dimmed, clickable)          │
│  Click bench + XI player to swap in/out     │
└─────────────────────────────────────────────┘
```

### Interaction: Drag to Reorder

- Each player row has a drag handle (three dots) on the left
- Dragging a player shows a purple dashed drop indicator between rows
- Dropping swaps the player into that batting position
- All position numbers update automatically
- Implementation: HTML5 drag-and-drop API (dragstart, dragover, drop events)
- Touch support: touchstart/touchmove/touchend with the same visual feedback

### Interaction: Click to Swap

- Click any player in the XI: row gets green glow + border, shows "Selected - tap another to swap"
- All other rows get dashed green borders (swap targets)
- Click another XI player: positions swap instantly
- Click a bench player: bench player swaps INTO the XI, XI player goes to bench
- Click the selected player again (or press Escape): deselect
- Overseas check: if swapping would exceed 4 overseas, show warning toast and block

### Player Row Design

- Left border: 2px solid, color = role color (blue/gold/purple/green)
- Drag handle: three dots in a column, muted, becomes visible on hover
- Position number: monospace, role-colored, two digits (01-11 for XI, — for bench)
- Name: bold, white. Captain gets gold "C" badge. Overseas gets globe emoji.
- Inline stats line: Form emoji + form value, SR, Avg (small, muted text below name)
- Role badge: small pill with role color background at 10% opacity
- Rating: large monospace number, right-aligned

### Selected State (click-to-swap active)

- Selected row: green glow border, green tinted background, green text
- Inline stats replaced with "Selected — tap another player to swap"
- All other rows: dashed green border, slightly elevated on hover
- Bottom toast: "Swapping [Player Name] — click target"

### Team Composition Bar

- Horizontal bar below header
- Shows count per role with color dot: ● 4 BAT ● 1 WK ● 3 AR ● 3 BOWL
- Right side: "✓ Balanced" in green or "⚠ No WK" in gold/red
- Updates live as you swap players

### Overseas Counter

- In header: globe emoji + "3/4" in monospace
- Gold color when 3/4, red when 4/4 (full)
- If a swap would make it 5, block with red toast

### Bench Section

- Separated by a thin divider line with "BENCH · 14 players" label
- Bench players shown at 60% opacity
- Same row structure but no position number (shows — instead)
- No drag handles (bench order doesn't matter)
- Clickable for swap-in when an XI player is selected
- When XI player selected, bench rows that would violate overseas limit shown disabled

---

## 3. CSS Changes

All changes go in index.html `<style>` block. New classes added, some existing classes modified.

### New CSS classes needed:

- `.match-header` - sticky score header
- `.match-body` - two-column flex container
- `.match-left` - left panel (batting, bowling, partnership, aggression)
- `.match-right` - right panel (commentary, worm)
- `.match-controls` - sticky bottom controls bar
- `.sq-row` - squad player row (replaces current `.pr`)
- `.sq-row.selected` - green glow state
- `.sq-row.swap-target` - dashed border state
- `.sq-row.dragging` - opacity + scale during drag
- `.sq-drop` - drop indicator line
- `.sq-bench` - bench player row (dimmed)
- `.role-border-bat/wk/ar/bowl` - left border colors
- `.rating` - large monospace number
- `.ball-badge` - commentary runs indicator

### Animations:

- `@keyframes wicketFlash` - red background flash on wicket commentary entry
- `@keyframes sixGlow` - gold pulse on six commentary entry
- `@keyframes swapPulse` - green border pulse on swap targets
- Existing `slideUp` animation kept for commentary entries

---

## 4. Files Modified

- `index.html` - CSS additions/modifications (~50 new classes, ~20 modified)
- `js/ui.js` - Rewrite render functions for match screen + squad screen. Add drag-and-drop handlers. Add click-to-swap handlers.
- `js/engine.js` - No changes needed (all logic stays the same)
- `js/data.js` - No changes needed

## 5. What's NOT in Phase 1

- Home screen redesign
- Dashboard redesign
- Stats/leaderboard redesign
- Playoffs bracket redesign
- Achievements screen redesign
- Sound effects
- Player profile modals
- These are all Phase 2.
