import { useEffect, useEffectEvent } from 'react';

export const useAnimationFrame = (callback: (deltaTime: number) => void, isRunning: boolean) => {
  const advance = useEffectEvent(callback);

  useEffect(() => {
    if (!isRunning) return;
    let previous: number | undefined;
    let request: number;

    const animate = (time: number) => {
      if (previous !== undefined) advance((time - previous) / 1000);
      previous = time;
      request = requestAnimationFrame(animate);
    };

    // Time spent in another tab must not jump the simulation ahead.
    const resetClock = () => {
      previous = undefined;
    };
    document.addEventListener('visibilitychange', resetClock);
    request = requestAnimationFrame(animate);
    return () => {
      cancelAnimationFrame(request);
      document.removeEventListener('visibilitychange', resetClock);
    };
  }, [isRunning]);
};
