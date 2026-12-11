// Run one Earth history and print one JSON line of measurements.
// node tools/run1.js <seed> <endYear> [srcDir]
// Env: P_<name>=<value> overrides a slider (e.g. P_pull=0.5); ABL=... passes ablation switches through.
const fs=require('fs'),zlib=require('zlib'),path=require('path');
const seed=process.argv[2]||'1',END=+(process.argv[3]||1500),SRC=path.resolve(process.argv[4]||path.join(__dirname,'..','src'));
const CORE=['world.js','climate.js','lang.js','hist.js','crops.js','herds.js','tech.js','society.js','provinces.js'].filter(f=>fs.existsSync(path.join(SRC,f)));
const core=CORE.map(f=>fs.readFileSync(path.join(SRC,f),'utf8')).join('\n');
const B=f=>new Uint8Array(zlib.inflateSync(Buffer.from(fs.readFileSync(path.join(SRC,f),'utf8'),'base64')));
const overrides=Object.entries(process.env).filter(([k])=>k.startsWith('P_')).map(([k,v])=>[k.slice(2),+v]);
eval(core+`
;(function(){
const E=decodeEarth(B('earth_elev.b64'),B('koppen.b64'),B('earth_climate.b64'));
WD=genWorld({seed:'Earth',earth:true,height:E.height,kg:E.kg,fit:true});
// WORLD=prov: the province world (src/earth_pid.b64) instead of the 100 km grid
useWorld(process.env.WORLD==='prov'?provinceWorld(WD,decodePid(B('earth_pid.b64')),{fp:B('earth_fp.b64'),lake:B('earth_lake.b64')}):WD);
for(const [k,v] of overrides)P[k]=v;
const LA=i=>WD.lat[i]*180/Math.PI,LO=i=>(WD.cxA[i]+0.5)/W*360-180;
// shares of land count each unit by the 100 km cells of land it stands for (the grid: one each)
const CW=i=>WD.szF?1/WD.szF[i]:1;
const t0=Date.now();newHistory(seed);const tInit=Date.now()-t0;
const out={seed,end:END},pop={},big={},bigH={},who={},sec={};let lap=Date.now(),hMax=null,pontic=null;
const marks=[-2999,-999,1,1000,1500].filter(y=>y<=END);
// farming arrival: first year half the peopled provinces in a box farm (farm > 0.5); holdouts measured at the end
const FB={cEur:[48,53,8,16],brit:[50.5,55,-4,1],scand:[54.5,59,8,15],japan:[31,36,129,137],pnw:[42,55,-128,-120],cape:[-35,-31,17,22]};
const fbCells={};for(const k in FB){const b=FB[k];fbCells[k]=WD.landIdx.filter(i=>LA(i)>=b[0]&&LA(i)<=b[1]&&LO(i)>=b[2]&&LO(i)<=b[3])}
// diagnosis, not scored: where the people are and what they eat at 3000 BCE and 1 CE (first matching box wins)
const MR=[['Egypt',22,31.5,29,34],['Pontic-Caspian steppe',44,52,30,55],['Near East',25,42,26,63],['Europe',35,72,-12,60],['Inner Asian steppe',40,56,55,125],
  ['South Asia',5,37,60,92],['China',20,42,98,125],['North Africa',15,37,-18,29],['Sub-Saharan Africa',-36,15,-18,52],['Mesoamerica',8,25,-110,-75],
  ['Japan and Korea',30,46,124,146],['Arabia',12,25,34,60],['North America',25,72,-170,-50],['South America',-56,13,-82,-34],['SE Asia and Oceania',-50,20,92,180]];
const mrName=new Array(N).fill('Other');for(const i of WD.landIdx){const la=LA(i),lo=LO(i);let n='Other';for(const b of MR)if(la>=b[1]&&la<=b[2]&&lo>=b[3]&&lo<=b[4]){n=b[0];break}
  if(n==='South America')n=WD.elev[i]>1500||lo<-76?'Andes and Pacific coast':'Lowland South America';mrName[i]=n}
const MRN=MR.map(b=>b[0]).filter(n=>n!=='South America').concat(['Andes and Pacific coast','Lowland South America','Other']);
function frontierRide(){const hf=new Uint8Array(S.pols.length);for(const i of WD.landIdx){const q=S.pol[i];if(!q||hf[q])continue;for(let d=WD.nbS[i];d<WD.nbS[i+1];d++){const j=WD.nbA[d];if(j<0||S.pol[j]===q||S.pop[j]<1||S.past[j]<=0.55)continue;const p=S.pol[j]?S.pols[S.pol[j]]:null;if(!p||p.kind==='horde'){hf[q]=1;break}}}
  let a=0,b=0,ar=0;for(const id of S.alive){const o=S.pols[id];if(o.kind!=='state'||!o.nb||o.farmN<0.5*o.cells)continue;
    if(!hf[id])continue;const rd=rideOf(o);a+=o.pop*rd;b+=o.pop;if(rd>=0.5)ar+=o.pop}
   return {'Frontier states: riding skill':b?+(a/b).toFixed(2):null,'Frontier states: share with mounted archers':b?+(ar/b).toFixed(2):null}}
const diag={};const snap=y=>{const rp={},cp={},fq={},fw={};for(const n of MRN)rp[n]=0;for(const i of WD.landIdx){const p=S.pop[i];if(p<1)continue;rp[mrName[i]]+=p;
    if(S.farm[i]>0.5){const c=S.crop&&S.crop[i]>=0?CROPS[S.crop[i]].k:'none';cp[c]=(cp[c]||0)+p;
      if(S.cf){const g=mrName[i];fq[g]=(fq[g]||0)+p*S.cf[i];fw[g]=(fw[g]||0)+p}}}
  for(const k in rp)rp[k]=+(rp[k]/1e6).toFixed(2);for(const k in cp)cp[k]=+(cp[k]/1e6).toFixed(2);diag[y]={reg:rp,crop:cp};
  // cropping frequency (share of farmland cropped each year), farmer-weighted, when that switch is on
  if(S.cf){const o={};for(const k in fq)o[k]=+(fq[k]/fw[k]).toFixed(2);diag[y].cf=o}
  // frontier horsemanship: riding skill of the peoples ruling farming states that border a steppe horde (people-weighted)
  // (run 79: a state borders herders when one of its provinces touches a herding province outside it, held by a confederation or by
  // clans; before, only states bordering an organised confederation counted, so the measure fell whenever the steppe was mostly clans)
  diag[y].x=frontierRide();
  // men of fighting age against the usual share, in states of 20+ provinces (cohort switch)
  // confederations: how many large ones, and how much of the steppe they hold
  {let big=0,huge=0,n=0,h=0,hp=0;for(const id of S.alive){const o=S.pols[id];if(o.kind!=='horde')continue;if(o.cells>=20)big++;if(o.cells>=60)huge++}
   for(const i of WD.landIdx){const g=mrName[i];if((g==='Inner Asian steppe'||g==='Pontic-Caspian steppe')&&S.pop[i]>=1){n+=CW(i);const o=S.pol[i]?S.pols[S.pol[i]]:null;if(o&&o.kind==='horde'){h+=CW(i);hp+=S.pop[i]}}}
   Object.assign(diag[y].x,{'Confederations of 20+ provinces':big,'Confederations of 60+ provinces':huge,'Steppe provinces held by confederations':n?+(h/n).toFixed(2):null})}
  if(S.coh){let a=0,b=0;for(const id of S.alive){const o=S.pols[id];if(o.kind!=='state'||o.cells<20||o.mpR==null)continue;a+=o.pop*o.mpR;b+=o.pop}diag[y].x['Large states: young men against normal']=b?+(a/b).toFixed(2):null}};
// war after 1000 BCE: share of state-years at war (people-weighted, states of 3+ provinces), provinces changing hands
const WAR={w:0,p:0,sy:0,taken:0,t0:null};
// steppe and migration dynamics after 3000 BCE, counted from the chronicle as it is written (it is trimmed when long)
const DOM={inv:/break through the frontier/,dom:/abandon their pastures/,wall:/fortify its frontier/},dCnt={inv:0,dom:0,wall:0};let chI=0;
// steppe and frontier checks (Nein, 2026-11-05: sourced history checks before the step 1 batch is judged; not tuning targets):
// breakthroughs after 1000 BCE, the first great frontier wall in North China, the eastern steppe (the Mongolian plateau) under one
// power by decade after 200 BCE, the lives of steppe empires of a million km2 and more, mounted archers on frontiers at 1000 BCE
const CK={inv1k:0,wallNC:null,es:0,esN:0,arch1000bce:null},ncSet=new Set(WD.landIdx.filter(i=>LA(i)>=34&&LA(i)<=42&&LO(i)>=104&&LO(i)<=122)),
  ES=WD.landIdx.filter(i=>LA(i)>=42&&LA(i)<=52&&LO(i)>=88&&LO(i)<=120);
// where each invasion came from: a beaten confederation fleeing, a confederation in drought or grown rich, or a people on the move
const invSrc={beaten:0,drought:0,riches:0,people:0,conquest:0};
// farmed = growing a staple. Knowing how to farm with no crop to grow (herders at the Cape, foragers on the Northwest Coast) is
// not farming; it was counted as farming before run 76
const fShare=k=>{let n=0,f=0;for(const i of fbCells[k])if(S.pop[i]>=1){n+=CW(i);if(S.farm[i]>0.5&&S.crop&&S.crop[i]>=0)f+=CW(i)}return n?f/n:0},fArr={};
// sustained statehood (run 81): a region counts from the first decade after which a state, league or overlord's bloc holds 30%
// of its people (and 100,000) in at least 15 of the next 20 decades; first appearance stays as r_. Mesopotamia's first
// city-states: a state above chiefdom with its capital on the southern alluvium, held the same way
const RS={};for(const R of WD.regions)RS[R.k]=[];const UR=[],alSet=new Set(WD.landIdx.filter(i=>LA(i)>=30.5&&LA(i)<=33.5&&LO(i)>=44&&LO(i)<=47.5));
// Egypt (run 81, with Nein): the lower Nile from the Delta to the Fourth Cataract. Its first lasting kingdoms (a state above chiefdom
// with its capital there, as for Mesopotamia's city-states) and the first lasting state holding two thirds of its people
const NILE=WD.landIdx.filter(i=>LA(i)>=18.5&&LA(i)<=31.5&&LO(i)>=29&&LO(i)<=35),nlSet=new Set(NILE),UK=[],UE=[];
const heldShare=(cells,sh)=>{const cnt=new Map();let tot=0;for(const i of cells){const pp=S.pop[i];tot+=pp;const p=S.pol[i];if(!p)continue;const o=S.pols[p],key=headOf(o);
  if(key==='p'+o.id&&(o.tier==='Chiefdom'||o.tier==='Clans'))continue;cnt.set(key,(cnt.get(key)||0)+pp*(o.coord??1))}let best=0;for(const c of cnt.values())if(c>best)best=c;return tot>0&&best>=sh*tot&&best>=1e5};
const headOf=o=>{if(o.over&&S.pols[o.over]&&S.pols[o.over].alive)return'p'+o.over;if(o.league!=null&&S.leagues&&S.leagues[o.league]&&!S.leagues[o.league].end)return'L'+o.league;return'p'+o.id};
const held=R=>{const cnt=new Map();let tot=0;for(const i of R.cells){const pp=S.pop[i];tot+=pp;const p=S.pol[i];if(!p)continue;const o=S.pols[p],key=headOf(o);
  if(key==='p'+o.id&&(o.tier==='Chiefdom'||o.tier==='Clans'))continue;cnt.set(key,(cnt.get(key)||0)+pp*(o.coord??1))}let best=0;for(const c of cnt.values())if(c>best)best=c;return tot>0&&best>=0.3*tot&&best>=1e5};
// Fertile Crescent scorecard (2026-11-23, with Nein): patterns, not scripted events. ru_meso: one realm holds two thirds of
// Mesopotamia's people (Akkad); e_mesolev: one realm holds a third of the people of both Mesopotamia and the Levant (the Assyrian
// pattern); e_persia: one realm holds a third of the people of Egypt, Mesopotamia and the Iranian plateau at once (the Persian
// pattern). Each sustained as the other region targets are (75% of the next 200 years). Egypt's people at 2500 and 1250 BCE;
// the largest town population in one Mesopotamian province at 3000 BCE (people x urban share).
const RG={};for(const R of WD.regions)RG[R.k]=R;const UM=[],EML=[],EPR=[],FC={};
// (2026-11-23) the Aegean's first lasting states: a state above chiefdom with its capital in the Aegean box, held the same way as
// Mesopotamia's city-states (r_aegean and rs_aegean read one realm holding a third of the box's people, a different thing)
const UA=[],aeSet=new Set(RG.aegean?RG.aegean.cells:[]);
// (2026-11-23) rise and fall: each decade from 3000 BCE, the realm (head of a bloc) holding a third of Mesopotamia's and of Egypt's
// people, if any. Turnover counts the distinct realms that held it for five decades running; gaps are the share of decades with no
// such realm once one had held it. Real, 3000-300 BCE: Mesopotamia about 9 (Akkad, Ur III, Isin-Larsa, Babylon, the Kassites,
// Assyria, Babylon again, Persia, the Seleucids); Egypt about 8 (the Old, Middle and New Kingdoms, Libyan and Kushite pharaohs,
// the Saites, Persia, the Ptolemies), with intermediate periods a fifth to a quarter of the time
const DOMR={meso:[],egypt:[]},domKey=(cells)=>{const cnt=new Map();let tot=0;for(const i of cells){const pp=S.pop[i];tot+=pp;const p=S.pol[i];if(!p)continue;const o=S.pols[p],key=headOf(o);
    if(key==='p'+o.id&&(o.tier==='Chiefdom'||o.tier==='Clans'))continue;cnt.set(key,(cnt.get(key)||0)+pp*(o.coord??1))}let bk=null,bv=0;for(const [k,v] of cnt)if(v>bv){bv=v;bk=k}return tot>0&&bv>=tot/3&&bv>=1e5?bk:null},
  turnover=a=>{const seen=new Set();let run=0,prev=null,first=-1,gaps=0;for(let t=0;t<a.length;t++){const k=a[t];if(k!=null&&first<0)first=t;if(first>=0&&k==null)gaps++;
      if(k!=null&&k===prev)run++;else run=k!=null?1:0;prev=k;if(run>=5)seen.add(k)}return [seen.size,first>=0?+(gaps/(a.length-first)).toFixed(2):null]};
// (2026-11-23) overseas colonies (colonizePass: a crowded or merchant-rich coastal city sends settlers to an unclaimed shore) founded
// from the eastern Mediterranean, the Aegean and the Levant coast: the first year, how many, and where they went (the central
// Mediterranean, the Black Sea and Pontic shore, elsewhere). Phoenician and Greek colonies came from pressure and trade there.
const COL={first:null,n:0,cmed:0,pontic:0,other:0,all:0,seen:0},inBx=(i,b)=>{const la=LA(i),lo=LO(i);return la>=b[0]&&la<=b[1]&&lo>=b[2]&&lo<=b[3]},
  EMB=[[34.5,41,20,28.5],[31,37.5,33.5,36.5]],colStep=()=>{for(let id=COL.seen;id<S.pols.length;id++){const o=S.pols[id];if(!o||!o.origin||o.origin.type!=='colony')continue;COL.all++;
    const m=S.pols[o.origin.from];if(!m||!EMB.some(b=>inBx(m.capital,b)))continue;COL.n++;if(COL.first==null)COL.first=o.born??S.year;const j=o.capital;
    if(inBx(j,[30,46,8,20]))COL.cmed++;else if(inBx(j,[40,48,27,42]))COL.pontic++;else COL.other++}COL.seen=S.pols.length};
const heldEach=(Rs,sh)=>{let keys=null;for(const R of Rs){const cnt=new Map();let tot=0;for(const i of R.cells){const pp=S.pop[i];tot+=pp;const p=S.pol[i];if(!p)continue;const o=S.pols[p],key=headOf(o);
    if(key==='p'+o.id&&(o.tier==='Chiefdom'||o.tier==='Clans'))continue;cnt.set(key,(cnt.get(key)||0)+pp*(o.coord??1))}
  const ok=new Set();if(tot>0)for(const [k,c] of cnt)if(c>=sh*tot)ok.add(k);keys=keys?new Set([...keys].filter(k=>ok.has(k))):ok;if(!keys.size)return false}return keys.size>0};
const fcSnap=()=>{const y=S.year;if(y===-2500||y===-1250){let t=0;for(const i of RG.egypt.cells)t+=S.pop[i];FC['pe_egypt'+(-y)]=+(t/1e6).toFixed(2)}
  if(y===-3000){let m=0;for(const i of RG.meso.cells){const u=S.pop[i]*urbanShare(i);if(u>m)m=u}FC.cty_meso3000=+(m/1e3).toFixed(1)}};
const sus=a=>{for(let t=0;t<a.length;t++){if(!a[t][1])continue;const n=Math.min(20,a.length-t);if(n<5)return null;let k=0;for(let u=t;u<t+n;u++)if(a[u][1])k++;if(k>=0.75*n)return a[t][0]}return null};
// time spent in each pass of the main loop (inclusive of what each calls), reported as out.time in seconds
const TIME={};{const PASSES='armyYear bandWars caravanPass carbonPass cityPass climUpdateG climateStep coalitionPass colonizePass colonyPass computeK cropPass deepPass disease ethPass eventPass frontierPass genCache goodsPass grazePass growth herdPass herdYear humidStep landUsePass leaguePass matrixPass migrate mixPass originsPass politicsG poolPass rallyPass recPass recordStats regionPass relPass ritualPass roadPass seaHop seaStep slavePass techStep volcano waterPass weather'.split(' ');
  const now=()=>{const h=process.hrtime();return h[0]+h[1]*1e-9};
  for(const n of PASSES){let f;try{f=eval(n)}catch(e){continue}if(typeof f!=='function')continue;
    if(f.constructor.name==='GeneratorFunction')eval(n+'=function*(...a){const it=f.apply(this,a);for(;;){const t0=now();const r=it.next();TIME[n]=(TIME[n]||0)+now()-t0;if(r.done)return r.value;yield r.value}}');
    else eval(n+'=function(...a){const t0=now();try{return f.apply(this,a)}finally{TIME[n]=(TIME[n]||0)+now()-t0}}')}}
// Saved starts (2026-11-13). SNAP_AT=<year> SNAP_OUT=<file>: run to that year, save the whole history (with this tool's own
// records) and stop. SNAP_IN=<file>: resume a saved history instead of starting one, to END, under this run's switches and knobs.
// The history, the world and the run's records are saved whole; the generators by their state; invented techniques by value.
// arrivals into a region (2026-11-23, with Nein): in a full-world run with REGION_REPORT, for each crop, herd animal, tamed beast and
// technique, the first decade it is held anywhere (o) and whether that was inside the region's boxes (oin), and the first decade and
// province it is held inside them (a, ai). tools/arrivals.js turns a world batch of these into the table regional histories draw
// their arrivals from. Held: a technique at 0.5 or more, a crop known, a herd or beast at its working level, in a peopled province.
const ARR=(!WD.inR&&process.env.REGION_REPORT&&SIMREGIONS[process.env.REGION_REPORT])?(()=>{const R=SIMREGIONS[process.env.REGION_REPORT],
    inB=(la,lo,b)=>la>=b[0]&&la<=b[1]&&lo>=b[2]&&lo<=b[3],inR=new Uint8Array(N);
  for(let i=0;i<N;i++){const [la,lo]=latLonOf(WD,i);if(R.core.some(b=>inB(la,lo,b))||R.buf.some(b=>inB(la,lo,b)))inR[i]=1}
  // an item: [key, array getter, threshold, crop bit or -1]
  const items=[];const nb=typeof TECH_BASE!=='undefined'&&TECH_BASE?TECH_BASE:TECH.length;
  for(let k=0;k<nb;k++)items.push(['t:'+TECH[k].k,()=>S.tk[k],0.5,-1]);
  CROPS.forEach((c,k)=>items.push(['c:'+c.k,()=>S.pkAv,0,k]));
  if(typeof HERDS!=='undefined')HERDS.forEach((h,k)=>items.push(['h:'+(h.k||h.n),()=>S.dom&&S.dom[k],0.3,-1]));
  if(typeof BEASTS!=='undefined')BEASTS.forEach((b,k)=>items.push(['b:'+b.k,()=>S.bst&&S.bst[k],0.2,-1]));
  const rec={};
  // the strongest holding among the given provinces (crops: any), or -1
  const best=(L,A,th,bit,onlyR)=>{const pop=S.pop;let bv=0,bi=-1;if(bit>=0){for(const i of L){if(onlyR&&!inR[i])continue;if(pop[i]>=1&&(A[i]>>bit)&1){bi=i;if(!onlyR||inR[i])return i}}return bi}
    for(const i of L){if(onlyR&&!inR[i])continue;const v=A[i];if(v>=th&&v>bv&&pop[i]>=1){bv=v;bi=i}}return bi};
  return {rec,step(){const y=S.year,L=WD.landIdx;
    for(const [key,get,th,bit] of items){let r=rec[key];if(r&&r[2]!=null)continue;const A=get();if(!A)continue;
      // origins are looked for every 50 years; once known, the region is watched every decade
      if(!r){if(y%50!==0)continue;const i=best(L,A,th,bit,false);if(i<0)continue;const j=best(L,A,th,bit,true);r=rec[key]=[y,j>=0?1:0,null,-1];if(j>=0){r[2]=y;r[3]=j}continue}
      const j=best(L,A,th,bit,true);if(j>=0){r[2]=y;r[3]=j}}}}})():null;
const TRK={out,pop,big,bigH,who,sec,diag,WAR,dCnt,invSrc,CK,RS,UR,UK,UE,COL,UM,EML,EPR,FC,UA,DOMR,arr:ARR?ARR.rec:{}};
const snapSave=file=>{const v8=require('v8'),rs={r:S.r.s,rN:S.rN.s,rW:S.rW?S.rW.s:null},G={r:S.r,rN:S.rN,rW:S.rW};delete S.r;delete S.rN;delete S.rW;
  const W={};for(const k of Object.keys(WD))if(typeof WD[k]!=='function')W[k]=WD[k];
  const buf=zlib.gzipSync(v8.serialize({seed:String(seed),year:S.year,S,W,trk:TRK,lets:{lap,hMax,pontic,chI},rs,tech:TECH.slice(TECH_BASE),N}),{level:1});
  Object.assign(S,G);fs.writeFileSync(file,buf);return buf.length};
if(process.env.SNAP_IN){const v8=require('v8'),z=v8.deserialize(zlib.gunzipSync(fs.readFileSync(process.env.SNAP_IN)));
  if(z.seed!==String(seed)||z.N!==N)throw new Error('saved start is for seed '+z.seed+', not '+seed);
  S=z.S;for(const k of Object.keys(z.W))WD[k]=z.W[k];
  S.r=mulberry32s(0);S.r.s=z.rs.r;S.rN=mulberry32s(0);S.rN.s=z.rs.rN;if(z.rs.rW!=null){S.rW=mulberry32s(0);S.rW.s=z.rs.rW}
  TECH.length=TECH_BASE;for(const T of z.tech){TI[T.k]=TECH.length;TECH.push(T)}
  for(const k in TRK){const a=TRK[k],b=z.trk[k];if(Array.isArray(a)){a.length=0;for(const x of b)a.push(x)}else{for(const q of Object.keys(a))delete a[q];Object.assign(a,b)}}
  lap=Date.now();hMax=z.lets.hMax;pontic=z.lets.pontic;chI=z.lets.chI;out.end=END;out.from=z.year}
const SNAP_AT=process.env.SNAP_AT!=null?+process.env.SNAP_AT:null;
const T0=process.hrtime();
while(S.year<END){if(SNAP_AT!=null&&S.year>=SNAP_AT){const n=snapSave(process.env.SNAP_OUT);console.log(JSON.stringify({seed,saved:S.year,bytes:n}));process.exit(0)}step();
  if(ARR&&S.year%10===0)ARR.step();
  if(S.year%10===0&&S.year>=-9000){for(const R of WD.regions)RS[R.k].push([S.year,held(R)]);let c=false;for(const id of S.alive){const o=S.pols[id];if(o.kind==='state'&&o.tier!=='Chiefdom'&&o.tier!=='Clans'&&alSet.has(o.capital)){c=true;break}}UR.push([S.year,c]);{let ca=false;for(const id of S.alive){const o=S.pols[id];if(o.kind==='state'&&o.tier!=='Chiefdom'&&o.tier!=='Clans'&&aeSet.has(o.capital)){ca=true;break}}UA.push([S.year,ca])}let k2=false;for(const id of S.alive){const o=S.pols[id];if(o.kind==='state'&&o.tier!=='Chiefdom'&&o.tier!=='Clans'&&nlSet.has(o.capital)){k2=true;break}}UK.push([S.year,k2]);UE.push([S.year,heldShare(NILE,2/3)]);UM.push([S.year,heldShare(RG.meso.cells,2/3)]);EML.push([S.year,heldEach([RG.meso,RG.levant],1/3)]);EPR.push([S.year,heldEach([RG.egypt,RG.meso,RG.iran],1/3)]);fcSnap();colStep();if(S.year>=-3000){DOMR.meso.push(domKey(RG.meso.cells));DOMR.egypt.push(domKey(RG.egypt.cells))}}
  {const ch=S.chron;if(ch.length<chI)chI=Math.max(0,chI-4000);for(;chI<ch.length;chI++){const c=ch[chI];if(c.y<-3000)continue;for(const k in DOM)if(DOM[k].test(c.txt)){dCnt[k]++;if(k==='inv'&&c.y>=-1000)CK.inv1k++;if(k==='wall'&&CK.wallNC==null&&ncSet.has(c.cell))CK.wallNC=c.y;if(k==='inv'){const M=c.refs&&c.refs[0]&&c.refs[0][0]==='mig'?S.migs[c.refs[0][1]]:null;const src=/take its farmland/.test(c.txt)?'conquest':!M?'people':M.kind==='horde'?(M.cause==='pushed'?'beaten':M.cause==='drought'?'drought':'riches'):'people';invSrc[src]++}}}}
  if(S.year===-2999||S.year===1||S.year===1000)snap(S.year);
  if(S.year===-999)CK.arch1000bce=frontierRide()['Frontier states: share with mounted archers'];
  if(S.year>=-200&&S.year%10===0){const cnt=new Map();let tot=0;for(const i of ES){if(S.pop[i]<1)continue;const a=CW(i);tot+=a;const p=S.pol[i];if(!p)continue;const k=headOf(S.pols[p]);cnt.set(k,(cnt.get(k)||0)+a)}
    let best=0;for(const v of cnt.values())if(v>best)best=v;CK.esN++;if(tot>0&&best>=0.5*tot)CK.es++}
  if(S.year>=-1000&&S.year%10===0){if(WAR.t0==null)WAR.t0=S.year;for(const id of S.alive){const o=S.pols[id];if(o.kind!=='state'||o.cells<3)continue;WAR.sy+=10;WAR.p+=o.pop;if(o.enemies.size)WAR.w+=o.pop}
    for(const i of WD.landIdx)if(S.taken[i]>S.year-10&&S.taken[i]<=S.year)WAR.taken+=CW(i)}
  if(S.year%25===0)for(const k of ['cEur','brit','scand','japan'])if(fArr[k]==null&&fShare(k)>=0.5)fArr[k]=S.year;
  if(S.year%1000===0||S.year===1){sec[S.year]=(Date.now()-lap)/1000;lap=Date.now()}
  if(S.year%50===0&&S.year<=1)for(const k of S.alive){const o=S.pols[k];if(o.kind==='horde'&&(!hMax||o.cells>hMax.cells))hMax={cells:o.cells,y:S.year,at:Math.round(LA(o.capital))+','+Math.round(LO(o.capital))}}
  if(S.year===-999&&typeof herdLed!=='undefined'){let n=0,f=0;for(const i of WD.landIdx){const la=LA(i),lo=LO(i);if(la>44&&la<52&&lo>28&&lo<50&&WD.sod[i]&&S.pop[i]>=1){n+=CW(i);const o=S.pol[i]?S.pols[S.pol[i]]:null;if(o&&o.kind==='state'&&!herdLed(o))f+=CW(i)}}pontic=n?+(f/n).toFixed(3):null}
  if(marks.includes(S.year)){const st=S.stats[S.stats.length-1];pop[S.year]=Math.round(st.pop/1e6);big[S.year]=Math.round(st.bcS??st.bc);bigH[S.year]=st.bcH==null?null:Math.round(st.bcH);
    const d=o=>o?o.full+' '+o.cells+' at '+Math.round(WD.lat[o.capital]*180/Math.PI)+','+Math.round((WD.cxA[o.capital]+0.5)/W*360-180):null;who[S.year]={state:d(S.pols[st.bigS]),horde:d(S.pols[st.bigH])}}}
const yr=v=>v?v.y:null,rf=k=>S.regionFirst[k]?S.regionFirst[k].y:null,ft=k=>yr(S.firstTech[TI[k]]);
for(const k of ['meso','egypt','indus','nchina','mesoam','andes','europe','wafrica','iran','levant','anatolia','aegean'])out['r_'+k]=rf(k);for(const k in RS)out['rs_'+k]=sus(RS[k]);out.rc_meso=sus(UR);out.rc_aegean=sus(UA);out.rk_egypt=sus(UK);out.ru_egypt=sus(UE);out.ru_meso=sus(UM);out.e_mesolev=sus(EML);out.e_persia=sus(EPR);Object.assign(out,FC);{const m=turnover(DOMR.meso),e=turnover(DOMR.egypt);out.tn_meso=m[0];out.gap_meso=m[1];out.tn_egypt=e[0];out.gap_egypt=e[1]}out.col_em=COL.first;out.coln_em=COL.n;out.col={from_em:COL.n,cmed:COL.cmed,pontic:COL.pontic,other:COL.other,all:COL.all};
for(const k of ['writing','iron','coin','paper','gun'])out['t_'+k]=ft(k);
out.t_horse=S.domFirst&&S.domFirst[0]?S.domFirst[0].y:null;out.s_pontic=pontic;
for(const k of ['cEur','brit','scand','japan'])out['f_'+k]=fArr[k]??null;out.fs_pnw=END>=1500?+fShare('pnw').toFixed(3):null;out.fs_cape=END>=1500?+fShare('cape').toFixed(3):null;
if(S.origins){for(const R of WILD)out['o_'+R.k]=S.origins[R.k]?S.origins[R.k].y:null;out.o_count=Object.keys(S.origins).length;out.x_rits=S.rits?S.rits.filter(R=>R.peak>0.35).length:null;out.x_oriLog=S.oriLog}
if(S.bFirst){out.x_beasts=BEASTS.map((b,k)=>S.bFirst[k]?b.k+' '+S.bFirst[k].y:null).filter(Boolean);out.x_alt=S.alt.map(a=>a.k+' '+a.y);out.x_breeds=S.lins.filter(L=>L.told).length}
{const yrs=Math.max(1,END+3000)/1000;out.d_invasions=+(dCnt.inv/yrs).toFixed(2);for(const k in invSrc)out['d_inv_'+k]=+(invSrc[k]/yrs).toFixed(2);out.d_dominoes=+(dCnt.dom/yrs).toFixed(2);out.d_walls=dCnt.wall}
out.diag=diag;
// rare events, per millennium after 3000 BCE (counts kept by the model itself)
{const yrs=Math.max(1,END+3000)/1000,per=x=>+((x||0)/yrs).toFixed(2),W=S.wingN||{};
 {let n1=0,n3=0,n5=0,mc=0,ms=0;if(S.cavL)for(const i of WD.landIdx){const v=S.cavL[i];if(v>0.1)n1++;if(v>0.3)n3++;if(v>0.5)n5++}for(const id of S.alive){const o=S.pols[id];if(o.kind==='state'){if((o.cav||0)>mc)mc=o.cav;if((o.cavS||0)>ms)ms=o.cavS}}out.skill={n1,n3,n5,maxCav:+mc.toFixed(2),maxSpons:+ms.toFixed(2)}}
 out.ev={gift:per(S.giftN),giftStop:per(S.giftStopN),split:per(S.splitN),call:per(S.callN),pastF:per(S.pastFN),pastM:per(S.pastMN),settle:per(S.settleN),khan:per(S.khanJ),khanW:per(S.khanW),submit:per(S.submitN),fkhan:per(S.fkhanN),cav:per(S.cavN),review:per(S.revN),fRaid:per(S.fRaidN),thr:per(S.thrN),wreck:per(S.wreckN),wkCut:per(S.wkCutN),cFall:per(S.cFallN),cSplit:per(S.cSplitN),lords:per(S.lordsN),secede:per(S.secedeN),mem:per(S.memN),claimWar:per(S.claimWarN),conf:per(S.confN),union:per(S.unionN),gate:per(S.gateN),band:per(S.bandN),release:per(S.releaseN),strife:per(S.strifeN),treach:per(S.treachN),sponsor:per(S.sponsorN),vulture:per(S.vultN),payDef:per(S.payDefN),protect:per(S.protN),refTop:per(S.refTopN),refBack:per(S.refBackN),refLoc:per(S.refLocN),bribe:per(S.bribeN),flight:per(S.flightN),lesson:per(S.lessonN),falseRep:per(S.falseN),vac:per(S.vacN),fseed:per(S.fseedN),fReach:per(S.fReachN),defBack:per(S.defBackN),truce:per(S.truceN),truceC:per(S.truceCN),cede:per(S.cedeN),nost:per(S.nostN),camp:per(S.campN),gBreak:per(S.gBreakN),orbit:per(S.orbN),milHi:per(S.milHiN),seaLk:per(S.seaLinkN),hEdge:per(S.hEdgeN),mChoose:per((S.mobN||{}).choose),mEvade:per((S.mobN||{}).evade),mCaught:per((S.mobN||{}).caught),mHarass:per((S.mobN||{}).harass),roads:(()=>{let n=0;if(S.road)for(const i of WD.landIdx)if(S.road[i]>0.5)n++;return n})(),dProv:per((S.dealN||{}).prov),dPeople:per((S.dealN||{}).people),dRevoke:per((S.dealN||{}).revoke),fRise:per((S.frontN||{}).rise),fCrushed:per((S.frontN||{}).crushed),fFlee:per((S.frontN||{}).flee),fJoin:per((S.frontN||{}).join),fRavage:per((S.frontN||{}).ravage),fSack:per((S.frontN||{}).sack),fDynasty:per((S.frontN||{}).dynasty),fWalled:per((S.frontN||{}).walled),pGrant:per((S.portN||{}).grant),pDemand:per((S.portN||{}).demand),pGrace:per((S.portN||{}).grace),pSplit:per((S.portN||{}).split),grass:per(S.grassTake),wMove:per(W.move),wSep:per(W.sep),wSecede:per(W.secede),wSaddle:per(W.saddle),wCourt:per(W.court),usurp:per(S.usurpN),debase:per(S.debN),rising:per(S.slvRev),officials:per(S.eunN),slaveCoup:per(S.mamN),slaveState:per(S.haitiN),emancip:per(S.emanN),sack:per(S.sackRaid),colony:per(S.pols.filter(o=>o&&o.origin&&o.origin.type==='colony').length),shed:per(S.shedN),popWar:per(S.popWar)}}
{const yrs=Math.max(1,END+1000)/1000;out.d_inv1k=+(CK.inv1k/yrs).toFixed(2);out.d_wallNC=CK.wallNC;out.d_eSteppe=CK.esN?+(CK.es/CK.esN).toFixed(3):null;
 out.d_arch1000bce=CK.arch1000bce;out.d_arch1=diag[1]&&diag[1].x?diag[1].x['Frontier states: share with mounted archers']:null;out.d_arch1000=diag[1000]&&diag[1000].x?diag[1000].x['Frontier states: share with mounted archers']:null;
 const L=S.pols.filter(o=>o&&o.kind==='horde'&&o.maxCells>=100&&o.born>=-1000).map(o=>(o.alive?S.year:o.died)-o.born).sort((a,b)=>a-b);out.d_bigConfN=L.length;out.d_bigConfLife=L.length?L[L.length>>1]:null}
 // the largest horde, in area units (100 km cells of land): at its largest (every 50 years up to 1 CE), at 1000 BCE and at 1 CE; and the
 // largest state at the same dates, for scale (2026-12-04: hordes grew 5-10 times the largest state)
 out.d_hMax=hMax?hMax.cells:null;out.d_h1000=bigH[-999]??null;out.d_h1=bigH[1]??null;out.d_s1000=big[-999]??null;out.d_s1=big[1]??null;
{const ws=S.wars.filter(x=>!x.civil&&x.start>=-1000),done=ws.filter(x=>x.end).map(x=>x.end-x.start).sort((a,b)=>a-b),span=Math.max(1,S.year-(WAR.t0??-1000));
 out.d_warShare=WAR.p?+(WAR.w/WAR.p).toFixed(3):null;out.d_warsPerState=WAR.sy?+(ws.length/(WAR.sy/100)).toFixed(2):null;out.d_warLen=done.length?done[done.length>>1]:null;out.d_taken=+(WAR.taken/(span/100)).toFixed(0);
 const g={};for(const x of ws)if(x.goal)g[x.goal]=(g[x.goal]||0)+1;out.d_goals=g;
 // lifespans of confederations that reached 20+ provinces, born after 3000 BCE
 {const L=S.pols.filter(o=>o&&o.kind==='horde'&&o.maxCells>=20&&o.born>=-3000).map(o=>(o.alive?S.year:o.died)-o.born).sort((a,b)=>a-b);out.d_confN=L.length;out.d_confLife=L.length?L[L.length>>1]:null}if(S.gzD){out.d_clan=S.gzN;out.d_clanFar=S.gzFar}if(S.hs){out.d_dz=S.hzC?+(S.dzC/S.hzC).toFixed(4):null;out.d_dzCold=S.hzCc?+(S.dzCc/S.hzCc).toFixed(4):null}}
out.p_m3000=pop[-2999]??null;out.p_1=pop[1]??null;out.p_1000=pop[1000]??null;out.p_1500=pop[1500]??null;
out.b_m1000=big[-999]??null;out.b_1=big[1]??null;out.h_m1000=bigH[-999]??null;out.h_1=bigH[1]??null;
const ch=S.chinaHist.filter(h=>h[0]>=-250);out.cUnity=ch.length?+(ch.filter(h=>h[1]>0.5).length/ch.length).toFixed(3):null;
out.medMax=S.medHist.length?+Math.max(...S.medHist.map(h=>h[1])).toFixed(3):null;
const sh=(S.shapes||[]).map(id=>S.pols[id].shape).filter(Boolean);out.ewShare=sh.length?+(sh.filter(x=>x.ew>x.ns).length/sh.length).toFixed(3):null;
const sn=S.stateNow&&END>=1500?S.stateNow.res:null;out.s_ng=sn?+sn[0].share.toFixed(3):null;out.s_congo=sn?+sn[1].share.toFixed(3):null;out.s_amaz=sn?+sn[2].share.toFixed(3):null;
// context, not scored
const al=S.alive.map(k=>S.pols[k]);const regPop={};for(const R of WD.regions){let t=0;for(const i of R.cells)t+=S.pop[i];regPop[R.k]=+(t/1e6).toFixed(2)}
out.x={regPop,who,regionKinds:Object.fromEntries(Object.entries(S.regionFirst).map(([k,v])=>[k,(v.kind||'state')+': '+v.name])),states:al.filter(o=>o.kind==='state').length,hordes:al.filter(o=>o.kind==='horde').length,
  cityStates:al.filter(o=>o.tier==='City-state').length,gen:typeof TECH_BASE!=='undefined'?TECH.length-TECH_BASE:0,co2:S.co2?+S.co2.toFixed(1):null,
  hordeMax:hMax,spills:S.spills||0,pushed:S.migs?S.migs.filter(m=>m&&m.cause==='pushed').length:null,domestic:S.domLog?S.domLog.slice(0,8).map(d=>HERDS[d.sp].k+' '+d.y+'@'+Math.round(LA(d.cell))+','+Math.round(LO(d.cell))):null,
  horsesAmericas:S.horse?WD.landIdx.filter(i=>LO(i)<-52&&LA(i)<62&&S.horse[i]>0.05).length:null,contact:!!S.malAm,sacks:S.cities.reduce((a,c)=>a+(c.sacks?c.sacks.length:0),0),nan:al.filter(o=>!(o.cult>=0&&o.psi>=0)).length};
{let hh=0;for(const i of WD.landIdx)hh=(hh*31+Math.round(S.pop[i])+S.pol[i]*7)%2147483647;out.x.hash=hh}
// a full-world run can report the same regional numbers for comparison: REGION_REPORT=neareast
if(!WD.inR&&process.env.REGION_REPORT&&SIMREGIONS[process.env.REGION_REPORT]){const R=SIMREGIONS[process.env.REGION_REPORT],inB=(la,lo,b)=>la>=b[0]&&la<=b[1]&&lo>=b[2]&&lo<=b[3];let cp=0,rp=0,n=0,nc=0;
  for(const i of WD.landIdx){const [la,lo]=latLonOf(WD,i),c=R.core.some(b=>inB(la,lo,b)),r=c||R.buf.some(b=>inB(la,lo,b));if(r){n++;rp+=S.pop[i]}if(c){nc++;cp+=S.pop[i]}}
  out.region={name:R.name+' (read from the full world)',provinces:n,core:nc,popM:+(rp/1e6).toFixed(2),corePopM:+(cp/1e6).toFixed(2)}}
if(WD.inR){let cp=0,rp=0;for(const i of WD.landIdx){rp+=S.pop[i];if(WD.inCore[i])cp+=S.pop[i]}out.region={name:WD.region.name,provinces:WD.landIdx.length,core:Array.from(WD.landIdx).filter(i=>WD.inCore[i]).length,popM:+(rp/1e6).toFixed(2),corePopM:+(cp/1e6).toFixed(2),leakK:+((S.regLeak||0)/1e3).toFixed(1),leakYears:S.regLeakY||0}}
{const h=require('crypto').createHash('md5');for(const A of [S.pop,S.pol,S.eth,S.integ,S.farm])h.update(Buffer.from(A.buffer,A.byteOffset,A.byteLength));out.chk=h.digest('hex').slice(0,12)}
if(ARR)out.arr=ARR.rec;
out.time={init:tInit/1000,total:(Date.now()-t0)/1000,byMillennium:sec,pass:{}};for(const k of Object.keys(TIME).sort((a,b)=>TIME[b]-TIME[a]))if(TIME[k]>0.05)out.time.pass[k]=+TIME[k].toFixed(1);
process.stdout.write(JSON.stringify(out)+'\\n');
})();
`);
