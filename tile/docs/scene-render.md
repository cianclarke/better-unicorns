# Scene Management & Render Loop

`SceneManager` orchestrates the Three.js scene, camera, renderer, and lighting. `RenderLoop` manages the `requestAnimationFrame` animation loop.

## Import

```typescript
import { SceneManager } from 'unicorn-3d-renderer/src/core/SceneManager';
import { RenderLoop } from 'unicorn-3d-renderer/src/core/RenderLoop';
```

## SceneManager

Initializes and manages the Three.js rendering infrastructure. Appends the WebGL canvas to the provided container element on construction.

### Constructor

```typescript { .api }
/**
 * Creates the Three.js scene, perspective camera, WebGL renderer,
 * and a 3-light setup. Appends renderer canvas to the container.
 * @param container - HTMLElement to render into
 */
constructor(container: HTMLElement)
```

**Renderer settings:**
- Antialias: true, alpha: true
- Shadow maps: `THREE.PCFSoftShadowMap` (graceful degradation if unsupported)
- Pixel ratio: `min(devicePixelRatio, 2)`
- Size: matches container's `clientWidth × clientHeight`

**Camera:**
- `THREE.PerspectiveCamera(75, aspect, 0.1, 1000)`
- Initial position: `(0, 5, 10)`, looking at `(0, 0, 0)`

**Lighting (3-light setup):**
- Key: `DirectionalLight(0xffffff, 1.5)` at `(5, 10, 5)`, shadow 2048×2048
- Fill: `AmbientLight(0xffffff, 0.4)`
- Rim: `PointLight(0xaaccff, 0.8)` at `(-5, 5, -5)`

### Methods

```typescript { .api }
/**
 * Add a Three.js object to the scene.
 * @param object - Any THREE.Object3D (mesh, group, light, etc.)
 */
addToScene(object: THREE.Object3D): void;

/**
 * Remove a Three.js object from the scene.
 * @param object - The object to remove
 */
removeFromScene(object: THREE.Object3D): void;

/**
 * Update camera aspect ratio and renderer size.
 * Call on window resize events.
 * @param width - New width in pixels (defaults to container.clientWidth)
 * @param height - New height in pixels (defaults to container.clientHeight)
 */
resize(width?: number, height?: number): void;

/**
 * Execute one render pass. Errors are caught and logged (graceful degradation).
 */
render(): void;

/** Get the Three.js scene. */
getScene(): THREE.Scene;

/** Get the perspective camera. */
getCamera(): THREE.PerspectiveCamera;

/** Get the WebGL renderer. */
getRenderer(): THREE.WebGLRenderer;

/**
 * Get a light by its registered name.
 * @param name - 'directional' | 'ambient' | 'rim'
 * @returns THREE.Light or undefined if not found
 */
getLight(name: string): THREE.Light | undefined;

/**
 * Dispose renderer resources and remove canvas from container.
 */
dispose(): void;
```

### Light Names

| Key         | Type               | Description                  |
|-------------|--------------------|------------------------------|
| `'directional'` | DirectionalLight | Key light with shadow casting |
| `'ambient'`     | AmbientLight     | Fill light                   |
| `'rim'`         | PointLight       | Blue-tinted rim light        |

### Usage Example

```typescript
import * as THREE from 'three';
import { SceneManager } from 'unicorn-3d-renderer/src/core/SceneManager';

const container = document.getElementById('app')!;
const sceneManager = new SceneManager(container);

// Add objects
const cube = new THREE.Mesh(
  new THREE.BoxGeometry(),
  new THREE.MeshStandardMaterial({ color: 'hotpink' })
);
sceneManager.addToScene(cube);

// Handle resize
window.addEventListener('resize', () => sceneManager.resize());

// Render
sceneManager.render();

// Modify lighting
const dirLight = sceneManager.getLight('directional') as THREE.DirectionalLight;
if (dirLight) dirLight.intensity = 2.0;

// Cleanup
sceneManager.dispose();
```

---

## RenderLoop

Manages the `requestAnimationFrame`-based animation loop. Coordinates updates for camera controls, unicorn animations, performance monitoring, and scene rendering.

### Constructor

```typescript { .api }
/**
 * @param sceneManager - The SceneManager instance to render each frame
 */
constructor(sceneManager: SceneManager)
```

### Methods

```typescript { .api }
/**
 * Set the CameraController to update each frame (required for damping).
 * @param cameraController - CameraController instance
 */
setCameraController(cameraController: CameraController): void;

/**
 * Set the PerformanceMonitor to update each frame.
 * @param performanceMonitor - PerformanceMonitor instance
 */
setPerformanceMonitor(performanceMonitor: PerformanceMonitor): void;

/**
 * Set the unicorn model to update animations each frame.
 * Note: UnicornModel source file does not exist in this repository.
 * This method is part of the public API but UnicornModel cannot be imported.
 * @param unicornModel - An object with an update(deltaTime: number): void method
 */
setUnicornModel(unicornModel: UnicornModel): void;

/**
 * Start the requestAnimationFrame loop.
 * No-op if already running.
 */
start(): void;

/**
 * Stop the animation loop and cancel the pending frame.
 * No-op if not running.
 */
stop(): void;

/**
 * Check if the render loop is currently running.
 * @returns true if the loop is active
 */
isActive(): boolean;
```

**Per-frame execution order:**
1. `cameraController.update()` (if set)
2. `unicornModel.update(deltaTime)` (if set)
3. `performanceMonitor.update()` (if set)
4. `sceneManager.render()`

Errors in the loop are caught and logged; the loop continues (graceful degradation).

### Usage Example

```typescript
import { SceneManager } from 'unicorn-3d-renderer/src/core/SceneManager';
import { RenderLoop } from 'unicorn-3d-renderer/src/core/RenderLoop';
import { CameraController } from 'unicorn-3d-renderer/src/controls/CameraController';
import { PerformanceMonitor } from 'unicorn-3d-renderer/src/utils/PerformanceMonitor';

const container = document.getElementById('app')!;
const sceneManager = new SceneManager(container);

const camera = sceneManager.getCamera();
const canvas = sceneManager.getRenderer().domElement;
const cameraController = new CameraController(camera, canvas);

const perfMonitor = new PerformanceMonitor();

const loop = new RenderLoop(sceneManager);
loop.setCameraController(cameraController);
loop.setPerformanceMonitor(perfMonitor);

loop.start();

// Check status
console.log(loop.isActive()); // true

// Pause and resume
loop.stop();
loop.start();

// Monitor performance
setInterval(() => {
  if (perfMonitor.shouldReduceQuality()) {
    console.warn(`FPS: ${perfMonitor.getFPS()} — consider reducing quality`);
  }
}, 5000);
```
