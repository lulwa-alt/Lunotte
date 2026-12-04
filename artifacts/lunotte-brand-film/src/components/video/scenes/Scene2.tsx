import { useState } from 'react';
import { motion } from 'framer-motion';
import { useSceneTimer } from '@/lib/video';

const EASE = [0.22, 1, 0.36, 1] as const;

export function Scene2() {
  const [headline, setHeadline] = useState('FORM');
  const [caption, setCaption] = useState(false);
  useSceneTimer([
    { time: 800, callback: () => setHeadline('IN MANY MOODS.') },
    { time: 2150, callback: () => setCaption(true) },
  ]);
  return (
    <motion.section
      className="film-scene"
      initial={{ opacity: 0, clipPath: 'inset(45% 45% 45% 45% round 50%)', scale: 1.12 }}
      animate={{ opacity: 1, clipPath: 'inset(0% 0% 0% 0% round 0%)', scale: 1 }}
      exit={{ opacity: 0, scale: 1.07, transition: { duration: 0.27 } }}
      transition={{ duration: 0.5, ease: EASE }}
      style={{ background: '#ead5cb' }}
    >
      <div style={{ position: 'absolute', inset: '9% 7% 4%', overflow: 'hidden', background: '#f1e6df', boxShadow: '0 3vmin 8vmin rgba(88,52,51,.16)' }}>
        <motion.img
          src={`${import.meta.env.BASE_URL}images/collection-stage.png`}
          alt=""
          initial={{ scale: 1.12, y: '4%' }}
          animate={{ scale: [1.12, 1.04, 1.04, 1.28], y: ['4%', '0%', '0%', '0%'] }}
          transition={{ duration: 4, times: [0, 0.34, 0.77, 1], ease: EASE }}
          style={{ width: '100%', height: '100%', objectFit: 'contain', objectPosition: 'center bottom' }}
        />
        <motion.div
          initial={{ opacity: 1, scale: 1 }}
          animate={{ opacity: [1, 0, 0, 0], scale: [1, 1.02, 1.02, 1.06] }}
          transition={{ duration: 4, times: [0, 0.18, 0.76, 1], ease: EASE }}
          style={{ position: 'absolute', inset: 0, zIndex: 1, display: 'flex', gap: '1.2%', padding: '0 1.2%', background: '#f1e6df' }}
        >
          {['19% 78%', '50% 78%', '81% 78%'].map((position) => (
            <div key={position} style={{ flex: 1, overflow: 'hidden', height: '100%', boxShadow: '0 1.5vmin 3vmin rgba(80,46,45,.14)' }}>
              <img
                src={`${import.meta.env.BASE_URL}images/collection-stage.png`}
                alt=""
                style={{ width: '300%', height: '100%', maxWidth: 'none', objectFit: 'cover', objectPosition: position, transform: 'scale(1.08)' }}
              />
            </div>
          ))}
        </motion.div>
      </div>
      <motion.div
        initial={{ opacity: 0, y: -24 }}
        animate={{ opacity: [0, 1, 1, 0], y: [-24, 0, 0, -12] }}
        transition={{ duration: 3.65, times: [0, 0.12, 0.79, 1], ease: EASE }}
        className="film-serif"
        style={{ position: 'absolute', zIndex: 2, top: '7%', left: '6%', fontSize: headline === 'FORM' ? '15vmin' : '8.6vmin', color: '#642d3d', lineHeight: 0.93, letterSpacing: '-.04em', maxWidth: '54vw' }}
      >
        {headline}
      </motion.div>
      <div style={{ position: 'absolute', zIndex: 3, top: '11%', right: '6%', width: '24vw', height: '1px', background: 'rgba(100,45,61,.45)' }} />
      <motion.div
        initial={{ opacity: 0, x: -22 }}
        animate={{ opacity: caption ? [1, 1, 0] : 0, x: caption ? [22, 0, -10] : -22 }}
        transition={{ duration: 1.55, ease: EASE }}
        className="film-eyebrow"
        style={{ position: 'absolute', zIndex: 3, bottom: '7.5%', left: '7%', color: '#642d3d', letterSpacing: '.2em' }}
      >
        BAGS <span style={{ opacity: .45 }}> / </span> COLOUR <span style={{ opacity: .45 }}> / </span> TEXTURE
      </motion.div>
      <motion.div
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ opacity: [0, 0.75, 0.75, 0], scale: [0.5, 1, 1, 2.8] }}
        transition={{ duration: 4, times: [0, 0.2, 0.8, 1], ease: EASE }}
        style={{ position: 'absolute', zIndex: 4, width: '7vmin', height: '7vmin', left: '78%', top: '70%', borderRadius: '50%', border: '1px dashed #642d3d', transform: 'translate(-50%,-50%)' }}
      />
    </motion.section>
  );
}
