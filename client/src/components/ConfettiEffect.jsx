import { useCallback } from 'react';

export default function ConfettiEffect() {
  return null;
}

export function useConfetti() {
  const fire = useCallback(async (options = {}) => {
    try {
      const confetti = (await import('canvas-confetti')).default;
      const defaults = {
        particleCount: options.particleCount || 80,
        spread: options.spread || 70,
        origin: options.origin || { y: 0.6 },
        colors: ['#01411C', '#ffffff', '#00C853', '#4CAF50', '#1B5E20', '#E8F5E9'],
        ...options,
      };
      confetti(defaults);
      if (options.double) {
        setTimeout(() => confetti({ ...defaults, origin: { x: 0.2, y: 0.6 }, particleCount: 40, spread: 50 }), 150);
        setTimeout(() => confetti({ ...defaults, origin: { x: 0.8, y: 0.6 }, particleCount: 40, spread: 50 }), 300);
      }
    } catch {}
  }, []);

  const fireStars = useCallback(() => fire({ particleCount: 30, spread: 40, shapes: ['star'], colors: ['#FFD700', '#FFA500', '#FF6347'] }), [fire]);
  const fireMerge = useCallback(() => fire({ particleCount: 120, spread: 100, double: true, colors: ['#01411C', '#ffffff', '#7C3AED', '#10B981'] }), [fire]);

  return { fire, fireStars, fireMerge };
}
