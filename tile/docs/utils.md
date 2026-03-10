# Performance & Device Utilities

Tools for monitoring rendering performance, managing quality presets, and detecting device capabilities.

## Import

```typescript
import { PerformanceMonitor, QualityManager, DeviceDetector } from 'unicorn-3d-renderer/src/utils';
// Or individually:
import { PerformanceMonitor } from 'unicorn-3d-renderer/src/utils/PerformanceMonitor';
import { QualityManager } from 'unicorn-3d-renderer/src/utils/QualityManager';
import { DeviceDetector } from 'unicorn-3d-renderer/src/utils/DeviceDetector';
```

---

## PerformanceMonitor

Tracks frame rate using a 60-frame rolling average. Provides quality recommendations based on current FPS.

### Constructor

```typescript { .api }
/**
 * Creates a monitor with a 60-frame rolling window and 30 FPS target.
 * Initial FPS assumed to be 60.
 */
constructor()
```

### Methods

```typescript { .api }
/**
 * Record a new frame. Must be called once per frame in the render loop.
 * Calculates instantaneous FPS and updates the rolling 60-frame average.
 */
update(): void;

/**
 * Get the rolling average FPS over the last 60 frames.
 * @returns FPS rounded to the nearest integer
 */
getFPS(): number;

/**
 * Get recommended quality settings based on current FPS.
 * - FPS >= 55: HIGH (shadowMapSize 4096, antialias, pixelRatio device×2, maxLights 3)
 * - FPS >= 40: MEDIUM (shadowMapSize 2048, antialias, pixelRatio device×1.5, maxLights 3)
 * - FPS < 40:  LOW (shadowMapSize 1024, no antialias, pixelRatio 1, maxLights 2)
 * @returns QualitySettings object
 */
getRecommendedQuality(): QualitySettings;

/**
 * Check if quality should be reduced.
 * Returns false until 30 frames have been sampled (to avoid premature reduction).
 * @returns true if rolling average FPS < 30
 */
shouldReduceQuality(): boolean;

/**
 * Reset all collected frame data. FPS resets to 60.
 */
reset(): void;

/**
 * Get total number of frames recorded since last reset.
 * @returns Frame count
 */
getFrameCount(): number;
```

### Usage Example

```typescript
import { PerformanceMonitor } from 'unicorn-3d-renderer/src/utils/PerformanceMonitor';
import { QualityManager } from 'unicorn-3d-renderer/src/utils/QualityManager';

const monitor = new PerformanceMonitor();
let currentQuality = QualityManager.HIGH;

function renderLoop() {
  requestAnimationFrame(renderLoop);

  monitor.update();

  // Check every 60 frames
  if (monitor.getFrameCount() % 60 === 0) {
    console.log(`FPS: ${monitor.getFPS()}`);

    if (monitor.shouldReduceQuality()) {
      currentQuality = QualityManager.getNextLowerQuality(currentQuality);
      console.log('Reducing quality:', currentQuality);
    }
  }

  renderer.render(scene, camera);
}
```

---

## QualityManager

All-static class providing predefined quality presets and utility methods for quality level management. No instantiation required.

### Static Properties

```typescript { .api }
/** Low quality preset — optimized for performance on low-end devices */
static readonly LOW: QualitySettings;   // shadowMapSize:1024, antialias:false, pixelRatio:1, maxLights:2

/** Medium quality preset — balanced quality and performance */
static readonly MEDIUM: QualitySettings; // shadowMapSize:2048, antialias:true, pixelRatio:device×1.5, maxLights:3

/** High quality preset — maximum visual quality */
static readonly HIGH: QualitySettings;  // shadowMapSize:4096, antialias:true, pixelRatio:device×2, maxLights:3
```

### Static Methods

```typescript { .api }
/**
 * Get a quality preset by name string.
 * Returns MEDIUM for unknown preset names.
 * @param preset - 'low' | 'medium' | 'high'
 * @returns A copy of the corresponding QualitySettings
 */
static getPreset(preset: 'low' | 'medium' | 'high'): QualitySettings;

/**
 * Detect the appropriate quality based on device type and hardware.
 * - Mobile, high-DPI + good memory: MEDIUM
 * - Mobile, otherwise: LOW
 * - Desktop, good memory (deviceMemory >= 4GB or unavailable): HIGH
 * - Desktop, limited memory: MEDIUM
 * @returns QualitySettings appropriate for current device
 */
static getAutoQuality(): QualitySettings;

/**
 * Compare two quality settings using shadowMapSize as heuristic.
 * @param current - Current QualitySettings
 * @param target - Target QualitySettings to compare
 * @returns true if target has lower quality (smaller shadowMapSize) than current
 */
static isLowerQuality(current: QualitySettings, target: QualitySettings): boolean;

/**
 * Get the next lower quality preset from current settings.
 * HIGH → MEDIUM, MEDIUM → LOW, LOW → LOW (no change).
 * Uses shadowMapSize >= 4096 as HIGH threshold, >= 2048 as MEDIUM threshold.
 * @param current - Current QualitySettings
 * @returns Lower quality settings (copied, not reference)
 */
static getNextLowerQuality(current: QualitySettings): QualitySettings;

/**
 * Get the next higher quality preset from current settings.
 * LOW → MEDIUM, MEDIUM → HIGH, HIGH → HIGH (no change).
 * Uses shadowMapSize <= 1024 as LOW threshold, <= 2048 as MEDIUM threshold.
 * @param current - Current QualitySettings
 * @returns Higher quality settings (copied, not reference)
 */
static getNextHigherQuality(current: QualitySettings): QualitySettings;
```

### Usage Example

```typescript
import { QualityManager } from 'unicorn-3d-renderer/src/utils/QualityManager';
import type { QualitySettings } from 'unicorn-3d-renderer/src/types';

// Auto-detect for current device
const quality = QualityManager.getAutoQuality();

// Apply to renderer
renderer.setPixelRatio(quality.pixelRatio);
renderer.shadowMap.enabled = quality.shadowMapSize > 0;

// Step down quality
let current = QualityManager.HIGH;
current = QualityManager.getNextLowerQuality(current); // → MEDIUM
current = QualityManager.getNextLowerQuality(current); // → LOW
current = QualityManager.getNextLowerQuality(current); // → LOW (no change)

// Compare
console.log(QualityManager.isLowerQuality(QualityManager.HIGH, QualityManager.LOW)); // true
```

---

## DeviceDetector

All-static class for detecting WebGL support, device type, and hardware capabilities. Results are cached after first call. Browser-only — requires DOM access.

### Static Methods

```typescript { .api }
/**
 * Check if WebGL 1.0 is available.
 * Result is cached after first call.
 * @returns true if WebGL context can be created
 */
static checkWebGL(): boolean;

/**
 * Check if WebGL 2.0 is available.
 * Result is cached after first call.
 * @returns true if WebGL2 context can be created
 */
static checkWebGL2(): boolean;

/**
 * Query GPU maximum texture size.
 * Result is cached after first call. Returns 2048 as safe fallback on error.
 * @returns Maximum texture dimension in pixels
 */
static getMaxTextureSize(): number;

/**
 * Detect if running on a mobile device.
 * Uses user agent regex + screen width <= 768 with touch support heuristic.
 * Result is cached after first call.
 * @returns true if likely a mobile device
 */
static isMobile(): boolean;

/**
 * Check if touch input is supported.
 * Checks ontouchstart, navigator.maxTouchPoints, navigator.msMaxTouchPoints.
 * Result is cached after first call.
 * @returns true if touch events are available
 */
static supportsTouch(): boolean;

/**
 * Check if OES_texture_float WebGL extension is available.
 * Not cached. Useful for advanced rendering techniques.
 * @returns true if float textures are supported
 */
static supportsFloatTextures(): boolean;

/**
 * Get the device pixel ratio, capped at a maximum.
 * @param maxRatio - Cap value (default: 2)
 * @returns min(window.devicePixelRatio, maxRatio), or 1 if devicePixelRatio unavailable
 */
static getPixelRatio(maxRatio?: number): number;

/**
 * Determine recommended quality preset based on device capabilities.
 * - Mobile: 'low'
 * - Desktop + WebGL2 + maxTexture >= 8192: 'high'
 * - Desktop + maxTexture >= 4096: 'medium'
 * - Otherwise: 'low'
 * @returns 'low' | 'medium' | 'high'
 */
static getRecommendedQualityPreset(): 'low' | 'medium' | 'high';

/**
 * Get a comprehensive summary of all detected device capabilities.
 * @returns DeviceCapabilities object (see type below)
 */
static getCapabilities(): DeviceCapabilities;

/**
 * Reset all cached detection results.
 * Next call to any detection method re-runs the detection.
 * Useful for testing or simulating capability changes.
 */
static reset(): void;
```

```typescript { .api }
interface DeviceCapabilities {
  webgl: boolean;
  webgl2: boolean;
  maxTextureSize: number;
  isMobile: boolean;
  supportsTouch: boolean;
  supportsFloatTextures: boolean;
  pixelRatio: number;
  recommendedQuality: 'low' | 'medium' | 'high';
  userAgent: string;
  screenSize: { width: number; height: number };
}
```

### Usage Example

```typescript
import { DeviceDetector } from 'unicorn-3d-renderer/src/utils/DeviceDetector';
import { QualityManager } from 'unicorn-3d-renderer/src/utils/QualityManager';

// Check WebGL support before initializing renderer
if (!DeviceDetector.checkWebGL()) {
  alert('WebGL is not supported in your browser.');
  process.exit(1);
}

// Get all capabilities for debugging
const caps = DeviceDetector.getCapabilities();
console.log('Device capabilities:', caps);
// { webgl: true, webgl2: true, maxTextureSize: 16384, isMobile: false, ... }

// Use recommended quality
const preset = DeviceDetector.getRecommendedQualityPreset();
const quality = QualityManager.getPreset(preset);

// Get capped pixel ratio
renderer.setPixelRatio(DeviceDetector.getPixelRatio(2));
```
