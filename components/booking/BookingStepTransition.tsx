import { useRef, type ReactNode } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';

gsap.registerPlugin(useGSAP);

interface BookingStepTransitionProps {
  direction: 1 | -1;
  children: ReactNode;
}

export default function BookingStepTransition({ direction, children }: BookingStepTransitionProps) {
  const scope = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    if (!scope.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.fromTo(
      scope.current,
      { autoAlpha: 0, y: direction * 10 },
      { autoAlpha: 1, y: 0, duration: 0.24, ease: 'power2.out', clearProps: 'opacity,visibility,transform' },
    );
  }, { scope, dependencies: [direction] });

  return <div ref={scope} className="booking-step-transition">{children}</div>;
}
