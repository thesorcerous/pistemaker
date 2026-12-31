// A robot plays every level in a browser, the way a person would: it drags the piste basher along a best run, over the things that
// need a jump, presses GO, and watches the skier down. They must get to the bottom with the most points there are. Then it makes
// runs at random: one that goes sideways for four hexagons must stop there, and any other must get down with what it promised.
// usage: node tests/play_levels.js [beta|main|path] [stages, default all] [first-last level] [width height] [how shaky the finger is, 0 to .15]
const {open}=require('./common.js');
(async()=>{
 const A=process.argv.slice(2),stages=(A[1]||'1,2,3,4,5').split(',').map(Number),rg=(A[2]||'').split('-').map(Number),shaky=+A[5]||0;
 const {b,pg,errs,net}=await open({file:A[0],w:+A[3]||390,h:+A[4]||763});let bad=0,n=0,made=0,stopped=0,seed=7;const t0=Date.now(),times=[],rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647-.5},fail=(...a)=>{bad++;console.log(...a)};
 for(const s of stages)for(let l=rg[0]||1;l<=(rg[1]||(s===5?30:20));l++){n++;
  const way=await pg.evaluate(([s,l])=>{const G=window.__ski;G.loadLevel(s,l,true);const r=document.getElementById('cv').getBoundingClientRect();return [G.run[0]].concat(G.SOL.rest(G.run)).map(w=>[r.left+G.X(w.c.x),r.top+G.Y(w.c.y),G.cs])},[s,l]);
  await pg.mouse.move(way[0][0],way[0][1]);await pg.mouse.down();
  for(let k=1;k<way.length;k++)for(let i=1;i<=5;i++){const a=way[k-1],q=way[k],j=2*shaky*a[2];await pg.mouse.move(a[0]+(q[0]-a[0])*i/5+rnd()*j,a[1]+(q[1]-a[1])*i/5+rnd()*j)}
  await pg.mouse.up();
  const res=await pg.evaluate(()=>{const G=window.__ski,out=[],top=G.L.best;
   if(!G.st.done)return ['the run stops short of the summit'];if(G.st.points!==top)out.push('dragged a run worth '+G.st.points+', not '+top);
   let t=0;while(G.park<1&&t<60){G.tick(1/60);t+=1/60}if(G.park<1)out.push('the piste basher never got there');
   document.getElementById('go').click();const say=G.st.points;for(t=0;t<60&&G.mode!=='done'&&G.mode!=='stuck';t+=1/60)G.tick(1/60);
   if(G.mode!=='done')out.push('the skier '+(G.mode==='stuck'?'stopped':'never got down'));else if(G.sk.points!==say)out.push('skied for '+G.sk.points+' points, not '+say);
   document.getElementById('modal').classList.remove('on');G.stopSki();return [out.join('; '),t]});
  if(res[0])fail('stage',s,'level',l,res[0]);if(res[1])times.push(res[1]);
  // four runs at random, going any way that is open
  const odd=await pg.evaluate(([s,l])=>{const G=window.__ski,out=[];let q=s*1009+l,made=0,stopped=0;const R=()=>{q=(q*16807)%2147483647;return q/2147483647},free=G.solver(G.L,{flat:99,fuel:0});
   for(let k=0;k<4;k++){const rest=free.rest(G.run.slice(0,1),a=>a[Math.floor(R()*a.length)]);if(!rest)continue;const run=G.run.slice(0,1).concat(rest),st=G.runState(G.L,run);if(G.L.fuel&&st.fuel>G.L.fuel)continue;
    G.setRun(run);let t=0;while(G.park<1&&t++<4000)G.tick(1/60);G.startSki();t=0;while(G.mode!=='done'&&G.mode!=='stuck'&&t++<4000)G.tick(1/60);made++;
    if(st.worst>=4){stopped++;let c=0,i=run.length-1;for(;i>0;i--){c=run[i].d===1||run[i].d===4?c+1:0;if(c===4)break}
     if(G.mode!=='stuck')out.push('a run that is too flat got down');else if(Math.hypot(G.sk.x-G.X(run[i-1].c.x),G.sk.y-G.Y(run[i-1].c.y))>G.cs*.6)out.push('stopped in the wrong place')}
    else if(G.mode!=='done')out.push('a good run did not get down');else if(G.sk.points!==st.points)out.push('a run worth '+st.points+' gave '+G.sk.points);
    document.getElementById('modal').classList.remove('on');G.stopSki();G.setRun(G.run.slice(0,1))}
   return {out,made,stopped}},[s,l]);
  made+=odd.made;stopped+=odd.stopped;if(odd.out.length)fail('stage',s,'level',l,odd.out.join('; '));
 }
 console.log('levels played',n,'| random runs',made+',','stopped for being too flat',stopped,'| skiing takes',Math.min(...times).toFixed(1),'to',Math.max(...times).toFixed(1),'s | bad',bad,'page errors',errs.length,errs[0]||'','network requests',net.length,'|',Math.round((Date.now()-t0)/1000)+' s');
 await b.close();process.exit(bad||errs.length||net.length?1:0)})();
