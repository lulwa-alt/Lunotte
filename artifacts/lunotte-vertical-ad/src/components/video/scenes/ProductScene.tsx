import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useSceneTimer } from '@/lib/video';

const EASE = [0.22, 1, 0.36, 1] as const;
const BASE = `${import.meta.env.BASE_URL}images/`;
const COLLECTION = [
  { name: 'COLETTE', image: `${BASE}colette-detail.jpg` },
  { name: 'DAISY', image: `${BASE}daisy-product.jpg` },
  { name: 'THE BLOOM', image: `${BASE}bloom-product.jpg` },
];

export function ProductScene() {
  const [showCollection, setShowCollection] = useState(false);
  useSceneTimer([{ time: 1800, callback: () => setShowCollection(true) }]);

  return (
    <motion.section
      className="film-scene film-noise"
      style={{ background: '#f3e9de' }}
      initial={{ clipPath: 'circle(0% at 50% 50%)', opacity: 1 }}
      animate={{ clipPath: 'inset(0 0% 0 0%)', opacity: 1 }}
      exit={{ scale: 1.12, opacity: 0, filter: 'blur(7px)' }}
      transition={{ duration: 0.42, ease: EASE }}
    >
      <span className="shot-kicker">THE COLLECTION</span>
      <span className="shot-index">02 / 05</span>
      <div className="collection-stage">
        <AnimatePresence mode="sync" initial={false}>
          {!showCollection ? (
            <motion.div
              className="collection-main"
              key="colette"
              initial={{ opacity: 0, scale: 1.12, clipPath: 'inset(7% 48% 7% 48%)' }}
              animate={{ opacity: 1, scale: 1, clipPath: 'inset(0% 0% 0% 0%)' }}
              exit={{ opacity: 0, scale: 0.92, clipPath: 'inset(0 46% 0 46%)' }}
              transition={{ duration: 0.46, ease: EASE }}
            >
              <img src={COLLECTION[0].image} alt="" draggable={false} />
            </motion.div>
          ) : (
            <motion.div
              className="collection-triptych"
              key="collection-triptych"
              initial={{ opacity: 0, scale: 0.94, clipPath: 'inset(0 0 48% 0)' }}
              animate={{ opacity: 1, scale: 1, clipPath: 'inset(0)' }}
              exit={{ opacity: 0, scale: 1.04, clipPath: 'inset(45% 0 0 0)' }}
              transition={{ duration: 0.48, ease: EASE }}
            >
              {COLLECTION.map((item, index) => (
                <motion.div
                  className="collection-triptych-item"
                  key={item.name}
                  initial={{ y: index % 2 === 0 ? 18 : -18, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: index * 0.08, duration: 0.42, ease: EASE }}
                >
                  <img src={item.image} alt="" draggable={false} />
                  <span>{item.name}</span>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <motion.div
        className="collection-back left"
        initial={{ opacity: 0, scale: 0.78, rotate: -8 }}
        animate={{
          opacity: showCollection ? 0 : 0.45,
          scale: 1,
          rotate: -4,
          y: [0, -4, 0],
        }}
        transition={{ duration: 0.55, ease: EASE }}
      >
        <img className="film-photo" src={COLLECTION[2].image} alt="" />
      </motion.div>
      <motion.div
        className="collection-back right"
        initial={{ opacity: 0, scale: 0.78, rotate: 8 }}
        animate={{
          opacity: showCollection ? 0 : 0.48,
          scale: 1,
          rotate: 4,
          y: [0, 4, 0],
        }}
        transition={{ delay: 0.38, duration: 0.55, ease: EASE }}
      >
        <img className="film-photo" src={COLLECTION[1].image} alt="" />
      </motion.div>
      <motion.p
        className="film-copy film-copy-small"
        style={{
          zIndex: 10,
          left: '9%',
          right: '9%',
          bottom: '8%',
          textAlign: 'center',
          color: '#602536',
        }}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.34, duration: 0.48, ease: EASE }}
      >
        Handcrafted crochet bags.
      </motion.p>
      <motion.div
        className="film-rule"
        style={{
          position: 'absolute',
          left: '8%',
          top: '12%',
          width: '84%',
          color: 'rgba(103,43,58,.26)',
        }}
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ delay: 0.2, duration: 0.55, ease: EASE }}
      />
    </motion.section>
  );
}
