import { useCallback, useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent, ReactNode } from 'react';
import { ChevronDown, ChevronUp, Pause, Play, Repeat, Volume2, VolumeX } from 'lucide-react';
import VideoTemplate, { SCENE_DURATIONS } from './VideoTemplate';
import { useSceneControls } from './useSceneControls';

const SCENE_DETAILS: Record<string, { title: string; filePath: string }> = {
  scene1: { title: 'A Quieter Kind of Luxury', filePath: 'src/components/video/scenes/Scene1.tsx' },
  scene2: { title: 'Made to Be Carried', filePath: 'src/components/video/scenes/Scene2.tsx' },
  scene3: { title: 'Every Detail Matters', filePath: 'src/components/video/scenes/Scene3.tsx' },
  scene4: { title: 'The Collection', filePath: 'src/components/video/scenes/Scene4.tsx' },
  scene5: { title: 'LUNOTTE', filePath: 'src/components/video/scenes/Scene5.tsx' },
};

function announceSceneSelection(index: number, keys: string[]) {
  const key = keys[index];
  const details = SCENE_DETAILS[key];
  if (!details?.filePath) return;
  window.parent.postMessage({
    type: 'REPLIT_VIDEO_SCENE_SELECTED',
    payload: {
      sceneIndex: index,
      sceneCount: keys.length,
      sceneTitle: details.title || key,
      filePath: details.filePath,
      lineNumber: 1,
    },
  }, '*');
}

function formatTime(ms: number) {
  const seconds = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

export default function VideoWithControls() {
  const isIframed = typeof window !== 'undefined' && window.self !== window.top;
  const {
    sceneKeys, activeIndex, locked, paused, mountKey, tick, durations,
    activeDuration, activeStartTime, totalDuration, onSceneChange, jumpTo, toggleLock, togglePause,
  } = useSceneControls(SCENE_DURATIONS);
  const [muted, setMuted] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [tapPinned, setTapPinned] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const elapsedBaseRef = useRef(0);
  const intervalRef = useRef<number | null>(null);
  const sensorRef = useRef<HTMLDivElement | null>(null);

  const handleJumpTo = useCallback((index: number) => {
    jumpTo(index);
    announceSceneSelection(index, sceneKeys);
  }, [jumpTo, sceneKeys]);

  useEffect(() => {
    if (!paused) return;
    const frozen = document.getAnimations().filter((animation) => animation.playState === 'running');
    frozen.forEach((animation) => animation.pause());
    return () => frozen.forEach((animation) => animation.play());
  }, [paused]);

  useEffect(() => {
    elapsedBaseRef.current = 0;
    setElapsed(0);
  }, [tick]);

  useEffect(() => {
    if (paused) return;
    const startedAt = performance.now();
    intervalRef.current = window.setInterval(() => {
      setElapsed(elapsedBaseRef.current + (performance.now() - startedAt));
    }, 60);
    return () => {
      if (intervalRef.current !== null) window.clearInterval(intervalRef.current);
      elapsedBaseRef.current += performance.now() - startedAt;
    };
  }, [paused, tick]);

  const handlePointerEnter = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse') setHovering(true);
  }, []);
  const handlePointerLeave = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse') setHovering(false);
  }, []);
  const handlePointerDown = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse' && collapsed) setTapPinned(true);
  }, [collapsed]);
  const toggleCollapsed = useCallback(() => {
    setCollapsed((current) => {
      if (!current) {
        setHovering(false);
        setTapPinned(false);
      }
      return !current;
    });
  }, []);

  useEffect(() => {
    if (!(collapsed && tapPinned)) return;
    const onDocumentPointerDown = (event: PointerEvent) => {
      if (event.pointerType === 'mouse') return;
      if (sensorRef.current && !sensorRef.current.contains(event.target as Node)) setTapPinned(false);
    };
    document.addEventListener('pointerdown', onDocumentPointerDown);
    return () => document.removeEventListener('pointerdown', onDocumentPointerDown);
  }, [collapsed, tapPinned]);

  if (!isIframed) return <VideoTemplate />;

  const progress = activeDuration > 0 ? Math.min(1, elapsed / activeDuration) : 0;
  const totalElapsed = Math.min(totalDuration, activeStartTime + Math.min(elapsed, activeDuration));
  const visible = !collapsed || hovering || tapPinned;

  return (
    <div style={{ position: 'relative', width: '100%', height: '100vh', overflow: 'hidden' }}>
      <VideoTemplate
        key={mountKey}
        durations={durations}
        loop
        paused={paused}
        muted={muted}
        onSceneChange={onSceneChange}
      />
      <div
        ref={sensorRef}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
        onPointerDown={handlePointerDown}
        style={{ position: 'absolute', bottom: 0, left: 0, right: 0, zIndex: 50, height: '25%', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}
      >
        <div style={{ flex: 1 }} aria-hidden="true" />
        <div
          aria-hidden={!visible}
          style={{
            display: 'flex', alignItems: 'center', gap: '1.1vmin', padding: '1.1vmin 1.8vmin',
            background: 'rgba(48,31,34,.78)', backdropFilter: 'blur(12px)',
            transform: visible ? 'translateY(0)' : 'translateY(100%)',
            opacity: visible ? 1 : 0, pointerEvents: visible ? 'auto' : 'none',
            transition: 'transform 200ms ease-out, opacity 200ms ease-out',
          }}
        >
          <ControlButton label={paused ? 'Play' : 'Pause'} onClick={togglePause}>
            {paused ? <Play /> : <Pause />}
          </ControlButton>
          <ControlButton label={locked ? 'Stop scene loop' : 'Loop current scene'} pressed={locked} onClick={toggleLock}>
            <Repeat />
          </ControlButton>
          <ControlButton label={muted ? 'Unmute' : 'Mute'} pressed={muted} onClick={() => setMuted((value) => !value)}>
            {muted ? <VolumeX /> : <Volume2 />}
          </ControlButton>
          <div style={{ width: 1, height: '3.3vmin', background: 'rgba(255,249,244,.28)', flexShrink: 0 }} />
          <div style={{ display: 'flex', flex: 1, alignItems: 'center', gap: '0.65vmin', minWidth: 0 }}>
            {sceneKeys.map((key, index) => (
              <button
                key={key}
                type="button"
                aria-label={`Jump to scene ${index + 1}`}
                aria-current={activeIndex === index ? 'true' : undefined}
                onClick={() => handleJumpTo(index)}
                style={{ position: 'relative', border: 0, borderRadius: 20, height: '0.8vmin', minHeight: 6, padding: 0, overflow: 'hidden', background: 'rgba(255,249,244,.24)', flex: 1, cursor: 'pointer' }}
              >
                <span style={{ position: 'absolute', inset: '0 auto 0 0', width: `${index < activeIndex ? 100 : index === activeIndex ? progress * 100 : 0}%`, borderRadius: 20, background: '#f8e9df' }} />
              </button>
            ))}
          </div>
          <span style={{ color: 'rgba(255,249,244,.8)', font: '500 1.8vmin/1 var(--font-mono)', whiteSpace: 'nowrap' }}>{activeIndex + 1}/{sceneKeys.length}</span>
          <span role="timer" aria-label={`Playback time ${formatTime(totalElapsed)} of ${formatTime(totalDuration)}`} style={{ minWidth: '10ch', textAlign: 'right', color: 'rgba(255,249,244,.84)', font: '500 1.8vmin/1 var(--font-mono)', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>
            {formatTime(totalElapsed)} / {formatTime(totalDuration)}
          </span>
          <ControlButton label={collapsed ? 'Show controls' : 'Hide controls'} onClick={toggleCollapsed}>
            {collapsed ? <ChevronUp /> : <ChevronDown />}
          </ControlButton>
        </div>
      </div>
    </div>
  );
}

function ControlButton({
  label,
  onClick,
  pressed = false,
  children,
}: {
  label: string;
  onClick: () => void;
  pressed?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={pressed}
      title={label}
      onClick={onClick}
      style={{
        width: '4.8vmin', height: '4.8vmin', minWidth: 30, minHeight: 30,
        display: 'grid', placeItems: 'center', flexShrink: 0, border: 0, borderRadius: 8,
        color: pressed ? '#fff9f4' : 'rgba(255,249,244,.72)',
        background: pressed ? 'rgba(255,249,244,.16)' : 'transparent',
        cursor: 'pointer',
      }}
    >
      <span style={{ width: '2.3vmin', height: '2.3vmin', minWidth: 18, minHeight: 18, display: 'grid', placeItems: 'center' }}>
        {children}
      </span>
    </button>
  );
}
