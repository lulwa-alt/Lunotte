import { useEffect, useRef } from 'react';
import { AnimatePresence } from 'framer-motion';
import {
  VideoCanvas,
  type VideoAspectRatio,
  VideoPausedContext,
  useVideoPlayer,
  useVideoAudio,
} from '@/lib/video';
import { Scene1 } from './scenes/Scene1';
import { Scene2 } from './scenes/Scene2';
import { Scene3 } from './scenes/Scene3';
import { Scene4 } from './scenes/Scene4';
import { Scene5 } from './scenes/Scene5';

export const SCENE_DURATIONS = {
  scene1: 4500,
  scene2: 4000,
  scene3: 5000,
  scene4: 5500,
  scene5: 5000,
};

const VIDEO_ASPECT_RATIO: VideoAspectRatio = '16:9';
const SCENE_START_SEC: Record<string, number> = (() => {
  const starts: Record<string, number> = {};
  let cumulativeMs = 0;
  for (const [key, duration] of Object.entries(SCENE_DURATIONS)) {
    starts[key] = cumulativeMs / 1000;
    cumulativeMs += duration;
  }
  return starts;
})();
const SCENES = [Scene1, Scene2, Scene3, Scene4, Scene5];
const SCENE_BY_KEY: Record<string, number> = {
  scene1: 0,
  scene2: 1,
  scene3: 2,
  scene4: 3,
  scene5: 4,
};

export default function VideoTemplate({
  durations = SCENE_DURATIONS,
  loop = true,
  paused = false,
  muted = false,
  onSceneChange,
}: {
  durations?: Record<string, number>;
  loop?: boolean;
  paused?: boolean;
  muted?: boolean;
  onSceneChange?: (sceneKey: string) => void;
} = {}) {
  const { currentScene, currentSceneKey } = useVideoPlayer({ durations, loop, paused });
  const { muted: workspaceMuted, paused: workspacePaused } = useVideoAudio();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const lastSceneKeyRef = useRef<string | null>(null);
  const baseSceneKey = currentSceneKey.replace(/_r[12]$/, '');
  const Scene = SCENES[SCENE_BY_KEY[baseSceneKey] ?? currentScene] ?? Scene1;

  useEffect(() => {
    onSceneChange?.(currentSceneKey);
  }, [currentSceneKey, onSceneChange]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0.42;
    if (paused || workspacePaused) {
      audio.pause();
      return;
    }
    if (lastSceneKeyRef.current !== currentSceneKey) {
      lastSceneKeyRef.current = currentSceneKey;
      const targetTime = SCENE_START_SEC[baseSceneKey] ?? 0;
      if (Math.abs(audio.currentTime - targetTime) > 0.18) {
        audio.currentTime = targetTime;
      }
    }
    void audio.play().catch(() => {});
  }, [baseSceneKey, currentSceneKey, muted, paused, workspacePaused]);

  return (
    <VideoPausedContext.Provider value={paused || workspacePaused}>
      <VideoCanvas
        aspectRatio={VIDEO_ASPECT_RATIO}
        className="film-grain"
        style={{ backgroundColor: '#f4e7e1' }}
      >
        <AnimatePresence mode="sync">
          <Scene key={currentSceneKey} />
        </AnimatePresence>
        <audio
          ref={audioRef}
          src={`${import.meta.env.BASE_URL}audio/bg_music.mp3`}
          preload="auto"
          autoPlay
          muted={muted || workspaceMuted}
        />
      </VideoCanvas>
    </VideoPausedContext.Provider>
  );
}
