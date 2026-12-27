import assert from 'node:assert/strict';
import { programme, project, plan, apply, amount, value, posterChange } from '../examples/film-data.mjs';
import { createDataGrid } from '../dist/workbench.mjs';
assert.equal(typeof createDataGrid,'function');
const source=programme();
const cell=(id,key,text)=>({id:'show-'+id,key,text});
// Read the publication directly in authored order. Its prose never visits a grid.
const documentOutline=()=>source.days.map(day=>[day.id,day.title,day.introduction,
  day.screenings.map(s=>[s.id,s.time,s.filmId,source.films.get(s.filmId).title,source.films.get(s.filmId).synopsis])]);
const original=documentOutline();
const clean=structuredClone(source);
const full=project(source), first=source.byId.get('show-0'), second=source.byId.get('show-6');
assert.equal(full.count,18);
assert.equal(full.total,948750);
assert.equal(amount(first),24000);
assert.equal(amount(second),24000);
for (const key of ['title','visitors','free','takings','price','time','screen']) {
  const view=project(source,{sort:{key,direction:-1},closed:new Set(['day-0'])});
  assert.equal(view.total,full.total);
  assert.equal(view.rows.length,15);
  assert.equal(view.rows[2].parent,'day-1');
}
const matching=project(source,{query:'quiet',screen:'Grand'});
assert.equal(matching.count,1);
assert.equal(matching.total,24000);
assert.deepEqual(source,clean);
assert.deepEqual(documentOutline(),original);
// A coincidentally correct total must never mask a missing or locked Free field.
for(const show of source.byId.values()){
  const before=amount(show);
  const changes=plan(source,[{id:show.id,key:'free',text:String(show.free+1)}]);
  apply(changes);
  assert.equal(amount(show),before-show.price,show.id);
  assert.equal(project(source).total,full.total-show.price,show.id);
  apply(changes,'before');
}
assert.deepEqual(source,clean);
const free=plan(source,[cell(0,'free','1')]);
apply(free);
assert.equal(amount(first),23600);
assert.equal(amount(second),24000);
assert.equal(project(source).total,full.total-400);
apply(free,'before');
const paste=plan(source,[cell(0,'visitors','34'),cell(0,'free','20'),cell(0,'price','4,50')]);
apply(paste);
assert.equal(amount(first),6300);
apply(paste,'before');
assert.throws(()=>plan(source,[cell(0,'title','Draft'),cell(1,'free','999')]));
assert.throws(()=>plan(source,[cell(1,'takings','500')]));
assert.throws(()=>plan(source,[cell(0,'title','A'),cell(8,'title','B')]));
assert.deepEqual(source,clean);
const rename=plan(source,[cell(8,'title','The Turning Tide')]);
apply(rename);
assert.equal(project(source,{query:'Turning Tide'}).count,3);
assert.equal(documentOutline()[0][3][0][3],'The Turning Tide');
assert.equal(documentOutline()[0][3][0][4],original[0][3][0][4]);
const edit=plan(source,[cell(8,'time','17:20')]);
apply(edit);
assert.equal(value(source,first,'time'),'14:00');
assert.equal(documentOutline()[1][3][2][1],'17:20');
apply(edit,'before');apply(rename,'before');
assert.deepEqual(documentOutline(),original);
assert.deepEqual(source,clean);
const film=source.films.get(first.filmId);
const repeated=source.days.flatMap(day=>day.screenings).filter(s=>s.filmId===first.filmId);
assert.equal(repeated.length,3);
assert.deepEqual(posterChange(film,film.art),[]);
assert.throws(()=>plan(source,[cell(0,'art','1')]));
for(const art of [3,'data:image/webp;base64,example']){
  const replacement=posterChange(film,art);
  apply(replacement);
  assert.ok(repeated.every(s=>source.films.get(s.filmId).art===art));
  assert.equal(project(source).total,full.total);
  assert.deepEqual(documentOutline(),original);
  apply(replacement,'before');
  assert.deepEqual(source,clean);
}
const big=programme(true);
assert.equal(project(big).rows.length,101000);
assert.equal(project(big,{query:'show-99999'}).rows[1].id,'show-99999');
console.log('Verified grid edits, repeated films, document order, independent projections and 100,000 screenings.');
