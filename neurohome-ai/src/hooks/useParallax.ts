import { useScroll, useTransform, useSpring, useMotionValue } from 'motion/react';
import { useEffect } from 'react';

/**
 * Hook for scroll-based parallax.
 * @param speed - The factor by which the element moves relative to scroll.
 * @returns A MotionValue representing the vertical offset.
 */
export function useParallax(speed: number = 0.5) {
  const { scrollY } = useScroll();
  
  // Transform scroll position to offset
  const transform = useTransform(scrollY, [0, 1000], [0, 1000 * speed]);
  
  // Spring for smooth cinematic feel
  const springTransform = useSpring(transform, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  return springTransform;
}

/**
 * Hook for mouse-based parallax.
 * @param multiplier - Max pixel offset for movement.
 * @returns { x, y } MotionValues for transforms.
 */
export function useMouseParallax(multiplier: number = 10) {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springX = useSpring(mouseX, { stiffness: 50, damping: 20 });
  const springY = useSpring(mouseY, { stiffness: 50, damping: 20 });

  useEffect(() => {
    const handleMouseMove = (event: MouseEvent) => {
      const { innerWidth, innerHeight } = window;
      const centerX = innerWidth / 2;
      const centerY = innerHeight / 2;
      
      const normalizedX = (event.clientX - centerX) / centerX;
      const normalizedY = (event.clientY - centerY) / centerY;

      mouseX.set(normalizedX * multiplier);
      mouseY.set(normalizedY * normalizedY * multiplier); // Subtle vertical tilt
      mouseY.set(normalizedY * multiplier);
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [multiplier, mouseX, mouseY]);

  return { x: springX, y: springY };
}
