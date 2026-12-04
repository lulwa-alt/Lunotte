import { useEffect, useRef } from 'react';
import {
  VideoCanvas,
  type VideoAspectRatio,
  useVideoAudio,
  useVideoPlayer,
} from '@/lib/video';
import { AnimatePresence } from 'framer-motion';

import { BenefitScene } from './scenes/BenefitScene';
import { BrandScene } from './scenes/BrandScene';
import { CallToActionScene } from './scenes/CallToActionScene';
import { HookScene } from './scenes/HookScene';
import { ProductScene } from './scenes/ProductScene';

export const SCENE_DURATIONS = {
  hook: 3000,
  product: 3000,
  benefit: 3000,
  brand: 3000,
  cta: 3000,
};

const VIDEO_ASPECT_RATIO: VideoAspectRatio = '9:16';
const SCENE_START_SEC: Record<string, number> = (() => {
  const starts: Record<string, number> = {};
  let totalMs = 0;
  for (const [key, duration] of Object.entries(SCENE_DURATIONS)) {
    starts[key] = totalMs / 1000;
    totalMs += duration;
  }
  return starts;
})();
const AUDIO_SEEK_EPSILON_SEC = 0.18;
type AudioPlaybackElement = {
  currentTime: number;
  volume: number;
  pause: () => void;
  play: () => Promise<void>;
};

export default function VideoTemplate() {
  const { currentScene, currentSceneKey } = useVideoPlayer({
    durations: SCENE_DURATIONS,
  });
  const { muted, paused } = useVideoAudio();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const lastSceneKeyRef = useRef<string | null>(null);
  const sceneKeys = Object.keys(SCENE_DURATIONS);
  const activeKey = sceneKeys[currentScene] ?? 'hook';

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const playback = audio as unknown as AudioPlaybackElement;
    playback.volume = 0.43;
    if (paused) {
      playback.pause();
      return;
    }
    if (lastSceneKeyRef.current !== currentSceneKey) {
      lastSceneKeyRef.current = currentSceneKey;
      const targetTime = SCENE_START_SEC[currentSceneKey] ?? 0;
      if (Math.abs(playback.currentTime - targetTime) > AUDIO_SEEK_EPSILON_SEC) {
        playback.currentTime = targetTime;
      }
    }
    playback.play().catch(() => {});
  }, [currentSceneKey, muted, paused]);

  return (
    <VideoCanvas
      aspectRatio={VIDEO_ASPECT_RATIO}
      style={{ backgroundColor: 'var(--color-bg-light)' }}
    >
      <AnimatePresence mode="sync" initial={false}>
        {activeKey === 'hook' && <HookScene key={currentSceneKey} />}
        {activeKey === 'product' && <ProductScene key={currentSceneKey} />}
        {activeKey === 'benefit' && <BenefitScene key={currentSceneKey} />}
        {activeKey === 'brand' && <BrandScene key={currentSceneKey} />}
        {activeKey === 'cta' && <CallToActionScene key={currentSceneKey} />}
      </AnimatePresence>
      <audio
        ref={audioRef}
        src={`${import.meta.env.BASE_URL}audio/bg_music.mp3`}
        preload="auto"
        autoPlay
        muted={muted}
        style={{ display: 'none' }}
      />
    </VideoCanvas>
  );
}
