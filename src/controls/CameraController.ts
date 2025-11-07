import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

/**
 * CameraController wraps Three.js OrbitControls with custom constraints
 * for the unicorn renderer. Provides smooth camera movement with damping,
 * distance constraints, and optional auto-rotation.
 */
export class CameraController {
  private controls: OrbitControls;
  private defaultPosition: THREE.Vector3;
  private defaultTarget: THREE.Vector3;

  constructor(camera: THREE.Camera, domElement: HTMLElement) {
    this.controls = new OrbitControls(camera, domElement);
    
    // Store default camera position and target for reset functionality
    this.defaultPosition = camera.position.clone();
    this.defaultTarget = new THREE.Vector3(0, 0, 0);
    
    this.setupConstraints();
    this.enableDamping(true);
  }

  /**
   * Configure camera movement constraints according to requirements:
   * - Min distance: 3 units
   * - Max distance: 15 units
   * - Polar angle: 10-85 degrees (prevent flip)
   */
  private setupConstraints(): void {
    // Distance constraints
    this.controls.minDistance = 3;
    this.controls.maxDistance = 15;
    
    // Polar angle constraints (vertical rotation)
    // Convert degrees to radians
    this.controls.minPolarAngle = this.degreesToRadians(10);
    this.controls.maxPolarAngle = this.degreesToRadians(85);
    
    // Enable zoom and rotation
    this.controls.enableZoom = true;
    this.controls.enableRotate = true;
    this.controls.enablePan = false; // Disable panning to keep focus on model
  }

  /**
   * Enable or disable camera damping (smooth movement)
   * @param enabled - Whether to enable damping
   */
  public enableDamping(enabled: boolean): void {
    this.controls.enableDamping = enabled;
    if (enabled) {
      this.controls.dampingFactor = 0.08;
    }
  }

  /**
   * Enable or disable auto-rotation of the camera
   * @param enabled - Whether to enable auto-rotation
   */
  public setAutoRotate(enabled: boolean): void {
    this.controls.autoRotate = enabled;
    if (enabled) {
      this.controls.autoRotateSpeed = 0.5;
    }
  }

  /**
   * Reset camera to default position and target
   */
  public reset(): void {
    const camera = this.controls.object as THREE.PerspectiveCamera;
    camera.position.copy(this.defaultPosition);
    this.controls.target.copy(this.defaultTarget);
    this.controls.update();
  }

  /**
   * Update controls - must be called in render loop when damping is enabled
   */
  public update(): void {
    this.controls.update();
  }

  /**
   * Get the underlying OrbitControls instance
   */
  public getControls(): OrbitControls {
    return this.controls;
  }

  /**
   * Clean up resources and remove event listeners
   */
  public dispose(): void {
    this.controls.dispose();
  }

  /**
   * Convert degrees to radians
   */
  private degreesToRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
  }
}
