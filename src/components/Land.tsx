import { useEffect, useRef, useState } from 'react';
import { Landscape, type Hour } from '@/lib/postcard';

/** The drawn landscape with the minibus. A click makes the minibus hop. */
const Land = ({ hour }: { hour: Hour }) => {
  const canvas = useRef<HTMLCanvasElement>(null);
  const land = useRef<Landscape>();
  const [first] = useState(hour);

  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    land.current = new Landscape(canvas.current!, still, first);
    return () => land.current?.destroy();
  }, [first]);
  useEffect(() => land.current?.setHour(hour), [hour]);

  return <canvas ref={canvas} aria-hidden="true" onClick={() => land.current?.hop()} />;
};

export default Land;
