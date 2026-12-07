// Historical targets for Earth runs. Each has a best estimate (real) and a band of acceptable values (lo..hi).
// Bands are deliberately wide: they say "plausible history", not "our exact history". Sources are listed in tools/VALIDATION.md.
// kind: 'year' (date of first occurrence; missing = never), 'num' (a measured quantity), 'share' (0..1)
// cls: none = scored; 'guard' = hit in every version so far, kept to catch breakage but not scored; 'context' = reported, not
// scored, because another target already carries it (moved together across 33 versions, r >= 0.94) or a ratio replaced it.
// get: computed from other measurements (old cached runs can be rescored with it)
// Years are engine years: 1 CE is 1 and 1 BCE is 0, so B(n) is the year n BCE.
const B=n=>1-n;
module.exports=[
  // where farming locks in on its own (emergent origins): domestication dates (Zeder 2011; Fuller 2007; Piperno 2011; Denham 2003;
  // Manning et al. 2011; Smith 2006). Bands are wide: the dates themselves are argued over.
  {k:'o_fc',g:'Farming origins',n:'Fertile Crescent (wheat, barley)',kind:'year',real:B(8500),lo:B(9500),hi:B(7500),cls:'guard'},
  {k:'o_yz',g:'Farming origins',n:'Yangtze (rice)',kind:'year',real:B(6500),lo:B(8000),hi:B(5000),cls:'guard'},
  {k:'o_yr',g:'Farming origins',n:'Yellow River (millet)',kind:'year',real:B(6500),lo:B(8000),hi:B(5500),cls:'guard'},
  {k:'o_ng',g:'Farming origins',n:'New Guinea (taro, bananas)',kind:'year',real:B(5500),lo:B(8000),hi:B(4000),cls:'guard'},
  {k:'o_ma',g:'Farming origins',n:'Mesoamerica (maize)',kind:'year',real:B(5000),lo:B(7000),hi:B(3000)},
  {k:'o_an',g:'Farming origins',n:'Andes (potato, quinoa)',kind:'year',real:B(5000),lo:B(7000),hi:B(3500)},
  {k:'o_sa',g:'Farming origins',n:'Sahel (sorghum, pearl millet)',kind:'year',real:B(2500),lo:B(4000),hi:B(1500)},
  {k:'o_wa',g:'Farming origins',n:'West Africa (yams)',kind:'year',real:B(2500),lo:B(4000),hi:B(1000)},
  {k:'o_ea',g:'Farming origins',n:'Eastern North America',kind:'year',real:B(2500),lo:B(3500),hi:B(1500)},
  // only with switch mehr: the Kachi-plain hearth (Mehrgarh, barley and zebu by about 7000 BCE; Jarrige 1995)
  {k:'o_mh',g:'Farming origins',n:'Mehrgarh (barley, zebu) [switch mehr]',kind:'year',real:B(7000),lo:B(8000),hi:B(5500),cls:'context'},
  // farming arrival (half the peopled provinces in a box farm) and forager holdouts (Zvelebil; Rowley-Conwy 2011; Crema et al. 2016)
  {k:'f_cEur',  g:'Farming frontier',n:'Central Europe (LBK)',kind:'year',real:B(5400),lo:B(5800),hi:B(4900)},
  {k:'f_brit',  g:'Farming frontier',n:'Britain',             kind:'year',real:B(4000),lo:B(4400),hi:B(3500)},
  {k:'f_scand', g:'Farming frontier',n:'Southern Scandinavia',kind:'year',real:B(3950),lo:B(4300),hi:B(3400),cls:'context'},
  {k:'f_japan', g:'Farming frontier',n:'Western Japan (Yayoi)',kind:'year',real:B(900),lo:B(1200),hi:B(300)},
  {k:'fs_pnw',  g:'Farming frontier',n:'Pacific Northwest farmed at 1500',kind:'share',real:0,lo:0,hi:0.1},
  {k:'fs_cape', g:'Farming frontier',n:'Western Cape farmed at 1500',kind:'share',real:0,lo:0,hi:0.1},
  // first lasting state (run 81): the first decade after which a state, league or overlord's bloc holds 30% of a region's people
  // (and 100,000) in at least 15 of the next 20 decades. A state that rises and falls back does not count yet
  {k:'rs_meso',   g:'First states',  n:'Mesopotamia (a third of the people)',  kind:'year',real:B(2600),lo:B(3200),hi:B(2000)},
  {k:'rc_meso',   g:'First states',  n:'Mesopotamia (city-states on the southern plain)',kind:'year',real:B(3500),lo:B(4000),hi:B(3000)},
  // Egypt (with Nein): the lower Nile from the Delta to the Fourth Cataract. The Naqada-period kingdoms of Upper Egypt rose and fell
  // before one state held the river (Narmer, about 3100 BCE)
  {k:'rk_egypt',  g:'First states',  n:'Egypt (first kingdoms on the Nile)',kind:'year',real:B(3400),lo:B(3700),hi:B(3100)},
  {k:'ru_egypt',  g:'First states',  n:'Egypt (one state holding two thirds of the Nile\'s people)',kind:'year',real:B(3100),lo:B(3300),hi:B(2700)},
  {k:'rs_egypt',  g:'First states',  n:'Egypt (a third of the old box, lasting)',kind:'year',real:B(3100),lo:B(3400),hi:B(2700),cls:'context'},
  {k:'rs_indus',  g:'First states',  n:'Indus',        kind:'year',real:B(2600),lo:B(2900),hi:B(2000)},
  {k:'rs_nchina', g:'First states',  n:'Yellow River', kind:'year',real:B(1900),lo:B(2200),hi:B(1500)},
  {k:'rs_mesoam', g:'First states',  n:'Mesoamerica',  kind:'year',real:400,    lo:B(500), hi:1100},
  {k:'rs_andes',  g:'First states',  n:'Central Andes',kind:'year',real:700,    lo:0,      hi:1450},
  {k:'rs_europe', g:'First states',  n:'Western Europe',kind:'year',real:B(50), lo:B(600), hi:500},
  {k:'rs_wafrica',g:'First states',  n:'West Africa',  kind:'year',real:900,  lo:300,  hi:1350},
  {k:'rs_iran',   g:'First states',  n:'Iranian plateau (watched, not scored)',kind:'year',real:B(550),lo:B(900),hi:B(300),cls:'context'},
  // first appearance, before run 81 (kept for comparison, not scored)
  {k:'r_meso',   g:'First states',  n:'First seen: Mesopotamia',  kind:'year',real:B(2600),lo:B(3200),hi:B(2000),cls:'context'},  {k:'r_egypt',  g:'First states',  n:'First seen: Egypt',        kind:'year',real:B(3100),lo:B(3400),hi:B(2700),cls:'context'},  {k:'r_indus',  g:'First states',  n:'First seen: Indus',        kind:'year',real:B(2600),lo:B(2900),hi:B(2000),cls:'context'},  {k:'r_nchina', g:'First states',  n:'First seen: Yellow River', kind:'year',real:B(1900),lo:B(2200),hi:B(1500),cls:'context'},  {k:'r_mesoam', g:'First states',  n:'First seen: Mesoamerica',  kind:'year',real:400,    lo:B(500), hi:1100,cls:'context'},  {k:'r_andes',  g:'First states',  n:'First seen: Central Andes',kind:'year',real:700,    lo:0,      hi:1450,cls:'context'},  {k:'r_europe', g:'First states',  n:'First seen: Western Europe',kind:'year',real:B(50), lo:B(600), hi:500,cls:'context'},  {k:'r_wafrica',g:'First states',  n:'First seen: West Africa',  kind:'year',real:900,  lo:300,  hi:1350,cls:'context'},
  // first invention anywhere
  {k:'t_writing',g:'Techniques',n:'Writing',  kind:'year',real:B(3200),lo:B(3500),hi:B(2800)},
  {k:'t_iron',   g:'Techniques',n:'Iron',     kind:'year',real:B(1200),lo:B(1600),hi:B(800)},
  {k:'t_coin',   g:'Techniques',n:'Coinage',  kind:'year',real:B(600), lo:B(900), hi:B(300),cls:'context'},
  {k:'t_paper',  g:'Techniques',n:'Paper',    kind:'year',real:B(100), lo:B(400), hi:300},
  {k:'t_horse',  g:'Techniques',n:'Horse domesticated',kind:'year',real:B(3500),lo:B(4000),hi:B(2000),cls:'guard'},
  {k:'t_gun',    g:'Techniques',n:'Gunpowder',kind:'year',real:1200, lo:950,  hi:1400},
  // world population, millions (McEvedy & Jones 1978; HYDE 3.2; Biraben 1979)
  // Fertile Crescent scorecard (2026-11-23, proposed bands, to review with Nein). Patterns, not scripted events: any realm,
  // native or foreign, counts. Middle chronology. Sources: Van De Mieroop, A History of the Ancient Near East (3rd ed. 2016);
  // Kuhrt, The Ancient Near East (1995); Bryce, The Kingdom of the Hittites (2005); Butzer, Early Hydraulic Civilization in
  // Egypt (1976) for Egypt's people; Algaze, Ancient Mesopotamia at the Dawn of Civilization (2008) for Uruk.
  {k:'ru_meso',   g:'Fertile Crescent',n:'Mesopotamia (one realm holding two thirds of the people: Akkad)',kind:'year',real:B(2300),lo:B(2700),hi:B(1750)},
  {k:'rs_levant', g:'Fertile Crescent',n:'Levant (one realm holding a third of the people, lasting: Egypt\'s New Kingdom)',kind:'year',real:B(1450),lo:B(2400),hi:B(1200)},
  {k:'rs_anatolia',g:'Fertile Crescent',n:'Central Anatolia (a third of the people, lasting: the Hittite Old Kingdom)',kind:'year',real:B(1650),lo:B(1900),hi:B(1400)},
  // (2026-11-23) the Aegean rows: r_aegean and rs_aegean read one realm (or league) holding a third of the box's people, so the first
  // lasting states are measured separately (rc_aegean). Real: Cretan palaces about 1950 BCE; a third under one power first with
  // Persian Ionia and the Delian League (about 500 BCE), lastingly with Macedon (338 BCE)
  {k:'rc_aegean', g:'Fertile Crescent',n:'Aegean (first lasting states: the Cretan palaces)',kind:'year',real:B(1950),lo:B(2300),hi:B(1600)},
  {k:'r_aegean',  g:'Fertile Crescent',n:'Aegean (one realm or league holding a third of the people, first seen: Persian Ionia, the Delian League) (context)',kind:'year',real:B(500),lo:B(800),hi:B(300),cls:'context'},
  {k:'rs_aegean', g:'Fertile Crescent',n:'Aegean (one realm holding a third of the people, lasting: divided until Macedon)',kind:'year',real:B(338),lo:B(500),hi:B(250)},
  // rise and fall (2026-11-23, proposed to Nein): distinct realms holding a third of the people for 50+ years, 3000-300 BCE, and the
  // share of decades with none once one had (Van De Mieroop 2016; Kuhrt 1995)
  {k:'tn_meso',   g:'Fertile Crescent',n:'Mesopotamia: realms in turn holding a third of the people, 3000-300 BCE (context)',kind:'num',real:9,lo:5,hi:14,at:B(300),cls:'context'},
  {k:'tn_egypt',  g:'Fertile Crescent',n:'Egypt: realms in turn holding a third of the people, 3000-300 BCE (context)',kind:'num',real:8,lo:4,hi:12,at:B(300),cls:'context'},
  {k:'gap_egypt', g:'Fertile Crescent',n:'Egypt: share of decades with no realm holding a third (intermediate periods) (context)',kind:'num',dec:2,real:0.22,lo:0.08,hi:0.4,at:B(300),cls:'context'},
  {k:'col_em',    g:'Fertile Crescent',n:'First overseas colony from the Aegean or the Levant coast (Phoenician and Greek colonies) (context)',kind:'year',real:B(800),lo:B(1200),hi:B(650),cls:'context'},
  {k:'e_mesolev', g:'Fertile Crescent',n:'Mesopotamia and the Levant under one realm (the Assyrian pattern)',kind:'year',real:B(740),lo:B(1200),hi:B(600)},
  {k:'e_persia',  g:'Fertile Crescent',n:'Egypt, Mesopotamia and Iran under one realm (the Persian pattern)',kind:'year',real:B(525),lo:B(700),hi:B(330)},
  {k:'pe_egypt2500',g:'Fertile Crescent',n:'Egypt\'s people, 2500 BCE (M)',kind:'num',dec:1,real:1.6,lo:1.0,hi:2.5,at:B(2500)},
  {k:'pe_egypt1250',g:'Fertile Crescent',n:'Egypt\'s people, 1250 BCE (M)',kind:'num',dec:1,real:2.9,lo:1.9,hi:4.4,at:B(1250)},
  {k:'cty_meso3000',g:'Fertile Crescent',n:'Largest town in Mesopotamia, 3000 BCE (thousands; Uruk)',kind:'num',real:40,lo:15,hi:100,at:B(3000)},
  {k:'r_levant',  g:'First states',n:'First seen: the Levant (context)',kind:'year',real:B(2900),lo:B(3300),hi:B(2400),cls:'context'},
  {k:'r_anatolia',g:'First states',n:'First seen: central Anatolia (context)',kind:'year',real:B(2000),lo:B(2500),hi:B(1700),cls:'context'},
  {k:'p_m3000',g:'Population',n:'3000 BCE (M)',kind:'num',real:30, lo:14, hi:60, at:B(3000),cls:'context'},
  {k:'p_1',    g:'Population',n:'1 CE (M)',    kind:'num',real:230,lo:170,hi:300,at:1},
  {k:'p_1000', g:'Population',n:'1000 CE (M)', kind:'num',real:290,lo:240,hi:350,at:1000,cls:'context'},
  {k:'p_1500', g:'Population',n:'1500 CE (M)', kind:'num',real:460,lo:400,hi:540,at:1500,cls:'context'},
  // the shape of growth, separate from its level: real growth was fast from 3000 BCE to 1 CE (about x7.7; estimates of the 3000
  // BCE world run from 14M to 45M) and still strong from 1000 to 1500 (about x1.6, Black Death included)
  {k:'g_early',g:'Population',n:'Growth 3000 BCE to 1 CE (x)',kind:'num',real:7.7,lo:4.5,hi:13,at:1,dec:1,get:r=>r.p_m3000&&r.p_1?r.p_1/r.p_m3000:null},
  {k:'g_late', g:'Population',n:'Growth 1000 to 1500 CE (x)',kind:'num',real:1.59,lo:1.3,hi:2.0,at:1500,dec:2,get:r=>r.p_1000&&r.p_1500?r.p_1500/r.p_1000:null},
  // size of the largest state, provinces (one province is roughly 10,000 km² at the equator)
  {k:'b_m1000',g:'Empires',n:'Largest farming state at 1000 BCE',kind:'num',real:120,lo:40, hi:250,at:B(1000)},
  {k:'b_1',    g:'Empires',n:'Largest farming state at 1 CE',    kind:'num',real:500,lo:300,hi:800,at:1},
  // (2026-12-07) both measured from their start to the run's end: 0.65 and 0.6 are long-run values (to about 1500 CE); for a run ending
  // at 1 CE the real window is Warring States, Qin and Western Han (about 0.87 over half united) and the Xiongnu's plateau (about 0.95)
  {k:'cUnity', g:'Empires',n:'China over half united (share of time after 250 BCE)',kind:'share',real:0.65,lo:0.45,hi:0.85,e1:{real:0.87,lo:0.7,hi:0.97}},
  {k:'medMax', g:'Empires',n:'Mediterranean best share',kind:'share',real:0.95,lo:0.5,hi:1},
  {k:'ewShare',g:'Empires',n:'Large empires wider than tall',kind:'share',real:0.65,lo:0.5,hi:0.85},
  {k:'s_pontic',g:'Empires',n:'Pontic steppe under farming states at 1000 BCE',kind:'share',real:0.02,lo:0,hi:0.25},
  // steppe and frontier checks (Nein, 2026-11-05: sourced before the step 1 batch is judged; checks, not tuning targets). Sources in VALIDATION.md
  {k:'d_eSteppe',g:'Steppe and frontier',n:'Eastern steppe under one power (share of decades, 200 BCE on)',kind:'share',real:0.6,lo:0.35,hi:0.85,cls:'context',e1:{real:0.95,lo:0.75,hi:1}},
  {k:'d_bigConfLife',g:'Steppe and frontier',n:'Steppe empires of 1M km2+: median life (years)',kind:'num',real:96,lo:40,hi:250,cls:'context'},
  {k:'d_inv1k',g:'Steppe and frontier',n:'Steppe breakthroughs into farming lands per millennium (1000 BCE on)',kind:'num',real:6.5,lo:3,hi:12,dec:1,cls:'context'},
  {k:'d_wallNC',g:'Steppe and frontier',n:'First great frontier wall in North China',kind:'year',real:B(300),lo:B(500),hi:B(100),cls:'context'},
  {k:'d_arch1000bce',g:'Steppe and frontier',n:'Frontier states with mounted archers, 1000 BCE',kind:'share',real:0,lo:0,hi:0.15,cls:'context'},
  {k:'d_arch1',g:'Steppe and frontier',n:'Frontier states with mounted archers, 1 CE',kind:'share',real:0.8,lo:0.5,hi:1,cls:'context'},
  {k:'d_arch1000',g:'Steppe and frontier',n:'Frontier states with mounted archers, 1000 CE',kind:'share',real:0.9,lo:0.6,hi:1,cls:'context'},
  // where states should stay rare at 1500 CE (share of peopled land under kingdoms or larger)
  {k:'s_ng',   g:'Stateless',n:'New Guinea',kind:'share',real:0,lo:0,hi:0.1,cls:'guard'},
  {k:'s_congo',g:'Stateless',n:'Congo interior',kind:'share',real:0.15,lo:0,hi:0.35,cls:'guard'},
  {k:'s_amaz', g:'Stateless',n:'Amazon interior',kind:'share',real:0,lo:0,hi:0.1},
];
// targets that a regional run (REGION=name) can be scored on: those inside its core and buffer (2026-11-23). A Fertile Crescent
// scorecard with more rows (Akkad, Assyria, Persia, colonies, population, cities) is next, agreed with Nein.
const REGIONAL={neareast:['o_fc','rs_meso','rc_meso','rk_egypt','ru_egypt','rs_egypt','rs_indus','r_meso','r_egypt','r_indus','s_pontic',
  'ru_meso','rs_levant','rs_anatolia','rc_aegean','r_aegean','rs_aegean','col_em','tn_meso','tn_egypt','gap_egypt','e_mesolev','e_persia','pe_egypt2500','pe_egypt1250','cty_meso3000','r_levant','r_anatolia','rs_iran','r_iran']};
for(const t of module.exports)for(const r in REGIONAL)if(REGIONAL[r].includes(t.k))(t.reg||(t.reg=[])).push(r);
