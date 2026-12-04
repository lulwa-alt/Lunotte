import { useState } from 'react';
import { motion } from 'framer-motion';
import { useSceneTimer } from '@/lib/video';

const EASE = [0.22, 1, 0.36, 1] as const;
const MACRO_SCALE = [1.08, 1.015, 1.05];
const MACRO_X = ['1%', '0%', '-1%'];
const MACRO_TIMES = [0, 0.68, 1];
const MACRO_TRANSITION = { duration: 4, times: MACRO_TIMES, ease: EASE };
const CAPTION_HIDDEN = { opacity: 0, y: 7 };
const CAPTION_VISIBLE = { opacity: 1, y: 0 };
const CAPTION_TRANSITION = { duration: 0.55, ease: EASE };

export function Scene3() {
  const [captionVisible, setCaptionVisible] = useState(false);
  useSceneTimer([{ time: 360, callback: () => setCaptionVisible(true) }]);

  return (
    <motion.section
      className="film-scene"
      initial={{ opacity: 0, scale: 1.035 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.025 }}
      transition={{ duration: 0.5, ease: EASE }}
      style={{ background: '#642d3d' }}
    >
      <motion.img
        src={`${import.meta.env.BASE_URL}images/colette-stitches.png`}
        alt=""
        initial={{ scale: 1.08, x: '1%' }}
        animate={{ scale: MACRO_SCALE, x: MACRO_X }}
        transition={MACRO_TRANSITION}
        style={{
          position: 'absolute', inset: 0, width: '100%', height: '100%',
          objectFit: 'cover', objectPosition: 'center', willChange: 'transform',
        }}
      />
      <motion.div
        initial={CAPTION_HIDDEN}
        animate={captionVisible ? CAPTION_VISIBLE : CAPTION_HIDDEN}
        transition={CAPTION_TRANSITION}
        className="film-serif"
        style={{
          position: 'absolute', zIndex: 2, left: '5%', right: '5%', bottom: '4.5%',
          textAlign: 'center', color: '#642d3d', fontSize: '4.4vmin',
          lineHeight: 1.1, letterSpacing: '.012em',
        }}
      >
        Every detail matters.
      </motion.div>
    </motion.section>
  );
}
