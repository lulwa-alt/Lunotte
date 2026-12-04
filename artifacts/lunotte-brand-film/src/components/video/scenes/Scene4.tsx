import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useSceneTimer } from '@/lib/video';

const EASE = [0.22, 1, 0.36, 1] as const;
const CAMPAIGN_FRAMES = [
  { src: `${import.meta.env.BASE_URL}images/colette-detail-lifestyle.jpg`, position: '50% 43%' },
  { src: `${import.meta.env.BASE_URL}images/daisy-lifestyle.jpg`, position: '50% 43%' },
  { src: `${import.meta.env.BASE_URL}images/bloom-lifestyle.jpg`, position: '50% 43%' },
  { src: `${import.meta.env.BASE_URL}images/beachbag-lifestyle.jpg`, position: '50% 56%' },
];

export function Scene4() {
  const [activeFrame, setActiveFrame] = useState(0);
  useSceneTimer([
    { time: 1000, callback: () => setActiveFrame(1) },
    { time: 2000, callback: () => setActiveFrame(2) },
    { time: 3000, callback: () => setActiveFrame(3) },
  ]);

  return (
    <motion.section
      className="film-scene"
      initial={{ opacity: 0, scale: 1.015 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.42, ease: EASE }}
      style={{ background: '#eee4d9' }}
    >
      <AnimatePresence mode="sync">
        <motion.img
          key={activeFrame}
          src={CAMPAIGN_FRAMES[activeFrame].src}
          alt=""
          initial={{ opacity: 0, scale: 1.025 }}
          animate={{ opacity: 1, scale: 1.005 }}
          exit={{ opacity: 0, scale: 1.012 }}
          transition={{ opacity: { duration: 0.26, ease: EASE }, scale: { duration: 0.95, ease: EASE } }}
          style={{
            position: 'absolute', inset: 0, width: '100%', height: '100%',
            objectFit: 'cover', objectPosition: CAMPAIGN_FRAMES[activeFrame].position,
            willChange: 'transform, opacity',
          }}
        />
      </AnimatePresence>
    </motion.section>
  );
}
