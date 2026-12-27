import {enableCalendarDrag} from './calendar-drag.mjs';
import {addDays, addMonths, agendaDays, localToday, monday, overlaps, timeSlots, weekDays} from './calendar-dates.mjs';

const dayName = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'UTC', weekday: 'long', month: 'long', day: 'numeric'
});
const monthName = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'UTC', month: 'long', year: 'numeric'
});

const shortDay = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'UTC', weekday: 'short', day: 'numeric'
});
const dates = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'UTC', day: 'numeric', month: 'short', year: 'numeric'
});
let nextMenu = 0;

function dateTitle(day) {
  const today = localToday();
  const year = day.slice(0, 4) === today.slice(0, 4) ? '' : ' ' + day.slice(0, 4);
  return (day === today ? 'Today · ' : '') + dayName.format(new Date(day)) + year;
}

function studioEvents(today) {
  return [
    [0, '', '', 'Festival passes available', 'Box office'],
    [0, '10:00', '11:30', 'Watch The Quiet Tide', 'Studio 1'],
    [0, '11:00', '12:00', 'Poster review', 'Workshop'],
    [1, '14:00', '15:30', 'Meet the directors', 'Grand foyer'],
    [3, '18:30', '20:00', 'Paper Moons', 'Rooftop'],
    [5, '09:00', '10:30', 'Sound check', 'Grand'],
    [10, '19:30', '22:00', 'Opening night', 'Grand'],
    [-2, '15:30', '16:00', 'Collect prints', 'Studio 2'],
    [-5, '09:30', '11:00', 'Lighting test', 'Grand'],
    [-4, '12:00', '13:30', 'Lunch with the jury', 'Café'],
    [-2, '10:00', '11:30', 'Rehearsal', 'Studio 2'],
    [-1, '13:30', '15:00', 'Press preview', 'Grand'],
    [0, '13:30', '14:45', 'Festival briefing', 'Grand foyer']
  ].map(([offset, start, end, title, place], index) => ({
    id: String(index), day: addDays(today, offset), start, end, title, place
  }));
}

export function calendar(root, events = studioEvents(localToday())) {
  const grid = root.querySelector('tbody');
  const label = root.querySelector('[data-month-label]');
  const agenda = root.querySelector('[data-agenda]');
  const template = root.querySelector('[data-event]');
  const dialog = root.querySelector('dialog');
  const status = root.querySelector('[role=status]');
  const period = root.querySelector('[data-period]');
  const hours = root.querySelector('[data-hours]');
  const schedule = root.querySelector('.solid-calendar-schedule');
  let view = 'month';
  let selected = localToday();
  let cursor = selected;

  function showMonth(focus = false) {
    const today = localToday();
    const heading = monthName.format(new Date(cursor));
    if (label.textContent !== heading) label.textContent = heading;
    const first = monday(cursor.slice(0, 7) + '-01');
    grid.replaceChildren();
    for (let week = 0; week < 6; week++) {
      const row = grid.insertRow();
      for (let column = 0; column < 7; column++) {
        const day = addDays(first, week * 7 + column);
        const count = events.filter(event => event.day === day).length;
        const cell = row.insertCell();
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'solid-calendar-day';
        button.dataset.simplyDrop = 'day';
        button.dataset.simplyValue = day;
        button.textContent = Number(day.slice(-2));
        button.disabled = !supported(day);
        button.tabIndex = day === cursor ? 0 : -1;
        button.toggleAttribute('data-adjacent', day.slice(0, 7) !== cursor.slice(0, 7));
        button.toggleAttribute('data-events', count > 0);
        const date = new Date(day);
        const full = dayName.format(date) + ' ' + date.getUTCFullYear();
        button.setAttribute('aria-label', full + ', ' + count + (count === 1 ? ' event' : ' events'));
        if (day === today) button.setAttribute('aria-current', 'date');
        if (day === selected) cell.setAttribute('aria-selected', 'true');
        cell.append(button);
      }
    }
    if (focus) {
      const current = grid.querySelector('[tabindex="0"]');
      current.focus({preventScroll: true});
      current.scrollIntoView({block: 'nearest'});
    }
  }

  function time(item) {
    return item.start ? item.start + ' – ' + item.end : 'All day';
  }

  function describe(item, conflict) {
    return [dayName.format(new Date(item.day)), time(item), item.place,
      conflict ? 'Overlaps another event' : ''].filter(Boolean).join(' · ');
  }

  function openDay(day) {
    view = 'day';
    select(day);
    root.querySelector('[data-view="day"]').focus();
  }

  function eventMenu(trigger, item, conflict) {
    const menu = root.querySelector('[data-event-menu]').content.firstElementChild.cloneNode(true);
    menu.id = 'solid-calendar-menu-' + (++nextMenu);
    const details = describe(item, conflict);
    trigger.setAttribute('popovertarget', menu.id);
    trigger.setAttribute('aria-label', 'More for ' + item.title + ', ' + details);
    trigger.dataset.eventId = item.id;
    menu.querySelector('strong').textContent = item.title;
    menu.querySelector('.solid-calendar-info div').textContent = details;
    const dayButton = menu.querySelector('[data-open-day]');
    dayButton.hidden = view === 'day';
    dayButton.onclick = () => openDay(item.day);
    menu.querySelector('[data-move]').onclick = () => {
      menu.hidePopover();
      trigger.focus({preventScroll: true});
      chooseDate(item);
    };
    return menu;
  }

  function showAgenda() {
    const days = view === 'day' ? [selected] : agendaDays(selected, events);
    for (const day of days) {
      if (view === 'month') {
        const heading = document.createElement('h3');
        heading.className = 'solid-calendar-date';
        heading.textContent = dateTitle(day);
        agenda.append(heading);
      }
      const items = events.filter(event => event.day === day)
        .sort((a, b) => a.start.localeCompare(b.start));
      if (!items.length) {
        const empty = document.createElement('p');
        empty.textContent = 'No events shown for this day.';
        agenda.append(empty);
        continue;
      }
      const list = document.createElement('ul');
      list.className = 'solid-list';
      for (const item of items) {
        const row = template.content.firstElementChild.cloneNode(true);
        const conflict = overlaps(item, items);
        row.dataset.simplyValue = item.id;
        row.querySelector('.solid-calendar-time').textContent = time(item);
        row.querySelector('strong').textContent = item.title;
        row.querySelector('.solid-row-note').textContent =
          item.place + (conflict ? ' · Overlaps another event' : '');
        row.append(eventMenu(row.querySelector('[data-more]'), item, conflict));
        list.append(row);
      }
      agenda.append(list);
    }
  }

  function addBlock(parent, item, slot) {
    const block = root.querySelector('[data-slot]').content.firstElementChild.cloneNode(true);
    if (slot || view === 'week') {
      block.draggable = true;
      block.dataset.simplyDrag = 'event';
      block.dataset.simplyValue = item.id;
    }
    block.querySelector('strong').textContent = item.title;
    block.title = item.title + ' · ' + describe(item, slot?.lanes > 1);
    if (slot) {
      block.style.setProperty('--start', slot.start);
      block.style.setProperty('--duration', slot.end - slot.start);
      block.style.setProperty('--lane', slot.lane);
      block.style.setProperty('--lanes', slot.lanes);
      block.querySelector('.solid-calendar-range').textContent =
        view === 'week' && slot.lanes > 1 ? item.start : time(item);
      block.querySelector('.solid-calendar-place').textContent = item.place;
      block.toggleAttribute('data-short', slot.end - slot.start < 55);
      block.toggleAttribute('data-overlap', slot.lanes > 1);
    }
    parent.append(block, eventMenu(block, item, slot?.lanes > 1));
  }

  function showHours(days) {
    const week = view === 'week';
    const today = localToday();
    const visible = events.filter(item => days.includes(item.day));
    const allDay = visible.some(item => !item.start);
    const table = schedule.querySelector('.solid-calendar-timetable');
    table.replaceChildren();
    table.classList.toggle('solid-calendar-week', week);
    schedule.setAttribute('aria-label', 'Hours for ' + period.textContent);
    const header = document.createElement('div');
    header.className = 'solid-calendar-dates';
    const corner = document.createElement('div');
    corner.className = 'solid-calendar-corner';
    if (allDay) corner.textContent = 'All day';
    header.append(corner);
    if (week || allDay) table.append(header);

    const ruler = document.createElement('div');
    ruler.className = 'solid-calendar-ruler';
    ruler.setAttribute('aria-hidden', 'true');
    for (let hour = 0; hour < 24; hour++) {
      const tick = document.createElement('span');
      tick.textContent = String(hour).padStart(2, '0') + ':00';
      ruler.append(tick);
    }
    table.append(ruler);

    let first = 24 * 60;
    let active;
    for (const day of days) {
      const items = visible.filter(item => item.day === day);
      const head = document.createElement('div');
      head.className = 'solid-calendar-column-head';
      if (week) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'solid-calendar-weekday';
        button.textContent = shortDay.format(new Date(day));
        button.setAttribute('aria-label', 'Show ' + dateTitle(day) + ', ' + items.length +
          (items.length === 1 ? ' event' : ' events'));
        if (day === today) button.setAttribute('aria-current', 'date');
        if (day === selected) button.setAttribute('data-selected', '');
        button.disabled = !supported(day);
        button.onclick = () => openDay(day);
        head.append(button);
      }
      for (const item of items.filter(item => !item.start)) addBlock(head, item);
      header.append(head);

      const column = document.createElement('div');
      column.className = 'solid-calendar-track';
      for (const target of [head, column]) {
        target.dataset.simplyDrop = 'day';
        target.dataset.simplyValue = day;
      }
      column.setAttribute('role', 'group');
      column.setAttribute('aria-label', dateTitle(day));
      if (day === selected) {
        active = column;
        if (week) column.setAttribute('data-selected', '');
      }
      for (const slot of timeSlots(items)) {
        first = Math.min(first, slot.start);
        addBlock(column, slot.item, slot);
      }
      table.append(column);
    }

    // Keep midnight reachable without opening on hours of empty space.
    const hour = ruler.getBoundingClientRect().height / 24;
    const start = first === 24 * 60 ? 8 : Math.max(0, Math.floor(first / 60) - 1);
    schedule.scrollTop = start * hour;
    const visibleDays = Math.round((schedule.clientWidth - ruler.offsetWidth) / active.offsetWidth);
    const before = Math.floor((visibleDays - 1) / 2);
    schedule.scrollLeft = active.offsetLeft - ruler.offsetWidth - before * active.offsetWidth;
  }

  function select(day, focus = false) {
    if (!supported(day)) return;
    selected = cursor = day;
    const month = view === 'month';
    const week = view === 'week';
    const timeline = week || (view === 'day' && hours.checked);
    const days = week ? weekDays(day) : [day];
    root.querySelector('[data-month-panel]').hidden = !month;
    root.querySelector('.solid-calendar-layout').hidden = timeline;
    root.querySelector('.solid-calendar-period').hidden = month;
    hours.closest('label').hidden = view !== 'day';
    for (const button of root.querySelectorAll('[data-view]')) {
      button.setAttribute('aria-pressed', String(button.dataset.view === view));
    }
    for (const button of root.querySelectorAll('[data-step]')) {
      button.setAttribute('aria-label', (button.dataset.step === '1' ? 'Next ' : 'Previous ') + view);
    }
    period.textContent = week
      ? dates.formatRange(new Date(days[0]), new Date(days[6])) : dateTitle(day);
    schedule.hidden = !timeline;
    agenda.replaceChildren();
    if (month) showMonth(focus);
    if (timeline) showHours(days);
    else {
      schedule.querySelector('.solid-calendar-timetable').replaceChildren();
      showAgenda();
    }
    window.SolidWorkbenchDesign?.init(root);
    status.textContent = (month ? 'Agenda from ' : '') + period.textContent;
  }

  function move(item, day, times = item) {
    if (!supported(day)) return;
    const sameRange = !schedule.hidden && (view === 'week'
      ? monday(day) === monday(selected) : day === selected);
    const {scrollTop, scrollLeft} = schedule;
    item.day = day;
    item.start = times.start;
    item.end = times.end;
    select(day);
    if (sameRange) {
      schedule.scrollTop = scrollTop;
      schedule.scrollLeft = scrollLeft;
    }
    const button = [...root.querySelectorAll('[data-more]')]
      .find(el => el.dataset.eventId === String(item.id));
    button.focus({preventScroll: true});
    button.scrollIntoView({block: 'nearest', inline: 'nearest'});
    status.textContent = item.title + ' · ' + dateTitle(day) + ' · ' + time(item);
  }

  function chooseDate(item) {
    const {date, start, end} = dialog.querySelector('form').elements;
    date.value = item.day;
    const timed = Boolean(item.start);
    dialog.querySelector('[data-times]').hidden = !timed;
    start.disabled = end.disabled = !timed;
    start.value = item.start;
    end.value = item.end === '24:00' ? '00:00' : item.end;
    const finish = () => end.value === '00:00' ? '24:00' : end.value;
    function validate() {
      const reversed = timed && end.value && finish() <= start.value;
      end.setCustomValidity(reversed ? 'Choose an end time after the start.' : '');
    }
    start.oninput = end.oninput = validate;
    validate();
    dialog.querySelector('h3').textContent = 'Move ' + item.title;
    dialog.querySelector('[data-event-details]').textContent = describe(item, false);
    dialog.returnValue = '';
    dialog.onclose = () => {
      if (dialog.returnValue === 'move') {
        move(item, date.value, {start: start.value, end: finish()});
      }
    };
    dialog.showModal();
  }

  function supported(day) {
    return /^\d{4}-\d{2}-\d{2}$/.test(day) && day >= '0002-01-01' && day <= '9998-12-31';
  }
  for (const button of root.querySelectorAll('[data-view]')) {
    button.onclick = () => {
      view = button.dataset.view;
      select(selected);
    };
  }
  hours.onchange = () => select(selected);
  for (const button of root.querySelectorAll('[data-step]')) {
    button.onclick = () => {
      const step = Number(button.dataset.step);
      if (view === 'month') select(addMonths(cursor, step));
      else select(addDays(selected, view === 'week' ? step * 7 : step));
    };
  }
  root.querySelector('[data-today]').onclick = () => select(localToday());
  grid.onclick = event => {
    const button = event.target.closest('button');
    if (button) select(button.dataset.simplyValue, true);
  };
  grid.onkeydown = event => {
    const step = event.shiftKey ? 12 : 1;
    const jumps = {
      ArrowLeft: () => addDays(cursor, -1), ArrowRight: () => addDays(cursor, 1),
      ArrowUp: () => addDays(cursor, -7), ArrowDown: () => addDays(cursor, 7),
      Home: () => monday(cursor), End: () => addDays(monday(cursor), 6),
      PageUp: () => addMonths(cursor, -step), PageDown: () => addMonths(cursor, step)
    };
    if (!Object.hasOwn(jumps, event.key) || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    const day = jumps[event.key]();
    if (!supported(day)) return;
    cursor = day;
    showMonth(true);
  };

  enableCalendarDrag(root, events, supported, move);
  select(selected);
}
