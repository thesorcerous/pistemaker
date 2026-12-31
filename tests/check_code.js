// The code is plain ES2015, for older iPhones and iPads (no ?. or ??, no object spread); every name it uses exists; it asks
// the network for nothing; it only saves under this game's own names (it may read the names typed in on the cable car game or
// My Railway); and it draws no dashed lines, which Safari shows as solid ones along a curve.
// usage: node tests/check_code.js [beta|main|path]
const {game,parser,fs}=require('./common.js');const acorn=parser(),file=game(process.argv[2]),h=fs.readFileSync(file,'utf8');let bad=0;
const fail=(...a)=>{bad++;console.log(...a)};
const OK=new Set('window document localStorage Math Object Array Map Set JSON Date String Number Boolean parseInt parseFloat isNaN Infinity undefined navigator location performance requestAnimationFrame setTimeout clearTimeout getComputedStyle matchMedia addEventListener SpeechSynthesisUtterance speechSynthesis ResizeObserver Promise Error console arguments NaN Int16Array Float64Array Uint8Array'.split(' '));
for(const m of h.matchAll(/<script>([\s\S]*?)<\/script>/g)){
 const off=h.slice(0,m.index).split('\n').length-1;let ast;
 try{ast=acorn.parse(m[1],{ecmaVersion:2015,locations:true})}catch(e){fail('not ES2015: line',off+(e.loc?e.loc.line:0),e.message);continue}
 const defs=new Set(),used=new Map();
 const decl=p=>{if(!p)return;if(p.type==='Identifier')defs.add(p.name);else if(p.type==='ObjectPattern')p.properties.forEach(q=>decl(q.value));else if(p.type==='ArrayPattern')p.elements.forEach(decl);else if(p.type==='AssignmentPattern')decl(p.left);else if(p.type==='RestElement')decl(p.argument)};
 const walk=(n,par,key)=>{if(!n||typeof n!=='object')return;if(Array.isArray(n)){n.forEach(x=>walk(x,par,key));return}if(!n.type)return;
  if(n.type==='VariableDeclarator')decl(n.id);
  if(/Function/.test(n.type)){if(n.id)decl(n.id);n.params.forEach(decl)}
  if(n.type==='CatchClause')decl(n.param);
  if(n.type==='Identifier'&&!(par&&((par.type==='MemberExpression'&&key==='property'&&!par.computed)||(par.type==='Property'&&key==='key'&&!par.computed)))&&!used.has(n.name))used.set(n.name,n.loc.start.line+off);
  for(const k in n)if(k!=='loc'&&n[k]&&typeof n[k]==='object')walk(n[k],n,k)};
 walk(ast,null,null);
 for(const [n,l] of used)if(!defs.has(n)&&!OK.has(n))fail('no such name:',n,'line',l);
}
for(const w of ['fetch(','XMLHttpRequest','sendBeacon','WebSocket','EventSource','import(','@import','src="http','href="http','url(http'])if(h.includes(w))fail('uses the network?',w);
const saved=[...new Set([...h.matchAll(/localStorage\.(?:setItem|removeItem)\((\w+)/g)].map(m=>m[1]))];if(saved.some(k=>k!=='SAVE_KEY'&&k!=='NAMES_KEY')||/localStorage\.clear/.test(h))fail('saves under another name:',saved);
if(h.includes('setLineDash'))fail('dashed lines');
console.log(file,bad?'bad '+bad:'ok: ES2015, every name exists, no network, saves only its own things, no dashed lines');process.exit(bad?1:0);
