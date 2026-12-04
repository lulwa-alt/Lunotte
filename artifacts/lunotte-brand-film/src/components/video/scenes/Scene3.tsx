import { useState } from 'react';
import { motion } from 'framer-motion';
import { useSceneTimer } from '@/lib/video';

const EASE = [0.22, 1, 0.36, 1] as const;

export function Scene3() {
  const [headline, setHeadline] = useState('THE BEAUTY');
  const [caption, setCaption] = useState(false);
  useSceneTimer([
    { time: 1150, callback: () => setHeadline('IS IN THE WEAVE.') },
    { time: 2800, callback: () => setCaption(true) },
  ]);
  return (
    <motion.section
      className="film-scene"
      initial={{ opacity: 0, scale: 1.55, clipPath: 'circle(34% at 50% 52%)' }}
      animate={{ opacity: 1, scale: 1, clipPath: 'circle(120% at 50% 52%)' }}
      exit={{ opacity: 0, scale: 1.04, transition: { duration: 0.25 } }}
      transition={{ duration: 0.72, ease: EASE }}
      style={{ background: '#4e1728' }}
    >
      <motion.img
        src={`${import.meta.env.BASE_URL}images/crochet-macro.jpg`}
        alt=""
        initial={{ scale: 1.06 }}
        animate={{ scale: [1.06, 1, 1.04, 1.45], x: ['0%', '0%', '-1%', '2%'], opacity: [1, 1, 1, 0] }}
        transition={{ duration: 5, times: [0, 0.25, 0.78, 1], ease: EASE }}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 54%' }}
      />
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(0deg, rgba(42,18,26,.75), rgba(42,18,26,.08) 66%, rgba(42,18,26,.16))' }} />
      <motion.div
        key={headline}
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: [0, 1, 1, 0], x: [-20, 0, 0, -12] }}
        transition={{ duration: headline === 'THE BEAUTY' ? 1.05 : 3.15, times: [0, 0.16, 0.75, 1], ease: EASE }}
        className="film-serif"
        style={{ position: 'absolute', top: '9%', left: '6%', zIndex: 2, color: '#fff4ec', fontSize: '8.5vmin', lineHeight: 0.95, letterSpacing: '-.035em' }}
      >
        {headline}
      </motion.div>
      <svg viewBox="0 0 1000 560" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, zIndex: 2, width: '100%', height: '100%', pointerEvents: 'none' }} aria-hidden="true">
        <motion.path
          d="M 155 365 C 260 325 335 385 430 345 S 620 275 765 310"
          fill="none" stroke="#efb8a4" strokeWidth="2.5" strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: [0, 0, 1, 1, 0.4], opacity: [0, 0.9, 0.9, 0.8, 0] }}
          transition={{ duration: 4.7, times: [0, 0.25, 0.54, 0.8, 1], ease: 'easeInOut' }}
        />
        <motion.circle
          cx="430" cy="345" r="9" fill="none" stroke="#efb8a4" strokeWidth="2"
          initial={{ opacity: 0, scale: 0.4 }}
          animate={{ opacity: [0, 0, 1, 1, 0], scale: [0.4, 0.4, 1, 1, 1.5] }}
          transition={{ duration: 4.8, times: [0, 0.4, 0.52, 0.82, 1], ease: EASE }}
        />
      </svg>
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: caption ? [1, 1, 0] : 0, y: caption ? [16, 0, -18] : 16 }}
        transition={{ duration: 1.65, ease: EASE }}
        className="film-copy"
        style={{ position: 'absolute', zIndex: 3, bottom: '10%', left: '6%', color: '#fff4ec' }}
      >
        A closer look.
      </motion.div>
      <div className="film-eyebrow" style={{ position: 'absolute', zIndex: 3, right: '6%', bottom: '10%', color: 'rgba(255,244,236,.72)' }}>
        THE STITCH, UP CLOSE
      </div>
    </motion.section>
  );
}
