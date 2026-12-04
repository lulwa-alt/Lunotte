import { motion } from 'framer-motion';

const EASE = [0.22, 1, 0.36, 1] as const;
const PRODUCT = `${import.meta.env.BASE_URL}images/colette-detail.jpg`;
const WORDMARK = `${import.meta.env.BASE_URL}images/lunotte-script-wordmark.svg`;

export function BrandScene() {
  return (
    <motion.section
      className="film-scene hero-scene film-noise"
      initial={{ clipPath: 'circle(0% at 50% 48%)', opacity: 1 }}
      animate={{ clipPath: 'circle(100% at 50% 48%)', opacity: 1 }}
      exit={{ scale: 0.92, opacity: 0, filter: 'blur(5px)' }}
      transition={{ duration: 0.5, ease: EASE }}
    >
      <span className="shot-kicker">LUNOTTE · SIGNATURE PIECE</span>
      <span className="shot-index">04 / 05</span>
      <motion.div
        className="photo-shadow"
        initial={{ opacity: 0, scaleX: 0.72 }}
        animate={{ opacity: 0.68, scaleX: 1 }}
        transition={{ delay: 0.45, duration: 0.65, ease: EASE }}
      />
      <motion.div
        className="hero-product"
        initial={{ scale: 0.7, y: '5%', opacity: 0.7 }}
        animate={{ scale: [0.7, 1.035, 1, 1.04], y: ['5%', '-1%', '0%', '-1%'], opacity: 1 }}
        transition={{ duration: 2.9, times: [0, 0.26, 0.7, 1], ease: EASE }}
      >
        <img src={PRODUCT} alt="" draggable={false} />
      </motion.div>
      <motion.img
        className="hero-wordmark"
        src={WORDMARK}
        alt=""
        initial={{ opacity: 0, scale: 0.92, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ delay: 0.56, duration: 0.6, ease: EASE }}
      />
      <motion.div
        className="hero-slogan"
        initial={{ opacity: 0, letterSpacing: '.22em' }}
        animate={{ opacity: 1, letterSpacing: '.15em' }}
        transition={{ delay: 1.14, duration: 0.55, ease: EASE }}
      >
        Where Every Detail Matters.
      </motion.div>
      <motion.div
        className="hero-sunlight"
        initial={{ x: '-35%', opacity: 0 }}
        animate={{ x: '95%', opacity: [0, 0.7, 0] }}
        transition={{ delay: 1.6, duration: 1.0, ease: 'easeInOut' }}
      />
      <motion.div
        className="film-rule"
        style={{ position: 'absolute', left: '42%', top: '25%', width: '16%', color: 'rgba(103,43,58,.58)' }}
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ delay: 1.48, duration: 0.45, ease: EASE }}
      />
    </motion.section>
  );
}
