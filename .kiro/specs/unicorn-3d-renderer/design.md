# Design Document: 3D Unicorn Rendering Engine

## Overview

The 3D Unicorn Rendering Engine is a browser-based WebGL application built on Three.js that provides interactive visualization of customizable unicorn models. The system uses a modular, component-based architecture to separate concerns between rendering, model management, user interaction, and configuration.

The engine will be implemented as a standalone JavaScript/TypeScript module that can be embedded in any web page, providing a clean API for initialization, configuration, and control.

## Architecture

### High-Level Architecture

```mermaid
graph TD
    A[Web Page] --> B[UnicornRenderer API]
    B --> C[Scene Manager]
    B --> D[Model Manager]
    B --> E[Interaction Controller]
    
    C --> F[Three.js Scene]
    C --> G[Camera]
    C --> H[Lights]
    
    D --> I[Unicorn Model]
    D --> J[Material System]
    D --> K[Animation Controller]
    
    E --> L[Orbit Controls]
    E --> M[UI Event Handlers]
    
    F --> N[WebGL Renderer]
    I --> F
    G --> F
    H --> F
```

### Technology Stack

- **Core Framework**: Three.js (r158+) for WebGL abstraction
- **Language**: TypeScript for type safety and better developer experience
- **Build Tool**: Vite for fast development and optimized production builds
- **3D Model Format**: glTF 2.0 for efficient loading and PBR material support
- **Module System**: ES6 modules for clean imports and tree-shaking

### Directory Structure

```
src/
├── core/
│   ├── UnicornRenderer.ts       # Main API class
│   ├── SceneManager.ts          # Scene, camera, lights setup
│   └── RenderLoop.ts            # Animation frame management
├── models/
│   ├── UnicornModel.ts          # Unicorn model wrapper
│   ├── ModelLoader.ts           # glTF loading utilities
│   └── PoseController.ts        # Pose and animation management
├── materials/
│   ├── MaterialFactory.ts       # Material creation and management
│   └── ColorController.ts       # Dynamic color modification
├── controls/
│   ├── CameraController.ts      # Camera movement and constraints
│   └── InteractionManager.ts    # Mouse/touch event handling
├── utils/
│   ├── PerformanceMonitor.ts    # FPS tracking and quality adjustment
│   └── DeviceDetector.ts        # Capability detection
└── types/
    └── index.ts                 # TypeScript type definitions
```

## Components and Interfaces

### 1. UnicornRenderer (Main API)

The primary interface for consumers of the engine.

```typescript
interface UnicornRendererConfig {
  container: HTMLElement;
  modelUrl?: string;
  initialColors?: {
    body?: string;
    mane?: string;
    horn?: string;
  };
  enableShadows?: boolean;
  autoRotate?: boolean;
  qualityPreset?: 'low' | 'medium' | 'high' | 'auto';
}

class UnicornRenderer {
  constructor(config: UnicornRendererConfig);
  
  // Lifecycle
  init(): Promise<void>;
  dispose(): void;
  
  // Color customization
  setBodyColor(color: string): void;
  setManeColor(color: string): void;
  setHornColor(color: string): void;
  
  // Pose control
  setPose(poseName: string): Promise<void>;
  getPoses(): string[];
  
  // Camera control
  resetCamera(): void;
  setCameraPosition(x: number, y: number, z: number): void;
  
  // Events
  on(event: string, callback: Function): void;
  off(event: string, callback: Function): void;
}
```

### 2. SceneManager

Manages the Three.js scene, camera, and lighting setup.

```typescript
class SceneManager {
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private lights: Map<string, THREE.Light>;
  
  constructor(container: HTMLElement);
  
  setupScene(): void;
  setupCamera(aspect: number): void;
  setupLights(): void;
  setupRenderer(): void;
  
  addToScene(object: THREE.Object3D): void;
  removeFromScene(object: THREE.Object3D): void;
  
  resize(width: number, height: number): void;
  render(): void;
  
  getScene(): THREE.Scene;
  getCamera(): THREE.Camera;
  getRenderer(): THREE.WebGLRenderer;
}
```

**Lighting Configuration:**
- Key Light: Directional light (white, intensity 1.5) positioned at (5, 10, 5)
- Fill Light: Ambient light (white, intensity 0.4) for overall illumination
- Rim Light: Point light (slight blue tint, intensity 0.8) positioned at (-5, 5, -5)
- Shadow casting enabled on directional light with 2048x2048 shadow map

### 3. ModelManager

Handles loading and managing the unicorn 3D model.

```typescript
interface UnicornModelParts {
  body: THREE.Mesh;
  mane: THREE.Mesh;
  horn: THREE.Mesh;
  skeleton?: THREE.Skeleton;
}

class ModelLoader {
  loadModel(url: string): Promise<THREE.Group>;
  parseModelParts(model: THREE.Group): UnicornModelParts;
}

class UnicornModel {
  private parts: UnicornModelParts;
  private mixer?: THREE.AnimationMixer;
  
  constructor(modelGroup: THREE.Group);
  
  getParts(): UnicornModelParts;
  getRoot(): THREE.Group;
  
  update(deltaTime: number): void;
}
```

**Model Requirements:**
- glTF 2.0 format with embedded textures
- Named mesh parts: "Body", "Mane", "Horn" for easy identification
- Optional skeleton for pose animations
- Centered at origin with approximate height of 2 units
- Forward-facing along negative Z-axis

### 4. MaterialFactory & ColorController

Manages PBR materials and dynamic color changes.

```typescript
class MaterialFactory {
  createBodyMaterial(color: string): THREE.MeshStandardMaterial;
  createManeMaterial(color: string): THREE.MeshStandardMaterial;
  createHornMaterial(color: string): THREE.MeshStandardMaterial;
}

class ColorController {
  private materials: Map<string, THREE.Material>;
  
  updateColor(partName: string, color: string): void;
  animateColorTransition(partName: string, targetColor: string, duration: number): void;
}
```

**Material Properties:**
- Body: Standard material with slight roughness (0.7), no metalness
- Mane: Standard material with higher roughness (0.9) for soft appearance
- Horn: Standard material with metalness (0.8) and low roughness (0.2) for shiny effect

### 5. PoseController

Manages predefined poses and transitions.

```typescript
interface Pose {
  name: string;
  rotations: Map<string, THREE.Quaternion>;
  positions?: Map<string, THREE.Vector3>;
}

class PoseController {
  private poses: Map<string, Pose>;
  private currentPose: string;
  
  registerPose(name: string, pose: Pose): void;
  transitionToPose(name: string, duration: number): Promise<void>;
  getCurrentPose(): string;
  
  // Predefined poses
  static STANDING: Pose;
  static REARING: Pose;
  static GALLOPING: Pose;
}
```

**Predefined Poses:**
- Standing: Neutral pose with all legs on ground
- Rearing: Front legs raised, dramatic pose
- Galloping: Mid-stride running pose

### 6. CameraController

Wraps Three.js OrbitControls with custom constraints.

```typescript
class CameraController {
  private controls: OrbitControls;
  
  constructor(camera: THREE.Camera, domElement: HTMLElement);
  
  setupConstraints(): void;
  enableDamping(enabled: boolean): void;
  setAutoRotate(enabled: boolean): void;
  reset(): void;
  update(): void;
  
  dispose(): void;
}
```

**Camera Constraints:**
- Min distance: 3 units
- Max distance: 15 units
- Max polar angle: 85 degrees (prevent flip)
- Min polar angle: 10 degrees
- Damping factor: 0.08
- Auto-rotate speed: 0.5 (when enabled)

### 7. InteractionManager

Handles mouse and touch events for camera control.

```typescript
class InteractionManager {
  private domElement: HTMLElement;
  private eventHandlers: Map<string, Function>;
  
  constructor(domElement: HTMLElement);
  
  setupMouseEvents(): void;
  setupTouchEvents(): void;
  
  on(event: string, handler: Function): void;
  off(event: string, handler: Function): void;
  
  dispose(): void;
}
```

### 8. PerformanceMonitor

Tracks FPS and adjusts quality settings.

```typescript
interface QualitySettings {
  shadowMapSize: number;
  antialias: boolean;
  pixelRatio: number;
  maxLights: number;
}

class PerformanceMonitor {
  private frameCount: number;
  private lastTime: number;
  private currentFPS: number;
  
  update(): void;
  getFPS(): number;
  
  getRecommendedQuality(): QualitySettings;
  shouldReduceQuality(): boolean;
}
```

**Quality Presets:**
- Low: 1024 shadow map, no AA, pixel ratio 1, 2 lights
- Medium: 2048 shadow map, AA enabled, pixel ratio 1.5, 3 lights
- High: 4096 shadow map, AA enabled, pixel ratio 2, 3 lights
- Auto: Starts at high, reduces if FPS drops below 30

## Data Models

### Configuration Model

```typescript
interface RenderConfig {
  container: HTMLElement;
  width?: number;
  height?: number;
  backgroundColor?: string;
  modelUrl: string;
  initialColors: ColorConfig;
  quality: QualitySettings;
  controls: ControlsConfig;
}

interface ColorConfig {
  body: string;
  mane: string;
  horn: string;
}

interface ControlsConfig {
  enableZoom: boolean;
  enableRotate: boolean;
  enablePan: boolean;
  autoRotate: boolean;
  dampingFactor: number;
}
```

### Event Model

```typescript
interface RendererEvent {
  type: string;
  timestamp: number;
  data?: any;
}

// Event types
type EventType = 
  | 'initialized'
  | 'modelLoaded'
  | 'colorChanged'
  | 'poseChanged'
  | 'cameraChanged'
  | 'performanceWarning'
  | 'error';
```

## Error Handling

### Error Types

```typescript
class RendererError extends Error {
  code: string;
  recoverable: boolean;
}

// Error codes
enum ErrorCode {
  WEBGL_NOT_SUPPORTED = 'WEBGL_NOT_SUPPORTED',
  MODEL_LOAD_FAILED = 'MODEL_LOAD_FAILED',
  INVALID_CONFIGURATION = 'INVALID_CONFIGURATION',
  RENDER_FAILED = 'RENDER_FAILED',
  ANIMATION_ERROR = 'ANIMATION_ERROR'
}
```

### Error Handling Strategy

1. **WebGL Not Supported**: Display fallback message with browser upgrade suggestions
2. **Model Load Failed**: Retry once, then show error with option to reload
3. **Invalid Configuration**: Throw immediately with descriptive message
4. **Render Failed**: Log error, attempt to recover by resetting scene
5. **Animation Error**: Log warning, continue rendering without animation

### Graceful Degradation

- If shadows fail: Disable shadows and continue
- If high-quality textures fail: Fall back to solid colors
- If animations fail: Display static pose
- If performance is poor: Automatically reduce quality settings

## Testing Strategy

### Unit Tests

Focus on core logic and utilities:

- ColorController color conversion and validation
- PoseController pose interpolation calculations
- PerformanceMonitor FPS calculation accuracy
- MaterialFactory material property assignment
- DeviceDetector capability detection logic

### Integration Tests

Test component interactions:

- SceneManager + ModelManager: Model added to scene correctly
- CameraController + InteractionManager: Mouse events control camera
- UnicornRenderer API: Public methods work end-to-end
- ColorController + MaterialFactory: Color changes apply to materials
- PoseController + UnicornModel: Pose transitions animate smoothly

### Visual Regression Tests

Capture and compare rendered frames:

- Default scene renders correctly
- Each pose renders as expected
- Color changes apply visually
- Lighting produces correct shadows
- Camera angles render properly

### Performance Tests

Measure and validate performance requirements:

- Initial load time under 3 seconds
- Steady frame rate above 30 FPS
- Color change response under 100ms
- Pose transition completes within 1 second
- Memory usage remains stable over time


### Feature Detection

```typescript
class CompatibilityChecker {
  static checkWebGL(): boolean;
  static checkWebGL2(): boolean;
  static getMaxTextureSize(): number;
  static supportsFloatTextures(): boolean;
}
```


### Integration Example

```html
<!DOCTYPE html>
<html>
<head>
  <style>
    #unicorn-container {
      width: 100%;
      height: 600px;
    }
  </style>
</head>
<body>
  <div id="unicorn-container"></div>
  
  <script type="module">
    import { UnicornRenderer } from './unicorn-renderer.js';
    
    const renderer = new UnicornRenderer({
      container: document.getElementById('unicorn-container'),
      modelUrl: '/models/unicorn.glb',
      initialColors: {
        body: '#ffffff',
        mane: '#ff69b4',
        horn: '#ffd700'
      }
    });
    
    await renderer.init();
    
    // Add color pickers
    document.getElementById('body-color').addEventListener('change', (e) => {
      renderer.setBodyColor(e.target.value);
    });
  </script>
</body>
</html>
```

## Example of a GOOD unicorn in Three.js - feel free to borrow:
### JS:
```
const button = document.querySelector('[data-btn]')
const canvas = document.querySelector('.webgl')
const scene = new THREE.Scene()
scene.background = new THREE.Color(0x6c9de6)

// Helpers
const degreesToRadians = (degrees) => {
	return degrees * (Math.PI / 180)
}

const random = (min, max, float = false) => {
  const val = Math.random() * (max - min) + min

  if (float) {
    return val
  }

  return Math.floor(val)
}

// Params
const sizes = {
  width: window.innerWidth,
  height: window.innerHeight
}

const params = {
	rx: 0,
	ry: 0,
	rx: 0,
	headRotation: degreesToRadians(50),
	tailRotation: degreesToRadians(-15),
	tailColor: 0x792cb8
}

/**
 * Renderer
 */
const renderer = new THREE.WebGLRenderer({ canvas })

const render = (renderer) => {
	renderer.setSize(sizes.width, sizes.height)
	renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
	renderer.render(scene, camera)
}

// Camera
const camera = new THREE.PerspectiveCamera(75, sizes.width / sizes.height, 0.1, 1000)
camera.position.z = 60
scene.add(camera)

// Material
const material = new THREE.MeshLambertMaterial({ color: 0xffffff })

// Lighting
const lightAmbient = new THREE.AmbientLight(0x9eaeff, 0.62)
scene.add(lightAmbient)

const lightDirectional = new THREE.DirectionalLight(0xffffff, 0.55)
scene.add(lightDirectional)
lightDirectional.position.set(8, 10, 25)

// Shadow
const textureLoader = new THREE.TextureLoader()
const shadow = textureLoader.load('https://assets.codepen.io/85648/shadow-02.jpg')

const planeGeometry = new THREE.PlaneGeometry(150, 150)
const planeMaterial = new THREE.MeshBasicMaterial({
		color: 0x4580d9,
		transparent: true,
		alphaMap: shadow
})
const planeMesh = new THREE.Mesh(planeGeometry, planeMaterial)
scene.add(planeMesh)
planeMesh.rotation.x = degreesToRadians(-90)
planeMesh.position.y = -10.5


/* Animation */
const mainAnimation = gsap.to(params, {
	rx: degreesToRadians(360),
	ry: degreesToRadians(360),
	z: degreesToRadians(360),
	repeat: -1,
	duration: 20,
	ease: 'none'
})

const headAnimation = gsap.to(params, {
	headRotation: degreesToRadians(60),
	duration: 0.4,
	repeat: -1,
	yoyo: true,
})

const tailAnimation = gsap.to(params, {
	tailRotation: degreesToRadians(15),
	duration: 0.4,
	repeat: -1,
	yoyo: true,
})

const legRotations = [...Array(4)].map(() => { 
	return { r: degreesToRadians(30) } 
})

const legAnimations = []

legRotations.forEach((leg, index) => {
	const animation = gsap.to(leg, {
		r: degreesToRadians(-10),
		duration: 0.4,
		repeat: -1,
		yoyo: true,
		delay: index * 0.3
	})
	
	legAnimations.push(animation)
})

class Unicorn {
	constructor() {
		this.group = new THREE.Group()
		this.group.rotation.x = degreesToRadians(10)
		this.group.rotation.y = degreesToRadians(30)
		scene.add(this.group)
		
		this.bodyMaterial = new THREE.MeshLambertMaterial({ color: 0xfef7ff })
		this.tailMaterial = new THREE.MeshLambertMaterial({ color: 0x792cb8 })
	}
	
	createLegs(bodyX, bodyY) {
		this.legs = []
		const { rt, rb, height } = {
			rt: 1.5,
			rb: 1,
			height: 5.3
		}
		
		const geometry = new THREE.CylinderGeometry(rt, rb, height, 32)
		
		for(let i = 0; i < 4; i++) {
			const group = new THREE.Group()
			const m = i % 2 === 0 ? -1 : 1
			const legMesh = new THREE.Mesh(geometry, this.bodyMaterial)
			let posX = i > 1 ? bodyY * -0.5 + rt : bodyY * 0.5 - rt
		
			legMesh.position.y = height * -0.5
			legMesh.position.z = height * 0.5 * m
			
			group.add(legMesh)
			group.position.x = posX
			group.position.y = bodyY * -0.5 + 0.5
			group.position.z = bodyY * 0.08 * m
			this.bodyGroup.add(group)
			this.legs.push(group)
		}
	}
	
	createBody() {
		const bodyX = 12
		const bodyY = 10
		this.bodyGroup = new THREE.Group()
		
		const geometry = new THREE.BoxGeometry(bodyX, bodyY, bodyY)
		const bodyMain = new THREE.Mesh(geometry, this.bodyMaterial)
		
		this.bodyGroup.add(bodyMain)
		this.group.add(this.bodyGroup)
		
		this.createLegs(bodyX, bodyY)
	}
	
	createHead() {
		const headX = 8
		const headY = 12
		const headZ = 8
		this.headGroup = new THREE.Group()
		
		const geometry = new THREE.BoxGeometry(headX, headY, headZ)
		this.headMain = new THREE.Mesh(geometry, this.bodyMaterial)
		
		this.headGroup.add(this.headMain)
		this.group.add(this.headGroup)
		
		this.headMain.position.x = headX * 0.5
		this.headMain.position.y = headY * -0.5
		
		this.headGroup.position.x = 4
		this.headGroup.position.y = 10
		
		// Neck
		const neckGeometry = new THREE.BoxGeometry(1.5, 4, 8)
		const neck = new THREE.Mesh(neckGeometry, this.bodyMaterial)
		this.headGroup.add(neck)
		
		neck.position.x = -0.75
		neck.position.y = -2
		
		this.createEyes(headX, headY)
		this.createEars(headX, headY)
		this.createHorn(headX, headY)
	}
	
	createEyes(headX, headY) {
		const material = new THREE.MeshLambertMaterial({ color: 0x242c38 })
		const geometry = new THREE.SphereGeometry(1.125, 12, 12)
		
		for(let i = 0; i < 2; i++) {
			const m = i % 2 === 0 ? -1 : 1
			const eye = new THREE.Mesh(geometry, material)
			
			eye.position.x = 4.5
			eye.position.z = headX * 0.5 * m
			eye.position.y = headY * -0.5
			
			this.headGroup.add(eye)
		}
	}
	
	createEars(headX, headY) {
		const x = 1.5, y = 4
		const geometry = new THREE.ConeGeometry(x, y, 32)
		
		for(let i = 0; i < 2; i++) {
			const m = i % 2 === 0 ? -1 : 1
			const ear = new THREE.Mesh(geometry, this.bodyMaterial)
			
			this.headGroup.add(ear)
			
			ear.position.x = headX - (x * 0.5)
			ear.position.y = 1.2
			ear.position.z = headX * 0.3 * m
			ear.rotation.z = degreesToRadians(-30)
		}
	}
	
	createTail() {
		this.tailGroup = new THREE.Group()
		const material = this.tailMaterial
		let geometry = new THREE.SphereGeometry(2, 20, 20)
		let tail = new THREE.Mesh(geometry, material)
		tail.position.x = -7.5
		this.tailGroup.add(tail)
		
		geometry = new THREE.SphereGeometry(2.8, 20, 20)
		tail = new THREE.Mesh(geometry, material)
		tail.position.x = -9
		tail.position.y = -0.5
		tail.position.z = -0.5
		this.tailGroup.add(tail)
		
		geometry = new THREE.SphereGeometry(2.5, 20, 20)
		tail = new THREE.Mesh(geometry, material)
		tail.position.x = -9.5
		tail.position.y = -2.1
		tail.position.z = 0
		this.tailGroup.add(tail)
		
		geometry = new THREE.SphereGeometry(2, 20, 20)
		tail = new THREE.Mesh(geometry, material)
		tail.position.x = -11
		tail.position.y = -2
		tail.position.z = -1.1
		this.tailGroup.add(tail)
		
		geometry = new THREE.SphereGeometry(2, 20, 20)
		tail = new THREE.Mesh(geometry, material)
		tail.position.x = -10.5
		tail.position.y = -3.7
		tail.position.z = 0
		this.tailGroup.add(tail)
		
		this.group.add(this.tailGroup)
		this.tailGroup.position.y = 3
	}
	
	createHorn(headX, headY) {
		const geometry = new THREE.ConeGeometry(2, 6, 6)
		const material = new THREE.MeshLambertMaterial({ color: 0xfc9cff })
		const horn = new THREE.Mesh(geometry, material)
		
		this.headGroup.add(horn)
		
		horn.position.x = headY - 1
		horn.position.y = -3.5
		horn.rotation.z = degreesToRadians(-90)
	}
	
	init() {
		this.createBody()
		this.createHead()
		this.createTail()
	}
}

const unicorn = new Unicorn()
unicorn.init()

const pointLight = new THREE.PointLight(0xff0000, 1, 100)
const pointLight2 = new THREE.PointLight(0xff00ff, 1, 100)
unicorn.group.add(pointLight)
unicorn.group.add(pointLight2)
pointLight.position.set(-10, 10, 10)
pointLight2.position.set(20, 0, -10)

// Draw
const draw = () => {
	// unicorn.group.rotation.x = params.rx
	unicorn.group.rotation.y = params.ry
	unicorn.headGroup.rotation.z = params.headRotation
	unicorn.legs.forEach((leg, index) => {
		leg.rotation.z = legRotations[index].r
	})
	unicorn.tailGroup.rotation.x = params.tailRotation
	
	// Update sizes
	sizes.width = window.innerWidth
	sizes.height = window.innerHeight

	// Update camera
	camera.aspect = sizes.width / sizes.height
	camera.updateProjectionMatrix()

	// Update renderer
	renderer.setSize(sizes.width, sizes.height)
	renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
	
	render(renderer)
}

gsap.ticker.add(draw)

/* Pause / play animations */
let playing = true

button.addEventListener('click', () => {
	if (playing) {
		mainAnimation.pause()
		// headAnimation.pause()
		// legAnimations.forEach((animation) => animation.pause())
	} else {
		mainAnimation.play()
		// headAnimation.play()
		// legAnimations.forEach((animation) => animation.play())
	}
	
	playing = !playing
})
```

### CSS:
```
* {
	box-sizing: border-box;
}

body {
	margin: 0;
	min-height: 100vh;
	overflow: hidden;
}

button {
	position: absolute;
	top: 1rem;
	left: 1rem;
	width: 100%;
	height: 100%;
	background: transparent;
	border: none;
	color: #114696;
	font-weight: bold;
	font-size: 1.6rem;
	cursor: pointer;
	text-align: left;
	display: flex;
}
```

### HTML:
```
<canvas class="webgl"></canvas>
<button data-btn>Click to pause/resume rotation</button>
```