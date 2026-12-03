// how realms absorb their neighbours without conquering them province by province (2026-12-03, Nein: the absorption of local cities
// was built already; is it firing?). For Egypt and Mesopotamia, 3500 BCE to the end year: states becoming vassals (any route), vassals
// absorbed into their overlord, states joining a league, league members absorbed by the head, bandwagon calls and the submissions they
// bring, stateless provinces taken in by a state, and wars started by states seated in the box. Usage: absorb.js <seed> <endYear>
const fs=require('fs'),zlib=require('zlib'),path=require('path');const SRC=process.env.SRC||path.join(__dirname,'..','..','src');
const core=['world.js','climate.js','lang.js','hist.js','crops.js','herds.js','tech.js','society.js','provinces.js'].map(f=>fs.readFileSync(path.join(SRC,f),'utf8')).join('\n');
const B=f=>new Uint8Array(zlib.inflateSync(Buffer.from(fs.readFileSync(path.join(SRC,f),'utf8'),'base64')));
eval(core+`;(function(){const E=decodeEarth(B('earth_elev.b64'),B('koppen.b64'),B('earth_climate.b64'));
WD=genWorld({seed:'Earth',earth:true,height:E.height,kg:E.kg,fit:true});
useWorld(provinceWorld(WD,decodePid(B('earth_pid.b64')),{fp:B('earth_fp.b64'),lake:B('earth_lake.b64')}));
newHistory(process.argv[2]||'1');const step=()=>{const g=stepG();while(!g.next().done){}};const END=+(process.argv[3]||-1000),T0=-3500;
const BX={egypt:new Set(WD.regions.find(r=>r.k==='egypt').cells),meso:new Set(WD.regions.find(r=>r.k==='meso').cells)};
const boxOf=o=>{for(const k in BX)if(BX[k].has(o.capital))return k;return null};
const c={};for(const k in BX)c[k]={vassal:0,vabsorb:0,league:0,labsorb:0,bandCall:0,bandSub:0,stateless:0,wars:0};
const bw0=bandwagon;bandwagon=function(o){const k=o?boxOf(o):null;const n0=S.bandN||0;const r=bw0.apply(this,arguments);if(k){c[k].bandCall++;c[k].bandSub+=(S.bandN||0)-n0}return r};
const dw0=declareWar;declareWar=function(As,Ds,name,notable,civil){const w=dw0.apply(this,arguments);if(S.year>=T0&&!civil){const k=boxOf(As[0]);if(k)c[k].wars++}return w};
let prev=new Map(),pol0=null;
while(S.year<END){if(S.year>=T0)pol0=Int32Array.from(S.pol);step();if(S.year<T0)continue;
  const now=new Map();for(const id of S.alive){const o=S.pols[id];if(o.kind!=='state')continue;now.set(id,{over:o.over||0,league:o.league??null,cap:o.capital})}
  for(const [id,p] of prev){const k=boxOf(S.pols[id]);if(!k)continue;const n=now.get(id),o=S.pols[id];
    if(n&&!p.over&&n.over)c[k].vassal++;if(n&&p.league==null&&n.league!=null)c[k].league++;
    if(!o.alive&&p.over&&S.pol[p.cap]===p.over)c[k].vabsorb++;
    if(!o.alive&&p.league!=null&&S.leagues&&S.leagues[p.league]){const L=S.leagues[p.league],h=L.head??(L.members?L.members[0]:null);if(h!=null&&S.pol[p.cap]===h)c[k].labsorb++}}
  if(pol0)for(const k in BX)for(const i of BX[k]){if(!pol0[i]&&S.pol[i]&&S.pols[S.pol[i]].kind==='state')c[k].stateless++}
  prev=now}
const per=x=>(x/((END-T0)/1000)).toFixed(1);
for(const k in BX){const v=c[k];console.log('SUM',k,'per millennium: wars started',per(v.wars),'| became vassals',per(v.vassal),'| vassals absorbed',per(v.vabsorb),'| joined a league',per(v.league),'| league members absorbed',per(v.labsorb),'| bandwagon calls',per(v.bandCall),'submissions',per(v.bandSub),'| stateless provinces taken in',per(v.stateless))}})();`);
