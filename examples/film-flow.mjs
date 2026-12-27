// Adapt the SimplyFlow virtual-scroll example to a grouped, editable publication.
// Only the demo imports these packages. Solid Design's grid stays independent.
import {model, scroll, effect, raw, batch} from '../dist/simplyflow.mjs'
import {project} from './film-data.mjs'

export function filmModel() {
  let publication, source
  let windowModel, sequence
  function closeWindow() {
    windowModel?.destroy()
    windowModel = sequence = null
  }
  return {
    project(next, view) {
      closeWindow()
      // The host commits edits atomically, then supplies a new view snapshot.
      // Track that snapshot instead of observing every field in 100,000 records.
      if (next !== source) {
        publication?.destroy()
        source = next
        publication = model({data: source.days, options: {view: {...view}}})
        publication.addEffect(days => effect(() => {
          const options = raw(publication.state.options.view)
          return project({days: raw(days.current), films: source.films}, options)
        }))
      } else {
        publication.state.options.view = {...view}
      }
      return raw(publication.view.current)
    },
    window(rows, offset, rowCount) {
      // Replacing a projection invalidates any queued slice for its predecessor.
      // Use scroll's explicit inputs so the grid owns sizing and listener lifetime.
      if (rows !== sequence) {
        closeWindow()
        sequence = rows
        windowModel = model({data: rows})
        windowModel.addEffect(scroll({offset, rowCount}))
      } else {
        const options = windowModel.state.options.scroll
        batch(() => {
          options.offset = offset
          options.rowCount = rowCount
        })
      }
      return raw(windowModel.view.current)
    },
    destroy() {
      closeWindow()
      publication?.destroy()
    }
  }
}
