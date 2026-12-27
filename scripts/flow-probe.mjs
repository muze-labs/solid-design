// Run with node --expose-gc scripts/flow-probe.mjs, or load as a browser module.
import {model, sort, scroll, columns, raw, effect, destroy} from '../dist/simplyflow.mjs'
import {programme, project} from '../examples/film-data.mjs'
import {filmModel} from '../examples/film-flow.mjs'
const sleep = n => new Promise(resolve => setTimeout(resolve, n))
const now = () => performance.now()
const ms = n => Number(n.toFixed(2))
const compare = (a,b) => a.title < b.title ? -1 : a.title > b.title ? 1 : 0
const check = ok => {if (!ok) throw Error('Order or identity mismatch')}

export async function compareModels(report, rounds = 3) {
  const source = programme(true)
  const data = Array.from(source.byId.values(), (s,i) =>
    ({title:source.films.get(s.filmId).title, screen:s.screen, number:i+1}))
  for (let i=0; i<rounds; i++) {
    await sleep(20)
    globalThis.gc?.()
    const m=model({data})
    let t=now()
    const ordered=data.toSorted(compare)
    const native=ms(now()-t)
    const auto=model({data})
    t=now()
    auto.addEffect(sort({sortBy:'title'}))
    const automatic=ms(now()-t)
    check(raw(auto.view.current).every((record,i)=>raw(record)===ordered[i]))
    auto.destroy()
    t=now()
    m.addEffect(sort({sortBy:'title',sortFn:compare}))
    const tracked=ms(now()-t)
    check(raw(m.view.current).every((record,i)=>raw(record)===ordered[i]))
    m.destroy()
    const rawModel=model({data})
    t=now()
    rawModel.addEffect(sort({sortBy:'title',sortFn:compare,track:'collection'}))
    const collection=ms(now()-t)
    check(raw(rawModel.view.current).every((record,i)=>record===ordered[i]))
    rawModel.destroy()
    report({round:i+1,native,automatic,tracked,collection})
  }
  // Same grouped projection and stable references as the editable programme.
  const flow=filmModel(), view={sort:{key:'title',direction:1}}
  let t=now()
  const original=project(source,view)
  const direct=ms(now()-t)
  t=now()
  const adapted=flow.project(source,view)
  const grouped=ms(now()-t)
  check(original.rows.every((row,i)=>row.id===adapted.rows[i].id))
  flow.destroy()
  report({direct,grouped})
  // Model time only. No rendering, animation clock or event dispatch.
  const m=model({data})
  m.addEffect(scroll({rowCount:12}))
  m.addEffect(columns({title:{},screen:{},number:{}},{sync:true}))
  const seen=[]
  const listener=effect(()=>{seen.push(m.view.current[0]?.number)})
  await sleep(100)
  seen.length=0
  t=now()
  for(let i=1;i<=20;i++) {
    m.state.options.scroll.offset=i*100
    await sleep(10)
  }
  const elapsed=ms(now()-t)
  await sleep(160)
  check(seen.at(-1)===2001)
  report({requests:20,elapsed,delivered:seen.length,first:seen[0],last:seen.at(-1)})
  const options=m.state.options
  options.columns.screen.visible=false
  await sleep(100)
  const without=Object.keys(raw(m.view.current[0]))
  options.columns.screen.visible=true
  await sleep(100)
  report({without,restored:Object.keys(raw(m.view.current[0]))})
  destroy(listener)
  m.destroy()
}
if(typeof window==='undefined'){
  await compareModels(console.log)
}
