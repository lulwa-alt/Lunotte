import { useState } from 'react';
import { motion } from 'framer-motion';
import { useSceneTimer } from '@/lib/video';
import wordmark from '@/assets/lunotte-script-wordmark.svg';

const EASE = [0.22, 1, 0.36, 1] as const;
const WORDMARK_OPACITY = [0, 1, 1, 1];
const WORDMARK_SCALE = [0.985, 1, 1, 1.012];
const WORDMARK_Y = [5, 0, 0, -2];
const WORDMARK_TIMES = [0, 0.18, 0.84, 1];
const WORDMARK_TRANSITION = { duration: 4, times: WORDMARK_TIMES, ease: EASE };
const ENDLINE_OPACITY = [0, 1, 1];
const SLOGAN_Y = [7, 0, 0];
const DISCOVER_Y = [6, 0, 0];

export function Scene5() {
  const [sloganVisible, setSloganVisible] = useState(false);
  const [collectionVisible, setCollectionVisible] = useState(false);
  useSceneTimer([
    { time: 1150, callback: () => setSloganVisible(true) },
    { time: 2200, callback: () => setCollectionVisible(true) },
  ]);

  return (
    <motion.section
      className="film-scene"
      initial={{ opacity: 0, clipPath: 'inset(0 0 0 0)', scale: 1.01 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.42, ease: EASE }}
      style={{ background: '#f5efe7' }}
    >
      <div style={{ position: 'absolute', left: 0, right: 0, top: '25%', display: 'flex', justifyContent: 'center' }}>
        <motion.img
          src={wordmark}
          alt="LUNOTTE"
          initial={{ opacity: 0, scale: 0.985, y: 5 }}
          animate={{ opacity: WORDMARK_OPACITY, scale: WORDMARK_SCALE, y: WORDMARK_Y }}
          transition={WORDMARK_TRANSITION}
          style={{ display: 'block', width: '37vmin', height: 'auto' }}
        />
      </div>
      <motion.div
        initial={{ opacity: 0, y: 7 }}
        animate={{ opacity: sloganVisible ? ENDLINE_OPACITY : 0, y: sloganVisible ? SLOGAN_Y : 7 }}
        transition={{ duration: 0.65, ease: EASE }}
        className="film-serif"
        style={{
          position: 'absolute', left: '5%', right: '5%', top: '53%',
          textAlign: 'center', color: '#642d3d', fontSize: '3.9vmin', lineHeight: 1.16,
          letterSpacing: '.025em',
        }}
      >
        Where Every Detail Matters.
      </motion.div>
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: collectionVisible ? ENDLINE_OPACITY : 0, y: collectionVisible ? DISCOVER_Y : 6 }}
        transition={{ duration: 0.62, ease: EASE }}
        style={{
          position: 'absolute', left: '5%', right: '5%', top: '65%',
          textAlign: 'center', color: '#877769', fontFamily: 'var(--font-body)',
          fontSize: '3vmin', fontWeight: 500, letterSpacing: '.09em',
        }}
      >
        Discover the Collection
      </motion.div>
    </motion.section>
  );
}
