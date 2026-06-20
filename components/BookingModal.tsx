import { useEffect, useMemo, useRef } from 'react';
import type { BookingRecord, BookingService, SchedulingAdapter } from '@/booking/types';
import BookingStepTransition from '@/components/booking/BookingStepTransition';
import DateTimeStep from '@/components/booking/DateTimeStep';
import ServiceSelectionStep from '@/components/booking/ServiceSelectionStep';

interface BookingModalProps {
  open: boolean;
  step: number;
  booking: BookingRecord;
  services: BookingService[];
  adapter: SchedulingAdapter;
  onClose: () => void;
  onNext: () => void;
  onBack: () => void;
  onPickService: (serviceId: string) => void;
  onPickDate: (dateKey: string) => void;
  onPickTime: (time: string) => void;
  onFieldChange: (field: keyof BookingRecord, value: string) => void;
}

const FOCUSABLE = 'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function CheckIcon() {
  return (
    <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" aria-hidden="true">
      <path d="M5 12l5 5L20 6" />
    </svg>
  );
}

export default function BookingModal({
  open,
  step,
  booking,
  services,
  adapter,
  onClose,
  onNext,
  onBack,
  onPickService,
  onPickDate,
  onPickTime,
  onFieldChange,
}: BookingModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const previousStepRef = useRef(step);
  const direction: 1 | -1 = step >= previousStepRef.current ? 1 : -1;

  useEffect(() => {
    previousStepRef.current = step;
  }, [step]);

  useEffect(() => {
    if (!open) return;
    openerRef.current = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const frame = requestAnimationFrame(() => closeButtonRef.current?.focus());

    const trapFocus = (event: KeyboardEvent) => {
      if (event.key !== 'Tab' || !dialogRef.current) return;
      const focusable = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', trapFocus);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('keydown', trapFocus);
      document.body.style.overflow = previousOverflow;
      openerRef.current?.focus();
    };
  }, [open]);

  useEffect(() => {
    if (!open || step === 1) return;
    requestAnimationFrame(() => headingRef.current?.focus());
  }, [open, step]);

  const selectedService = useMemo(
    () => services.find((service) => service.id === booking.service),
    [booking.service, services],
  );
  const serviceName = selectedService?.name ?? 'your selected service';
  const ok1 = Boolean(booking.service);
  const ok2 = Boolean(booking.date && booking.time);
  const ok3 = Boolean(booking.name && /.+@.+\..+/.test(booking.email));
  const currentStepValid = step === 1 ? ok1 : step === 2 ? ok2 : step === 3 ? ok3 : true;
  const nextLabel = step === 3 ? 'Confirm Request' : 'Continue';
  const stepTitles: Record<number, string> = {
    1: 'Choose Your Service',
    2: 'Choose Date & Time',
    3: 'Your Details',
    4: 'Request Received',
  };

  if (!open) return null;

  const bookingWhen = booking.date && booking.time
    ? `${new Date(`${booking.date}T12:00:00`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })} at ${booking.time}`
    : '';

  return (
    <div className="booking-backdrop" aria-hidden="false">
      <div
        ref={dialogRef}
        className="booking-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-dialog-title"
      >
        <header className="booking-dialog-header">
          <div>
            <div className="booking-kicker">Book Appointment</div>
            <h3 id="booking-dialog-title" ref={headingRef} tabIndex={-1}>{stepTitles[step]}</h3>
          </div>
          <button ref={closeButtonRef} type="button" className="booking-close" onClick={onClose} aria-label="Close booking">
            <span aria-hidden="true">×</span>
          </button>
        </header>

        <div className="booking-progress" aria-label={`Step ${Math.min(step, 3)} of 3`}>
          {[1, 2, 3].map((item) => (
            <span key={item} className={step >= item ? 'is-active' : ''} />
          ))}
        </div>

        <main className="booking-dialog-body" data-lenis-prevent>
          <BookingStepTransition key={step} direction={direction}>
            {step === 1 ? (
              <ServiceSelectionStep
                services={services}
                selectedServiceId={booking.service}
                onSelect={onPickService}
              />
            ) : null}

            {step === 2 ? (
              <DateTimeStep
                adapter={adapter}
                serviceId={booking.service}
                selectedDate={booking.date}
                selectedTime={booking.time}
                onSelectDate={onPickDate}
                onSelectTime={onPickTime}
              />
            ) : null}

            {step === 3 ? (
              <div className="booking-contact-step">
                <aside
                  className="booking-summary-card"
                  style={selectedService ? { backgroundImage: `url("${selectedService.image}")` } : undefined}
                >
                  <div className="booking-summary-card-content">
                    <div className="booking-section-label">Your appointment</div>
                    <h4>{serviceName}</h4>
                    <p>{bookingWhen}</p>
                    <span>{selectedService?.duration}</span>
                  </div>
                </aside>
                <div className="booking-contact-fields">
                  {([
                    { field: 'name' as const, label: 'Full Name', placeholder: 'Your name', type: 'text' },
                    { field: 'email' as const, label: 'Email', placeholder: 'you@email.com', type: 'email' },
                    { field: 'phone' as const, label: 'Phone', placeholder: '(000) 000-0000', type: 'tel', optional: true },
                  ]).map(({ field, label, placeholder, type, optional }) => (
                    <label key={field} className="booking-field">
                      <span>{label}{optional ? <em>Optional</em> : null}</span>
                      <input
                        type={type}
                        value={booking[field]}
                        onChange={(event) => onFieldChange(field, event.target.value)}
                        placeholder={placeholder}
                        autoComplete={field === 'name' ? 'name' : field === 'email' ? 'email' : 'tel'}
                      />
                    </label>
                  ))}
                </div>
              </div>
            ) : null}

            {step === 4 ? (
              <div className="booking-confirmation">
                <div className="booking-confirmation-icon"><CheckIcon /></div>
                <div className="booking-kicker">Thank you, {(booking.name || 'friend').split(' ')[0]}</div>
                <h4>Your request is with Kris.</h4>
                <p>
                  Your request for <strong>{serviceName}</strong> on <strong>{bookingWhen}</strong> has been received.
                  Kris will reply within 24–48 hours to confirm the appointment.
                </p>
                <div className="booking-confirmation-note">Use the close button when you&apos;re ready to return to the site.</div>
              </div>
            ) : null}
          </BookingStepTransition>
        </main>

        {step !== 4 ? (
          <footer className="booking-dialog-footer">
            <div className="booking-footer-summary">
              <span>{step === 1 ? 'Selected service' : step === 2 ? 'Appointment' : 'Request'}</span>
              <strong>
                {step === 1
                  ? selectedService?.name ?? 'Choose one option'
                  : step === 2
                    ? booking.date && booking.time ? bookingWhen : 'Choose a date and time'
                    : `${serviceName} · ${bookingWhen}`}
              </strong>
            </div>
            <div className="booking-footer-actions">
              {step > 1 ? <button type="button" className="booking-button-secondary" onClick={onBack}>Back</button> : null}
              <button
                type="button"
                className="booking-button-primary"
                disabled={!currentStepValid}
                onClick={onNext}
              >
                {nextLabel}
              </button>
            </div>
          </footer>
        ) : null}
      </div>
    </div>
  );
}
