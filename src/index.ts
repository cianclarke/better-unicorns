// Main entry point for the Unicorn Renderer library
// This file exports the public API

export * from './types';
export { UnicornRenderer } from './core/UnicornRenderer';
export { SceneManager } from './core/SceneManager';
export { RenderLoop } from './core/RenderLoop';
export { ModelLoader } from './models/ModelLoader';
export { UnicornModel } from './models/UnicornModel';
export { PoseController } from './models/PoseController';
export { MaterialFactory } from './materials/MaterialFactory';
export { ColorController } from './materials/ColorController';
export { CameraController } from './controls/CameraController';
export { InteractionManager } from './controls/InteractionManager';
export { PerformanceMonitor } from './utils/PerformanceMonitor';
