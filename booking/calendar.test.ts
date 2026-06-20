import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildCalendarGrid,
  fromDateKey,
  getDateState,
  getSlotsForDate,
  toDateKey,
} from './calendar.ts';

const TODAY = new Date(2026, 5, 20, 12);
const BLOCKED = new Set(['2026-06-24']);

test('date keys remain stable in local time', () => {
  assert.equal(toDateKey(new Date(2026, 5, 20, 23, 45)), '2026-06-20');
  const restored = fromDateKey('2026-06-20');
  assert.equal(restored.getHours(), 12);
  assert.equal(toDateKey(restored), '2026-06-20');
});

test('calendar grid always contains six complete weeks', () => {
  const grid = buildCalendarGrid(new Date(2026, 1, 1, 12));
  assert.equal(grid.length, 42);
  assert.equal(toDateKey(grid[0]), '2026-02-01');
  assert.equal(toDateKey(grid[41]), '2026-03-14');
});

test('past dates, Mondays, first Tuesdays, holidays, and explicit blocks are unavailable', () => {
  assert.equal(getDateState(fromDateKey('2026-06-19'), TODAY, BLOCKED).reason, 'past');
  assert.equal(getDateState(fromDateKey('2026-06-22'), TODAY, BLOCKED).reason, 'monday');
  assert.equal(getDateState(fromDateKey('2026-07-07'), TODAY, BLOCKED).reason, 'admin-day');
  assert.equal(getDateState(fromDateKey('2026-07-04'), TODAY, BLOCKED).reason, 'holiday');
  assert.equal(getDateState(fromDateKey('2026-11-26'), TODAY, BLOCKED).reason, 'holiday');
  assert.equal(getDateState(fromDateKey('2026-12-24'), TODAY, BLOCKED).reason, 'holiday');
  assert.equal(getDateState(fromDateKey('2026-06-24'), TODAY, BLOCKED).reason, 'blocked');
});

test('available dates expose weekday-specific slots', () => {
  assert.deepEqual(getSlotsForDate('2026-06-23', TODAY, new Set()), ['9:00 AM', '11:00 AM', '1:00 PM', '3:00 PM']);
  assert.deepEqual(getSlotsForDate('2026-06-24', TODAY, new Set()), ['11:00 AM', '1:00 PM', '3:00 PM', '5:00 PM']);
  assert.deepEqual(getSlotsForDate('2026-06-27', TODAY, new Set()), ['9:00 AM', '11:00 AM', '1:00 PM', '3:00 PM']);
  assert.deepEqual(getSlotsForDate('2026-06-28', TODAY, new Set()), ['10:00 AM', '12:00 PM', '2:00 PM']);
  assert.deepEqual(getSlotsForDate('2026-06-22', TODAY, new Set()), []);
});

