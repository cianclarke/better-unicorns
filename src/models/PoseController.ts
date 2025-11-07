import * as THREE from 'three';
import { Pose } from '../types/index.js';

/**
 * PoseController manages predefined poses and smooth transitions between them
 */
export class PoseController {
  private poses: Map<string, Pose>;
  private currentPose: string;
  private targetPose: string | null = null;
  private transitionProgress: number = 0;
  private transitionDuration: number = 1.0;
  private isTransitioning: boolean = false;
  private startRotations: Map<string, THREE.Quaternion> = new Map();
  private startPositions: Map<string, THREE.Vector3> = new Map();
  private onTransitionComplete?: () => void;

  // Predefined poses as static properties
  static readonly STANDING: Pose = {
    name: 'standing',
    rotations: new Map([
      ['leg_front_left', new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, 0))],
      ['leg_front_right', new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, 0))],
      ['leg_back_left', new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, 0))],
      ['leg_back_right', new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, 0))],
      ['head', new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, 0))],
      ['body', new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, 0))]
    ]),
    positions: new Map([
      ['body', new THREE.Vector3(0, 0, 0)]
    ])
  };

  static readonly REARING: Pose = {
    name: 'rearing',
    rotations: new Map([
      ['leg_front_left', new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 3, 0, 0))],
      ['leg_front_right', new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 3, 0, 0))],
      ['leg_back_left', new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 6, 0, 0))],
      ['leg_back_right', new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 6, 0, 0))],
      ['head', new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 4, 0, 0))],
      ['body', new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 4, 0, 0))]
    ]),
    positions: new Map([
      ['body', new THREE.Vector3(0, 1.5, -0.5)]
    ])
  };

  static readonly GALLOPING: Pose = {
    name: 'galloping',
    rotations: new Map([
      ['leg_front_left', new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 4, 0, 0))],
      ['leg_front_right', new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 6, 0, 0))],
      ['leg_back_left', new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 4, 0, 0))],
      ['leg_back_right', new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 6, 0, 0))],
      ['head', new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 12, 0, 0))],
      ['body', new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 12, 0, 0))]
    ]),
    positions: new Map([
      ['body', new THREE.Vector3(0, 0.3, 0.5)]
    ])
  };

  constructor() {
    this.poses = new Map();
    
    // Register predefined poses
    this.registerPose('standing', PoseController.STANDING);
    this.registerPose('rearing', PoseController.REARING);
    this.registerPose('galloping', PoseController.GALLOPING);
    
    // Set default pose
    this.currentPose = 'standing';
  }

  /**
   * Register a new pose
   * @param name - Unique name for the pose
   * @param pose - Pose definition
   */
  registerPose(name: string, pose: Pose): void {
    this.poses.set(name.toLowerCase(), pose);
  }

  /**
   * Get the current pose name
   * @returns Current pose name
   */
  getCurrentPose(): string {
    return this.currentPose;
  }

  /**
   * Get all available pose names
   * @returns Array of pose names
   */
  getAvailablePoses(): string[] {
    return Array.from(this.poses.keys());
  }

  /**
   * Get a pose by name
   * @param name - Pose name
   * @returns Pose definition or undefined
   */
  getPose(name: string): Pose | undefined {
    return this.poses.get(name.toLowerCase());
  }

  /**
   * Transition to a new pose with smooth interpolation
   * @param name - Target pose name
   * @param duration - Transition duration in seconds (default: 1.0)
   * @returns Promise that resolves when transition completes
   */
  transitionToPose(name: string, duration: number = 1.0): Promise<void> {
    const targetPose = this.poses.get(name.toLowerCase());
    
    if (!targetPose) {
      return Promise.reject(new Error(`Pose "${name}" not found`));
    }

    // If already at this pose and not transitioning, resolve immediately
    if (this.currentPose === name.toLowerCase() && !this.isTransitioning) {
      return Promise.resolve();
    }

    // Store current state as start state for interpolation
    const currentPoseData = this.poses.get(this.currentPose);
    if (currentPoseData) {
      this.startRotations.clear();
      this.startPositions.clear();
      
      // Copy current rotations
      currentPoseData.rotations.forEach((quat, boneName) => {
        this.startRotations.set(boneName, quat.clone());
      });
      
      // Copy current positions if they exist
      if (currentPoseData.positions) {
        currentPoseData.positions.forEach((pos, boneName) => {
          this.startPositions.set(boneName, pos.clone());
        });
      }
    }

    // Set up transition
    this.targetPose = name.toLowerCase();
    this.transitionDuration = duration;
    this.transitionProgress = 0;
    this.isTransitioning = true;

    // Return a promise that resolves when transition completes
    return new Promise((resolve) => {
      this.onTransitionComplete = () => {
        resolve();
      };
    });
  }

  /**
   * Update the pose transition (should be called each frame)
   * @param deltaTime - Time elapsed since last update in seconds
   * @param applyCallback - Callback to apply rotations and positions to actual bones
   */
  update(
    deltaTime: number,
    applyCallback: (boneName: string, rotation: THREE.Quaternion, position?: THREE.Vector3) => void
  ): void {
    if (!this.isTransitioning || !this.targetPose) {
      return;
    }

    // Update transition progress
    this.transitionProgress += deltaTime / this.transitionDuration;

    if (this.transitionProgress >= 1.0) {
      // Transition complete
      this.transitionProgress = 1.0;
      this.isTransitioning = false;
      this.currentPose = this.targetPose;
      this.targetPose = null;

      // Apply final pose
      const finalPose = this.poses.get(this.currentPose);
      if (finalPose) {
        finalPose.rotations.forEach((quat, boneName) => {
          const pos = finalPose.positions?.get(boneName);
          applyCallback(boneName, quat, pos);
        });
      }

      // Call completion callback
      if (this.onTransitionComplete) {
        this.onTransitionComplete();
        this.onTransitionComplete = undefined;
      }
    } else {
      // Interpolate between current and target pose
      const targetPoseData = this.poses.get(this.targetPose);
      if (!targetPoseData) {
        return;
      }

      // Use ease-in-out for smoother transitions
      const t = this.easeInOutCubic(this.transitionProgress);

      // Interpolate rotations using quaternion slerp
      targetPoseData.rotations.forEach((targetQuat, boneName) => {
        const startQuat = this.startRotations.get(boneName);
        if (startQuat) {
          const interpolatedQuat = new THREE.Quaternion();
          interpolatedQuat.slerpQuaternions(startQuat, targetQuat, t);
          
          // Interpolate positions if they exist
          let interpolatedPos: THREE.Vector3 | undefined;
          const targetPos = targetPoseData.positions?.get(boneName);
          const startPos = this.startPositions.get(boneName);
          
          if (targetPos && startPos) {
            interpolatedPos = new THREE.Vector3();
            interpolatedPos.lerpVectors(startPos, targetPos, t);
          } else if (targetPos) {
            interpolatedPos = targetPos.clone().multiplyScalar(t);
          }

          applyCallback(boneName, interpolatedQuat, interpolatedPos);
        }
      });
    }
  }

  /**
   * Ease-in-out cubic function for smooth transitions
   * @param t - Progress value between 0 and 1
   * @returns Eased value between 0 and 1
   */
  private easeInOutCubic(t: number): number {
    return t < 0.5
      ? 4 * t * t * t
      : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  /**
   * Check if currently transitioning between poses
   * @returns True if transitioning
   */
  isInTransition(): boolean {
    return this.isTransitioning;
  }

  /**
   * Cancel any ongoing transition
   */
  cancelTransition(): void {
    this.isTransitioning = false;
    this.targetPose = null;
    this.transitionProgress = 0;
    
    if (this.onTransitionComplete) {
      this.onTransitionComplete();
      this.onTransitionComplete = undefined;
    }
  }
}
