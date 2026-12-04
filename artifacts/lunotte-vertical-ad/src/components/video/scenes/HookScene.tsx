import { motion } from 'framer-motion';

const EASE = [0.22, 1, 0.36, 1] as const;
const ASSET = `${import.meta.env.BASE_URL}images/colette-detail.jpg`;

export function HookScene() {
  return (
    <motion.section
      className="film-scene film-noise"
      style={{ backgroundColor: '#f7eee6' }}
      initial={{ clipPath: 'circle(100% at 50% 50%)', opacity: 1 }}
      animate={{ clipPath: 'circle(100% at 50% 50%)', opacity: 1 }}
      exit={{ scale: 1.2, opacity: 0, filter: 'blur(10px)' }}
      transition={{ duration: 0.55, ease: EASE }}
    >
      <div className="hook-frame" />
      <span className="shot-kicker">LUNOTTE · OBJECTS OF CARE</span>
      <span className="shot-index">01 / 05</span>
      <motion.div
        className="hook-photo-wrap"
        initial={{ scale: 1.45, y: '4%' }}
        animate={{
          scale: [1.45, 1.23, 1.12, 1.26],
          y: ['4%', '1%', '-1%', '-3%'],
        }}
        transition={{
          duration: 2.9,
          times: [0, 0.32, 0.78, 1],
          ease: EASE,
        }}
      >
        <img
          src={ASSET}
          alt=""
          draggable={false}
          style={{ width: '100%', height: '100%', objectFit: 'contain' }}
        />
      </motion.div>
      <motion.div
        className="hook-wash"
        initial={{ x: '-110%', opacity: 0 }}
        animate={{ x: ['-110%', '110%'], opacity: [0, 1, 0] }}
        transition={{ duration: 1.25, delay: 0.7, ease: 'easeInOut' }}
      />
      <motion.p
        className="film-copy"
        style={{ left: '7%', top: '19%', color: '#672b3a', maxWidth: '73%' }}
        initial={{ opacity: 0, y: 18, clipPath: 'inset(0 0 100% 0)' }}
        animate={{ opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)' }}
        transition={{ delay: 0.32, duration: 0.65, ease: EASE }}
      >
        Not just
        <br />
        a bag.
      </motion.p>
      <motion.span
        className="film-eyebrow"
        style={{ position: 'absolute', left: '7%', bottom: '10%', color: '#7d5f59' }}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.05, duration: 0.45 }}
      >
        HANDMADE, HELD CLOSE
      </motion.span>
    </motion.section>
  );
}
