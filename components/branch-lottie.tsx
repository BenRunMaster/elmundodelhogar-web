'use client';

import { useEffect, useState } from 'react';
import { Lottie } from 'lottie-react';
import locationAnimation from '@/lib/animations/location.json';

export function BranchMapLottie() {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updatePreference = () => setReducedMotion(preference.matches);
    updatePreference();
    preference.addEventListener('change', updatePreference);
    return () => preference.removeEventListener('change', updatePreference);
  }, []);

  return (
    <div className="branch-lottie" aria-hidden="true">
      <Lottie
        src={locationAnimation}
        autoplay={!reducedMotion}
        loop={!reducedMotion}
        renderer="svg"
        style={{ width: '100%', height: '100%' }}
      />
    </div>
  );
}
