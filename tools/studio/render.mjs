// Renderiza escenas del estudio Three.js a PNG. Uso: node tools/studio/render.mjs <carpeta> "nombre|scene=...&w=...&h=...&bg=..."
import { chromium } from 'playwright';
const [,, outDir, ...jobs] = process.argv;
const b = await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
for (const job of jobs) {
  const [name, qs] = job.split('|');
  const params = new URLSearchParams(qs); const w=+(params.get('w')||1200), h=+(params.get('h')||1500);
  const p = await b.newPage({viewport:{width:w,height:h}});
  const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
  const t=Date.now();
  await p.goto((process.env.STUDIO_URL || 'http://127.0.0.1:8099/tools/studio/index.html') + '?' + qs);
  try { await p.waitForFunction(()=>window.__done, null, {timeout:240000}); } catch(e){ errs.push('timeout'); }
  await p.locator('canvas').screenshot({path:`${outDir}/${name}.png`});
  console.log(name, (Date.now()-t)+'ms', errs.join(' | '));
  await p.close();
}
await b.close();
