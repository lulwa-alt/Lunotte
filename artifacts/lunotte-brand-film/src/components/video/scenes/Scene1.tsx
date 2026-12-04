import { useState } from 'react';
import { motion } from 'framer-motion';
import { useSceneTimer } from '@/lib/video';

const EASE = [0.22, 1, 0.36, 1] as const;

export function Scene1() {
  const [headline, setHeadline] = useState('FEEL');
  const [caption, setCaption] = useState(false);
  useSceneTimer([
    { time: 1450, callback: () => setHeadline('THE MAKING.') },
    { time: 2550, callback: () => setCaption(true) },
  ]);

  return (
    <motion.section
      className="film-scene"
      initial={{ opacity: 0, scale: 1.025 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.06, transition: { duration: 0.25 } }}
      transition={{ duration: 0.48, ease: EASE }}
      style={{ background: '#6b2639' }}
    >
      <motion.img
        className="film-image"
        src={`${import.meta.env.BASE_URL}images/colette-burgundy.jpg`}
        alt=""
        initial={{ scale: 1.16, x: '3%', y: '2%' }}
        animate={{ scale: [1.16, 1.08, 1.02, 3.25], x: ['3%', '1%', '0%', '-3%'], y: ['2%', '0%', '0%', '1%'], opacity: [1, 1, 1, 0] }}
        transition={{ duration: 4.5, times: [0, 0.42, 0.82, 1], ease: [0.28, 0.75, 0.28, 1] }}
        style={{ objectPosition: '51% 58%', position: 'absolute', inset: 0, willChange: 'transform, opacity' }}
      />
      <div style={{ position: 'absolute', inset: 0, zIndex: 1, background: 'linear-gradient(90deg, rgba(43,24,28,.62), rgba(50,24,30,.17) 64%, rgba(45,24,29,.05))' }} />
      <motion.div
        initial={{ opacity: 0, scale: 0.2 }}
        animate={{ opacity: [0, 1, 1, 0], scale: [0.2, 1, 1, 2.2] }}
        transition={{ duration: 4.5, times: [0, 0.1, 0.74, 1], ease: EASE }}
        style={{ position: 'absolute', left: '73%', top: '48%', width: '18vmin', height: '18vmin', zIndex: 2, translate: '-50% -50%' }}
      >
        <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true">
          <motion.circle
            cx="50" cy="50" r="44" className="stitch-ring"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: [0, 1, 1, 0.8] }}
            transition={{ duration: 4.2, times: [0, 0.3, 0.78, 1], ease: 'linear' }}
          />
        </svg>
      </motion.div>
      <div style={{ position: 'absolute', inset: '0 0 0 5.5%', zIndex: 3, display: 'flex', alignItems: 'center', pointerEvents: 'none' }}>
        <motion.div
          key={headline}
          initial={{ opacity: 0, y: 22, scale: headline === 'FEEL' ? 0.78 : 0.94 }}
          animate={{ opacity: [0, 1, 1, 0], y: [22, 0, 0, -20], scale: [headline === 'FEEL' ? 0.78 : 0.94, 1, 1, 1.03] }}
          transition={{ duration: headline === 'FEEL' ? 1.3 : 2.65, times: headline === 'FEEL' ? [0, 0.22, 0.62, 1] : [0, 0.12, 0.77, 1], ease: EASE }}
          className="film-serif"
          style={{ color: '#fff3e9', fontSize: headline === 'FEEL' ? '29vmin' : '10.1vmin', lineHeight: 0.9, letterSpacing: '-.045em', maxWidth: '58vw', textShadow: '0 1.2vmin 3vmin rgba(31,12,16,.23)' }}
        >
          {headline}
        </motion.div>
      </div>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: caption ? [1, 1, 0] : 0, y: caption ? [12, 0, -14] : 12 }}
        transition={{ duration: 1.45, ease: EASE }}
        className="film-eyebrow"
        style={{ position: 'absolute', zIndex: 4, left: '6%', bottom: '11%', color: '#fff1e8' }}
      >
        LUNOTTE <span style={{ opacity: 0.72 }}>·</span> KUWAIT
      </motion.div>
    </motion.section>
  );
}
