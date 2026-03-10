# UnicornRenderer2

The primary rendering class that creates a complete Three.js scene with a procedurally-generated unicorn, animation loop, and interactive camera controls.

## Import

```typescript
import { UnicornRenderer2 } from 'unicorn-3d-renderer/src/core/UnicornRenderer2';
```

## Capabilities

### Constructor

Creates the full rendering environment: WebGL renderer, scene with sky-blue background and fog, perspective camera, OrbitControls, 5-light setup, platform geometry, and procedural unicorn.

```typescript { .api }
/**
 * @param canvas - An HTMLCanvasElement to render into
 * @param autoRotate - Enable automatic camera orbit rotation (default: true)
 */
constructor(canvas: HTMLCanvasElement, autoRotate?: boolean)
```

**Renderer settings applied internally:**
- Antialias: true, alpha: true
- Shadow map: `THREE.PCFSoftShadowMap`
- Tone mapping: `THREE.ACESFilmicToneMapping`, exposure: 1.2
- Pixel ratio: `min(devicePixelRatio, 2)`

**Scene:**
- Background: `0x87ceeb` (sky blue)
- Fog: `THREE.Fog(0x87ceeb, 10, 50)`

**Camera:**
- Field of view: 50°, near: 0.1, far: 1000
- Initial position: `(6, 4, 6)`, looking at `(0, 1.5, 0)`

**OrbitControls configuration:**
- `enableDamping: true`, dampingFactor: 0.05
- minDistance: 3, maxDistance: 15
- maxPolarAngle: `PI/2 + 0.3`, minPolarAngle: 0.3

**Lighting (5-light setup):**
- Ambient: `0xffd1dc` (pink-pastel), intensity 0.6
- Directional (main): `0xfff5e1` (warm white), intensity 1.2, position `(5, 8, 3)`, shadow 2048×2048
- Point light 1: `0xff00ff` (neon purple), intensity 1, range 15, position `(-3, 3, 3)`
- Point light 2: `0x00ffff` (neon cyan), intensity 1, range 15, position `(3, 3, -3)`
- Directional (rim): `0xffd700` (golden), intensity 0.8, position `(-5, 2, -5)`

**Platform:**
- `CylinderGeometry(4, 4, 0.5, 8)` at y=-0.25, grass green (`0x90ee90`)
- 8 decorative colored blocks arranged in a ring at radius 3.2

```typescript
// Usage
const canvas = document.createElement('canvas');
document.body.appendChild(canvas);

const renderer = new UnicornRenderer2(canvas, true);
renderer.start();
```

### Animation Loop

```typescript { .api }
/**
 * Start the requestAnimationFrame animation loop.
 * Safe to call multiple times (no-op if already running).
 */
start(): void;

/**
 * Stop the animation loop.
 * Safe to call multiple times (no-op if not running).
 */
stop(): void;
```

Per-frame updates: unicorn animation, OrbitControls update (damping), platform slow rotation (+= deltaTime * 0.1 rad/s).

Responds to `window.resize` automatically to keep renderer/camera in sync.

### Color Customization

All color methods accept any CSS color string: hex (`'#ff0000'`), RGB (`'rgb(255,0,0)'`), or named (`'red'`).

```typescript { .api }
/**
 * Set the color of the unicorn's body (torso, neck, head, legs).
 * @param color - CSS color string
 */
setBodyColor(color: string): void;

/**
 * Set the color of the unicorn's mane segments.
 * All 4 mane geometry segments are updated simultaneously.
 * @param color - CSS color string
 */
setManeColor(color: string): void;

/**
 * Set the color of the unicorn's horn.
 * Also updates the emissive color for a glowing effect.
 * @param color - CSS color string
 */
setHornColor(color: string): void;

/**
 * Set the color of the unicorn's tail segments.
 * @param color - CSS color string
 */
setTailColor(color: string): void;
```

```typescript
// Example: rainbow customization
renderer.setBodyColor('#ffe4e1');   // Misty rose body
renderer.setManeColor('#9370db');   // Purple mane
renderer.setHornColor('#ffd700');   // Gold horn
renderer.setTailColor('#ff69b4');   // Hot pink tail
```

### Camera Control

```typescript { .api }
/**
 * Toggle auto-rotation on or off.
 * Auto-rotate speed is 2.0 (units/sec).
 */
toggleAutoRotate(): void;

/**
 * Reset camera to default position (6, 4, 6) looking at (0, 1.5, 0).
 */
resetCamera(): void;
```

### Cleanup

```typescript { .api }
/**
 * Stop the animation loop, remove event listeners, and dispose all
 * Three.js resources (renderer, controls, geometries, materials).
 * Call when removing the renderer from the DOM.
 */
dispose(): void;
```

## Full Example

```typescript
import { UnicornRenderer2 } from 'unicorn-3d-renderer/src/core/UnicornRenderer2';

const container = document.getElementById('app')!;
const canvas = document.createElement('canvas');
canvas.style.width = '100%';
canvas.style.height = '100%';
container.appendChild(canvas);

// Create renderer with auto-rotate enabled
const renderer = new UnicornRenderer2(canvas, true);
renderer.start();

// Wire up color pickers
document.getElementById('body-color')!.addEventListener('input', (e) => {
  renderer.setBodyColor((e.target as HTMLInputElement).value);
});

document.getElementById('toggle-rotate')!.addEventListener('click', () => {
  renderer.toggleAutoRotate();
});

document.getElementById('reset-camera')!.addEventListener('click', () => {
  renderer.resetCamera();
});

// Cleanup
window.addEventListener('beforeunload', () => renderer.dispose());
```
