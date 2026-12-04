import { motion } from 'framer-motion';
import wordmark from '@/assets/lunotte-script-wordmark.svg';

const EASE = [0.22, 1, 0.36, 1] as const;

export function Scene5() {
  return (
    <motion.section
      className="film-scene"
      initial={{ opacity: 0, clipPath: 'inset(45% 50% 45% 50%)' }}
      animate={{ opacity: 1, clipPath: 'inset(0% 0% 0% 0%)' }}
      exit={{ opacity: 0, scale: 1.04, transition: { duration: 0.25 } }}
      transition={{ duration: 0.48, ease: EASE }}
      style={{ background: '#f4e7e1' }}
    >
      <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 64%, rgba(230,207,196,.7), transparent 54%)' }} />
      <motion.img
        src={`${import.meta.env.BASE_URL}images/collection-stage.png`}
        alt=""
        initial={{ opacity: 0, scale: 1.16, y: '7%' }}
        animate={{ opacity: [0, 1, 1, 1, 0.84], scale: [1.16, 1, 1, 1.02, 3.2], y: ['7%', '0%', '0%', '0%', '4%'] }}
        transition={{ duration: 5, times: [0, 0.18, 0.69, 0.88, 1], ease: EASE }}
        style={{ position: 'absolute', left: '13%', right: '13%', bottom: '-2%', width: '74%', height: '64%', objectFit: 'contain', objectPosition: 'center bottom', willChange: 'transform, opacity' }}
      />
      <motion.div
        initial={{ opacity: 0, y: -16, scale: 0.97 }}
        animate={{ opacity: [0, 1, 1, 1, 0], y: [-16, 0, 0, 0, -9], scale: [0.97, 1, 1, 1, 1.04] }}
        transition={{ duration: 5, times: [0, 0.23, 0.76, 0.88, 1], ease: EASE }}
        style={{ position: 'absolute', top: '9%', left: '50%', width: '29vmin', transform: 'translateX(-50%)', zIndex: 2 }}
      >
        <img src={wordmark} alt="LUNOTTE" style={{ display: 'block', width: '100%', height: 'auto' }} />
      </motion.div>
      <motion.div
        initial={{ opacity: 0, y: 12, letterSpacing: '.28em' }}
        animate={{ opacity: [0, 1, 1, 1, 0], y: [12, 0, 0, 0, -10] }}
        transition={{ duration: 5, times: [0, 0.29, 0.74, 0.9, 1], ease: EASE }}
        className="film-copy"
        style={{ position: 'absolute', top: '30%', left: 0, right: 0, zIndex: 3, color: '#642d3d', textAlign: 'center', fontFamily: 'var(--font-display)', fontSize: '3.2vmin', letterSpacing: '.045em' }}
      >
        Where Every Detail Matters.
      </motion.div>
      <motion.div
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ opacity: [0, 0.9, 0.9, 0.9, 0], scale: [0.5, 1, 1, 1, 3.5] }}
        transition={{ duration: 5, times: [0, 0.24, 0.82, 0.9, 1], ease: EASE }}
        style={{ position: 'absolute', zIndex: 4, top: '40%', left: '50%', width: '6.5vmin', height: '6.5vmin', border: '1px dashed #642d3d', borderRadius: '50%', translate: '-50% -50%' }}
      />
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: [0, 1, 1, 1, 0], y: [10, 0, 0, 0, -8] }}
        transition={{ duration: 5, times: [0, 0.51, 0.82, 0.9, 1], ease: EASE }}
        className="film-eyebrow"
        style={{ position: 'absolute', zIndex: 3, top: '37%', left: 0, right: 0, color: '#8a6f68', textAlign: 'center', letterSpacing: '.24em' }}
      >
        LUNOTTE · KUWAIT
      </motion.div>
    </motion.section>
  );
}
