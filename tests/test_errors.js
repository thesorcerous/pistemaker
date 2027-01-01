// The red box that says something went wrong. A mistake in the game shows it, with the line, and a tap closes it. An error from
// outside the game (Safari itself, or an extension in the browser) has no line number, does no harm and shows nothing. If the game
// cannot start, it says so.
// usage: node tests/test_errors.js [beta|main]
const {chrome,playwright,serve}=require('./common.js');
(async()=>{const dir=process.argv[2]||'beta',srv=await serve(),b=await playwright().chromium.launch(chrome());let bad=0;
 const ok=(name,yes,more)=>{if(!yes){bad++;console.log('BAD',name,more===undefined?'':JSON.stringify(more).slice(0,300))}};
 // opens the game, changed first if need be, and lists the boxes on it
 const visit=async change=>{const pg=await b.newPage({viewport:{width:390,height:763}});await pg.addInitScript(()=>{window.told=[];addEventListener('error',e=>told.push([e.message,e.lineno]))});
  if(change)await pg.route('**/'+dir+'/',async r=>{const a=await r.fetch();await r.fulfill({response:a,body:change(await a.text())})});
  await pg.goto(`http://127.0.0.1:${srv.port}/${dir}/`);return pg};
 const boxes=pg=>pg.evaluate(()=>[...document.querySelectorAll('body>div')].map(d=>d.textContent).filter(t=>/Please send a photo/.test(t)));

 // from outside: a script from another website with a mistake in it. The browser says only "Script error.", with no line
 let pg=await visit();await pg.route('**/outside.js',r=>r.fulfill({contentType:'text/javascript',body:'nosuchthing()'}));await pg.addScriptTag({url:'http://elsewhere.test/outside.js'});await pg.waitForTimeout(3000);
 const told=await pg.evaluate(()=>told);ok('the error from outside reached the page',told.length===1&&told[0][0]==='Script error.'&&told[0][1]===0,told);ok('and no box is shown for it',(await boxes(pg)).length===0,await boxes(pg));
 await pg.click('#play');ok('the game plays on',await pg.evaluate(()=>__ski.mode==='edit'&&!document.getElementById('title').classList.contains('on')));

 // from the game: a mistake in its own code, a moment after it starts
 pg=await visit(h=>h.replace('</body>','<script>\nsetTimeout(function(){nosuchthing()},50)</script></body>'));await pg.waitForTimeout(400);let t=await boxes(pg);
 ok('a mistake in the game shows a box with its line',t.length===1&&/^Error: .*nosuchthing.*\(line [1-9]\d+/.test(t[0]),t);await pg.click('text=Please send a photo');ok('a tap closes it',(await boxes(pg)).length===0);await pg.click('#pick');ok('and the buttons under it work',await pg.isVisible('#lvlgrid'));

 // a game that cannot start, with and without an error to show
 pg=await visit(h=>h.replace('const S3=Math.sqrt(3)','nosuchthing();const S3=Math.sqrt(3)'));await pg.waitForTimeout(3000);t=await boxes(pg);ok('a mistake that stops the game is shown, once',t.length===1&&/^Error: /.test(t[0]),t);
 pg=await visit(h=>h.replace("(function(){\n'use strict';","(function(){\n'use strict';return;"));await pg.waitForTimeout(3000);t=await boxes(pg);ok('a game that does not start says so',t.length===1&&/^The game did not start/.test(t[0]),t);
 console.log(bad?'bad '+bad:'ok: only mistakes in the game are shown, and a tap closes the box');await b.close();srv.close();process.exit(bad?1:0)})();
