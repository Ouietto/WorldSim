// why the realm holding half the Nile does not take the rest (2026-12-03, after probe egtrans.js): each decade from 3000 BCE the two
// largest realms in Egypt (by people in the box), their shares, the leader's power against the second, whether they are at war, under
// truce, allied, or one the vassal of the other, whether they share a tongue family and faith, and how many allies the second has; and
// over the whole run, the leader's assaults on the second's Egyptian provinces and how many succeeded. Usage: egrival.js <seed> <end>
const fs=require('fs'),zlib=require('zlib'),path=require('path');const SRC=process.env.SRC||path.join(__dirname,'..','..','src');
const core=['world.js','climate.js','lang.js','hist.js','crops.js','herds.js','tech.js','society.js','provinces.js'].map(f=>fs.readFileSync(path.join(SRC,f),'utf8')).join('\n');
const B=f=>new Uint8Array(zlib.inflateSync(Buffer.from(fs.readFileSync(path.join(SRC,f),'utf8'),'base64')));
eval(core+`;(function(){const E=decodeEarth(B('earth_elev.b64'),B('koppen.b64'),B('earth_climate.b64'));
WD=genWorld({seed:'Earth',earth:true,height:E.height,kg:E.kg,fit:true});
useWorld(provinceWorld(WD,decodePid(B('earth_pid.b64')),{fp:B('earth_fp.b64'),lake:B('earth_lake.b64')}));
newHistory(process.argv[2]||'1');const step=()=>{const g=stepG();while(!g.next().done){}};const END=+(process.argv[3]||-1000);
const C=WD.regions.find(r=>r.k==='egypt').cells,inE=new Set(C);let L1=0,L2=0;const st={dec:0,war:0,truce:0,ally:0,vassal:0,kin:0,faith:0,pr:[],sh1:[],sh2:[],al2:[],att:0,win:0,attAny:0,winAny:0,nbr:0,bsh:[],other:0,peace:0};
const at0=attack;attack=function(o,i,j,sea){const q=S.pol[j];const r=at0.apply(this,arguments);if(o&&o.id===L1&&inE.has(j)){st.attAny++;if(S.pol[j]===o.id)st.winAny++;if(q===L2){st.att++;if(S.pol[j]===o.id)st.win++}}return r};
while(S.year<END){step();if(S.year<-3000||S.year%10!==0)continue;const cnt=new Map();let tot=0;for(const i of C){tot+=S.pop[i];const p=S.pol[i];if(p&&S.pols[p].kind==='state')cnt.set(p,(cnt.get(p)||0)+S.pop[i])}
  const a=[...cnt].sort((x,y)=>y[1]-x[1]);if(a.length<2){L1=a.length?a[0][0]:0;L2=0;continue}const o=S.pols[a[0][0]],t=S.pols[a[1][0]];L1=o.id;L2=t.id;st.dec++;
  st.sh1.push(a[0][1]/tot);st.sh2.push(a[1][1]/tot);st.pr.push(power(o)/(power(t)+1));if(o.enemies.has(t.id))st.war++;if((o.truce.get(t.id)||-1e9)>S.year)st.truce++;
  if(o.allies.includes(t.id))st.ally++;if(t.over===o.id||o.over===t.id)st.vassal++;const e1=S.eths[o.core],e2=S.eths[t.core];if(e1&&e2&&e1.fam===e2.fam)st.kin++;if(o.rel>=0&&o.rel===t.rel)st.faith++;st.al2.push(t.allies.length);let bt=0;for(const v of o.nb.values())bt+=v;if(o.nb.has(t.id)){st.nbr++;st.bsh.push(o.nb.get(t.id)/Math.max(1e-9,bt))}if(o.enemies.size&&!o.enemies.has(t.id))st.other++;if(!o.enemies.size)st.peace++;
  if(S.year%250===0)console.log(S.year,o.full.slice(0,20),(a[0][1]/tot).toFixed(2),'vs',t.full.slice(0,20),(a[1][1]/tot).toFixed(2),'power x',(power(o)/(power(t)+1)).toFixed(2),o.enemies.has(t.id)?'AT WAR':'',(o.truce.get(t.id)||-1e9)>S.year?'truce':'','edge',(o.edge||0).toFixed(2),'aggr',(o.ruler.aggr??0).toFixed(2),'armies',o.arm?o.arm.length:0)}
const md=x=>{x=x.slice().sort((p,q)=>p-q);return x.length?x[x.length>>1]:0};const f=k=>(st[k]/Math.max(1,st.dec)).toFixed(2);
console.log('SUM decades',st.dec,'| leader share med',md(st.sh1).toFixed(2),'second',md(st.sh2).toFixed(2),'| power x med',md(st.pr).toFixed(2),'| at war',f('war'),'truce',f('truce'),'allied',f('ally'),'vassal',f('vassal'),'same tongue family',f('kin'),'same faith',f('faith'),'| second has allies med',md(st.al2),
  '| borders the second',f('nbr'),'its share of the leader\'s border med',md(st.bsh).toFixed(2),'| leader at war with others only',f('other'),'at peace',f('peace'),'| leader assaults on the second in Egypt',st.att,'won',st.win,'| on anyone in Egypt',st.attAny,'won',st.winAny)})();`);
