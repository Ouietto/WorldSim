# Asabiya: handoff for the next chat (updated 2026-11-24)

Start here. The full history of decisions and every batch result up to run 111 is in the claude.ai project doc
`claude/society-sim-plan.md` (not in this repo); run 112 and later are recorded below. The code audit is the project doc
`claude/code-audit.md`. **This repo copy (docs/handoff.md) is now the master: keep it updated.** This page is the
compressed version: where things are, how to work, what is done, what is next.

## Where things are

- Repo **Ouietto/WorldSim**, working branch **`claude/rebuild-from-v052`** (last commit see git log; runs 126-157 scored, no batch
  running; best region set-up by error: `SW=nowinrain,noardfal,works,rise,nojudge KV=wbuild:0.5` (run 142, error 2.16); with
  `corrupt` added, turnover 4 realms in Mesopotamia and Egypt at error 2.22 (run 143); next: corruption phase 2 (intelligence)
  per `claude/corruption-plan.md`; step 4d (six pieces), the NaN fix, threat cohesion (not adopted), old regime vs upstarts, the newborn-tax bug and
  rebels holding what rose done; next: what makes a successor snowball, then trade ties and dynastic kinship, with Nein;
  default region fingerprint now a1a55711e6ff (seed 1 at 2500 BCE) after the 2026-11-27 NaN fixes). Clone at
  `/home/claude/worldsim` (attach with push access first). Build: `python3 src/build.py` (writes index.html; warns about code
  hidden behind end-of-line comments).
- Steppe: see the full-world audit and the steppe bug fixes below (2026-12-04); default region fingerprint now 9bde0bee2507.
- Test link: https://ouietto.github.io/WorldSim/try/current/ (build of 2026-12-07, branch commit f840b046, main 5453cf6b: everything
  through run 165: muster by default, horses survive snow, the steppe and herding fixes, horse taming at Botai, opt-in pasture, all new features opt-in; the address takes `sw=`, `kv=`, `region=`, `world=grid`). Best set-up:
  `?sw=nowinrain,noardfal,works,rise,nojudge,corrupt,intel,campaign,noarmycost&kv=wbuild:0.5` (add `orbit` and `,orbk:2` for the orbit).
- Simulation code: `src/hist.js` (main loop, politics, war, growth, techniques), `society.js` (deals, frontier horsemen,
  portions, saddle and court, rally), `herds.js` (herds, riding, mounted skill), `crops.js`, `tech.js`, `world.js` (land,
  climate fields, switches and knobs), `provinces.js`. Interface: `ui.js`, `shell.html`.

## Standing rules (Nein's)

- Push only to `claude/` branches. Update `main` only for the test build under `/try/current/` (worktree of origin/main,
  copy index.html to try/current/index.html, commit, push HEAD:main).
- Commit messages end with the Co-Authored-By and Claude-Session lines the session gives.
- Never `git reset --hard` (revert instead). Commit and push before ending a turn; no untracked or modified files left.
- Never kill processes by a pattern that can match your own command line; kill by PID. No foreground long sleeps; use
  background runs and until-loops. Don't launch probes with `( & )` or a bare `&`.
- Use `ymod` for remainders of negative years.
- Keep personal information out. Don't reverse-engineer World Climate Lab.
- Concise, sourced writing. Nein dismisses fixes that don't address observable behaviour.
- Untrusted downloads in their own folder; Python on them with `-I`.
- Pushing a change to `tools/ensemble-request.json` starts a batch and cancels any running batch on the branch.
- Working style: talk designs through with Nein first, then build when he says go; every feature has an off switch
  (`SW=no…`), strengths are knobs (`KV=name:value`); nothing hardcoded; everything should flow from incentives and
  material conditions, not labels or calendars.

## How to test

- **Batch:** edit `tools/ensemble-request.json` (`seeds "1-24"`, `end 1500`, `per 4`, `variants [{name, env}]`, first is
  the base; env like `"WORLD=prov SW=nolandvar KV=mob:0.5"`), commit, push. About 1.5–2.5 hours. Results land on branch
  `ensemble-results`. Score: worktree at the batch's commit, extract `git archive origin/ensemble-results cache` into
  `reports/`, then `timeout 280 node tools/ensemble.js --variants tools/ensemble-request.json --seeds 1-24` (always with
  `timeout`: missing cache entries make it simulate locally). If collection fails, rerun failed jobs with gh api.
- **Smoke test before every batch:** `node tools/smoke.js --seeds 1,2 --end -1000` (about 22 minutes; fails if a
  switched-on feature never fires). Batch results also list rare events that never happened in the base.
- **Single runs:** `WORLD=prov node tools/run1.js <seed> <endYear>` prints JSON with `ev` (rare events), `time.pass`
  (seconds per pass), `chk` (world fingerprint). One history to 1 CE takes about 25 minutes on the 2-core machine.
- **World-only probes** (seconds, not minutes): eval the src files as `run1.js` does, build the world with `genWorld` and
  `provinceWorld`, and call `newHistory` only if init-time fields (sod, soils) are needed. Grid coordinates for `uAtF(x,y)`:
  x = (lon + 180)/360 × W, y = (90 − lat)/180 × H.
- **Saved starts:** `SNAP_AT=<year> SNAP_OUT=<file>` saves a history (about 56 MB); `SNAP_IN=<file>` resumes it exactly.
  `node tools/snaptest.js <seed> <saveYear> <endYear>` checks that a resumed run gives the same output as an unbroken one
  (the smoke test runs it; state kept outside S, WD, TECH or run1's records would break it). In the region, about 85% of a
  run's time is before 3000 BCE. Not yet used by the batch workflow.
- **Random streams (86285219):** each pass reseeds its draws each year (`rsd(tag)`), and the big loops per province, realm, war
  or migration (`rk(key)`), from seed, pass, year and place. Any new pass that draws should call `rsd('name')` first in
  `stepG`, and any new per-province loop `rk(i)`. `SW=nostreams` is the old single stream (fingerprint 909f08663325 at 7000
  BCE, seed 1, full world, no switches); with streams the same run gives 5c951f093dca.
- **Fingerprints** (`WORLD=prov node tools/run1.js 1 -7000`, no SW): 5c951f093dca since 86285219.
- Single seeds mislead (histories are chaotic); judge by batches. Probes (regional readouts) are for diagnosis only.

## Pitfalls that cost batches this month

- A comment placed mid-line hides the rest of that line (switched off frontier raids for two batches). The build now warns.
- A new function with the same name as an old one silently replaces it (frontierPass).
- Passes run on fixed years of the decade; a yearly rate inside a decade pass is ten times too slow, and an
  "every tenth year" gate inside it may never open.
- A shared fallback stamp between decisions starved one of them (deals).
- A per-step penalty on a smoothed gradient is diluted over many small steps (front waits on crops, below).

## Testing tools built 2026-11-23 (the plan agreed with Nein)

- **Continuous error** (ensemble.js): distance from the real value in half-bands on the side a history falls (0 exact, 1 at the
  band's edge, capped at 5, never = 5); shown per target (`e1.6`) and per variant with its paired noise.
- **Fertile Crescent scorecard** (targets.js, measured in run1.js): Akkad pattern (⅔ of Mesopotamia under one realm, 2300 BCE,
  band 2700–1750), Levant ⅓ lasting (New Kingdom 1450, 2400–1200), central Anatolia ⅓ lasting (Hittites 1650, 1900–1400), Aegean
  first lasting states (Cretan palaces 1950, 2300–1600), Aegean divided until Macedon (338, 500–300), Assyrian pattern
  (Mesopotamia and the Levant under one realm, 740, 1200–600), Persian pattern (Egypt + Mesopotamia + Iran, 525, 700–330),
  Egypt's people 1.6M at 2500 (1.0–2.5) and 2.9M at 1250 (1.9–4.4) (Butzer 1976), Uruk 40k at 3000 (15–100k, Algaze 2008).
  Sources: Van De Mieroop 2016, Kuhrt 1995, Bryce 2005. Bands proposed to Nein for review. Colonies not yet measurable.
- **Random streams, saved-start check, arrivals** (see How to test and Regional mode).

## Where the simulation stands

Best so far: **run 115, 48.4%** with `SW=nowinrain,noardfal` (strains, threat, farmed share; below); run 112, 46.9%; before the land quantities, run 109, 45.6%
(mobility, horde reach, supply lines all clearly positive). Run 108 confirmed deals,
event-tied decisions and the frontier decision. Highlights at run 109: China over half united 67% of the time (real 65%),
steppe breakthroughs 5.6 a millennium (real 6.5), steppe empire life 93 years (real 96), frontier mounted archers at
1 CE 62% (real ~80%). Still never happening: separate offices, homeland secession, saddle coups, usurpers, slave coups.

Built and on (each with an off switch): prestige rules for hordes; portions for lesser khans; mounted skill as a local,
learned, sponsored skill; the frontier horsemen's decision (leave, join, ravage, rise); deals with the conquered (province
or people); rulers deciding on events (accession, raid, defeat, empty treasury); roads used by armies and techniques;
three clocks (yearly, decade, generation); mobility in battle (choose the moment, evade unless caught, strike and flee);
horde reach by cohesion and breakaways at the edge of a loose horde; supply lines cut by raids; grass as a horde's supply.

## In progress: the eastern Mediterranean and Iran (Nein's current priority)

Diagnosis (probe, two histories): farming arrives on time, but the region stays too thin for states and cities because
(1) a steppe sod rule covers half of Greece, the Levant, Anatolia and Iran; (2) fields rest too long (cropped one year in
four); (3) winter-rain dry land counts as poor cropland (annual climate data cannot tell the rain season); (4) Iran is
labelled herders' country, which bars states; (5) irrigation only on river floodplains (no springs, terraces, qanats);
(6) the state test averages density over a whole province (valleys and coastal plains invisible); (7) the sea does nothing
for the economy and there are no colonies (`seacol` is off).

Agreed direction (Nein, 15 Nov): describe land by physical quantities that every rule reads, instead of labels (water and
rain season, warmth, ground cover that changes, continuous soil, terrain with springs). Rain season currently comes from the
observed climate class smoothed into a gradient; **Nein will supply NOAA monthly rainfall means** to replace it.

First part built (switch `nolandvar`, sub-switches `nowinrain`, `nosodvar`, `noardfal`, `nofrontclim`): it greatly helps the
cradle (Greece, Levant, Anatolia, Iran populated and statebuilding by 1000 BCE in probes) but pushes Europe's farming and
states too early and puts farming states on the Pontic steppe. **Run 111:** winter-rain boost off +5.1 (significant),
sod-by-quantities off +4.7 (significant, but loses the cradle), ard fallow off +3.4, front waits on crops neutral.

**Probes, 2026-11-21 (province world):**
- Sod cover at history start, mean by region (new rule / old biome rule): Greece 0.03 / 0.62, Levant 0 / 0.53, western
  Anatolia 0.02 / 0.61, Zagros 0 / 0.53, Fars 0 / 0.29, Mesopotamia 0 / 0.22; Hungary 0.48, Pontic 0.72, Poland 0.74,
  Ukraine 0.72, Germany 0.18, France 0 under both; North China 0.15 / 0.41. So the new rule changes sod only in the cradle
  (and North China). Europe running early is the knock-on of an opened cradle (farming leaves Anatolia and Greece sooner and
  runs up the Danube, as with `medturf` in run 90), not sod in Europe. The planned "narrowed sod rule" was dropped.
- The front-waits-on-crops penalty (rate × (1 − 0.85 × |Δ summer dryness|) per edge) is diluted by the smooth gradient:
  Thessaly → Budapest 25 steps, 1.3 extra steps of delay in all (Naples → Paris 1.2, Thessaly → Saxony 1.7) against 5.7 for
  one sharp boundary. That is why it was neutral.
- Farm suitability, Levant–Iran box on the grid world: 0.236 with the winter-rain boost, 0.160 at a third, 0.122 without.

**Run 112 (launched 2026-11-21, commit 9785be5; new knob `winrain` scales the winter-rain boost):** now; winter rain off +
ard fallow off; winter rain at a third + ard fallow off; each of those two with farming diffusion 0.55 (`fd55`); all land
quantities off. Smoke test passed (22.5 min). **Result:** now 39.1; winter rain off + ard off 42.6 (+3.6); winter rain ⅓ +
ard off 44.0 (+4.9 ▲); **winter rain off + ard off + fd55 46.9 (+7.8 ▲, new best)**; winter rain ⅓ + ard off + fd55 45.7
(+6.6 ▲); all off 41.7 (+2.6). Winner vs now: Pontic steppe under farming states at 1000 BCE 42 → 100% (1%), LBK 33 → 92%
(5514 BCE), Britain 17 → 92% (3976 BCE), Western Europe first states 8 → 67% (436 BCE), population 3000 BCE 8 → 83%; costs
population 1 CE 92 → 46% (163M), Mesopotamia a third of the people 63 → 38%, frontier mounted archers 1000 CE 79 → 50%.
Near East at 1 CE: 12.5M (now 20.3, all off 5.2; winter rain ⅓ + fd55 keeps 16.8).

**Run 113 (launched 2026-11-21 ~18:25, commit 4c79afe; on the winner, `SW=nowinrain,noardfal,fd55`):** + strains; without strains (`noseas`); strains breeding ×0.5;
×2; strains with winter rain ⅓ instead of off.
**Result:** with strains 43.6; without 46.9 (+3.3 ▲); breeding ×0.5 42.3; ×2 47.2 (+3.6 ▲, same as without); with winter
rain ⅓ 44.4. Strains stack on `fd55`'s uniform slowdown and make the Atlantic end late: Britain 92% → 54% in band (3551 BCE;
×0.5: 8%, 2939 BCE), eastern North America 92% → 21%; LBK stays in band and comes nearer the real date (5251 BCE).

**Steppe threat for land use (3635f74, switch `nothrland`, knob `thrland`; run 114: neutral):** riding power of hordes and
free herders (people × herding share × (riding skill − 0.1) × horses) spreads six provinces, fading 30% each; the strongest
band within reach m against D = own people × (1 + 3 × state hold) gives L = m/(m + D) × open ground, added to the herding
logit with weight 2. Seed 1 at 500 BCE: Ordos 0.30, Mongolia 0.22, Kazakh 0.20, Pontic 0.02 (riding weak there). Counted in
`ev.thr` and checked by the smoke test.

**Run 114:** run 112's winner without strains or threat (reference); + threat; + threat ×2.5; strains instead of `fd55`;
strains ×2 instead of `fd55`.
**Result** (one job failed; rerun with `gh run rerun --failed`): reference 46.9; + threat 46.9; threat ×2.5 45.5; strains
instead of `fd55` 47.2; strains ×2 instead of `fd55` 45.5. All within noise. Strains now stand in for `fd55` (mechanism over
uniform slowdown), threat on.

**Probe, why stateless cradle provinces fail the state test (run 112 winner, seeds 1 and 2):** the herders' label (`w.nomad`)
blocks no one any more. At 3500 BCE whole-province density fails 95% of Greece's people and 70–84% of Anatolia's (Greece
then reaches states about 2000 BCE, near the Minoan palaces, so this is fine); farmland (farm × sFc > 0.35) fails about half
of Mesopotamia's people and nearly all of Fars, northern Iran and the Indus, because sF is averaged over the whole province
and only the floodplain is farmed. Steps 4 (mixed country) and 6 (state test on the densest land) reduce to this. A best-land
share from the 25 km fine cells was tried and dropped: it is about 1 everywhere (Greece 0.96).

**Farmed share (269a791a, switch `nofarmland`):** `w.fSh` = 1 where rain feeds the crop, the floodplain + fan share where the
river does (blend by rain-fed vs irrigated suitability, floor 0.05). State test: farmland = farm × min(1, sFc/fSh); crowding
= people × ((1 − pasture)/fSh + pasture)/area. Seed 2 (off → on): Mesopotamia in states at 3500 BCE 0 → 41%, at 2500 28 →
68%; Indus at 2500 0 → 41% (people 0.44 → 1.08M); Elam 42 → 74% at 2500; Egypt 61 → 72% at 3500 (already too early).

**Run 115 (269a791a):** strains + threat + farmland (base, `SW=nowinrain,noardfal`); without farmland; without threat; with
`fd55` instead of strains; run 112's winner (reference, 46.9). Smoke test passed (21.9 min).

**Run 115 result:** strains + threat + farmed share **48.4% (new best)**; without farmed share 46.9; without threat 46.6;
`fd55` instead of strains 46.3; run 112's winner 46.9 (each −1.5 to −2.1, within noise). Farmed share: Egypt one state 566 →
2476 BCE (4 → 25% in band, flagged), population 1 CE 181 → 183M (71% in band), Mesopotamia a third of the people 1386 →
3516 BCE (overshoots; real 2600), Indus still 0% in band. Base is now `SW=nowinrain,noardfal`.

**Run 116 (ef0f70b3):** ports on the run 115 winner; without ports; ports + farmed-share floor 0.15 and 0.30 (knob `fshmin`,
default 1 = 0.05).

**Run 116 result:** ports 46.1 against 48.4 without (−2.3, just inside noise; without ports the largest farming state at 1 CE
is in band 100% vs 79%, coinage 38% vs 13%); farmed-share floor 0.15 47.8, 0.30 45.1. Ports made opt-in (`SW=ports`).
Mesopotamia's first city-states stay about 1300 years early (median 4796 BCE, band 4000–3000): the farmed-land density also
feeds the founding rate (its crowding terms), up to 20× the province average on a narrow alluvium.

**Run 117:** run 115 winner (base, `SW=nowinrain,noardfal`); `nofarmrate` (farmed-land density opens the state test but the
founding rate reads the whole province); `nofarmrate` + floor 0.15; without farmed share.

**Run 117 result:** base 48.4; `nofarmrate` 46.8 (−1.6) but Mesopotamia a third of the people 17 → 50% in band (3201 BCE,
flagged) and first city-states 13 → 25% (3946 BCE, in band), while Egypt one state slips 2476 → 1161 BCE and population 1 CE
183 → 170M; `nofarmrate` + floor 0.15 46.2; without farmed share 46.9. Base unchanged (`SW=nowinrain,noardfal`). Reading:
farmed-land crowding in the rate is right for Egypt's unification and population but too fast for Mesopotamia's onset;
Egypt's first kingdoms stay ~1700 years early (5161 BCE) either way, so the onset rule itself is the next thing to look at
(the floor term 0.12 in cg and the irrigation/temple terms let crowded irrigated land found states soon after farming).

## Regional mode (built 2026-11-23, with Nein; commits ae91c0e2, fa3a94c9, 68d486a7)

`REGION=neareast` (or `?region=neareast` in the page) simulates only the Near East: core 22–42 N, 18–62 E (Greece to Persia,
Egypt); buffer: Pontic-Caspian steppe and Caucasus, Balkans and lower Danube, western Central Asia, Indus, Arabia, Nubia and
Libya, central Mediterranean (3,510 provinces, 1,052 in the core). **Principle: physics everywhere, people only in the region.**
- People: the land list `w.landIdx` is cut to the region (`applyRegion`/`regionCut` in world.js, re-made by `shoreline()`
  whenever the coast moves: the first version cut once and the first sea-level change undid it). Outside: no farm or pasture;
  anyone left there after the year's moves is removed and counted (`regionBorder`, absorbing border; about 0.2M people over
  ~20 years per history to 2000 BCE). Peoples seeded within ~1,600 km start at the nearest province inside.
- Physics over `w.landPhys` (every land unit): rivers (`waterPass`; over the cut list the Nile lost its upstream rain and Egypt
  held 0.2M at 3000 BCE against 1.0M), humid-period rain, vegetation, land albedo and land carbon (over the cut list the
  climate model saw the rest of the world bare: Near East rain change +8 mm against +48, capacity 17% short).
- Speed: seed 1 to 2000 BCE 194 s against 861 s for the full world (4.4×); a 24-seed regional batch to 1000 BCE takes about
  25 minutes. The full world is byte-identical (fingerprint 909f08663325 at 7000 BCE, seed 1, before and after every change).
- Reporting: `run1` gives `out.region` (people, border losses); `REGION_REPORT=neareast` reads the same from a full world. The
  batch tool scores only targets tagged for the region (`reg` in targets.js) and refuses to mix regional and full-world variants.
- **Validation, run 120 (region, 24 seeds to 1000 BCE) against run 117 (full world, 24 seeds):** Egypt 1.0M people at 3000 BCE
  in both; Pontic 1.0 vs 1.1; Near East 5.1 vs 5.9 (terracing arrives from outside: 36% of Near Eastern people in the world,
  none in the region); Egypt first kingdoms 5366 vs 5160 BCE; Egypt united 2201 vs 2565; Mesopotamian city-states 4686 vs
  4795; a third of Mesopotamia 3631 vs 3515. `nofarmrate` moves "a third of Mesopotamia" 8 → 42% in band in the region and
  17 → 50% in the world: the region answers a change as the world does. The Indus (buffer edge, Ganges cut off) differs: 4371
  vs 1020 BCE; trust the core only.
- **Arrivals from outside (675ce79a, Nein's idea; switch `noarrive`):** a full-world run with `REGION_REPORT=neareast` records
  in `out.arr`, per technique, crop, herd and beast: first decade held anywhere, whether inside the region's boxes, first decade
  and province held inside. `node tools/arrivals.js --write <run1 outputs>` builds the table into `src/world.js`
  (`SIMREGIONS.neareast.arr`, built from run 123; tamed beasts left out unless `--beasts`). `arrivePass` then brings each item in at the drawn year and province
  (one of the world histories' outcomes per item and seed, or none as often as the world had none), unless the region already
  holds it. Not covered: later peoples (Turks) and diseases.
- **Run 121 (7f9d7dfc, region to 300 BCE, first scorecard):** 28.3% in band, error 2.42; `nofarmrate` 26.8%, 2.51.
  **Run 122 (86285219, streams):** 25.9%, 2.49; `nofarmrate` 26.2%, 2.53; same-seed likeness 0.08 → 0.34. With less noise,
  `nofarmrate`'s Mesopotamia gain (runs 117, 121) mostly disappears (a third of the people 17 vs 21% in band). Biggest
  errors: Egypt's first kingdoms 5676 BCE (e4.5), Persian pattern never (e4.8), Indus (buffer, untrusted), Egypt united 2036
  BCE (e3.1, late), Mesopotamian city-states 4781 (e2.8; per seed 6540 to 2430 BCE), Assyrian pattern (e2.7), Egypt's people
  flat near 1.0M from 3000 BCE (1250 BCE: 1.1M, 0% in band). Uruk (27k), Akkad, Hittites, Cretan palaces near band.
- **Run 123 (675ce79a, full world to 300 BCE, streams; arrival data):** 51.0% in band, error 1.78 (new world reference; not
  comparable with 48.4, which ran to 1500 CE). Near East rows as in the region (Egypt first kingdoms 5356 BCE, Persian pattern
  17% in band). What reached the region's boxes from outside (24 histories): rice 24/24 (median 3350 BCE, Indus edge), millet
  24/24 (2700), terracing 18/24 (3300), Bactrian camels 24/24 (900), **horses 18/24 only about 640 BCE** (domesticated 2860
  BCE median: horses spread far too slowly west and south; chariots were in the Near East by about 1800 BCE).
- **Run 124 (464fa81f, region to 200 BCE, with arrivals vs `noarrive`):** 20.6% vs 24.2% (+3.6 ▲ for noarrive), error 2.65 vs
  2.61 (± 0.04), likeness 0.76. Arrivals stay on (fidelity to the world, not score). New rows: Aegean first lasting states
  2581 BCE (real 1950); one realm holding a third of the Aegean, lastingly 1516 BCE (real 338: unified about 1200 years early);
  **realms in turn holding a third of Mesopotamia 3000-300 BCE: median 2 (real about 9); Egypt 2 (real about 8), no
  intermediate periods (0.00, real about 0.22)**; first overseas colony from the Aegean or Levant coast 1241 BCE (real about
  800), about 1.8 a millennium. Usurpers never in any history (world either).
- **Run 125 (0fe93f04, region to 200 BCE; ablation switch `nosalt`, no salt anywhere):** base reproduces run 124 exactly
  (20.6%, 2.65); no salt 34.2% (+13.6 ▲), error 2.39 (−0.26 ± 0.09 ▲): Egypt's people 2500 BCE 1.0 → 1.9M (100% in band),
  1250 BCE 1.1 → 2.2M (88%), Uruk 27 → 42k, Mesopotamia a third 8 → 25%, Akkad 21 → 29%, Anatolia 38 → 54%, first colony
  13 → 25%. Onset (Egypt 5621 BCE) and turnover (1-2 realms) unchanged. Not a design: southern Mesopotamia did salt up; the
  proposed fix is salt by flood timing and drainage.
- **Plan agreed with Nein 2026-11-23** (his additions: upkeep, armies wrecking canals to provoke revolt, nobles holding provinces
  that water runs through having leverage and the state making concessions; collapse and civil wars from natural patterns, not
  hardcoded): (1) salt by flood timing; (2) works with upkeep, with water direction and leverage; (3) wrecking works in war;
  (4) civil-war factions with real power bases (governors, generals, court elites, the hungry) and fiscal collapse (treasury
  cannot pay army, elites and upkeep at once), concessions to high-leverage nobles with their long-run cost (Kassite grants,
  Abbasid iqta). Steps 1-3 built; step 4 next.
- **Step 1, salt by flood timing (cf552f2e, on by default, switch `noflush`, knob `flush`):** `floodFit()` routes each unit's
  water downstream by season (late-summer flood from summer rain and midsummer melt of cool high mountains; winter flow from
  winter rain; spring flood from snow under warm summers) and scores how well the flood falls in the fallow before the crop
  (winter grain where winters are mild); off-stem floodplains take the largest river beside them. Nile 0.73, Indus 0.73, Sumer
  0.21, Akkad 0.23, Yellow River plain 0.09, lower Volga 0.03. Salt builds × (1 − fit), the flood washes it off × fit, and
  irrigated land salts as river silt (alluvium), not the province's desert soil. **Run 126 (region):** 35.3% vs 20.6% (old salt)
  vs 34.2% (no salt), error 2.38 / 2.65 / 2.39; Egypt's people 1.9 / 2.1M (2500 / 1250 BCE). **Run 127 (world to 300 BCE):**
  52.8% vs 49.3% without (+3.5 ▲), error 1.74 vs 1.82 (▲); Egypt 1250 BCE 2.3M (100% in band).
- **Step 2, works (846dbf30, opt-in `SW=works`; knobs `wbuild`, `wsilt`, `wlocal`):** `s.wk` share of a floodplain's works in
  place; computeK and salt read min(irrigation know-how, works) instead of know-how. `worksPass` (decade, year ending 4): build at
  0.01 × wbuild × know-how × hands (farm people per km² of floodplain / 20) × (cap − W); cap = village cap (0.3 + 0.4 × wlocal ×
  flood fit) raised by a state's reach (coord × integration, × 0.6 if the treasury is below −0.3); silting 0.01 × wsilt × (1 −
  0.6 fit) × the share neither hands nor reach can keep. Probe seed 1: Egypt 4500 BCE 0.41M (was 0.80), 3000 BCE 1.02 (1.59),
  2500 BCE 1.62. **Run 128 (region):** works 31.1%, works at half build speed 33.3% vs 35.3% none (within noise), error 2.42 /
  2.34 / 2.38; onset much better (Mesopotamian city-states 3696 BCE, 63% ▲; a third of Mesopotamia 2791, 46% ▲; Egypt first
  kingdoms 4791) but Egypt's people lower (1.3 / 1.8M) and Akkad late (846 BCE).
- **Step 2b/3, flow, leverage, wrecking (2fe615ed, under `works`; switches `nowkflow`, `nowreck`):** `wkFlow()` gives each
  floodplain a feeder (largest stream in, or the big river beside it) and dep = 0.7 × (1 − fit) × min(1, rvF/0.6) of its works
  water taken there; an enemy holding the feeder shuts it (`wkCut`, counted `ev.wkCut`); `s.lev` = people downstream fed through
  a province (dealPass offers terms where lev > half the province's people). `wreck(j,x)` breaks works there and × dep in those
  fed through it (`ev.wreck`): raids by hordes or in punitive wars (0.3), punitive or raid goals on taking a province (0.35),
  failed attacks with probability 0.5 × (1 − chance of winning) (0.2), horde sacks (0.3, replacing the old cut to irrigation
  know-how). Punitive campaigns weigh targets by leverage. Probe seed 1 to 1000 BCE: 158 wrecks, gates shut 2,800
  province-years, 0.85M people depending on upstream works. **Run 129:** works at half speed with none of these, + flow, + flow +
  wreck, + flow + wreck + wlocal 1.75, and no works.
- **Run 129 (2fe615ed, region; all with works at half build speed):** none of flow/wreck 33.3%, + flow 32.5%, + flow + wreck
  33.9%, + wlocal 1.75 32.2%, no works 35.3% (all within noise; errors 2.34-2.43). Per millennium about 110 wrecks and 1,800
  province-years of shut gates. Egypt intermediate periods 21% in band with wreck (4% without); onset gains of works hold.
- **Step 4a, civil wars from real power (0d55d450, on by default, switch `nocentre`):** rebel seeds weighted by distance ×
  looseness × sqrt(people), so heartland provinces can rise; court strength = people held × (0.5 + 0.5 integ) × (0.5 + cohesion)
  × 0.6 if treasury < −0.3 × (1 − 0.5 pay owed); each rebel = its people × (0.5 + local solidarity) + half the court's people it
  can starve through works; a stronger rebel takes the capital and the court's lands (old realm ends; `ev.cFall`). **Run 130
  (region):** works + centre 34.2%, works 33.9%, centre 35.8%, neither 35.3% (within noise). Centres fall 3-5 a millennium in 23/24
  histories, but realms in turn in Mesopotamia and Egypt stay 1-2: the giants' heartlands stay one loyal block, rebels split.
  **Proposed to Nein (step 4b):** in a crisis the surplus elites (elite overproduction, `o.E` above `etOf(o)`) take sides with
  heartland rebels (rival city, governor, general), so the court counts only loyal elites; and heartland cohesion decays further
  when the realm has had no real frontier for generations (Turchin's interior decay). Tool: `tools/probes/evs.js <worktree>
  ev.cFall,...` reads event medians from a batch's cache.
- **Step 4b (dc3ab069 → e3c23662; Nein added: elites take autonomy while they can, and a ruler with the will to bend the realm
  meets lords who refuse and secede, a cascade without invasions). All of step 4 is now behind the opt-in switch `rise`, each
  piece with its own off switch: `nocentre` (court vs rebel strength, power-weighted rebel seeds; a decisive winner (≥ 1.5 × the
  court) takes the court's lands, a narrow one leaves the heartland to its lords via partitionLands, `ev.cSplit`), `novig`
  (vigilance `o.vig`: target 0.2 + 0.5 × ruler competence + 0.6 × pressure, pressure = wars and raids weighed by the enemy's power
  against the realm (`vigWar`, `vigRaid`), shock, hunger; rises 8%/yr of the gap, falls 0.6% × (1.5 − competence); low vigilance
  slackens the realm's corvee on works, speeds elite growth (× 1.3 − 0.6 vig) and weakens the court in a civil war), `noesplit`
  (surplus elite x = E/Et − 1 takes 0.6 × x × (1 − 0.5 vig) of the court's strength to the rebel nearest the capital), `noselect`
  (founders and usurpers the better of two competence draws), `nosecede` (lords' share also grows under a slack court; a ruler
  with will = (competence + aggression)/2 above 0.5 tries to take lands back, per decade 0.5 × (will − 0.5) × (lords' share −
  0.2), ×2 if broke; `lordsRefusing`: a lord refuses where (1.2 − integ) × (0.5 + solidarity) × (0.5 + lords' share) × (1 +
  water leverage) exceeds `courtHand` × exp(−distance / (2 × mean)); under 12% of the people refusing: lands back; more:
  partitionLands, `ev.secede`), `lordcrisis` (opt-in inside rise: the same test for everyone in a civil war, with the court's
  hand cut by an empty treasury, pay owed and the surplus elite).
  **Results (region, 24 histories to 200 BCE, error; none = 2.38):** run 131 works + all 2.32, all (no works) 2.44; run 132 and
  133 (vigilance answers real pressure only; lords' test rescaled so it fires) works + all 2.37, all 2.58 (▼ vs none), works +
  all without vigilance 2.48; secession 0.36 a millennium in 19/24 histories. Run 134 (lordcrisis on): works + all 2.73
  (−6.1 points, +0.33 error, both ▼): Mesopotamia fragmented 17% of decades, but still 1-2 realms in turn, Akkad never, Anatolia
  late. **Diagnosis (probe `crisis.js`, seed 1):** before lordcrisis, the leading Mesopotamian realm's civil wars took its share of
  Mesopotamia only 0.67 → 0.56, back to 0.66 within 50 years (they peel off the distant periphery); with it, the region breaks but
  no new power gathers the pieces. Defaults give exactly the flood-rule baseline (region seed 1 at 2500 BCE 1d6d68837326 at
  cf552f2e and e3c23662). **Next, to talk through with Nein:** what lets a new power gather a broken region (the Thebes, Babylon,
  Assyria pattern): successor states' competition, a rising frontier people's cohesion.
- **Step 4c (a20b3088, Nein 2026-11-24: successors seek to rebuild the empire within living memory; memory fades and borders
  harden until an upstart snowballs; confederations from long peace and trade, unified under a run of able leaders; periphery
  states fixed on the heartland leave their rear open to nomads). Inside `rise`: `nomemory` (`remember(o,cells)` when a Kingdom or
  Empire falls in civilWar or collapse: `s.mems`, `s.memAt`; `claimOf(o)`: a state whose capital lies in the lands and shares the
  old tongue family or faith, strength exp(−years / (60 + 240 × records at its capital)); `restOf(o,t)` multiplies the conquest
  value of a fellow successor by 1 + knob `claim` × strength (× 2 for the old capital); reclaimed provinces + 0.3 × strength
  integration; `ev.claimWar`, `ev.mem`), `noconf` (`confPass`, decade: neighbouring non-city states with trade > 15% of income,
  kin, no war and truce over 40 years ago, 5% a decade, form a league with `conf:true`; after 40 years a head with competence >
  0.55 absorbs members under 0.6 of its power at 0.3 × (competence − 0.55) a decade; heads under 0.4 lose members; `ev.conf`,
  `ev.union`). The exposed rear needs no rule: field armies go to the fighting and defence fades with distance from them
  (`localForce`). **Run 135 (region):** rise 33.6% / 2.55, rise without memory 2.49, without confederations 2.56, works + rise
  35.0% / **2.30 (lowest error yet; baseline 2.38, within noise)**, baseline 35.3% / 2.38. Claim wars about 9 a millennium,
  confederations about 1, unions in 12/24. Realms in turn (mean over 24): Mesopotamia 1.9 (baseline 1.8), Egypt 1.8 (1.4).
  **Seven rise-and-fall mechanisms now fire without moving turnover: proposed to Nein to stop adding and diagnose what holds the
  big realms together (who holds Mesopotamia decade by decade, how fast lost provinces return, the leading realm's power against
  its rivals).**
- **Rise-and-fall diagnosis (Nein approved 2026-11-24; probes `tools/probes/diag.js` + `diagsum.js`, `claimw.js`; region,
  seeds 1-2, baseline and works + rise):** (1) the realm holding most of Mesopotamia or Egypt is the same for 1,500-3,200 years
  in 3 of 4 histories (dynasties change inside it); (2) stress sits high without resolution: Egypt's leader in one history had
  median stress 6 from 3500 to 2500 BCE with cohesion 0.91, civil wars about every decade, never breaking (every civil war
  peels off periphery; nothing releases stress); (3) the leader is 3-27× its strongest neighbour (fragments around it);
  (4) provinces lost rarely return to the same realm (Mesopotamia 4-12%); (5) **run 136** (rise + lordcrisis, with memory): rise
  2.55, + lordcrisis 2.63, works + rise 2.30, works + rise + lordcrisis 2.68 (−11.4 points ▼), baseline 2.38; claim wars × 4
  but turnover still 2. **Claim wars (44 in two histories):** start at equal power (median ratio 0.9-1.0), last 6-8 years,
  median gain 0 provinces, the claimant wins over 30% of its rival in 8 of 44, destroys it in 4; `decisive()` (capital taken:
  annex or tribute) needs the loser much smaller (< 0.7 × provinces) or S < 0.35. **Proposed to Nein:** crisis depth scales
  with stress and breakdown releases it (elites thinned, debts and pay owed gone, people down); momentum (victories raise the
  winner's cohesion and prestige, the loser's elites hedge); bandwagoning (after a decisive win neighbours weigh submitting);
  a capable ruler leading the army counts for more (now at most about +30% via `localForce`).
- **Step 4d (4c3599eb, Nein 2026-11-24: approved all of the diagnosis proposals and added rulers learning war by fighting, able to
  snowball). Inside `rise`, each with its own off switch:** `nodepth` (civil war reaches the far share clamp(0.35 + 0.125 × stress,
  0.5, 0.9) of the realm instead of 0.6, loyal-core keep chance 0.7 × clamp(1.5 − 0.25 × stress, 0.3, 1), + floor(stress − 2) more
  rebel seeds; **and the crisis test counts provinces, not area: `nC = max(cells, 1.5 × nU)`**. Probe `psi2.js` found Egypt's leading
  kingdom holding up to 18 provinces on under 3 cells of area, so it could never have a civil war (needs 3) or shatter (needs 40);
  its stress sat at 5-7 for a millennium, almost all surplus elite at the cap (E/Et 5.2)), `norelease` (a civil war that takes ≥ 30%
  of the realm's people writes off debt and back pay and thins the elite to (0.7 − 0.4 × share) × Et; ≥ 45% forces a new house via
  `succession` with `o._fu`; realms of one or two provinces, which cannot split, get `strife(o)`: elite to 0.6 Et, debts cleared,
  people −3%, half the time a new house), `nomomentum` (`o.mom` in [−1, 1]: +0.06 per province taken from a state, −0.06 per province
  lost, ±0.024 for an assault beaten off, × 0.85 a year; force × (1 + 0.3 mom) in `localForce`, `courtHand` × (1 + 0.25 mom); a loser
  below −0.3 loosens the lords next to each province it loses and some open their gates: `ev.gate`), `nobandwagon` (`bandwagon(o)`
  after `decisive`, `breakRealm` or a war won by ≥ 8 provinces: each neighbour state at peace, not a vassal or in a league, with
  power ratio ≥ 3 (victor's power × (1 + momentum)) submits at clamp(0.08 × (ratio − 2), 0, 0.4) × (1.3 − aggression): `ev.band`),
  `nogeneral` (king's army multiplier 1.05 + 0.9 × knob `gen` × (skill − 0.5); skill `milOf(R)` = R.mil or (competence +
  aggression)/2; a usurping general starts at ≥ 0.75), `nolearn` (`learnWar` after each engagement near the king's own army: skill
  += 0.03 × knob `learn` × (1 − skill) × (won: difficulty 1 − odds; lost: 0.6); dies with him; the army's veteran core `o.vet` +0.003
  per battle won, 0.0015 lost, × 0.96 a year, force × (1 + 0.25 vet): `ev.milHi` counts rulers passing 0.85).
  **Run 137 (region, 24 histories to 200 BCE):** baseline; works + rise as run 135 (all six off); works + rise + all six; all six
  minus each one. **Run 137 was hit by a NaN bug (below) and is void;** as measured: all six 30.6% / 2.34 (run 135 config 35.0 /
  2.30, baseline 35.3 / 2.38), each piece off 2.25-2.40, all within noise; court falls 3 → 35 a millennium (the province count),
  splits 1.4 → 12, bandwagon 27, release 9, strife 550, gates 1.4, great generals 7.5; **realms in turn still 2 in Mesopotamia and
  Egypt; Egypt never without a realm holding a third.** Probe `learn.js`: kings lead in person in few battles (median 0 per ruler in
  realms of 10+ provinces, p90 1-6; the king's army is the first army only where the court's command weight is highest), so
  generals were added (11763cd6, inside `nolearn`: each army's commander skill `a.sk`, learned the same way, × CMD_M by 1 + 0.9 ×
  gen × (sk − 0.5), drifting 4%/yr back to 0.5; a usurping general brings it). Momentum stays small (p10 −0.08, p90 0.16).
- **NaN bug (fixed fae80e55; changes defaults: region seed 1 at 2500 BCE now 8068f5adcf8e):** a sea attack on a polity born that
  year read its undefined `coastN`, so the odds were NaN and the attack always failed. With learning on, NaN reached the ruler's
  skill and made his realm unbeatable and harmless (5,273 of 25,260 engagements after 2338 BCE in seed 3). Fix: `(x.coastN||0)` in
  the sea odds; `learnWar` skips engagements without finite odds. Probe `nan.js` (counts non-finite odds; 0 after the fix).
- **Why Egypt never breaks (probe `front2.js`, seed 1, works + rise + six):** Egypt's leading realm has all its people inside the
  metaethnic frontier band (`frontBand`: any neighbouring province of another people (ethDist > 0.22) or faith, however few live
  there, plus 0.75 inward) from 2500 BCE on, and cohesion 1.00 for 1,500 years; across half to three quarters of its line the other
  side has under 5% as many people as the province (empty desert). Mesopotamia's leader: 72-98% in the band, cohesion about 0.8.
  So the interior decay (asabD 0.006) never applies, power stays high (× (0.3 + S)), collapse (S < 0.12) never comes.
  Seed 2: Egypt's leader about half in the band, cohesion 0.4-0.6 (cohesion tracks the band share); half its line faces under 5%.
  **Proposed to Nein 2026-11-24:** weight the frontier by the people (or force) across it against the province's own, so an empty
  desert edge builds little solidarity. Not built.
- **Run 138 (fae80e55, NaN fixed; region, 24 histories to 200 BCE; error):** baseline **33.1% / 2.46 (new baseline)**; works +
  rise as run 135 35.0 / 2.33; **works + rise + all six 33.6 / 2.25 (▲ vs baseline, −0.21 ± 0.09; lowest error yet)**; without
  depth 2.27 ▲, without release 28.6% (▼ −4.4 points) / 2.28 ▲, without momentum 2.33, without bandwagon 2.39, without generalship
  2.32, without learning 2.23 ▲. Assyrian pattern (Mesopotamia + Levant under one realm) 0% → 29% ▲ (46% without learning), Persian
  pattern 0% → 21% ▲. Court falls 38 a millennium, splits 13, bandwagon 27, release 9, gates 1.4, great generals 6.8. **Realms in
  turn still 2 in Mesopotamia, 1-2 in Egypt; Egypt still never without a realm holding a third.** Package stays opt-in (`rise`)
  pending Nein; region config to use: `SW=nowinrain,noardfal,works,rise KV=wbuild:0.5`.
- **Cohesion from threat (5a01e2cc + d5161b5f, opt-in `thrcoh`, knob `thrk`; Nein 2026-11-24: "the threat of a threat"; a passive
  weaker neighbour should loosen a border, which then invites treachery).** `frontThreat()`: along a line with another people or
  faith, the realm across presses by power(across)/power(own) × (0.4 + 0.6 × `dispOf`) / thrk (dispOf: 1 at war or a horde;
  fought or raided within living memory, exp(−years/60); else 0.6 × its ruler's aggression); stateless people across press by
  pop × (1 + 2 × riding) / (0.5 × thrk × own pop); a realm presses fully on stateless people. The pressure spreads 0.75 inward
  only within the same realm (d5161b5f: the first version let a stateless desert province pressed by Egypt pass full pressure
  back into Egypt, probe `front4.js`). Pressure fT = max(that, `s.thr` raid and war memory); asabiya += asR × fT × s(1 − s) −
  decay × (1 − fT) × s (stateless: the same blend). Treachery (`notreach`, knob `treach`): an attack that failed on a non-capital
  province of a state with solidarity < 0.35 succeeds anyway with 0.15 × treach × (1 − s/0.35) × (1.2 − integ) × (1 if the
  attacker was stronger there, else 0.3); `ev.treach` about 3-4 a millennium.
  **Run 139 (region, error):** baseline 33.1% / 2.46; works + rise + six 33.6 / 2.25; + threat cohesion 30.6 / 2.42; without
  treachery 26.9 (▼ −6.1) / 2.49; thrk 2 (less pressure) 29.2 / 2.39; thrk 0.5 28.9 / 2.43; baseline + threat cohesion 34.2 /
  2.41. Egypt intermediate periods 13 → 29% in band ▲, Mesopotamia realms in turn median 2-3 (13-17% in band), Egypt two thirds
  under one realm later (1526 → 1326 BCE, 4% ▼), Persian pattern 21 → 4%. Reading: weaker cohesion weakens challengers as much
  as incumbents; turnover barely moves. Stays opt-in, not adopted.
- **Old regime against the upstarts (6bae9ee6; Nein 2026-11-24: successors rise believing they can win; unpaid, disloyal troops;
  elites gone over; cumbersome courts; plus foreign opportunists, frontiers the court cannot strip, the hungry joining rebels).
  Inside `rise`:** `norebmom` (rebels start with momentum clamp(0.15 × stress, 0, 0.8), the court −clamp(0.1 × stress)), `nopay`
  (`cwForce`: any state's field force × (1 − 0.4 × owed) × 0.8 if treasury < −0.3; facing its own rebels a failed attack on a court
  province succeeds at 0.25 × owed × (1.2 − integ): `ev.payDef`), `noegone` (`o.eGone` = share of the court's strength gone to the
  heart rebel, `eGain` for it, × 0.95 a year), `noovh` (strength's tax term × (1 − clamp(0.5 × (E/Et − 1), 0, 0.6))), `novulture`
  (war choice sees a court in civil war at half its power: `ev.vulture`; at the outbreak each neighbouring state joins the rebels at
  0.3 × `dispOf`: `ev.sponsor`), `nofrontload` (court force × (1 − 0.5 × share of its border facing hordes, foreign enemies or
  raiders of the last 10 years), `nohungry` (`hungAt`: 2 × (pop/K − 0.9) + pW; court force × (1 − 0.3 h), rebels × (1 + 0.5 h),
  and in the court-vs-rebel reckoning). Flags `o.cwC` / `o.cwR` set yearly by `cwPass()`. **Run 140:** 32.5% / 2.27 against 33.6 /
  2.25 (all within noise); without pay 2.42, without rebels' momentum 2.34; noegone identical (a bug, below); turnover still 2.
- **Probe `cwout.js` (civil wars in realms of 8+ provinces, seed 1):** median court kept 9 of 11 provinces, the war lasted 2 years,
  and the court stormed the rebels' capitals (decisive annex). Three causes found and fixed (4687cda4): (1) **every state born
  during the politics pass had a NaN tax** (the `o.tax*=o.coord` scaling on an unset tax) that slipped past statecraft's "not yet
  taxed" test, so its burden was reckoned on no revenue (40-430) and its **treasury started at the floor, −2**, recovering 0.03 a
  year (probe `newreb.js`): every successor was born bankrupt. The test is now `!(o.tax>=0)`. **Changes defaults: region seed 1 at
  2500 BCE now 2e9870aeb792.** (2) The elite split read `o.E` after civilWar had reset it to 0.7 Et, so no elite ever went over
  (since step 4b); now `o._eR` = the ratio when the crisis broke (also in `courtHand` for the crisis test). (3) `norebhold` (inside
  `nodepth`): the rising share goes with the rebels first (BFS from the seeds before the court's loyal provinces), the court keeps
  what stayed loyal and what the rebels cannot reach.
- **Run 141 (4687cda4, region, error):** baseline with the tax fix **34.2% / 2.44 (new baseline)**; works + rise + six 31.7 / 2.30;
  + old regime 29.7 / 2.34; + old regime + rebels hold 28.6 (▼) / 2.36; six + rebels hold 31.1 / 2.43. **Rebels hold is the first
  change to move turnover:** realms in turn Mesopotamia 2 → 3 (21% in band ▲), Egypt 2 → 3 (29% ▲); court falls 38 → 58 a millennium.
  Cost: Egypt's unification later (2311 → 1336 BCE), Akkad later; Egypt still without intermediate periods. Sponsors about 6-9 a
  millennium, vultures 3-4, pay defections about 2. Reading: the region now breaks and changes hands more, but the gatherers are
  slow; next question is what makes one successor snowball fast enough (Egypt unified about 3100 BCE, Akkad 2300).
- **Gathering trace (probe `gather.js`, seeds 1-2, full rise, 3200-500 BCE):** Mesopotamia has no realm holding a third in 50-75%
  of decades (one spell 1,860 years), Egypt 25-30%; the leading realm then is only 1.1-2.2× the next, starts a war once in 70-170
  years, is at war in 7-30% of decades, attacks 0.4-2.5 times a decade and wins about a quarter. The bottleneck is how rarely wars
  start (flat 2% a year × gate × aggression, then 10-40-year truces), not how they go. Upkeep as found: roads decay 10%/yr unpaid;
  army readiness (`o.prep`, ±15% via `stateMil`) fades in peace; walls never decayed (only sacks), garrisons are a yearly cost.
- **Gathering package (daab6200 + a2e3cbac, inside `rise`; Nein 2026-11-24, with his additions: states learn when to go to war,
  a foolish king may attack a hub or walls and get lucky, literacy and history keep the lessons):** `nowarrate` (war roll ×
  clamp(edge/1.5, 0.5, 3) × (0.6 + 0.8 aggr) × (1 + 1.5 max(0, mom)) × (0.8 + 0.4 skill); `o.edge` = best power ratio over non-allied
  neighbours, yearly in `cwPass`; a victor more than 2× the loser keeps 0.4 of the truce), `nojudge` (`fogOf`: perceived ratio ×
  exp(0.6 × (1 − 0.5 comp) × (1 − 0.6 memo) × N(0,1)); `o.les` [walled, trading, stronger] multiply the target weight; at
  `endWar` les ×= exp(0.3 × (outcome − 0.1) [+ 1.5 × min(0, trade change) for a conquered trading city]), clamped 0.3-2;
  at succession les keeps 0.2 + 0.8 × court memory of its distance from 1; `ev.lesson`), `noprotect` (`protectPass`, decade:
  a province of a realm with `failOf` ≥ 0.15 goes to its strongest-luring state neighbour at 0.15 × knob `protect` × fail × lure
  × (1 − tie); lure = clamp((power ratio − 1)/2) × (0.6 + 0.4 mom + 0.3 at war); tie = 0.6 integ + 0.3 roads + 0.2 kin; `ev.protect`),
  `noupkeep` (`unpaidOf`: walls count × (1 − 0.6 unpaid) in `defense`; walls × 0.98 a year while the treasury is below −0.3),
  `noholdback` (non-king armies × (1 − 0.5 hedge), hedge = fail × (1.3 − courtHand)), `noflight` (a city taken by force with
  trade share > 0.1 loses 0.3 × share of its people (displace) and caravans × (1 − 0.5 share): `ev.flight`). Smoke seed 2 to
  1500 BCE: protect 1.3, flight 7, lessons 567 a millennium. **Run 142 (a2e3cbac, region, error):** baseline 34.2% / 2.44;
  six + rebels hold 31.1 / 2.43; + gathering 31.7 / 2.32; **everything (six + old regime + rebels hold + gathering) 35.0 / 2.25 ▲;
  everything without judgment 35.0 / 2.16 ▲ (lowest error yet; Assyrian pattern 42% ▲, Persian 25% ▲)**; without war rate 28.9 ▼
  / 2.42 (the key piece); without protection 2.27, without upkeep 2.26, without holding back 2.31, without flight 35.3 / 2.23.
  Realms in turn now 3 in Mesopotamia and Egypt (17-38% in band); Egypt still no intermediate periods; Egypt's unification still
  late (about 1700-1900 BCE). Per millennium: court falls 53, protection 2.9, flight 3.6, bandwagon 21. Judgment as built costs
  error (fog sd 0.6 likely too thick: foolish wars weaken early states); proposed to Nein: retest with a thinner fog.
- **Corruption, phase 1 (f2ba92a1, opt-in `corrupt`, knob `corr`; plan agreed with Nein in project doc
  `claude/corruption-plan.md`; intelligence will be derived from administration, not a stock).** `corYear(o,c)` after statecraft:
  drivers D = 0.3 surplus elite + 0.25 unpaid (burden > 1, treasury < 0) + 0.15 (1 − vigilance) + 0.15 greed + 0.1 (1 − mandate)
  + 0.15 lords' share + 0.15 stretch (md/h); checks O = 0.35 records + 0.2 ledgers + 0.2 law + 0.15 roads + 0.4 practice of checks
  at the capital (≤ 0.9); target corr × D × (1 − 0.7 O); `o.cor` moves 10% a year. `corAt(o,i)` = cor × (0.6 + 0.4 far) × (1.2 −
  integ) × (1 − 0.6 chk). The take feeds the elite (+0.004 cor E a year). Channels: `nocortax` (tax × (1 − min(0.6, 0.4 cor (0.7
  + 0.6 money)))), `nocorlevy` (strength's men × (1 − 0.3 cor (0.5 + lords))), `nocorpay` (pay in the owed rule × (1 − 0.5 cor)),
  `nocoroff` (upkeep × (1 + 0.5 cor); strength's tax term × (1 − min(0.6, 0.6 cor)), replacing `noovh`), `nocorgov` (integration
  −0.003 corAt a year; failOf + 0.3 cor), `nocorgate` (a failed attack on a non-capital province succeeds at 0.06 corAt × (1 or
  0.3): `ev.bribe`). Reform: `noreflocal` (`checkPass`, decade: `s.chk` arises in a city with records > 0.3 and caravans or
  coast where corAt > 0.1 at 0.2 corAt; spreads 5% × link of the gap from neighbours; captured 3% × corAt a decade: `ev.refLoc`),
  `noreftop` (cor > 0.35, competence > 0.6, vigilance > 0.5, once in 30 years at 0.05 × (comp − 0.6) × 10 cor: chk at the
  capital 0.8, cor × 0.6, E × 0.85; backlash at 0.5 × (0.6 surplus elite + 0.5 lords): forced succession: `ev.refTop`,
  `ev.refBack`). Probe `cor.js` (seed 2 to 1500 BCE, first version): top states' cor 0.06-0.33, rising with age and surplus
  elite; 31 reforms from the top, 12 backlashes. Then local emergence loosened (corAt > 0.1 at 0.2 corAt) and spread halved
  (5%). **Run 143 (f2ba92a1, region, error):** baseline 34.2% / 2.44; best (everything but judgment) 35.0 / 2.16; **best +
  corruption 32.5 / 2.22 (within noise of best) with realms in turn Mesopotamia 3 → 4 (21-46% in band ▲), Egypt 2 → 4 (50% ▲)**;
  Akkad pattern 33%; Persian 25 → 17%, Assyrian 42 → 33%; without tax skimming 2.25, padded levies 2.31, lost pay 2.19, sold offices
  2.27, corrupt governors 35.6% / 2.18 (best score; the governors channel may hurt), bribed gates 2.28, local reform 2.34, reform
  from the top 2.35 (both reforms matter); baseline + corruption 32.8 / 2.47 (turnover unmoved without rise). Per millennium: reforms
  from the top 25, backlashes 6.8, local checks arising 0.4, bribed gates 4.6, court falls 74. Egypt still no intermediate periods.
- **Run 143 re-read (2026-11-25):** same-seed likeness is about 0.27 between variants, so ablations within about ±0.1 error are
  chaos, not mechanism. Without corrupt governors (2.18 vs 2.22) is noise, and it costs Egypt's unification (21 → 4% in band) and
  Egypt turnover (4 → 3): channel kept. Local checks arose 0.4 a millennium (the mechanism was nearly dead).
- **Local reform fixed (inside `noreflocal`; knob `refl`).** Probe `chk.js` (seeds 1-2 to 2000 BCE, best + corruption): 6-9 cities
  in the region, records above 0.3 in 3-8 of them from 2750 BCE, but they sit by the court and are well bound (integration
  0.5-1.0), so corAt there was 0.005-0.03 against the threshold 0.1; and only 1-2 had caravans > 0.2 or a coast. Now a town with
  records sees g = max(corAt, half the realm's corruption), its stake is clamp(0.3 + caravans/0.2 + 0.5 coast, 0, 1), no threshold:
  0.2 × refl × g × stake a decade.
- **Peopled frontier (opt-in `frontpop`, knob `fpw`; proposed after probe `front2.js`).** `frontWeight()`: a province on a line with
  another people or faith gets f = min(1, people across (riders × 3) / (0.5 × fpw × own people)), spread 0.75 inward as the band was;
  asabiya += asR × f × s(1 − s) − decay × (1 − f) × s (the thrcoh form). With every edge peopled it is the old band.
- **Intelligence, corruption phase 2 (opt-in `intel`; sub-switches `nosecret`, `noweakpt`; knobs `ibias`, `ifalse`, `iweak`).**
  `intelOf(o)` yearly in `cwPass`: (0.45 records + 0.25 messenger speed + 0.3 min(1, cplx/0.8)) × (1 − 0.5 unpaid) × (1 − 0.5 cor).
  Replaces the fog in the war choice: `seenPow` = power × wf^I, wf = (0.5 if in civil war) × (1 − 0.5 failOf) (a court that knows
  little sees size, not failings; this takes over the vulture discount for states); `tempOf` = exp(0.8 × ibias × (1 − I) ×
  (aggression − 0.5)) on the odds (bold overrates, cautious waits). Secrets: the court sees a rival with I + (1 − I) × 0.5 × the
  rival's corruption (leaks); a rival with I > 0.3 plants false reports, believed at 0.5 × (1 − I): seen power × (1 + 0.5 × ifalse
  × its I) (`ev.falseRep`). Weak points: the province to strike weighted × (1 + 1.5 × iweak × I × clamp(1.2 − integ − 0.7 walls)).
  With judgment's lessons on (no `nojudge`), learning per war × (0.3 + 0.7 I). Probe `intel.js`.
  Probe seed 1: intelligence 0.07-0.16 before writing; a Mesopotamian court with records 0.6-0.66 from 3000 BCE; Egypt's leader
  0.17-0.24 until about 2250, then 0.65. Egypt's frontier weight stays 0.72-0.93 (its leader then holds 0.3-0.4 of the Nile, with
  populous rivals across), cohesion 0.90-0.95. Smoke test on the combined set-up passed (8.9 min); default fingerprint unchanged.
- **Run 144 (launched 2026-11-25, region, 24 histories to 200 BCE):** baseline; best + corruption with the local-reform fix; + peopled
  frontier; + intelligence (no fog, no lessons); + intelligence with lessons; + intelligence + peopled frontier; that without
  secrets; without weak points; + peopled frontier at fpw 2; best (no corruption) + peopled frontier.
  **Result (b65baa69, error; baseline 34.2% / 2.44):** best + corruption with the reform fix 32.5 / 2.26 (run 143 without the fix
  2.22: same within noise); + peopled frontier 30.3 / 2.24; **+ intelligence 32.8 / 2.23 ▲**; + intelligence with lessons 32.2 / 2.23
  ▲; + intelligence + peopled frontier 29.4 (▼) / 2.30; that without secrets 2.36, without weak points 2.35 (both pieces pull their
  weight inside the combination); peopled frontier at fpw 2 25.6 (▼) / 2.52 (too strong); best (no corruption) + peopled frontier
  32.5 / 2.24 ▲ (Assyrian pattern 38% ▲, Persian 17%). **Intelligence is the first change to bring Egypt's unification earlier:**
  two thirds of the Nile under one realm 1786 → 2211 BCE (21 → 25% in band; with lessons 2156), a third lasting 2686 BCE; Akkad
  later (1706 → 1451). Realms in turn: Mesopotamia 4 everywhere but fpw 2 (3); Egypt 3 (best + corruption, intelligence) or 4 (with
  the peopled frontier, 54% in band). **Egypt's intermediate periods still median 0.00 in every variant** (in band 4-21%): the peopled
  frontier did not deliver its purpose (probe: Egypt's frontier weight stays 0.7-0.9, cohesion 0.9+). Local checks now arise 1.1-1.8
  a millennium in 23-24 of 24 histories (were 0.4); reform from the top 25, false reports believed about 55, lessons 430 (with
  lessons), court falls 71-77. Egypt's people still low under works (2500 BCE 1.0-1.1M, 1250 BCE 1.3-1.6M).
  **Proposed next (to Nein):** keep `intel` and `frontpop` opt-in; next a probe of Egypt's leading realm under best + corruption +
  intelligence (cohesion, stress, civil wars and how deep they reach, what holds it) before any new rule for intermediate periods.
- **Probe `egypt2.js` (2026-11-25; seeds 1-4 to 300 BCE, best + corruption + intelligence): what holds Egypt together.**
  (1) Once a realm holds most of the Nile it keeps it for 600-1,500 years (seed 1: 1200-300 BCE at 0.63-0.97; seed 4: 1800-300 BCE at
  0.97-0.98; seed 2: two realms 2200-300 BCE). Successions pass Egypt whole from one realm to the next (the court falls and the
  winner takes its lands), never through a gap. The one long gap (seed 3, 1700-1300 BCE) followed a conquest by herders' clans.
  (2) Stress after unification is almost only elite overproduction (pE): E/Et climbs over centuries to its cap 3.0 (o.E ≤ 0.12),
  psi about 2.3; otherwise psi under 1. **The treasury sits at its cap 1.0 throughout** (burden well under 1): `statecraft`'s upkeep
  = 0.28 × cplx^1.6-1.8 × (people + 12000 × land) does not depend on the elite, so a court with three times the elite its offices
  carry pays nothing for them, and the pay, corruption (unpaid officials), protection and holding-back channels never bite. Cohesion
  0.9-1.0 (0.5-0.7 when Egypt is a part of a large empire). (3) Civil wars in the realm holding Egypt: 4-8 per 1,500 years at psi
  1.5-2.7; most leave Egypt untouched (share 0.97 → 0.97: rebels rise far from the court, and Egypt is the integrated heartland);
  when the court falls, one successor takes Egypt whole.
  **Proposed to Nein:** (a) surplus elites cost the court (stipends, offices, estates): upkeep × (1 + k × (E/Et − 1)), the
  fiscal-structural link of Turchin's model, routing elite overproduction through the treasury into channels already built;
  (b) if Egypt still passes whole, fault lines inside the heartland in a crisis (provincial lords with their own people and
  water, as the nomarchs of the First Intermediate Period).
- **Elite cost (opt-in `ecost`, knob `ecost`; Nein approved (a) 2026-11-25).** First form, upkeep × (1 + 0.5 × knob × (E/Et − 1)):
  probe `egypt2.js` seeds 1, 4: Egypt's burden 0.04-0.48, treasury still at its cap (upkeep is a tenth to a third of revenue). Now
  surplus elites claim revenue: burden += 0.5 × knob × max(0, E/Et − 1) (d9fd8fe1). Probe (seeds 1, 4): burden 1.07-1.10 when E/Et
  reaches 2.5-2.7, treasury dips to 0.4-0.7, not below 0; Egypt still passes whole between realms (seed 4: one realm 2600-1139 BCE).
  Smoke test passed (11.3 min); default fingerprint unchanged.
- **Run 145 (launched 2026-11-25, region, 24 histories to 200 BCE):** baseline; best + corruption + intelligence (reference); + elite
  cost k 0.5 (knob 1), k 1 (knob 2), k 2 (knob 4); + elite cost k 0.5 + peopled frontier; best + corruption + elite cost; best + elite
  cost.
  **Result (80129177, error; baseline 34.2% / 2.44):** best + corruption + intelligence 32.8 / 2.23 ▲ (reproduces run 144); + elite
  cost k 0.5 29.7 / 2.28; k 1 30.3 / 2.32; k 2 30.8 / 2.33; k 0.5 + peopled frontier 28.6 / 2.29; best + corruption + elite cost 30.6
  / 2.28; **best + elite cost (no corruption, no intelligence) 33.9 / 2.15 ▲ (lowest error yet, within noise of run 142's 2.16)**.
  **Elite cost raises turnover:** realms in turn Mesopotamia 4 → 4 / 5 / 5 (k 0.5 / 1 / 2; 42-67% in band), Egypt 3 → 4 / 4 / 5 (k 2:
  75% in band, error 0.8); court falls 76 → 86 a millennium at k 2, provinces going over to protectors 2.9 → 6.1. Costs: Egypt's
  unification later at k 1-2 (2211 → 1231-1331 BCE), Akkad later. **Egypt's intermediate periods still 0.00-0.01** in every
  variant: Egypt changes hands more often but still whole. Elite cost stays opt-in.
  **Next (to Nein): (b) heartland fault lines**, since Egypt still passes whole.
- **Heartland fault lines (opt-in `fault`; Nein 2026-11-25 approved (b) and added: some regions stay loyal, so the court is left with
  a patchwork of unconnected pockets, and in the confusion it must choose where its troops go, which opens vacuums for more to rise,
  and on and on).** Deep crisis `deepOf` = clamp(max((psi − 1.5)/1.5, (−treasury − 0.3)/0.7, owed − 0.3)); a province's power base
  `faultBase` = (0.5 + lords' share) × (1.3 − integ) × (1 + min(1, water leverage / people)). `nofaultseed`: with deep > 0.3, rebel
  seeds drawn from the whole realm by sqrt(people) × base (spacing 0.04 rad), and not kept loyal (`ev.fseed`). `novacuum`
  (`vacuumPass`, yearly in politics after cwPass, rsd 'vac'): each court province in a civil war rises at 0.02 × knob vac × deep ×
  base × exp(−2 × army cover), cover = Σ over the court's armies exp(−km/600) (0.3 while marching), halved if cut off; it joins a
  neighbouring rebel of that war or rises as a new rebel in it; the court's armies are drawn there (lostAt) (`ev.vac`). `nocutoff`:
  provinces not connected to the capital through the court's own land lose 0.02 integration a year. `nofaultreach`: a decisive winner
  of the court's fall with other rebels beside it takes the capital and what lies nearest it; each rebel takes what lies nearest
  its own land (BFS), the rest to their lords (`ev.fReach`). Probe `egypt2.js` prints the counts.
  Probe (seeds 1, 4, best + corruption + intelligence + fault): fault seeds 110-119 a history, vacuum risings 2-11, split falls 7-9;
  decades without a realm holding a third of the Nile 53 and 0 of 271 (seed 4's empire held Egypt 2600-1277 BCE; its civil wars
  broke out elsewhere). Smoke test passed (7.9 min); fingerprint unchanged.
- **Both sides feel the war (inside `fault`; Nein 2026-11-25: losing battles costs momentum on either side, making defection and
  secession likelier, weakening troops and raising corruption as people loot the dying carcass).** `noswing` (knob `swing`):
  momentum moves (1 + swing) times as far in civil wars and fades 7% a year instead of 15% while one lasts. `nodefect`: vacuum risings
  × (1 + 2 × the court's lost momentum); a rebel with momentum below −0.15 loses provinces beside the court's land back to it at 0.05
  × (−mom) × (1.2 − integ) × min(1, 0.3 + cover) a year (`ev.defBack`). `nocarcass`: corruption drivers + 0.3 × lost momentum.
  An army now covers about 250 km (exp(−km/250); at 600 one camp covered all of Egypt). Probe with elite cost k 1 (seeds 1, 4):
  vacuum risings 2-22, rebel provinces back 3-5, gaps 126 and 20 of 271 decades (before cover was narrowed).
- **War weariness and the calculated truce (opt-in `truce`; Nein 2026-11-25: wars can become a slog; a reunifier dies, a weak heir
  starts losing and offers a truce, the rebels accept if they cannot expect to take it all within their horizon; a weary,
  war-torn people wants peace).** `noweary` (knob `weary`): each engagement kills 0.25 × 0.02 of the people of the province on the
  losing side (0.4 of that on the winning side); o.wy = 0.92 o.wy + weary × (40 × dead / people + 0.01 at war), ≤ 1.5; stress part
  pV = 0.6 wy ("a people worn out by years of war"); armies × (1 − 0.25 min(1, wy)) via cwForce. `nocalc` (knob `thor`): each year
  of a war (2+ years, both sides states, civil wars included) the years each side needs at the war's pace (lands left / net gains a
  year) against its horizon thor × (5 + 30 × ruler's aggression) × (1 + momentum) × (1 − 0.6 wy); when neither expects to win in
  time, a truce at 0.15 × (1 + 2 × custom of treaties) a year, ×2 in a new ruler's first three years (`ev.truce`, `ev.truceC`); a
  civil truce leaves each side what it holds, truce 10-40 years.
  Probe (seeds 1, 4; best + corruption + intelligence + fault + truce + elite cost k 1): truces about 1,000 a history (34-39 civil),
  vacuum risings 1-6, rebel provinces back 0-1, fault seeds about 150, split falls 12-15; gaps 110 and 7 of 271 decades. Smoke
  test passed (7.9 min); fingerprint unchanged.
- **Run 146 (launched 2026-11-25, region, 24 histories to 200 BCE):** baseline; best + corruption + intelligence; + fault; + truce;
  + fault + truce; + fault + truce + elite cost k 1 ("all"); all without vacuum risings, without defection, without the calculated
  truce, without weariness; all with vacuum at half.
  **Result (5269fd0f, error; baseline 34.2% / 2.44; per millennium):** best + corruption + intelligence 32.8 / 2.23 ▲; + fault 27.8
  (▼) / 2.41; + truce 31.4 / 2.37; + fault + truce 25.0 (▼) / 2.45; all (+ elite cost k 1) 28.1 (▼) / 2.38; all without vacuum 2.40,
  without defection 2.39, **without the calculated truce 32.5 / 2.19 ▲**, without weariness 23.9 (▼) / 2.58, vacuum at half 2.34.
  Turnover: realms in turn Mesopotamia 4-5, Egypt 4-5 in "all" variants (all without the calculated truce: 5 and 5, 50% and 75% in
  band); Egypt intermediate periods still median 0.00 everywhere (in band 8-25%). Costs: Egypt's unification 2211 → 1200-1870 BCE,
  Akkad 1451 → 400-920 BCE. **The calculated truce is far too eager:** about 340-390 truces a millennium (12 in civil wars), in
  ordinary wars of conquest too, cutting short the gathering wars and the civil wars before the cascade builds: vacuum risings 1-3 a
  millennium with it, 19 without. Weariness helps (removing it +0.20 error). Fault seeds 45-56, split falls 3-6, rebel provinces back
  under 1.
- **Probe after run 146 (seeds 1-4, all without the calculated truce):** the gaps it found all come before Egypt's first unification
  (the scorer counts only after the first realm holds a third); afterwards each court fall passed Egypt whole: Mamiya → Shimusha 1894
  BCE (0.61 → 0.60), Sariya 1227 BCE (0.70 → successor 0.69), Shimusha 874 BCE (0.72 → 0.71). The rebellion that topples the court has
  one rebel inside Egypt (nearest the capital, joined by the surplus elite); the others rise in the outer provinces. Fiscal stress now
  shows in those crises (pT, pF with elite cost).
- **Calculated truce only in a slog (5a2af056):** weighed after six years without gains or with a side's weariness above 0.5.
- **Provinces decide for themselves whether to rise (7db55b1d, inside `fault`; Nein 2026-11-25: no set number of rebels; discontented
  areas spawn their own rebels if they have the supplies or think they can win).** `riseOdds(o,i,cover,mean people)` = discontent ×
  x/(1 + x); discontent = (1.2 − integ) × (0.6 + 0.4 × another people or faith) × (1 + hunger + 2 × corAt); x = means / (0.3 + cover) ×
  (1 + 2 × the court's lost momentum), means = (0.5 + lords' share) × (1 + water leverage) × min(2, sqrt(people / realm mean)) × (1 + 0.5
  walls) × (0.5 + solidarity); cover = Σ court armies exp(−km/250) (`coverAt`). Outbreak (`nofaultseed`): each province rises at
  clamp(1.5 × knob frise × max(0.3, deep) × odds, 0, 0.9); risen neighbours band together behind the most populous; the rest stay loyal,
  connected or not; none risen: the old seeds. Yearly vacuum risings: 0.1 × knob vac × deep × odds (cover halved if cut off). Probe
  (seeds 1, 2, 4; all with elite cost k 1 and the slog truce): vacuum risings 76-399 a history, split falls 45-63, civil truces 28-44;
  Egypt's empire in seed 2 went 0.97 → 0.74-0.83 in civil wars at stress 2.8-4.2 and won it back within 20 years; after first
  unification the leader was under a third in 2-6 of 35-59 fifty-year snapshots. Smoke test passed (10.6 min); fingerprint unchanged.
- **Run 147 (launched 2026-11-25, region, 24 histories to 200 BCE):** baseline; best + corruption + intelligence; all (fault + truce +
  elite cost k 1); all without the calculated truce; without provinces deciding (old seeds); risings at half and double (frise 0.5, 2);
  without vacuum risings; without defection; without weariness; without elite cost.
  **Result (ff7443e1, error; baseline 34.2% / 2.44; per millennium):** best + corruption + intelligence 32.8 / 2.23 ▲; all (fault +
  slog truce + elite cost k 1) 30.0 / 2.35; without the calculated truce 25.8 (▼) / 2.43 (with the slog rule the truce now helps);
  **without provinces deciding (old seeds) 28.9 / 2.33, realms in turn Mesopotamia 5 (63% in band), Egypt 4 (83%)**; risings at half
  2.36, at double 2.52 (worse); without vacuum 2.34; without defection 2.49 (defection helps); without weariness 2.41 (helps); without
  elite cost 30.3 / 2.29. **Egypt's intermediate periods now median 0.01-0.03** (was 0.00), in band 8-25%. Costs as before: Egypt's
  unification 1056-1771 BCE (reference 2211), Akkad 446-1271. Truces about 240 a millennium (11 civil), vacuum risings 50 (frise 0.5:
  340; frise 2: 8, since more rise at the outbreak), split falls 20, court falls 69. None of the packages beats the reference's error;
  they buy turnover and a first trace of intermediate periods at the cost of later gathering.
- **Rebels and reunification (09a3d06c; opt-in `rebel` and `reunify`; Nein 2026-11-25).** `rebel`: `notrust` (a rebel starts at
  mandate 0.35; victories +0.02 × province; −0.01 a year while a rebel at war, against +0.006 growth), `norebweary` (weariness gain × (1
  + 1.5 × (1 − mandate)) for rebels, × 0.6 for the court), `nodrift` (knob drift: a rebel's provinces beside the court's land go back at
  [0.05 × lost momentum + 0.03 × drift × weariness × (1 − mandate)] × (1.2 − integ) × min(1, 0.3 + cover) a year), `nocashin` (a rebel's
  horizon thor × (5 + 25 × mandate) × (1 − 0.6 wy), no momentum; ahead (net gains > 0) it may make a truce without the slog when it
  cannot take all in time and the court cannot win soon; × (0.4 + 0.6 give), give = clamp(0.3 + failOf + 0.4 (comp − 0.5) − 0.6 (aggr −
  0.5)); border provinces next to the rebels up to min(5, 10 × lead × give), `ev.cede`), `nocourtclock` (the court's weariness × in every
  province's discontent). `reunify`: `nopartclaim` (a civil truce calls `remember` on the court and its rebel pieces), `nonostalgia`
  (knob nost: `qolNote` at a civil war's outbreak records food per head × works and caravans per province, once a century; `qolPass`
  each decade: decline since, faded like the realm's memory; a failed attack by a claimant on such a province succeeds at 0.3 × nost ×
  decline (`ev.nost`); the claimant's own dead count × (1 − 0.5 decline); the war choice weight on a fellow successor × (1 + nost ×
  (own decline + target's decline [+ own lost trade]))), `nomerchant` (drops the lost-trade term). Probe (seeds 1, 2, 4, all + both):
  cessions 0-3 a history, gates to claimants 7-10, provinces drifting back 1-20; after first unification the leader under a third in
  16/50, 0/46, 0/52 fifty-year snapshots. Smoke test passed (10.7 min); fingerprint unchanged.
- **Run 148 (launched 2026-11-25, region, 24 histories to 200 BCE):** baseline; best + corruption + intelligence; all; all + rebels;
  all + reunification; all + both; that without cashing in, without drift, without fragile trust, without the decline in living,
  without claims after a partition, with the old rebel seeds.
  **Result (f1e10c63, error; baseline 34.2% / 2.44; per millennium):** reference (best + corruption + intelligence) 2.23 ▲; all 2.35;
  all + rebels 23.9 (▼) / 2.43; all + reunification 30.3 / 2.34; all + both 28.1 (▼) / 2.36; without cashing in 2.41, without drift
  2.47 (drift helps), **without fragile trust 32.2 / 2.33, Egypt's intermediate periods median 0.08 (33% in band)**, without the decline
  in living 2.42, without claims after a partition 2.41, **with the old rebel seeds 27.8 / 2.28 ▲, realms in turn Mesopotamia 5 (54%),
  Egypt 5 (79%), Assyrian pattern 38% ▲, but intermediate periods 0.00**. Intermediate periods (median) now 0.02-0.08 with provinces
  deciding (all + rebels 0.04, 29% in band; all + both 0.04, 33%), against 0.00 with the old seeds: provinces deciding breaks Egypt;
  the old seeds give turnover. Per millennium (all + both): civil truces 11, cessions 1, gates to claimants 7, rebel provinces back
  0.7, vacuum risings 40, court falls 65. **Still no variant beats the reference's error; the cost is late gathering throughout**
  (Egypt's unification 1166-1941 BCE against the reference's 2211 and the real 3100; Akkad 481-1161 BCE against 1451 and 2300).
  Proposed next (to Nein): probe the early gathering under all + both (3500-2000 BCE): whether the crisis machinery breaks the first
  would-be unifiers before they consolidate.
- **Probe `gather2.js` (seeds 1-3 to 2000 BCE; reference vs all + rebels + reunification):** the crisis machinery does not break the
  first unifiers more: civil wars and collapses of realms holding a fifth of a box, 3500-2000 BCE, reference 7 (Mesopotamia) and 25
  (Egypt), mean share lost 0.26 and 0.20; all + both 11 and 17, lost 0.07 and 0.20. Weariness stays under 0.1 and mandate at 1 in the
  leading realms. But realms gather less: a realm holding a third in 13 (Mesopotamia) and 15 (Egypt) of 93 fifty-year snapshots,
  against 25 and 28 in the reference. (Seed 1's all + both history had a herders' confederation overrun both boxes 2750-2650 BCE and
  break up: chaos between histories, not the packages.) Batch evidence on what delays Egypt's unification (reference 2211 BCE): elite
  cost alone k 0.5 2066, k 1 1331, k 2 1231 (run 145); fault alone 1376, truce alone (eager) 1201 (run 146); all without the slog truce
  1546 vs all 1366, all without elite cost 1771 (run 147). So the delay is in the gathering, from elite cost at k ≥ 1, the truce and
  some part of the fault lines.
- **Run 149 (launched 2026-11-25, region, 24 histories to 200 BCE; timing):** baseline; reference; all + rebels + reunification at
  elite cost k 0.5 (knob 1) and k 1; at k 0.5 without each of: provinces deciding, vacuum risings, cut-off pockets, split falls, the
  momentum swing, defection, looting, the calculated truce, weariness.
  **Result (3448cef1, error; Egypt two thirds under one realm, median BCE; Akkad):** baseline 2.44 (2321; 1786); reference 2.23 ▲
  (2211; 1451); all + both k 0.5 2.34 (1731; 986); k 1 2.36 (1466; 1001; intermediate periods 0.04, 33% in band); at k 0.5 without:
  provinces deciding 2.43 (1401; 1031), vacuum 2.37 (1351; 1106), cut-off 2.38 (1246; 1011), split falls 2.34 (1721; 926), swing 2.41
  (1691; 1231), defection 2.45 (1576; 856), looting 2.41 (1761; 931), **calculated truce 2.27 ▲ (1606; 1236)**, weariness 2.41 (1071;
  851). **No single part causes the late gathering:** every variant with the packages unifies Egypt between 1071 and 1761 BCE and
  Akkad between 851 and 1236, against the reference's 2211 and 1451; switching any one part off does not bring it back (the spread,
  ±300 years, is within the noise of a median of 24 histories: same part, run 148 vs 149, differs as much). The gathering was already
  late in the reference (real 3100 and 2300); the packages add breaking without adding gathering. Realms in turn 2-4 in both boxes
  here (fewer than in run 147-148, noise and k 0.5).
  **Proposed next (to Nein):** strengthen gathering by material means rather than weaken breaking; candidate: the river as a highway
  (armies, messengers and grain move fast along a navigable river, so a valley's court reaches farther and binds faster: the Nile and
  the Euphrates were the roads of their unifiers).
- **Weather and rivers, as they stand (checked 2026-11-26 for Nein):** yearly rain anomalies with wet and dry runs (`weather`, climVar,
  climPersist), regional dry epochs of decades (the 4.2 ka kind), slow climate drift and humid periods; river size (`w.rvF`) is
  recomputed every 50 years from the half-century's rain (`waterPass`). A drying climate shrinks rivers; a single low-flood year is not
  modelled (the Nile's flood comes from rain far upstream and yearly flow is not kept). Nein: yearly river flow and low-water years
  for the far future.
- **The river as a highway (05eeb3fa, opt-in `river`, knob `river`; Nein approved 2026-11-26).** In `distProv`, a step between
  neighbours one of which is downstream of the other (`w.down`) costs × (1 − 0.6 × knob × nav × boats), nav = clamp((min rvF − 0.2)/0.5),
  boats = 0.5 + 0.5 × sailing known. Egypt box: 19 of 69 provinces have a downstream link with both ends rvF > 0.3; Mesopotamia 15 of
  194. Only the court's distance for now (taxes, hold, rebel odds, overextension); armies marching faster on the river and grain moved
  on it not built. Knob above 1.67 saturates (step cost floor 0.1).
  Seed 2 to 3000 BCE with and without: different histories (f1481f1c2cdb / fdad56f4de01). Smoke test with everything + river passed.
- **Weather and harvests, as they stand (for Nein 2026-11-26):** the yearly rain anomaly sets rain-fed fields' and pastures' capacity
  (irrigated land feels a quarter of it); a realm losing a fifth of its people in five dry years loses 0.25 mandate and takes a 0.5
  shock (famine rule, reading the capital's rain); hunger (people against capacity) strengthens rebels and enters each province's
  decision to rise; a floodplain feeds only as far as irrigation know-how and works allow, flood timing sets salt. Missing: a flood that
  varies (irrigated valleys were drought-proof), works that buffer bad years, granaries (cStore is only how well a crop stores).
- **The yearly flood (196d6d7e, opt-in `flood`, knobs `flood`, `flvar`; Nein approved 2026-11-26; granaries to follow).**
  `waterPass` keeps the mean flow (`s.accM`) and losses; `floodYear` (yearly, after waterPass) runs this year's rain over every
  physics unit (the weather field interpolated, with dry epochs) down the rivers with the same losses; a river province's flood fl =
  1 + flvar × (flow / running mean − 1) (mean at 3.3% a year), 0.2-3. `floodH`: fl < 1: 1 − 1.2 × flood × (1 − fl) × (1 − 0.6 works);
  1-1.3: 1 + 0.15 (fl − 1); above: 1.045 − 0.8 × flood × (fl − 1.3) × (1 − 0.7 works), 0.1-1.2; it multiplies the floodplain's gain in
  computeK (fp × (0.25 + 2.2 iw AQ)). A court whose capital is irrigated reads the flood as its drought (o.wet). Probe `flood.js` (seed 1,
  3500-3050 BCE): Egypt's flood median 0.93-1.04, lowest of 50 years 0.71-0.84, rarely under 0.7; milder than the Nile (yearly flow
  varies by about a fifth), hence `flvar`. Fingerprint unchanged.
- **Run 150 (launched 2026-11-26, region, 24 histories to 200 BCE):** baseline; reference; + river; + river 1.5; + flood; + flood swing
  ×2; + river + flood; packages (all + rebels + reunification, k 0.5, no calculated truce); + river; + river 1.5; + flood; + river +
  flood; + river + flood swing ×2.
  **Result (55d9e5f4, error; Egypt two thirds under one realm; Akkad; Egypt's people 2500 BCE):** reference 2.23 ▲ (2211; 1451; 1.1M);
  + river 2.32 (1911; 1471), + river 1.5 2.30 (1831; 1296); + flood 2.47 (1691; 1231; 1.0M), flood swing ×2 2.45 (1701; 1006; 0.9M), +
  river + flood 2.43; packages 2.27 ▲ (1606; 1236); + river 2.23 (1726; 1276), **+ river 1.5 2.23 ▲ (1966; 1226)**; + flood 2.50; +
  river + flood 2.36; + river + flood ×2 2.47. Intermediate periods 0.00-0.02 throughout. **The river does not speed the gathering**
  (Egypt's unification no earlier; neutral on error). **The flood costs error** (+0.2 to +0.25) through lower harvests on average: floodH
  is concave (a low flood loses more than a high one gains), so with floods varying about their mean the mean harvest falls (Egypt
  0.9-1.0M at 2500 BCE); and floods low enough to starve are rare. Probe `flood.js` (seeds 1-2, reference + flood, 3500-1500 BCE): Egypt
  3-5 years under 0.7 of the mean and 1-2 over 1.5 in 2,000 years, no famines recorded in Egypt or Mesopotamia (9 and 4 elsewhere in
  the region). Proposed: make the flood mean-neutral (divide by the running mean of floodH, so only the variance acts) and widen its
  swing toward the Nile's; and look again at why early unifiers do not snowball (the river alone is not it).
- **The flood made mean-neutral (9f8846ce):** each province's flood harvest h (floodH) is taken against its own running mean (3.3% a
  year): s.fh = h / mean, which computeK uses. Fingerprint unchanged.
- **Probe `egwar.js` (seeds 1-3 reference, seed 1 packages; 3500-2500 BCE): why Egypt's would-be unifiers do not snowball.** States
  holding 15% of the Nile start 1.1-1.6 wars a century; their wars of attack (11-16 per history) last a median 3-6 years, at a median
  power edge of 1.3-2.6 ×, with **0.09-0.44 assaults a year** (one every 2-10 years) succeeding 31-67% of the time: a median 0-1
  province taken per war, no war ended a province or more ahead, share of the Nile changed by 0.00-0.03 per war. The rule: in the border
  pass each frontier province facing the enemy assaults at wr × 2 = 0.06 a year × (1 + 3 × circumscription) × aggression × command aim ×
  gate, scaled by province size (`pF`), and not by the attacker's power, armies or goal. A state with two or three provinces on the front
  assaults once every few years whatever its strength, and its war fades (2% a year, 10% after eight years without gains) before it
  takes much. **Proposed to Nein: campaigns made by armies** (assaults a year from the court's field armies at the front, their
  strength and pay, and the court's goal, rather than from the number of frontier provinces).
- **Campaigns made by armies (2bf9456e, opt-in `campaign`, knob `camp`; Nein approved 2026-11-26).** `campaignPass` (yearly, after
  armyYear, rsd 'camp'): for each state at war, every pair (own province, enemy province beside it); each army not marching, within 300
  km of such a pair, makes n = camp × pay × will assaults a year (whole part plus a draw, at most 4), pay = (1 − 0.5 owed) × (0.6 if the
  treasury is below −0.3) × (1 − 0.3 weariness), will = min(2.5, aggrM × aimM × gate × (1 + momentum)); target weight sqrt(people) ×
  (1.3 − integ) / (1 + walls) × 1.5 at the enemy capital; raids for raid and captives goals, else `attack`. The border rule no longer
  attacks states or hordes for states (stateless land and hordes keep it). Probe `egwar.js` with campaigns (seed 1, reference): assaults
  0.5 a year in the leader's wars (was 0.09-0.44), all succeeding, share of the Nile +0.06 a war; fewer wars started (0.4 a century; one
  history).
- **Bugs found (2026-11-27, Nein asked for a hunt; probe `sanity.js` sweeps every 100 years for non-finite numbers in realms, rulers,
  armies and province arrays, provinces held by dead realms, capitals not held, wars with dead or ended parties):**
  1. `d.mandate||1` when a realm loses a province (and `o.mandate||1` when the lords rise against a failed land reform): a mandate of
     exactly 0 (set when a capital is taken) was read as missing and restored to about 1 (5fbe898d). Region fingerprint unchanged by it.
  2. `exitPass` in regional mode read land beyond the region's edge with capacity 0, so an empty unit gave 0/0: circE, and the tax and
     trade of every realm holding such a province, NaN (95-161 sweeps a history, defaults included; hordes and confederations at the
     edge). The land around is now valued for every land unit (4f09f635). **Changes the regional defaults**; the full world is
     byte-identical (5c951f093dca at 7000 BCE before and after).
  3. A state born during the year had its unset tax scaled by coordination (`o.tax*=o.coord`), giving NaN, which the trade income then
     carried into tax and trade for the rest of the year (7fe4e72d); statecraft already treated it as untaxed.
  Capitals not held at the sweep are transient (the next tally moves the capital to the most populous province): not a bug.
  **New regional default fingerprint a1a55711e6ff** (seed 1 at 2500 BCE; was 2e9870aeb792); full world 5c951f093dca at 7000 BCE,
  unchanged. Sweeps after the fixes (defaults, and everything on) clean but for the transient capitals.
- **Run 151 (launched 2026-11-27, region, 24 histories to 200 BCE; new baseline after the NaN fixes):** baseline; reference; +
  campaigns at 1, 0.5, 2; + flood (mean-neutral), swing ×2; packages; + campaigns; + campaigns + river 1.5; + campaigns + flood ×2; +
  campaigns + river 1.5 + flood ×2.
  **Result (097027f7, error; baseline now 33.9% / 2.37 after the NaN fixes):** reference 33.6 / 2.23; **+ campaigns 2.57, at 0.5
  2.72 (▼), at 2 2.41**; **+ flood (mean-neutral) 32.5 / 2.18 (lowest of the batch; Mesopotamia a third 71% in band, 2566 BCE; Assyrian
  pattern 33%)**, flood swing ×2 22.2 (▼) / 2.50; packages 28.6 / 2.36; packages + campaigns 2.93 (▼), + river 2.94, + flood ×2 2.83,
  + both 2.97. With campaigns Mesopotamia never gets a realm holding a third in most histories (packages + campaigns: never; Akkad
  never), Egypt's unification later still (1426 BCE to never), realms in turn 0-2; intermediate periods 0.05-0.07 with packages +
  campaigns + flood (38% in band), from fragmentation rather than turnover. Court falls 173 → 206-232 a millennium (reference).
  **Reading:** campaigns replaced the border rule's pressure, which grew with the length of a realm's front; armies are 1 + area/40 (at
  most 4), so a large realm now makes far fewer assaults than before and a small one more: nobody gathers. Weaker campaigns (0.5) are
  worst. Proposed to Nein: armies' assaults on top of the border rule (frontier fighting stays; the court's armies add focused
  campaigns), or the number of armies following the realm's men.
- **Campaigns reworked (66dc0f70; Nein 2026-11-30: both, larger realms raise more armies when the need arises, within pay and
  resources and at the risk of generals breaking the realm).** The border rule stays; armies campaign on top. `noraise`: `armyNeed` =
  clamp(min(1 + fronts (wars, raiders within ten years), 1 + men / (50,000 × knob armym)), 1, 8), men = 0.25 × people × coordination.
  `noarmycost`: burden + 0.06 × knob acost × (armies − 1). Assaults per army × clamp(sqrt(men per army / 50,000), 0.5, 2). `nobreakaway`
  (knob abreak): in armyYear, a general with 4+ more wins than losses, over 500 km from the capital, under a court holding below 0.6,
  with pay owed above 0.2 or the treasury below −0.3, at 1% × abreak × (1 + 3 owed) × (1.3 − hold) a year, keeps the provinces within
  300 km of his army (`generalBreak`; a civil war follows; `ev.gBreak`). Smoke test passed (11.0 min); fingerprint unchanged. Probe
  `egwar.js` (seeds 1-2, reference + campaigns): assaults 0-0.9 a year, success 22-45%, wars started 0.8 and 3.0 a century.
- **Run 152 (launched 2026-11-30, region, 24 histories to 200 BCE):** baseline; reference; + flood; + campaigns; + campaigns 0.5; +
  campaigns + flood; campaigns without raising by need, without army cost, without breakaways; packages + flood; + campaigns; +
  campaigns 0.5.
  **Result (e427e6c7, error; baseline 33.9% / 2.37):** reference 33.6 / 2.23; + flood 32.5 / 2.18; **+ campaigns 35.8 / 2.09 ▲**, at 0.5
  35.6 / 2.10 ▲, + campaigns + flood 34.4 / 2.11 ▲; campaigns without raising by need 2.07 ▲, **without army cost 37.2% / 2.02 ▲
  (lowest error yet)**, without breakaways 2.09 (identical: breakaways never fire, 0 in 23 of 24 histories); packages + flood 26.4 (▼)
  / 2.31, + campaigns 31.1 / 2.16 ▲, at 0.5 2.22. With campaigns: Egypt two thirds 2216-2301 BCE (reference 2166; real 3100), Akkad
  1596-1791 (reference 1516; real 2300), Mesopotamia a third 2496-2806, realms in turn Mesopotamia 4-5 (up to 54% in band), Egypt 3-4
  (up to 50%), Assyrian pattern 33-58% ▲ (941 BCE without army cost; real 740). Intermediate periods still 0.00-0.01. Assaults about
  1,800 a millennium, court falls 147-160 (reference 173). **The first change in many runs to improve gathering and error together.**
  Breakaway conditions (owed > 0.2 or treasury < −0.3, 4 net wins, 500 km, hold < 0.6, more than one army) almost never meet.
- **Probe `gbreak.js` (seeds 1-2 to 1000 BCE, reference + campaigns):** of 3,000-4,000 army-years in states with two armies or more
  (about 1% of states), net wins ≥ 4 in 24-373, over 500 km from the capital 444-1,016, hold below 0.6 in 8-81, pay owed or treasury
  empty 433-535; all at once 0. A general's tally ran over the whole history and took every nearby loss (median net wins −22 and −3);
  courts with two armies held at 0.87-1.0. Armies stand at the capital in most years (median 0 km). **Fix (e9b9c8c4):** recent record
  (wins and losses fading 10% a year; 3+ recent wins, more than twice the losses), the court's weakness in any form (failOf ≥ 0.15,
  mandate < 0.5, owed > 0.2, treasury < −0.3), one army enough, 2% × abreak × (1 + 3 owed) × (1.3 − hold) a year. Probe again: still 0
  breakaways in both histories (to be looked into). Fingerprint unchanged.
  Second probe (seed 2 to 1500 BCE, the new conditions over every realm's armies, 120,000 army-years): led by the king 15,839, recent
  record 947, over 500 km 626, court weak 18,890, record + far 19, all 2: **500 km was the block** (most realms here are smaller).
  a6a663a1: far = beyond the court's own reach (dd > 0.7 h; the breakaway's seat dd > 0.5 h): far 3,458, all 13, still about 0.1 a
  history. 2e931ff5: a winning record = more recent wins than losses, at least 2; 5% a year when all hold. Probe (seeds 1-2 to 1000
  BCE): all conditions in 124 and 213 army-years, **breakaways 1 and 8** (about 0.4-3 a millennium). Fingerprint unchanged.
- **Run 153 (launched 2026-12-01, region, 24 histories to 200 BCE; C = reference + campaigns without army cost):** baseline; reference;
  C; C + fault + rebels + reunification with the old rebel seeds; C + fault; + rebels; + rebels without fragile trust; + rebels +
  reunification; + truce (no calculated truce); + packages (elite cost k 0.5); C + flood; C + fault + rebels + flood.
  **Result (e558ac7b, error; realms in turn Mesopotamia / Egypt):** reference 2.23 (4 / 3); **C 36.9% / 2.03 ▲ (4 / 3)**, reproducing
  run 152; C + fault + rebels + reunification with the old rebel seeds 2.13 ▲ (4 / 4, Egypt 54% in band); C + fault 2.18 (2 / 2); +
  rebels 2.29 (2 / 2); + rebels without fragile trust 2.19 (2 / 3); + rebels + reunification 2.15 (3 / 3); + truce 2.12 ▲ (2 / 2);
  packages 2.14 ▲ (3 / 2); **C + flood 2.12 ▲ (4 / 4)**; C + fault + rebels + flood 2.16 (2 / 2). Intermediate periods 0.00-0.01 in
  every variant. Egypt two thirds: C 2301 BCE, with the breaking parts 1511-2066. Court falls: C 147, with provinces deciding 109-125
  (fewer), vacuum risings 73-185. **Reading:** on top of campaigns, provinces deciding to rise lowers turnover (Mesopotamia 4 → 2):
  many small risings that the court's armies put down, fewer falls of the court; the old rebel seeds keep turnover. No breaking part
  yet gives intermediate periods with campaigns. (Breakaways never fired in this run: it predates the fixes.)
- **Holding back in campaigns (ddf6db71, `nocamphold` inside `campaign`):** a non-royal army's assaults × (1 − 0.5 × hedge), × (1 −
  hedge) against rebels in a civil war (hedge = failOf × (1.3 − courtHand), from `noholdback`). Smoke test passed (8.5 min);
  fingerprint unchanged.
- **Run 154 (launched 2026-12-01, region, 24 histories to 200 BCE):** baseline; reference; C (campaigns, no army cost, breakaways and
  holding back working); C without holding back; without breakaways; breakaways ×2; C + flood; O (C + fault + rebels + reunification,
  old seeds); O + flood; O + weariness truce; O + truce + elite cost k 0.5; C + fault + rebels + reunification with provinces deciding.
  **Result (b695b7f2, error; realms in turn Mesopotamia / Egypt; per millennium):** reference 2.23 (4 / 3); C 33.3% / 2.11 ▲ (4 / 3;
  breakaways 2.9, court falls 160); C without holding back 2.04 ▲ (5 / 4); without breakaways 2.15 ▲ (4 / 3); breakaways ×2 36.4% /
  2.06 ▲ (5 / 4, Egypt 58% in band; Assyrian 46% ▲, Persian 33% ▲; 5.7 breakaways); C + flood 2.17; **O 35.6% / 2.06 ▲ (5 / 4, Egypt
  67% in band, Persian 33% ▲; vacuum risings 241)**; O + flood 2.23; O + weariness truce 2.22; + elite cost 2.20; C + fault + rebels +
  reunification with provinces deciding 2.17 (3 / 3; court falls 117). All within noise of each other (2.04-2.17). Intermediate periods
  0.00-0.02 everywhere. Egypt two thirds 1776-2306 BCE, Akkad 1281-1821. Breakaways and the old-seed package raise turnover to 5 / 4,
  the most yet; holding back does not help; the flood costs a little on top of campaigns.
- **Probe `egtrans.js` (O, seeds 1-4 to 300 BCE; holder of Egypt by the scorer's rule each decade):** first holder of a third 1720,
  2280, 2120, 2760 BCE (real about 3100); 2, 5, 5 and 10 changes of holder; decades without a holder after the first: 16, 10, 1 and 0
  of 271 (0.06, 0.04, 0, 0; real 0.22). Kinds of change: a realm already in Egypt grew 11, a realm from outside Egypt 6, a rebel of the
  old holder 5. **Gaps came only when the holder fell to its own rebels** (16 and 9 decades in seeds 1 and 2: the old realm gone, the
  rebel needing a century to gather a third). **Holders mostly held a third to a half of the Nile (0.33-0.60 at the change):** Egypt is
  chronically split between two or three middling realms, the largest of which nearly always clears a third, so a change of holder
  needs no gap (seed 4: an Egyptian kingdom and an empire from outside traded the lead five times in 70 years at 0.40-0.53 each).
  Real Egypt was the opposite: long unification under one court, broken by deep collapses. Next: what stops an Egyptian realm from
  taking the whole valley once it holds half.
- **The swarm (2026-12-03; Nein asked for sub-agents to look at the code from several sides) and probe `egrival.js`.** Probe (O, seeds
  1-4 to 1000 BCE; Egypt's two largest realms each decade): leader share median 0.29-0.79, second 0.10-0.22, leader 1.5-5.5 × the
  second's power, **at war with it in 0-10% of decades**, never allied, same tongue family always, same faith never; the leader's
  assaults on anyone in Egypt won 2-4% (19-38 of 527-1,819). Walls (probe, seed 2): 0 in every Egyptian and Mesopotamian province to
  2750 BCE (not the cause). Sub-agents: (war code) wall growth never fading, war gains and peace thresholds in area units, decisive()
  needing the loser under 0.7 × the winner's size, 'break' goals splitting rivals, rare wars weighted by border length; (holding code)
  reach against the valley's length, the scalar-stress cap, **nC ≥ 40 sending any realm of 27+ provinces into the confederation
  break-up (civilWar(o,true)) since nodepth counted provinces**, area mix-ups (o.cells is area after the yearly tally, so real >= 15 in
  the lords' rules never holds for a Nile realm of 3-7 area units); (history) the last rival is worth more than its taxes (the
  frontier it removes), a court granary against the flood, peace disarming the court while levies sit with the lords, cultural
  unification before political, the river as supply line. Checked in the code: o.cells = max(1, o.cA) after the tally (line 2277).
- **Built (c1676063; Nein 2026-12-03, adding: generals build competence by waging war, some naturally good, but resting on the
  society):** `shatter` (opt-in; the break-up only for nC ≥ 80), `units` (opt-in; war gains counted in provinces (war.nA, war.nD) for
  peace, cession and the want; decisive when the loser has under 0.7 × the winner's people or ≤ 2 provinces; annex outright under 0.15 ×
  the people; the lords' rules in society.js on provinces), and inside `campaign`: `nocampodds` (target weight × the court's reckoned
  chance `oddsAt`, none below 0.08: the army waits) and `nomilschool` (school of war `milSchool` = clamp(0.25 + 0.25 veterans + 0.2
  written memory + 0.3 recent years at war (o.mexp, 5% a year), 0.15, 0.85); new generals drawn about it ± 0.15, drift back toward it in
  peace, replaced 4% a year). Fingerprint unchanged. Smoke test (O + shatter + units): no roads built in either history by 1000 BCE
  (FAIL on that check only; roads need the technique at the capital; seed 1 had none before either). Rival probe (seeds 1-2): success
  in Egypt 5.5-7%, top two never at war.
- **Run 155 (launched 2026-12-03, region, 24 histories to 200 BCE):** baseline; reference; C (now with odds and school); without
  odds; without school; + shatter; + units; + both; O; O + both; O + both with provinces deciding; O + both + weariness truce.
- **Probe `egrival.js` with border detail (O + shatter + units, seeds 1-2 to 1000 BCE):** Egypt's two largest realms **border each
  other in only 5-7% of decades** (other realms or stateless land between them); **the leader is at peace 83-89% of decades** and at
  war with others in 11-16%; its assaults inside Egypt (543 and 477, mostly the border rule) won 30-35 (6-7%). So the leader rarely
  fights at all, rarely touches its main rival, and gains little from what it attacks.
- **Run 155 result (493be9f6, error; realms in turn Mesopotamia / Egypt):** reference 2.23 (4 / 3); **C (campaigns without army cost,
  now with target odds and the school of war) 36.7% / 2.00 ▲ (4 / 4, Egypt 63% in band; Assyrian pattern 54% ▲, 1116 BCE; Persian 25%
  ▲, 516 BCE): lowest error yet**; without target odds 2.17; **without the school of war 2.24** (the school matters most); C + shatter
  2.14; **C + units 25.8% (▼) / 2.39; shatter + units 2.47 (units hurts)**; O 2.17; O + shatter + units 2.22; with provinces deciding
  2.23; + weariness truce 2.27. Intermediate periods 0.00-0.01 everywhere. Egypt two thirds: C 2186 BCE; Akkad: C 1706 BCE (best yet;
  real 2300). Breakaways 2-4 a millennium. Roads built in 19-24 of 24 histories in every variant (the smoke test's FAIL on roads was
  chance). Next: which part of `units` hurts (war counts, capital capture, lords), and how Egypt's leader comes to fight at all
  (at peace 83-89% of decades, rarely bordering its rival).
- **Probe `absorb.js` (C, seeds 1-3, 3500-1000 BCE, per millennium; Egypt / Mesopotamia):** wars started 25-37 / 64-82; bandwagon calls
  20-22 / 29-62, **submissions 0-0.4 / 1.6-19.6** (the 3 × power cutoff: Egypt's realms are 1.2-2.4 × each other); became vassals 2.4-7.2
  / 4.8-10.8; vassals absorbed 0.8-4.4 / 0.8-4.0; joined a league 0-0.8 / 0; stateless provinces taken in 21-27 / 80-105.
- **`units` split (6a4cd9a2):** `nounitwar`, `nounitcap`, `nounitlord`, `nounitband` (bandwagon after a war won by 8 provinces, not 8 area).
- **Material bandwagon (0ce72d6e, opt-in `bandmat`, knob `bandk`; Nein 2026-12-03: judge it by material conditions, no hard caps):**
  `bandwagonM`: for each neighbour (state, not vassal, not in a league, not allied, not at war with the victor; at war elsewhere
  allowed, × 1.5), submits at clamp(0.5 × bandk × pw × (0.6 + failOf) × (1 + momentum) × (1.3 − its ruler's aggression) × (1.2 − 0.5
  cohesion), 0, 0.6), pw = the victor's best odds on its border provinces (`oddsAt`). Fingerprint unchanged.
- **Audit of fixed gates (docs/gates-audit.md; two sub-agents, Nein asked what else is still hardcoded):** about 20 consequential
  gates (crisis outcome by size class, collapse cutoff, capital capture, war goal by label and coin, war and tribute ratios, fixed
  peace chances and truces, vassal calendar and ratio, step in failOf, claims only for Kingdoms and Empires, the lords' area floor and
  12% flip, leagues only for City-states, confederation calendars, ...) and a dozen lesser. To be replaced in themed, opt-in batches
  after talking each through with Nein.
- **Run 156 (launched 2026-12-03):** baseline; reference; C; C + bandmat; C + units; units without each of its four parts; units with
  the bandwagon test only; bandmat + that test; bandmat + shatter.
- **Probe `absorb.js` with bandmat (C, seeds 1-2):** Egypt submissions 0.4 a millennium (unchanged), Mesopotamia 4.8-5.2.
- **Probe `odds.js` (C, seeds 1-2 to 1500 BCE; every assault by a state on another state's province):** Egypt 150 and 188 assaults,
  **won 45% and 39%**; Mesopotamia 517 and 798, won 26%. Attacker/defender medians: strength^0.8 1.1-1.4, cohesion equal, military
  equal, reach 0.82-0.88 / 0.82-1.00, armies near 0.48-0.50 each, defender integration 0.75, threat 1.17, rough 1.15 (Mesopotamia
  1.6), walls 1.00. **State against state, Egypt is not hard to take.** The 2-7% found earlier was the leader's assaults on anyone in
  Egypt, nearly all on stateless provinces, which resist (rally, dense villages). So Egypt's realms grow slowly because they rarely
  fight each other (few wars, rarely adjacent) and spend their effort on dense stateless land that holds out; stateless land has no
  peaceful way into a state.
- **Run 156 result (77f44a93, error):** C 36.7% / 2.00 ▲ (reproduces run 155); C + bandmat 2.11; C + units 27.2% (▼) / 2.35; units
  without war gains in provinces 2.12 ▲, without capital capture by people 2.25, without the lords on provinces 2.27, without the
  bandwagon test in provinces 2.39; units with the bandwagon test only 2.12; bandmat + that test 2.15; bandmat + shatter 2.14.
  **The part of units that hurts is war gains counted in provinces (`nounitwar` recovers 0.23)**: with Nile provinces counted one by
  one, wars count as won or lost far sooner and end on terms early. Bandwagon changes do not help (submissions are not the block:
  probe absorb.js). C stays best; intermediate periods 0.00 everywhere.
- **Falling into a state's orbit (cce6a5f6, opt-in `orbit`, knob `orbk`; Nein 2026-12-03: stateless villages come in by protection,
  food, marriage and kinship, trade, prestige and a history of friendliness, falling over time into a powerful neighbour's orbit).**
  `orbitPass` (yearly, rsd 'orbit'): for each peopled stateless province, each neighbouring state pulls reach × friendliness × (0.3 ×
  protection + 0.25 × food + 0.2 × kin + 0.15 × trade + 0.1 × prestige), each part with an off switch (`noorbprot`, `noorbfood`,
  `noorbkin`, `noorbtrade`, `noorbprest`): protection = raid threat × min(1, the state's armies within reach); food = the village's hunger ×
  (1.1 − the state's pressure); kin = 0.6 same tongue family + 0.4 same faith; trade = caravans on both sides; prestige = min(1, state
  people / 20 village people) × min(1, age / 200); friendliness = 1 − exp(−years since that state last assaulted it / 40) (`hostBy`).
  The strongest pull deepens s.orb: + rate × orbk × pull × (1 − 0.7 solidarity) × (1 − orb) − 0.01 orb; another state's pull waits for
  the old orbit to fall under 0.05; joins at 0.05 × orb² a year with integration 0.3 + 0.4 orb (`ev.orbit`). Fingerprint unchanged; smoke
  test passed. **Probe (seed 1, C + orbit at rate 0.02): Egypt's people stateless 60% (4000 BCE), 45% (3500), 36% (3000), 13% (2000)**:
  much of the Nile stayed outside any state through the age of unification, so no realm could hold most of it; orbits only 0.05-0.09
  at the 90th percentile, 69 villages joined in the whole region by 2000 BCE. Rate raised to 0.05.
- **Run 157 (launched 2026-12-03):** baseline; reference; C; C + orbit at 1, 0.5, 2; orbit without each of its five parts; O + orbit.
  **Result (8d8213fb, error; Egypt two thirds; Akkad; realms in turn Mesopotamia / Egypt):** C 2.00 (2186; 1706; 4 / 4); C + orbit 2.15
  (2206; 2011; 4 / 3); at half 2.16 (2036; 1716; 4 / 3); **at double 28.6% / 2.09 (Egypt two thirds 2631 BCE, 38% in band, the earliest
  yet; Akkad 2511 BCE, real 2300; Mesopotamia a third 3256 BCE, too early; 6 / 4)**; without protection 2.03 (2166; 2081; 5 / 3); without
  food 2.15; without kinship 2.10; without trade 2.16 (identical to with: caravans in stateless provinces are about 0, the trade part
  never acts); without prestige 2.08; O + orbit 2.06 (5 / 4, Egypt 71% in band, Persian 25%). Villages joining: 99 (half), 274, 619
  (double) a millennium; without kinship 97 (kinship carries most of the pull). Intermediate periods 0.00 everywhere. **The orbit at
  double solves much of the gathering's timing** (Egypt 400 years earlier, Akkad 800 years earlier than C) at equal error; it costs the
  Assyrian pattern (54% → 13%) and puts Mesopotamia's first third too early. Trade needs another measure (goods ties, not caravans).
- **Full-world audit (docs/fullworld-audit.md; Nein 2026-12-04, playing the whole world: steppe empires grow very fast and very
  wide, and the nomads don't follow the grass).** Three read-only sub-agents (steppe code; inconsistencies; the features of runs
  140-157 in the full world). **Probe `steppe.js` (seed 1, full world to 1 CE): the largest horde reached 3,782 area units (about 38M
  km², 1.5× the Mongol Empire at its height) by default, 4,256 with C and 4,439 with C + orbit: the overgrowth is in the old code.**
  Hordes of 800+ units already in 3000 BCE (Turkmenistan), confederations of 2,000+ units only 5-11 years old, booms and busts; hordes
  in the taiga and subarctic (central Siberia, Yakutia, Kola; a confederation of 840 units and 2.5M people in northern Canada in 200
  BCE). Khan joins about 10,000 provinces a run.
- **Auto playback speed in the page (fb8ab2b7; Nein 2026-12-04: the early game fast, slowing as states form; presentation only):** a
  sixth speed button, Auto, now the default: flat out (as Max) until the first state, then years per second = 400 / (1 + 4 log10(1 +
  people in states / 100,000)): about 80 at a million, 45 at ten million, 30 at a hundred million (floor 15). Histories unchanged.
- **Steppe bug fixes (default-changing; `SW=oldsteppe` restores the old history exactly; region fingerprint now 9bde0bee2507, full
  world at 7000 BCE unchanged 5c951f093dca):** (1) `o.tribs` is recounted each year as the living vassals (dead vassals kept counting:
  war gate, the followers' satisfaction, the horde's kin test); (2) raids by stateless tribes (frontierPass) are kept in `o.tRaidY` and
  no longer refresh the last raiding realm's date (`raidY`, `raidBy`): no punitive wars, riding or tribute for raids a horde never
  made; "worn down by raids" now needs raids by that horde (`byRaid`); readiness and vigilance read raids of any kind (`anyRaidY`); (3)
  khan joins (both paths) take the province's size into account (`pF` from the horde's frontier province). Opt-in features, defaults
  unchanged: vacuum, defection and the rebel cession act only for the court's own rebels (`cwR`), not outside backers; the general's
  breakaway reads the distance of his realm's province nearest his army (`genSeat`), not the enemy's; the campaign's odds (`oddsAt`)
  now share the assault's own odds (`assaultOdds`: walls and supply, riders on the steppe, desert, tsetse, kin, schools, tropics,
  grain, ecology, and mobility; `nooddsfull` for the old). Refactor checked by fingerprint. Smoke test passed (24.8 min).
  **Probe steppe.js (seed 1, full world to 1 CE), old / fixed: largest horde 3,782 / 2,882 area units; khan joins 11,753 / 8,462;
  breakthroughs 9 / 1.** Largest horde at 3000, 2500, 2000, 1500, 1000, 500 BCE, 1 CE: old 836, 3752, 426, 2616, 2550, 2817, 2040;
  fixed 1366, 2078, 232, 467, (23), 316, 676. Smaller after 2000 BCE but still far too large early, and a confederation of 2.4M people
  in North America (47 N, 118 W) at 1 CE: herding where there are no herd animals, to check. The design (grass, reach, followers,
  shedding) is the real cause; to talk through with Nein.
- **Orbit, trade part (8e06e2cc; agreed with Nein after run 157):** `orbGoods`: what the village's land yields that the state is short
  of (salt, ores, timber, spices: the largest yield × shortage) plus half the state's surplus of city wares; replaces caravans (about 0
  in stateless land) in the trade part. Seed 1 to 2500 BCE, C + orbit at 2: 626 villages joined against 602 without the trade part.
- **Test build updated (main 5d0f5da7 from branch 8e06e2cc):** Auto speed, steppe fixes, orbit goods ties.
- **Steppe: what was already planned (Nein 2026-12-04: "I thought we had all of this planned already").** Yes: herds, winters and
  hungry herders (run 91), hardship unites and bounty debt, prestige rules the steppe (2026-11-12), portions and frontier khans,
  settling by what the land pays and thinking in kind, reach by cohesion (deliberately: distance costs a cohesive horde almost
  nothing), breakaways at a loose edge, supply, clans following the rains (grazePass). Run 109 matched breakthroughs (5.6 a millennium,
  real 6.5) and steppe empire life (93 years, real 96); horde area was never a target. Not covered: the horde does not follow its
  clans (targets by border length, migrations to the richest state or at random). Agreed: build only that (opt-in), add horde area
  to the scorecard, fix herding where there are no grazing animals; then a full-world batch before anything else.
- **Opt-in `pasture` (knob `pastk`): the horde follows its clans to the grass.** `grassGain(i,j,m)`: grass per head at j if a clan of m
  herders came, against at home once it left (s.grass over people × max(0.3, herding share)), to the power pastk, clamped 0.25-4.
  `nopastwar`: in the border pass a horde province weighs each neighbour (enemy, rival horde or stateless) by it, with a clan of 12%
  of its herders, and takes stateless land poorer than its own more slowly (× min(1, gain)). `nopastmig`: a hungry horde (drought or a
  hard winter) heads for the best of 40 places within 15 steps (gain − 1 − 0.03 × steps), and on the way prefers pasture with room
  (log of grass against herders plus 5% of the migrants) instead of general room; a horde grown rich still heads for the richest
  state (`ev.pastM`). `nopastfollow`: a horde's clan that moves to stateless grass (grazePass) brings it in with the chance hReach at
  its distance (`ev.pastF`). Defaults unchanged (9bde0bee2507).
- **Herding where there are no grazing animals (bug fix, default-changing; `SW=oldherd` restores):** every farming hearth seeded
  herding know-how (sheep, goats, cattle) at 0.6, including the maize hearth (turkeys and dogs), the eastern North American (dogs),
  the Andean (llamas, which the herds pass tames separately) and the Chinese and New Guinean (pigs). Probe `amherd.js` (seed 1): by
  2500 BCE herding know-how over 0.3 in 764 provinces of North America and 1,378 of South America, hence herders' confederations on
  the prairies and in the north. Now hearths carry `graze` (1 for sheep and goats, cattle, goats; 0 for pigs, dogs, turkeys,
  llamas); herding reaches China and the Americas only by spreading. In the default (emergent) origins the flag sits on crops.js
  WILD (`graze`, passed to the hearth). Probe after the fix (seed 1): herding know-how in 0 provinces of the Americas through 1500
  BCE; in China 0 at 4000 BCE, 1,057 of 2,587 at 3000, 2,356 at 2000 (real: sheep, goats and cattle reach China about 3000-2500
  BCE). Full world fingerprint (seed 1, 7000 BCE) now 3226ddeaf05c (`oldherd` gives 5c951f093dca); region unchanged. Note also: the Siberian taiga counts 95% herders by 4000 BCE
  (its share is herding against farming, and farming is impossible there), with herding know-how in 830 of 945 provinces.
- **Run 158 (launched 2026-12-04; full world, seeds 1-16 to 1 CE):** full world with the steppe and herding fixes; old (oldsteppe,
  oldherd); pasture; pasture without war choice, migration, follow; pasture at double (pastk 2). Probe (seed 1, pasture alone, before
  the herding fix): largest horde 176 (2500 BCE), 711 (2000), 1684 (1500), 2579 (1000): one seed, no clear change.
- **Run 158 result (671b57b5; 16 seeds, full world to 1 CE; score / error):** fixed defaults 40.2% / 2.07; old (oldsteppe,
  oldherd) 42.4 / 2.05 (n.s.); pasture 40.9 / 2.05; without war choice 41.9 / 2.06; without migration 41.1 / 2.08; without follow
  40.2 / 2.04; at double 41.1 / 2.08 (none significant). **Largest horde (median area units), old → fixed → pasture: at its largest
  4,562 → 3,855 → 3,840; at 1000 BCE 2,124 → 780 → 288; at 1 CE 1,716 → 298 → 776** (largest state about 450). Per seed the horde at a
  date swings from 20 to 3,000 in every variant (boom and bust), and every history has a peak of 2,900-5,000. The fixes shrink the
  hordes at a given date; **nothing tested touches the peak, and pasture has no clear effect.** **Cost of the herding fix: the horse
  guard broke (first horse 2908 BCE → about 600 BCE; real 3500)**, and with it breakthroughs 6.0 → 2.0 a millennium, frontier
  archers at 1 CE 73% → 38%, eastern steppe united 57% → 21%. Population at 3000 BCE improved (63 → 59M, in band 31% → 75%).
- **Probe `horse2.js` (seed 1, herding fix):** wild-horse country with herders: 60-95 E from 5500 BCE (39 provinces, 100 by 4000),
  east of 95 E from 3000 BCE; west of 60 E (mild winters) from 7000 BCE. Best taming progress 0.0023 a decade (needs 1): about 4,300
  years from the herders' arrival. Before, China's pig farmers carried herding from 7500 BCE and the Liao tamed it after about 4,500
  years. Real: herders on the Pontic-Caspian steppe about 4800 BCE (Khvalynsk), Botai about 3500, so about 1,300 years: the rate was
  tuned against the bug. New knob `htame` (horse taming rate, default 1).
- **Run 159 (launched 2026-12-04; full world, 16 seeds to 1 CE):** fixed defaults; old; htame 2, 3, 4; pasture with htame 3.
- **Run 159 result (c9a12316; score / error; first horse, median):** fixed defaults 40.2% / 2.07 (533 BCE, 0% in band); old 42.4 /
  2.05 (2908 BCE at 43 N 115 E, the Liao); **htame 2: 40.3 / 2.06, first horse 3248 BCE (100% in band), at 48 N 69 E in all 16
  histories (Botai's country; Botai is 53 N 69 E, about 3500 BCE)**; htame 3: 41.7 / 2.02, 4043 BCE (38%); htame 4: 41.7 / 2.02 ▲,
  4473 BCE (0%); pasture + htame 3: 39.0 / 2.09. With htame 2: breakthroughs 6.5 a millennium (88% in band; fixed 2.0, old 6.0),
  frontier archers at 1 CE 68% (81%), at 1000 BCE 78% (real 0-15%), eastern steppe under one power 24% (old 57%, real 60%).
  Largest horde at its peak 3,500-5,000 in every history of every variant (between 5000 and 200 BCE, most often at 37 N 64 E or 34 N
  63 E, the Kopet Dag and Herat country); none of the changes moves it. Proposal to Nein: htame 2 as the default with the herding fix.
- **Probe `hpeak.js` (seed 1, fixed defaults; stopped at 2150 BCE by a container restart):** the largest horde reaches 3,116 area units
  (2,423 provinces, 5.6M people) at 4650 BCE in Kazakhstan, aged 39, with no horses anywhere yet; confederations of 1,700-2,800
  come and go within a century (4800-4600 BCE). Frontier joins 150-330 a half-century. The reach of a cohesive horde (barely fading
  with distance; riding adds at most ×1.8) lets herders on foot hold most of the steppe. Put to Nein: reach mainly from how fast
  people move (horses, camels, wagons), cohesion second.
- **Default (Nein 2026-12-05, "make that the default along with the herding fix"):** horse taming rate 0.008 (run 159's htame 2; knob
  `htame` now scales that; `oldherd` keeps 0.004 and with `oldsteppe` restores the old history, 5c951f093dca at 7000 BCE). Region
  fingerprint unchanged 9bde0bee2507; full world at 7000 BCE 3226ddeaf05c (no horse yet by then). Test build updated.
- **Horde reach by speed (Nein 2026-12-05: "the reach should be limited by how fast his people can move. Since his people are his
  troops they should have to maybe defend territory, so that should be taken into account when expanding"):** design put to him
  (speed sets reach, cohesion only a mild factor; a horde fights with the men within a ride of the fight; men tied down by exposed
  pasture; the edge beyond reach drifts off). Nein: guarding clans count fully when attacked at home; when a border is genuinely
  threatened, quieter borders send men, taking travel time into account; the interior can be mustered too, at a cost to unity or by
  causing division. Refined design put to him (muster by need with arrival by speed, quiet borders thinned and open to neighbours,
  interior muster paid in herds and in debt to the clans, the khan's character choosing how far to call). Nein: go.
- **Opt-in `muster` (knobs `hspd`, `hcall`, `hcost`; built 2026-12-05):** `nohspeed`: a horde's reach factor is its speed, 1 on foot,
  + 0.5 wheels, + 3 × riding (rideAdm), + 1.5 camels in the desert (× hspd), replacing 1.4 × (1 + 0.8 riding); hReach fades with
  distance × (1.3 − 0.6 cohesion) instead of × 4(1 − cohesion)²; clans join a khan (both paths) × the fade of the khan's court's
  season ride (400 km × speed; fade exp(−max(0, km − 150)/R)). `nohmen`: musterPass (yearly, before politics) puts each horde's land
  into blocks of 5×5 grid cells (about 500 km) with their fighting men (herders whole, others a quarter); a horde attacks with the
  share of its men within a season's ride of the province (home block whole) and defends with those within 0.35 of it, inside the
  strength (strength × share)^scaleExp instead of × hReach. `nohguard`: men on pasture beside another realm stay (0.7 of them at war
  with it, 0.3 otherwise): they defend in full but do not attack. `nohcall`: a block whose attackers last year outmatched its men (the
  largest Ua/Ud, halved each year) above 1.3 − 0.5 competence − 0.3 (boldness − 0.5) calls the others: each sends (excess × hcall) ×
  (1 − guard) × its fade to the front, arriving there and leaving home thinner (`ev.call`). `nohcost`: senders' herds × (1 − 0.04 ×
  sent), the interior's unity − 0.03 × sent, owed + 0.3 × men called / all men. `nohdrift`: the far edge (farthest province by km) can
  ride off whatever the cohesion, at 0.3 × hedge × ((1 − reach there) + looseness below 0.5), against the khan's men there. Defaults
  unchanged (9bde0bee2507; full world 3226ddeaf05c). Probe hpeak.js seed 1 (muster): khan joins 20-60 a half-century (default
  150-530), largest horde about 1,500 at 4650 BCE (default 3,116), several confederations of 1,000-1,800 come and go 4850-4450 BCE,
  growing by submissions and taking land rather than joins.
- **Run 160 (launched 2026-12-05; full world, 16 seeds to 1 CE):** defaults; muster; muster without each of its six parts; muster +
  pasture.
  **Result (029d29f2; score / error; largest horde at its peak, at 1000 BCE, at 1 CE, medians in area units):** defaults 40.3% / 2.06;
  4,161, 1,072, 1,075. **muster 41.7 / 2.03; 2,763, 438, 785**; without speed 41.9 / 2.06, 4,000 (speed is what lowers the peak);
  without men at the fight 42.8 / 2.03, 2,521; without guards 41.1 / 2.02, 2,754; without the call 40.7 / 1.99, 2,865; without its
  cost 41.5 / 2.01, 2,954; without edge drift 40.2 / 2.07, 2,847; muster + pasture 42.4 / 2.01, 2,506 (none significant). Per seed,
  muster's peaks fall between 3450 BCE and 1 CE, most after 1000 BCE (default: 2800-200 BCE, many before riding). With muster:
  confederations of 20+ provinces 108 → 240, their median life 77 → 42 years; steppe empires of 1M km²+ live 59 years (94; real 96,
  in band); eastern steppe under one power 24% → 0% (real 60%); breakthroughs 6.5 → 4.0 (in band); frontier archers at 1000 BCE 78% →
  41% (real 0-15%), at 1 CE 68% → 54% (real 80%); horse unchanged (3228 BCE). Events a millennium: calls 1,946, edge ride-offs 74
  (default 0: the old edge rule, cohesion below 0.5, never fires), khan joins 9,348 → 3,111, hungry joins 1,635 → 1,075,
  submissions 44 → 72. Still: a peak of about 28M km² (the Mongol Empire's was 24M; the Xiongnu's 4-9M). Smoke test with SW=muster passed (20.9 min).
- **Why the confederations grow so large with horses (Nein 2026-12-06; probe `hgain.js`, muster, seeds 1-3 to 1 CE):** largest horde
  at 3000 BCE (run 160): muster median about 170 area units (21-733), default about 780; three muster histories still peak on foot
  (1,400-3,100, 3450-2200 BCE). **Every one of the 24 largest confederations was born from its predecessor's breakup at a khan's
  death ("A confederation held together by one leader rarely outlives him") or an edge riding off, holding 1,300-3,800 units at
  birth; in life they gained only 40-1,750 from free land and nothing from rivals or states.** hordeBreakup keeps the khan's camps
  (distance 2) and splits the rest into connected pieces, but the rest of a contiguous horde is one piece, so the heir's successor
  confederation takes nearly all of it; each generation then adds free land (more with horses: a season's ride 520-2,000 km at the
  peak, against 400 on foot) and hands it on. Land at the peak spans 3,000-6,000 km from the capital, beyond reach, but the edge
  rule's far cluster (dd capped at 60, so everything beyond 36 counts as far) is often more than half the horde, so it does not fire
  for the giants. Proposed to Nein: split at a khan's death by reach (each claimant keeps what a season's ride reaches from his own
  camp; the rest to further claimants or the clans), and fix the edge cluster. Nein: go.
- **Inside `muster`: `nohsplit` and `nohedgekm` (2026-12-06).** Split by reach: at a khan's death, rival heirs sit at the most populous
  camps outside the house (at least half a season's ride from the capital and a full ride from each other, up to four); each heir's
  following grows outward from his camp over the horde's own land within a season's ride of it (first come); the land beyond every
  heir goes back to the clans; then the old tests (1-3 successors, 50,000 people, 6 area units, 0.6) (`ev.split`). Edge by km: the far
  edge is the land beyond a season's ride of the camp, connected to the farthest province, with no cap at half the horde. Defaults
  unchanged (9bde0bee2507).
- **Probe hgain.js with the split (seeds 1-2):** largest confederations 1,500-2,550 (before 2,260-3,460), now born from the far edge
  riding off (1,450-3,150 units at birth), since the whole land beyond the old khan's reach became one horde. Fixed inside
  `nohedgekm`: the lesser khan leading the edge away keeps only what a season's ride reaches from his own camp; the rest of the edge
  goes back to the clans. Defaults unchanged (9bde0bee2507).
- **Run 161 (relaunched 2026-12-06 with the edge fix; full world, 16 seeds to 1 CE):** defaults; muster (with both); without split;
  without edge by km; as in run 160 (without both); without the call; muster + pasture.
  **Result (2f61edd5; score / error; largest horde at its peak, 1000 BCE, 1 CE, medians in area units):** defaults 40.3% / 2.06;
  4,161, 1,072, 1,075. **muster 42.2 / 2.01; 1,597, 443, 391** (largest state 422 and 447); without split 40.0 / 2.08, 1,951; without
  edge by km 42.4 / 1.99, 1,939; as in run 160 41.7 / 2.03, 2,763; without the call 39.8 / 2.07, 1,773; **muster + pasture 42.2 / 1.97;
  1,466, 336, 400** (no error change significant; muster + pasture −0.08 ± 0.07). Per seed, muster's peaks 1,350-2,400, at 1850 BCE-1
  CE. With muster: **frontier archers at 1000 BCE 10% (in band 56% ▲; defaults 78%)**, at 1 CE 56% (68%; real 80%); steppe empires of
  1M km²+ live 88 years (real 96); breakthroughs 4.5 (6.5; in band); confederations of 20+ provinces 108 → 374, median life 77 → 46
  years; **eastern steppe under one power 0% (24%; real 60%) ▼**. Events a millennium: splits 341, edge ride-offs 68, calls 2,932, khan
  joins 9,348 → 5,518, submissions 44 → 100. Horse unchanged (3233 BCE).
- **Probe hgain.js with all of muster (seeds 1-2):** largest confederations 2,188 and 1,549 (before the edge fix 2,550 and 2,262);
  born from breakups or edges with 270-1,340 units (an heir's piece is all land within a mounted season's ride, 1,100-2,000 km, of
  his camp), then +350-1,320 from free land; still nothing from rivals or states; spans 1,600-4,500 km from the capital against a ride
  of 740-2,000 km. Clans keep joining beyond the khan's reach (the join fade at twice the ride is still 0.15 of the full rate, against
  an edge check once a decade). Proposed to Nein: no joins beyond a season's ride; the edge check yearly. Nein: go (2026-12-07).
- **Inside `muster`: `nohjoinride` (no clan joins a khan, either path, from beyond a season's ride of his camp; `joinReach`) and
  `nohedgeyear` (the far edge's chance every year instead of every tenth).** Defaults unchanged (9bde0bee2507). Probe `esride.js`
  (the eastern steppe every 250 years: people, herders, horses, riding, strongest power, hordes seated there) running for seed 1,
  default and muster.
- **Run 162 (launched 2026-12-07; full world, 16 seeds to 1 CE):** defaults; muster (all); without the join limit; without the yearly
  edge; as in run 161; muster + pasture.
- **Run 162 result (acc9837c; score / error; largest horde at its peak, 1000 BCE, 1 CE):** defaults 40.3% / 2.06; 4,161, 1,072,
  1,075. **muster (all) 39.6 / 2.03; 1,011, 283, 365** (per seed 477-1,276; largest state 351 and 498); without the join limit 40.7 /
  2.08, 1,221; without the yearly edge 41.1 / 2.03, 1,005; as in run 161 42.2 / 2.01, 1,597; muster + pasture 39.2 / 2.03, 992 (none
  significant). With muster: breakthroughs 7.0 (real 6.5, 94% in band); steppe empires of 1M km²+ live 88 years; frontier archers
  at 1000 BCE 35% (real 0-15%), **at 1 CE 37% ▼ (real 80%)**; confederations of 20+ provinces 441, median life 42 years; **eastern
  steppe under one power 0% in every variant**. Events a millennium: splits 429, edge ride-offs 205, calls 3,666, khan joins 3,351,
  submissions 129. **The peak is now Xiongnu-scale (about 10M km²)**; what is left on the steppe is the horse not reaching the east.
- **The eastern steppe (probes `esride.js`, `hspread.js`, seed 1):** tame horses never establish on the Mongolian plateau before 1 CE
  (mean herd 0.00-0.03 in default and muster), while riding skill learned from contact rises to 0.18 (default) or 0.36 (muster). By
  longitude at 40-55 N, the largest tame herd is about 1.0 to 75 E, 0.6-0.8 at 80 E, 0.16-0.19 at 85 E, 0.04 at 90 E and 0-0.2 beyond
  (2500 and 1000 BCE), though 80-100% of provinces there could carry horses and mean temperatures are well above -10. **Cause:** in
  herdYear, whenever the general herd loses more than a quarter in a hard winter or drought, every tame species there (horses,
  camels, reindeer) loses the same share, every year, while their stocks regrow only in the decade herd pass (0.3 v (1 - v/cap) a
  decade). On the cold dry edge (Altai, Dzungaria) the die-offs come too often for horses to take hold. This contradicts the model's
  own reason for taming them (a horse paws through snow and feeds itself where winters kill sheep and cattle). In muster a horde
  without horses has a foot reach, so Mongolia's confederations stay small (at most 289 units by 1 CE) and the plateau is never
  united. Proposed to Nein: horses lose only part of a die-off's share in a killing winter (by their hardiness), and the yearly kill
  measured against a yearly regrowth. Nein: go ("keep going until we get something reasonable; don't bloat it").
- **Horses survive snow (default-changing fix, 2026-12-07; `SW=olddzhorse` restores):** in herdYear a winter die-off (dz > 0) takes
  from tame horses 0.35 of the flocks' share; droughts and the other tame species as before. Region fingerprint unchanged
  (9bde0bee2507: no die-off reaches horses there by 2500 BCE). Probe hspread.js (seed 1, 2500 BCE): tame horses 0.64-0.71 at
  85-95 E, 0.25-0.53 at 100-110 E (before: 0.19, 0.04, then none).
- **Run 163 (launched 2026-12-07; full world, 16 seeds to 1 CE):** defaults (with the horse fix); olddzhorse; muster; muster with
  olddzhorse; muster + pasture.
  **Result (036158a6; score / error; largest horde peak, 1000 BCE, 1 CE; eastern steppe united; archers 1000 BCE / 1 CE;
  breakthroughs):** defaults 41.7% / 2.04; 4,295, 898, 655; **41% (in band 50%; was 24%)**; 67% / 82%; 11.5 (63% in band). olddzhorse
  40.3 / 2.06; 4,161, 1,072, 1,075; 24%; 78% / 68%; 6.5. **muster 39.6 / 2.04; 1,618, 672, 794; 24%; 65% / 72%; 7.0 (100% ▲)**. muster
  olddzhorse 39.6 / 2.03; 1,011, 283, 365; 0%; 35% / 37%; 7.0. muster + pasture 39.6 / 2.05; 1,767, 919, 839; 17%; 54% / 59%; 6.0.
  China over half united after 250 BCE: defaults 39% (olddzhorse 81%). With horses everywhere the mounted reach makes muster's
  hordes larger again. Probe esride.js (muster, seed 1): horses on the plateau 0.5+ from 2250 BCE, riding 0.5 by 2000 BCE, the
  strongest power there 37-67% after 1000 BCE, a confederation of 656 at 1 CE. Mounted archers come from riding skill alone (0.5 or
  more; herds.js ridePass), so they follow horses within about five centuries everywhere (real: about 900 BCE).
- **Run 164 (launched 2026-12-07; full world, 16 seeds to 1 CE):** defaults; muster; muster with hspd 0.75 and 0.6 (season ride 300 /
  240 km on foot, 1,200 / 960 mounted); muster without the yearly edge; with hspd 0.75 and without the yearly edge.
  **Result (58a30fd0; peak, 1000 BCE, 1 CE; eastern steppe; archers 1000 BCE / 1 CE; confederation life; error):** defaults 4,295,
  898, 655; 41%; 67 / 82%; 71 y; 2.04. muster 1,618, 672, 794; 24%; 65 / 72%; 43 y; 2.04. hspd 0.75: 1,172, 632, 613; 12%; 28 / 78%;
  38 y; 2.10; China over half united 90%. hspd 0.6: 881, 487, 511; 2%; 57 / 67%; 35 y; 2.05. Without the yearly edge: 2,024, 1,117,
  1,022; 36%; 20 / 67%; 59 y; 2.14. hspd 0.75 without the yearly edge: 1,675, 771, 636; 14%; 49 / 53%; 56 y; 2.07. Breakthroughs 5-8
  in all muster variants (defaults 11.5). **Trade-off: a shorter reach brings the peak to Xiongnu size but the plateau is never
  held; confederations under muster live 35-43 years** (call debt raises the breakup odds at a khan's death; the yearly edge).
- **Run 165 (launched 2026-12-07):** defaults; muster; hspd 0.75; with no muster cost; with edge chance (hedge) 0.3; with both.
  **Result (ed325274; peak, 1000 BCE, 1 CE; eastern steppe; confederation life; archers 1000 BCE / 1 CE; breakthroughs; China over
  half united; error):** defaults 4,295, 898, 655; 41%; 71 y; 67 / 82%; 11.5; 39%; 2.04. muster 1,618, 672, 794; 24%; 43 y; 65 / 72%;
  7.0; 37%; 2.04. hspd 0.75: 1,172, 632, 613; 12%; 38 y; 28 / 78%; 7.0; 90%; 2.10. + no cost: 1,183, 653, 669; 26%; 42 y; 36 / 59%;
  8.0; 96%; 2.04. + edge 0.3: 1,579, 663, 718; 12%; 47 y; 42 / 63%; 6.0; 100%; 2.03. **+ no cost and edge 0.3: 1,674, 775, 686; 38%; 51
  y; 42 / 59%; 6.5; 96%; 2.01.** No setting reaches the eastern steppe's 60% at Xiongnu size; muster at 0.75 with no cost and edge
  0.3 is better than the defaults on peak size (2.5×), breakthroughs (6.5 against 11.5), archers at 1000 BCE and error, about equal
  on the plateau (38 against 41%), worse on China (96% over half united against 39%; real 65%). Proposed to Nein as the default.
- **`muster` is the default (Nein 2026-12-07, "make it the default"; `SW=nomuster` restores the old history exactly):** speed 0.75
  built in (hspd 1 = 300 km on foot, about 1,200 mounted), the yearly edge chance 0.09 (run 165's hedge 0.3), the call's cost opt-in
  as `muscost`. Region fingerprint 70fca47aa679 (nomuster 9bde0bee2507); full world at 7000 BCE 2663826335c3.
- **China and the eastern steppe measured to 1 CE (targets fixed, 2026-12-07):** both shares run from their start (250 / 200 BCE) to
  the run's end; 0.65 and 0.6 are long-run values to about 1500 CE. For a batch ending at 1 CE the window is the Warring States, Qin
  and Western Han (about 0.87 of the time over half united; band 0.7-0.97) and the Xiongnu's plateau (about 0.95; band 0.75-1).
  targets.js `e1` gives the values used when the batch ends before 500 CE (ensemble.js). So muster's China (96%) is in band and the
  old defaults' 39% was far too low; the eastern steppe (38-41%) is far too low in both.
- **Why the plateau is not held (Nein 2026-12-09: "do confederations"; probe `hlife.js`, defaults with muster, seeds 1-3):** plateau
  confederations (a third or more of its people at some decade) live a median 103-122 years (the Xiongnu about 250; steppe empires
  about 100); the plateau held by one power 0.71, 0.48, 0.48 of decades from 200 BCE. They end by submitting to a rival (26 of 62;
  no gap, the rival carries on), breaking up at a khan's death (26) or in a crisis (8). The unity is lost in the breakups: the house
  keeps only its home camps (distance 2, its own people) and up to three heirs take the rest, so the plateau stays divided for
  decades. **Opt-in `housereach` (inside muster's split):** the house is a claimant like the heirs and keeps what its own riders reach
  first from the capital within a season's ride. Defaults unchanged (70fca47aa679).
- **Run 166 (launched 2026-12-09; full world, 16 seeds to 1 CE, with the window targets):** defaults (muster); housereach; housereach +
  pasture; nomuster.
  **Result (d9698b52; score / error; eastern steppe united (target now 0.95); confederation life; steppe empire life; China (target
  0.87); breakthroughs):** defaults (muster) 41.5% / 2.01; 38%; 51 y; 69 y; 96%; 6.5. **housereach 43.0 / 2.01; 12%; 36 y; 60 y; 100%;
  6.0 (worse on the plateau and in life: the house that keeps more breaks up again in the next crisis)**; housereach + pasture 39.8 /
  2.07; 36%; 34 y. nomuster 41.9 / 2.07; 41%; 71 y; 87 y; 39%; 11.5. **housereach removed (code reverted).** Under the window targets
  muster's China (96%, in band) is right and the old defaults' (39%) far off; the plateau is far off in both.
- **Next on the plateau, put to Nein:** Barfield's outer frontier (1989): steppe empires rose with a united China and were held
  together by what the khan extorted from it (raids that cost the court more than tribute; the heqin payments) and handed out.
  In the model a state pays a horde tribute only when the horde is 1.3 times stronger and the state worn down by raids, so a
  united China never pays, and the khan's loot comes only from raids.
- **Nein 2026-12-11: go, but no hard-coded ratios ("other variables should matter"); also list what else is hard-coded there.** Listed:
  buying peace (0.7 / 1.6 strength ratios, 15%, 10+ provinces, fixed gift), "worn down by raids" (1.3, 15%), tribute wars (1.5;
  submission at 3 on a coin flip), raiding only for the poorer side or under 6 provinces, rivals submitting whole (prestige 0.02 /
  0.2, 30%), breakup at a khan's death (base 10%, step 15% below prestige 0.05), vassals (a fifth of taxes; free when stronger).
  Agreed: 1-3 as one bargain, then 5-6 as cohesion; 4 and 7 later.
- **Opt-in `bargain` (society.js `bargain`, called from review):** at a review (raid, accession, defeat, treasury) a court weighs
  the yearly cost of the raids of the horde that last raided it (0.012 × area it raided lately × people per area: people taken and
  revenue lost) against the khan's ask (0.0003 × the horde's people × (1 + owed): a tenth of the loot his followers count on, more as
  he owes them), times the futility of chasing riders (0.5 + their riding over its own) and its ruler's temper (1.5 − aggression); it
  pays if the ask is the smaller. Gifts: treasury − 20.8 × gift / people a year (the old gift's rate), the khan's loot + gift, his
  prestige + 0.02 × gift / need; the court's memory of the raids' cost fades 2% a year, and at each review it re-asks and may stop
  (`ev.gift`, `ev.giftStop`). Replaces the strength-ratio rules for buying peace, tribute from raids and a horde's tribute war.
- **Opt-in `cohesion`:** `nocohsubmit`: a beaten rival submits whole at 0.3 × submit × (winner's prestige × (0.5 + sat) − the
  loser's) × the winner's join reach to the loser's camp × min(1, 2 × winner's people / both). `nocohheirs`: the breakup chance at a
  khan's death is (1 − the share of the horde's men within a season's ride of the capital) × (1.2 − cohesion) + 0.3 owed + 0.3
  grievance − 0.3 min(0.5, prestige). Defaults unchanged (70fca47aa679).
- **Run 167 (launched 2026-12-11; full world, 16 seeds to 1 CE):** defaults; bargain; cohesion; both; both without the heirs' part;
  both without the submission part.
  **Result (505b4e08; score / error; horde peak, 1000 BCE, 1 CE; confederation life; steppe empire life; plateau held; archers 1000
  BCE / 1 CE; breakthroughs; events gift / stop / submit a millennium):** defaults (muster) 41.5% / 2.01; 1,674, 775, 686; 51 y; 69 y;
  38%; 42 / 59%; 6.5; 0 / 0 / 115. bargain 42.6 / 2.00; 1,813, 1,072, 820; 51; 71; 31%; 69 / 68%; 6.5; 30 / 9 / 115. cohesion 41.3 /
  2.04; 1,169, 704, 544; 71; 83; 10%; 60 / 73%; 9.0; 0 / 0 / 41. **bargain + cohesion 42.0 / 1.98; 1,177, 716, 652; 73; 89; 14%; 70 / 71%
  (1 CE in band 100% ▲); 8.5; 47 / 18 / 44.** Without the heirs' part 41.3 / 1.99; 1,201; 64 y; 12%. Without the submission part 40.9 /
  2.05; 1,694; 61 y; 17%; submissions 140. None significant on error. Both together: hordes smaller, confederations and steppe
  empires longer-lived, archers at 1 CE right, no fixed ratios; **the plateau is held even less (14%)**: fewer rivals submit (115 →
  44 a millennium), so after a breakup nobody gathers it again. Proposed to Nein: both as the default; the plateau next.
- **Scorecard:** run1 now reports `d_hMax` (largest horde at its largest, every 50 years to 1 CE), `d_h1000`, `d_h1` (largest horde at
  1000 BCE and 1 CE) and `d_s1000`, `d_s1` (largest state), in area units; ensemble.js lists them in the steppe table.
- **Next, agreed with Nein 2026-11-24 (to design with him after run 139):** (1) trade ties: provinces whose trade runs mostly to a
  neighbour lean toward it (less threat on that border, likelier to go over in a crisis or invasion); merchant regimes (trade
  income, merchant command weight) spread by influence (trading posts, treaties, clients), shallow and route-dependent. Hook:
  goods trade already keeps per-pair worth (`o.gp` in society.js goodsPass). (2) Dynastic kinship: royal marriages (already in
  `diplomacy`, chronicle only) and cadet branches make houses kin: fewer wars between them, readier alliances, less threat,
  prestige of old houses; extinction gives inheritance (peaceful union) or succession wars.
- **Later (Nein 2026-11-24): leaders learning from crises in general and codifying it** (law codes, manuals of statecraft and war:
  Hammurabi, the Arthashastra, Sunzi). Natural home: what a ruler learns passes in part into the realm's records (`s.recK`,
  `s.law`, `o.info.memo`) where writing exists, so the next ruler starts above where he otherwise would; not built.
- **Horse probe (seed 1, full world):** horses were first tamed in 2952 BCE at about 43 N, 120 E (the Liao, beside North China's
  farmers), not on the Pontic-Kazakh steppe (Botai 3500 BCE; modern horses from the Volga-Don about 2200 BCE: Librado et al.
  2021). Horse herds then spread only among North China's farmers (the provinces next to them are farmed, 0.99) and reach 69 E
  only by 750 BCE. Taming needs keepers (herders) and cold winters (full at -12 C), and the western steppe is farmed in the model
  (farming states on the Pontic steppe), so no keepers there. A world-model issue to raise with Nein; not touched.
- **Rise and fall probe (seed 1, region):** the Mesopotamian empire founded 3730 BCE still holds in 600 BCE all of Mesopotamia
  and Anatolia, 78% of the Levant, 60% of Iran (10M people, cohesion 0.88 → 0.39); Egypt's first kingdom lasts 4000+ years
  (cohesion near 1). Civil wars happen (11 in that empire) but only peel off the periphery (civilWar sorts provinces by
  distance from the capital); collapse needs cohesion below 0.12. Hence no Persian pattern (Egypt never weakens).
- **Egypt capacity probe (seed 1, region):** floodplain 27,876 km² (real about 30,000); capacity per km² of floodplain 23 (5000
  BCE), 35 (3500-1500), 55 (1000) against a real 50 (2500) to 100 (1250); **salt on Egypt's farmland 0.18 (5000 BCE) → 0.8
  (1000 BCE), cutting farm capacity about half** (salt rule: irrigated + dry + crowded, no flood timing or drainage; the Nile's
  late-summer flood flushed salt yearly, Sumer's spring flood and poor drainage did not: Jacobsen & Adams 1958, Powell 1985).
- **Egypt probe (seed 1, region):** capacity K 0.53M at 4500 BCE, 1.0 at 3500, 1.3 at 3000, then flat 1.0–1.5M to 1000 BCE;
  people track K; irrigation knowledge 0.99 from 4500 BCE. Irrigation as knowledge triples floodplain capacity at once, so the
  valley fills 2–3× too early (state gate opens) and nothing raises capacity later.

**Ports (1dc70b68, now opt-in `SW=ports`; run 116: −2.3):** a realm's port is its most populous coastal
province with sailing above 0.5, not only a coastal capital. Probe seed 1 at 500 BCE (before): 2 of the 25 largest states had
a coastal capital and any sea link; trade income was 1–8% of taxes; the eastern Mediterranean coast (30–42 N, 12–37 E) held
3.7M people. Smoke: about 4,800 sea links a millennium. Not yet built (to talk through with Nein): port towns growing with
the trade through them; grain as a traded good (Athens fed on Pontic grain), which would let ports live past their fields.

Batch target notes (run 114 reference): Egypt first kingdoms median 4576 BCE (real 3400, too early) but unification 916 BCE
(real 3100, too late); Indus first states 4% in band; Mesopotamia a third of the people 1691 BCE (real 2600).

**Built after run 112 launched (444072b; tested in run 113):** crop strains bred to the rain season (switch `noseas`, knobs
`sadapt` = breeding rate, default 5% of the gap a decade grown, 1.5% tried; `smis` = mismatch scale 0.25). A crop reached
through a neighbour takes its strain; fit × exp(−(mismatch/0.25)²); farming know-how crosses at 0.1 + 0.9 × the same factor
for the neighbour's grown strain. Replaces the diluted per-step penalty (kept under `noseas`; `noseas` gives the old history
exactly, fingerprint 2642f2ed8708 at 7000 BCE seed 1). Seed 1 (on / off, BCE): Karanovo 6930 / 7660, Koros 6400 / 6690,
Saxony 5660 / 5880, Paris 5010 / 5250, Wiltshire 4460 / 4680; Anatolia and the Aegean unchanged (their early start is not a
season shift); Apulia and Valencia, already late, a little later. Also: the rally sum reads one key per unit (exact; pass
−20%). Profile to 2500 BCE: politics ~17%, rally ~11%, techStep ~8%, band wars ~8%, computeK ~6%.

**Next steps, in order (plan agreed with Nein 2026-11-22/23):**
0. Testing plan: done (regional mode, continuous error, scorecard, streams, saved-start check, arrivals). Left: score run 123
   (world baseline after the reset; Fertile Crescent rows read from the world), build the arrivals table from it
   (`tools/arrivals.js --write`), then a regional batch with arrivals vs `noarrive`. Bands await Nein's review. Send Nein
   GitHub links for big changes.
1. **Rise and fall: talk through with Nein how a new power gathers a broken region (see step 4b above).** Earlier note: Rise and fall, candidates to talk
   through: civil wars that can take the centre (the strongest rebel takes the capital and founds a new realm); why usurpers
   never fire; cohesion of old cores wearing down under elite overproduction; hill and desert peoples (Gutians, Amorites,
   Kassites, Aramaeans) taking weakened lowland cores, as steppe hordes already can. Capacity and onset, **proposed:** built works (landesque capital) as a
   stock per province: built by labour where irrigation is known (faster with a state's corvée), decaying without upkeep, and
   raising floodplain capacity only as far as built (replacing irrigation knowledge in computeK's `(1+fp*(0.25+2.2*irrig*AQ))`).
   Expected: crowding and states delayed by centuries without a calendar; states grow their own land base (Egypt 1.6 → 2.9M);
   collapse has a lasting cost. And salt driven by flood timing and drainage instead of irrigated + dry + crowded.
2. Speed: Nein put it off (2026-11-21); options under "Speed" in the backlog.
3. Steppe threat: built, in run 114.
4. Mixed country: moot (the herders' label blocks no one; see the probe).
5. Irrigation from springs, terraces and (later) qanats in dry hill country.
6. State test on the farmed land: built (farmed share), in run 115.
7. Sea economy: ports alone did not help (run 116, opt-in); port towns, grain trade and seaborne colonies to talk through.
8. When the NOAA monthly data arrives: real summer-dryness field.

## Agreed but not built (backlog)

- **Speed (options put to Nein 2026-11-21):** (a) a Turbo speed in the page: the simulation takes most of each frame and the
  map redraws about once a second (now 26 ms of each frame at Max, map every 110 ms); no change to histories. (b) Exact
  speed-ups from the profile, each checked by fingerprint (rally done). (c) Start from a saved history at about 4000 BCE in
  the page (half of a run is before then); needs the snapshot size measured. (d) The background worker (smooth page, same
  throughput as Turbo; large restructure). (e) Several cores for per-province passes (1.5–2×; SharedArrayBuffer needs
  headers GitHub Pages does not send). (f) Slower clocks for slow passes in the farming era (changes histories; batch).

- **Transmission network** (the big consolidation): one contact weight per pair of places per year (border, people,
  caravans, roads, same realm, war, sea links between busy ports), with each kind of thing (techniques, faith, disease,
  crops, skills, people) applying only its own receptivity. Roads and ports then work for everything at once.
- One rule for learned habits (nine separate habits today); three stability numbers (asabiya, legitimacy, stress grouped
  by kind, instead of a 19-term sum); one review per ruler weighing all options.
- Audit leftovers: one riding system (people-level and province-level riding both exist); one threat memory (state-level
  `o.thr` is dead unless the opt-in `threat` switch is on); `o.cells` means province count then area within one year;
  horde prestige fades 2% a year regardless; three copies of the move-people code; 15 opt-in switches that never run
  (adopt or delete each); one list of each realm's provinces instead of 26 full-map scans.
- Frontier horsemen still almost never rise or take a throne; saddle-and-court outcomes should come from that rising.
- Rulers and councils (sword, altar and purse triangle; ability, boldness, good faith; dynastic drift; councils shaped by
  how they arose); horses as a traded good with border markets; hired steppe fighters; relay stations for hordes that think
  in kind.
- Roads: disease and faith along them, raids running deep along them, relay stations; sea routes and ports as long links.
- Testing: use saved starts in the batch workflow (share prehistory between versions, fewer seeds per question); shape
  targets.
- Interface (after testing tools): group tabs; "why" in Inspect; Setup toggles for new features; innovation ranking;
  end-of-run overview; follow a state; scrub bar; routes and armies as lines; background worker. The States tab has been
  checked only on the grid map.
- Chronicle: write about small realms (city-states, islands) by people and cities, not land area (low priority for Nein).
- Open tuning: population stall after 1 CE; largest state at 1000 BCE too big; gunpowder and American/West African states
  never happen.
