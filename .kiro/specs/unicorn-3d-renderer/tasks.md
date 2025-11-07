# Implementation Plan

- [x] 1. Set up project structure and dependencies
  - Initialize TypeScript project with Vite build configuration
  - Install Three.js and required dependencies (@types/three, vite)
  - Create directory structure (core/, models/, materials/, controls/, utils/, types/)
  - Configure tsconfig.json with appropriate compiler options
  - Set up package.json with build scripts
  - _Requirements: 6.2, 6.3_

- [x] 2. Implement core type definitions and interfaces
  - Create TypeScript interfaces for UnicornRendererConfig, ColorConfig, ControlsConfig
  - Define RenderConfig, QualitySettings, and PerformanceSettings types
  - Create RendererEvent and EventType definitions
  - Define UnicornModelParts interface
  - Create Pose interface for animation system
  - _Requirements: 6.1, 6.2_

- [x] 3. Build SceneManager component
  - [x] 3.1 Implement scene initialization
    - Create SceneManager class with Three.js Scene setup
    - Initialize PerspectiveCamera with appropriate FOV and aspect ratio
    - Set up WebGLRenderer with antialias and shadow map support
    - Configure renderer pixel ratio and size
    - _Requirements: 1.1, 1.3, 7.2, 7.3_
  
  - [x] 3.2 Implement lighting system
    - Add directional light with shadow casting at position (5, 10, 5)
    - Add ambient light with intensity 0.4
    - Add point light (rim light) at position (-5, 5, -5)
    - Configure shadow map size to 2048x2048
    - _Requirements: 5.1, 5.3, 5.4_
  
  - [x] 3.3 Add resize and render methods
    - Implement resize() method to update camera and renderer on window resize
    - Create render() method to execute rendering pass
    - Add helper methods: addToScene(), removeFromScene(), getScene(), getCamera()
    - _Requirements: 7.3, 7.4_

- [x] 4. Create ModelLoader and UnicornModel classes
  - [x] 4.1 Implement glTF model loading
    - Create ModelLoader class using Three.js GLTFLoader
    - Implement loadModel() method with Promise-based loading
    - Add error handling for failed model loads with retry logic
    - Parse loaded model to extract mesh parts by name
    - _Requirements: 1.1, 6.4_
  
  - [x] 4.2 Build UnicornModel wrapper
    - Create UnicornModel class to wrap loaded model group
    - Implement parseModelParts() to identify Body, Mane, and Horn meshes
    - Store references to model parts in UnicornModelParts structure
    - Add getRoot() and getParts() accessor methods
    - Initialize AnimationMixer if skeleton is present
    - _Requirements: 1.1, 4.4_

- [x] 4.5 Create ProceduralUnicornGenerator for fallback model
  - [x] 4.5.1 Implement unicorn body generation
    - Create ProceduralUnicornGenerator class that builds unicorn from Three.js primitives
    - Implement createBody() method using BoxGeometry for main body (12x10x10 units)
    - Implement createLegs() method using CylinderGeometry for 4 legs (radius 1.5/1, height 5.3)
    - Position legs correctly under body with proper spacing
    - Create body group and add all body parts
    - _Requirements: 5.1, 5.2_
  
  - [x] 4.5.2 Implement head, horn, and features
    - Implement createHead() method using BoxGeometry (8x12x8 units)
    - Add neck connection using small BoxGeometry (1.5x4x8)
    - Implement createHorn() using ConeGeometry (radius 2, height 6) positioned on forehead
    - Implement createEyes() using SphereGeometry (radius 1.125) for both eyes
    - Implement createEars() using ConeGeometry (radius 1.5, height 4) for both ears
    - Position head group relative to body
    - _Requirements: 5.1_
  
  - [x] 4.5.3 Implement tail and material assignment
    - Implement createTail() using multiple SphereGeometry instances for flowing tail
    - Position 5 spheres (radii 2-2.8) to create curved tail shape
    - Create named mesh groups: "Body", "Mane" (tail), "Horn" for material assignment
    - Return THREE.Group with all parts properly named and positioned
    - Add generate() method that creates complete unicorn and returns group
    - _Requirements: 5.1, 5.4_
  
  - [x] 4.5.4 Integrate procedural model as fallback
    - Modify ModelLoader to attempt glTF load first, fall back to procedural generation
    - Update loadModel() to catch glTF errors and call ProceduralUnicornGenerator
    - Ensure procedural model matches expected structure (named parts: Body, Mane, Horn)
    - Log info message when using procedural fallback
    - Update UnicornRendererConfig to make modelUrl optional
    - _Requirements: 1.1, 5.2_

- [x] 5. Implement MaterialFactory and ColorController
  - [x] 5.1 Create material factory
    - Implement MaterialFactory class with PBR material creation methods
    - Create createBodyMaterial() with roughness 0.7, metalness 0
    - Create createManeMaterial() with roughness 0.9, metalness 0
    - Create createHornMaterial() with roughness 0.2, metalness 0.8
    - Apply materials to corresponding mesh parts
    - _Requirements: 5.2, 5.5_
  
  - [x] 5.2 Build color controller
    - Create ColorController class to manage material colors
    - Implement updateColor() method to change material color instantly
    - Add animateColorTransition() for smooth color transitions using GSAP or custom interpolation
    - Ensure color updates complete within 100ms
    - Store material references in Map for efficient lookup
    - _Requirements: 3.1, 3.2, 3.3, 3.4_

- [x] 6. Develop PoseController for animations
  - [x] 6.1 Define predefined poses
    - Create Pose interface with name, rotations, and positions
    - Define STANDING pose with neutral bone rotations
    - Define REARING pose with front legs raised
    - Define GALLOPING pose with mid-stride configuration
    - Store poses in Map structure
    - _Requirements: 4.1_
  
  - [x] 6.2 Implement pose transitions
    - Create PoseController class with pose management
    - Implement transitionToPose() method with smooth interpolation
    - Use quaternion slerp for rotation interpolation
    - Ensure transitions complete within 1 second
    - Add getCurrentPose() method
    - _Requirements: 4.2, 4.3_

- [x] 7. Build CameraController with OrbitControls
  - Create CameraController class wrapping Three.js OrbitControls
  - Set min distance to 3 units and max distance to 15 units
  - Constrain polar angle between 10 and 85 degrees
  - Enable damping with factor 0.08
  - Add auto-rotate functionality with speed 0.5
  - Implement reset() method to return to default position
  - _Requirements: 2.1, 2.2, 2.4, 2.5_

- [x] 8. Create InteractionManager for input handling
  - Implement InteractionManager class for event delegation
  - Set up mouse event listeners (mousedown, mousemove, mouseup, wheel)
  - Add touch event listeners (touchstart, touchmove, touchend)
  - Implement pinch-to-zoom gesture detection for touch devices
  - Create event emitter pattern with on() and off() methods
  - _Requirements: 2.2, 2.3, 7.5_

- [x] 9. Implement PerformanceMonitor and quality adjustment
  - [x] 9.1 Create performance monitoring
    - Build PerformanceMonitor class to track FPS
    - Implement update() method called each frame
    - Calculate rolling average FPS over last 60 frames
    - Add getFPS() accessor method
    - _Requirements: 1.2_
  
  - [x] 9.2 Add quality presets and auto-adjustment
    - Define QualitySettings interface with shadow map size, antialias, pixel ratio
    - Create quality presets: low, medium, high
    - Implement getRecommendedQuality() based on current FPS
    - Add shouldReduceQuality() method that triggers when FPS drops below 30
    - _Requirements: 7.1_

- [x] 10. Build RenderLoop management
  - Create RenderLoop class to manage animation frame
  - Implement start() method using requestAnimationFrame
  - Add stop() method to cancel animation frame
  - Track delta time between frames
  - Call update methods for camera controls, animations, and performance monitor
  - Invoke SceneManager render() each frame
  - _Requirements: 1.2, 5.4_

- [x] 11. Implement main UnicornRenderer API
  - [x] 11.1 Create renderer initialization
    - Build UnicornRenderer class as main public API
    - Implement constructor accepting UnicornRendererConfig
    - Create init() method that sets up all components
    - Initialize SceneManager, ModelLoader, and load unicorn model
    - Set up CameraController and InteractionManager
    - Start RenderLoop after initialization
    - Ensure initialization completes within 3 seconds
    - _Requirements: 1.3, 6.1_
  
  - [x] 11.2 Add color customization methods
    - Implement setBodyColor() method delegating to ColorController
    - Implement setManeColor() method delegating to ColorController
    - Implement setHornColor() method delegating to ColorController
    - Validate color input format (hex, rgb, named colors)
    - _Requirements: 3.1, 3.2, 3.3, 3.5_
  
  - [x] 11.3 Add pose control methods
    - Implement setPose() method delegating to PoseController
    - Add getPoses() method returning array of available pose names
    - Return Promise from setPose() that resolves when transition completes
    - _Requirements: 4.1, 4.2_
  
  - [x] 11.4 Add camera control methods
    - Implement resetCamera() to return camera to default position
    - Add setCameraPosition() for programmatic camera control
    - _Requirements: 2.4_
  
  - [x] 11.5 Implement event system
    - Create event emitter with on() and off() methods
    - Emit 'initialized' event after successful init
    - Emit 'modelLoaded' event when model loads
    - Emit 'colorChanged' event when colors update
    - Emit 'poseChanged' event when pose transitions
    - Emit 'error' event for error conditions
    - _Requirements: 6.3_
  
  - [x] 11.6 Add cleanup and disposal
    - Implement dispose() method to clean up resources
    - Dispose geometries, materials, and textures
    - Remove event listeners
    - Stop render loop
    - Clear WebGL context
    - _Requirements: 6.2_

- [x] 12. Add DeviceDetector utility
  - Create DeviceDetector class for capability detection
  - Implement checkWebGL() to verify WebGL support
  - Add getMaxTextureSize() to query GPU limits
  - Detect mobile vs desktop for default quality settings
  - Check for touch support
  - _Requirements: 1.4, 7.1, 7.5_

- [x] 13. Implement error handling and fallbacks
  - Create RendererError class extending Error with code and recoverable properties
  - Define ErrorCode enum with all error types
  - Add WebGL support check with user-friendly error message
  - Implement model load retry logic (retry once on failure)
  - Add graceful degradation for shadow failures
  - Log errors to console with descriptive messages
  - _Requirements: 1.4_

- [x] 14. Create example HTML page
  - Build index.html with container div for renderer
  - Add color picker inputs for body, mane, and horn
  - Create buttons for pose selection (Standing, Rearing, Galloping)
  - Add camera reset button
  - Include script to initialize UnicornRenderer with configuration
  - Wire up UI controls to renderer API methods
  - Add basic CSS styling for layout
  - _Requirements: 3.1, 3.2, 3.3, 4.1_

- [x] 15. Optimize for production
  - Configure Vite build for production with minification
  - Enable tree-shaking to remove unused code
  - Set up code splitting for Three.js as separate chunk
  - Add Draco loader for compressed glTF models
  - Configure asset optimization (texture compression)
  - Generate source maps for debugging
  - _Requirements: 1.2, 1.3_

- [ ]* 16. Create unit tests for core utilities
  - Write tests for ColorController color validation and conversion
  - Test PerformanceMonitor FPS calculation accuracy
  - Test DeviceDetector capability detection
  - Test MaterialFactory material property assignment
  - Test PoseController interpolation calculations
  - Set up Vitest test runner configuration
  - _Requirements: All_

- [ ]* 17. Add integration tests
  - Test UnicornRenderer initialization flow
  - Test color change propagation through system
  - Test pose transition completion
  - Test camera control integration
  - Test event emission on state changes
  - Mock Three.js dependencies where appropriate
  - _Requirements: All_
