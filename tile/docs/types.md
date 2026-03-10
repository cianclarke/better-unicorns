# Types & Error Handling

Complete type definitions, interfaces, enums, and error classes for unicorn-3d-renderer.

## Import

```typescript
import type {
  UnicornRendererConfig,
  ColorConfig,
  ControlsConfig,
  RenderConfig,
  QualitySettings,
  PerformanceSettings,
  RendererEvent,
  EventType,
  UnicornModelParts,
  Pose
} from 'unicorn-3d-renderer/src/types';

import { ErrorCode, RendererError } from 'unicorn-3d-renderer/src/types';
```

## Configuration Interfaces

```typescript { .api }
/** Configuration for the high-level renderer setup (used with UnicornRendererConfig) */
interface UnicornRendererConfig {
  /** HTMLElement to render into */
  container: HTMLElement;
  /** Optional URL to a glTF/GLB model file */
  modelUrl?: string;
  /** Initial colors for unicorn parts */
  initialColors?: ColorConfig;
  /** Enable shadow rendering (default behavior depends on implementation) */
  enableShadows?: boolean;
  /** Enable automatic camera orbit rotation */
  autoRotate?: boolean;
  /** Quality preset: 'low' | 'medium' | 'high' | 'auto' */
  qualityPreset?: 'low' | 'medium' | 'high' | 'auto';
}

/** Color configuration for unicorn model parts */
interface ColorConfig {
  /** CSS color string for body (torso, neck, head, legs) */
  body?: string;
  /** CSS color string for mane */
  mane?: string;
  /** CSS color string for horn */
  horn?: string;
}

/** Configuration for OrbitControls */
interface ControlsConfig {
  enableZoom: boolean;
  enableRotate: boolean;
  enablePan: boolean;
  autoRotate: boolean;
  dampingFactor: number;
}

/** Full rendering configuration (used with SceneManager-based setup) */
interface RenderConfig {
  container: HTMLElement;
  width?: number;
  height?: number;
  backgroundColor?: string;
  /** Required URL for glTF model */
  modelUrl: string;
  initialColors: ColorConfig;
  quality: QualitySettings;
  controls: ControlsConfig;
}
```

## Quality & Performance Settings

```typescript { .api }
/** Rendering quality settings used by QualityManager and PerformanceMonitor */
interface QualitySettings {
  /** Shadow map texture size in pixels (e.g., 1024, 2048, 4096) */
  shadowMapSize: number;
  /** Enable antialiasing */
  antialias: boolean;
  /** Device pixel ratio multiplier */
  pixelRatio: number;
  /** Maximum number of active lights */
  maxLights: number;
}

/** Performance monitoring configuration */
interface PerformanceSettings {
  /** Target frames per second */
  targetFPS: number;
  /** How often to sample performance in milliseconds */
  monitorInterval: number;
}
```

## Model Types

```typescript { .api }
/** References to the key mesh parts of a unicorn model */
interface UnicornModelParts {
  /** The main body mesh (matched by mesh name containing 'body') */
  body: THREE.Mesh;
  /** The mane mesh (matched by mesh name containing 'mane') */
  mane: THREE.Mesh;
  /** The horn mesh (matched by mesh name containing 'horn') */
  horn: THREE.Mesh;
  /** Optional skeleton for animated models */
  skeleton?: THREE.Skeleton;
}

/** A named pose definition for the PoseController */
interface Pose {
  /** Human-readable pose name */
  name: string;
  /** Map of bone name → quaternion rotation */
  rotations: Map<string, THREE.Quaternion>;
  /** Optional map of bone name → position offset */
  positions?: Map<string, THREE.Vector3>;
}
```

**Built-in pose bone names** (used in `PoseController.STANDING`, `REARING`, `GALLOPING`):
- `'leg_front_left'`
- `'leg_front_right'`
- `'leg_back_left'`
- `'leg_back_right'`
- `'head'`
- `'body'`

## Events

```typescript { .api }
/** Event payload emitted by the renderer */
interface RendererEvent {
  type: EventType;
  /** Unix timestamp in milliseconds */
  timestamp: number;
  /** Optional event-specific data */
  data?: any;
}

/** All possible renderer event types */
type EventType =
  | 'initialized'        // Renderer setup complete
  | 'modelLoaded'        // 3D model finished loading
  | 'colorChanged'       // A part color was updated
  | 'poseChanged'        // Pose transition completed
  | 'cameraChanged'      // Camera position changed
  | 'performanceWarning' // FPS below target threshold
  | 'error';             // An error occurred
```

## Error Handling

```typescript { .api }
/** Error codes for categorizing renderer errors */
enum ErrorCode {
  WEBGL_NOT_SUPPORTED = 'WEBGL_NOT_SUPPORTED',
  MODEL_LOAD_FAILED = 'MODEL_LOAD_FAILED',
  INVALID_CONFIGURATION = 'INVALID_CONFIGURATION',
  RENDER_FAILED = 'RENDER_FAILED',
  ANIMATION_ERROR = 'ANIMATION_ERROR'
}

/** Typed error class for renderer failures */
class RendererError extends Error {
  /** Error category code */
  code: ErrorCode;
  /** Whether the error can be recovered from (e.g., retry possible) */
  recoverable: boolean;

  /**
   * @param message - Human-readable error description
   * @param code - ErrorCode category
   * @param recoverable - Whether recovery is possible (default: false)
   */
  constructor(message: string, code: ErrorCode, recoverable?: boolean);
}
```

**When `RendererError` is thrown:**
- `ModelLoader.parseModelParts()` → `MODEL_LOAD_FAILED` if `body`, `mane`, or `horn` mesh not found
- `ModelLoader.loadWithRetry()` (internal) → `MODEL_LOAD_FAILED` after all retries exhausted

**Note**: `loadModel()` catches errors internally and falls back to procedural model; it does **not** throw `RendererError`. Only `parseModelParts()` throws.

### Error Handling Example

```typescript
import { ModelLoader } from 'unicorn-3d-renderer/src/models/ModelLoader';
import { RendererError, ErrorCode } from 'unicorn-3d-renderer/src/types';

const loader = new ModelLoader();

// loadModel never throws — falls back to procedural on failure
const model = await loader.loadModel('/models/unicorn.glb');

// parseModelParts may throw
try {
  const parts = loader.parseModelParts(model);
} catch (error) {
  if (error instanceof RendererError) {
    console.error(`[${error.code}] ${error.message}`);
    console.log('Recoverable:', error.recoverable); // false for MODEL_LOAD_FAILED

    if (error.code === ErrorCode.MODEL_LOAD_FAILED) {
      // Model doesn't have properly named meshes
      // Use procedural generator instead
    }
  }
}
```
