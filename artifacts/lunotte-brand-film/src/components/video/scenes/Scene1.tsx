import { motion } from 'framer-motion';
import { useSceneTimer } from '@/lib/video';
import { useState } from 'react';

const EASE = [0.22, 1, 0.36, 1] as const;
const BAG_SCALE = [1.045, 1, 1.015];
const BAG_TIMES = [0, 0.68, 1];
const BAG_TRANSITION = { duration: 4, times: BAG_TIMES, ease: EASE };
const SWEEP_X = ['-130%', '520%'];
const SWEEP_OPACITY = [0, 0.22, 0];
const SWEEP_TIMES = [0, 0.52, 1];
const SWEEP_TRANSITION = { duration: 2.1, delay: 0.65, times: SWEEP_TIMES, ease: 'easeInOut' as const };
const CAPTION_HIDDEN = { opacity: 0, y: 10 };
const CAPTION_VISIBLE = { opacity: 1, y: 0 };
const CAPTION_TRANSITION = { duration: 0.55, ease: EASE };

export function Scene1() {
  const [captionVisible, setCaptionVisible] = useState(false);
  useSceneTimer([{ time: 350, callback: () => setCaptionVisible(true) }]);

  return (
    <motion.section
      className="film-scene"
      initial={{ opacity: 0, scale: 1.018 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, clipPath: 'circle(0% at 50% 57%)' }}
      transition={{ duration: 0.55, ease: EASE }}
      style={{ background: '#f5efe7' }}
    >
      <motion.img
        src={`${import.meta.env.BASE_URL}images/colette-packshot-crop.png`}
        alt=""
        initial={{ scale: 1.045 }}
        animate={{ scale: BAG_SCALE }}
        transition={BAG_TRANSITION}
        style={{
          position: 'absolute', inset: 0, width: '100%', height: '100%',
          objectFit: 'contain', objectPosition: 'center', willChange: 'transform',
        }}
      />
      <motion.div
        aria-hidden="true"
        initial={{ x: '-130%', opacity: 0 }}
        animate={{ x: SWEEP_X, opacity: SWEEP_OPACITY }}
        transition={SWEEP_TRANSITION}
        style={{
          position: 'absolute', insetBlock: '-15%', left: 0, width: '13vw',
          background: 'linear-gradient(90deg, transparent, rgba(255,248,235,.58), transparent)',
          pointerEvents: 'none',
        }}
      />
      <motion.div
        initial={CAPTION_HIDDEN}
        animate={captionVisible ? CAPTION_VISIBLE : CAPTION_HIDDEN}
        transition={CAPTION_TRANSITION}
        className="film-serif"
        style={{
          position: 'absolute', left: '5%', right: '5%', bottom: '7.3%', zIndex: 2,
          textAlign: 'center', color: '#642d3d', fontSize: '4.2vmin',
          lineHeight: 1.1, letterSpacing: '.012em',
        }}
      >
        A quieter kind of luxury.
      </motion.div>
    </motion.section>
  );
}
