import { motion } from 'framer-motion';

const EASE = [0.22, 1, 0.36, 1] as const;
const WORDMARK = `${import.meta.env.BASE_URL}images/lunotte-script-wordmark.svg`;

export function CallToActionScene() {
  return (
    <motion.section
      className="film-scene brand-scene film-noise"
      initial={{ clipPath: 'circle(0% at 50% 43%)', opacity: 1 }}
      animate={{ clipPath: 'circle(100% at 50% 43%)', opacity: 1 }}
      exit={{ clipPath: 'circle(0% at 50% 50%)', opacity: 1 }}
      transition={{ duration: 0.48, ease: EASE }}
    >
      <motion.div
        className="brand-orbit"
        initial={{ scale: 0.42, opacity: 0.2, rotate: -18 }}
        animate={{ scale: [0.42, 1.08, 1], opacity: [0.2, 0.8, 0.55], rotate: 0 }}
        transition={{ duration: 0.8, ease: EASE }}
      />
      <motion.div
        className="brand-seal"
        initial={{ scale: 2.5, opacity: 0 }}
        animate={{ scale: [2.5, 0.9, 1], opacity: [0, 0.7, 1] }}
        transition={{ duration: 0.7, ease: EASE }}
      />
      <motion.img
        className="outro-logo"
        src={WORDMARK}
        alt=""
        initial={{ opacity: 0, y: -12, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ delay: 0.7, duration: 0.48, ease: EASE }}
      />
      <div className="brand-lockup">
        <motion.h1
          className="film-serif"
          initial={{ opacity: 0, y: 16, clipPath: 'inset(0 0 100% 0)' }}
          animate={{ opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)' }}
          transition={{ delay: 0.36, duration: 0.58, ease: EASE }}
        >
          Discover the
          <br />
          Collection
        </motion.h1>
        <motion.div
          className="brand-underline"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ delay: 1.06, duration: 0.42, ease: EASE }}
        />
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2, duration: 0.45, ease: EASE }}
        >
          Shop LUNOTTE
        </motion.p>
      </div>
      <motion.div
        className="brand-footer"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.55, duration: 0.35 }}
      >
        HANDCRAFTED · KUWAIT
      </motion.div>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0.28, 0] }}
        transition={{ delay: 2.22, duration: 0.45 }}
        style={{
          position: 'absolute',
          inset: '18% 0 0',
          background: 'linear-gradient(110deg, transparent 39%, rgba(255,248,240,.3) 50%, transparent 60%)',
          pointerEvents: 'none',
        }}
      />
    </motion.section>
  );
}
