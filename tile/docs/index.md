# unicorn-3d-renderer

A browser-based 3D rendering engine for interactive, procedurally-generated unicorn models. Built on Three.js, it generates a low-poly geometric unicorn from primitives (boxes, cones, cylinders) with real-time color customization, particle effects, PBR materials, ACES filmic tone mapping, and smooth animations. Requires a browser environment with WebGL support.

## Package Information

- **Package Name**: unicorn-3d-renderer
- **Package Type**: npm
- **Language**: TypeScript
- **Installation**: `npm install unicorn-3d-renderer`
- **Module System**: ESM only (`"type": "module"`)
- **Browser Requirement**: WebGL-capable browser (Chrome/Edge 90+, Firefox 88+, Safari 14+)

## Core Imports

```typescript
// Primary API (recommended)
import { UnicornRenderer2 } from 'unicorn-3d-renderer/src/core/UnicornRenderer2';
import { ProceduralUnicornGenerator2 } from 'unicorn-3d-renderer/src/models/ProceduralUnicornGenerator2';

// Controls
import { CameraController, InteractionManager } from 'unicorn-3d-renderer/src/controls';

// Materials
import { MaterialFactory, ColorController } from 'unicorn-3d-renderer/src/materials';

// Models
import { ModelLoader, PoseController, ProceduralUnicornGenerator } from 'unicorn-3d-renderer/src/models';

// Utils
import { PerformanceMonitor, QualityManager, DeviceDetector } from 'unicorn-3d-renderer/src/utils';

// Types
import type {
  UnicornRendererConfig, ColorConfig, QualitySettings, RendererError, ErrorCode
} from 'unicorn-3d-renderer/src/types';
```

## Basic Usage

```typescript
import { UnicornRenderer2 } from 'unicorn-3d-renderer/src/core/UnicornRenderer2';

// Create canvas element
const canvas = document.createElement('canvas');
document.getElementById('container').appendChild(canvas);

// Initialize renderer with auto-rotate enabled
const renderer = new UnicornRenderer2(canvas, true);

// Start animation loop
renderer.start();

// Customize colors at any time
renderer.setBodyColor('#ff99cc');
renderer.setManeColor('#9370db');
renderer.setHornColor('#ffd700');
renderer.setTailColor('#ff69b4');

// Camera controls
renderer.toggleAutoRotate();
renderer.resetCamera();

// Clean up when done
renderer.dispose();
```

## Capabilities

### UnicornRenderer2 — Main Renderer

The primary class that sets up the complete Three.js scene, animation loop, OrbitControls, and unicorn model. Accepts a canvas element and manages the full rendering pipeline.

```typescript { .api }
class UnicornRenderer2 {
  constructor(canvas: HTMLCanvasElement, autoRotate?: boolean);
  start(): void;
  stop(): void;
  setBodyColor(color: string): void;
  setManeColor(color: string): void;
  setHornColor(color: string): void;
  setTailColor(color: string): void;
  toggleAutoRotate(): void;
  resetCamera(): void;
  dispose(): void;
}
```

[UnicornRenderer2](./renderer.md)

### ProceduralUnicornGenerator2 — Unicorn Geometry Builder

Procedurally builds a low-poly unicorn from Three.js primitives and adds it directly to a Three.js scene. Manages materials and animations independently.

```typescript { .api }
class ProceduralUnicornGenerator2 {
  constructor(scene: THREE.Scene);
  animate(deltaTime: number): void;
  getGroup(): THREE.Group;
  setBodyColor(color: string): void;
  setManeColor(color: string): void;
  setHornColor(color: string): void;
  setTailColor(color: string): void;
  dispose(): void;
}
```

[ProceduralUnicornGenerator2](./procedural-generator.md)

### Camera & Interaction Controls

`CameraController` wraps OrbitControls with custom constraints. `InteractionManager` handles mouse/touch events including pinch-to-zoom.

```typescript { .api }
class CameraController {
  constructor(camera: THREE.Camera, domElement: HTMLElement);
  enableDamping(enabled: boolean): void;
  setAutoRotate(enabled: boolean): void;
  reset(): void;
  update(): void;
  getControls(): OrbitControls;
  dispose(): void;
}

class InteractionManager {
  constructor(domElement: HTMLElement);
  on(event: string, handler: Function): void;
  off(event: string, handler: Function): void;
  isTouchActive(): boolean;
  dispose(): void;
}
```

[Controls](./controls.md)

### Materials

`MaterialFactory` creates PBR materials for unicorn parts. `ColorController` provides instant and animated color transitions.

```typescript { .api }
class MaterialFactory {
  createBodyMaterial(color: string): THREE.MeshStandardMaterial;
  createManeMaterial(color: string): THREE.MeshStandardMaterial;
  createHornMaterial(color: string): THREE.MeshStandardMaterial;
  applyMaterials(
    parts: { body: THREE.Mesh; mane: THREE.Mesh; horn: THREE.Mesh },
    colors: { body?: string; mane?: string; horn?: string }
  ): void;
}

class ColorController {
  registerMaterial(partName: string, material: THREE.MeshStandardMaterial): void;
  updateColor(partName: string, color: string): void;
  animateColorTransition(partName: string, targetColor: string, duration?: number): Promise<void>;
  getColor(partName: string): THREE.Color | undefined;
  cancelAllTransitions(): void;
  dispose(): void;
}
```

[Materials](./materials.md)

### Scene Management & Render Loop

`SceneManager` orchestrates the Three.js scene, camera, renderer, and lighting. `RenderLoop` manages the requestAnimationFrame loop.

```typescript { .api }
class SceneManager {
  constructor(container: HTMLElement);
  addToScene(object: THREE.Object3D): void;
  removeFromScene(object: THREE.Object3D): void;
  resize(width?: number, height?: number): void;
  render(): void;
  getScene(): THREE.Scene;
  getCamera(): THREE.PerspectiveCamera;
  getRenderer(): THREE.WebGLRenderer;
  getLight(name: string): THREE.Light | undefined;
  dispose(): void;
}

class RenderLoop {
  constructor(sceneManager: SceneManager);
  setCameraController(cameraController: CameraController): void;
  setPerformanceMonitor(performanceMonitor: PerformanceMonitor): void;
  setUnicornModel(unicornModel: UnicornModel): void;
  start(): void;
  stop(): void;
  isActive(): boolean;
}
```

[Scene & Render Loop](./scene-render.md)

### Model Loading & Pose Control

`ModelLoader` loads glTF models with Draco compression and automatic procedural fallback. `PoseController` manages predefined poses with smooth interpolation.

```typescript { .api }
class ModelLoader {
  constructor();
  loadModel(url?: string): Promise<THREE.Group>;
  parseModelParts(model: THREE.Group): UnicornModelParts;
  dispose(): void;
}

class PoseController {
  static readonly STANDING: Pose;
  static readonly REARING: Pose;
  static readonly GALLOPING: Pose;
  constructor();
  registerPose(name: string, pose: Pose): void;
  getCurrentPose(): string;
  getAvailablePoses(): string[];
  getPose(name: string): Pose | undefined;
  transitionToPose(name: string, duration?: number): Promise<void>;
  update(deltaTime: number, applyCallback: (boneName: string, rotation: THREE.Quaternion, position?: THREE.Vector3) => void): void;
  isInTransition(): boolean;
  cancelTransition(): void;
}
```

[Models](./models.md)

### Performance & Device Utilities

`PerformanceMonitor` tracks FPS and provides quality recommendations. `QualityManager` provides preset quality settings. `DeviceDetector` detects WebGL capabilities and device type.

```typescript { .api }
class PerformanceMonitor {
  update(): void;
  getFPS(): number;
  getRecommendedQuality(): QualitySettings;
  shouldReduceQuality(): boolean;
  reset(): void;
  getFrameCount(): number;
}

class QualityManager {
  static readonly LOW: QualitySettings;
  static readonly MEDIUM: QualitySettings;
  static readonly HIGH: QualitySettings;
  static getPreset(preset: 'low' | 'medium' | 'high'): QualitySettings;
  static getAutoQuality(): QualitySettings;
  static isLowerQuality(current: QualitySettings, target: QualitySettings): boolean;
  static getNextLowerQuality(current: QualitySettings): QualitySettings;
  static getNextHigherQuality(current: QualitySettings): QualitySettings;
}

class DeviceDetector {
  static checkWebGL(): boolean;
  static checkWebGL2(): boolean;
  static getMaxTextureSize(): number;
  static isMobile(): boolean;
  static supportsTouch(): boolean;
  static supportsFloatTextures(): boolean;
  static getPixelRatio(maxRatio?: number): number;
  static getRecommendedQualityPreset(): 'low' | 'medium' | 'high';
  static getCapabilities(): DeviceCapabilities;
  static reset(): void;
}
```

[Utils](./utils.md)

### Types & Error Handling

Complete type definitions and error classes.

[Types](./types.md)
