# Full-world audit: steppe empires, inconsistencies, new code (2026-12-04)

Nein, playing the full world from the test build: steppe empires grow very fast and very wide, and the nomads don't follow the
grassland or chase food; it looks random. Three read-only sub-agents reviewed (1) the steppe and horde code, (2) inconsistencies and
redundancies across the core files, (3) everything added in runs 140-157, which was tested only in the Near East region. Items marked
**checked** were verified in the code by the main session. Line numbers are approximate.

Status 2026-12-04: **fixed** 9, 10, 19, 20, 21 and the province-size part of 1 (default-changing fixes behind `SW=oldsteppe`; see
handoff). The rest of A (the steppe redesign) to be talked through with Nein first.

## A. Why steppe empires grow too fast and too wide (default code)

1. **Herders join a khan almost automatically** (hist.js ~484, switch `khan`, on by default; **checked**). A stateless herding province
   beside a horde of 5+ area units joins at 1 − sqrt(1 − 2v) a year, v = 0.12 × join × min(1, 2 × prestige) × (0.5 + sat): up to about
   20% a year, with no reach check, no scaling for province size (no pU/pF), and its distance set to the neighbour's + 2. A second path
   adds hungry clans at a flat 15% a year to the most populous horde next door.
2. **Hordes never let go of land** (hist.js ~2660; **checked**): the yearly pass that sheds far, wasted or weakly held land runs for
   states only. Hordes also pay no garrisons and no government (burden 0).
3. **A cohesive horde's reach barely fades** (hist.js ~1850; **checked**): hReach = exp(−d/h × (1 − S)² × 4): at cohesion 0.9 a horde
   holds at a distance as a state holds at 1/25 of it; at 1, distance does not matter. On top: h × 1.4 × (1 + 0.8 riding), and herders
   cross steppe at a step cost of at most 1.5. The edge breaks away only below cohesion 0.5.
4. **Hordes have no brake from size**: scale and size stresses (pZ, pC/coord) apply to states only; the breakup at a khan's death ignores
   size and falls with prestige.
5. **Strength counts every herder at four times a state subject** (o.nomP at full weight against 0.25 × people) and then stacks lore,
   riding, readiness and prestige; `power` multiplies again by milAt with riding. **Riding enters 3-4 times in one fight** (strength,
   milAt, mobility, and the defender's × (1 + 3 riding) on nomad ground).
6. **Prestige snowballs**: gained from conquest, raids, submissions, frontier riders and coalitions; lost at 2% a year; inherited whole.
7. **Every horde border is a standing war** (`horde && t.kind === 'horde'` makes any neighbouring horde a target without a declaration).
8. **Conquest costs a horde nothing to hold** (no garrison term in its war choice; ecological penalty 0.4 against 1.2 for states).

**The designer's point, confirmed: nomads do not follow the grass.**
- A horde picks the neighbour to take or raid by border length alone (`wt = w_nbW`); grass, herd size, hunger and capacity per head
  are never used (grass only scales the chance of taking farmland).
- `hordeMigration` heads for the most populous neighbouring state's capital, otherwise a random angle; `migStep` has no grass or rain
  term ("drought" is a text label).
- `grazePass` does move clans toward better grass per head, and `followWater` moves people toward room, but the polity never follows
  its people (s.pol unchanged).
- A horde's hold on land does not depend on the land being pasture.

## B. Bugs and inconsistencies in the default code

9. **(fixed)** **Dead vassals keep counting** (**checked**, bug): `o.tribs` rises at every submission but falls only when a living vassal is absorbed
   or breaks free; when a vassal dies (hist.js ~2313) its overlord's count stays. Phantom vassals raise the war gate (+0.15 each, up to
   0.5), give a horde's followers full satisfaction for good (sat uses 0.002 × people × tribs: no unrest, clans join at the top rate),
   and push a horde over the 0.15 "thinks in kind" test (taking farmland as subjects).
10. **(fixed)** **Raids by stateless tribes are blamed on the last horde raider** (**checked**, bug): frontierPass sets `o.raidY` but not `o.raidBy`
    (society.js ~325), so an old horde raider looks recent again: punitive wars against it, mounted archery adopted for it, and states
    made tributary to a horde "worn down by raids" it never made (o.raided also counts tribal raids).
11. **Tax read before it is scaled**: `o.tax *= o.coord` runs per state inside the yearly loop, so war choices in the same loop see the
    unscaled tax of realms processed later: war choices depend on processing order.
12. **Tribute counted twice** (real tribute in tax, plus a stand-in from people × tribs in sat and kin); `ov.tribIn` is never read.
13. **Units mixed**: area against province counts in many places (crisis gate area, civil war needs 3 provinces; hordeEdge needs 8
    provinces; maxCells starts as area and is updated with counts; the opt-in settle test compares area with a count).
14. **Distance measured several ways**: dd caps reached land at 60 but counts the unreachable as 40 (nearer); civilWar uses its own
    dist × (1.2 − integ); corAt uses raw dist / h (twice dd's scale); hordeBreakup and collapse use raw steps.
15. **Roads counted twice** (the technique s.roads and built s.road both give their bonuses).
16. **Threat**: any horde neighbour counts as full threat, including one's own vassal, overlord or ally; s.thr never fades on horde-held
    or stateless land. `o.thr` (state threat memory) is computed only under the opt-in `threat`, so raided peoples never learn to ride,
    and the threat terms in complexity, colonies and readiness are dead by default.
17. **Dead or opt-in**: o.winterY never read (a killing winter on a khan's capital has no effect); craft is opt-in.
18. **localForce returns 1 for any realm without armies**, so hordes (and rebels in their first year) fight at full strength everywhere,
    while a state far from its armies fights at 0.3; and the 0.7 is split across n armies, so a large realm fights at about 0.5 even
    beside an army.

## C. The new features (runs 140-157) in the full world

19. **(fixed)** **vacuumPass treats outside backers as rebels** (bug): rivals that joined the rebels' side (novulture) get provinces back to the
    court, and rising provinces can join the foreign backer; the rebel cession can hand provinces to a backer. Fix: rebels only
    (origin.from === court or cwR).
20. **(fixed)** **The breakaway's distance test reads the wrong realm** (likely bug): `dd(a.at)` at a province the enemy now holds measures the
    enemy's distance. Fix: the general's nearest own province, or km to the capital against reach.
21. **(fixed)** **oddsAt leaves out defender terms attack() applies** (riding on nomad ground ×(1 + 3 riding), cereal yield, ecology, desert,
    tsetse, siege supply): on the steppe, campaigns aim at targets they cannot take. Fix: one shared odds function.
22. **Armies keep marching** (a new target drawn from three random hot provinces each year; an army more than 150 km off marches and
    skips the campaign that year): on long fronts most armies march most years.
23. **Army numbers follow wars, not the length of the front**; raids never set o.hot or lostAt, so an army raised against raiders waits
    at the capital.
24. **fault breaks continental empires into dozens of pieces** (each cluster of risings its own polity; cover from at most 8 armies at
    250 km; a court in two civil wars rises twice); and hordes are exempt, so it hands them weak prey.
25. **frontpop is lopsided** (pressure by people across the line: a farming province of 300k facing 10k riders gets 0.2, so the farming
    side of the nomad frontier loses cohesion; the steppe side gets 1).
26. **corrupt helps any attacker, hordes included** (bribed gates; governors wearing integration, which can spawn frontier khans).
27. **orbit has no garrison-worth test**: sparse steppe and taiga can be absorbed ring after ring by a state beside it.
28. **truce is for states only**: wars with hordes end only by the random fading.
29. **failOf steps by 0.3 the moment the treasury dips below 0** (breakaways and protection fire at any small deficit).
30. Random streams: new draws in armyYear and checkPass without rk.
31. Hardcoded: 8 armies, 4 assaults per army, odds floor 0.08, 300/250/600/150/500 km, orbit weights and rates, bandmat cap 0.6.

Checked and fine: no feature reads the region's boxes; no code hidden behind mid-line comments; no duplicate function names; NaN
guards present; hordes correctly left out of campaigns, orbit, bandwagon, momentum, intel, the river and the rebel mandate.
