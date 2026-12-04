import { useState } from 'react';
import { motion } from 'framer-motion';
import { useSceneTimer } from '@/lib/video';

const EASE = [0.22, 1, 0.36, 1] as const;

export function Scene4() {
  const [closingLine, setClosingLine] = useState(false);
  const [blanketVisible, setBlanketVisible] = useState(false);
  useSceneTimer([
    { time: 2750, callback: () => setBlanketVisible(true) },
    { time: 3800, callback: () => setClosingLine(true) },
  ]);
  return (
    <motion.section
      className="film-scene"
      initial={{ opacity: 0, clipPath: 'inset(0 0 0 100%)', scale: 1.04 }}
      animate={{ opacity: 1, clipPath: 'inset(0 0 0 0%)', scale: 1 }}
      exit={{ opacity: 0, clipPath: 'inset(0 0 0 50%)', transition: { duration: 0.32 } }}
      transition={{ duration: 0.54, ease: EASE }}
      style={{ background: '#e5d0c6' }}
    >
      <motion.img
        src={`${import.meta.env.BASE_URL}images/colette-burgundy.jpg`}
        alt=""
        initial={{ scale: 1.14, x: '5%' }}
        animate={{ scale: [1.14, 1.05, 1.02, 1.36], x: ['5%', '1%', '0%', '-2%'], opacity: [1, 1, 1, 0] }}
        transition={{ duration: 5.5, times: [0, 0.28, 0.78, 1], ease: EASE }}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: '48% 55%' }}
      />
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(242,226,218,.96) 0%, rgba(242,226,218,.84) 33%, rgba(242,226,218,.02) 70%)' }} />
      <div style={{ position: 'absolute', zIndex: 2, left: '6%', top: '18%', width: '44vw' }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: [0, 1, 1, 0], y: [20, 0, 0, -16] }}
          transition={{ duration: 3.4, times: [0, 0.13, 0.78, 1], ease: EASE }}
          className="film-serif"
          style={{ color: '#642d3d', fontSize: '9.4vmin', lineHeight: 0.94, letterSpacing: '-.04em' }}
        >
          MADE TO BE<br />CARRIED.
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: closingLine ? [1, 1, 0] : [0, 1, 1, 0], y: closingLine ? [12, 0, -14] : [12, 0, 0, -14] }}
          transition={{ duration: closingLine ? 1.3 : 2.4, delay: closingLine ? 0 : 2.2, times: closingLine ? [0, 0.72, 1] : [0, 0.15, 0.72, 1], ease: EASE }}
          className="film-copy"
          style={{ marginTop: '3.5vmin', color: '#714f51' }}
        >
          {closingLine ? 'A piece to keep close.' : 'Everyday, considered.'}
        </motion.div>
      </div>
      <motion.div
        initial={{ opacity: 0, y: 25, rotate: -2 }}
        animate={{ opacity: blanketVisible ? [1, 1, 0] : 0, y: blanketVisible ? [25, 0, -14] : 25, rotate: blanketVisible ? [-2, 0, 1] : -2 }}
        transition={{ duration: 1.35, ease: EASE }}
        style={{ position: 'absolute', zIndex: 3, right: '6%', bottom: '8%', width: '23vw', height: '26vh', border: '0.8vmin solid #f5e9df', boxShadow: '0 1.4vmin 3vmin rgba(56,38,35,.2)', overflow: 'hidden' }}
      >
        <img src={`${import.meta.env.BASE_URL}images/blanket-reference.png`} alt="" className="film-image" style={{ objectPosition: 'center 49%' }} />
      </motion.div>
      <motion.div
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ opacity: [0, 0.8, 0.8, 0], scale: [0.5, 1, 1, 2.8] }}
        transition={{ duration: 5.5, times: [0, 0.2, 0.83, 1], ease: EASE }}
        style={{ position: 'absolute', zIndex: 3, left: '63%', top: '49%', width: '8vmin', height: '8vmin', border: '1px dashed #fff2e8', borderRadius: '50%' }}
      />
      <motion.div
        initial={{ scaleX: 0, opacity: 0 }}
        animate={{ scaleX: [0, 0, 0, 1, 1.08], opacity: [0, 0, 0, 1, 0] }}
        transition={{ duration: 5.5, times: [0, 0.62, 0.82, 0.96, 1], ease: EASE }}
        style={{ position: 'absolute', inset: 0, zIndex: 4, originX: 0.5, background: '#f4e7e1', pointerEvents: 'none' }}
      />
    </motion.section>
  );
}
