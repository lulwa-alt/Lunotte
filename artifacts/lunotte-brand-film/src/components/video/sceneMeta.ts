// Optional scene metadata for Replit workspace integrations. When the
// workspace's scene controls are enabled for this project, a viewer's click on
// a scene segment scopes their next chat request to that scene's source file.
// Fill one entry per SCENE_DURATIONS key in VideoTemplate.tsx only when a
// skill reference asks for it; otherwise leave the map empty. Scenes missing
// from the map still play and can be jumped to.
//
// Example:
//   export const SCENE_DETAILS: Record<string, SceneDetails> = {
//     open: { title: 'Intro', filePath: 'src/components/video/video_scenes/Scene1.tsx' },
//   };

export interface SceneDetails {
  title: string;
  filePath: string;
}

export const SCENE_DETAILS: Record<string, SceneDetails> = {
  scene1: { title: 'A Quieter Kind of Luxury', filePath: 'src/components/video/scenes/Scene1.tsx' },
  scene2: { title: 'Made to Be Carried', filePath: 'src/components/video/scenes/Scene2.tsx' },
  scene3: { title: 'Every Detail Matters', filePath: 'src/components/video/scenes/Scene3.tsx' },
  scene4: { title: 'The Collection', filePath: 'src/components/video/scenes/Scene4.tsx' },
  scene5: { title: 'LUNOTTE', filePath: 'src/components/video/scenes/Scene5.tsx' },
};
