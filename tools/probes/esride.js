// the eastern steppe (the Mongolian plateau: 42-52 N, 88-120 E, as run1's check) (2026-12-07, run 161: under one power 0% of
// decades with muster, 24% by default, 57% before the herding fix moved the horse from the Liao to Botai). Every 250 years from 3500
// BCE: its people and herders' share, tame horses (mean herd), riding skill (people-weighted), the share of its people under the
// strongest power and what kind, hordes seated there and the largest. Usage: esride.js <seed> <endYear>
const fs=require('fs'),zlib=require('zlib'),path=require('path');const SRC=process.env.SRC||path.join(__dirname,'..','..','src');
const core=['world.js','climate.js','lang.js','hist.js','crops.js','herds.js','tech.js','society.js','provinces.js'].map(f=>fs.readFileSync(path.join(SRC,f),'utf8')).join('\n');
const B=f=>new Uint8Array(zlib.inflateSync(Buffer.from(fs.readFileSync(path.join(SRC,f),'utf8'),'base64')));
eval(core+`;(function(){const E=decodeEarth(B('earth_elev.b64'),B('koppen.b64'),B('earth_climate.b64'));
WD=genWorld({seed:'Earth',earth:true,height:E.height,kg:E.kg,fit:true});
useWorld(provinceWorld(WD,decodePid(B('earth_pid.b64')),{fp:B('earth_fp.b64'),lake:B('earth_lake.b64')}));
newHistory(process.argv[2]||'1');const step=()=>{const g=stepG();while(!g.next().done){}};const END=+(process.argv[3]||1);
const LA=i=>WD.lat[i]*180/Math.PI,LO=i=>(WD.cxA[i]+0.5)/W*360-180,ES=WD.landIdx.filter(i=>LA(i)>=42&&LA(i)<=52&&LO(i)>=88&&LO(i)<=120),esS=new Set(ES);
while(S.year<END){step();if(S.year<-3500||ymod(S.year,250)!==0)continue;
  let pp=0,hp=0,hh=0,rd=0;const by=new Map();for(const i of ES){const p=S.pop[i];pp+=p;hp+=p*(S.past[i]||0);hh+=(S.dom?S.dom[0][i]:0);const e=S.eth[i]>=0?S.eths[S.eth[i]]:null;rd+=p*(e&&e.ride?e.ride:0);const q=S.pol[i];if(q)by.set(q,(by.get(q)||0)+p)}
  let best=0,bq=0;for(const [q,v] of by)if(v>best){best=v;bq=q}const bo=bq?S.pols[bq]:null;
  const H=S.alive.map(k=>S.pols[k]).filter(o=>o.kind==='horde'&&esS.has(o.capital)).sort((a,b)=>(b.cA||b.cells)-(a.cA||a.cells));
  console.log(S.year,'| people',(pp/1e6).toFixed(2)+'M herders',(pp?100*hp/pp:0).toFixed(0)+'%','| horses',(hh/ES.length).toFixed(2),'riding',(pp?rd/pp:0).toFixed(2),'| strongest',bo?bo.kind+' '+bo.full.slice(0,22)+' '+(100*best/pp).toFixed(0)+'%':'none','| hordes seated',H.length,H.length?'largest '+H[0].full.slice(0,20)+' area '+(H[0].cA||H[0].cells).toFixed(0)+' age '+(S.year-H[0].born):'')}})();`);
