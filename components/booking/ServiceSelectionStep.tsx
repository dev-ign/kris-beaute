import { useEffect, useMemo, useState } from 'react';
import type { BookingService } from '@/booking/types';

interface ServiceSelectionStepProps {
  services: BookingService[];
  selectedServiceId: string;
  onSelect: (serviceId: string) => void;
}

export default function ServiceSelectionStep({ services, selectedServiceId, onSelect }: ServiceSelectionStepProps) {
  const [previewServiceId, setPreviewServiceId] = useState(selectedServiceId || services[0]?.id || '');

  useEffect(() => {
    setPreviewServiceId(selectedServiceId || services[0]?.id || '');
  }, [selectedServiceId, services]);

  const preview = useMemo(
    () => services.find((service) => service.id === previewServiceId) ?? services[0],
    [previewServiceId, services],
  );

  if (!preview) return null;

  const chooseService = (serviceId: string) => {
    setPreviewServiceId(serviceId);
    onSelect(serviceId);
  };

  return (
    <div className="booking-service-layout">
      <div className="booking-service-list" aria-label="Makeup services">
        <div className="booking-section-label">Choose a service</div>
        {services.map((service) => {
          const selected = selectedServiceId === service.id;
          return (
            <button
              key={service.id}
              type="button"
              className={`booking-service-option${selected ? ' is-selected' : ''}`}
              aria-pressed={selected}
              onClick={() => chooseService(service.id)}
            >
              <span className="booking-service-swatch" style={{ backgroundImage: `url(${service.image})`, backgroundSize: 'cover', backgroundPosition: 'center top' }} />
              <span className="booking-service-option-copy">
                <strong>{service.name}</strong>
                <small>{service.duration}</small>
              </span>
              <span className="booking-service-option-price">{service.price}</span>
            </button>
          );
        })}
      </div>

      <article className="booking-service-detail" aria-live="polite">
        <div className="booking-service-detail-meta">
          <span>{preview.tag}</span>
          <span>{preview.duration}</span>
        </div>
        <h4>{preview.name}</h4>
        <div className="booking-service-detail-price">{preview.price}</div>
        <p>{preview.longDescription}</p>
        <div className="booking-service-includes">
          <div className="booking-section-label">Your appointment includes</div>
          <ul>
            {preview.includes.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>
        <aside className="booking-preparation-note">
          <strong>Before your appointment</strong>
          <span>{preview.preparation}</span>
        </aside>
      </article>
    </div>
  );
}

