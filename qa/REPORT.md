# Cricket Director — QA Sweep Report

Sweep ran across **700** matches in **229.4s**.

## Violations by severity

- **P0** (crash / data corruption): 0
- **P1** (rules / display): 0
- **P2** (balance vs IPL norms): 502
- **P3** (commentary / UX): 0

## Top 10 most common bug types

| Count | Bug |
|---:|---|
| 21 | P2 · balance · #st innings total # outside reasonable [#,#] |
| 15 | P2 · balance · CSK top-order Ruturaj Gaikwad SR # (b=#, r=#) |
| 15 | P2 · balance · RR top-order Dhruv Jurel SR # (b=#, r=#) |
| 15 | P2 · balance · KKR top-order Finn Allen SR # (b=#, r=#) |
| 15 | P2 · balance · DC top-order Ben Duckett SR # (b=#, r=#) |
| 14 | P2 · balance · LSG top-order Mitchell Marsh SR # (b=#, r=#) |
| 13 | P2 · balance · MI top-order Rohit Sharma SR # (b=#, r=#) |
| 13 | P2 · balance · LSG top-order Rishabh Pant SR # (b=#, r=#) |
| 12 | P2 · balance · CSK top-order Ayush Mhatre SR # (b=#, r=#) |
| 12 | P2 · balance · DC top-order Pathum Nissanka SR # (b=#, r=#) |

## Top 10 most-fired commentary patterns

| Hits | Pattern (player names / numbers normalised) |
|---:|---|
| 15532 | `NAME # | NAME NAME | NAME to NAME | #-# NAME over.` |
| 6706 | `NAME NAME to NAME NAME, NAME into the gap for one.` |
| 6559 | `NAME NAME to NAME NAME, NAME to mid-wicket, one run.` |
| 6144 | `NAME NAME to NAME NAME, NAME to leg for a run.` |
| 6094 | `NAME NAME to NAME NAME, NAME single taken.` |
| 6046 | `NAME NAME to NAME NAME, NAME to third man, single.` |
| 4831 | `NAME NAME to NAME NAME, NAME to mid-on, no run.` |
| 4794 | `NAME NAME to NAME NAME, NAME and missed!` |
| 4773 | `NAME NAME to NAME NAME, NAME alone outside off.` |
| 4755 | `NAME NAME to NAME NAME, NAME it back.` |

### 1st-innings total distribution (10-run buckets)
```
   50– 59     1  
   60– 69     2  █
   70– 79     7  ███
   80– 89     2  █
   90– 99     5  ██
  100–109    15  ██████
  110–119    13  █████
  120–129    16  ██████
  130–139    26  ██████████
  140–149    42  ███████████████
  150–159    56  █████████████████████
  160–169    84  ███████████████████████████████
  170–179    87  ████████████████████████████████
  180–189    86  ████████████████████████████████
  190–199    83  ███████████████████████████████
  200–209    70  ██████████████████████████
  210–219    54  ████████████████████
  220–229    33  ████████████
  230–239     9  ███
  240–249     5  ██
```

### Bowler economy distribution (0.5 buckets, ≥12 balls bowled)
```
  0.5     3  
  1.5     3  
  2.0    11  █
  2.5    15  █
  3.0    28  ██
  3.5    38  ██
  4.0    90  █████
  4.5   117  ██████
  5.0   166  █████████
  5.5   237  █████████████
  6.0   320  █████████████████
  6.5   339  ██████████████████
  7.0   453  ████████████████████████
  7.5   448  ████████████████████████
  8.0   592  ████████████████████████████████
  8.5   533  █████████████████████████████
  9.0   568  ███████████████████████████████
  9.5   499  ███████████████████████████
 10.0   472  ██████████████████████████
 10.5   417  ███████████████████████
 11.0   391  █████████████████████
 11.5   287  ████████████████
 12.0   276  ███████████████
 12.5   210  ███████████
 13.0   190  ██████████
 13.5   119  ██████
 14.0    95  █████
 14.5    65  ████
 15.0    54  ███
 15.5    22  █
 16.0    29  ██
 16.5    22  █
 17.0     7  
 17.5     7  
 18.0     5  
 18.5     6  
 19.5     1  
 20.0     2  
```

## Match outcomes

- Super overs: **3** (0.4%)

## Per-venue 1st-innings averages

| Venue | n | avg | median | min | max | <100% | IRL par |
|---|---:|---:|---:|---:|---:|---:|---|
| arun | 70 | 173 | 173 | 74 | 226 | 2.9% | — |
| chepauk | 70 | 171 | 172 | 85 | 219 | 4.3% | — |
| chinnaswamy | 70 | 195 | 199 | 105 | 246 | 0.0% | — |
| eden | 70 | 168 | 176 | 10 | 235 | 2.9% | — |
| ekana | 70 | 159 | 164 | 76 | 222 | 2.9% | — |
| modi | 70 | 163 | 170 | 45 | 249 | 7.1% | — |
| mohali | 70 | 165 | 170 | 15 | 234 | 4.3% | — |
| sawai | 70 | 186 | 193 | 100 | 249 | 0.0% | — |
| uppal | 70 | 182 | 187 | 3 | 227 | 2.9% | — |
| wankhede | 70 | 188 | 189 | 73 | 240 | 2.9% | — |

## Per-pitch-type 1st-innings averages

| Pitch | n | avg | median |
|---|---:|---:|---:|
| balanced | 246 | 173 | 177 |
| batting | 263 | 189 | 193 |
| seaming | 49 | 148 | 149 |
| spinning | 142 | 160 | 166 |

## Bowler-type × pitch-type economy (avg econ, ≥12 balls)

| Pitch \ Bowler | pace | medium | spin |
|---|---:|---:|---:|
| batting | 9.54 (n=1646) | 10.20 (n=196) | 9.77 (n=888) |
| balanced | 9.05 (n=1431) | 9.92 (n=204) | 9.30 (n=904) |
| seaming | 7.80 (n=271) | 9.39 (n=27) | 8.68 (n=159) |
| spinning | 8.72 (n=800) | 9.63 (n=117) | 7.74 (n=494) |

## Dew chase advantage

- With dew:    368 matches, chase-win rate 59.8%
- Without dew: 332 matches, chase-win rate 46.4%
