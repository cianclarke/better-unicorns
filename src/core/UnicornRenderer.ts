import * as THREE from 'three';
import { SceneManager } from './SceneManager.js';
import { RenderLoop } from './RenderLoop.js';
import { ModelLoader } from '../models/ModelLoader.js';
import { UnicornModel } from '../models/UnicornModel.js';
import { MaterialFactory } from '../materials/MaterialFactory.js';
import { ColorController } from '../materials/ColorController.js';
import { PoseController } from '../models/PoseController.js';
import { CameraController } from '../controls/CameraController.js';
import { InteractionManager } from '../controls/InteractionManager.js';
import { PerformanceMonitor } from '../utils/PerformanceMonitor.js';
import { 
  UnicornRendererConfig, 
  RendererEvent, 
  EventType,
  ErrorCode,
  RendererError 
} from '../types/index.js';

/**
 * UnicornRenderer is the main public API for the 3D unicorn rendering engine.
 * It provides a simple interface for initializing, customizing, and controlling
 * the unicorn visualization.
 */
export class UnicornRenderer {
  private config: UnicornRendererConfig;
  private sceneManager?: SceneManager;
  private renderLoop?: RenderLoop;
  private modelLoader?: ModelLoader;
  private unicornModel?: UnicornModel;
  private materialFactory?: MaterialFactory;
  private colorController?: ColorController;
  private poseController?: PoseController;
  private cameraController?: CameraController;
  private interactionManager?: InteractionManager;
  private performanceMonitor?: PerformanceMonitor;
  
  private eventHandlers: Map<string, Set<Function>>;
  private isInitialized: boolean = false;

  constructor(config: UnicornRendererConfig) {
    this.config = config;
    this.eventHandlers = new Map();
    
    // Validate configuration
    this.validateConfig();
  }

  /**
   * Validate the renderer configuration
   */
  private validateConfig(): void {
    if (!this.config.container) {
      throw new RendererError(
        'Container element is required',
        ErrorCode.INVALID_CONFIGURATION,
        false
      );
    }

    if (!(this.config.container instanceof HTMLElement)) {
      throw new RendererError(
        'Container must be an HTMLElement',
        ErrorCode.INVALID_CONFIGURATION,
        false
      );
    }
  }

  /**
   * Initialize the renderer and all its components.
   * This method sets up the scene, loads the model, and starts the render loop.
   * @returns Promise that resolves when initialization is complete
   */
  async init(): Promise<void> {
    const startTime = performance.now();

    try {
      console.log('Initializing UnicornRenderer...');
      
      // Check WebGL support
      if (!this.checkWebGLSupport()) {
        const errorMsg = 'WebGL is not supported in this browser. Please use a modern browser like Chrome, Firefox, Safari, or Edge with WebGL enabled.';
        console.error(errorMsg);
        
        throw new RendererError(
          errorMsg,
          ErrorCode.WEBGL_NOT_SUPPORTED,
          false
        );
      }

      // Initialize SceneManager
      console.log('Setting up scene...');
      this.sceneManager = new SceneManager(this.config.container);

      // Initialize ModelLoader and load the unicorn model
      console.log('Loading unicorn model...');
      this.modelLoader = new ModelLoader();
      
      const modelGroup = await this.modelLoader.loadModel(this.config.modelUrl);
      const modelParts = this.modelLoader.parseModelParts(modelGroup);
      
      // Create UnicornModel wrapper
      this.unicornModel = new UnicornModel(modelGroup);
      
      // Add model to scene
      this.sceneManager.addToScene(this.unicornModel.getRoot());
      
      // Emit modelLoaded event
      this.emit('modelLoaded', { model: this.unicornModel });

      // Initialize MaterialFactory and apply initial materials
      console.log('Applying materials...');
      this.materialFactory = new MaterialFactory();
      const initialColors = this.config.initialColors || {
        body: '#ffffff',
        mane: '#ff69b4',
        horn: '#ffd700'
      };
      this.materialFactory.applyMaterials(modelParts, initialColors);

      // Initialize ColorController and register materials
      this.colorController = new ColorController();
      this.colorController.registerMaterial('body', modelParts.body.material as THREE.MeshStandardMaterial);
      this.colorController.registerMaterial('mane', modelParts.mane.material as THREE.MeshStandardMaterial);
      this.colorController.registerMaterial('horn', modelParts.horn.material as THREE.MeshStandardMaterial);

      // Initialize PoseController
      console.log('Setting up pose controller...');
      this.poseController = new PoseController();

      // Initialize CameraController
      console.log('Setting up camera controls...');
      this.cameraController = new CameraController(
        this.sceneManager.getCamera(),
        this.sceneManager.getRenderer().domElement
      );
      
      // Set auto-rotate if configured
      if (this.config.autoRotate) {
        this.cameraController.setAutoRotate(true);
      }

      // Initialize InteractionManager
      this.interactionManager = new InteractionManager(
        this.sceneManager.getRenderer().domElement
      );

      // Initialize PerformanceMonitor
      this.performanceMonitor = new PerformanceMonitor();

      // Initialize RenderLoop
      this.renderLoop = new RenderLoop(this.sceneManager);
      this.renderLoop.setCameraController(this.cameraController);
      this.renderLoop.setPerformanceMonitor(this.performanceMonitor);
      this.renderLoop.setUnicornModel(this.unicornModel);

      // Set up window resize handler
      this.setupResizeHandler();

      // Start the render loop
      console.log('Starting render loop...');
      this.renderLoop.start();

      // Mark as initialized
      this.isInitialized = true;

      // Check initialization time
      const initTime = performance.now() - startTime;
      console.log(`UnicornRenderer initialized successfully in ${(initTime / 1000).toFixed(2)}s`);
      
      if (initTime > 3000) {
        console.warn(`⚠️ Initialization took ${(initTime / 1000).toFixed(2)}s, exceeding 3s target. Consider using a lower quality preset or optimizing the model.`);
      }

      // Emit initialized event
      this.emit('initialized', { initTime });

    } catch (error) {
      // Log detailed error information
      console.error('❌ UnicornRenderer initialization failed:', error);
      
      if (error instanceof RendererError) {
        console.error(`Error Code: ${error.code}`);
        console.error(`Recoverable: ${error.recoverable}`);
        
        // Provide helpful suggestions based on error type
        if (error.code === ErrorCode.WEBGL_NOT_SUPPORTED) {
          console.error('💡 Suggestion: Update your browser or enable WebGL in browser settings.');
        } else if (error.code === ErrorCode.MODEL_LOAD_FAILED) {
          console.error('💡 Suggestion: Check that the model URL is correct and the file is accessible.');
        }
      }
      
      // Emit error event
      this.emit('error', { error });
      
      // Re-throw to allow caller to handle
      throw error;
    }
  }

  /**
   * Check if WebGL is supported in the current browser
   */
  private checkWebGLSupport(): boolean {
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      
      if (!gl) {
        console.error('WebGL is not supported in this browser.');
        console.error('Please try using a modern browser like Chrome, Firefox, Safari, or Edge.');
        return false;
      }
      
      console.log('WebGL support detected');
      return true;
    } catch (e) {
      console.error('Error checking WebGL support:', e);
      return false;
    }
  }

  /**
   * Set up window resize handler to maintain proper aspect ratio
   */
  private setupResizeHandler(): void {
    const handleResize = () => {
      if (this.sceneManager) {
        this.sceneManager.resize();
      }
    };

    window.addEventListener('resize', handleResize);
  }

  /**
   * Register an event handler
   * @param event - Event name to listen for
   * @param callback - Callback function to execute
   */
  on(event: string, callback: Function): void {
    if (!this.eventHandlers.has(event)) {
      this.eventHandlers.set(event, new Set());
    }
    this.eventHandlers.get(event)!.add(callback);
  }

  /**
   * Unregister an event handler
   * @param event - Event name to stop listening for
   * @param callback - Callback function to remove
   */
  off(event: string, callback: Function): void {
    const handlers = this.eventHandlers.get(event);
    if (handlers) {
      handlers.delete(callback);
      if (handlers.size === 0) {
        this.eventHandlers.delete(event);
      }
    }
  }

  /**
   * Emit an event to all registered handlers
   */
  private emit(event: EventType, data?: any): void {
    const rendererEvent: RendererEvent = {
      type: event,
      timestamp: Date.now(),
      data
    };

    const handlers = this.eventHandlers.get(event);
    if (handlers) {
      handlers.forEach(handler => {
        try {
          handler(rendererEvent);
        } catch (error) {
          console.error(`Error in event handler for "${event}":`, error);
        }
      });
    }
  }

  /**
   * Check if the renderer has been initialized
   */
  private ensureInitialized(): void {
    if (!this.isInitialized) {
      throw new RendererError(
        'Renderer must be initialized before calling this method. Call init() first.',
        ErrorCode.INVALID_CONFIGURATION,
        false
      );
    }
  }

  /**
   * Validate color input format
   * @param color - Color string to validate
   * @returns true if valid
   */
  private validateColor(color: string): boolean {
    try {
      // Try to create a THREE.Color to validate the format
      new THREE.Color(color);
      return true;
    } catch (e) {
      return false;
    }
  }

  /**
   * Set the body color of the unicorn
   * @param color - Color in hex, rgb, or named color format (e.g., '#ffffff', 'rgb(255,255,255)', 'white')
   */
  setBodyColor(color: string): void {
    this.ensureInitialized();

    if (!this.validateColor(color)) {
      throw new RendererError(
        `Invalid color format: ${color}`,
        ErrorCode.INVALID_CONFIGURATION,
        true
      );
    }

    if (this.colorController) {
      this.colorController.updateColor('body', color);
      this.emit('colorChanged', { part: 'body', color });
    }
  }

  /**
   * Set the mane color of the unicorn
   * @param color - Color in hex, rgb, or named color format (e.g., '#ff69b4', 'rgb(255,105,180)', 'pink')
   */
  setManeColor(color: string): void {
    this.ensureInitialized();

    if (!this.validateColor(color)) {
      throw new RendererError(
        `Invalid color format: ${color}`,
        ErrorCode.INVALID_CONFIGURATION,
        true
      );
    }

    if (this.colorController) {
      this.colorController.updateColor('mane', color);
      this.emit('colorChanged', { part: 'mane', color });
    }
  }

  /**
   * Set the horn color of the unicorn
   * @param color - Color in hex, rgb, or named color format (e.g., '#ffd700', 'rgb(255,215,0)', 'gold')
   */
  setHornColor(color: string): void {
    this.ensureInitialized();

    if (!this.validateColor(color)) {
      throw new RendererError(
        `Invalid color format: ${color}`,
        ErrorCode.INVALID_CONFIGURATION,
        true
      );
    }

    if (this.colorController) {
      this.colorController.updateColor('horn', color);
      this.emit('colorChanged', { part: 'horn', color });
    }
  }

  /**
   * Set the unicorn's pose with smooth transition
   * @param poseName - Name of the pose ('standing', 'rearing', 'galloping')
   * @returns Promise that resolves when the transition completes
   */
  async setPose(poseName: string): Promise<void> {
    this.ensureInitialized();

    if (!this.poseController) {
      const errorMsg = 'PoseController not initialized. This is an internal error.';
      console.error(errorMsg);
      
      throw new RendererError(
        errorMsg,
        ErrorCode.ANIMATION_ERROR,
        false
      );
    }

    // Check if pose exists
    const availablePoses = this.poseController.getAvailablePoses();
    if (!availablePoses.includes(poseName.toLowerCase())) {
      const errorMsg = `Pose "${poseName}" not found. Available poses: ${availablePoses.join(', ')}`;
      console.error(errorMsg);
      
      throw new RendererError(
        errorMsg,
        ErrorCode.ANIMATION_ERROR,
        true
      );
    }

    try {
      console.log(`Transitioning to pose: ${poseName}`);
      
      // Start the transition
      await this.poseController.transitionToPose(poseName);
      
      console.log(`Pose transition complete: ${poseName}`);
      
      // Emit poseChanged event
      this.emit('poseChanged', { pose: poseName });
    } catch (error) {
      console.error(`Failed to transition to pose "${poseName}":`, error);
      
      // Emit error event
      this.emit('error', { error });
      
      // Re-throw as RendererError if it isn't already
      if (error instanceof RendererError) {
        throw error;
      } else {
        throw new RendererError(
          `Failed to transition to pose "${poseName}": ${error instanceof Error ? error.message : String(error)}`,
          ErrorCode.ANIMATION_ERROR,
          true
        );
      }
    }
  }

  /**
   * Get the list of available poses
   * @returns Array of pose names
   */
  getPoses(): string[] {
    this.ensureInitialized();

    if (!this.poseController) {
      return [];
    }

    return this.poseController.getAvailablePoses();
  }

  /**
   * Reset the camera to its default position
   */
  resetCamera(): void {
    this.ensureInitialized();

    if (this.cameraController) {
      this.cameraController.reset();
      this.emit('cameraChanged', { action: 'reset' });
    }
  }

  /**
   * Set the camera position programmatically
   * @param x - X coordinate
   * @param y - Y coordinate
   * @param z - Z coordinate
   */
  setCameraPosition(x: number, y: number, z: number): void {
    this.ensureInitialized();

    if (this.sceneManager) {
      const camera = this.sceneManager.getCamera();
      camera.position.set(x, y, z);
      camera.lookAt(0, 0, 0);
      
      if (this.cameraController) {
        this.cameraController.update();
      }
      
      this.emit('cameraChanged', { action: 'setPosition', position: { x, y, z } });
    }
  }

  /**
   * Dispose of all resources and clean up the renderer.
   * This method should be called when the renderer is no longer needed
   * to prevent memory leaks.
   */
  dispose(): void {
    // Stop the render loop
    if (this.renderLoop) {
      this.renderLoop.stop();
    }

    // Dispose camera controller
    if (this.cameraController) {
      this.cameraController.dispose();
    }

    // Dispose interaction manager
    if (this.interactionManager) {
      this.interactionManager.dispose();
    }

    // Dispose color controller
    if (this.colorController) {
      this.colorController.dispose();
    }

    // Dispose geometries, materials, and textures from the model
    if (this.unicornModel) {
      const root = this.unicornModel.getRoot();
      root.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          // Dispose geometry
          if (child.geometry) {
            child.geometry.dispose();
          }

          // Dispose material(s)
          if (child.material) {
            if (Array.isArray(child.material)) {
              child.material.forEach(material => this.disposeMaterial(material));
            } else {
              this.disposeMaterial(child.material);
            }
          }
        }
      });
    }

    // Dispose model loader
    if (this.modelLoader) {
      this.modelLoader.dispose();
    }

    // Dispose scene manager (includes renderer)
    if (this.sceneManager) {
      this.sceneManager.dispose();
    }

    // Clear event handlers
    this.eventHandlers.clear();

    // Mark as not initialized
    this.isInitialized = false;
  }

  /**
   * Helper method to dispose of a material and its textures
   */
  private disposeMaterial(material: THREE.Material): void {
    // Dispose textures
    if (material instanceof THREE.MeshStandardMaterial) {
      if (material.map) material.map.dispose();
      if (material.normalMap) material.normalMap.dispose();
      if (material.roughnessMap) material.roughnessMap.dispose();
      if (material.metalnessMap) material.metalnessMap.dispose();
      if (material.aoMap) material.aoMap.dispose();
      if (material.emissiveMap) material.emissiveMap.dispose();
    }

    // Dispose the material itself
    material.dispose();
  }
}
