// Every level, worked out a second way from its text alone. The game looks for the best run from the summit down; this goes from
// the valley up, trying every run there is, so the two agree only if both are right. For the 80 levels and the first 60 of Super Mix:
// the best score is right, there is a way to the top, everything on the mountain can be collected by some run, and the new thing
// in a stage matters (with one jump fewer, no fuel limit or no ice, the best score would be different).
// usage: node tests/test_levels.js [beta|main|path]
const {logic,levels}=require('./common.js');const G=logic(process.argv[2]),LV=levels(process.argv[2]);let bad=0,n=0,runs=0;
const PTS={o:1,g:3,s:5,t:5,k:5,W:5,Q:5},SOLID='TRMHwrtkWQ',KNOWN='SV.ogsiTRMHwrtkWQ',MOVES={L:[-2,0],R:[2,0],UL:[-1,-1],UR:[1,-1]},BACK={L:'R',R:'L'};
function check(rec,change){
 const J=change.jumps!==undefined?change.jumps:rec.j||0,F=change.fuel!==undefined?change.fuel:rec.f||0,g=new Map(),odd=[];let S=null,V=null;
 rec.m.split(' ').forEach((w,y)=>{const m=/^(\d+)(.+)$/.exec(w);let x=+m[1];for(let ch of m[2]){if(!KNOWN.includes(ch))odd.push('what is '+ch+'?');if(change.dry&&ch==='i')ch='.';g.set(x+','+y,ch);if(ch==='S'){if(S||y)odd.push('summit');S=x+','+y}if(ch==='V'){if(V)odd.push('two valleys');V=x+','+y}x+=2}});
 const last=Math.max(...[...g.keys()].map(k=>+k.split(',')[1]));if(!S||!V||+V.split(',')[1]!==last)odd.push('no summit or valley in the right place');
 // one hexagon at a time, keeping for each place (and way in, hexagons sideways, fuel and jumps left) the most points so far and how many runs lead there
 let now=new Map([[[V,'',0,F,J].join('|'),[0,1,[]]]]),best=-1,count=0;const from=new Map(),ends=new Set();
 while(now.size){const next=new Map();
  for(const [key,v] of now){const [p,d,r,f,j]=key.split('|'),[x,y]=p.split(',').map(Number);if(F&&+f<1)continue;
   for(const m in MOVES){if(BACK[d]===m||(g.get(p)==='i'&&m!==d))continue;const [dx,dy]=MOVES[m],a=(x+dx)+','+(y+dy);if(!g.has(a)||a===V)continue;const side=dy?0:+r+1;if(side>=4)continue;
    let to=a,pts=PTS[g.get(a)]||0,j2=+j,got=[a];
    if(SOLID.includes(g.get(a))){if(!dy||j2<1)continue;to=(x+2*dx)+','+(y+2*dy);if(!g.has(to)||SOLID.includes(g.get(to))||to===S)continue;pts+=PTS[g.get(to)]||0;j2--;got=[a,to]}
    const k=[to,m,side,F?+f-1:0,j2].join('|');if(!from.has(k))from.set(k,[]);from.get(k).push([key,got]);
    if(to===S){best=Math.max(best,v[0]+pts);count+=v[1];ends.add(k);continue}
    const o=next.get(k);if(!o)next.set(k,[v[0]+pts,v[1]]);else{o[0]=Math.max(o[0],v[0]+pts);o[1]+=v[1]}}}
  now=next}
 // back down from the summit: everything on a run that gets there can be collected
 const can=new Set(),seen=new Set(ends),todo=[...ends];while(todo.length){for(const [k,got] of from.get(todo.pop())||[]){got.forEach(c=>can.add(c));if(!seen.has(k)){seen.add(k);todo.push(k)}}}
 return {best,count,odd,lost:[...g].filter(([k,ch])=>PTS[ch]&&!can.has(k)).map(([k,ch])=>ch+' at '+k)};
}
const one=(name,rec,staged)=>{n++;const say=[],r=check(rec,{});runs+=r.count;say.push(...r.odd);
 if(r.best!==rec.b)say.push('the best is '+r.best+', not '+rec.b);if(G.solver(G.readLevel(rec)).best()!==r.best)say.push('the game works out '+G.solver(G.readLevel(rec)).best());
 if(r.best<1)say.push('no way up, or nothing to collect');if(r.lost.length)say.push('nobody can collect: '+r.lost.join(', '));
 if(staged){if(rec.j&&check(rec,{jumps:rec.j-1}).best>=rec.b)say.push('it has a jump to spare');if(rec.f&&check(rec,{fuel:0}).best<=rec.b)say.push('the fuel makes no difference');if(rec.m.includes('i')&&check(rec,{dry:true}).best<=rec.b)say.push('the ice makes no difference')}
 if(say.length){bad++;console.log(name,say.join('; '))}};
for(const s in LV){if(LV[s].length!==20){bad++;console.log('stage',s,'has',LV[s].length,'levels')}LV[s].forEach((r,i)=>one('stage '+s+' level '+(i+1),r,true))}
for(let l=1;l<=60;l++){const a=G.mixLevel(l);one('Super Mix '+l,a);if(JSON.stringify(G.mixLevel(l))!==JSON.stringify(a)){bad++;console.log('Super Mix',l,'is not the same every time')}}
console.log('levels',n,'runs tried',Math.round(runs).toLocaleString('en-GB'),'bad',bad);process.exit(bad?1:0);
