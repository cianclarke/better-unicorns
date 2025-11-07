import * as THREE from 'three';
import { UnicornModelParts } from '../types/index.js';

/**
 * UnicornModel wraps a loaded unicorn model and provides access to its parts
 */
export class UnicornModel {
  private root: THREE.Group;
  private parts: UnicornModelParts;
  private mixer?: THREE.AnimationMixer;

  constructor(modelGroup: THREE.Group) {
    this.root = modelGroup;
    this.parts = this.parseModelParts(modelGroup);
    
    // Initialize AnimationMixer if skeleton is present
    if (this.parts.skeleton) {
      this.mixer = new THREE.AnimationMixer(this.root);
    }
  }

  /**
   * Parse the model to identify Body, Mane, and Horn meshes
   * @param model - The loaded model group
   * @returns UnicornModelParts structure with mesh references
   */
  private parseModelParts(model: THREE.Group): UnicornModelParts {
    const parts: Partial<UnicornModelParts> = {};
    let skeleton: THREE.Skeleton | undefined;

    // Traverse the model to find named parts
    model.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        const name = child.name.toLowerCase();
        
        if (name.includes('body')) {
          parts.body = child;
        } else if (name.includes('mane')) {
          parts.mane = child;
        } else if (name.includes('horn')) {
          parts.horn = child;
        }
      }

      // Check for skeleton in SkinnedMesh
      if (child instanceof THREE.SkinnedMesh && child.skeleton) {
        skeleton = child.skeleton;
      }
    });

    // Return parts (validation should have been done by ModelLoader)
    return {
      body: parts.body!,
      mane: parts.mane!,
      horn: parts.horn!,
      skeleton
    };
  }

  /**
   * Get the root group of the model
   * @returns The root THREE.Group
   */
  getRoot(): THREE.Group {
    return this.root;
  }

  /**
   * Get references to the model parts
   * @returns UnicornModelParts structure
   */
  getParts(): UnicornModelParts {
    return this.parts;
  }

  /**
   * Get the animation mixer if available
   * @returns AnimationMixer or undefined
   */
  getMixer(): THREE.AnimationMixer | undefined {
    return this.mixer;
  }

  /**
   * Update the model (for animations)
   * @param deltaTime - Time elapsed since last update in seconds
   */
  update(deltaTime: number): void {
    if (this.mixer) {
      this.mixer.update(deltaTime);
    }
  }
}
