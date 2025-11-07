import * as THREE from 'three';

/**
 * ColorController manages material colors and provides smooth color transitions
 */
export class ColorController {
  private materials: Map<string, THREE.MeshStandardMaterial>;
  private activeTransitions: Map<string, number>;

  constructor() {
    this.materials = new Map();
    this.activeTransitions = new Map();
  }

  /**
   * Register a material for color management
   * @param partName - Name of the part (e.g., 'body', 'mane', 'horn')
   * @param material - The material to manage
   */
  registerMaterial(partName: string, material: THREE.MeshStandardMaterial): void {
    this.materials.set(partName, material);
  }

  /**
   * Update material color instantly
   * @param partName - Name of the part to update
   * @param color - Color in hex string, rgb, or named color format
   */
  updateColor(partName: string, color: string): void {
    const material = this.materials.get(partName);
    if (!material) {
      console.warn(`Material for part "${partName}" not found`);
      return;
    }

    // Cancel any active transition for this part
    const transitionId = this.activeTransitions.get(partName);
    if (transitionId !== undefined) {
      cancelAnimationFrame(transitionId);
      this.activeTransitions.delete(partName);
    }

    // Update color instantly
    material.color.set(color);
  }

  /**
   * Animate a smooth color transition
   * @param partName - Name of the part to update
   * @param targetColor - Target color in hex string, rgb, or named color format
   * @param duration - Duration of transition in milliseconds (default: 100ms)
   * @returns Promise that resolves when transition completes
   */
  animateColorTransition(
    partName: string,
    targetColor: string,
    duration: number = 100
  ): Promise<void> {
    return new Promise((resolve, reject) => {
      const material = this.materials.get(partName);
      if (!material) {
        reject(new Error(`Material for part "${partName}" not found`));
        return;
      }

      // Cancel any active transition for this part
      const existingTransitionId = this.activeTransitions.get(partName);
      if (existingTransitionId !== undefined) {
        cancelAnimationFrame(existingTransitionId);
      }

      // Store starting color
      const startColor = material.color.clone();
      const endColor = new THREE.Color(targetColor);
      
      const startTime = performance.now();

      const animate = (currentTime: number) => {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);

        // Linear interpolation between colors
        material.color.lerpColors(startColor, endColor, progress);

        if (progress < 1) {
          const frameId = requestAnimationFrame(animate);
          this.activeTransitions.set(partName, frameId);
        } else {
          this.activeTransitions.delete(partName);
          resolve();
        }
      };

      const frameId = requestAnimationFrame(animate);
      this.activeTransitions.set(partName, frameId);
    });
  }

  /**
   * Get the current color of a material
   * @param partName - Name of the part
   * @returns Current color as THREE.Color or undefined if not found
   */
  getColor(partName: string): THREE.Color | undefined {
    const material = this.materials.get(partName);
    return material?.color.clone();
  }

  /**
   * Cancel all active transitions
   */
  cancelAllTransitions(): void {
    this.activeTransitions.forEach((frameId) => {
      cancelAnimationFrame(frameId);
    });
    this.activeTransitions.clear();
  }

  /**
   * Dispose of all resources
   */
  dispose(): void {
    this.cancelAllTransitions();
    this.materials.clear();
  }
}
