// shared by the tests: where the game is, its level code, its levels, the ES2015 parser, and a browser to play it in
const path=require('path'),fs=require('fs');
const ROOT=path.resolve(__dirname,'..');
// 'beta' (the default), 'main', or the path of any copy of the game
function game(a){return !a||a==='beta'||a==='main'?path.join(ROOT,a||'beta','index.html'):path.resolve(a)}
const need=(name,...also)=>{for(const n of [name].concat(also))try{return require(n)}catch(e){}throw new Error('npm install '+name)};
const parser=()=>need('acorn','/opt/node-tools/node_modules/acorn');
// the part of the game that knows the rules, finds best runs and makes mountains, on its own
function logic(file){
 const h=fs.readFileSync(game(file),'utf8'),code=h.split('//#LOGIC-START')[1].split('//#LOGIC-END')[0];
 const names=['readLevel','solver','ways','worth','runState','newRun','flatWay','outOfReach','makeLevel','mixLevel','rngOf','shuffle','at','opp','TILES','DX','DY','FLAT'];
 return new Function(code+'\n;return {'+names.join(',')+'}')();
}
// the levels as they are written in the game: {1:[{m,j,f,b}…],…}
function levels(file){const h=fs.readFileSync(game(file),'utf8'),a=h.indexOf('const LEVELS={'),b=h.indexOf('\n};\n',a);return new Function(h.slice(a,b+3)+'\nreturn LEVELS')()}
const chrome=()=>{const exe=process.env.CHROME||'/usr/bin/google-chrome';return Object.assign({args:['--disable-background-networking','--disable-component-update']},fs.existsSync(exe)?{executablePath:exe}:{})};
const playwright=()=>need('playwright','/opt/npm-tools/node_modules/playwright');
// a web server for the repository folder, for what a page opened straight from a file cannot do. stop() is like losing the internet
async function serve(){
 const TYPES={'.html':'text/html','.js':'text/javascript','.png':'image/png','.webmanifest':'application/manifest+json'};let up=true;
 const srv=require('http').createServer((q,r)=>{if(!up){q.socket.destroy();return}let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=path.join(ROOT,p);if(!f.startsWith(ROOT)||!fs.existsSync(f)){r.writeHead(404);r.end();return}r.writeHead(200,{'Content-Type':TYPES[path.extname(f)]||'text/plain'});r.end(fs.readFileSync(f))});
 await new Promise(k=>srv.listen(0,k));return {port:srv.address().port,stop(){up=false},close(){srv.close()}};
}
// opens the game with its own fresh storage; collects page errors and anything it asks the network for
async function open(o){
 o=Object.assign({w:390,h:763,dpr:1},o);
 const b=await playwright().chromium.launch(chrome()),cx=await b.newContext({viewport:{width:o.w,height:o.h},deviceScaleFactor:o.dpr}),pg=await cx.newPage(),errs=[],net=[];
 pg.on('pageerror',e=>errs.push(String(e.stack||e).slice(0,500)));
 pg.on('request',r=>{if(!/^(file|data|blob):/.test(r.url()))net.push(r.url())});
 await pg.goto('file://'+game(o.file));
 await pg.evaluate(()=>{document.getElementById('title').classList.remove('on');document.getElementById('snd').click()});      // straight to the mountain, with the sound off
 return {b,cx,pg,errs,net};
}
module.exports={ROOT,game,parser,logic,levels,chrome,playwright,serve,open,fs,path};
