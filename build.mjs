/* joins src/ into one index.html that runs on its own (three.js comes from the CDN, as in Walled City Brawl) */
import {readFileSync as R,writeFileSync as W,readdirSync as D} from 'node:fs';
const f=n=>R(new URL('./src/'+n,import.meta.url),'utf8'),font=R(new URL('./src/lilita.woff',import.meta.url)).toString('base64');
const js=D(new URL('./src/',import.meta.url)).filter(n=>/^\d\d.*\.js$/.test(n)).sort();
try{new Function(js.map(f).join('\n;\n'))}catch(e){console.error('SCRIPT ERROR: '+e.message);process.exit(1)}/* all scripts share one scope: catches a name used twice */
let h=f('page.html').replace('/*CSS*/',()=>f('style.css').replace('LILITA',()=>font));
h=h.replace('<!--JS-->',()=>js.map(n=>'<script>\n/* ===== '+n+' ===== */\n'+f(n)+'\n</script>').join('\n'));
W(new URL('./index.html',import.meta.url),h);
console.log('index.html',(h.length/1024).toFixed(0)+' KB from',js.length,'scripts');
