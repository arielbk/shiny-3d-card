import styled from '@emotion/styled';
import {
  animate,
  motion,
  useMotionTemplate,
  useMotionValue,
  useTransform,
} from 'framer-motion';
import { useEffect, useRef } from 'react';
import Card from './components/Card';
import DotGrid from './components/DotGrid';

const Container = styled.div`
  position: relative;
  width: 100vw;
  height: 100vh;
  height: 100dvh;
  overflow: hidden;
  perspective: 1000px;
  /* dragging on touch screens tilts the card instead of scrolling */
  touch-action: none;
`;

const RotationWrapper = styled(motion.div)`
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  transform-style: preserve-3d;
`;

const CardWrapper = styled(motion.div)`
  border-radius: 20px;
  backdrop-filter: blur(4px) brightness(120%);
`;

function App() {
  // mouse position
  const mouseX = useMotionValue(
    typeof window !== 'undefined' ? window.innerWidth / 2 : 0
  );
  const mouseY = useMotionValue(
    typeof window !== 'undefined' ? window.innerHeight / 2 : 0
  );

  // a reference for our animated card element
  const cardRef = useRef<HTMLDivElement>(null);

  // rotation
  // smaller screens leave less room to move, so tilt more per pixel
  const dampen = () => Math.min(40, window.innerWidth / 25);
  const rotateX = useTransform<number, number>(mouseY, (newMouseY) => {
    if (!cardRef.current) return 0;
    const rect = cardRef.current.getBoundingClientRect();
    const newRotateX = newMouseY - rect.top - rect.height / 2;
    return -newRotateX / dampen();
  });
  const rotateY = useTransform(mouseX, (newMouseX) => {
    if (!cardRef.current) return 0;
    const rect = cardRef.current.getBoundingClientRect();
    const newRotateY = newMouseX - rect.left - rect.width / 2;
    return newRotateY / dampen();
  });

  // sheen
  const diagonalMovement = useTransform<number, number>(
    [rotateX, rotateY],
    ([newRotateX, newRotateY]) => {
      const position: number = newRotateX + newRotateY;
      return position;
    }
  );
  const sheenPosition = useTransform(diagonalMovement, [-5, 5], [-100, 200]);
  const sheenOpacity = useTransform(
    sheenPosition,
    [-250, 50, 250],
    [0, 0.05, 0]
  );
  const sheenGradient = useMotionTemplate`linear-gradient(
    55deg,
    transparent,
    rgba(255 255 255 / ${sheenOpacity}) ${sheenPosition}%,
    transparent)`;

  // handle pointer (mouse, touch, pen) and device tilt
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const centre = () => {
      animate(mouseX, window.innerWidth / 2);
      animate(mouseY, window.innerHeight / 2);
    };
    const handlePointerMove = (e: PointerEvent) => {
      animate(mouseX, e.clientX);
      animate(mouseY, e.clientY);
    };
    // let go of the card on touch: settle back to the centre
    const handlePointerUp = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') centre();
    };
    // tilt the phone: map beta/gamma to a virtual pointer position
    const handleOrientation = (e: DeviceOrientationEvent) => {
      if (e.beta === null || e.gamma === null) return;
      const clamp = (n: number) => Math.max(-1, Math.min(1, n));
      const x = clamp(e.gamma / 30);
      const y = clamp((e.beta - 45) / 30);
      animate(mouseX, window.innerWidth / 2 + x * 200);
      animate(mouseY, window.innerHeight / 2 + y * 200);
    };
    // iOS only allows motion data after a user gesture grants permission
    const requestOrientation = () => {
      const Orientation = window.DeviceOrientationEvent as unknown as {
        requestPermission?: () => Promise<'granted' | 'denied'>;
      };
      if (typeof Orientation?.requestPermission !== 'function') return;
      Orientation.requestPermission()
        .then((state) => {
          if (state === 'granted') {
            window.addEventListener('deviceorientation', handleOrientation);
          }
        })
        .catch(() => {});
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerdown', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    window.addEventListener('deviceorientation', handleOrientation);
    window.addEventListener('click', requestOrientation, { once: true });
    window.addEventListener('resize', centre);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
      window.removeEventListener('deviceorientation', handleOrientation);
      window.removeEventListener('click', requestOrientation);
      window.removeEventListener('resize', centre);
    };
  }, []);

  return (
    <Container>
      <RotationWrapper style={{ rotateX, rotateY }}>
        <DotGrid />
        <CardWrapper ref={cardRef} style={{ backgroundImage: sheenGradient }}>
          <Card />
        </CardWrapper>
      </RotationWrapper>
    </Container>
  );
}

export default App;
