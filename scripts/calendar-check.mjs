import assert from 'node:assert/strict';
import {adjustTime, addDays, addMonths, agendaDays, localToday, monday, overlaps, timeSlots, weekDays}
  from '../examples/calendar-dates.mjs';

assert.equal(localToday(new Date(2026, 11, 31, 23, 58)), '2026-12-31');
assert.equal(localToday(new Date(2027, 0, 1, 0, 2)), '2027-01-01');
assert.equal(monday('2027-01-03'), '2026-12-28');
assert.equal(monday('2027-01-04'), '2027-01-04');
assert.equal(addMonths('2028-01-31', 1), '2028-02-29');
assert.equal(addMonths('2028-02-29', -12), '2027-02-28');
assert.equal(addDays('2026-03-29', 1), '2026-03-30');
assert.equal(addDays('2026-10-25', 1), '2026-10-26');

const dates = ['2027-01-02', '2026-12-31', '2027-01-02', '2027-02-10'];
const events = dates.map(day => ({day}));
assert.deepEqual(agendaDays('2026-12-30', events),
  ['2026-12-30', '2026-12-31', '2027-01-02']);
assert.deepEqual(agendaDays('2027-01-02', events), ['2027-01-02', '2027-02-10']);
assert.deepEqual(agendaDays('2027-03-01', events), ['2027-03-01']);

const morning = {start:'09:00', end:'11:00'};
const inside = {start:'09:30', end:'10:00'};
const adjacent = {start:'11:00', end:'12:00'};
const allDay = {start:'', end:''};
assert.equal(overlaps(morning, [morning, adjacent, allDay]), false);
assert.equal(overlaps(morning, [morning, inside]), true);
assert.equal(overlaps(inside, [morning, inside]), true);
assert.equal(overlaps(allDay, [allDay, morning]), false);
console.log('Verified civil dates, leap years, agenda boundaries and overlapping events.');

assert.deepEqual(weekDays('2027-01-03'), [
  '2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31',
  '2027-01-01', '2027-01-02', '2027-01-03'
]);
const bridge = {start:'09:45', end:'11:15'};
const late = {start:'11:15', end:'11:45'};
const pickup = {start:'12:00', end:'12:30'};
const appointments = [allDay, pickup, late, morning, bridge, adjacent, inside];
const slots = timeSlots(appointments);
assert.equal(slots.length, 6);
assert.equal(slots[0].item, morning);
assert.equal(slots[1].start, 570);
assert.equal(slots[2].end, 675);
assert.deepEqual(slots.map(slot => slot.lanes), [3, 3, 3, 3, 3, 1]);
for (const a of slots) {
  for (const b of slots) {
    if (a !== b && a.start < b.end && b.start < a.end) {
      assert.notEqual(a.lane, b.lane);
    }
  }
}
assert.deepEqual(timeSlots([morning, adjacent]).map(slot => slot.lanes), [1, 1]);
assert.deepEqual(timeSlots([allDay]), []);
assert.equal(appointments[0], allDay);
console.log('Verified week boundaries, nested overlaps, shared boundaries and independent event groups.');

// A drag is relative to the original event, independent of grab point.
const showing = {start:'10:00', end:'11:30'};
assert.deepEqual(adjustTime(showing, 'move', 22), {start:'10:15', end:'11:45'});
assert.deepEqual(adjustTime(showing, 'move', -31), {start:'09:30', end:'11:00'});
assert.deepEqual(adjustTime(showing, 'move', -900), {start:'00:00', end:'01:30'});
assert.deepEqual(adjustTime(showing, 'move', 900), {start:'22:30', end:'24:00'});
assert.deepEqual(adjustTime(showing, 'start', 180), {start:'11:15', end:'11:30'});
assert.deepEqual(adjustTime(showing, 'end', -180), {start:'10:00', end:'10:15'});
assert.deepEqual(adjustTime(showing, 'end', 29), {start:'10:00', end:'12:00'});
const precise = {start:'10:03', end:'11:17'};
assert.deepEqual(adjustTime(precise, 'move', 0), precise);
assert.deepEqual(adjustTime(precise, 'move', 15), {start:'10:18', end:'11:32'});
assert.deepEqual(adjustTime(precise, 'start', -16), {start:'09:45', end:'11:17'});
assert.deepEqual(showing, {start:'10:00', end:'11:30'});
console.log('Verified move offsets, duration preservation, resize bounds and midnight.');
