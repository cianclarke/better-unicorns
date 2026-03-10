# Models

Model loading with glTF/Draco support, pose management, and the legacy procedural unicorn generator.

## Import

```typescript
import { ModelLoader, PoseController, ProceduralUnicornGenerator } from 'unicorn-3d-renderer/src/models';
// Or individually:
import { ModelLoader } from 'unicorn-3d-renderer/src/models/ModelLoader';
import { PoseController } from 'unicorn-3d-renderer/src/models/PoseController';
import { ProceduralUnicornGenerator } from 'unicorn-3d-renderer/src/models/ProceduralUnicornGenerator';
```

> **Note**: `models/index.ts` also exports `UnicornModel` but the corresponding source file does not exist in the repository. Do not import `UnicornModel`. The `UnicornModel` type is referenced by `RenderLoop.setUnicornModel()` and is expected to expose an `update(deltaTime: number): void` method, but its full implementation is unavailable.

---

## ModelLoader

Loads glTF models with optional Draco compression. Falls back to `ProceduralUnicornGenerator` if no URL is provided or if loading fails after retries.

### Constructor

```typescript { .api }
/**
 * Sets up GLTFLoader with DRACOLoader using the Google CDN decoder
 * (https://www.gstatic.com/draco/versioned/decoders/1.5.6/).
 * Preloads the Draco decoder on construction — this triggers a real network request
 * to Google CDN at instantiation time.
 * maxRetries: 1 (2 total attempts); retries wait 1 second between attempts.
 * Browser-only: requires a real browser environment for URL-based loading.
 */
constructor()
```

### Methods

```typescript { .api }
/**
 * Load a glTF model from a URL, with automatic procedural fallback.
 * - If url is omitted or undefined: generates procedural unicorn immediately
 * - If loading fails after all retries: falls back to procedural unicorn (no throw)
 * @param url - Optional path to .glb/.gltf file
 * @returns Promise resolving to THREE.Group containing the model
 */
loadModel(url?: string): Promise<THREE.Group>;

/**
 * Extract named mesh parts from a loaded model group.
 * Traverses the group and matches meshes by name (case-insensitive substring):
 *   - 'body' → parts.body
 *   - 'mane' → parts.mane
 *   - 'horn' → parts.horn
 * Also detects skeleton from SkinnedMesh children.
 * @param model - The loaded THREE.Group (from loadModel)
 * @returns UnicornModelParts with body, mane, horn mesh references
 * @throws {RendererError} code=MODEL_LOAD_FAILED if body/mane/horn not found by name
 */
parseModelParts(model: THREE.Group): UnicornModelParts;

/**
 * Dispose the Draco decoder and release resources.
 */
dispose(): void;
```

**glTF model naming requirements** (for `parseModelParts`):
- Mesh containing "body" in its name → body part
- Mesh containing "mane" in its name → mane part
- Mesh containing "horn" in its name → horn part

### Usage Example

```typescript
import * as THREE from 'three';
import { ModelLoader } from 'unicorn-3d-renderer/src/models/ModelLoader';
import { RendererError, ErrorCode } from 'unicorn-3d-renderer/src/types';

const loader = new ModelLoader();

// Load with URL (falls back to procedural on failure)
const model = await loader.loadModel('/models/unicorn.glb');
scene.add(model);

// Parse parts for material assignment
try {
  const parts = loader.parseModelParts(model);
  console.log('Body mesh:', parts.body.name);
  console.log('Mane mesh:', parts.mane.name);
  console.log('Horn mesh:', parts.horn.name);
  if (parts.skeleton) console.log('Has skeleton animations');
} catch (e) {
  if (e instanceof RendererError && e.code === ErrorCode.MODEL_LOAD_FAILED) {
    console.error('Missing required mesh parts:', e.message);
  }
}

// Load without URL (always gets procedural model)
const proceduralModel = await loader.loadModel();

// Cleanup
loader.dispose();
```

---

## PoseController

Manages predefined unicorn poses with smooth quaternion-interpolated transitions. Built-in poses: `standing`, `rearing`, `galloping`.

### Static Poses

```typescript { .api }
// Pre-defined poses with bone rotations for leg_front_left, leg_front_right,
// leg_back_left, leg_back_right, head, body bones.
static readonly STANDING: Pose;   // All bones at identity rotation; body at (0,0,0)
static readonly REARING: Pose;    // Front legs raised, body tilted back; body at (0,1.5,-0.5)
static readonly GALLOPING: Pose;  // Alternating leg positions; body at (0,0.3,0.5)
```

### Constructor

```typescript { .api }
/**
 * Registers STANDING, REARING, GALLOPING poses.
 * Sets initial pose to 'standing'.
 */
constructor()
```

### Methods

```typescript { .api }
/**
 * Register a custom pose.
 * @param name - Unique pose name (stored lowercase)
 * @param pose - Pose definition with bone rotations and optional positions
 */
registerPose(name: string, pose: Pose): void;

/**
 * Get the name of the current pose.
 * @returns Current pose name (lowercase)
 */
getCurrentPose(): string;

/**
 * Get names of all registered poses.
 * @returns Array of pose name strings
 */
getAvailablePoses(): string[];

/**
 * Get a pose definition by name (case-insensitive).
 * @param name - Pose name to retrieve
 * @returns Pose object or undefined if not found
 */
getPose(name: string): Pose | undefined;

/**
 * Begin a smooth transition to a target pose.
 * Uses ease-in-out cubic interpolation with quaternion slerp.
 * @param name - Target pose name (case-insensitive)
 * @param duration - Transition duration in seconds (default: 1.0)
 * @returns Promise resolving when transition completes
 * @throws Rejects with Error if pose name not found
 */
transitionToPose(name: string, duration?: number): Promise<void>;

/**
 * Update the active pose transition. Must be called each frame while transitioning.
 * No-op when not transitioning.
 * @param deltaTime - Time elapsed since last call in seconds
 * @param applyCallback - Called for each bone with interpolated rotation and position.
 *                        Use to apply transforms to actual scene bones/objects.
 */
update(
  deltaTime: number,
  applyCallback: (boneName: string, rotation: THREE.Quaternion, position?: THREE.Vector3) => void
): void;

/**
 * Check whether a pose transition is currently in progress.
 * @returns true if transitioning
 */
isInTransition(): boolean;

/**
 * Immediately cancel any active pose transition.
 * The completion promise resolves immediately.
 */
cancelTransition(): void;
```

**Bone names used in built-in poses:**
- `'leg_front_left'`
- `'leg_front_right'`
- `'leg_back_left'`
- `'leg_back_right'`
- `'head'`
- `'body'`

### Usage Example

```typescript
import * as THREE from 'three';
import { PoseController } from 'unicorn-3d-renderer/src/models/PoseController';
import type { Pose } from 'unicorn-3d-renderer/src/types';

const poseController = new PoseController();

// List available poses
console.log(poseController.getAvailablePoses()); // ['standing', 'rearing', 'galloping']

// Transition to rearing pose over 2 seconds
await poseController.transitionToPose('rearing', 2.0);

// Register a custom pose
const customPose: Pose = {
  name: 'bowing',
  rotations: new Map([
    ['head', new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 4, 0, 0))],
    ['body', new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 8, 0, 0))]
  ])
};
poseController.registerPose('bowing', customPose);
await poseController.transitionToPose('bowing');

// Update in render loop with actual bone objects
const boneMap = new Map<string, THREE.Bone>(); // populate from your skeleton

function animate(deltaTime: number) {
  poseController.update(deltaTime, (boneName, rotation, position) => {
    const bone = boneMap.get(boneName);
    if (bone) {
      bone.quaternion.copy(rotation);
      if (position) bone.position.copy(position);
    }
  });
}
```

---

## ProceduralUnicornGenerator

The original (legacy) procedural unicorn generator. Used internally by `ModelLoader` as fallback. Generates a unicorn group with named meshes (`Body`, `Mane`, `Horn`) compatible with `ModelLoader.parseModelParts()`.

### Constructor

```typescript { .api }
/**
 * Creates default materials:
 *   body: #fef7ff (near-white), roughness 0.7
 *   mane: #792cb8 (purple), roughness 0.9
 *   horn: #fc9cff (pink-purple), roughness 0.2, metalness 0.8
 *   eye: #242c38 (near-black), roughness 0.5
 */
constructor()
```

### Methods

```typescript { .api }
/**
 * Generate a complete unicorn model group.
 * Creates: body+legs, head+neck+ears+eyes+horn, flowing tail.
 * Adds named meshes Body, Mane, Horn for MaterialFactory compatibility.
 * Scale: 0.15× (to fit within 15-unit camera range).
 * Position: y=-0.5 (vertical centering).
 * @returns THREE.Group containing complete unicorn
 */
generate(): THREE.Group;
```

### Usage Example

```typescript
import * as THREE from 'three';
import { ProceduralUnicornGenerator } from 'unicorn-3d-renderer/src/models/ProceduralUnicornGenerator';

const generator = new ProceduralUnicornGenerator();
const unicornGroup = generator.generate();

scene.add(unicornGroup);

// The group contains named meshes parseable by ModelLoader.parseModelParts()
// unicornGroup has Body, Mane, Horn meshes for material assignment
```
