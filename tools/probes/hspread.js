// why tame horses stop short of Mongolia (2026-12-07, esride.js: none on the eastern steppe by 1 CE with the horse tamed at Botai).
// At the given years, for each 5-degree band of longitude between 40 and 55 N: tame horses (largest herd), provinces that could
// carry horses (capacity 0.03 or more) out of all peopled ones, the mean annual temperature, grass share and herders' share.
// Usage: hspread.js <seed> <year,year,...>
const fs=require('fs'),zlib=require('zlib'),path=require('path');const SRC=process.env.SRC||path.join(__dirname,'..','..','src');
const core=['world.js','climate.js','lang.js','hist.js','crops.js','herds.js','tech.js','society.js','provinces.js'].map(f=>fs.readFileSync(path.join(SRC,f),'utf8')).join('\n');
const B=f=>new Uint8Array(zlib.inflateSync(Buffer.from(fs.readFileSync(path.join(SRC,f),'utf8'),'base64')));
eval(core+`;(function(){const E=decodeEarth(B('earth_elev.b64'),B('koppen.b64'),B('earth_climate.b64'));
WD=genWorld({seed:'Earth',earth:true,height:E.height,kg:E.kg,fit:true});
useWorld(provinceWorld(WD,decodePid(B('earth_pid.b64')),{fp:B('earth_fp.b64'),lake:B('earth_lake.b64')}));
newHistory(process.argv[2]||'1');const step=()=>{const g=stepG();while(!g.next().done){}};const YS=(process.argv[3]||'-2500,-1000').split(',').map(Number),END=Math.max(...YS);
const LA=i=>WD.lat[i]*180/Math.PI,LO=i=>(WD.cxA[i]+0.5)/W*360-180;
while(S.year<END){step();if(!YS.includes(S.year))continue;const w=WD,s=S,out=[];
  for(let lo=40;lo<130;lo+=5){let n=0,ok=0,hmax=0,T=0,sh=0,ps=0,lowT=0;for(const i of w.landIdx){const a=LA(i),b=LO(i);if(a<40||a>55||b<lo||b>=lo+5||s.pop[i]<1)continue;n++;const c=capFor(0,i);if(c>=0.03)ok++;hmax=Math.max(hmax,s.dom[0][i]);const t=w.T[i]+s.cdT[i];T+=t;if(t<=-10)lowT++;sh+=w.sH[i];ps+=s.past[i]}
    if(n)out.push(lo+'E: horses '+hmax.toFixed(2)+' cap '+ok+'/'+n+' T '+(T/n).toFixed(1)+' (<=-10: '+lowT+') grass '+(sh/n).toFixed(2)+' herders '+(ps/n).toFixed(2))}
  console.log('== '+S.year+'\\n'+out.join('\\n'))}})();`);
