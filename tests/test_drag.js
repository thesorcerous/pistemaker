// Driving the piste basher with a finger: strokes up, across and along a slant, steady, shaky and quick; taking the run back;
// tapping instead of dragging; jumps, ice and fuel; and the messages, keys, GO, STOP, stars, Next and carrying on after a reload.
// Straight up matters most: the hexagons have a point at the top, so the finger runs along the line between two of them.
// usage: node tests/test_drag.js [beta|main|path]
const {open}=require('./common.js');
(async()=>{const {b,pg,errs}=await open({file:process.argv[2]});let bad=0,seed=11;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647-.5};
 const ok=(name,yes,more)=>{if(!yes){bad++;console.log('BAD',name,more===undefined?'':JSON.stringify(more))}},G=(f,a)=>pg.evaluate(f,a);
 // an empty mountain five hexagons wide, to draw on
 const empty=()=>G(()=>{const S=window.__ski;S.save.run=null;S.loadLevel(1,8,true);for(const c of S.L.cells)Object.assign(c,{ob:null,it:0,ice:false});const r=document.getElementById('cv').getBoundingClientRect(),o={};for(const c of S.L.cells)o[c.x+','+c.y]=[r.left+S.X(c.x),r.top+S.Y(c.y)];return {o,cs:S.cs,start:[S.L.start.x,S.L.start.y],top:[S.L.top.x,0],rows:S.L.rows}});
 const steps=()=>G(()=>window.__ski.run.map(w=>[w.c.x,w.c.y,w.over?1:0])),where=async(x,y)=>{const p=await G(([x,y])=>{const r=document.getElementById('cv').getBoundingClientRect();return[r.left+__ski.X(x),r.top+__ski.Y(y)]},[x,y]);return p};
 const stroke=async(P,step,shake)=>{await pg.mouse.move(P[0][0],P[0][1]);await pg.mouse.down();for(let k=1;k<P.length;k++){const a=P[k-1],q=P[k],n=Math.max(1,Math.round(Math.hypot(q[0]-a[0],q[1]-a[1])/step));for(let i=1;i<=n;i++)await pg.mouse.move(a[0]+(q[0]-a[0])*i/n+rnd()*2*shake,a[1]+(q[1]-a[1])*i/n+rnd()*2*shake)}await pg.mouse.up()};
 let e=await empty();const [vx,vy]=e.start,away0=vx>4?-1:1;
 for(const [how,step,shake] of [['steady',8,0],['shaky',8,.12],['very shaky',8,.18],['quick',60,.05],['one flick',900,0]]){let a=0,c=0,d=0;const N=12,away=away0;
  for(let k=0;k<N;k++){await empty();const q=rnd()*.4*e.cs,P=e.o[vx+','+vy],T=e.o[vx+','+(vy-4)];await stroke([[P[0]+q,P[1]],[T[0]+q,T[1]]],step,shake*e.cs);let r=await steps();if(r.length===5&&r[4][0]===vx&&r[4][1]===vy-4)a++;
   await empty();const S=e.o[(vx+away*4)+','+vy];await stroke([[P[0],P[1]+q],[S[0],S[1]+q]],step,shake*e.cs);r=await steps();if(r.length===3&&r[2][1]===vy)c++;
   await empty();const D=e.o[(vx+away*3)+','+(vy-3)];await stroke([P,D],step,shake*e.cs);r=await steps();if(r.length===4&&r[3][1]===vy-3)d++}
  console.log(how+': straight up',a+'/'+N,'across',c+'/'+N,'along a slant',d+'/'+N);if(a<N*.9||c<N*.9||d<N*.9)bad++}
 // taking the run back
 e=await empty();const line=[];for(let i=0;i<6;i++)line.push(e.o[(vx+(i%2))+','+(vy-i)]||e.o[(vx-(i%2))+','+(vy-i)]);
 await stroke(line,8,0);ok('six hexagons up',(await steps()).length===6,await steps());
 await stroke(line.slice(2).reverse(),8,0);ok('dragging back down takes the run back',(await steps()).length===3,await steps());
 await stroke(line.slice(2),8,0);const full=await steps();await stroke(line.slice(1,4),8,0);ok('sliding along the run changes nothing',JSON.stringify(await steps())===JSON.stringify(full));
 await pg.mouse.click(line[1][0],line[1][1]);ok('a tap on the run backs up to there',(await steps()).length===2,await steps());
 // starting again from the bottom while the old run is still there
 for(const [how,step,shake] of [['steady',8,0],['shaky',8,.12],['quick',60,.05]]){let a=0,same=0;for(let k=0;k<12;k++){e=await empty();const D=e.o[(vx+away0*3)+','+(vy-3)];await stroke([e.o[vx+','+vy],D],8,0);const old=JSON.stringify(await steps()),q=rnd()*.4*e.cs,P=e.o[vx+','+vy],T=e.o[vx+','+(vy-4)];
   await stroke([[P[0],P[1]],D],step,shake*e.cs);if(JSON.stringify(await steps())===old)same++;
   await stroke([[P[0]+q,P[1]],[T[0]+q,T[1]]],step,shake*e.cs);const r=await steps();if(r.length===5&&r[4][0]===vx&&r[4][1]===vy-4)a++}
  console.log(how+': a new way from the bottom',a+'/12','sliding along the old one leaves it alone',same+'/12');if(a<11||same<11)bad++}
 e=await empty();await stroke(line,8,0);await pg.mouse.click(line[1][0],line[1][1]);
 // tapping
 await pg.mouse.click(...e.o[e.top.join()]);ok('a tap on the hut drives all the way',await G(()=>__ski.st.done&&__ski.st.worst<4));
 await pg.click('#clear');ok('the bin clears it',(await steps()).length===1);
 // a jump, by dragging right over the stream; and by tapping the other side
 const jump=await G(()=>{const S=__ski;S.loadLevel(2,1,true);const w=[S.run[0]].concat(S.SOL.rest(S.run)),k=w.findIndex(q=>q.over);return w.slice(0,k+1).map(q=>[q.c.x,q.c.y])});
 await stroke(await Promise.all(jump.map(q=>where(...q))),8,0);ok('dragging over the stream builds a jump',(await steps()).pop()[2]===1,await steps());ok('and uses one up',await G(()=>__ski.st.jumps===1));
 await pg.click('#clear');for(const q of jump)await pg.mouse.click(...await where(...q));ok('so does tapping the other side',(await steps()).pop()[2]===1);
 // ice: straight on, or not at all
 const ice=await G(()=>{const S=__ski;S.loadLevel(4,1,true);for(const c of S.L.cells)Object.assign(c,{ob:null,it:0,ice:c.y===S.L.rows-2});const e=S.run[0].c,w=S.ways(S.L,e,-1,0).find(q=>q.d===0||q.d===5),on=S.ways(S.L,w.c,w.d,0);return {n:on.length,same:on.every(q=>q.d===w.d)}});ok('nobody turns on ice',ice.n===1&&ice.same,ice);
 // fuel
 await G(()=>{const S=__ski;S.loadLevel(3,4,true);let g=0;while(S.st.fuel<S.L.fuel&&!S.st.done&&g++<60){const e=S.run[S.run.length-1],w=S.ways(S.L,e.c,e.d,0).filter(q=>q.c!==S.L.top);if(!w.length)break;const side=w.find(q=>q.d===1||q.d===4);S.setRun(S.run.concat([side&&S.st.flat<3?side:w[w.length-1]]))}});
 const dry=await G(()=>[__ski.st.fuel,__ski.L.fuel]);ok('no more hexagons than there is fuel for',dry[0]<=dry[1],dry);
 // messages
 const says=async()=>pg.textContent('#toast');await G(()=>{__ski.loadLevel(1,3,true)});const tree=await G(()=>{const c=__ski.L.cells.find(c=>c.ob);return[c.x,c.y]});await pg.mouse.click(...await where(...tree));ok('a tap on a tree says so',/in the way/.test(await says()),await says());
 await pg.click('#go');ok('GO before the run is done says what to do',/up to the hut/.test(await says()),await says());
 // GO, STOP, the card, stars and Next
 await G(()=>{__ski.loadLevel(1,2,true);for(let i=0;i<30;i++)__ski.help();while(__ski.park<1)__ski.tick(1/60)});await pg.click('#go');await pg.waitForTimeout(1300);await pg.click('#go');ok('STOP goes back to the run',await G(()=>__ski.mode==='edit'&&__ski.st.done));
 await pg.click('#go');await pg.waitForFunction(()=>__ski.mode==='done',null,{timeout:30000});await pg.waitForSelector('[data-a=next]',{timeout:5000});ok('five stars for the best run',await G(()=>__ski.save.stars['1-2']===5));await pg.click('[data-a=next]');ok('Next goes to the next level',await G(()=>__ski.L.l===3&&__ski.mode==='edit'));
 // keys, and carrying on after a reload
 for(const k of ['ArrowUp','ArrowUp','ArrowUp','ArrowDown'])await pg.keyboard.press(k);const was=JSON.stringify(await steps());ok('the arrow keys drive it',JSON.parse(was).length===3,was);
 await pg.reload();await pg.waitForTimeout(300);ok('a reload carries on from the same run',JSON.stringify(await steps())===was&&await G(()=>__ski.L.l===3),await steps());
 console.log('bad',bad,'page errors',errs.length,errs[0]||'');await b.close();process.exit(bad||errs.length?1:0)})();
