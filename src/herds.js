"use strict";
/* ================= LAND USE, HERDS AND HORSEMEN =================
   The same land can be farmed or grazed. Each province's mix is set by what pays (crops, animals, soil and tools on hand),
   by who lives there (a people's herding tradition is inherited and changes slowly), by raids (exposed fields are costly),
   and by who rules (steppe lords want pasture that feeds horses; landlords, merchants and officials want what pays).
   Courts split between the two are unstable (Kublai and Ariq Böke); some states rule herders and farmers under separate
   laws (the Liao's northern and southern chancelleries). Sources: Barfield 1989; Di Cosmo 2002; Khazanov 1994. */

// ---------- land use ----------
function landUseInit(){const s=S,w=WD;
  if(!w.nomad0)w.nomad0=Uint8Array.from(w.nomad);else w.nomad.set(w.nomad0);
  Object.assign(s,{past:new Float32Array(N).fill(0.5),Kfa:new Float32Array(N),Kh:new Float32Array(N),Kf:new Float32Array(N),raidC:new Int32Array(N).fill(-1e9)});
  for(const e of s.eths)if(e.past==null)e.past=0.5;
}
// a people's herding tradition, inherited and blended like its culture
function inheritPast(e,p,p2){e.past=p?clamp((p2?(p.past+p2.past)/2:p.past)+gauss(S.r)*0.04,0,1):0.5;e.pastSet=p?p.pastSet||0:0}
// (switch nothrland; 2026-11-21) farmers weigh what horsemen within reach could take, not only what they took lately. The
// riding power of hordes and free herders (people x share living by herds x riding skill x horses) reaches about six provinces
// (some 400 km, a few days' ride), fading 30% a province; the strongest such band within reach is the threat. A province's own
// people, and a state that holds it, are its defence, and only open country is exposed. The Pontic and Hungarian grasslands
// stayed pasture beside the sown for millennia (Anthony 2007; Khazanov 1994; Di Cosmo 2002 on the Chinese northern frontier).
function steppeThreat(){const s=S,w=WD,L=w.landIdx,nbS=w.nbS,nbA=w.nbA,pol=s.pol,pols=s.pols;
  if(!s.thL||s.thL.length!==N)s.thL=new Float32Array(N);const R=new Float32Array(N),T=new Float32Array(N),T2=new Float32Array(N);
  for(const i of L){const p=s.pop[i];if(p<1)continue;const o=pol[i]?pols[pol[i]]:null;if(o&&o.kind==='state')continue;
    const h=Math.min(1,s.horse[i]),rd=rideAtCell(i,false)-0.1;if(h<=0||rd<=0)continue;R[i]=p*s.past[i]*rd*h}
  T.set(R);for(let k=0;k<6;k++){for(const i of L){let m=R[i];for(let d=nbS[i];d<nbS[i+1];d++){const j=nbA[d];if(j>=0&&0.7*T[j]>m)m=0.7*T[j]}T2[i]=m}T.set(T2)}
  const thL=s.thL;for(const i of L){let m=0;for(let d=nbS[i];d<nbS[i+1];d++){const j=nbA[d];if(j>=0&&0.7*T[j]>m)m=0.7*T[j]}
    const o=pol[i]?pols[pol[i]]:null,held=o&&o.kind==='state'?s.integ[i]:0,D=Math.max(1,s.pop[i])*(1+3*held);thL[i]=m>0?m/(m+D)*openAt(i):0}
  return thL}
// every ten years
function landUsePass(){
  const s=S,w=WD,L=w.landIdx,past=s.past,pol=s.pol,pols=s.pols,eths=s.eths,y=s.year;
  // (herds switch: people weigh herding by what a normal year gives, not by this year's herd after a die-off)
  const KH=herdsOn()&&s.KhN?s.KhN:s.Kh;
  const sum=new Float64Array(eths.length),wt=new Float64Array(eths.length);
  const TH=swOn('nothrland')?null:steppeThreat(),THW=2*knob('thrland');
  for(const i of L){const p=s.pop[i];if(p<1||(s.farm[i]<0.1&&s.herd[i]<0.1))continue;
    // fields on dry, drought-prone land are a gamble that herds, which can move, are not
    const risk=1-0.4*clamp((550-w.Pr[i])/300,0,1)*(1-0.7*s.irrig[i]*rvAg()[i]);
    const F=(s.Kfa[i]+0.3*KH[i]+0.2*s.Kf[i])*risk,Hh=KH[i]+0.4*s.Kf[i];if(F+Hh<=0)continue;
    const e=s.eth[i]>=0?eths[s.eth[i]]:null,trad=e&&e.past!=null?e.past:0.5;
    // raided, open country is safer grazed than sown
    const raided=y-s.raidC[i]<30&&w.rough[i]<0.35?1:0;
    const o=pol[i]?pols[pol[i]]:null,policy=o&&o.kind==='state'&&o.steppe!=null?o.steppe-0.5:o&&o.kind==='horde'?0.4*(kindOn()?1-(o.kin||0):1):0;   // a horde that thinks in kind leaves farmers on the land
    const share=Fx=>1/(1+Math.exp(-(6*(Hh/(Fx+Hh)-0.5)+3*(trad-0.5)+0.8*raided+(TH?THW*TH[i]:0)+1.6*policy)));
    if(TH&&TH[i]>0.1)s.thrN=(s.thrN||0)+1;   // provinces whose fields horsemen within reach hold back (counted for the smoke test)
    // on grassland, the broken fields and the unbroken turf are weighed apart: turf that hoes and ards cannot work is pasture
    let target;const tu=w.turf?w.turf[i]:0;
    if(tu>0){const op=s.open[i],f1=0.04+0.08*s.iron[i]+0.6*s.plough[i],Fb=s.Kfa[i]/Math.max(0.01,op+(1-op)*f1),rest=0.3*KH[i]+0.2*s.Kf[i];
      target=op*share((Fb+rest)*risk)+(1-op)*share((Fb*f1+rest)*risk)}
    else target=share(F);
    past[i]+=0.15*(target-past[i]);
    w.nomad[i]=past[i]>0.55&&(w.sH[i]>0.12||w.desert[i])?1:0;
    if(e){sum[e.id]+=p*past[i];wt[e.id]+=p}}
  // traditions drift, slowly, toward how a people actually lives
  // (a people's first generation of farmers or herders sets the tradition outright; after that it moves over centuries)
  for(const e of eths){if(!wt[e.id])continue;const m=sum[e.id]/wt[e.id];if(!e.pastSet){e.pastSet=1;e.past=m}else e.past+=0.03*(m-e.past)}
}
// ---------- the ruling coalition: steppe lords versus landlords, merchants and officials ----------
function elitePass(o){
  const s=S,r=s.r,c=o.capital;
  if(o.kind!=='state'){o.steppe=1;o.pD=0;return}
  const e=s.eths[o.core];if(o.steppe==null)o.steppe=e&&e.past!=null?Math.max(e.past,o.nomF||0):0.3;
  let ps=0,pp=0;for(const i of o.sample||[]){pp+=s.pop[i];ps+=s.pop[i]*s.past[i]}const popPast=pp?ps/pp:o.steppe;
  // conquering and taxing farmland slowly turns steppe nobles into landholders; a fresh wave of herders turns it back
  const target=0.55*popPast+0.45*(e&&e.past!=null?e.past:popPast),was=o.steppe;
  o.steppe+=0.012*(target-o.steppe);
  const mid=1-Math.abs(2*o.steppe-1);o.pD=mid*mid*(o.dual?0.3:1)*Math.min(1,o.cells/20);
  if(was>=0.5&&o.steppe<0.5&&o.cells>=15&&o.steppeLogged!==1){o.steppeLogged=1;chron('state',`In the ${o.full}, the old horse lords lose ground to landlords, merchants and officials; the court turns from the herds to the fields.`,c,[R_(o)],'Taxing farmers paid better than grazing their land.')}
  if(was<0.5&&o.steppe>=0.5&&o.cells>=15&&o.steppeLogged!==2){o.steppeLogged=2;chron('state',`Steppe lords take the upper hand at the court of the ${o.full}.`,c,[R_(o)])}
  // a court torn between herders and farmers may rule them under separate laws
  if(!o.dual&&o.pD>0.35&&admOf()[c]>0.4&&o.cells>=20&&r()<0.01){o.dual=1;chron('state',`The ${o.full} rules its herders and its farmers under separate laws, each with its own ministers.`,c,[R_(o)],'Two ways of life under one crown pulled the court apart; dual government eased the strain.')}
  if(o.dual)o.treas-=0.005;
}

// ---------- herd animals: wild ranges, domestication as a process, real stocks ----------
// Horses: the DOM2 lineage from the lower Volga–Don about 2200 BCE (Librado et al. 2021), earlier Botai horse use;
// Bactrian camels in Central Asia about 2500 BCE; dromedaries in Arabia about 1100 BCE; llamas and alpacas in the Andes
// about 4000 BCE; reindeer in Siberia in the first millennia BCE/CE. The Americas have no horses until ships bring them.
const HERDS=[
  {k:'horse',n:'Horses',col:[205,120,55]},
  {k:'bactrian',n:'Bactrian camels',col:[175,150,95]},
  {k:'dromedary',n:'Dromedaries',col:[235,195,110]},
  {k:'reindeer',n:'Reindeer',col:[140,175,205]},
  {k:'llama',n:'Llamas and alpacas',col:[205,140,205]},
];
const HI=Object.fromEntries(HERDS.map((h,k)=>[h.k,k]));
const latOf=i=>WD.lat[i]*180/Math.PI,lonOf=i=>(WD.cxA[i]+0.5)/W*360-180;
function wildFor(w,sp,i,earth){const T=w.T[i],P=w.Pr[i],la=latOf(i),lo=lonOf(i),el=w.elev[i];if(T<-14)return 0;let g=0,box=true;
  switch(sp){
    case 0:g=clamp((w.sH[i]-0.25)/0.4,0,1)*clamp((16-T)/6,0,1)*(T>-8?1:0);box=lo>18&&lo<125&&la>43&&la<58;break;
    case 1:g=(w.desert[i]||P<350?1:0)*clamp((18-T)/6,0,1)*clamp((T+6)/6,0,1);box=lo>45&&lo<115&&la>34&&la<52;break;
    case 2:g=(w.desert[i]||P<300?1:0)*clamp((T-16)/5,0,1);box=lo>34&&lo<60&&la>12&&la<32;break;
    case 3:g=clamp((3-T)/6,0,1)*(Math.abs(la)>50?1:0)*(P>150?1:0);box=lo>-12&&la>52;break;
    case 4:g=clamp((el-2300)/800,0,1)*clamp((P-150)/250,0,1)*(T<16?1:0);box=lo>-82&&lo<-60&&la>-40&&la<-3;break}
  return earth&&!box?0:g}
// how many domestic animals a province can carry (0..1); farmers keep few, herders many
function capFor(sp,i){const s=S,w=WD,ps=s.past[i],T=w.T[i]+s.cdT[i],P=w.Pr[i];
  if(sp<=2&&w.tsetse[i])return 0;
  switch(sp){
    case 0:{const t=s.linOf?linTraits('horse',i):null,hd=t?t.hardy:0.5;return clamp(w.sH[i]*1.3,0,1)*(0.25+0.75*ps)*(T>-10?1:0)*(T<0||P<300?0.6+0.8*hd:1)}
    case 1:return (w.desert[i]||P<450?0.9:0.25)*clamp((22-T)/8,0,1)*clamp((T+8)/6,0,1)*(0.3+0.7*ps);
    case 2:return (w.desert[i]||P<400?1:0.2)*clamp((T-14)/6,0,1)*(0.3+0.7*ps);
    case 3:return clamp((4-T)/6,0,1)*(Math.abs(latOf(i))>48?1:0);
    case 4:return clamp((w.elev[i]-1800)/1000,0,1)*clamp((P-150)/250,0,1)}
  return 0}
/* Wild animals' ranges that move (switch wildanim; Nein, 2026-11-06: as the wild plants', nothing hardcoded). The boxes above
   say only where each wild animal lived at the start (12,000 BCE). From there it spreads into neighbouring land its climate suits
   (the same tests, on the century's climate: grass for horses, cold or hot deserts for camels, cold for reindeer, high ground for
   llamas; each beast's own) at about P.wildAV km a year (2), dies back where the climate no longer suits it, holding on in
   pockets of its first range, and is hunted out and crowded off by dense farming country (wild horses, aurochs, elephants); the
   animals that live beside people (cats, guineafowl, servals, golden wolves) are not */
const wildAOn=()=>!swOn('nowildanim');
function climNow(i){const w=WD,s=S,T=w.T[i]+(s.cdT?s.cdT[i]:0),P=Math.max(0,w.Pr[i]+(s.cdP?s.cdP[i]:0)),tw=T+w.amp[i]/2;
  const sH=clamp((tw-4)/10,0,1)*clamp((27-T)/7,0,1)*clamp((P-120)/180,0,1)*clamp((1100-P)/500,0.15,1)*(1-0.4*w.rough[i]);return{T,P,sH}}
// grazers want open country: the vegetation the climate gives now (vegPass), not rain and warmth alone; forest closes the
// grass, as the spreading forests and shrub of the early Holocene closed the steppe of Beringia (Nein, 2026-11-06)
// (taiga too thin to cross; temperate and dry forest half, as parkland and prairie edges; the start's ranges are from climate alone,
// the late-glacial mammoth steppe the vegetation pass does not draw)
const OPEN={ice:0,tundra:1,taiga:0.12,tforest:0.5,mediterranean:0.8,steppe:1,desert:1,savanna:1,dryforest:0.5,rainforest:0,alpine:0.8};
function openG(i){const v=S.veg?VEG[S.veg[i]]:null;return v?(OPEN[v[0]]??1):1}
function nicheH(sp,i,clim){const w=WD,{T,P,sH}=climNow(i),el=w.elev[i];if(T<-14)return 0;if(sp!==3&&!clim){const g=openG(i);if(g<1)return g*nicheH0(sp,T,P,sH,el,i)}return nicheH0(sp,T,P,sH,el,i)}
function nicheH0(sp,T,P,sH,el,i){
  switch(sp){case 0:return clamp((sH-0.25)/0.4,0,1)*clamp((16-T)/6,0,1)*(T>-8?1:0);
    case 1:return (P<350?1:0)*clamp((18-T)/6,0,1)*clamp((T+6)/6,0,1);
    case 2:return (P<300?1:0)*clamp((T-16)/5,0,1);
    case 3:return clamp((3-T)/6,0,1)*(Math.abs(latOf(i))>50?1:0)*(P>150?1:0);
    case 4:return clamp((el-2300)/800,0,1)*clamp((P-150)/250,0,1)*(T<16?1:0)}return 0}
function nicheB(k,i,clim){const w=WD,{T,P,sH}=climNow(i);return BEASTS[k].clim(T,P,w.rv[i],sH)?(BEASTS[k].open&&!clim?openG(i):1):0}
/* Naive game (Nein, 2026-11-06). Animals that have met human hunters for only a few thousand years (the Americas' at 12,000 BCE)
   have not learnt to fear them, and the big, slow-breeding ones are hunted down faster than they breed: a decade's take is up to three
   times a stand's vulnerability where hunters are as thick as one to ten km2 (hunters range over the land next to theirs, at half their numbers), times how naive the game
   still is, how vulnerable the animal is
   (vul: 1 for horses and elephants, under a half for bison and caribou, none for animals that live beside people), and a factor
   drawn for each animal in each history (lognormal, sd 0.8). Naivety belongs to the animals: the Americas' game starts naive,
   less so the longer people have hunted it (exp(-years since the founding peoples arrived / 5000)), learns wariness where hunted
   (the same time scale), and carries its naivety as it spreads; the Old World's game is wary. A range already shrunk by drying holds fewer refuges and goes first;
   whether a pocket survives is left to the draw: in a few histories horses outlast the hunters (Martin 1984; Barnosky et al. 2004) */
function animRange(o,niche,init,press,vul,fv,nv){const w=WD,s=S,L=w.landIdx,v=P.wildAV??2,src=[],lrn=Math.exp(-10/5000);for(const i of L)if(o[i]>0)src.push(i);
  for(const i of src){let cap=niche(i);if(press)cap*=1-0.9*clamp((s.pop[i]/w.area[i]-2)/10,0,1)*s.farm[i];
    if(nv&&nv[i]>0.01){let d=s.pop[i]/w.area[i];for(let e=w.nbS[i];e<w.nbS[i+1];e++){const j=w.nbA[e];if(j>=0&&w.land[j])d=Math.max(d,0.5*s.pop[j]/w.area[j])}
      if(d>0.005){if(vul)o[i]*=1-Math.min(0.9,(P.naiveK??3)*nv[i]*vul*fv*clamp(d/0.1,0,3));nv[i]*=lrn}}
    // a stand below what its land carries breeds back up (a third a decade at most), one above it dies back
    if(o[i]>cap+0.01){const fl=init[i]>0?0.05*init[i]:0;o[i]=Math.max(fl,cap+(o[i]-cap)*0.8)}else if(cap>0.01&&o[i]<cap)o[i]+=0.3*o[i]*(1-o[i]/cap);if(o[i]<1e-3)o[i]=0}
  for(const i of src){const oi=o[i];if(oi<0.05)continue;for(let e=w.nbS[i];e<w.nbS[i+1];e++){const j=w.nbA[e];if(j<0||!w.land[j]||o[j]>=oi)continue;
    const g=niche(j);if(g<0.15)continue;const t=Math.min(oi,g);if(t>o[j]){const add=(t-o[j])*Math.min(1,10*v/(100*w.nbD[e]));if(nv)nv[j]=(nv[j]*o[j]+nv[i]*add)/(o[j]+add);o[j]+=add}}}}
// at the start: everything an animal's climate allowed that it could walk to from where it lived (horses across Beringia into the
// Americas, steppe bison into Eurasia); naive-game hunting and the climate take it from there
function fillRange(o,niche){const w=WD,q=[];for(const i of w.landIdx)if(o[i]>0)q.push(i);
  for(let h=0;h<q.length;h++){const i=q[h];for(let e=w.nbS[i];e<w.nbS[i+1];e++){const j=w.nbA[e];if(j<0||!w.land[j]||o[j]>0)continue;const g=niche(j);if(g<0.15)continue;o[j]=g;q.push(j)}}}
// (camelids, caribou, bison, deer, tapirs, capybaras and peccaries came through the Americas' extinctions; horses did not)
const HVUL=[1,0.8,0.8,0.1,0.05];
function herdInit(){const s=S,w=WD;
  if(!w.wild){w.wild=HERDS.map((h,sp)=>{const a=new Float32Array(N);for(const i of w.landIdx)a[i]=wildFor(w,sp,i,w.isEarth);return a});
    if(!w.isEarth){// on invented worlds each animal lives on only some landmasses
      const rr=mulberry32(hashStr('wild:'+w.seed));HERDS.forEach((h,sp)=>{const keep=new Map();for(const i of w.landIdx){if(!w.wild[sp][i])continue;const lm=w.lm[i];if(!keep.has(lm))keep.set(lm,rr()<0.6);if(!keep.get(lm))w.wild[sp][i]=0}})}}
  s.dom=HERDS.map(()=>new Float32Array(N));s.domP=HERDS.map(()=>new Float32Array(N));s.domFirst=HERDS.map(()=>null);s.domLog=[];s.dieoffs=[];
  s.wA=wildAOn()?HERDS.map((h,sp)=>Float32Array.from(w.wild[sp])):null;
  s.domR=s.dom[3];s.domL=s.dom[4];
  for(const e of s.eths){if(e.ride==null)e.ride=0;if(e.xp==null)e.xp=0.3}
  beastsInit()
}
const DOM_TXT=['tame the horse: first for meat and milk, soon for carts and riding','tame the two-humped camel; the cold deserts open to caravans','tame the one-humped camel; the hot deserts begin to open to caravans and raiders','tame the reindeer, and the taiga and tundra become pasture','tame the llama and alpaca: wool, dung for fields and fires, and pack trains along the mountain paths'];
function domesticate(sp,i){const s=S,w=WD,d=s.dom[sp];d[i]=Math.max(d[i],0.3);ring(i,1,j=>{if(w.land[j]&&capFor(sp,j)>0.05)d[j]=Math.max(d[j],0.15)});
  if(sp===0&&s.linOf){const Ln=newLineage('horse',-1,i);ring(i,1,j=>{if(d[j]>0)s.linOf.horse[j]=Ln.id})}
  const first=!s.domFirst[sp];if(first)s.domFirst[sp]={y:s.year,cell:i};s.domLog.push({y:s.year,sp,cell:i});
  if(sp===0)s.firstTech[4]=s.firstTech[4]||{y:s.year,cell:i};if(sp===1||sp===2)s.firstTech[18]=s.firstTech[18]||{y:s.year,cell:i};
  const e=s.eth[i]>=0?s.eths[s.eth[i]]:null;
  if(e)chron('ideas',`${first?'':'Independently, '}the ${e.name} ${DOM_TXT[sp]}.`,i,[RE(e)])}
// every ten years: domestication, herd growth, spread with herders and trade, hard winters and droughts
function herdPass(){
  const s=S,w=WD,r=s.r,L=w.landIdx,nbS=w.nbS,nbA=w.nbA,y=s.year;
  if(s.wA){if(!s.wAfill){s.wAfill=1;HERDS.forEach((h,sp)=>fillRange(s.wA[sp],i=>nicheH(sp,i,true)));BEASTS.forEach((b,k)=>{if(b.k!=='dog')fillRange(s.bA[k],i=>nicheB(k,i,true))});
      s.fvH=HERDS.map(()=>Math.exp(0.8*gauss(r)));s.fvB=BEASTS.map(()=>Math.exp(0.8*gauss(r)));
      // the Americas' game (west of 30 W): naive by how long the founding peoples of the north (nam) and south (sam) had hunted it
      const n0=i=>{if(!w.isEarth||lonOf(i)>-30)return 0;const a=SEED_ARRIVE[latOf(i)>12?'nam':'sam'];return Math.exp(-Math.max(0,s.start-a)/5000)};
      const mk=a=>{const nv=new Float32Array(N);for(const i of w.landIdx)if(a[i]>0)nv[i]=n0(i);return nv};s.nvH=s.wA.map(mk);s.nvB=s.bA.map(mk)}
    HERDS.forEach((h,sp)=>animRange(s.wA[sp],i=>nicheH(sp,i),w.wild[sp],true,HVUL[sp],s.fvH[sp],s.nvH[sp]));
    BEASTS.forEach((b,k)=>{if(b.k!=='dog')animRange(s.bA[k],i=>nicheB(k,i),w.bwild[k],b.path!=='commensal',b.vul||0,s.fvB[k],s.nvB[k])})}
  const HDN=!swOn('nohorsedense');
  for(let sp=0;sp<HERDS.length;sp++){const d=s.dom[sp],wild=s.wA?s.wA[sp]:w.wild[sp],Pg=s.domP[sp];
    // (knob htame, 2026-12-04) the horse's rate: with herding coming only from grazing hearths (oldherd off), herders reach the cold
    // steppe about 5000 BCE and, at 0.004, tame the horse about 600 BCE (run 158; real 3500); before, China's pig farmers carried
    // herding and tamed it at the Liao about 2900 BCE. At 0.008 (run 159, default since 2026-12-05 with Nein's go) the first horse
    // comes about 3250 BCE at 48 N 69 E, Botai's country, in all 16 histories. oldherd keeps 0.004, so it restores the old history
    const rate=[(swOn('oldherd')?0.004:0.008)*knob('htame'),0.003,0.0012,0.0015,0.005][sp];
    // where tame herds are already near, people get animals from neighbours instead of taming their own
    for(const i of L){const wv=wild[i];if(wv<0.2||d[i]>0.05||pEq(i)<500)continue;let near=false;ring(i,6,j=>{if(d[j]>0.05)near=true});if(near){Pg[i]=0;continue}
      const keepers=sp===4?Math.max(s.herd[i],0.6*s.farm[i]):sp===3?Math.max(s.herd[i],0.5):s.herd[i];if(keepers<0.4)continue;
      // (switch horsedense; Nein, 2026-11-07) taming needs the animal in numbers: breeding stock is caught where it is the main game
      // (Botai's bones are nearly all horse: Outram et al. 2009), so progress goes with the square of the stands, and thin pockets
      // at a range's edge (forest-steppe Anatolia, Balkan woods) count for little
      // and horses are worth taming where winters kill cattle and sheep: a horse paws through snow to the grass and feeds itself, so on
      // the cold steppe it is the meat that lasts the winter (Anthony 2007, ch. 10); the coldest month here, from the year's mean and
      // range, scales it: full at -12 C and colder, a tenth where winters are mild
      const wn=HDN&&sp===0?clamp(-(w.T[i]+s.cdT[i]-0.5*(w.amp?w.amp[i]:20))/12,0.1,1):1;
      Pg[i]+=rate*(HDN?wv*wv:wv)*wn*keepers*(0.5+(rk(sp*N+i),r()));if(Pg[i]>=1){Pg[i]=0;domesticate(sp,i)}}
    for(const i of L){let v=d[i];if(v<=0)continue;const c=capFor(sp,i);
      if(c<=0.01){d[i]=v<0.01?0:v*0.5;continue}
      v+=0.3*v*(1-v/c);if(s.pop[i]<1)v*=0.8;d[i]=clamp(v,0,1)}
    const add=[];
    for(const i of L){const v=d[i];if(v<0.12)continue;
      for(let k=nbS[i];k<nbS[i+1];k++){const j=nbA[k];if(j<0||s.pop[j]<1||d[j]>=v*0.8)continue;const c=capFor(sp,j);if(c<0.03)continue;
        const keen=0.25+0.75*Math.max(s.past[j],0.6*s.herd[j]);if(r()<hopP(0.6*keen,k))add.push(j,Math.min(c,0.25*v),i)}}
    for(let k=0;k<add.length;k+=3){d[add[k]]=Math.max(d[add[k]],add[k+1]);if(sp===0&&s.linOf)linCarry('horse',add[k+2],add[k])}}
  // a killing winter (dzud) or drought on the steppe
  // (herds switch: hard winters and droughts come from the weather instead, in herdYear)
  if(!herdsOn()&&r()<0.3){const i=rLand(r);const hit=s.dom[0][i]>0.3||s.dom[1][i]>0.3||s.dom[3][i]>0.3;
    if(hit&&w.T[i]<10){const loss=0.35+0.3*r();ring(i,5,j=>{for(const sp of [0,1,3])s.dom[sp][j]*=1-loss});
      const p=s.pol[i]?s.pols[s.pol[i]]:null;s.dieoffs.push({y,cell:i});
      if(p&&p.kind==='horde'&&p.cells>=15){p.shock+=0.25;chron('nature',`A killing winter freezes the steppe: the ${p.full} loses ${Math.round(loss*100)}% of its herds.`,i,[R_(p)])}}}
  // what herds mean for everything else: riding, caravans, pack trains
  const hh=s.dom[0],bb=s.dom[1],dd2=s.dom[2];
  beastPass();
  for(const i of L){s.horse[i]=Math.min(1,Math.max(1.5*hh[i],s.mountX[i]));s.camel[i]=Math.min(1,Math.max(1.5*Math.max(bb[i],dd2[i]),s.packX[i]*(w.desert[i]||w.Pr[i]<400?0.7:0)))}
  // each pack animal has its own ground: llamas the high, broken Andes (Murra 1980); donkeys dry hills and scrub; pack horses
  // and carts open, firm country; moose and tapirs where their kind lives. The best one at hand eases the climb (camels: deserts, in distBFS)
  if(!s.pkT)s.pkT=new Float32Array(N);const lam=s.dom[4],don=s.bst?s.bst[BI.donkey]:null;
  for(const i of L){const hi=w.elev[i]>1800||w.rough[i]>0.3,dry=w.Pr[i]<800;
    s.pkT[i]=Math.min(1,Math.max(1.5*lam[i]*(hi?1:0.3),don?1.5*don[i]*(dry?1:0.35):0,0.6*s.packX[i],0.5*Math.min(1,s.horse[i])*(w.rough[i]<0.35&&s.forest[i]<0.5?1:0.3)))}
  ridePass();
}
// herds travel with migrating peoples
function herdSnapshot(c){const s=S;return s.dom?HERDS.map((h,sp)=>s.dom[sp][c]):null}
function herdPlant(snap,c,f){const s=S;if(!snap||!s.dom)return;for(let sp=0;sp<HERDS.length;sp++)if(snap[sp]>0.05){const cap=capFor(sp,c);if(cap>0.02)s.dom[sp][c]=Math.max(s.dom[sp][c],Math.min(cap,snap[sp]*f))}}

// ---------- horse skill and war experience: carried by peoples, inherited by states ----------
const RIDE_TIERS=['no riding','horse herding','chariots','mounted archers','heavy cavalry'];
function rideTier(e,c){const s=S,r=e.ride||0;if(r<0.12)return 0;if(r<0.3)return 1;if(r<0.5)return c>=0&&s.wheel[c]>0.5?2:1;if(r<0.75)return 3;return c>=0&&s.caval[c]>0.5&&s.iron[c]>0.5?4:3}
function inheritRide(e,p,p2){e.ride=p?((p2?(p.ride+p2.ride)/2:p.ride)||0)*0.9:0;e.xp=p?((p2?(p.xp+p2.xp)/2:p.xp)??0.3)*0.9:0.3}
function ridePass(){
  const s=S,eths=s.eths,n=eths.length,hs=new Float64Array(n),ws=new Float64Array(n),war=new Uint8Array(n),stateXp=new Float64Array(n).fill(-1);
  const hsP=new Float64Array(s.pols.length),wsP=new Float64Array(s.pols.length);
  for(const i of WD.landIdx){const e=s.eth[i];if(e<0||s.pop[i]<1)continue;hs[e]+=s.pop[i]*s.horse[i];ws[e]+=s.pop[i];const q=s.pol[i];if(q){hsP[q]+=s.pop[i]*s.horse[i];wsP[q]+=s.pop[i]}}
  if(transOn())transPass();if(dealOn())dealPass();
  const thr=new Float64Array(n),thrR=new Float64Array(n);
  for(const id of s.alive){const o=s.pols[id];if(o.core==null||o.core<0)continue;if(o.enemies.size)war[o.core]=1;stateXp[o.core]=Math.max(stateXp[o.core],o.prep??0.6);
    // threat switch: a people raided by horsemen learns to ride from them, as far as its horses allow
    if(o.thr>0.05){thr[o.core]=Math.max(thr[o.core],o.thr);const h=s.pols[o.raidBy];if(h&&h.alive&&h.kind==='horde'){const he=eths[h.core];if(he)thrR[o.core]=Math.max(thrR[o.core],he.ride||0)}}}
  for(const e of eths){if(!e.alive||!ws[e.id])continue;const h=hs[e.id]/ws[e.id],was=e.ride||0;
    // riding skill grows over generations toward what a people's herds and way of life allow: herders far beyond farmers who own a few horses
    const tgt=Math.min(1,1.2*h*(0.2+0.8*(e.past??0.5))+(war[e.id]?0.12*h:0)+0.45*thr[e.id]*h);
    e.ride=clamp(was+(tgt>was?0.012:0.006)*(tgt-was)+(thrR[e.id]>was?0.02*thr[e.id]*Math.min(1,4*h)*(thrR[e.id]-was):0),0,1);
    // experience: a people keeps what its state's armies learned, and loses it slowly in long peace without a state
    if(stateXp[e.id]>=0)e.xp+=0.05*(stateXp[e.id]-e.xp);else if(!war[e.id])e.xp-=0.003*e.xp;
    if(was<0.5&&e.ride>=0.5&&e.pop>200000&&!e.archers){e.archers=1;let c=-1;for(const i of WD.landIdx)if(s.eth[i]===e.id){c=i;break}
      chron('war',`The ${e.name} learn to shoot from the saddle: mounted archers, faster than any army on foot.`,c,[RE(e)])}}
  // enemies learn from each other: tactics, captured horses, deserters
  for(const wid of s.activeWars){const W2=s.wars[wid];if(!W2)continue;
    for(const a of W2.a)for(const b of W2.d){const A=s.pols[a],Bp=s.pols[b];if(!A||!Bp||!A.alive||!Bp.alive)continue;
      const ea=eths[A.core],eb=eths[Bp.core];if(!ea||!eb)continue;
      const learn=(x,y,h)=>{if(y.ride>x.ride&&h>0.03)x.ride+=0.02*(y.ride-x.ride)};learn(ea,eb,hs[ea.id]/(ws[ea.id]||1));learn(eb,ea,hs[eb.id]/(ws[eb.id]||1));
      const pa=A.prep??0.6,pb=Bp.prep??0.6;if(pb>pa)A.prep=pa+0.02*(pb-pa);if(pa>pb)Bp.prep=pb+0.02*(pa-pb)}}
}
// riding as an instrument of rule: owning horses is not enough. Herders and chariot nobles use horses, but couriers,
// tax collectors and garrisons that move at a gallop come only with real riding (mounted archers and later); Anthony 2007, Drews 2004
function rideAdm(o,c){const r=rideOf(o),h=Math.min(1,S.horse[c]);if(h<=0||r<0.12)return 0;return h*(r<0.5?0.35*(r-0.12)/0.38:0.35+0.65*Math.min(1,(r-0.5)/0.25))}
// one measure of record keeping, whatever the medium: script, knotted cords, drum language or trained memory
function recPass(){const s=S,T=s.tk,wr=T[TI.writing],kh=T[TI.khipu],gr=T[TI.griots],dsc=T[TI.drumscript];if(!s.recK)s.recK=new Float32Array(N);
  for(const i of WD.landIdx)s.recK[i]=Math.min(1,Math.max(wr[i],0.75*kh[i]+0.15*gr[i],0.4*dsc[i]))}
function rideOf(o){const e=o&&o.core>=0?S.eths[o.core]:null,r=e&&e.ride?e.ride:0;return o&&o.cav>r&&transOn()?o.cav:r}
// (This pass runs once a decade, with the herd pass; rates below are per decade.)
// Transmission, first practice (switch notrans, knob trans; Nein 2026-11-12): mounted fighting learned from horsemen.
// The skill lives in the province (S.cavL). Each raid by better riders is a chance for the province struck to pick it up
// (learnRide, called from raid); where threat is remembered and the practice has a foothold it grows year by year; it passes
// to neighbouring provinces of the same state by their need; it fades only where the threat has gone. An able ruler beaten by
// horsemen, or a really cunning one who sees his frontier outfight his army, adopts it for the whole army at a cost to the
// treasury (o.cavS; Zhao's King Wuling, 307 BCE). Loyal provinces carry the skill into the state's field army; disloyal ones
// fight well only at home (attack scales it by integration). Prestige-biased learning: Henrich & Gil-White 2001.
const transOn=()=>!swOn('notrans');
const cavAt=(c,off)=>{const L=S.cavL;return L&&L[c]>0?L[c]*(off?S.integ[c]:1):0};
function learnRide(o,j){const s=S;if(!transOn())return;const L=s.cavL||(s.cavL=new Float32Array(N)),rq=rideOf(o),gap=rq-L[j];if(gap<=0.05)return;
  const ha=Math.min(1,0.15+3*s.horse[j]);if(s.r()<0.3*knob('trans')*gap*ha)L[j]+=0.4*gap}
function sponsor(o){const s=S,y=s.year,R=o.ruler,comp=R?R.comp:0.5,F=o.cavTop||0,org=o.cavOrg||0;let sp=o.cavS||0;
  const beaten=o.raidBy&&y-(o.raidY||-1e9)<20&&s.pols[o.raidBy]&&s.pols[o.raidBy].kind==='horde';
  if(F>sp+0.15&&(o.treas||0)>0.1&&((comp>0.5&&beaten)||comp>0.85)&&s.r()<0.5){const was=Math.max(sp,org);sp+=0.7*(F-sp);o.treas-=0.08;o.cavS=sp;o.cav=Math.max(sp,org);
    if(was<0.5&&sp>=0.5){s.cavN=(s.cavN||0)+1;if(o.cells>=10)chron('war',`${R.name} of the ${o.full} has the army take up mounted archery after the manner of its frontier.`,o.capital,[R_(o)],beaten?'Horsemen had beaten it, and its frontier provinces had learned to fight as they do.':'He saw his frontier outfighting his army.')}}}
function transPass(){const s=S,w=WD,y=s.year,kt=knob('trans'),L=s.cavL||(s.cavL=new Float32Array(N));const TH=s.thr,pol=s.pol,nA=w.nbA,nS=w.nbS;
  const num=new Float64Array(s.pols.length),den=new Float64Array(s.pols.length),top=new Float32Array(s.pols.length);
  for(const i of w.landIdx){const q=pol[i];if(!q||s.pols[q].kind!=='state'){if(L[i]>0)L[i]*=0.8;continue}
    const th=TH?TH[i]:0,ha=Math.min(1,0.15+3*s.horse[i]);let v=L[i];
    // in peace the frontier studies its neighbours too: markets, hired herdsmen, marriage. Slower than under raids, faster the
    // more trade crosses and the more the horde next door is worth copying (its prestige)
    for(let d=nS[i];d<nS[i+1];d++){const j=nA[d];if(j<0)continue;const qj=pol[j];if(!qj||qj===q)continue;const t=s.pols[qj];if(t.kind!=='horde')continue;const e=t.core>=0?s.eths[t.core]:null,gap=(e&&e.ride||0)-v;
      if(gap>0.05)v+=Math.min(0.5,0.1*kt)*gap*ha*(0.3+Math.min(1,s.car[i]))*(0.3+Math.min(1,t.prest||0));break}
    // the skill lasts where raids are remembered, where people keep horses, or where the state supports mounted service
    if(v>0.02){if(th>0.05)v+=Math.min(0.8,0.5*kt)*th*ha*(1-v);else v*=1-0.1*(1-Math.min(1,3*s.horse[i]))*(1-0.6*Math.min(1,(s.pols[q].cavS||0)*2));
      if(v>0.1)for(let d=nS[i];d<nS[i+1];d++){const j=nA[d];if(j<0||pol[j]!==q||L[j]>=v)continue;const tj=TH?TH[j]:0;L[j]+=Math.min(0.8,0.2*kt)*(0.05+tj)*Math.min(1,0.15+3*s.horse[j])*(v-L[j])}
      }
    L[i]=v;
    const wg=s.pop[i]*(0.02+th);num[q]+=wg*v*s.integ[i];den[q]+=wg;if(v>top[q]&&s.integ[i]>0.15)top[q]=v}   // the army is drawn where the garrisons stand
  for(const id of s.alive){const o=s.pols[id];if(o.kind!=='state')continue;const org=den[id]?num[id]/den[id]:0,R=o.ruler,comp=R?R.comp:0.5;let sp=o.cavS||0;
    o.cavTop=top[id];o.cavOrg=org;if(!eventsOn()||y-(o.revC??-1e9)>30){if(eventsOn())o.revC=y;sponsor(o)}sp=o.cavS||0;if(top[id]<sp)sp*=0.9;
    o.cavS=sp;o.cav=Math.max(sp,org)}
  if(frontOn())horsemenPass()}

// ---------- coalitions: prestige, snowballs, collapse and dominoes ----------
// Loot and victories draw clans to a successful leader; defeat, a hard winter or a leader's death pull them apart.
// A coalition beaten and pushed off its pastures flees along the steppe with its herds and tactics and falls on the next.
function coalitionPass(){
  const s=S,r=s.r,pols=s.pols;
  for(const id of s.alive.slice()){const o=pols[id];if(!o.alive||o.kind!=='horde'){o.c10=o.cells;continue}
    const pr=o.prest||0;
    // weaker neighbouring clans join a winning confederation
    // a khan holds clans through personal ties; the circle he can keep loyal widens with riders who can cross it fast
    const span=Math.max(0,1-o.cells/(60+340*rideOf(o)));
    if(pr>0.25&&o.cells>=8&&span>0)for(const [q] of o.nb){const t=pols[q];if(!t||!t.alive||t.kind!=='horde'||t.cells>=0.6*o.cells||(t.prest||0)>=pr||o.enemies.has(q))continue;
      if(r()<0.2*pr*span){for(const i of polCells(q))s.pol[i]=id;o.cells+=t.cells;t.cells=0;o.prest=pr+0.015;
        if(o.cells>=30)chron('war',`The ${t.full} submit to the ${o.full}, whose victories draw the clans of the steppe.`,o.capital,[R_(o),R_(t)])}}
    // a coalition driven off its pastures takes its herds and tactics elsewhere
    const lost=(o.c10||o.cells)-o.cells;
    if(o.c10&&lost>0.35*o.c10&&o.cells>=5&&o.pop>30000&&o.lastBy&&pols[o.lastBy]&&s.activeMigs.length<12&&r()<0.5){
      const by=pols[o.lastBy],cells=polCells(id);let tot=0;for(const c of cells){const take=s.pop[c]*0.6;s.pop[c]-=take;tot+=take}
      const dx=-dxWrap(o.capital,by.capital),dy=-(WD.cyA[by.capital]-WD.cyA[o.capital]);o.shock+=0.3;
      startMigration({eth:o.core,pop:tot,cell:o.capital,dx,dy,kind:'horde',pol:o,by,cause:'pushed'});
      if(o.c10>=20)chron('migration',`Beaten by the ${by.full}, the ${o.full} abandon their pastures and ride away with their herds.`,o.capital,[R_(o),R_(by)])}
    o.c10=o.cells}
}

// Herders organise against rivals, not only against states: a clan bordering another herding people,
// or the farmers at the edge of the sown, has a frontier (Barfield 1989; Turchin 2009).
function steppeFront(i,ei){const w=WD,s=S;
  for(let d=w.nbS[i];d<w.nbS[i+1];d++){const j=w.nbA[d];if(j<0||!w.land[j]||s.pop[j]<1)continue;
    const ej=s.eth[j];if(ej>=0&&ei>=0&&ej!==ei&&ethDist(ei,ej)>0.22)return 1;
    if(s.past[j]<0.3&&s.past[i]>0.55)return 1}
  return 0}

// ---------- other animals: commensals, prey and partners, real and possible ----------
// Animals came into human lives by three roads (Zeder 2012): drawn to camps and granaries (dogs, cats), managed as hunted
// herds (sheep, cattle), or caught and bred on purpose (horses, donkeys). Some were only ever tamed, each one caught from the
// wild: elephants, cheetahs, hawks. Whether a species can be domesticated depends on its temper, sociality and breeding
// (Diamond 1997, ch. 9; Clutton-Brock 1999), and on whether people of the right kind live beside it. Many species that never
// were could have been: eland and moose have been farmed in the 20th century, Belyaev's foxes tamed in decades, and the
// Egyptians kept hyenas. Here every wild species has a chance, small or large, and any success is history taking another road.
// path: commensal | prey | directed | tamed. tame: how readily it takes to people. bred: breeds in captivity.
// Roles: hunt (foragers' yield), guard, mouse (granary losses), meat (pasture food), ride and pack (mobility, raids, caravans),
// war (armies), courier (fast messages), tsetse (thrives where cattle and horses die). real: domesticated or tamed in our world.
const BEASTS=[
  {k:'dog',n:'dogs',one:'dog',path:'commensal',tame:1,bred:1,real:1,col:[150,120,90],roles:{hunt:1,guard:1,pack:0.25,war:0.2}},
  {k:'cat',n:'cats',one:'cat',path:'commensal',tame:0.8,bred:1,real:1,col:[200,170,120],roles:{mouse:1},box:[[10,42,-15,70]],clim:(T,P)=>T>10&&P<1300},
  {k:'donkey',vul:0.5,n:'donkeys',one:'donkey',path:'directed',tame:0.7,bred:1,real:1,col:[150,140,130],roles:{pack:0.7,ride:0.25,desert:1},box:[[8,31,22,44]],clim:(T,P)=>T>14&&P<700},
  {k:'elephant',vul:1,n:'elephants',one:'elephant',path:'tamed',tame:0.45,bred:0,real:1,col:[120,120,130],roles:{war:1,haul:0.6},box:[[5,30,68,110],[28,37,-10,12]],clim:(T,P)=>T>14&&P>400},
  {k:'guineafowl',n:'guineafowl',one:'guineafowl',path:'commensal',tame:0.9,bred:1,real:1,col:[90,90,110],roles:{meat:0.12},box:[[-25,16,-18,45]],clim:(T,P)=>T>18&&P>300},
  {k:'eland',open:1,vul:0.6,n:'eland',one:'eland',path:'prey',tame:0.12,bred:1,col:[190,150,90],roles:{meat:0.8,tsetse:1},box:[[-32,12,10,42]],clim:(T,P)=>T>14&&P>300&&P<1500},
  {k:'zebra',open:1,vul:0.4,n:'zebras',one:'zebra',path:'directed',tame:0.06,bred:1,col:[60,60,60],roles:{ride:0.8,pack:0.4,tsetse:1},box:[[-35,12,10,42]],clim:(T,P)=>T>12&&P>250&&P<1200},
  {k:'gwolf',n:'golden wolves',one:'golden wolf',path:'commensal',tame:0.25,bred:1,col:[180,140,80],roles:{hunt:0.8,guard:1,war:0.3},box:[[5,35,-17,45]],clim:(T,P)=>T>14},
  {k:'serval',n:'servals',one:'serval',path:'commensal',tame:0.2,bred:1,col:[210,160,60],roles:{mouse:0.9},box:[[-30,18,-18,45]],clim:(T,P)=>T>18&&P>400},
  {k:'cheetah',open:1,vul:0.3,n:'cheetahs',one:'cheetah',path:'tamed',tame:0.35,bred:0,breed:0.01,real:1,col:[220,180,90],roles:{hunt:0.8,war:0.15,prestige:1},box:[[-30,30,-18,50],[25,40,40,80]],clim:(T,P)=>T>12&&P<900},
  {k:'hippo',vul:0.5,n:'hippopotamuses',one:'hippopotamus',path:'prey',tame:0.015,bred:1,col:[110,90,110],roles:{meat:0.6,war:0.5,river:1},box:[[-30,32,-18,45]],clim:(T,P,rv)=>T>16&&rv>0.3},
  {k:'ostrich',open:1,vul:0.5,n:'ostriches',one:'ostrich',path:'prey',tame:0.15,bred:1,col:[110,100,90],roles:{meat:0.3,courier:1},box:[[-35,35,-18,60]],clim:(T,P)=>T>12&&P<700},
  {k:'bison',open:1,vul:0.12,n:'bison',one:'bison',path:'prey',tame:0.06,bred:1,col:[100,70,50],roles:{meat:1,haul:0.4},box:[[30,60,-115,-90]],clim:(T,P,rv,sH)=>sH>0.3},
  {k:'moose',vul:0.1,n:'moose',one:'moose',path:'directed',tame:0.06,bred:1,col:[90,80,60],roles:{ride:0.4,pack:0.6,taiga:1},box:[[48,70,-170,-50],[48,70,10,180]],clim:(T,P)=>T<6&&T>-10&&P>300},
  {k:'peccary',vul:0.1,n:'peccaries',one:'peccary',path:'prey',tame:0.15,bred:1,col:[120,100,90],roles:{meat:0.5},box:[[-30,30,-110,-35]],clim:(T,P)=>T>18&&P>600},
  {k:'capybara',vul:0.1,n:'capybaras',one:'capybara',path:'prey',tame:0.12,bred:1,col:[150,110,80],roles:{meat:0.5},box:[[-35,12,-82,-35]],clim:(T,P,rv)=>T>16&&rv>0.15},
  {k:'tapir',vul:0.1,n:'tapirs',one:'tapir',path:'directed',tame:0.08,bred:1,col:[70,70,80],roles:{pack:0.5,forest:1},box:[[-25,20,-95,-35]],clim:(T,P)=>T>20&&P>1200},
  {k:'emu',vul:0.5,n:'emus',one:'emu',path:'prey',tame:0.1,bred:1,col:[130,110,90],roles:{meat:0.4},box:[[-40,-10,112,155]],clim:(T,P)=>P<1000},
  {k:'deer',vul:0.1,n:'red deer',one:'red deer',path:'prey',tame:0.08,bred:1,col:[160,90,60],roles:{meat:0.6},box:[[35,62,-10,60]],clim:(T,P)=>T>2&&T<16&&P>400}];
const BI=Object.fromEntries(BEASTS.map((b,k)=>[b.k,k]));
function beastWild(w,b,i,earth){if(b.k==='dog')return 0;const T=w.T[i],P=w.Pr[i],la=latOf(i),lo=lonOf(i);
  if(earth&&!b.box.some(([a,c,d,e])=>la>=a&&la<=c&&lo>=d&&lo<=e))return 0;return b.clim(T,P,w.rv[i],w.sH[i])?1:0}
function beastsInit(){const s=S,w=WD,earth=w.isEarth;
  if(!w.bwild){w.bwild=BEASTS.map(b=>{const a=new Uint8Array(N);for(let i=0;i<N;i++)if(w.land0?w.land0[i]:w.land[i])a[i]=beastWild(w,b,i,earth);return a});
    if(!earth){const rr=mulberry32(hashStr('beasts:'+w.seed));BEASTS.forEach((b,k)=>{const keep=new Map();for(let i=0;i<N;i++){if(!w.bwild[k][i])continue;const lm=w.lm[i];if(!keep.has(lm))keep.set(lm,rr()<0.5);if(!keep.get(lm))w.bwild[k][i]=0}})}}
  s.bst=BEASTS.map(()=>new Float32Array(N));s.bP=BEASTS.map(()=>new Float32Array(N));s.bFirst=BEASTS.map(()=>null);s.bTold={};s.alt=[];
  s.bA=wildAOn()?BEASTS.map((b,k)=>Float32Array.from(w.bwild[k])):null;
  s.lins=[];s.linOf={};for(const b of BEASTS)if(b.bred)s.linOf[b.k]=new Int32Array(N).fill(-1);s.linOf.horse=new Int32Array(N).fill(-1);
  s.mountX=new Float32Array(N);s.packX=new Float32Array(N);s.meatX=new Float32Array(N);s.huntX=new Float32Array(N);s.mouseX=new Float32Array(N);s.warX=new Float32Array(N);s.courX=new Float32Array(N);
  // dogs came with the first peoples everywhere but Australia and Africa south of the Sahara (they reached Africa with herders,
  // about 3500 BCE, and Australia with the dingo, about 1500 BCE)
  if(earth){const d=s.bst[BI.dog];for(const i of w.landIdx){const la=latOf(i),lo=lonOf(i);if(s.eth[i]<0&&s.pop[i]<1){}
      const africa=lo>-20&&lo<52&&la<30&&la>-36,aus=lo>110&&la<-9;if(!africa&&!aus)d[i]=0.5}
    const L0=newLineage('dog',-1,null);for(const i of w.landIdx)if(d[i]>0)s.linOf.dog[i]=L0.id}
}
// lineages: each domestic population belongs to one, and lineages drift with how their keepers live
function newLineage(k,parent,cell){const s=S,p=parent>=0?s.lins[parent]:null;
  const L={id:s.lins.length,k,parent,born:s.year,cell,fam:cell!=null&&cell>=0&&s.eth[cell]>=0?s.eths[s.eth[cell]].fam:-1,eth:cell!=null&&cell>=0?s.eth[cell]:-1,
    t:p?Object.assign({},p.t):{size:0.5,hardy:0.5,temper:0.35,speed:0.5},name:null,told:false,cells:0};
  s.lins.push(L);return L}
function linTraits(k,i){const s=S,a=s.linOf[k];if(!a||a[i]<0)return null;return s.lins[a[i]].t}
function beastCap(k,i){const s=S,w=WD,b=BEASTS[k],T=w.T[i]+s.cdT[i],P=w.Pr[i];
  if(b.k==='dog')return 0.8;
  if(w.tsetse[i]&&!b.roles.tsetse&&['donkey','cat'].includes(b.k))return 0.1;
  if(b.path==='tamed'){const wb=s.bA?s.bA[k]:w.bwild[k];let near=0;ring(i,3,j=>{if(wb[j]>0.2)near=1});return near?0.6:0}
  // bred animals live wherever their climate allows, not only where their wild kin did
  const ok=b.clim(T,P,w.rv[i],w.sH[i])?1:0.25,tr=linTraits(b.k,i),hard=tr?tr.hardy:0.5;
  return clamp(ok*(0.5+0.5*hard)+(ok<1?0.2*hard:0),0,1)}
// every ten years
function beastPass(){const s=S,w=WD,r=s.r,L=w.landIdx,nbS=w.nbS,nbA=w.nbA,y=s.year;
  for(let k=0;k<BEASTS.length;k++){const b=BEASTS[k],d=s.bst[k],Pg=s.bP[k],wild=s.bA?s.bA[k]:w.bwild[k];
    // taming is a chance event: the more people of the right kind live beside the wild animal, the likelier it is each decade
    if(b.k!=='dog'&&!(s.bFirst[k]&&s.bTold[k]>=3)){let sum=0;const cand=[];
      for(const i of L){if(!(wild[i]>0.2)||d[i]>0.05||pEq(i)<300)continue;
        const st=s.pol[i]?s.pols[s.pol[i]]:null,sed=s.sed?s.sed[i]:0;
        const ctx=b.path==='commensal'?(s.farm[i]>0.5?1:0):b.path==='prey'?Math.max(0.8*s.herd[i],0.2*sed):
          b.path==='directed'?(s.herd[i]>0.4?s.herd[i]*(0.5+0.5*Math.min(1,s.horse[i]+s.camel[i]+s.bst[BI.donkey][i]+(s.domL?s.domL[i]:0))):0):
          (st&&st.kind==='state'&&st.cells>=10&&st.tier!=='Chiefdom'?1:0);
        if(ctx<=0)continue;
        // no one tames a second animal for a job one they already keep does well: no golden wolves where dogs guard the camp
        const role=Object.keys(b.roles)[0];if(BEASTS.some((o,q)=>q!==k&&Object.keys(o.roles)[0]===role&&s.bst[q][i]>0.2)||(role==='ride'&&s.horse[i]>0.3)||(role==='pack'&&s.camel[i]>0.3))continue;
        const cx=ctx*cw(i);sum+=cx;cand.push(i,cx)}
      if(sum>0&&r()<0.002*b.tame*(b.real||s.bFirst[k]?1:0.3)*Math.sqrt(sum)){let u=r()*sum,c=cand[0];for(let q=0;q<cand.length;q+=2){u-=cand[q+1];if(u<=0){c=cand[q];break}}
        let near=false;ring(c,5,j=>{if(d[j]>0.05)near=true});if(!near)tameBeast(k,c)}}
    // herds grow toward what the land carries, die out where no one keeps them, and spread with keepers
    for(const i of L){let v=d[i];if(v<=0)continue;const c=beastCap(k,i);if(c<=0.01||s.pop[i]<1){d[i]=v<0.01?0:v*0.6;continue}v+=0.3*v*(1-v/c);d[i]=clamp(v,0,1)}
    if(b.path==='tamed')continue;const add=[];
    for(const i of L){const v=d[i];if(v<0.12)continue;
      for(let q=nbS[i];q<nbS[i+1];q++){const j=nbA[q];if(j<0||s.pop[j]<1||d[j]>=v*0.8)continue;const c=beastCap(k,j);if(c<0.05)continue;if(r()<hopP(0.35,q))add.push(i,j,Math.min(c,0.3*v))}}
    for(let q=0;q<add.length;q+=3){const i=add[q],j=add[q+1];d[j]=Math.max(d[j],add[q+2]);linCarry(b.k,i,j)}
    // a tamed-only animal is now and then bred at last by its keepers
    if(b.path==='tamed'&&b.breed&&s.bFirst[k]&&!s['bred_'+b.k]&&r()<b.breed){let c=-1;for(const i of L)if(d[i]>0.3){c=i;break}
      if(c>=0){s['bred_'+b.k]=1;b.path='directed';s.linOf[b.k]=new Int32Array(N).fill(-1);const Ln=newLineage(b.k,-1,c);for(const i of L)if(d[i]>0.05)s.linOf[b.k][i]=Ln.id;
        const e=s.eths[s.eth[c]];altNote(b.k,c,`For the first time anywhere, the keepers of the ${e?e.name:'court'} breed ${b.n} in captivity; no longer must every one be caught wild.`)}}}
  linPass();beastEffects()}
// the herds pass also carries horse lineages
function linCarry(k,i,j){const s=S,a=s.linOf[k];if(!a||a[i]<0)return;const L=s.lins[a[i]];
  const fresh=a[j]<0;if(fresh||r_lt(0.3)){a[j]=a[i];
    // carried far from home to another people, a lineage starts its own line
    const ej=s.eth[j],fj=ej>=0?s.eths[ej].fam:-1;if(fresh&&fj>=0&&fj!==L.fam&&L.cell>=0&&angDist(L.cell,j)>0.25&&r_lt(0.03)){const Lc=newLineage(k,L.id,j);a[j]=Lc.id}}}
function r_lt(p){return S.r()<p}
function tameBeast(k,i){const s=S,w=WD,b=BEASTS[k],d=s.bst[k];d[i]=Math.max(d[i],0.3);if(b.path!=='tamed')ring(i,1,j=>{if(w.land[j]&&beastCap(k,j)>0.05)d[j]=Math.max(d[j],0.15)});
  if(b.bred){const Ln=newLineage(b.k,-1,i);ring(i,1,j=>{if(d[j]>0)s.linOf[b.k][j]=Ln.id})}
  const first=!s.bFirst[k];if(first)s.bFirst[k]={y:s.year,cell:i};const e=s.eth[i]>=0?s.eths[s.eth[i]]:null,nm=e?`the ${e.name}`:'a people';
  const verb=b.path==='tamed'?`${nm} catch and train wild ${b.n}`:b.path==='commensal'?`${b.n} come to live among ${nm}, and stay`:`${nm} tame the ${b.one}`;
  const use=Object.keys(b.roles).map(r=>({hunt:'hunting',guard:'guarding camps',mouse:'keeping mice from the stores',meat:'meat and hides',ride:'riding',pack:'carrying loads',war:'war',courier:'carrying messages at speed',haul:'hauling',prestige:'the prestige of their lords',tsetse:'',desert:'',river:'',taiga:'',forest:''}[r])).filter(Boolean);
  const txt=`${cap(verb)}${use.length?`: ${use.slice(0,3).join(', ')}`:''}.`;
  if(first&&!b.real)altNote(b.k,i,`For the first time anywhere, ${verb}. ${cap(use.slice(0,3).join(', '))}${use.length?'.':''}`);
  else{const n=s.bTold[k]=(s.bTold[k]||0)+1;if(n<=3)chron('ideas',first?txt:`Independently, ${txt.charAt(0).toLowerCase()+txt.slice(1)}`,i,e?[RE(e)]:[])}}
// a road our world did not take: flagged in the chronicle and the checks
function altNote(k,c,txt){const s=S;s.alt.push({y:s.year,k,cell:c,txt});const e=s.eth[c]>=0?s.eths[s.eth[c]]:null;chron('ideas',txt,c,e?[RE(e)]:[],'This did not happen in our world.')}
// every ten years: lineages drift with how their keepers live; a lineage changed enough becomes a named breed
function linPass(){const s=S,w=WD;if(s.year-(s.linY??-1e9)<50)return;s.linY=s.year;const n=s.lins.length,acc=new Float64Array(n*6);
  const add=(id,i)=>{const o=id*6;acc[o]++;acc[o+1]+=s.past[i];acc[o+2]+=s.farm[i];const T=w.T[i];acc[o+3]+=(T<2||T>25||w.Pr[i]<300)?1:0;const p=s.pol[i]?s.pols[s.pol[i]]:null;acc[o+4]+=p&&p.enemies.size?1:0;acc[o+5]+=p&&p.kind==='state'?1:0};
  for(const k in s.linOf){const a=s.linOf[k];for(const i of w.landIdx)if(a[i]>=0&&s.pop[i]>=1)add(a[i],i)}
  for(const L of s.lins){const o=L.id*6,c=acc[o];L.cells=c;if(!c)continue;const past=acc[o+1]/c,farm=acc[o+2]/c,harsh=acc[o+3]/c,war=acc[o+4]/c,state=acc[o+5]/c,t=L.t,g=0.05;
    // herders' half-wild herds grow small, hardy and hard to handle; stabled, fodder-fed stock grows big, docile and soft
    t.size+=g*(clamp(0.45+0.35*farm*state-0.25*past+0.15*war,0,1)-t.size);t.hardy+=g*(clamp(0.3+0.4*past+0.35*harsh-0.2*farm,0,1)-t.hardy);
    t.temper+=g*(clamp(0.35+0.45*farm-0.3*past,0,1)-t.temper);t.speed+=g*(clamp(0.4+0.25*past+0.25*war,0,1)-t.speed);
    if(!L.told&&L.parent>=0&&c>=15&&s.year-L.born>300&&(s.breedN?.[L.k]||0)<3){const P=s.lins[L.parent].t;
      const dv=Math.abs(t.size-P.size)+Math.abs(t.hardy-P.hardy)+Math.abs(t.temper-P.temper)+Math.abs(t.speed-P.speed);
      if(dv>0.3){L.told=true;let c0=-1;const a=s.linOf[L.k];for(const i of w.landIdx)if(a[i]===L.id&&s.pop[i]>=1){c0=i;break}if(c0<0)continue;
        const e=s.eths[s.eth[c0]];L.name=`${e?cap(placeWord(e.lang,s.r)):'Plains'} ${L.k==='horse'?'horse':BEASTS[BI[L.k]].one}`;L.eth=s.eth[c0];
        const d=[t.size>0.62?'big':t.size<0.38?'small':'',t.hardy>0.62?'hardy':t.hardy<0.38?'delicate':'',t.temper>0.6?'gentle':t.temper<0.3?'half-wild':'',t.speed>0.62?'swift':''].filter(Boolean);
        const B0=L.k==='horse'?null:BEASTS[BI[L.k]];if(B0&&(B0.roles.mouse||(B0.roles.meat||0)<0.3&&!B0.roles.ride&&!B0.roles.war&&!B0.roles.hunt))continue;
        s.breedN=s.breedN||{};s.breedN[L.k]=(s.breedN[L.k]||0)+1;
        chron('culture',`The ${L.k==='horse'?'horses':BEASTS[BI[L.k]].n} of the ${e?e.name:'herders'} have become a breed of their own, the ${L.name}${d.length?`: ${d.join(', ')}`:''}.`,c0,e?[RE(e)]:[])}}}}
// what the animals do for their people, as province values the rest of the model reads
function beastEffects(){const s=S,w=WD,L=w.landIdx;
  for(const i of L){let mount=0,pack=0,meat=0,hunt=0,mouse=0,war=0,cour=0;
    for(let k=0;k<BEASTS.length;k++){const v=s.bst[k][i];if(v<0.05)continue;const R=BEASTS[k].roles,t=linTraits(BEASTS[k].k,i)||{size:0.5,speed:0.5,temper:0.5};
      const q=Math.min(1,1.5*v);
      if(R.ride)mount=Math.max(mount,q*R.ride*(0.7+0.6*t.speed)*(0.7+0.6*t.temper));
      if(R.pack)pack=Math.max(pack,q*R.pack*(R.desert?1:0.6));
      if(R.meat)meat+=q*R.meat*(0.7+0.6*t.size);if(R.hunt&&k>0)hunt=Math.max(hunt,q*R.hunt);if(R.mouse)mouse=Math.max(mouse,q*R.mouse);
      if(R.war)war=Math.max(war,q*R.war*(R.river?(w.rv[i]>0.3?1:0.2):1)*(0.7+0.6*t.size));if(R.courier)cour=Math.max(cour,q*R.courier)}
    s.mountX[i]=mount;s.packX[i]=pack;s.meatX[i]=Math.min(1.2,meat);s.huntX[i]=hunt;s.mouseX[i]=mouse;s.warX[i]=war;s.courX[i]=cour}}
