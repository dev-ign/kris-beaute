import type { AvailabilityReason, DayAvailability } from './types';

const DAY_MS = 86_400_000;

export function atLocalNoon(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12);
}

export function toDateKey(date: Date) {
  const local = atLocalNoon(date);
  const year = local.getFullYear();
  const month = String(local.getMonth() + 1).padStart(2, '0');
  const day = String(local.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function fromDateKey(dateKey: string) {
  const [year, month, day] = dateKey.split('-').map(Number);
  return new Date(year, month - 1, day, 12);
}

export function startOfMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1, 12);
}

export function addMonths(date: Date, amount: number) {
  return new Date(date.getFullYear(), date.getMonth() + amount, 1, 12);
}

export function buildCalendarGrid(month: Date) {
  const first = startOfMonth(month);
  const gridStart = new Date(first);
  gridStart.setDate(first.getDate() - first.getDay());

  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(gridStart);
    date.setDate(gridStart.getDate() + index);
    return atLocalNoon(date);
  });
}

function isThanksgiving(date: Date) {
  if (date.getMonth() !== 10 || date.getDay() !== 4) return false;
  return Math.ceil(date.getDate() / 7) === 4;
}

function getHolidayReason(date: Date): AvailabilityReason | undefined {
  const month = date.getMonth();
  const day = date.getDate();
  if (month === 6 && day === 4) return 'holiday';
  if (month === 11 && (day === 24 || day === 25)) return 'holiday';
  if (isThanksgiving(date)) return 'holiday';
  return undefined;
}

export function getDateState(date: Date, today = new Date(), blockedDates = new Set<string>()): DayAvailability {
  const candidate = atLocalNoon(date);
  const current = atLocalNoon(today);
  const dateKey = toDateKey(candidate);
  let reason: AvailabilityReason | undefined;

  if (candidate.getTime() < current.getTime()) reason = 'past';
  else if (blockedDates.has(dateKey)) reason = 'blocked';
  else if (candidate.getDay() === 1) reason = 'monday';
  else if (candidate.getDay() === 2 && candidate.getDate() <= 7) reason = 'admin-day';
  else reason = getHolidayReason(candidate);

  return {
    dateKey,
    available: !reason,
    isToday: candidate.getTime() === current.getTime(),
    ...(reason ? { reason } : {}),
  };
}

const SLOTS_BY_DAY: Record<number, string[]> = {
  0: ['10:00 AM', '12:00 PM', '2:00 PM'],
  2: ['9:00 AM', '11:00 AM', '1:00 PM', '3:00 PM'],
  3: ['11:00 AM', '1:00 PM', '3:00 PM', '5:00 PM'],
  4: ['9:00 AM', '11:00 AM', '1:00 PM', '3:00 PM'],
  5: ['11:00 AM', '1:00 PM', '3:00 PM', '5:00 PM'],
  6: ['9:00 AM', '11:00 AM', '1:00 PM', '3:00 PM'],
};

export function getSlotsForDate(dateKey: string, today = new Date(), blockedDates = new Set<string>()) {
  const date = fromDateKey(dateKey);
  if (!getDateState(date, today, blockedDates).available) return [];
  return [...(SLOTS_BY_DAY[date.getDay()] ?? [])];
}

export function dateDistanceInDays(from: Date, to: Date) {
  return Math.round((atLocalNoon(to).getTime() - atLocalNoon(from).getTime()) / DAY_MS);
}

