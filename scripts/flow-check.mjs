import assert from 'node:assert/strict'
import {programme, project, apply, plan} from '../examples/film-data.mjs'
import {filmModel} from '../examples/film-flow.mjs'
import {model, scroll, sort} from '../dist/simplyflow.mjs'

const tracked=model({data:[{title:'Tide'},{title:'Light'}]})
tracked.addEffect(sort({sortBy:'title'}))
assert.equal(tracked.view.current[0].title,'Light')
tracked.state.data[0].title='Dawn'
await new Promise(resolve=>setTimeout(resolve,80))
assert.equal(tracked.view.current[0].title,'Dawn')
tracked.destroy()
console.log('Verified automatic tracking after a sort-key edit.')
const data = programme()
const original = structuredClone(data)
const flow = filmModel()
for (const options of [{}, {query:'Quiet'}, {query:'no matches here'}, {screen:'Grand'},
  {sort:{key:'time',direction:-1},closed:new Set(['day-0'])}]) {
  const {rows} = flow.project(data, options)
  assert.deepEqual(rows, project(data, options).rows)
  const slice = flow.window(rows,0,6,()=>{})
  assert.deepEqual(slice.map(r=>r.id),rows.slice(0,6).map(r=>r.id))
}
assert.deepEqual(data,original)
const edits = plan(data,[{id:'show-0',key:'free',text:'1'},{id:'show-0',key:'title',text:'Tide test'}])
apply(edits)
const edited = flow.project(data,{query:'Tide test'})
assert.equal(edited.count,3)
assert.equal(edited.rows[1].show,data.byId.get('show-0'))
assert.equal(flow.project(data,{}).total,948350)
apply(edits,'before')
assert.deepEqual(data,original)

const big = programme(true)
const {rows} = flow.project(big,{})
assert.equal(rows.length,101000)
const ids = (offset,n) => flow.window(rows,offset,n).map(r=>r.id)
assert.equal(ids(0,11)[0],'day-0')
assert.equal(ids(49999,11)[0],rows[49999].id)
assert.deepEqual(ids(100994,18),rows.slice(-18).map(r=>r.id))
assert.equal(ids(500,18)[0],rows[500].id)
const narrow=flow.project(big,{query:'show-99999'})
assert.equal(flow.window(narrow.rows,0,10).at(-1).id,'show-99999')
flow.destroy()
console.log('Verified SimplyFlow projection, shared edits, backfill, synchronous jumps and 100,000 screenings.')

let resize
globalThis.ResizeObserver=class {
  constructor(callback){resize=callback}
  observe(){}
  disconnect(){resize=null}
}
class Port {
  height=104
  scrollTop=0
  listeners=new Set()
  addEventListener(type,fn){ if(type==='scroll') this.listeners.add(fn) }
  removeEventListener(type,fn){ this.listeners.delete(fn) }
  getBoundingClientRect(){return {height:this.height}}
  move(top){this.scrollTop=top;for(const fn of this.listeners) fn()}
}
for (const itemsPerRow of [1,3]) {
  const container=new Port(), scrollbar={style:{}}
  const m=model({data:Array.from({length:120},(_,i)=>i)})
  m.addEffect(scroll({container,scrollbar,rowHeight:26,itemsPerRow}))
  container.move(52)
  const initial=[...m.view.current]
  container.height=156
  resize()
  const resized=m.view.current.length
  container.move(78)
  const afterScroll=m.view.current.length
  m.destroy()
  assert.deepEqual(initial,Array.from({length:4*itemsPerRow},(_,i)=>2*itemsPerRow+i))
  assert.equal(scrollbar.style.height,3120/itemsPerRow+'px')
  assert.equal(resized,6*itemsPerRow)
  assert.equal(afterScroll,resized)
  assert.equal(container.listeners.size,0)
  assert.equal(resize,null)
}
delete globalThis.ResizeObserver
console.log('Verified resize, multi-item rows and cleanup in the published SimplyFlow model.')

import {rowHeights} from '../js/row-heights.mjs'
for(const n of [1,2,17,101000]){
  const layout=rowHeights(n,82.8)
  const heights=Array(n).fill(82.8)
  for(let i=0;i<n;i+=3){
    heights[i]=46+(i%7)*12.5
    assert.ok(layout.set(i,heights[i]))
    assert.ok(!layout.set(i,heights[i]))
  }
  let y=0
  for(let i=0;i<n;i++){
    assert.ok(Math.abs(layout.top(i)-y)<.001)
    assert.equal(layout.at(y+.01),i)
    y+=heights[i]
    assert.equal(layout.at(y-.01),i)
  }
  assert.ok(Math.abs(layout.top(n)-y)<.001)
  assert.equal(layout.at(y+500),n-1)
}
console.log('Verified fractional mixed-height offsets and inverse lookups up to 101,000 rows.')
