// Stage a static web root. Keep the original /examples/ URLs for bookmarked demos.
import {createHash} from 'node:crypto';
import {cp,mkdir,readdir,readFile,writeFile} from 'node:fs/promises';
const out=new URL('../site/',import.meta.url);
await mkdir(out,{recursive:true});
for (const name of ['examples','assets','dist','solid-design-kit.zip','LICENSE']) {
  await cp(new URL('../'+name,import.meta.url),new URL(name,out),{recursive:true});
}
await cp(new URL('../examples/',import.meta.url),out,{recursive:true});
await mkdir(new URL('scripts/',out),{recursive:true});
for (const file of ['planning-check.html','css-check.html','sticky-check.html','flow-probe.html','flow-probe.mjs']) {
  await cp(new URL(file,import.meta.url),new URL('scripts/'+file,out));
}

// Both URL layouts share the same cache entry until a bundle's contents change.
const versions = new Map();
const bundleLink = /href="\.\.\/(dist\/css\/[\w-]+\/[\w-]+\.css)"/g;
for (const name of await readdir(new URL('examples/', out))) {
  if (!name.endsWith('.html')) continue;
  const page = await readFile(new URL(name, out), 'utf8');
  for (const [, path] of page.matchAll(bundleLink)) {
    if (versions.has(path)) continue;
    const data = await readFile(new URL(path, out));
    versions.set(path, createHash('sha256').update(data).digest('hex').slice(0, 12));
  }
  const versioned = page.replace(bundleLink,
    (_, path) => 'href="../' + path + '?v=' + versions.get(path) + '"');
  for (const prefix of ['', 'examples/']) await writeFile(new URL(prefix + name, out), versioned);
}
