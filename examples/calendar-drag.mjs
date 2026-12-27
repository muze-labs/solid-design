import {app} from '../dist/simplyflow-app.mjs';
import {localDrag} from './planning-drag.mjs';
import {adjustTime, minutes} from './calendar-dates.mjs';

// Measure from the track itself so the sticky header, scroll offset and
// the size of an hour all participate in the same coordinate system.
function minuteAt(track, y) {
  const box = track.getBoundingClientRect();
  return (y - box.top) * 1440 / box.height;
}

export function enableCalendarDrag(root, events, supported, move) {
  const schedule = root.querySelector('.solid-calendar-schedule');
  const drag = localDrag(root);
  const preview = document.createElement('div');
  preview.className = 'solid-calendar-preview';
  preview.setAttribute('aria-hidden', 'true');
  let press;
  let resize;
  let cancelledBlock;

  // After Escape, releasing over the original button can still produce
  // a click. Consume only that gesture, leaving keyboard activation alone.
  schedule.addEventListener('click', event => {
    if (event.detail && cancelledBlock?.contains(event.target)) {
      event.preventDefault();
      cancelledBlock = null;
    }
  }, true);

  function show(track, times, edge = '') {
    const start = minutes(times.start);
    preview.style.setProperty('--start', start);
    preview.style.setProperty('--duration', minutes(times.end) - start);
    preview.dataset.edge = edge;
    preview.dataset.time = times.start + ' – ' + times.end;
    if (preview.parentNode !== track) track.append(preview);
  }

  function clear() {
    preview.remove();
    press = null;
  }

  // Capture the initial press. SimplyFlow starts touch drags only after
  // the pointer has travelled far enough to distinguish them from taps.
  schedule.addEventListener('pointerdown', event => {
    cancelledBlock = null;
    const block = event.target.closest('.solid-calendar-slot');
    if (!block || event.button !== 0 || !event.isPrimary || resize) return;
    const track = block.closest('.solid-calendar-track');
    if (!track) return;
    press = {block, minute: minuteAt(track, event.clientY)};
    const edge = event.target.dataset.resize;
    if (!edge) return;

    // Resizing has no drop target. Keep the date fixed even if the pointer
    // strays into another column, and leave the actual event alone until up.
    event.preventDefault();
    event.stopPropagation();
    const item = events.find(item => String(item.id) === block.dataset.eventId);
    resize = {block, item, track, edge, pointer: event.pointerId, y: event.clientY};
    block.focus({preventScroll: true});
    block.draggable = false;
    block.setPointerCapture(event.pointerId);
  });

  function resizeTimes(y) {
    const {item, track, edge} = resize;
    return adjustTime(item, edge, minuteAt(track, y) - press.minute);
  }

  function finishResize() {
    if (!resize) return;
    const {block, pointer} = resize;
    resize = null;
    block.draggable = true;
    if (block.hasPointerCapture(pointer)) block.releasePointerCapture(pointer);
    clear();
  }

  schedule.addEventListener('pointermove', event => {
    if (resize?.pointer !== event.pointerId) return;
    if (Math.abs(event.clientY - resize.y) < 3 && !resize.moved) return;
    resize.moved = true;
    show(resize.track, resizeTimes(event.clientY), resize.edge);
  });
  schedule.addEventListener('pointerup', event => {
    if (resize?.pointer !== event.pointerId) return;
    const {item, moved} = resize;
    const times = resizeTimes(event.clientY);
    finishResize();
    if (moved) move(item, item.day, times);
  });
  for (const type of ['pointercancel', 'lostpointercapture']) {
    schedule.addEventListener(type, event => {
      if (resize?.pointer === event.pointerId) finishResize();
      if (event.pointerType === 'touch') clear();
    });
  }
  root.addEventListener('dragend', clear);
  root.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      cancelledBlock = resize?.block ?? press?.block;
      finishResize();
      clear();
    }
  });

  function destination(target, event) {
    const {item, origin} = drag.current();
    if (origin === undefined || !target.matches('.solid-calendar-track')) return;
    return adjustTime(item, 'move', minuteAt(target, event.clientY) - origin);
  }

  app({
    container: root,
    drags: {
      event(element, id, event) {
        if (resize) return false;
        const item = events.find(item => String(item.id) === id);
        if (!item) return false;
        const track = element.closest('.solid-calendar-track');
        let origin;
        if (track) {
          origin = press?.block === element ? press.minute : minuteAt(track, event.clientY);
        }
        drag.start({item, origin});
        return {effects: ['move'], data: {'text/plain': item.title}};
      }
    },
    drops: {
      day: {
        effects: ['move'],
        accepts(target, day, context, event) {
          if (!drag.active() || !supported(day)) return false;
          const times = destination(target, event);
          if (times) show(target, times);
          else preview.remove();
          return true;
        },
        drop(target, day, context, event) {
          const times = destination(target, event);
          const {item} = drag.take();
          clear();
          move(item, day, times);
        }
      }
    }
  });
}
