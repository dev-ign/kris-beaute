import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { addMonths, buildCalendarGrid, startOfMonth, toDateKey } from '@/booking/calendar';
import type { MonthAvailability } from '@/booking/types';

interface BookingCalendarProps {
  month: Date;
  minMonth: Date;
  maxMonth: Date;
  availability: MonthAvailability | null;
  selectedDate: string;
  loading: boolean;
  onMonthChange: (month: Date) => void;
  onSelectDate: (dateKey: string) => void;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function BookingCalendar({
  month,
  minMonth,
  maxMonth,
  availability,
  selectedDate,
  loading,
  onMonthChange,
  onSelectDate,
}: BookingCalendarProps) {
  const buttonRefs = useRef(new Map<string, HTMLButtonElement>());
  const days = useMemo(() => buildCalendarGrid(month), [month]);
  const availabilityMap = useMemo(
    () => new Map(availability?.days.map((day) => [day.dateKey, day]) ?? []),
    [availability],
  );
  const enabledKeys = useMemo(
    () => days
      .filter((date) => date.getMonth() === month.getMonth())
      .map(toDateKey)
      .filter((dateKey) => availabilityMap.get(dateKey)?.available),
    [availabilityMap, days, month],
  );
  const [focusedDate, setFocusedDate] = useState('');

  useEffect(() => {
    if (selectedDate && enabledKeys.includes(selectedDate)) setFocusedDate(selectedDate);
    else setFocusedDate(enabledKeys[0] ?? '');
  }, [enabledKeys, selectedDate]);

  const currentMonthKey = month.getFullYear() * 12 + month.getMonth();
  const minMonthKey = minMonth.getFullYear() * 12 + minMonth.getMonth();
  const maxMonthKey = maxMonth.getFullYear() * 12 + maxMonth.getMonth();

  const moveFocus = (currentKey: string, offset: number) => {
    const currentIndex = days.findIndex((date) => toDateKey(date) === currentKey);
    if (currentIndex < 0) return;
    const step = offset < 0 ? -1 : 1;
    for (let index = currentIndex + offset; index >= 0 && index < days.length; index += step) {
      const key = toDateKey(days[index]);
      if (enabledKeys.includes(key)) {
        setFocusedDate(key);
        requestAnimationFrame(() => buttonRefs.current.get(key)?.focus());
        return;
      }
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, dateKey: string) => {
    const dateIndex = days.findIndex((date) => toDateKey(date) === dateKey);
    if (dateIndex < 0) return;
    let offset: number | null = null;
    if (event.key === 'ArrowLeft') offset = -1;
    if (event.key === 'ArrowRight') offset = 1;
    if (event.key === 'ArrowUp') offset = -7;
    if (event.key === 'ArrowDown') offset = 7;
    if (event.key === 'Home') offset = -(dateIndex % 7);
    if (event.key === 'End') offset = 6 - (dateIndex % 7);
    if (offset !== null) {
      event.preventDefault();
      moveFocus(dateKey, offset);
      return;
    }
    if (event.key === 'PageUp' && currentMonthKey > minMonthKey) {
      event.preventDefault();
      onMonthChange(addMonths(month, -1));
    }
    if (event.key === 'PageDown' && currentMonthKey < maxMonthKey) {
      event.preventDefault();
      onMonthChange(addMonths(month, 1));
    }
  };

  return (
    <div className={`booking-calendar${loading ? ' booking-calendar--loading' : ''}`} aria-busy={loading}>
      <div className="booking-calendar-header">
        <button
          type="button"
          className="booking-calendar-nav"
          aria-label="Previous month"
          disabled={currentMonthKey <= minMonthKey}
          onClick={() => onMonthChange(addMonths(month, -1))}
        >
          ←
        </button>
        <h4>{startOfMonth(month).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</h4>
        <button
          type="button"
          className="booking-calendar-nav"
          aria-label="Next month"
          disabled={currentMonthKey >= maxMonthKey}
          onClick={() => onMonthChange(addMonths(month, 1))}
        >
          →
        </button>
      </div>
      <div className="booking-calendar-weekdays" aria-hidden="true">
        {WEEKDAYS.map((day) => <span key={day}>{day}</span>)}
      </div>
      <div className="booking-calendar-grid" role="grid" aria-label="Appointment dates">
        {days.map((date) => {
          const dateKey = toDateKey(date);
          const state = availabilityMap.get(dateKey);
          const outsideMonth = date.getMonth() !== month.getMonth();
          const disabled = outsideMonth || !state?.available || loading;
          const selected = dateKey === selectedDate;
          const classNames = [
            'booking-calendar-day',
            outsideMonth ? 'is-outside' : '',
            state?.isToday ? 'is-today' : '',
            state?.reason ? `is-${state.reason}` : '',
            selected ? 'is-selected' : '',
          ].filter(Boolean).join(' ');

          return (
            <button
              key={dateKey}
              ref={(node) => {
                if (node) buttonRefs.current.set(dateKey, node);
                else buttonRefs.current.delete(dateKey);
              }}
              type="button"
              role="gridcell"
              className={classNames}
              disabled={disabled}
              tabIndex={!disabled && dateKey === focusedDate ? 0 : -1}
              aria-selected={selected}
              aria-label={date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
              title={state?.reason ? `Unavailable: ${state.reason.replace('-', ' ')}` : undefined}
              onFocus={() => setFocusedDate(dateKey)}
              onKeyDown={(event) => handleKeyDown(event, dateKey)}
              onClick={() => onSelectDate(dateKey)}
            >
              {date.getDate()}
            </button>
          );
        })}
      </div>
    </div>
  );
}

