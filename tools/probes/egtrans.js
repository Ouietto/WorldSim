// how Egypt changes hands (2026-12-01, after run 154: realms in turn up to 4 but never a decade without one holding a third). Each decade
// from 3000 BCE the bloc holding a third of the Nile's people by the scorer's rule (head of bloc: overlord or league; chiefdoms and clans
// not counted; weighted by coordination; at least 100,000), and for every change of holder: the old and new holder, the decades without
// one between them, how the new one came to hold it (a rebel of the old, a general's breakaway, the old one become its vassal or league
// member, a realm from outside Egypt, a realm already in Egypt that grew), whether the old one still lives, and the shares of the Nile
// each held a decade before and after. Usage: egtrans.js <seed> <endYear>
const fs=require('fs'),zlib=require('zlib'),path=require('path');const SRC=process.env.SRC||path.join(__dirname,'..','..','src');
const core=['world.js','climate.js','lang.js','hist.js','crops.js','herds.js','tech.js','society.js','provinces.js'].map(f=>fs.readFileSync(path.join(SRC,f),'utf8')).join('\n');
const B=f=>new Uint8Array(zlib.inflateSync(Buffer.from(fs.readFileSync(path.join(SRC,f),'utf8'),'base64')));
eval(core+`;(function(){const E=decodeEarth(B('earth_elev.b64'),B('koppen.b64'),B('earth_climate.b64'));
WD=genWorld({seed:'Earth',earth:true,height:E.height,kg:E.kg,fit:true});
useWorld(provinceWorld(WD,decodePid(B('earth_pid.b64')),{fp:B('earth_fp.b64'),lake:B('earth_lake.b64')}));
newHistory(process.argv[2]||'1');const step=()=>{const g=stepG();while(!g.next().done){}};const END=+(process.argv[3]||-300);
const C=WD.regions.find(r=>r.k==='egypt').cells,inE=new Set(C);
const headOf=o=>{if(o.over&&S.pols[o.over]&&S.pols[o.over].alive)return'p'+o.over;if(o.league!=null&&S.leagues&&S.leagues[o.league]&&!S.leagues[o.league].end)return'L'+o.league;return'p'+o.id};
const shares=()=>{const cnt=new Map();let tot=0;for(const i of C){const pp=S.pop[i];tot+=pp;const p=S.pol[i];if(!p)continue;const o=S.pols[p],key=headOf(o);
  if(key==='p'+o.id&&(o.tier==='Chiefdom'||o.tier==='Clans'))continue;cnt.set(key,(cnt.get(key)||0)+pp*(o.coord??1))}return {cnt,tot}};
const dom=()=>{const {cnt,tot}=shares();let bk=null,bv=0;for(const [k,v] of cnt)if(v>bv){bv=v;bk=k}return tot>0&&bv>=tot/3&&bv>=1e5?bk:null};
const nm=k=>{if(!k)return'-';if(k[0]==='L')return'league '+k.slice(1);const o=S.pols[+k.slice(1)];return o?o.full.slice(0,22)+'('+k.slice(1)+')':k};
const capIn=k=>{if(!k||k[0]!=='p')return false;const o=S.pols[+k.slice(1)];return o&&inE.has(o.capital)};
let prev=null,prevY=null,gap=0,decs=0,gaps=0,first=null;const log=[],sh0={};
while(S.year<END){step();if(S.year<-3000||S.year%10!==0)continue;const k=dom();decs++;if(k&&first==null)first=S.year;if(first!=null&&!k)gaps++;
  const {cnt,tot}=shares();const shOf=key=>key&&tot?(cnt.get(key)||0)/tot:0;
  if(k!==prev){if(!k){gap++;if(gap===1){sh0.old=shOf(prev);sh0.oldKey=prev;sh0.y=S.year}}
    else{let how='-';const n=k[0]==='p'?S.pols[+k.slice(1)]:null,ok=sh0.oldKey||prev,o=ok&&ok[0]==='p'?S.pols[+ok.slice(1)]:null;
      if(k[0]==='L')how='a league formed';else if(n&&o&&n.origin&&n.origin.from===o.id)how=/general/.test(n.origin.why||'')?'general broke away':'rebel of the old';
      else if(n&&o&&o.alive&&(o.over===n.id))how='old became vassal';else if(n&&!capIn(k))how='realm from outside Egypt';else if(n)how='realm in Egypt grew';
      log.push({y:S.year,from:nm(ok),to:nm(k),gap,how,oldAlive:o?o.alive:null,newBorn:n?n.born:null,shOld:gap?sh0.old:shOf(ok),shNew:shOf(k)});gap=0;sh0.oldKey=null}
    if(k)prev=k}}
for(const e of log)console.log('T',e.y,'from',e.from,'to',e.to,'| decades without a holder',e.gap,'| how:',e.how,'| old alive',e.oldAlive,'| new born',e.newBorn,'| share old',(e.shOld||0).toFixed(2),'new',(e.shNew||0).toFixed(2));
const kinds={};for(const e of log)kinds[e.how]=(kinds[e.how]||0)+1;
console.log('SUM changes',log.length,'with a gap',log.filter(e=>e.gap>0).length,JSON.stringify(kinds),'| decades without a holder after the first',gaps,'of',decs,'| first holder',first)})();`);
