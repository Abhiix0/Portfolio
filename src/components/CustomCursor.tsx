import { motion, useMotionValue } from 'framer-motion';
import { useEffect } from 'react';
export function CustomCursor() {
  const x = useMotionValue(-100),
    y = useMotionValue(-100);
  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      x.set(e.clientX);
      y.set(e.clientY);
    };
    window.addEventListener('pointermove', move);
    return () => window.removeEventListener('pointermove', move);
  }, [x, y]);
  return <motion.div aria-hidden className="pointer" style={{ x, y }} />;
}
