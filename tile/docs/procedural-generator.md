# ProceduralUnicornGenerator2

Procedurally builds a low-poly unicorn from Three.js primitives and manages its animations and materials. Used internally by `UnicornRenderer2`, but can also be used independently with any Three.js scene.

## Import

```typescript
import { ProceduralUnicornGenerator2 } from 'unicorn-3d-renderer/src/models/ProceduralUnicornGenerator2';
import * as THREE from 'three';
```

## Capabilities

### Constructor

Builds the complete unicorn geometry and adds it to the provided scene. Also creates a 100-particle sparkle system near the horn.

```typescript { .api }
/**
 * @param scene - Three.js scene to add the unicorn to.
 *                The unicorn group and particle system are added immediately.
 */
constructor(scene: THREE.Scene)
```

**Unicorn geometry built:**
- Body: `BoxGeometry(2, 1.2, 1)` at `(0, 1.5, 0)`, pink-pastel (`0xffd1dc`)
- Neck: `BoxGeometry(0.6, 1, 0.6)` at `(0.8, 2, 0)`, rotated -0.3 rad Z
- Head: `BoxGeometry(0.8, 0.8, 0.7)` at `(1.3, 2.6, 0)`
- Snout: `BoxGeometry(0.5, 0.4, 0.5)` at `(1.7, 2.4, 0)`
- Horn: `ConeGeometry(0.15, 0.8, 4)` at `(1.5, 3.3, 0)`, gold (`0xffd700`), metallic emissive
- Ears: `ConeGeometry(0.15, 0.4, 3)` left at `(1.2, 3.1, -0.25)`, right at `(1.2, 3.1, 0.25)`
- Eyes: `SphereGeometry(0.1, 8, 8)` black, left `(1.6, 2.7, -0.25)`, right `(1.6, 2.7, 0.25)`
- Legs: 4× `BoxGeometry(0.3, 1.2, 0.3)`, light pink (`0xffb6c1`), at front/back left/right
- Tail: 3 segments, `BoxGeometry(0.2, 0.6, 0.2)`, hot pink (`0xff69b4`), named `tail0/tail1/tail2`
- Mane: 4 segments, `BoxGeometry(0.3, 0.5, 0.2)`, colors: deep pink/purple/teal/gold

**Particle system:**
- 100 particles with vertex colors (gold/pink/purple), `AdditiveBlending`, opacity 0.8
- Positioned at `(1.5, 3.3, 0)` (near horn tip)

```typescript
import * as THREE from 'three';
import { ProceduralUnicornGenerator2 } from 'unicorn-3d-renderer/src/models/ProceduralUnicornGenerator2';

const scene = new THREE.Scene();
const generator = new ProceduralUnicornGenerator2(scene);
// Unicorn is now in scene
```

### Animation

```typescript { .api }
/**
 * Update all animations. Call once per frame with elapsed time.
 * @param deltaTime - Time elapsed since last frame in seconds
 */
animate(deltaTime: number): void;
```

**Animations applied per frame:**
- **Body bobbing**: `unicornGroup.position.y = Math.sin(time * 2) * 0.1`
- **Tail sway**: each tail segment `rotation.z = 0.3 + i * 0.2 + Math.sin(time * 3 + i) * 0.2`
- **Particles**: 100 particles rise upward, loop back at y=1.5; spiral motion: `x = cos(time*2+i)*0.3`, `z = sin(time*2+i)*0.3`; particle group rotates: `rotation.y = time * 0.5`

```typescript
// In render loop
const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  generator.animate(clock.getDelta());
  renderer.render(scene, camera);
}
animate();
```

### Scene Object Access

```typescript { .api }
/**
 * Get the THREE.Group containing all unicorn meshes.
 * Useful for applying transforms or raycasting.
 * @returns The unicorn group
 */
getGroup(): THREE.Group;
```

### Color Customization

All color methods accept any CSS color string accepted by `THREE.Color.set()`.

```typescript { .api }
/**
 * Update the unicorn body material color.
 * Affects: torso, neck, head, snout, ears (shared bodyMaterial).
 * @param color - CSS color string (hex, rgb, or named)
 */
setBodyColor(color: string): void;

/**
 * Update all 4 mane segment colors simultaneously.
 * @param color - CSS color string
 */
setManeColor(color: string): void;

/**
 * Update horn color and emissive color.
 * Sets emissiveIntensity to 0.3 after update.
 * @param color - CSS color string
 */
setHornColor(color: string): void;

/**
 * Update tail material color.
 * @param color - CSS color string
 */
setTailColor(color: string): void;
```

### Cleanup

```typescript { .api }
/**
 * Remove the unicorn group and particle system from the scene.
 * Dispose all geometries and materials.
 * Call when done to prevent memory leaks.
 */
dispose(): void;
```

## Standalone Usage Example

```typescript
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { ProceduralUnicornGenerator2 } from 'unicorn-3d-renderer/src/models/ProceduralUnicornGenerator2';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);

const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(6, 4, 6);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// Create unicorn
const generator = new ProceduralUnicornGenerator2(scene);

// Customize colors
generator.setBodyColor('#ffe4e1');
generator.setHornColor('#ffd700');

const controls = new OrbitControls(camera, renderer.domElement);
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  generator.animate(clock.getDelta());
  controls.update();
  renderer.render(scene, camera);
}
animate();

// Cleanup
window.addEventListener('beforeunload', () => {
  generator.dispose();
  renderer.dispose();
});
```
