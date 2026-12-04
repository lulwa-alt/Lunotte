import { useState } from 'react';
import { motion } from 'framer-motion';
import { useSceneTimer } from '@/lib/video';

const EASE = [0.22, 1, 0.36, 1] as const;
const LIFESTYLE = `${import.meta.env.BASE_URL}images/daisy-cream-lifestyle.jpg`;

export function BenefitScene() {
  const [reveal, setReveal] = useState(false);
  useSceneTimer([{ time: 960, callback: () => setReveal(true) }]);

  return (
    <motion.section
      className="film-scene film-noise"
      style={{ backgroundColor: '#eee3d6' }}
      initial={{ clipPath: 'circle(0% at 50% 47%)', opacity: 1 }}
      animate={{ clipPath: 'circle(100% at 50% 47%)', opacity: 1 }}
      exit={{ scale: 1.1, opacity: 0, filter: 'blur(8px)' }}
      transition={{ duration: 0.45, ease: EASE }}
    >
      <span className="craft-note">A CLOSER LOOK</span>
      <span className="shot-index">03 / 05</span>
      <motion.div
        className="craft-photo"
        animate={{ scale: reveal ? 1 : 1.08 }}
        transition={{ duration: 0.8, ease: EASE }}
      >
        <motion.img
          src={LIFESTYLE}
          alt=""
          draggable={false}
          animate={
            reveal
              ? { scale: 1.04, y: '1%', transformOrigin: '50% 70%' }
              : { scale: 1.9, y: '12%', transformOrigin: '50% 70%' }
          }
          transition={{ duration: reveal ? 0.9 : 0.5, ease: EASE }}
        />
      </motion.div>
      <motion.div
        className="craft-glaze"
        initial={{ scaleX: 0, opacity: 0 }}
        animate={{ scaleX: reveal ? 0 : 1, opacity: reveal ? 0 : 0.8 }}
        transition={{ duration: 0.7, ease: EASE }}
      />
      <motion.p
        className="craft-copy"
        initial={{ opacity: 0, y: 12, clipPath: 'inset(0 0 100% 0)' }}
        animate={{ opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)' }}
        transition={{ delay: 0.3, duration: 0.55, ease: EASE }}
      >
        Made to make
        <br />
        <em>every detail</em>
        <br />
        matter.
      </motion.p>
      <motion.div
        style={{
          position: 'absolute',
          zIndex: 8,
          right: '7%',
          bottom: '8%',
          color: '#672b3a',
          font: '500 1.5vmin/1.2 var(--font-body)',
          letterSpacing: '.22em',
        }}
        initial={{ opacity: 0 }}
        animate={{ opacity: reveal ? 1 : 0 }}
        transition={{ duration: 0.3, delay: reveal ? 0.45 : 0 }}
      >
        LUNOTTE · DAISY
      </motion.div>
    </motion.section>
  );
}
