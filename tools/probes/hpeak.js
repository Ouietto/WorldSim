// how the largest horde gets so large (2026-12-04, run 158: every history, in every variant, has a horde of 3,000-5,000 area units
// at some point). Every 50 years: the largest horde (area, provinces, people, age, prestige, cohesion, reach h, its share of the
// steppe's herding country), and the world's counts over those 50 years of clans joining a khan (frontier joins, hungry clans,
// clans moving with pasture), rival khans submitting whole, and grass taken. Usage: hpeak.js <seed> <endYear>
const fs=require('fs'),zlib=require('zlib'),path=require('path');const SRC=process.env.SRC||path.join(__dirname,'..','..','src');
const core=['world.js','climate.js','lang.js','hist.js','crops.js','herds.js','tech.js','society.js','provinces.js'].map(f=>fs.readFileSync(path.join(SRC,f),'utf8')).join('\n');
const B=f=>new Uint8Array(zlib.inflateSync(Buffer.from(fs.readFileSync(path.join(SRC,f),'utf8'),'base64')));
eval(core+`;(function(){const E=decodeEarth(B('earth_elev.b64'),B('koppen.b64'),B('earth_climate.b64'));
WD=genWorld({seed:'Earth',earth:true,height:E.height,kg:E.kg,fit:true});
useWorld(provinceWorld(WD,decodePid(B('earth_pid.b64')),{fp:B('earth_fp.b64'),lake:B('earth_lake.b64')}));
newHistory(process.argv[2]||'1');const step=()=>{const g=stepG();while(!g.next().done){}};const END=+(process.argv[3]||1);
const lon=c=>((WD.cxA[c]+0.5)/W*360-180).toFixed(0),lat=c=>(WD.lat[c]*180/Math.PI).toFixed(0);let last={};
const K=['khanW','khanJ','submitN','grassTake','kinTake','pastFN','settleN'];
while(S.year<END){step();if(ymod(S.year,50)!==0||S.year<-6000)continue;
  const H=S.alive.map(id=>S.pols[id]).filter(o=>o.kind==='horde').sort((a,b)=>(b.cA||b.cells)-(a.cA||a.cells));const d={};for(const k of K){d[k]=(S[k]||0)-(last[k]||0);last[k]=S[k]||0}
  let nomA=0;for(const i of WD.landIdx)if(WD.nomad[i]&&S.pop[i]>=1)nomA+=cw(i);
  const o=H[0];const f=o?o.full.slice(0,22)+' @'+lat(o.capital)+','+lon(o.capital)+' area '+(o.cA||o.cells).toFixed(0)+' prov '+o.nU+' pop '+(o.pop/1e6).toFixed(2)+'M age '+(S.year-o.born)+' prest '+(o.prest||0).toFixed(2)+' S '+(o.S||0).toFixed(2)+' h '+(o.h||0).toFixed(1)+' tribs '+o.tribs+' sat '+(o.sat??0).toFixed(2)+' owed '+(o.owed||0).toFixed(2):'none';
  console.log(S.year,'|',f,'| herding country area',nomA.toFixed(0),'| hordes',H.length,'|',K.map(k=>k+' '+d[k]).join(' '))}})();`);
