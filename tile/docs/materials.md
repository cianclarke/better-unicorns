# Materials

PBR material creation and animated color management for unicorn model parts.

## Import

```typescript
import { MaterialFactory, ColorController } from 'unicorn-3d-renderer/src/materials';
// Or individually:
import { MaterialFactory } from 'unicorn-3d-renderer/src/materials/MaterialFactory';
import { ColorController } from 'unicorn-3d-renderer/src/materials/ColorController';
```

## MaterialFactory

Creates pre-configured `THREE.MeshStandardMaterial` instances for each unicorn part with appropriate PBR values.

### Constructor

```typescript { .api }
constructor()
```

### Methods

```typescript { .api }
/**
 * Create a PBR material for the unicorn body.
 * Properties: roughness 0.7, metalness 0 (matte appearance)
 * @param color - Color in hex string format (e.g., '#ffd1dc')
 * @returns Configured MeshStandardMaterial
 */
createBodyMaterial(color: string): THREE.MeshStandardMaterial;

/**
 * Create a PBR material for the unicorn mane.
 * Properties: roughness 0.9, metalness 0 (very matte, soft appearance)
 * @param color - Color in hex string format (e.g., '#ff69b4')
 * @returns Configured MeshStandardMaterial
 */
createManeMaterial(color: string): THREE.MeshStandardMaterial;

/**
 * Create a PBR material for the unicorn horn.
 * Properties: roughness 0.2, metalness 0.8 (shiny metallic appearance)
 * @param color - Color in hex string format (e.g., '#ffd700')
 * @returns Configured MeshStandardMaterial
 */
createHornMaterial(color: string): THREE.MeshStandardMaterial;

/**
 * Apply body, mane, and horn materials to model part meshes.
 * Defaults: body='#ffffff', mane='#ff69b4', horn='#ffd700'
 * @param parts - Object containing body, mane, and horn THREE.Mesh references
 * @param colors - Optional color overrides for each part
 */
applyMaterials(
  parts: { body: THREE.Mesh; mane: THREE.Mesh; horn: THREE.Mesh },
  colors: { body?: string; mane?: string; horn?: string }
): void;
```

**Material properties summary:**

| Part | roughness | metalness |
|------|-----------|-----------|
| body | 0.7       | 0.0       |
| mane | 0.9       | 0.0       |
| horn | 0.2       | 0.8       |

### Usage Example

```typescript
import * as THREE from 'three';
import { MaterialFactory } from 'unicorn-3d-renderer/src/materials/MaterialFactory';

const factory = new MaterialFactory();

// Create individual materials
const bodyMat = factory.createBodyMaterial('#ffe4e1');
const maneMat = factory.createManeMaterial('#9370db');
const hornMat = factory.createHornMaterial('#ffd700');

// Apply to meshes
const bodyMesh = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), bodyMat);

// Or apply all at once
const parts = { body: bodyMesh, mane: maneMesh, horn: hornMesh };
factory.applyMaterials(parts, {
  body: '#ffd1dc',
  mane: '#ff1493',
  horn: '#ffd700'
});
```

---

## ColorController

Manages `THREE.MeshStandardMaterial` colors with support for instant updates and smooth animated transitions using `requestAnimationFrame`.

### Constructor

```typescript { .api }
constructor()
```

### Methods

```typescript { .api }
/**
 * Register a material for management by part name.
 * @param partName - Identifier key (e.g., 'body', 'mane', 'horn')
 * @param material - The MeshStandardMaterial to manage
 */
registerMaterial(partName: string, material: THREE.MeshStandardMaterial): void;

/**
 * Update a material color instantly. Cancels any active transition for this part.
 * Warns to console if partName not registered.
 * @param partName - The registered part name
 * @param color - CSS color string (hex, rgb, or named)
 */
updateColor(partName: string, color: string): void;

/**
 * Animate a smooth color transition using linear interpolation.
 * Cancels any existing transition for the part before starting.
 * @param partName - The registered part name
 * @param targetColor - Target CSS color string
 * @param duration - Transition duration in milliseconds (default: 100)
 * @returns Promise that resolves when transition completes
 * @throws {Error} if partName is not registered
 */
animateColorTransition(
  partName: string,
  targetColor: string,
  duration?: number
): Promise<void>;

/**
 * Get the current color of a registered material.
 * @param partName - The registered part name
 * @returns Cloned THREE.Color or undefined if not registered
 */
getColor(partName: string): THREE.Color | undefined;

/**
 * Cancel all active color transitions immediately.
 * Materials will remain at their current interpolated colors.
 * Note: Pending Promises from animateColorTransition() are NOT resolved or rejected
 * when cancelled. Do not await a transition Promise if it may be cancelled.
 */
cancelAllTransitions(): void;

/**
 * Cancel all transitions and clear all registered materials.
 */
dispose(): void;
```

### Usage Example

```typescript
import * as THREE from 'three';
import { ColorController } from 'unicorn-3d-renderer/src/materials/ColorController';

const controller = new ColorController();

// Register materials
const bodyMat = new THREE.MeshStandardMaterial({ color: '#ffd1dc' });
const maneMat = new THREE.MeshStandardMaterial({ color: '#ff69b4' });
controller.registerMaterial('body', bodyMat);
controller.registerMaterial('mane', maneMat);

// Instant color change
controller.updateColor('body', '#ff0000');

// Animated transition (500ms)
await controller.animateColorTransition('mane', '#9370db', 500);

// Get current color
const currentColor = controller.getColor('body');
console.log(currentColor?.getHexString()); // 'ff0000'

// Cancel all ongoing animations
controller.cancelAllTransitions();

// Cleanup
controller.dispose();
```
