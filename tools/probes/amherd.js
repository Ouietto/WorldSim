// herding where there are no grazing animals (2026-12-04, Nein: hordes in North America and the taiga): every 500 years, by
// region, the provinces with herding know-how over 0.3, the herders' share of the people, provinces counted as herders' country,
// and hordes. Usage: amherd.js <seed> <endYear>
const fs=require('fs'),zlib=require('zlib'),path=require('path');const SRC=process.env.SRC||path.join(__dirname,'..','..','src');
const core=['world.js','climate.js','lang.js','hist.js','crops.js','herds.js','tech.js','society.js','provinces.js'].map(f=>fs.readFileSync(path.join(SRC,f),'utf8')).join('\n');
const B=f=>new Uint8Array(zlib.inflateSync(Buffer.from(fs.readFileSync(path.join(SRC,f),'utf8'),'base64')));
eval(core+`;(function(){const E=decodeEarth(B('earth_elev.b64'),B('koppen.b64'),B('earth_climate.b64'));
WD=genWorld({seed:'Earth',earth:true,height:E.height,kg:E.kg,fit:true});
useWorld(provinceWorld(WD,decodePid(B('earth_pid.b64')),{fp:B('earth_fp.b64'),lake:B('earth_lake.b64')}));
newHistory(process.argv[2]||'1');const step=()=>{const g=stepG();while(!g.next().done){}};const END=+(process.argv[3]||-1000);
const lon=c=>(WD.cxA[c]+0.5)/W*360-180,lat=c=>WD.lat[c]*180/Math.PI;
const R={'N America':c=>lon(c)<-50&&lat(c)>15,'S America':c=>lon(c)<-30&&lat(c)<=15,'China':c=>lon(c)>100&&lon(c)<125&&lat(c)>20&&lat(c)<42,'Siberia taiga':c=>lon(c)>60&&lat(c)>55,'Steppe':c=>lon(c)>30&&lon(c)<120&&lat(c)>42&&lat(c)<55};
while(S.year<END){step();if(ymod(S.year,500)!==0)continue;const out=[S.year];
  for(const [k,f] of Object.entries(R)){let n=0,h=0,nom=0,pp=0,pz=0,hd=0;for(const i of WD.landIdx){if(!f(i)||S.pop[i]<1)continue;n++;if(S.herd[i]>0.3)h++;if(WD.nomad[i])nom++;pp+=S.pop[i];pz+=S.pop[i]*S.past[i]}
    for(const id of S.alive){const o=S.pols[id];if(o.kind==='horde'&&f(o.capital))hd++}
    out.push(k+': herd>0.3 '+h+'/'+n+' herders '+(pp?(100*pz/pp).toFixed(0):0)+'% nomadland '+nom+' hordes '+hd)}
  console.log(out.join(' | '))}})();`);
