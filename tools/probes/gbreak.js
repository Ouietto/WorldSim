// why generals never break away (2026-12-01, after run 152): each year, over every army of every state with more than one army,
// how many meet each condition of the breakaway rule (net wins >= 4, more than 500 km from the capital, court holding below 0.6,
// pay owed above 0.2 or treasury below -0.3) and how many meet all; with the spread of net wins, distance, hold, owed and treasury.
// Usage: gbreak.js <seed> <endYear>
const fs=require('fs'),zlib=require('zlib'),path=require('path');const SRC=process.env.SRC||path.join(__dirname,'..','..','src');
const core=['world.js','climate.js','lang.js','hist.js','crops.js','herds.js','tech.js','society.js','provinces.js'].map(f=>fs.readFileSync(path.join(SRC,f),'utf8')).join('\n');
const B=f=>new Uint8Array(zlib.inflateSync(Buffer.from(fs.readFileSync(path.join(SRC,f),'utf8'),'base64')));
eval(core+`;(function(){const E=decodeEarth(B('earth_elev.b64'),B('koppen.b64'),B('earth_climate.b64'));
WD=genWorld({seed:'Earth',earth:true,height:E.height,kg:E.kg,fit:true});
useWorld(provinceWorld(WD,decodePid(B('earth_pid.b64')),{fp:B('earth_fp.b64'),lake:B('earth_lake.b64')}));
newHistory(process.argv[2]||'1');const step=()=>{const g=stepG();while(!g.next().done){}};const END=+(process.argv[3]||-1000);
const c={n:0,win:0,far:0,weak:0,broke:0,all:0,winfar:0,winfarweak:0},nw=[],km=[],hold=[],owed=[],tr=[],narm=[];
while(S.year<END){step();if(S.year<-3500)continue;
  for(const id of S.alive){const o=S.pols[id];if(o.kind!=='state'||!o.arm)continue;narm.push(o.arm.length);if(o.arm.length<2)continue;
    for(let k=0;k<o.arm.length;k++){const a=o.arm[k];if(!(k>0||a.cmd!==0))continue;c.n++;const w=a.w-a.l,d=kmB(a.at,o.capital),h=o.hold??0.5,ow=o.owed||0,t=o.treas||0;
      const A=w>=4,F=d>500,W=h<0.6,Bk=ow>0.2||t<-0.3;if(A)c.win++;if(F)c.far++;if(W)c.weak++;if(Bk)c.broke++;if(A&&F)c.winfar++;if(A&&F&&W)c.winfarweak++;if(A&&F&&W&&Bk)c.all++;
      if(S.year%10===0){nw.push(w);km.push(d);hold.push(h);owed.push(ow);tr.push(t)}}}}
const q=(a,p)=>{a=a.slice().sort((x,y)=>x-y);return a.length?(+a[Math.floor(p*(a.length-1))]).toFixed(2):'-'};
console.log('army-years (states with 2+ armies, not the king leading)',c.n,'| net wins>=4',c.win,'| >500 km',c.far,'| hold<0.6',c.weak,'| owed>0.2 or treasury<-0.3',c.broke,'| wins+far',c.winfar,'| +weak',c.winfarweak,'| all',c.all);
console.log('net wins p50',q(nw,.5),'p90',q(nw,.9),'p99',q(nw,.99),'| km p50',q(km,.5),'p90',q(km,.9),'| hold p10',q(hold,.1),'p50',q(hold,.5),'| owed p50',q(owed,.5),'p90',q(owed,.9),'| treasury p10',q(tr,.1),'p50',q(tr,.5),'| armies per state p50',q(narm,.5),'p90',q(narm,.9),'p99',q(narm,.99));
console.log('breakaways',S.gBreakN||0,'usurpers',S.usurpN||0)})();`);
