// where the great confederations' land comes from (2026-12-06, Nein: why do confederations get so large with horses?). Each year
// the map is compared with last year's: every province a horde gains is put down to where it came from: free (stateless) land,
// a rival horde taken whole (more than half of it in one year), a piece of a rival horde, a state; and where its losses went. A
// horde born from another (a breakup, an edge riding off, a rising) starts with what it was given ('born with'). At the end, the
// eight hordes that grew largest, with their gains, losses, birth, life, people, speed and reach at their largest, and how far
// their land ran from the capital. Usage: hgain.js <seed> <endYear> (with SW=..., KV=... as usual)
const fs=require('fs'),zlib=require('zlib'),path=require('path');const SRC=process.env.SRC||path.join(__dirname,'..','..','src');
const core=['world.js','climate.js','lang.js','hist.js','crops.js','herds.js','tech.js','society.js','provinces.js'].map(f=>fs.readFileSync(path.join(SRC,f),'utf8')).join('\n');
const B=f=>new Uint8Array(zlib.inflateSync(Buffer.from(fs.readFileSync(path.join(SRC,f),'utf8'),'base64')));
eval(core+`;(function(){const E=decodeEarth(B('earth_elev.b64'),B('koppen.b64'),B('earth_climate.b64'));
WD=genWorld({seed:'Earth',earth:true,height:E.height,kg:E.kg,fit:true});
useWorld(provinceWorld(WD,decodePid(B('earth_pid.b64')),{fp:B('earth_fp.b64'),lake:B('earth_lake.b64')}));
newHistory(process.argv[2]||'1');const step=()=>{const g=stepG();while(!g.next().done){}};const END=+(process.argv[3]||1);
const L=WD.landIdx,lat=c=>(WD.lat[c]*180/Math.PI).toFixed(0),lon=c=>((WD.cxA[c]+0.5)/W*360-180).toFixed(0);
let prev=null,prevA=new Map();const T=new Map();
const rec=id=>{let t=T.get(id);if(!t){const o=S.pols[id];t={id,born:o.born,origin:o.origin?(o.origin.type||'')+(o.origin.why?'/'+o.origin.why:''):'',free:0,wholeH:0,pieceH:0,state:0,lostFree:0,lostH:0,lostS:0,max:0,maxY:0,atMax:null,first:-1};T.set(id,t)}return t};
while(S.year<END){step();const pol=S.pol;if(S.year<-6500)continue;
  if(prev){const area=new Map();for(const i of L){const q=pol[i];if(q)area.set(q,(area.get(q)||0)+cw(i))}
    const moved=new Map();for(const i of L){const q=pol[i],p=prev[i];if(q===p)continue;if(p){const k=p+'>'+q;moved.set(k,(moved.get(k)||0)+cw(i))}else if(q&&S.pols[q].kind==='horde'){const t=rec(q);if(t.first<0)t.first=S.year;t.free+=cw(i)}
      if(p&&!q&&S.pols[p]&&S.pols[p].kind==='horde'){rec(p).lostFree+=cw(i)}}
    for(const [k,a] of moved){const [p,q]=k.split('>').map(Number);if(!q)continue;const P=S.pols[p],Q=S.pols[q];
      if(Q.kind==='horde'){const t=rec(q);if(t.first<0){t.first=S.year;t.bornWith=(t.bornWith||0)+a;t.bornFrom=P.full;continue}
        if(P.kind==='horde'){if(a>0.5*(prevA.get(p)||a))t.wholeH+=a;else t.pieceH+=a}else t.state+=a}
      if(P.kind==='horde'){const t=rec(p);if(Q.kind==='horde')t.lostH+=a;else t.lostS+=a}}
    for(const [q,a] of area){const o=S.pols[q];if(o.kind!=='horde')continue;const t=rec(q);if(a>t.max){t.max=a;t.maxY=S.year;
      let mk=0;for(const i of L)if(pol[i]===q){const km=kmB(i,o.capital);if(km>mk)mk=km}
      t.atMax={pop:(o.pop/1e6).toFixed(2)+'M',at:lat(o.capital)+','+lon(o.capital),spd:(o.spd||0).toFixed(2),rideKm:o.spd?Math.round(hordeRideKm(o)):'-',ride:rideOf(o).toFixed(2),span:Math.round(mk),S:(o.S||0).toFixed(2),prest:(o.prest||0).toFixed(2),name:o.full}}}
    prevA=area}
  prev=Int32Array.from(pol)}
const top=[...T.values()].sort((a,b)=>b.max-a.max).slice(0,8),f=x=>Math.round(x);
for(const t of top){const o=S.pols[t.id];console.log(JSON.stringify({name:t.atMax&&t.atMax.name,max:f(t.max),maxY:t.maxY,born:t.born,died:o.alive?null:o.died,origin:t.origin,bornWith:f(t.bornWith||0),bornFrom:t.bornFrom||null,
  gains:{free:f(t.free),rivalWhole:f(t.wholeH),rivalPieces:f(t.pieceH),states:f(t.state)},losses:{toFree:f(t.lostFree),toHordes:f(t.lostH),toStates:f(t.lostS)},atMax:t.atMax}))}
console.log('first horse',S.domFirst&&S.domFirst[0]?S.domFirst[0].y:'none')})();`);
