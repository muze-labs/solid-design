// Treat YYYY-MM-DD values as civil dates. UTC here is just an arithmetic
// coordinate. Never convert an all-day value into a viewer's local instant.
function calendarDate(date) {
  return date.toISOString().slice(0, 10);
}

export function localToday(now = new Date()) {
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return [now.getFullYear(), month, day].join('-');
}

export function addDays(day, offset) {
  const date = new Date(day);
  date.setUTCDate(date.getUTCDate() + offset);
  return calendarDate(date);
}

export function addMonths(day, offset) {
  const date = new Date(day);
  const number = date.getUTCDate();
  date.setUTCMonth(date.getUTCMonth() + offset + 1, 0);
  date.setUTCDate(Math.min(number, date.getUTCDate()));
  return calendarDate(date);
}

export function monday(day) {
  return addDays(day, -((new Date(day).getUTCDay() + 6) % 7));
}

export function agendaDays(selected, events) {
  const end = addDays(selected, 7);
  const dates = [...new Set(events.map(event => event.day))].sort();
  const week = dates.filter(day => day > selected && day < end);
  if (!week.length) {
    const next = dates.find(day => day >= end);
    if (next) week.push(next);
  }
  return [selected, ...week];
}

export function overlaps(event, items) {
  return Boolean(event.start && items.some(other =>
    other !== event && other.start && other.start < event.end && event.start < other.end));
}

export function weekDays(day) {
  const first = monday(day);
  return Array.from({length: 7}, (_, index) => addDays(first, index));
}

export function minutes(time) {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

// Each connected group shares its peak number of lanes. An event ending
// exactly when another starts frees its lane for that next appointment.
export function timeSlots(items) {
  const slots = items.filter(item => item.start).map(item => ({
    item, start: minutes(item.start), end: minutes(item.end)
  })).sort((a, b) => a.start - b.start || b.end - a.end);

  let groupStart = 0;
  let groupEnd = 0;
  const laneEnds = [];
  function finishGroup(end) {
    for (let index = groupStart; index < end; index++) {
      slots[index].lanes = laneEnds.length;
    }
    groupStart = end;
    laneEnds.length = 0;
  }
  for (const [index, slot] of slots.entries()) {
    if (slot.start >= groupEnd) finishGroup(index);
    const free = laneEnds.findIndex(end => end <= slot.start);
    slot.lane = free === -1 ? laneEnds.length : free;
    laneEnds[slot.lane] = slot.end;
    groupEnd = Math.max(groupEnd, slot.end);
  }
  finishGroup(slots.length);
  return slots;
}

export function clockTime(value) {
  const hour = String(Math.floor(value / 60)).padStart(2, '0');
  return hour + ':' + String(value % 60).padStart(2, '0');
}

// A move keeps the grab point relative to the event, even when the
// pointer crosses days. Only the edge being resized snaps to the grid.
export function adjustTime(item, action, delta) {
  const start = minutes(item.start);
  const end = minutes(item.end);
  const step = 15;
  const snap = value => Math.round(value / step) * step;
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const minimum = Math.min(step, end - start);
  if (action === 'start') {
    return {start: clockTime(clamp(snap(start + delta), 0, end - minimum)), end: item.end};
  }
  if (action === 'end') {
    return {start: item.start, end: clockTime(clamp(snap(end + delta), start + minimum, 1440))};
  }
  const duration = end - start;
  const next = clamp(start + snap(delta), 0, 1440 - duration);
  return {start: clockTime(next), end: clockTime(next + duration)};
}
