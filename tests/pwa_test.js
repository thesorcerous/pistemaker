// The installed game: it opens with no internet after one visit, and clears only its own old saved copies.
// usage: node tests/pwa_test.js [folder, default beta]
const {ROOT,path,fs,chrome,playwright}=require('./common.js');const http=require('http');
const TYPES={'.html':'text/html','.js':'text/javascript','.png':'image/png','.webmanifest':'application/manifest+json'};
(async()=>{const dir=process.argv[2]||'beta';let up=true;
 const srv=http.createServer((q,r)=>{if(!up){q.socket.destroy();return}let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=path.join(ROOT,p);if(!f.startsWith(ROOT)||!fs.existsSync(f)){r.writeHead(404);r.end();return}r.writeHead(200,{'Content-Type':TYPES[path.extname(f)]||'text/plain'});r.end(fs.readFileSync(f))});
 await new Promise(k=>srv.listen(0,k));const url=`http://localhost:${srv.address().port}/${dir}/`;
 const b=await playwright().chromium.launch(chrome()),pg=await b.newPage(),errs=[];pg.on('pageerror',e=>errs.push(String(e)));
 // the files that make it installable are all there, and the icons are the sizes they say
 const m=JSON.parse(fs.readFileSync(path.join(ROOT,dir,'manifest.webmanifest'),'utf8')),size=f=>{const d=fs.readFileSync(path.join(ROOT,dir,f));return d.readUInt32BE(16)+'x'+d.readUInt32BE(20)},icons=m.icons.every(i=>size(i.src)===i.sizes)&&size('apple-touch-icon.png')==='180x180';
 await pg.goto(url);
 // the other games' saved copies, and an old one of this game's: only the old one may go
 await pg.evaluate(async()=>{for(const k of ['railway-main-v1','hextrain-beta-v1','pistemaker-beta-v0'])await (await caches.open(k)).put('/x',new Response('x'));const r=await navigator.serviceWorker.getRegistration();if(r)await r.unregister();await navigator.serviceWorker.register('sw.js');await navigator.serviceWorker.ready});
 await pg.waitForTimeout(800);const kept=await pg.evaluate(()=>caches.keys());
 up=false;const plays=async()=>pg.evaluate(()=>!!(window.__ski&&window.__ski.L));await pg.goto(url);await pg.waitForTimeout(500);const one=await plays();await pg.goto(url+'?a=1');const two=await plays();
 const ok=icons&&one&&two&&kept.includes('railway-main-v1')&&kept.includes('hextrain-beta-v1')&&!kept.includes('pistemaker-beta-v0')&&!errs.length;
 console.log('icons',icons,'| opens with no internet:',one,two,'| saved copies left:',kept.join(' '),'| page errors',errs.length);console.log(ok?'ok':'BAD');await b.close();srv.close();process.exit(ok?0:1)})();
