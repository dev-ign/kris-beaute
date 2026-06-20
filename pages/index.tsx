import { useEffect, useRef, useState, useCallback } from 'react';
import Image from 'next/image';
import BookingModal from '@/components/BookingModal';
import MobileMenu from '@/components/MobileMenu';
import { useScrollExperience } from '@/hooks/useScrollExperience';
import { BOOKING_SERVICES, localSchedulingAdapter } from '@/booking/localSchedulingAdapter';
import type { BookingRecord } from '@/booking/types';

const GOLD = '#A6864F';

const GRADS = {
  bridal: 'radial-gradient(120% 120% at 68% 22%, #F7ECE6 0%, #E9C9C2 45%, #C7A39A 78%, #9C7E78 100%)',
  soft:   'radial-gradient(120% 120% at 64% 24%, #F5E8D6 0%, #E7C9A6 50%, #C49E76 100%)',
  event:  'radial-gradient(120% 120% at 60% 20%, #EAD9C4 0%, #B08F6B 55%, #5E4B38 100%)',
  full:   'radial-gradient(120% 120% at 56% 24%, #D9C7B5 0%, #8B6F54 55%, #2E251C 100%)',
  studio: 'radial-gradient(120% 120% at 66% 20%, #F4ECE0 0%, #D7C2A6 55%, #A88E6B 100%)',
  detail: 'radial-gradient(120% 120% at 62% 18%, #F3DDD4 0%, #C99482 48%, #704C42 100%)',
};

const POSTS = [
  { label: 'Bridal Reel', kind: 'reel', headline: { lead: 'Luxury Makeup For', accent: 'Every Occasion', trail: '' }, sub: 'Luxury makeup services designed to make you feel confident, beautiful, and camera-ready for life’s most important moments.', likes: 1284, comments: 96, image: '/images/hero/hero-bridal.webp', alt: 'Luxury outdoor wedding ceremony framed by abundant flowers at sunset', overlay: 'linear-gradient(180deg,rgba(19,13,9,.28) 0%,rgba(19,13,9,.12) 48%,rgba(19,13,9,.62) 100%),linear-gradient(90deg,rgba(25,16,12,.94) 0%,rgba(43,27,20,.76) 40%,rgba(64,40,29,.45) 72%,rgba(64,40,29,.30) 100%)', objectPosition: '52% center', thumbnailPosition: '52% center' },
  { label: 'Soft Glam', kind: 'photo', headline: { lead: 'Effortless Beauty For', accent: 'Any Occasion', trail: '' }, sub: 'Natural, radiant looks that enhance — never mask — your features, designed to feel like you on your best day.', likes: 842, comments: 41, image: '/images/hero/hero-soft.webp', alt: 'Woman wearing refined soft glam in warm diffused studio light', overlay: 'linear-gradient(180deg,rgba(22,16,11,.25) 0%,rgba(22,16,11,.12) 48%,rgba(22,16,11,.62) 100%),linear-gradient(90deg,rgba(34,24,17,.93) 0%,rgba(74,51,33,.72) 45%,rgba(111,77,49,.39) 100%)', objectPosition: 'center center', thumbnailPosition: '62% center' },
  { label: 'Event Glam', kind: 'reel', headline: { lead: 'Look Your Best For', accent: 'Every Special Moment', trail: '' }, sub: 'Camera-ready glam for galas, parties, and milestone celebrations that deserve to be remembered.', likes: 967, comments: 58, image: '/images/hero/hero-event.webp', alt: 'Woman with polished bronze event makeup against a warm studio background', overlay: 'linear-gradient(180deg,rgba(18,12,8,.26) 0%,rgba(18,12,8,.12) 48%,rgba(18,12,8,.66) 100%),linear-gradient(90deg,rgba(28,18,12,.94) 0%,rgba(61,39,25,.75) 46%,rgba(83,51,31,.43) 100%)', objectPosition: 'center center', thumbnailPosition: '60% center' },
  { label: 'Full Glam', kind: 'photo', headline: { lead: 'Bold, Radiant,', accent: 'Unforgettable', trail: '' }, sub: 'Full-coverage artistry with a luxe, editorial finish for the moments you want to own the room.', likes: 1530, comments: 112, image: '/images/hero/hero-full.webp', alt: 'Woman with sophisticated full glam makeup in a deep cocoa studio setting', overlay: 'linear-gradient(180deg,rgba(13,8,8,.24) 0%,rgba(13,8,8,.14) 48%,rgba(13,8,8,.68) 100%),linear-gradient(90deg,rgba(17,10,10,.95) 0%,rgba(46,23,25,.78) 46%,rgba(61,28,31,.48) 100%)', objectPosition: 'center center', thumbnailPosition: '58% center' },
  { label: 'In The Studio', kind: 'reel', headline: { lead: 'The Art Behind', accent: 'Every Face', trail: '' }, sub: 'A look inside the Kris Beauté studio — where precision, care, and a little magic come together.', likes: 705, comments: 33, image: '/images/hero/hero-studio.webp', alt: 'Luxury beauty event with artists applying makeup at illuminated stations', overlay: 'linear-gradient(180deg,rgba(17,13,9,.28) 0%,rgba(17,13,9,.12) 48%,rgba(17,13,9,.65) 100%),linear-gradient(90deg,rgba(23,17,12,.95) 0%,rgba(52,40,29,.77) 42%,rgba(85,65,46,.43) 100%)', objectPosition: '58% center', thumbnailPosition: '61% center' },
  { label: 'Beauty Detail', kind: 'photo', headline: { lead: 'Beauty Lives In', accent: 'The Details', trail: '' }, sub: 'Thoughtful finishing touches, luminous skin, and artistry tailored to the features that make you uniquely you.', likes: 1186, comments: 74, image: '/images/hero/hero-detail.webp', alt: 'Premium nude-toned makeup products arranged on a marble vanity', overlay: 'linear-gradient(180deg,rgba(25,16,14,.24) 0%,rgba(25,16,14,.1) 48%,rgba(25,16,14,.60) 100%),linear-gradient(90deg,rgba(33,21,20,.94) 0%,rgba(76,49,45,.74) 44%,rgba(130,92,82,.38) 100%)', objectPosition: '54% center', thumbnailPosition: '52% center' },
];

const SERVICES = BOOKING_SERVICES;

const TRANS = [
  { label: 'Bridal', beforeImage: '/images/transformations/transform-bridal-before.webp', afterImage: '/images/transformations/transform-bridal-after.webp', alt: 'Bridal makeup transformation on a client with deep brown skin' },
  { label: 'Soft Glam', beforeImage: '/images/transformations/transform-soft-before.webp', afterImage: '/images/transformations/transform-soft-after.webp', alt: 'Soft glam makeup transformation on an East Asian client' },
  { label: 'Full Glam', beforeImage: '/images/transformations/transform-full-before.webp', afterImage: '/images/transformations/transform-full-after.webp', alt: 'Full glam makeup transformation on a client with olive skin' },
];

const TESTI = [
  { quote: 'I’ve trusted Kris with my glam for every important moment of my life. She just gets me — every single time.', name: 'Juliana Hernandez', role: 'Bride', bg: GRADS.bridal },
  { quote: 'Kris has been doing my makeup for years and I refuse to go to anyone else. Pure artistry and care.', name: 'Mariah Gale', role: 'Returning Client', bg: GRADS.soft },
  { quote: 'My experience with Kris went beyond makeup. She created such a calm, confident moment for me.', name: 'Ana Belliard', role: 'Event Glam', bg: GRADS.event },
];

interface InstagramItem {
  image?: string;
  background?: string;
  alt: string;
  objectPosition?: string;
}

const INSTA_ITEMS: InstagramItem[] = [
  { image: '/images/instagram/instagram-bridal.webp', alt: 'Natural bridal beauty portrait', objectPosition: '68% center' },
  { image: '/images/instagram/instagram-studio.webp', alt: 'Beauty portrait photographed in a warm studio', objectPosition: '64% center' },
  { image: '/images/instagram/instagram-detail.webp', alt: 'Close-up portrait highlighting refined makeup detail', objectPosition: '62% center' },
  { background: GRADS.studio, alt: 'Kris Beauté studio mood' },
  { background: GRADS.event, alt: 'Kris Beauté event mood' },
  { background: GRADS.bridal, alt: 'Kris Beauté bridal mood' },
];
function fmt(n: number) {
  return n >= 1000 ? (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k' : String(n);
}

function HeartIcon({ color }: { color: string }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill={color}>
      <path d="M12 21s-7.5-4.6-10-9.3C.3 8.4 1.6 5 4.8 5c2 0 3.2 1.2 3.2 1.2S9.2 5 11.2 5c.3 0 .6 0 .8.1C13 5 14 5 14.8 5 18 5 19.7 8.4 18 11.7 15.5 16.4 12 21 12 21z" />
    </svg>
  );
}

function CommentIcon({ color }: { color: string }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8">
      <path d="M21 11.5a8.4 8.4 0 0 1-12 7.6L3 21l1.9-5.7A8.4 8.4 0 1 1 21 11.5z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" className="instagram-icon-dot" />
    </svg>
  );
}

function GoogleIcon() {
  return (
    <svg className="google-review-logo" viewBox="0 0 24 24" role="img" aria-label="Google">
      <path fill="#4285F4" d="M21.6 12.23c0-.71-.06-1.4-.18-2.07H12v3.92h5.38a4.6 4.6 0 0 1-2 3.02v2.54h3.24c1.9-1.75 2.98-4.33 2.98-7.41Z" />
      <path fill="#34A853" d="M12 22c2.7 0 4.97-.9 6.62-2.36l-3.24-2.54c-.9.6-2.05.96-3.38.96-2.6 0-4.81-1.76-5.6-4.13H3.06v2.62A10 10 0 0 0 12 22Z" />
      <path fill="#FBBC05" d="M6.4 13.93A6.02 6.02 0 0 1 6.09 12c0-.67.11-1.32.31-1.93V7.45H3.06A10 10 0 0 0 2 12c0 1.63.39 3.17 1.06 4.55l3.34-2.62Z" />
      <path fill="#EA4335" d="M12 5.94c1.47 0 2.79.5 3.82 1.5l2.87-2.87A9.63 9.63 0 0 0 12 2a10 10 0 0 0-8.94 5.45l3.34 2.62c.79-2.37 3-4.13 5.6-4.13Z" />
    </svg>
  );
}


const EMPTY_BOOKING: BookingRecord = { service: '', date: '', time: '', name: '', email: '', phone: '' };

export default function Home() {
  const [active, setActive] = useState(0);
  const [baSlider, setBaSlider] = useState(50);
  const [activeTrans, setActiveTrans] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalStep, setModalStep] = useState(1);
  const [booking, setBooking] = useState<BookingRecord>(EMPTY_BOOKING);
  const [navOpen, setNavOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [navCompact, setNavCompact] = useState(false);
  const [transLoading, setTransLoading] = useState(false);

  const pageRef = useRef<HTMLDivElement>(null);
  const heroBgRef = useRef<HTMLDivElement>(null);
  const navCompactRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const transLoadTokenRef = useRef(0);
  const transLoadedCountRef = useRef(0);
  useScrollExperience(pageRef, modalOpen || navOpen);

  // Mobile detection
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 860);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  // Parallax and navbar state
  useEffect(() => {
    const onScroll = () => {
      if (heroBgRef.current) {
        heroBgRef.current.style.transform = `translate3d(0,${window.scrollY * 0.16}px,0)`;
      }
      const shouldCompact = window.scrollY >= 140;
      if (shouldCompact !== navCompactRef.current) {
        navCompactRef.current = shouldCompact;
        setNavCompact(shouldCompact);
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Autoplay
  const startTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setActive((a) => (a + 1) % POSTS.length);
    }, 6000);
  }, []);

  useEffect(() => {
    startTimer();
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [startTimer]);

  useEffect(() => {
    if (modalOpen || navOpen) {
      if (timerRef.current) clearInterval(timerRef.current);
    } else {
      startTimer();
    }
  }, [modalOpen, navOpen, startTimer]);

  const openModal = (service?: string) => {
    setBooking(service ? { ...EMPTY_BOOKING, service } : EMPTY_BOOKING);
    setModalStep(1);
    setModalOpen(true);
    setNavOpen(false);
  };

  const closeModal = () => {
    setModalOpen(false);
    setModalStep(1);
    setBooking(EMPTY_BOOKING);
  };

  const handleNext = () => {
    const ok1 = !!booking.service;
    const ok2 = !!booking.date && !!booking.time;
    const ok3 = !!booking.name && /.+@.+\..+/.test(booking.email);
    const curOk = modalStep === 1 ? ok1 : modalStep === 2 ? ok2 : modalStep === 3 ? ok3 : true;
    if (curOk) setModalStep((s) => Math.min(4, s + 1));
  };

  const selectTransformation = (index: number) => {
    if (index === activeTrans) return;
    transLoadTokenRef.current += 1;
    transLoadedCountRef.current = 0;
    setTransLoading(true);
    setBaSlider(50);
    setActiveTrans(index);
  };

  const settleTransformationImage = (token: number) => {
    if (token !== transLoadTokenRef.current) return;
    transLoadedCountRef.current += 1;
    if (transLoadedCountRef.current >= 2) setTransLoading(false);
  };

  const ap = POSTS[active];
  const transLoadToken = transLoadTokenRef.current;

  return (
    <div ref={pageRef} style={{ minHeight: '100%', background: '#F4ECE1', overflowX: 'hidden' }}>

      {/* NAV */}
      <header
        className={`site-header${navCompact ? ' site-header--compact' : ''}`}
      >
        <div className="site-header-inner">
          <a
            href="#top"
            className="site-logo"
          >
            KRIS&nbsp;BEAUTÉ
          </a>

          <nav className="site-nav">
            <a href="#top">Home</a>
            <a href="#services">Services</a>
            <a href="#about">About</a>
            <a href="#contact">Contact</a>
            <button
              onClick={() => openModal()}
              className="site-nav-book"
            >
              Book Appointment
            </button>
          </nav>
          <button
            onClick={() => setNavOpen(true)}
            aria-label="Menu"
            className="site-menu-button"
          >
            {[0, 1, 2].map((i) => (
              <span key={i} />
            ))}
          </button>
        </div>
      </header>

      {/* MOBILE MENU */}
      <MobileMenu
        open={navOpen}
        onClose={() => setNavOpen(false)}
        onBook={() => openModal()}
      />

      {/* HERO */}
      <section id="top" className="hero" data-reveal-section>
        <div ref={heroBgRef} className="hero-background">
          {POSTS.map((p, i) => (
            <div
              key={i}
              className="hero-background-slide"
              style={{
                opacity: i === active ? 1 : 0,
                transform: `scale(${i === active ? 1.04 : 1.14})`,
              }}
            >
              <Image
                src={p.image}
                alt={p.alt}
                fill
                priority={i === 0}
                sizes="100vw"
                style={{ objectFit: 'cover', objectPosition: p.objectPosition }}
              />
            </div>
          ))}
        </div>

        <div className="hero-overlay" style={{ background: ap.overlay }} />

        <div className="hero-content">
          <div className="hero-content-inner">
            <div className="hero-copy" data-reveal>
              <h1 className="hero-title">
                {ap.headline.lead}{' '}
                <span className="title-accent">{ap.headline.accent}</span>
                {ap.headline.trail ? ` ${ap.headline.trail}` : ''}
              </h1>
              <p className="hero-subtitle">{ap.sub}</p>
              <div className="hero-actions">
                <button className="hero-cta" onClick={() => openModal()}>
                  Book Appointment
                </button>
              </div>
              <div className="google-review" aria-label="Rated 5 out of 5 from 48 Google reviews">
                <GoogleIcon />
                <div className="google-review-content">
                  <div className="google-review-rating">
                    <span className="google-review-stars" aria-hidden="true">★★★★★</span>
                    <span>5.0 · 48 Google reviews</span>
                  </div>
                  <span className="google-review-trust">Trusted by clients for every special moment</span>
                </div>
              </div>
            </div>

            <aside className="hero-social" aria-label="Featured looks" data-reveal>
              <div className="hero-instagram-label">
                <InstagramIcon />
                <span>@krisbeaute</span>
              </div>
              <div className="hero-slide-selectors">
                {POSTS.map((p, i) => (
                  <button
                    key={i}
                    type="button"
                    className="hero-slide-selector"
                    onClick={() => { setActive(i); startTimer(); }}
                    title={p.label}
                    aria-label={`Show ${p.label}`}
                    aria-pressed={i === active}
                    style={{
                      backgroundImage: `url(${p.image})`,
                      backgroundSize: 'cover',
                      backgroundPosition: p.thumbnailPosition,
                      border: `2px solid ${i === active ? GOLD : 'rgba(244,236,225,.4)'}`,
                      boxShadow: i === active ? '0 0 0 4px rgba(166,134,79,.22)' : 'none',
                      transform: `scale(${i === active ? 1.08 : 1})`,
                    }}
                  />
                ))}
              </div>
              <div className="hero-stats">
                <span className="hero-stat">
                  <HeartIcon color="#C2A36A" /> {fmt(ap.likes)}
                </span>
                <span className="hero-stat">
                  <CommentIcon color="#C2A36A" /> {fmt(ap.comments)}
                </span>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section
        id="services"
        data-reveal-section
        style={{
          background: '#F4ECE1',
          padding: 'clamp(72px,10vh,128px) clamp(20px,5vw,72px)',
          scrollMarginTop: '80px',
        }}
      >
        <div style={{ maxWidth: '1320px', margin: '0 auto' }}>
          <div data-reveal style={{ textAlign: 'center', marginBottom: 'clamp(40px,6vh,72px)' }}>
            <h2 style={{ fontFamily: "'Bodoni Moda', serif", fontWeight: 500, fontSize: 'clamp(2.2rem,4.5vw,3.6rem)', margin: 0, letterSpacing: '-.5px' }}>
              Curated <span className="title-accent">Glam</span>, Every Occasion
            </h2>
          </div>
          <div className="services-grid">
            {SERVICES.map((s) => (
              <button
                key={s.name}
                type="button"
                className="service-card"
                data-reveal
                aria-label={`Book ${s.name}`}
                onClick={() => openModal(s.id)}
              >
                <Image
                  src={s.image}
                  alt={s.alt}
                  fill
                  sizes="(max-width: 560px) 100vw, (max-width: 1100px) 50vw, 25vw"
                  className="service-card-image"
                />
                <div className="service-card-overlay" />
                <div className="service-card-tag">{s.tag}</div>
                <div className="service-card-content">
                  <h3>{s.name}</h3>
                  <p>{s.desc}</p>
                  <div className="service-card-meta">
                    <span className="service-card-price">{s.price}</span>
                    <span className="service-card-action">Book Now →</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* TRANSFORMATIONS */}
      <section data-reveal-section style={{ background: '#17140E', color: '#F4ECE1', padding: 'clamp(72px,10vh,128px) clamp(20px,5vw,72px)', scrollMarginTop: '80px' }}>
        <div style={{ maxWidth: '1080px', margin: '0 auto' }}>
          <div data-reveal style={{ textAlign: 'center', marginBottom: 'clamp(36px,5vh,56px)' }}>
            <h2 style={{ fontFamily: "'Bodoni Moda', serif", fontWeight: 500, fontSize: 'clamp(2.2rem,4.5vw,3.6rem)', margin: 0, letterSpacing: '-.5px' }}>The <span className="title-accent">Transformation</span></h2>
          </div>
          <div
            className="transformation-frame"
            data-reveal
            style={{
              position: 'relative',
              maxWidth: '760px',
              margin: '0 auto',
              aspectRatio: '4/5',
              overflow: 'hidden',
              userSelect: 'none',
              boxShadow: '0 40px 80px -40px rgba(0,0,0,.6)',
            }}
          >
            {/* Before */}
            <div style={{ position: 'absolute', inset: 0 }}>
              <Image
                key={`before-${activeTrans}-${transLoadToken}`}
                src={TRANS[activeTrans].beforeImage}
                alt={`Before ${TRANS[activeTrans].alt}`}
                fill
                sizes="(max-width: 800px) 100vw, 760px"
                style={{ objectFit: 'cover' }}
                onLoad={() => settleTransformationImage(transLoadToken)}
                onError={() => settleTransformationImage(transLoadToken)}
              />
            </div>
            <div style={{ position: 'absolute', left: '16px', bottom: '16px', zIndex: 2, fontSize: '11px', letterSpacing: '.24em', textTransform: 'uppercase', background: 'rgba(20,16,11,.4)', backdropFilter: 'blur(4px)', padding: '7px 13px' }}>Before</div>
            {/* After */}
            <div style={{ position: 'absolute', inset: 0, clipPath: `inset(0 ${100 - baSlider}% 0 0)` }}>
              <Image
                key={`after-${activeTrans}-${transLoadToken}`}
                src={TRANS[activeTrans].afterImage}
                alt={`After ${TRANS[activeTrans].alt}`}
                fill
                sizes="(max-width: 800px) 100vw, 760px"
                style={{ objectFit: 'cover' }}
                onLoad={() => settleTransformationImage(transLoadToken)}
                onError={() => settleTransformationImage(transLoadToken)}
              />
            </div>
            <div style={{ position: 'absolute', right: '16px', bottom: '16px', zIndex: 2, fontSize: '11px', letterSpacing: '.24em', textTransform: 'uppercase', background: 'rgba(166,134,79,.55)', backdropFilter: 'blur(4px)', padding: '7px 13px', color: '#fff' }}>After</div>
            {/* Handle */}
            <div
              style={{
                position: 'absolute',
                top: 0,
                bottom: 0,
                left: `${baSlider}%`,
                width: '2px',
                background: '#F4ECE1',
                transform: 'translateX(-1px)',
                zIndex: 2,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                pointerEvents: 'none',
              }}
            >
              <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#F4ECE1', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 14px rgba(0,0,0,.4)' }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#17140E" strokeWidth="2">
                  <path d="M9 7l-5 5 5 5M15 7l5 5-5 5" />
                </svg>
              </div>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={baSlider}
              onChange={(e) => setBaSlider(Number(e.target.value))}
              disabled={transLoading}
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', margin: 0, opacity: 0, cursor: 'ew-resize', zIndex: 3 }}
            />
            {transLoading && (
              <div className="transformation-loader" role="status" aria-live="polite">
                <span className="transformation-spinner" aria-hidden="true" />
                <span className="sr-only">Loading transformation</span>
              </div>
            )}
          </div>
          <div className="transformation-tabs" data-reveal>
            {TRANS.map((t, i) => (
              <button
                key={t.label}
                onClick={() => selectTransformation(i)}
                aria-pressed={activeTrans === i}
                style={{
                  padding: '9px 18px',
                  fontSize: '11px',
                  letterSpacing: '.14em',
                  textTransform: 'uppercase',
                  cursor: 'pointer',
                  border: `1px solid ${activeTrans === i ? GOLD : 'rgba(244,236,225,.3)'}`,
                  background: activeTrans === i ? 'rgba(166,134,79,.2)' : 'transparent',
                  color: activeTrans === i ? '#F4ECE1' : 'rgba(244,236,225,.7)',
                  transition: 'all .3s ease',
                }}
              >
                {t.label}
              </button>
            ))}
          </div>
          <p className="transformation-disclaimer">Concept imagery shown for demonstration.</p>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section id="reviews" data-reveal-section style={{ background: '#EFE2D3', padding: 'clamp(72px,10vh,128px) clamp(20px,5vw,72px)', scrollMarginTop: '80px' }}>
        <div style={{ maxWidth: '1240px', margin: '0 auto' }}>
          <div data-reveal style={{ textAlign: 'center', marginBottom: 'clamp(44px,6vh,72px)' }}>
            <h2 style={{ fontFamily: "'Bodoni Moda', serif", fontWeight: 500, fontSize: 'clamp(2.2rem,4.5vw,3.6rem)', margin: 0, letterSpacing: '-.5px' }}>Loved by <span className="title-accent">Every Client</span></h2>
          </div>
          <div className="testimonials-grid">
            {TESTI.map((t) => (
              <div key={t.name} data-reveal style={{ display: 'flex', flexDirection: 'column' }}>
                <div style={{ fontFamily: "'Bodoni Moda', serif", fontSize: '54px', lineHeight: 1, color: GOLD, marginBottom: '8px' }}>&ldquo;</div>
                <p style={{ fontFamily: "'Bodoni Moda', serif", fontStyle: 'italic', fontSize: 'clamp(1.15rem,1.5vw,1.35rem)', lineHeight: 1.5, color: '#2A251D', margin: '0 0 28px', flex: 1 }}>{t.quote}</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <div style={{ width: '50px', height: '50px', borderRadius: '50%', background: t.bg, flex: 'none' }} />
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: 500, letterSpacing: '.02em', color: '#17140E' }}>{t.name}</div>
                    <div style={{ fontSize: '11px', letterSpacing: '.16em', textTransform: 'uppercase', color: GOLD, marginTop: '3px' }}>{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* MEET KRIS */}
      <section id="about" data-reveal-section style={{ background: '#FBF7F1', padding: 'clamp(72px,10vh,128px) clamp(20px,5vw,72px)', scrollMarginTop: '80px' }}>
        <div style={{ maxWidth: '1240px', margin: '0 auto', display: 'flex', gap: 'clamp(36px,6vw,80px)', alignItems: 'center', flexWrap: 'wrap' }}>
          <div
            data-reveal
            style={{
              flex: '1 1 360px',
              minWidth: '300px',
              aspectRatio: '4/5',
              maxWidth: '480px',
              background: 'radial-gradient(120% 120% at 55% 25%, #D9C7B5 0%, #8B6F54 55%, #2E251C 100%)',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <div style={{ position: 'absolute', left: '20px', bottom: '20px', fontSize: '11px', letterSpacing: '.22em', textTransform: 'uppercase', color: 'rgba(255,255,255,.85)', background: 'rgba(20,16,11,.3)', backdropFilter: 'blur(4px)', padding: '7px 13px' }}>
              Portrait · Krisleidy
            </div>
          </div>
          <div data-reveal className="about-text" style={{ flex: '1 1 380px', minWidth: '300px' }}>
            <h2 style={{ fontFamily: "'Bodoni Moda', serif", fontWeight: 500, fontSize: 'clamp(2.2rem,4.5vw,3.4rem)', margin: '0 0 24px', letterSpacing: '-.5px' }}><span className="title-accent">Krisleidy</span> Ferreira</h2>
            <p style={{ fontSize: '16px', lineHeight: 1.75, color: '#4A4036', margin: '0 0 18px' }}>
              A professional makeup artist specializing in soft glam, natural, and everyday looks — approaching every client with care, precision, and a passion for artistry that feels both elevated and authentic.
            </p>
            <p style={{ fontSize: '16px', lineHeight: 1.75, color: '#4A4036', margin: '0 0 32px' }}>
              Her work goes beyond makeup. She creates moments of confidence, self-expression, and transformation — because people book artists, not businesses.
            </p>
            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'center' }}>
              <button
                onClick={() => openModal()}
                style={{
                  background: '#17140E',
                  color: '#F4ECE1',
                  border: 'none',
                  padding: '16px 32px',
                  fontSize: '12px',
                  letterSpacing: '.18em',
                  textTransform: 'uppercase',
                  cursor: 'pointer',
                  fontWeight: 500,
                  transition: 'background .4s ease',
                }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = GOLD; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = '#17140E'; }}
              >
                Book With Kris
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* INSTAGRAM STRIP */}
      <section data-reveal-section style={{ background: '#F4ECE1', padding: 'clamp(64px,9vh,112px) clamp(20px,5vw,72px)' }}>
        <div style={{ maxWidth: '1320px', margin: '0 auto' }}>
          <div data-reveal className="instagram-header" style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', marginBottom: '32px' }}>
            <div>
              <h2 style={{ fontFamily: "'Bodoni Moda', serif", fontWeight: 500, fontSize: 'clamp(1.9rem,3.5vw,2.8rem)', margin: 0, letterSpacing: '-.5px' }}><span className="title-accent">@krisbeaute</span></h2>
            </div>
            <a href="https://instagram.com/" target="_blank" rel="noopener" style={{ fontSize: '12px', letterSpacing: '.18em', textTransform: 'uppercase', color: '#17140E', textDecoration: 'none', borderBottom: '1px solid #17140E', paddingBottom: '4px' }}>
              Follow on Instagram →
            </a>
          </div>
          <div className="instagram-grid">
            {INSTA_ITEMS.map((item, i) => (
              <a
                key={i}
                href="https://instagram.com/"
                target="_blank"
                rel="noopener"
                className="instagram-tile"
                data-reveal
                aria-label={item.alt}
                style={{ background: item.background }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLAnchorElement).style.filter = 'brightness(.78)'; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLAnchorElement).style.filter = 'none'; }}
              >
                {item.image && (
                  <Image
                    src={item.image}
                    alt={item.alt}
                    fill
                    sizes="(max-width: 420px) 100vw, (max-width: 720px) 50vw, (max-width: 1100px) 33vw, 17vw"
                    className="instagram-tile-image"
                    style={{ objectPosition: item.objectPosition }}
                  />
                )}
                    </a>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section data-reveal-section style={{ position: 'relative', padding: 'clamp(96px,16vh,180px) clamp(20px,5vw,72px)', overflow: 'hidden', background: '#100D09', textAlign: 'center' }}>
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(120% 120% at 50% 30%, #6E5742 0%, #2E2418 55%, #120E09 100%)' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(0deg, rgba(11,8,5,.6), rgba(11,8,5,.2))' }} />
        <div data-reveal style={{ position: 'relative', maxWidth: '820px', margin: '0 auto', color: '#F4ECE1' }}>
          <h2 style={{ fontFamily: "'Bodoni Moda', serif", fontWeight: 500, fontSize: 'clamp(2.6rem,6vw,5rem)', lineHeight: 1.04, letterSpacing: '-1px', margin: '0 0 32px' }}>
            Ready For Your Next <span className="title-accent">Glam Session?</span>
          </h2>
          <p style={{ fontSize: 'clamp(1rem,1.4vw,1.2rem)', lineHeight: 1.6, color: 'rgba(244,236,225,.82)', maxWidth: '520px', margin: '0 auto 40px' }}>
            By appointment only. Reserve your date and let&apos;s create something unforgettable together.
          </p>
          <button
            onClick={() => openModal()}
            style={{
              background: '#F4ECE1',
              color: '#17140E',
              border: 'none',
              padding: '19px 44px',
              fontSize: '13px',
              letterSpacing: '.2em',
              textTransform: 'uppercase',
              cursor: 'pointer',
              fontWeight: 600,
              transition: 'all .4s ease',
            }}
            onMouseEnter={(e) => { const b = e.currentTarget as HTMLButtonElement; b.style.background = GOLD; b.style.color = '#fff'; }}
            onMouseLeave={(e) => { const b = e.currentTarget as HTMLButtonElement; b.style.background = '#F4ECE1'; b.style.color = '#17140E'; }}
          >
            Book Appointment
          </button>
        </div>
      </section>

      {/* FOOTER */}
      <footer id="contact" data-reveal-section style={{ background: '#17140E', color: 'rgba(244,236,225,.7)', padding: 'clamp(56px,8vh,88px) clamp(20px,5vw,72px) 120px', scrollMarginTop: '80px' }}>
        <div className="footer-grid">
          <div className="footer-brand" data-reveal>
            <div style={{ fontFamily: "'Jost', sans-serif", fontWeight: 400, fontSize: '24px', letterSpacing: '.26em', color: '#F4ECE1', marginBottom: '16px' }}>KRIS&nbsp;BEAUTÉ</div>
            <p style={{ fontSize: '14px', lineHeight: 1.7, margin: 0 }}>Luxury makeup artistry — enhancing natural beauty and celebrating you in your own skin.</p>
          </div>
          <div className="footer-column" data-reveal>
            <div style={{ fontSize: '11px', letterSpacing: '.22em', textTransform: 'uppercase', color: '#C2A36A', marginBottom: '16px' }}>Explore</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '11px', fontSize: '14px' }}>
              {['#top:Home', '#services:Services', '#about:About', '#reviews:Reviews'].map((item) => {
                const [href, label] = item.split(':');
                return <a key={href} href={href} style={{ color: 'rgba(244,236,225,.7)', textDecoration: 'none' }}>{label}</a>;
              })}
            </div>
          </div>
          <div className="footer-column" data-reveal>
            <div style={{ fontSize: '11px', letterSpacing: '.22em', textTransform: 'uppercase', color: '#C2A36A', marginBottom: '16px' }}>Hours</div>
            <div style={{ fontSize: '14px', lineHeight: 1.9 }}>By Appointment Only<br />Mon — Sun<br />Replies within 24–48 hrs</div>
          </div>
          <div className="footer-column" data-reveal>
            <div style={{ fontSize: '11px', letterSpacing: '.22em', textTransform: 'uppercase', color: '#C2A36A', marginBottom: '16px' }}>Connect</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '11px', fontSize: '14px' }}>
              <a href="https://instagram.com/" target="_blank" rel="noopener" style={{ color: 'rgba(244,236,225,.7)', textDecoration: 'none' }}>Instagram</a>
              <a href="mailto:hello@krisbeaute.com" style={{ color: 'rgba(244,236,225,.7)', textDecoration: 'none' }}>hello@krisbeaute.com</a>
              <button onClick={() => openModal()} style={{ background: 'none', border: 'none', padding: 0, textAlign: 'left', color: '#C2A36A', cursor: 'pointer', fontSize: '14px', letterSpacing: '.02em' }}>
                Book Appointment →
              </button>
            </div>
          </div>
        </div>
        <div style={{ maxWidth: '1320px', margin: '48px auto 0', paddingTop: '28px', borderTop: '1px solid rgba(244,236,225,.12)', fontSize: '12px', letterSpacing: '.04em', color: 'rgba(244,236,225,.45)' }}>
          © 2026 Kris Beauté. All rights reserved.
        </div>
      </footer>

      {/* MOBILE STICKY CTA */}
      {isMobile && (
        <div
          style={{
            position: 'fixed',
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 45,
            padding: '12px 16px calc(12px + env(safe-area-inset-bottom))',
            background: 'rgba(251,247,241,.94)',
            backdropFilter: 'blur(12px)',
            borderTop: '1px solid rgba(23,20,14,.1)',
          }}
        >
          <button
            onClick={() => openModal()}
            style={{
              width: '100%',
              background: '#17140E',
              color: '#F4ECE1',
              border: 'none',
              padding: '16px',
              fontSize: '12px',
              letterSpacing: '.2em',
              textTransform: 'uppercase',
              cursor: 'pointer',
              fontWeight: 500,
            }}
          >
            Book Appointment
          </button>
        </div>
      )}

      {/* BOOKING MODAL */}
      <BookingModal
        open={modalOpen}
        step={modalStep}
        booking={booking}
        services={SERVICES}
        adapter={localSchedulingAdapter}
        onClose={closeModal}
        onNext={handleNext}
        onBack={() => setModalStep((s) => Math.max(1, s - 1))}
        onPickService={(serviceId) => setBooking((b) => ({ ...b, service: serviceId }))}
        onPickDate={(dateKey) => setBooking((b) => ({ ...b, date: dateKey }))}
        onPickTime={(time) => setBooking((b) => ({ ...b, time }))}
        onFieldChange={(field, value) => setBooking((b) => ({ ...b, [field]: value }))}
      />

    </div>
  );
}
