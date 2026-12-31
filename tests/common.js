// shared by the tests: where the game is, its level code, its levels, the ES2015 parser, and a browser to play it in
const path=require('path'),fs=require('fs');
const ROOT=path.resolve(__dirname,'..');
// 'beta' (the default), 'main', or the path of any copy of the game
function game(a){return !a||a==='beta'?path.join(ROOT,'beta','index.html'):a==='main'?path.join(ROOT,'index.html'):path.resolve(a)}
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
module.exports={ROOT,game,parser,logic,levels,chrome,playwright,open,fs,path};
