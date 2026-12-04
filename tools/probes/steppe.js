// steppe empires in the full world (2026-12-04, Nein: steppe empires grow very fast and very wide in the whole world): every 100 years
// from 3000 BCE the three largest hordes and states by land area (area in 100 km cells, provinces, people), with the hordes' prestige,
// cohesion, kin share, owed and age; and the largest horde area so far. Usage: steppe.js <seed> <endYear>
const fs=require('fs'),zlib=require('zlib'),path=require('path');const SRC=process.env.SRC||path.join(__dirname,'..','..','src');
const core=['world.js','climate.js','lang.js','hist.js','crops.js','herds.js','tech.js','society.js','provinces.js'].map(f=>fs.readFileSync(path.join(SRC,f),'utf8')).join('\n');
const B=f=>new Uint8Array(zlib.inflateSync(Buffer.from(fs.readFileSync(path.join(SRC,f),'utf8'),'base64')));
eval(core+`;(function(){const E=decodeEarth(B('earth_elev.b64'),B('koppen.b64'),B('earth_climate.b64'));
WD=genWorld({seed:'Earth',earth:true,height:E.height,kg:E.kg,fit:true});
useWorld(provinceWorld(WD,decodePid(B('earth_pid.b64')),{fp:B('earth_fp.b64'),lake:B('earth_lake.b64')}));
newHistory(process.argv[2]||'1');const step=()=>{const g=stepG();while(!g.next().done){}};const END=+(process.argv[3]||1);let maxH=0,maxHy=0;
const lon=c=>((WD.cxA[c]+0.5)/W*360-180).toFixed(0),lat=c=>(WD.lat[c]*180/Math.PI).toFixed(0);
while(S.year<END){step();if(S.year%100!==0||S.year<-3000)continue;
  const H=S.alive.map(id=>S.pols[id]).filter(o=>o.kind==='horde').sort((a,b)=>(b.cA||b.cells)-(a.cA||a.cells)),St=S.alive.map(id=>S.pols[id]).filter(o=>o.kind==='state').sort((a,b)=>(b.cA||b.cells)-(a.cA||a.cells));
  if(H.length&&(H[0].cA||H[0].cells)>maxH){maxH=H[0].cA||H[0].cells;maxHy=S.year}
  const fh=o=>o.full.slice(0,18)+' @'+lat(o.capital)+','+lon(o.capital)+' area '+(o.cA||o.cells).toFixed(0)+' prov '+(o.nU||'-')+' pop '+(o.pop/1e6).toFixed(2)+'M age '+(S.year-o.born)+' prest '+(o.prest||0).toFixed(2)+' S '+(o.S||0).toFixed(2)+' kin '+(o.kin||0).toFixed(2)+' owed '+(o.owed||0).toFixed(2);
  const fs_=o=>o.full.slice(0,18)+' @'+lat(o.capital)+','+lon(o.capital)+' area '+(o.cA||o.cells).toFixed(0)+' prov '+(o.nU||'-')+' pop '+(o.pop/1e6).toFixed(2)+'M';
  console.log(S.year,'| hordes',H.length,':',H.slice(0,3).map(fh).join(' ; '),'| states:',St.slice(0,3).map(fs_).join(' ; '))}
console.log('largest horde area',maxH.toFixed(0),'in',maxHy,'| breakthroughs',S.brkN||0,'| khan joins',S.khanJ||0)})();`);
