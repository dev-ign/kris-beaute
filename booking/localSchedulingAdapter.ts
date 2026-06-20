import { addMonths, buildCalendarGrid, getDateState, getSlotsForDate, toDateKey } from './calendar';
import type { BookingRecord, BookingService, SchedulingAdapter } from './types';

const GOLD = '#A6864F';

const GRADS = {
  bridal: 'radial-gradient(120% 120% at 68% 22%, #F7ECE6 0%, #E9C9C2 45%, #C7A39A 78%, #9C7E78 100%)',
  soft: 'radial-gradient(120% 120% at 64% 24%, #F5E8D6 0%, #E7C9A6 50%, #C49E76 100%)',
  full: 'radial-gradient(120% 120% at 56% 24%, #D9C7B5 0%, #8B6F54 55%, #2E251C 100%)',
  event: 'radial-gradient(120% 120% at 60% 20%, #EAD9C4 0%, #B08F6B 55%, #5E4B38 100%)',
};

export const BOOKING_SERVICES: BookingService[] = [
  {
    id: 'bridal',
    name: 'Bridal Makeup',
    price: 'From $250',
    desc: 'Trial session + flawless day-of glam.',
    longDescription: 'A refined, camera-ready bridal look designed around your features, dress, setting, and the way you want to feel walking into the day.',
    duration: '90–120 min',
    tag: 'Bridal',
    image: '/images/services/service-bridal.webp',
    alt: 'Bride wearing luminous natural bridal makeup',
    bg: GRADS.bridal,
    includes: ['Personalized beauty consultation', 'Skin preparation and complexion work', 'Custom eye and lip design', 'Lashes and long-wear finishing', 'Day-of touch-up guidance'],
    preparation: 'Arrive with a clean, moisturized face. Bring veil, jewelry, and inspiration imagery when available.',
  },
  {
    id: 'soft-glam',
    name: 'Soft Glam',
    price: 'From $120',
    desc: 'Natural, radiant, everyday beauty.',
    longDescription: 'Polished, luminous artistry that enhances your natural structure while keeping skin fresh, dimensional, and unmistakably you.',
    duration: '60–75 min',
    tag: 'Signature',
    image: '/images/services/service-soft.webp',
    alt: 'Client wearing soft peach-toned glam makeup',
    bg: GRADS.soft,
    includes: ['Skin preparation', 'Natural complexion refinement', 'Softly defined eyes', 'Lashes when desired', 'Balanced lip and finishing mist'],
    preparation: 'Gently exfoliate the evening before and avoid trying new skincare products within 48 hours of your appointment.',
  },
  {
    id: 'full-glam',
    name: 'Full Glam',
    price: 'From $160',
    desc: 'Editorial, full-coverage artistry.',
    longDescription: 'A statement look with sculpted dimension, elevated eye artistry, and a perfected finish designed for flash photography and evening light.',
    duration: '75–90 min',
    tag: 'Editorial',
    image: '/images/services/service-full.webp',
    alt: 'Client wearing sophisticated evening full glam makeup',
    bg: GRADS.full,
    includes: ['Extended skin preparation', 'Full-coverage complexion', 'Sculpting and luminous detail', 'Custom eye design and lashes', 'Long-wear lip and setting'],
    preparation: 'Share wardrobe colors and your desired intensity ahead of time so the full look feels cohesive.',
  },
  {
    id: 'special-events',
    name: 'Special Events',
    price: 'From $140',
    desc: 'Galas, parties & photoshoots.',
    longDescription: 'A polished, occasion-specific look calibrated for your venue, photography, personal style, and the energy of the moment.',
    duration: '60–90 min',
    tag: 'Events',
    image: '/images/services/service-event.webp',
    alt: 'Client wearing polished bronze special-event makeup',
    bg: GRADS.event,
    includes: ['Event-focused consultation', 'Skin and complexion preparation', 'Customized eye and lip pairing', 'Optional lashes', 'Photography-ready finishing'],
    preparation: 'Bring a photo of your outfit and note whether the event is indoors, outdoors, daytime, or evening.',
  },
];

function createSampleBlockedDates(today = new Date()) {
  const nextMonth = addMonths(today, 1);
  const thirdMonth = addMonths(today, 3);
  return new Set([
    toDateKey(new Date(nextMonth.getFullYear(), nextMonth.getMonth(), 15, 12)),
    toDateKey(new Date(thirdMonth.getFullYear(), thirdMonth.getMonth(), 19, 12)),
  ]);
}

export const SAMPLE_BLOCKED_DATES = createSampleBlockedDates();

export const localSchedulingAdapter: SchedulingAdapter = {
  async getServices() {
    return BOOKING_SERVICES;
  },

  async getMonthAvailability(month) {
    return {
      monthKey: toDateKey(month).slice(0, 7),
      days: buildCalendarGrid(month).map((date) => getDateState(date, new Date(), SAMPLE_BLOCKED_DATES)),
    };
  },

  async getTimeSlots(dateKey, _serviceId) {
    return getSlotsForDate(dateKey, new Date(), SAMPLE_BLOCKED_DATES).map((label) => ({
      id: `${dateKey}-${label.replace(/\W+/g, '-').toLowerCase()}`,
      label,
    }));
  },

  async submitRequest(_booking: BookingRecord) {
    return {
      requestId: `KB-${Date.now().toString(36).toUpperCase()}`,
      status: 'received',
    };
  },
};

export { GOLD };
