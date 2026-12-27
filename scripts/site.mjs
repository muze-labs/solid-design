// Stage a static web root. Keep the original /examples/ URLs for bookmarked demos.
import {cp,mkdir} from 'node:fs/promises';
const out=new URL('../site/',import.meta.url);
await mkdir(out,{recursive:true});
for (const name of ['examples','assets','dist','solid-design-kit.zip','LICENSE']) {
  await cp(new URL('../'+name,import.meta.url),new URL(name,out),{recursive:true});
}
await cp(new URL('../examples/',import.meta.url),out,{recursive:true});
await mkdir(new URL('scripts/',out),{recursive:true});
for (const file of ['sticky-check.html','flow-probe.html','flow-probe.mjs']) {
  await cp(new URL(file,import.meta.url),new URL('scripts/'+file,out));
}
