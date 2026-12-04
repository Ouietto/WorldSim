// why the steppe does not tame the horse (2026-12-04, run 158: with herding coming only from grazing hearths, the first horse came
// in 533 BCE, median, against 2908 BCE before, when China's pig farmers carried herding and tamed it at the Liao). Every 500 years,
// for wild-horse country (wild stands 0.2 or more), how many provinces pass each test of the taming step in herds.js: people per
// 100 km cell 500+, herding know-how 0.4+, no tame herds within 6 steps; and the best progress rate among those that pass all.
// Usage: horse2.js <seed> <endYear>
const fs=require('fs'),zlib=require('zlib'),path=require('path');const SRC=process.env.SRC||path.join(__dirname,'..','..','src');
const core=['world.js','climate.js','lang.js','hist.js','crops.js','herds.js','tech.js','society.js','provinces.js'].map(f=>fs.readFileSync(path.join(SRC,f),'utf8')).join('\n');
const B=f=>new Uint8Array(zlib.inflateSync(Buffer.from(fs.readFileSync(path.join(SRC,f),'utf8'),'base64')));
eval(core+`;(function(){const E=decodeEarth(B('earth_elev.b64'),B('koppen.b64'),B('earth_climate.b64'));
WD=genWorld({seed:'Earth',earth:true,height:E.height,kg:E.kg,fit:true});
useWorld(provinceWorld(WD,decodePid(B('earth_pid.b64')),{fp:B('earth_fp.b64'),lake:B('earth_lake.b64')}));
newHistory(process.argv[2]||'1');const step=()=>{const g=stepG();while(!g.next().done){}};const END=+(process.argv[3]||-2000);
const lon=c=>(WD.cxA[c]+0.5)/W*360-180,lat=c=>WD.lat[c]*180/Math.PI;
while(S.year<END){step();if(ymod(S.year,500)!==0||S.year<-7000)continue;const w=WD,s=S;if(!s.wA)continue;const wild=s.wA[0];
  const B={};const add=(k,i)=>{const b=lon(i)<60?'west of 60E':lon(i)<95?'60-95E':'east of 95E';(B[b]||(B[b]={wild:0,pop:0,herd:0,free:0,all:0,best:0,herdMed:[],popMed:[]}));B[b][k]++};
  for(const i of w.landIdx){if(!(wild[i]>=0.2))continue;add('wild',i);const b=lon(i)<60?'west of 60E':lon(i)<95?'60-95E':'east of 95E',X=B[b];X.herdMed.push(s.herd[i]);X.popMed.push(pEq(i));
    const pp=pEq(i)>=500,hh=s.herd[i]>=0.4;let near=false;ring(i,6,j=>{if(s.dom[0][j]>0.05)near=true});if(pp)X.pop++;if(hh)X.herd++;if(!near)X.free++;
    if(pp&&hh&&!near){X.all++;const wn=clamp(-(w.T[i]+s.cdT[i]-0.5*(w.amp?w.amp[i]:20))/12,0.1,1),rt=0.004*wild[i]*wild[i]*wn*s.herd[i];if(rt>X.best)X.best=rt}}
  const md=a=>{a.sort((x,y)=>x-y);return a.length?a[a.length>>1]:0};
  console.log(S.year,'first horse',s.domFirst[0]?s.domFirst[0].y+'@'+lat(s.domFirst[0].cell).toFixed(0)+','+lon(s.domFirst[0].cell).toFixed(0):'none','|',Object.entries(B).map(([k,X])=>k+': wild '+X.wild+' pop500 '+X.pop+' herd.4 '+X.herd+' free '+X.free+' all '+X.all+' best/decade '+X.best.toFixed(4)+' med herd '+md(X.herdMed).toFixed(2)+' med pEq '+md(X.popMed).toFixed(0)).join(' | '))}})();`);
