// why assaults in Egypt fail (2026-12-03): for every assault by a state on another state's province in Egypt (or Mesopotamia), the
// parts of the attacker's force and the defender's, as attack() and defense() reckon them, and the resulting chance; medians per box.
// Usage: odds.js <seed> <endYear>
const fs=require('fs'),zlib=require('zlib'),path=require('path');const SRC=process.env.SRC||path.join(__dirname,'..','..','src');
const core=['world.js','climate.js','lang.js','hist.js','crops.js','herds.js','tech.js','society.js','provinces.js'].map(f=>fs.readFileSync(path.join(SRC,f),'utf8')).join('\n');
const B=f=>new Uint8Array(zlib.inflateSync(Buffer.from(fs.readFileSync(path.join(SRC,f),'utf8'),'base64')));
eval(core+`;(function(){const E=decodeEarth(B('earth_elev.b64'),B('koppen.b64'),B('earth_climate.b64'));
WD=genWorld({seed:'Earth',earth:true,height:E.height,kg:E.kg,fit:true});
useWorld(provinceWorld(WD,decodePid(B('earth_pid.b64')),{fp:B('earth_fp.b64'),lake:B('earth_lake.b64')}));
newHistory(process.argv[2]||'1');const step=()=>{const g=stepG();while(!g.next().done){}};const END=+(process.argv[3]||-1500);
const BX={egypt:new Set(WD.regions.find(r=>r.k==='egypt').cells),meso:new Set(WD.regions.find(r=>r.k==='meso').cells)};
const L={egypt:[],meso:[]};
const at0=attack;attack=function(o,i,j,sea){const q=S.pol[j];let k=null;for(const b in BX)if(BX[b].has(j))k=b;
  if(k&&!sea&&q&&o.kind==='state'&&S.pols[q].kind==='state'&&S.year>=-3500){const s=S,w=WD,d=s.pols[q];
    const sA=Math.pow(strength(o)+1,P.scaleExp),sD=Math.pow(strength(d)+1,P.scaleExp),cA=0.5*o.S+0.5*s.s[i],cD=0.5*d.S+0.5*s.s[j],mA=milAt(i,1),mD=milAt(j),
      rA=hReach(o,dd(i)),rD=hReach(d,dd(j)),lA=fieldOn()?localForce(o,i):1,lD=fieldOn()?localForce(d,j):1,ig=0.6+0.4*s.integ[j],th=1+0.5*thrAt(j),
      rough=1+1.6*w.rough[j],fort=1+2.5*s.fort[j],ex=1+0.6*s.colony[j]+0.3*(d.nob||0)+(j===d.capital&&d.tier==='City-state'?0.4:0);
    const n0=s.pol[j];const r=at0.apply(this,arguments);
    L[k].push({sA,sD,cA,cD,mA,mD,rA,rD,lA,lD,ig,th,rough,fort,ex,won:s.pol[j]===o.id?1:0});return r}
  return at0.apply(this,arguments)};
while(S.year<END)step();
const md=a=>{a=a.slice().sort((x,y)=>x-y);return a.length?a[a.length>>1]:NaN};
for(const k in L){const A=L[k];if(!A.length){console.log(k,'no assaults');continue}const f=key=>md(A.map(e=>e[key])).toFixed(2);
  console.log('SUM',k,'assaults',A.length,'won',A.filter(e=>e.won).length,'| strength^0.8 att/def',md(A.map(e=>e.sA/e.sD)).toFixed(2),'| cohesion',f('cA'),'/',f('cD'),'| military',f('mA'),'/',f('mD'),
    '| reach',f('rA'),'/',f('rD'),'| armies near',f('lA'),'/',f('lD'),'| defender only: integration',f('ig'),'threat',f('th'),'rough',f('rough'),'walls',f('fort'),'extras',f('ex'))}})();`);
