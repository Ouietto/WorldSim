# Fixed gates on behaviour: audit (2026-12-03)

Nein's rule: behaviour flows from incentives and material conditions, never from labels, calendars or hard caps. Two read-only
sub-agents combed `src/hist.js` (politics and war) and `src/society.js`, `src/herds.js`, `src/tech.js` (lords, trade, horsemen) for
places where whether something happens is decided by a fixed cutoff, a tier or kind label, a fixed span of years or a coin flip that
ignores conditions. Line numbers are approximate (the file moves); search for the condition text.

Remember throughout: after the yearly tally a realm's `o.cells` is its land **area**, `o.nU` its province count. Cutoffs in `cells`
treat a narrow, crowded river valley as small.

Status: **bandwagon** (`pr<3` and at peace with everyone) replaced by the opt-in `bandmat` (2026-12-03). Everything below is open.

## A. How crises end (breakup, collapse)
1. **Crisis outcome by size class** (hist.js, `nC>=40&&o.psi>2.2` / `nC>=80` / `(o.nU||0)<3`): size, not the depth of the crisis,
   picks shatter, confederation break-up, ordinary civil war or palace strife. Material: how deep the crisis is and how many
   provinces would rise (riseOdds). (Opt-in `shatter` addresses part.)
2. **Collapse** (`o.S<(o.island?0.08:0.12)&&r()<0.02`): a fixed cohesion cutoff partitions everything beyond distance 2. Material:
   cohesion against what the realm's size demands, or the lords' hold against the court's hand.
3. **breakRealm** always runs the break-up civil war (`civilWar(d,true)`) when the loser has 3+ provinces. Material: the lords' hold
   after the blow.

## B. Wars: whether, against whom, how they end
4. **decisive()**: a capital taken ends the war only if `d.cells<=2||d.cells<0.7*o.cells||d.S<0.35`; outright annexation if
   `d.cells<=0.15*o.cells`. Material: the capital's share of the loser's revenue and people, and the field army the loser still has.
   (Opt-in `units` part `nounitcap` uses people.)
5. **War goal by label and coin**: `weak` is `tier==='Chiefdom'||'Clans'||(horde&&cells<25)`; `pr>1.3&&pr<4&&!weak&&r()<0.35` picks a
   'break' war. Material: conquest value against holding cost (vC, gc already computed).
6. **War roll gates**: at most 3 wars at once (`enemies.size<3`); a realm needs `cells>=2||tier==='City-state'||pop>=2*FLOOR.chief`;
   `edge` clamped 0.5-3. Material: the share of the army already committed, the treasury.
7. **Tribute and raiding**: tribute considered only if `pr>1.5`; submission without a fight if `pr>3&&r()<0.5`; raiding only for the
   poorer side or a raider under 6 cells. Material: the target's expected loss from war against the cost of tribute.
8. **Peace**: won at `max(2,0.15*D.cells)` (area); fixed peace chances 0.3, 0.15, 0.2, 0.1 with `fresh<4` and `>0.25*D` cutoffs; the
   fading end `0.02+(fresh>8?0.08:0)+(yrs>40?0.1:0)`; exhaustion at `mpR<0.85/0.8`. Material: weariness, treasury, expected further
   gains. (Opt-in `units` part `nounitwar` counts provinces.)
9. **Truce length**: 25 years flat without a treaty, else 10 + 30 × custom; a victor over one half its power keeps 0.4 of it.
   Material: what the loser can rebuild, the victor's appetite.

## C. Absorbing and losing neighbours
10. **Vassals**: absorbed only after `y-o.overY>40&&power(ov)>3*power(o)`; break free the moment `power(o)>power(ov)`. Material: a
    hazard rising with tribute paid, kinship, the vassal elite's integration, the overlord's hold; smooth in the power ratio.
11. **Province defection to a protector** (protectPass): `failOf` has a step of 0.3 when the treasury dips below 0, which alone crosses
    the 0.15 cutoff; realms under 3 provinces skipped. Material: how deep the deficit is.
12. **Reunification claims** exist only for `tier==='Kingdom'||'Empire'` with 8+ cells. Material: how much was ruled and written down.

## D. Lords, leagues, confederations
13. **The lords**: a ruler confronts them only if `o.nob>0.2&&real>=15` (area: a Nile realm never) and his will exceeds 0.5; the rate
    doubles in a step; the outcome is binary at 12% of the people refusing (crushed, lords' share × 0.55, treasury + 0.3, or a
    partition); the default (no rise) path ignores the ruler. Material: the revenue the lords keep against the crown's fiscal gap;
    the refusing lords' men against the force the court can bring that far. (Opt-in `units` part `nounitlord` uses provinces.)
14. **Leagues by label**: only `tier==='City-state'` (5 provinces or fewer with a city) can league; a city that grows past it is
    dropped; a threat is `t.cells>=3*o.cells`; city-state capitals get a flat +0.4 defence. Material: walls, the city's share of the
    people, the neighbour's power.
15. **Confederations**: excluded for city-states; trade above 15% of income; no war for 40 years; a flat 5%; union after 40 years at
    `cp>0.55` and `power(m)<0.6*hp`; members drift away at `cp<0.4`. Material: trade dependence, ruler ability, power share,
    continuous.

## E. Generals, horsemen, colonies
16. **Usurpation by a general**: `a.w-a.l>=6&&km>500&&hold<0.6` all at once (never fires; breakaways were fixed under `campaign`).
17. **Frontier horsemen**: states under 8 cells skipped; a province joins a rising only if `L>=0.5&&integ<0.4`; march on the capital at
    `truth>3`; the throne only if `comp>0.6&&mandate<0.6`; horde or state by majority vote.
18. **Soldier colonies** (which feed the nobility): `o.cells>=8&&o.pop>4e5&&o.treas>-0.5`. Material: veterans owed land, empty land.
19. **Deals with the conquered**: none if `ig>0.6||treas<-0.2`; a people's deal needs 4+ provinces; generosity doubles the odds at
    `char>0.55`; revocation by a fixed 25%; reviews every 30 years.
20. **Steppe coalitions and horde portions**: area cutoffs (`o.cells>=8`, `>=30`), calendars (`assimT>=90/180`), a world-wide cap of
    12 migrations.

## F. Lesser
Elite clamped at 0.12 (hence E/Et caps at 3); treasury clamped −2..1; alliances capped at 3 (8 in a league); roads decay 10% a decade
when the budget is one unit short; at most 24 road candidates a decade; invention only by states of 4+ cells and 300,000 people; dual
government at 20+ cells and 1%; mercenaries need coinage > 0.5; buying peace needs 10+ cells and 15%; abandoning raided provinces needs
five conditions and a 300-year calendar; a state dissolves after 25 years under the population floor; walls need four conditions at
once.

## Suggested order
By how much each shapes rise and fall in the current work (Egypt's gathering and intermediate periods): B4 (capital capture), C10
(vassals), A1-A3 (how crises end), D13 (the lords), B5 (war goal), D14-D15 (leagues and confederations), then the rest. Each as an
opt-in replacement with an off switch, tested by batch.
