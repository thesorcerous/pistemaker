// Makes the 80 levels. For each one it tries thousands of mountains, plays each like a child in a hurry who always goes for the
// nearest thing, and keeps the one that suits that level best. Needed only if the rules or the stages change: it prints lines to
// paste into LEVELS in index.html. The same numbers always give the same levels, and 9000 tries gave the ones in the game.
// usage: node tools/pick_levels.js stage [level, default all 20] [tries, default 9000]     (a whole stage takes several minutes)
// Afterwards run node tests/test_levels.js and node tests/play_levels.js.
const M=require('../tests/common.js').logic();
const lerp=(a,b,t)=>a+(b-a)*Math.max(0,Math.min(1,t));
// a few levels are made by hand, to show something new as plainly as possible: a row of five coins, when only four can be had
const HAND={'1-4':{m:'4S 3.. 2.T. 1.... 0ooooo 1.T.. 0..... 1.V..'}};
// what goes into each level (see makeLevel): bigger, busier and trickier as a stage goes on
function params(s,l){
 const t=(l-1)/19,R=(a,b)=>Math.round(lerp(a,b,t));
 if(s===1){                                               // Nursery Slopes: coins, then gems from 7 and stars from 12
  const n=l<=2?4:l<=10?5:l<=17?6:7,rows=l===1?6:l<=3?7:l<=10?8:l<=17?9:10;
  return {n,rows,broad:.25+.25*t,ob:l===1?.07:l===2?.14:lerp(.16,.22,t),coins:l===1?3:l===2?4:R(5,9),gems:l<7?0:l<12?1:l<17?2:3,stars:l<12?0:1};
 }
 if(s===2){                                               // Big Jumps: one stream or railway, then two, with stars to jump over
  const n=l<=8?5:l<=16?6:7,rows=l<=2?7:l<=8?8:l<=16?9:10;
  const bands=l===1?['w']:l===2?['r']:l===3?['w']:l===4?[]:l<=8?[l%2?'r':'w']:l===9||l===13?['b']:l<=12?[l%2?'w':'r']:l<=16?['w','r']:l===17?['b','r']:['r','w'];
  return {n,rows,broad:.4,ob:l<=2?.1:lerp(.14,.2,t),coins:l===1?4:R(5,8),gems:l===1?0:l<8?1:l<15?2:3,stars:l<12?0:1,jumps:l<=3?1:l===4?1:l<=8?2:l===9?1:l<=14?2:3,bands,sky:l<=2?0:l<10?1:2};
 }
 if(s===3){                                               // Mind the Fuel: then with jumps from 8
  const n=l<=6?5:l<=14?6:7,rows=l===1?7:l<=6?8:l<=14?9:10;
  return {n,rows,broad:.45,ob:lerp(.1,.17,t),coins:R(6,10),gems:l<3?1:l<12?2:3,stars:l<6?0:1,spare:l===1?3:l<=6?4:l<=14?5:6,jumps:l<8?0:l<14?1:2,bands:l<8?[]:l<14?(l%2?['w']:[]):[l%2?'r':'w'],sky:l<8?0:1};
 }
 // Slippery Ice: then with jumps from 7 and fuel from 11
 const n=l<=6?5:l<=13?6:7,rows=l===1?7:l<=6?8:l<=13?9:10;
 return {n,rows,broad:.45,ob:lerp(.09,.15,t),coins:R(6,10),gems:l<3?1:l<12?2:3,stars:l<6?0:1,ice:l===1?2:l<5?3:l<13?4:5,spare:l<11?0:l<15?5:6,jumps:l<7?0:l<13?1:2,bands:l<7?[]:l<13?(l%2?['w']:[]):[l%2?'w':'r'],sky:l<7?0:1};
}
// the points a child in a hurry gets, always going for the nearest thing (but not driving into a dead end)
function hurried(L,S,r){
 let run=M.newRun(L);
 for(let g=0;g<40;g++){
  const st=M.runState(L,run),e=run[run.length-1];if(e.c===L.top)break;
  let q=[{c:e.c,d:e.d,s:st.flat,f:L.fuel?L.fuel-st.fuel:0,j:L.jumps-st.jumps,p:[]}],hit=[];const seen={};
  while(q.length&&!hit.length){const next=[];
   for(const a of q)for(const w of M.ways(L,a.c,a.d,a.j)){const s2=M.flatWay(w.d)?a.s+1:0;if(s2>=M.FLAT||(L.fuel&&a.f<1))continue;
    const b={c:w.c,d:w.d,s:s2,f:L.fuel?a.f-1:0,j:a.j-(w.over?1:0),p:a.p.concat([w])};if(S.from(b.c,b.d,b.s,b.f,b.j)<0)continue;
    const k=[b.c.i,b.d,b.s,b.j].join();if(seen[k])continue;seen[k]=1;if(M.worth(w))hit.push(b);else next.push(b)}
   q=next}
  if(!hit.length){run=run.concat(S.rest(run,a=>a[Math.floor(r()*a.length)]));break}
  run=run.concat(hit[Math.floor(r()*hit.length)].p);
 }
 return M.runState(L,run).points;
}
// how well a mountain suits a level (null: not at all)
function judge(rec,s,l,r){
 const L=M.readLevel(rec),S=M.solver(L),b=S.best();if(b<=0||M.outOfReach(L,S).length)return null;
 const share=b/L.total,rest=S.rest(M.newRun(L)),st=M.runState(L,M.newRun(L).concat(rest)),side=rest.filter(w=>M.flatWay(w.d)).length/rest.length;let q=0,g=0;
 for(let i=0;i<10;i++)g+=hurried(L,S,r);g/=10*b;
 q-=9*Math.abs(g-(s===1?lerp(.97,.72,(l-1)/19):lerp(.9,.66,(l-1)/19)));                                     // easy at first, then hurrying costs more
 q-=.35*Math.max(0,Math.log10(M.solver(L,{count:1}).count())-(l<6?1:.6));                                   // not too many best runs
 if(l>3){if(share>.93)q-=(share-.93)*20;if(share<.6)q-=(.6-share)*8}                                        // something has to be left behind, but not most of it
 if(side>.5)q-=(side-.5)*8;                                                                                 // going down should beat going sideways
 let k=0,fast=0;for(const w of rest){k=M.flatWay(w.d)?0:k+1;if(k===3)fast++}q+=.35*Math.min(3,fast);        // some long fast bits
 const trap=M.solver(L,{flat:99}).best()-b;if(l>4||s>1)q+=.35*Math.min(3,trap);                             // tempting to go too far sideways
 // whatever is new in the stage has to matter
 if(L.jumps){const less=M.solver(L,{jumps:L.jumps-1}).best();if(less>=b||st.jumps!==L.jumps)return null;q+=.15*Math.min(4,b-Math.max(0,less))}
 if(L.fuel){const more=M.solver(L,{fuel:0}).best();if(more<=b+(l>2?1:0))return null;q+=.12*Math.min(5,more-b);if(st.fuel<L.fuel-1)q-=1}
 if(L.cells.some(c=>c.ice)){const dry=M.solver(M.readLevel(Object.assign({},rec,{m:rec.m.replace(/i/g,'.')}))).best();if(dry<=b)return null;q+=.2*Math.min(4,dry-b)}
 if(M.ways(L,L.start,-1,0).length<2)q-=.6;
 const parts=[0,0,0];L.cells.forEach(c=>{if(c.it)parts[Math.min(2,Math.floor(c.y/L.rows*3))]++});if(Math.min(...parts)===0)q-=1.2;    // things to go for all the way up
 return {q,b};
}
function choose(s,l,tries){
 if(HAND[s+'-'+l]){const rec=Object.assign({},HAND[s+'-'+l]);rec.b=M.solver(M.readLevel(rec)).best();return rec}
 const p=params(s,l),r=M.rngOf(s*7919+l*104729+17);let top=null,q=-1e9;
 for(let i=0;i<tries;i++){const rec=M.makeLevel(r,p);if(!rec)continue;const j=judge(rec,s,l,r);if(j&&j.q>q){q=j.q;top=rec;top.b=j.b}}
 return top;
}
const [s,l,tries]=process.argv.slice(2).map(Number);
if(!(s>=1&&s<=4)){console.log('usage: node tools/pick_levels.js stage(1-4) [level] [tries]');process.exit(1)}
for(let k=l||1;k<=(l||20);k++){const r=choose(s,k,tries||9000);console.log(r?"  {m:'"+r.m+"'"+(r.j?',j:'+r.j:'')+(r.f?',f:'+r.f:'')+',b:'+r.b+'},':'  // level '+k+': none found, try more')}
