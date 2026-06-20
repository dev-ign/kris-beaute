import { useEffect, useMemo, useState } from 'react';
import { addMonths, fromDateKey, startOfMonth } from '@/booking/calendar';
import type { MonthAvailability, SchedulingAdapter, TimeSlot } from '@/booking/types';
import BookingCalendar from './BookingCalendar';

interface DateTimeStepProps {
  adapter: SchedulingAdapter;
  serviceId: string;
  selectedDate: string;
  selectedTime: string;
  onSelectDate: (dateKey: string) => void;
  onSelectTime: (time: string) => void;
}

export default function DateTimeStep({
  adapter,
  serviceId,
  selectedDate,
  selectedTime,
  onSelectDate,
  onSelectTime,
}: DateTimeStepProps) {
  const minMonth = useMemo(() => startOfMonth(new Date()), []);
  const maxMonth = useMemo(() => addMonths(minMonth, 6), [minMonth]);
  const [month, setMonth] = useState(() => selectedDate ? startOfMonth(fromDateKey(selectedDate)) : minMonth);
  const [availability, setAvailability] = useState<MonthAvailability | null>(null);
  const [times, setTimes] = useState<TimeSlot[]>([]);
  const [loadingMonth, setLoadingMonth] = useState(true);
  const [loadingTimes, setLoadingTimes] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoadingMonth(true);
    adapter.getMonthAvailability(month).then((result) => {
      if (cancelled) return;
      setAvailability(result);
      setLoadingMonth(false);
    });
    return () => { cancelled = true; };
  }, [adapter, month]);

  useEffect(() => {
    let cancelled = false;
    if (!selectedDate || !serviceId) {
      setTimes([]);
      setLoadingTimes(false);
      return;
    }
    setLoadingTimes(true);
    adapter.getTimeSlots(selectedDate, serviceId).then((result) => {
      if (cancelled) return;
      setTimes(result);
      setLoadingTimes(false);
    });
    return () => { cancelled = true; };
  }, [adapter, selectedDate, serviceId]);

  const selectDate = (dateKey: string) => {
    onSelectDate(dateKey);
    onSelectTime('');
  };

  const selectedDateLabel = selectedDate
    ? fromDateKey(selectedDate).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
    : 'Choose a date';

  return (
    <div className="booking-datetime-layout">
      <section className="booking-calendar-panel" aria-label="Choose an appointment date">
        <div className="booking-section-label">Select a date</div>
        <BookingCalendar
          month={month}
          minMonth={minMonth}
          maxMonth={maxMonth}
          availability={availability}
          selectedDate={selectedDate}
          loading={loadingMonth}
          onMonthChange={setMonth}
          onSelectDate={selectDate}
        />
      </section>

      <section className="booking-times-panel" aria-label="Choose an appointment time">
        <div className="booking-section-label">Available times</div>
        <h4>{selectedDateLabel}</h4>
        {!selectedDate ? (
          <div className="booking-time-empty">
            <p>Select an available date to see appointment times.</p>
          </div>
        ) : loadingTimes ? (
          <div className="booking-time-skeleton" aria-label="Loading appointment times">
            {[0, 1, 2, 3].map((item) => <span key={item} />)}
          </div>
        ) : times.length ? (
          <div className="booking-time-list">
            {times.map((slot) => (
              <button
                key={slot.id}
                type="button"
                className={selectedTime === slot.label ? 'is-selected' : ''}
                aria-pressed={selectedTime === slot.label}
                onClick={() => onSelectTime(slot.label)}
              >
                {slot.label}
              </button>
            ))}
          </div>
        ) : (
          <div className="booking-time-empty">
            <p>This date is fully reserved. Please choose another day.</p>
          </div>
        )}
      </section>
    </div>
  );
}

