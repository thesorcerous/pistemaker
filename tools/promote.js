// Makes the main version from the test version: reads beta/index.html and writes main/index.html, with levels that open one at a
// time, the main version's own saved progress and names, its own name under the icon, and no "Test version" label.
// It changes nothing else. The icons, manifest.webmanifest and sw.js in main/ are the main version's own, and stay as they are.
// usage: node tools/promote.js     (test beta first; afterwards run the tests on main)
const path=require('path'),fs=require('fs'),ROOT=path.resolve(__dirname,'..');
let h=fs.readFileSync(path.join(ROOT,'beta','index.html'),'utf8');
const stop=why=>{console.log('promote: '+why+'. main/index.html has not been changed.');process.exit(1)};
const swap=(from,to)=>{const n=h.split(from).length-1;if(n!==1)stop('expected exactly one of '+from+', and found '+n);h=h.split(from).join(to)};
swap('const TESTING=true;','const TESTING=false;');
swap('<meta name="apple-mobile-web-app-title" content="Ski Test">','<meta name="apple-mobile-web-app-title" content="Ski Run">');
swap('<p class="tag">Test version</p>','');
for(const w of ['Ski Test','Test version'])if(h.includes(w))stop('"'+w+'" is still in it');
fs.mkdirSync(path.join(ROOT,'main'),{recursive:true});
fs.writeFileSync(path.join(ROOT,'main','index.html'),h);
console.log('main/index.html made from beta/index.html');
