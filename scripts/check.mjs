import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {unzipSync} from 'fflate';
import {css} from '../dist/workbench.mjs';

const read = path => readFileSync(path,'utf8');
const baseline=JSON.parse(read('scripts/baseline.json'));
const styles=read('dist/workbench.css');
assert.equal(styles,Object.values(css).join('\n'));
const present=new Set([...styles.matchAll(/\.(solid-[\w-]+)/g)].map(m=>m[1]));
assert.deepEqual(baseline.classes.filter(name=>!present.has(name)),[]);
for (const [file,hash] of Object.entries(baseline.examples)) {
  assert.equal(createHash('sha256').update(readFileSync('examples/parts/'+file)).digest('hex'),hash,file);
}
for (const [file, hash] of Object.entries(baseline.structure)) {
  const tags=read('examples/parts/'+file).match(/<[^>]+>/g).join('\n');
  assert.equal(createHash('sha256').update(tags).digest('hex'),hash,file);
}
const page=read('examples/index.html');
assert.match(page,/Metro stacks icons above their labels. Tokamak places them beside their labels on wide screens/);
assert.doesNotMatch(page,/icon above a short label|initial as an accent tile|Shows all initials/i);
const ids=[...page.matchAll(/<section class="guide-pattern" id="([^"]+)"/g)].map(m=>m[1]);
assert.equal(new Set(ids).size,45);
for (const id of ids) assert.ok(page.includes('href="#'+id+'"'),id);
const kit=unzipSync(readFileSync('solid-design-kit.zip'));
assert.equal(new TextDecoder().decode(kit['workbench.css']),styles);
assert.equal(new TextDecoder().decode(kit['index.html']),read('scripts/starter.html'));
console.log('Verified',baseline.classes.length,'class names,',Object.keys(baseline.examples).length,'specimen files,',ids.length,'sections, ES module and starter kit.');

import {readdirSync} from 'node:fs';
import {css as tokamak} from '../dist/tokamak.mjs';
import {setDesignLanguage, getDesignLanguage} from '../dist/workbench.mjs';
import {setDesignLanguage as earlySwitch} from '../js/design.mjs';

const altStyles=read('dist/workbench.tokamak.css');
assert.deepEqual(Object.keys(tokamak),Object.keys(css));
assert.equal(altStyles,Object.values(tokamak).join('\n'));
const altClasses=new Set([...altStyles.matchAll(/\.(solid-[\w-]+)/g)].map(m=>m[1]));
assert.deepEqual(baseline.classes.filter(name=>!altClasses.has(name)),[]);
for (const path of ['workbench.tokamak.css','tokamak.mjs','workbench.js','workbench.mjs','assets/feather-icons.svg','assets/tokamak-icons.svg']) {
  assert.equal(new TextDecoder().decode(kit[path]),read(path.startsWith('assets/')?path:'dist/'+path));
}

const symbols=name=>new Map([...read('assets/'+name+'-icons.svg').matchAll(/<symbol id="([\w-]+)"[\s\S]*?<\/symbol>/g)].map(m=>[m[1],m[0]]));
const feather=symbols('feather'), alternate=symbols('tokamak');
assert.deepEqual([...alternate.keys()],[...feather.keys()]);
const distinct=new Set([...alternate.keys()].filter(id=>alternate.get(id)!==feather.get(id)));
const used=new Set();
for (const name of readdirSync('examples').filter(x=>/\.(js|html)$/.test(x))) {
  const source=read('examples/'+name);
  if(name.endsWith('.html')) {
    for (const language of ['metro','tokamak']) assert.ok(source.includes('data-solid-sheet="'+language+'"'),name);
    assert.ok(source.includes('/dist/example-design.js'),name);
  }
  for(const [,id] of source.matchAll(/feather-icons\.svg#([\w-]+)["'`]/g)) used.add(id);
}
assert.deepEqual([...used].filter(id=>!distinct.has(id)),[]);

const sheets=['metro','tokamak'].map(solidSheet=>({dataset:{solidSheet}}));
const icon=href=>({href,localName:'use',nodeType:1,getAttribute(){return this.href},setAttribute(key,value){this.href=value}});
const icons=[icon('../assets/feather-icons.svg#save'),icon('other.svg#save'),icon('#save')];
const changes=[], observers=new Set();
const doc={
  documentElement:{dataset:{scheme:'dark'}},
  querySelectorAll:query=>query==='use[href]'?icons:sheets,
  dispatchEvent:event=>changes.push(event.detail.language)
};
globalThis.MutationObserver=class {
  constructor(callback){this.callback=callback}
  observe(){observers.add(this)}
  disconnect(){observers.delete(this)}
};
assert.equal(getDesignLanguage(doc),'metro');
earlySwitch('tokamak',doc);
assert.equal(observers.size,1);
assert.deepEqual(sheets.map(s=>s.media),['not all','all']);
assert.deepEqual(icons.map(i=>i.href),['../assets/tokamak-icons.svg#save','other.svg#save','#save']);
const live=icon('/assets/feather-icons.svg#cloud');
icons.push(live);
for(const o of observers) o.callback([{type:'childList',addedNodes:[live]}]);
assert.equal(live.href,'/assets/tokamak-icons.svg#cloud');
live.href='/assets/feather-icons.svg#cloud-off';
for(const o of observers) o.callback([{type:'attributes',target:live,addedNodes:[]}]);
assert.equal(live.href,'/assets/tokamak-icons.svg#cloud-off');
setDesignLanguage('metro',doc);
assert.equal(observers.size,0);
assert.equal(live.href,'/assets/feather-icons.svg#cloud-off');
assert.deepEqual(sheets.map(s=>s.media),['all','not all']);
assert.equal(doc.documentElement.dataset.scheme,'dark');
assert.deepEqual(changes,['tokamak','metro']);
delete globalThis.MutationObserver;
console.log('Verified both designs, dynamic icons,',alternate.size,'shared IDs and',distinct.size,'custom symbols.');

const demo = read('examples/parts/semantic-zoom.demo.html').trim();
assert.ok(page.includes(demo));
assert.ok(css['solid-semantic-zoom'] && tokamak['solid-semantic-zoom']);
for (const sample of [demo,read('examples/parts/semantic-zoom.html')]) {
  const structures = [];
  for (const [,attributes,body] of sample.matchAll(/<div class="solid-semantic-zoom"([^>]*)>([\s\S]*?)<\/div>/g)) {
    const keys = attributes.match(/data-zoom-keys="([^"]+)"/)?.[1].split(' ');
    const seen = new Set(), parents = new Set();
    assert.match(body,/class="solid-zoom-list" role="region" aria-label="[^"]+" tabindex="0"/);
    for (const [,attrs,label] of body.matchAll(/<section ([^>]*)>\s*<h[34]>([^<]+)</g)) {
      const parent = attrs.match(/data-zoom-parent="([^"]+)"/)?.[1];
      const key = attrs.match(/data-zoom-key="([^"]+)"/)?.[1];
      assert.ok(key);
      assert.ok(label.trim());
      assert.ok(!seen.has(parent+'/'+key),'Duplicate zoom destination');
      seen.add(parent+'/'+key);
      if (keys) assert.ok(keys.includes(key),'Missing index position for '+key);
      if (parent) parents.add(parent);
    }
    assert.ok(seen.size>1);
    if (keys && parents.size) {
      assert.deepEqual([...parents],[...parents].sort().reverse());
      assert.equal(keys.length,12);
    }
    structures.push(keys ? parents.size ? 'calendar' : 'alphabet' : 'outline');
  }
  assert.deepEqual(structures,['alphabet','calendar','outline']);
}
console.log('Verified semantic zoom samples and index destinations.');

assert.ok(!ids.includes('jump-index'));
for (const file of ['index.html','contacts.html','contacts-cards.js','contacts.js','bookmarks.html','bookmarks.js']) {
  assert.doesNotMatch(read('examples/'+file),/solid-(letter-list|jump-index|group-letter|jump\b)|href="#(letters|bm-letters|picker-letters)"/,file);
}
for (const [file,expected] of [['contacts.html',1],['bookmarks.html',2],['parts/panel.html',1],['parts/collections.html',1]]) {
  const html=read('examples/'+file);
  assert.equal((html.match(/class="solid-semantic-zoom\b/g) || []).length,expected,file);
  for (const [,key,id,headingId,label] of html.matchAll(/<section data-solid-group data-zoom-key="(.)" aria-labelledby="([^"]+)">\s*<h[34] id="([^"]+)">([^<]+)</g)) {
    assert.equal(id,headingId,file);
    assert.equal(key,label,file);
  }
  assert.doesNotMatch(html,/<section data-solid-group data-zoom-key="." [^>]+>\s*<(?!h[34]\b)/,file);
}
console.log('Verified migration of People, Bookmarks, the contact picker and collection examples.');

for (const name of ['context-tools', 'workspace', 'comparison', 'trail']) {
  const part = read('examples/parts/' + name + '.html').trim();
  assert.ok(page.includes(part), name + ' missing from the guide');
  assert.ok(css['solid-' + name] && tokamak['solid-' + name]);
  for (const [, target] of part.matchAll(/(?:aria-controls|data-solid-selection-bar)="([^"]+)"/g)) {
    assert.equal(part.split('id="' + target + '"').length, 2, 'Expected one target for ' + target);
  }
  assert.ok(read('docs/' + name + '.md').includes('#' + name));
}
console.log('Verified editing and review specimens, control targets and documentation.');
