import { useState } from 'react';
import { motion } from 'framer-motion';
import { useSceneTimer } from '@/lib/video';

const EASE = [0.22, 1, 0.36, 1] as const;
const IMAGE_SCALE = [1.055, 1.015, 1.035];
const IMAGE_Y = ['1.5%', '0%', '-0.7%'];
const IMAGE_TIMES = [0, 0.7, 1];
const IMAGE_TRANSITION = { duration: 4, times: IMAGE_TIMES, ease: EASE };
const CAPTION_HIDDEN = { opacity: 0, y: 8 };
const CAPTION_VISIBLE = { opacity: 1, y: 0 };
const CAPTION_TRANSITION = { duration: 0.55, ease: EASE };

export function Scene2() {
  const [captionVisible, setCaptionVisible] = useState(false);
  useSceneTimer([{ time: 380, callback: () => setCaptionVisible(true) }]);

  return (
    <motion.section
      className="film-scene"
      initial={{ opacity: 1, clipPath: 'circle(8% at 50% 57%)', scale: 1.025 }}
      animate={{ opacity: 1, clipPath: 'circle(140% at 50% 57%)', scale: 1 }}
      exit={{ opacity: 0, scale: 1.025 }}
      transition={{ duration: 0.62, ease: EASE }}
      style={{ background: '#efe6dd' }}
    >
      <motion.img
        src={`${import.meta.env.BASE_URL}images/colette-lifestyle.jpg`}
        alt=""
        initial={{ scale: 1.055, y: '1.5%' }}
        animate={{ scale: IMAGE_SCALE, y: IMAGE_Y }}
        transition={IMAGE_TRANSITION}
        style={{
          position: 'absolute', inset: 0, width: '100%', height: '100%',
          objectFit: 'cover', objectPosition: '50% 43%', willChange: 'transform',
        }}
      />
      <motion.div
        initial={CAPTION_HIDDEN}
        animate={captionVisible ? CAPTION_VISIBLE : CAPTION_HIDDEN}
        transition={CAPTION_TRANSITION}
        className="film-serif"
        style={{
          position: 'absolute', zIndex: 2, left: '5%', right: '5%', top: '6.8%',
          textAlign: 'center', color: '#642d3d', fontSize: '4.4vmin',
          lineHeight: 1.1, letterSpacing: '.012em',
        }}
      >
        Made to be carried.
      </motion.div>
    </motion.section>
  );
}
