// Which levels are open. In the test version, all of them. In the main version, one at a time: finishing a level opens the next,
// finishing a stage opens the next stage, and holding "Pick a level" for 3 seconds opens everything. The two versions leave each
// other's progress and names alone, but names typed in on one are there the first time the other is opened.
// usage: node tests/test_opening.js
const {chrome,playwright,serve}=require('./common.js');
(async()=>{const srv=await serve(),b=await playwright().chromium.launch(chrome()),errs=[];let bad=0;
 const ok=(name,yes,more)=>{if(!yes){bad++;console.log('BAD',name,more===undefined?'':JSON.stringify(more).slice(0,400))}};
 // each version in its own tab of the same browser, as on one phone (127.0.0.1, so that no offline copy is kept)
 const visit=async(cx,dir)=>{const pg=await cx.newPage();pg.on('pageerror',e=>errs.push(String(e)));await pg.addInitScript(()=>{const t=window.setTimeout;window.setTimeout=(f,ms)=>t(f,ms===1000?1:ms)});      // the card after a level comes a second later: here, at once
 await pg.goto(`http://127.0.0.1:${srv.port}/${dir}/`);await pg.evaluate(()=>{if(!__ski.save.muted)document.getElementById('snd').click()});return pg};
 const phone=()=>b.newContext({viewport:{width:390,height:763}});
 // what the Levels screen shows, and what is kept on the device
 const levels=async pg=>{await pg.evaluate(()=>{document.getElementById('modal').classList.remove('on');document.getElementById('title').classList.add('on')});await pg.click('#pick');
  const r=await pg.evaluate(()=>({open:[...document.querySelectorAll('#lvlgrid .lb:not([disabled])')].map(b=>b.dataset.s+'-'+b.dataset.l),notes:[...document.querySelectorAll('#lvlgrid .lk')].map(p=>p.textContent),head:document.getElementById('lvh').textContent}));await pg.click('#lvclose');return r};
 const kept=pg=>pg.evaluate(()=>{const o={};for(let i=0;i<localStorage.length;i++)o[localStorage.key(i)]=localStorage.getItem(localStorage.key(i));return o});
 const only=(o,main)=>JSON.stringify(Object.keys(o).filter(k=>/^my-ski-run-main-/.test(k)===main).sort().map(k=>[k,o[k]]));
 // finishes the level that is showing, with the best run there is
 const finish=pg=>pg.evaluate(()=>{const G=__ski;G.setRun([G.run[0]].concat(G.SOL.rest(G.run.slice(0,1))));let t=0;while(G.park<1&&t++<9000)G.tick(1/60);G.startSki();t=0;while(G.mode!=='done'&&t++<9000)G.tick(1/60);return G.mode});
 const all=[];for(let s=1;s<=4;s++)for(let l=1;l<=20;l++)all.push(s+'-'+l);

 // the test version: everything is open
 const cx=await phone(),beta=await visit(cx,'beta');let r=await levels(beta);
 ok('the test version says so',/Test version/.test(await beta.innerText('#title')));ok('every level is open in the test version',all.every(k=>r.open.includes(k))&&r.open.includes('5-1')&&!r.notes.some(t=>/Finish/.test(t)),r);
 await beta.click('#namesb');await beta.fill('#nmMe','Ada');await beta.fill('#nmFr','Bo\nCy');await beta.click('[data-a=savenames]');
 await beta.evaluate(()=>__ski.loadLevel(3,7,true));ok('a level finished in the test version',await finish(beta)==='done');const was=only(await kept(beta),false);

 // the main version: only the first level, whatever was done in the test version
 const main=await visit(cx,'main');r=await levels(main);
 ok('the main version does not say it is a test',!/test/i.test(await main.innerText('body'))&&!/test/i.test(await main.title()));ok('names typed in on the test version are there',await main.innerText('#ttl')==='Ada\u2019s Ski Run',await main.innerText('#ttl'));
 ok('it starts with only the first level open',r.open.join()==='1-1',r.open);ok('and says how to open the rest',r.notes.join()===[1,2,3,4].map(s=>`Finish stage ${s} to open this one`).join(),r.notes);
 const at=()=>main.evaluate(()=>__ski.L.s+'-'+__ski.L.l),back=()=>main.evaluate(()=>document.getElementById('title').classList.remove('on'));await back();
 for(let i=0;i<80;i++){const l=i%20+1;if(await at()!==all[i]){ok('level '+all[i]+' comes next',false,await at());break}
  ok('finishing '+all[i],await finish(main)==='done');await main.waitForSelector('#modal.on [data-a=next]',{timeout:5000});ok('the card after '+all[i],/Stage complete/.test(await main.innerText('#mcard'))===(l===20));await main.click('[data-a=next]');
  const want=all.slice(0,i+2).concat(i===79?['5-1']:[]);r=await levels(main);ok('what is open after '+all[i],r.open.join()===want.join(),r.open.slice(-3));
  if(i===30){await main.reload();r=await levels(main);ok('the same after closing the game and coming back',r.open.join()===want.join(),r.open.slice(-3))}
  await back()}
 ok('Super Mix comes after stage 4',await at()==='5-1');ok('and is finished',await finish(main)==='done');await main.click('#modal.on [data-a=next]');r=await levels(main);ok('and goes on',r.open.slice(-2).join()==='5-1,5-2',r.open.slice(-3));
 const now=await kept(main);ok('the test version still has its own progress and names',only(now,false)===was);
 await main.click('#namesb');await main.fill('#nmMe','Di');await main.click('[data-a=savenames]');await beta.reload();ok('a name changed in one stays as it was in the other',await beta.innerText('#ttl')==='Ada\u2019s Ski Run');
 const mine=only(await kept(main),true);await beta.evaluate(()=>__ski.loadLevel(1,1,true));await finish(beta);ok('playing the test version leaves the main one alone',only(await kept(main),true)===mine);

 // holding "Pick a level", on a phone that has never had the game
 const cy=await phone(),two=await visit(cy,'main');await two.click('#pick');const q=await two.locator('#lvh').boundingBox(),hold=async ms=>{await two.mouse.move(q.x+q.width/2,q.y+q.height/2);await two.mouse.down();await two.waitForTimeout(ms);await two.mouse.up()},head=()=>two.innerText('#lvh'),n=()=>two.evaluate(()=>document.querySelectorAll('#lvlgrid .lb:not([disabled])').length);
 await hold(2000);await two.waitForTimeout(1500);ok('letting go after 2 seconds opens nothing',await n()===1&&await head()==='Pick a level',[await n(),await head()]);
 await hold(3300);ok('holding for 3 seconds opens everything',await n()>80&&await head()==='All levels open',[await n(),await head()]);
 await two.click('#lvclose');await two.reload();r=await levels(two);ok('and they stay open',all.every(k=>r.open.includes(k))&&r.open.includes('5-1')&&r.head==='Pick a level',r.head);
 await two.click('#pick');await two.click('[data-s="4"][data-l="20"]');ok('the last level can be played',await two.evaluate(()=>__ski.L.s+'-'+__ski.L.l)==='4-20'&&await finish(two)==='done');
 console.log('main: 81 levels opened one after another | bad',bad,'page errors',errs.length,errs[0]||'');await b.close();srv.close();process.exit(bad||errs.length?1:0)})();
