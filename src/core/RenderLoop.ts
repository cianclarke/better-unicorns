import { SceneManager } from './SceneManager.js';
import { CameraController } from '../controls/CameraController.js';
import { PerformanceMonitor } from '../utils/PerformanceMonitor.js';
import { UnicornModel } from '../models/UnicornModel.js';

/**
 * RenderLoop manages the animation frame loop for the unicorn renderer.
 * It coordinates updates for camera controls, animations, performance monitoring,
 * and scene rendering.
 */
export class RenderLoop {
  private sceneManager: SceneManager;
  private cameraController?: CameraController;
  private performanceMonitor?: PerformanceMonitor;
  private unicornModel?: UnicornModel;
  
  private animationFrameId: number | null = null;
  private lastTime: number = 0;
  private isRunning: boolean = false;

  constructor(sceneManager: SceneManager) {
    this.sceneManager = sceneManager;
  }

  /**
   * Set the camera controller to update each frame
   * @param cameraController - The CameraController instance
   */
  setCameraController(cameraController: CameraController): void {
    this.cameraController = cameraController;
  }

  /**
   * Set the performance monitor to update each frame
   * @param performanceMonitor - The PerformanceMonitor instance
   */
  setPerformanceMonitor(performanceMonitor: PerformanceMonitor): void {
    this.performanceMonitor = performanceMonitor;
  }

  /**
   * Set the unicorn model to update animations each frame
   * @param unicornModel - The UnicornModel instance
   */
  setUnicornModel(unicornModel: UnicornModel): void {
    this.unicornModel = unicornModel;
  }

  /**
   * Start the render loop using requestAnimationFrame
   */
  start(): void {
    if (this.isRunning) {
      return;
    }

    this.isRunning = true;
    this.lastTime = performance.now();
    this.animate();
  }

  /**
   * Stop the render loop and cancel the animation frame
   */
  stop(): void {
    if (!this.isRunning) {
      return;
    }

    this.isRunning = false;
    
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }

  /**
   * Main animation loop function
   */
  private animate = (): void => {
    if (!this.isRunning) {
      return;
    }

    // Request next frame
    this.animationFrameId = requestAnimationFrame(this.animate);

    try {
      // Calculate delta time in seconds
      const currentTime = performance.now();
      const deltaTime = (currentTime - this.lastTime) / 1000;
      this.lastTime = currentTime;

      // Update camera controls (required for damping)
      if (this.cameraController) {
        this.cameraController.update();
      }

      // Update animations
      if (this.unicornModel) {
        this.unicornModel.update(deltaTime);
      }

      // Update performance monitor
      if (this.performanceMonitor) {
        this.performanceMonitor.update();
      }

      // Render the scene
      this.sceneManager.render();
    } catch (error) {
      console.error('Error in render loop:', error);
      
      // Try to continue rendering despite the error
      // This prevents a single frame error from stopping the entire animation
      console.warn('Attempting to continue rendering...');
    }
  };

  /**
   * Check if the render loop is currently running
   * @returns true if the loop is running
   */
  isActive(): boolean {
    return this.isRunning;
  }
}
