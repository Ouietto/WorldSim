// how the eastern steppe's confederations end (2026-12-09, Nein: why don't the plateau's confederations last? The Xiongnu held
// it about 95% of 200 BCE-1 CE; the model 38-41%). Follows every horde that at some decade holds a third or more of the plateau's
// people (42-52 N, 88-120 E) and records how it ends: broken up at a khan's death (succession), by a crisis, by collapse, by
// submitting to a rival, or taken (land gone without a breakup); with its life, khans, largest area, best share of the plateau, and
// the lesser khans' edges it lost. Also the share of decades from 200 BCE that one power held half the plateau.
// Usage: hlife.js <seed> <endYear> (env as usual)
const fs=require('fs'),zlib=require('zlib'),path=require('path');const SRC=process.env.SRC||path.join(__dirname,'..','..','src');
const core=['world.js','climate.js','lang.js','hist.js','crops.js','herds.js','tech.js','society.js','provinces.js'].map(f=>fs.readFileSync(path.join(SRC,f),'utf8')).join('\n');
const B=f=>new Uint8Array(zlib.inflateSync(Buffer.from(fs.readFileSync(path.join(SRC,f),'utf8'),'base64')));
eval(core+`;(function(){const E=decodeEarth(B('earth_elev.b64'),B('koppen.b64'),B('earth_climate.b64'));
WD=genWorld({seed:'Earth',earth:true,height:E.height,kg:E.kg,fit:true});
useWorld(provinceWorld(WD,decodePid(B('earth_pid.b64')),{fp:B('earth_fp.b64'),lake:B('earth_lake.b64')}));
newHistory(process.argv[2]||'1');const step=()=>{const g=stepG();while(!g.next().done){}};const END=+(process.argv[3]||1);
const LA=i=>WD.lat[i]*180/Math.PI,LO=i=>(WD.cxA[i]+0.5)/W*360-180,ES=WD.landIdx.filter(i=>LA(i)>=42&&LA(i)<=52&&LO(i)>=88&&LO(i)<=120);
const R=new Map(),why=new Map();let ctx='';
const wrap=(f,tag)=>function(...a){const c0=ctx;ctx=tag;try{return f.apply(this,a)}finally{ctx=c0}};
succession=wrap(succession,'succession');collapse=wrap(collapse,'collapse');
const _hb=hordeBreakup;hordeBreakup=function(o){if(!why.has(o.id))why.set(o.id,{y:S.year,how:'breakup ('+(ctx||'crisis')+')',area:Math.round(o.cA||o.cells)});return _hb(o)};
const _hs=hordeSubmits;hordeSubmits=function(o,d){why.set(d.id,{y:S.year,how:'submitted to '+o.full,area:Math.round(d.cA||d.cells)});return _hs(o,d)};
const _he=hordeEdge;hordeEdge=function(o){const n0=S.pols.length;const v=_he(o);if(S.pols.length>n0&&R.has(o.id))R.get(o.id).edges++;return v};
let dec=0,held=0;
while(S.year<END){step();if(ymod(S.year,10)!==0||S.year<-3000)continue;let tot=0;const by=new Map();for(const i of ES){tot+=S.pop[i];const q=S.pol[i];if(q)by.set(q,(by.get(q)||0)+S.pop[i])}
  let best=0;for(const [q,v] of by){if(v>best)best=v;const o=S.pols[q];if(o.kind!=='horde'||v<tot/3)continue;let t=R.get(q);if(!t){t={id:q,name:o.full,born:o.born,maxA:0,maxSh:0,edges:0};R.set(q,t)}t.maxSh=Math.max(t.maxSh,v/tot)}
  for(const t of R.values()){const o=S.pols[t.id];if(o.alive)t.maxA=Math.max(t.maxA,o.cA||o.cells)}
  if(S.year>=-200){dec++;if(best>=tot/2)held++}}
for(const t of R.values()){const o=S.pols[t.id],w=why.get(t.id);t.khans=(o.rulers||[]).length+1;t.end=o.alive?'alive':(w?w.how:'taken or emptied');t.died=o.alive?null:o.died;t.life=(o.alive?S.year:o.died)-t.born;t.maxA=Math.round(t.maxA);t.maxSh=+t.maxSh.toFixed(2)}
const L=[...R.values()].sort((a,b)=>a.born-b.born);for(const t of L)console.log(JSON.stringify({name:t.name,born:t.born,died:t.died,life:t.life,khans:t.khans,maxArea:t.maxA,bestShare:t.maxSh,edgesLost:t.edges,end:t.end}));
const ends={};for(const t of L)ends[t.end.replace(/ to .*/,' to a rival')]=(ends[t.end.replace(/ to .*/,' to a rival')]||0)+1;
const lives=L.filter(t=>t.died!=null).map(t=>t.life).sort((a,b)=>a-b);
console.log('plateau held by one power (200 BCE on):',dec?(held/dec).toFixed(2):'-','| confederations followed',L.length,'| median life',lives.length?lives[lives.length>>1]:'-','| ends',JSON.stringify(ends))})();`);
