// The installed game: it opens with no internet after one visit, and clears only its own old saved copies.
// usage: node tests/pwa_test.js [beta|main]
const {ROOT,path,fs,chrome,playwright,serve}=require('./common.js');
(async()=>{const dir=process.argv[2]||'beta',other=dir==='beta'?'main':'beta',srv=await serve(),url=`http://localhost:${srv.port}/${dir}/`;
 const b=await playwright().chromium.launch(chrome()),pg=await b.newPage(),errs=[];pg.on('pageerror',e=>errs.push(String(e)));
 // the files that make it installable are all there, and the icons are the sizes they say
 const m=JSON.parse(fs.readFileSync(path.join(ROOT,dir,'manifest.webmanifest'),'utf8')),size=f=>{const d=fs.readFileSync(path.join(ROOT,dir,f));return d.readUInt32BE(16)+'x'+d.readUInt32BE(20)},icons=m.icons.every(i=>size(i.src)===i.sizes)&&size('apple-touch-icon.png')==='180x180';
 // before the game is ever opened: saved copies of the other games and of the other version, and an old one of this version's.
 // Once it is open, only the old one may go
 const keep=['railway-main-v1','hextrain-beta-v1',`pistemaker-${other}-v1`],old=`pistemaker-${dir}-v0`,copies=()=>pg.evaluate(()=>caches.keys());
 await pg.goto(url+'icon-192.png');await pg.evaluate(async all=>{for(const k of all)await (await caches.open(k)).put('/x',new Response('x'))},keep.concat(old));
 await pg.goto(url);await pg.evaluate(()=>navigator.serviceWorker.ready.then(()=>1));let kept=await copies();for(let i=0;i<50&&kept.includes(old);i++){await pg.waitForTimeout(100);kept=await copies()}
 srv.stop();const plays=async()=>pg.evaluate(()=>!!(window.__ski&&window.__ski.L));await pg.goto(url);await pg.waitForTimeout(500);const one=await plays();await pg.goto(url+'?a=1');const two=await plays();
 const ok=icons&&one&&two&&keep.every(k=>kept.includes(k))&&!kept.includes(old)&&!errs.length;
 console.log('icons',icons,'| opens with no internet:',one,two,'| saved copies left:',kept.join(' '),'| page errors',errs.length);console.log(ok?'ok':'BAD');await b.close();srv.close();process.exit(ok?0:1)})();
