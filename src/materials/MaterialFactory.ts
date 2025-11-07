import * as THREE from 'three';

/**
 * MaterialFactory creates and manages PBR materials for unicorn model parts
 */
export class MaterialFactory {
  /**
   * Create material for the unicorn body
   * @param color - Color in hex string format (e.g., '#ffffff')
   * @returns MeshStandardMaterial configured for body
   */
  createBodyMaterial(color: string): THREE.MeshStandardMaterial {
    return new THREE.MeshStandardMaterial({
      color: new THREE.Color(color),
      roughness: 0.7,
      metalness: 0
    });
  }

  /**
   * Create material for the unicorn mane
   * @param color - Color in hex string format (e.g., '#ff69b4')
   * @returns MeshStandardMaterial configured for mane
   */
  createManeMaterial(color: string): THREE.MeshStandardMaterial {
    return new THREE.MeshStandardMaterial({
      color: new THREE.Color(color),
      roughness: 0.9,
      metalness: 0
    });
  }

  /**
   * Create material for the unicorn horn
   * @param color - Color in hex string format (e.g., '#ffd700')
   * @returns MeshStandardMaterial configured for horn
   */
  createHornMaterial(color: string): THREE.MeshStandardMaterial {
    return new THREE.MeshStandardMaterial({
      color: new THREE.Color(color),
      roughness: 0.2,
      metalness: 0.8
    });
  }

  /**
   * Apply materials to unicorn model parts
   * @param parts - UnicornModelParts structure with mesh references
   * @param colors - ColorConfig with body, mane, and horn colors
   */
  applyMaterials(
    parts: { body: THREE.Mesh; mane: THREE.Mesh; horn: THREE.Mesh },
    colors: { body?: string; mane?: string; horn?: string }
  ): void {
    const bodyColor = colors.body || '#ffffff';
    const maneColor = colors.mane || '#ff69b4';
    const hornColor = colors.horn || '#ffd700';

    parts.body.material = this.createBodyMaterial(bodyColor);
    parts.mane.material = this.createManeMaterial(maneColor);
    parts.horn.material = this.createHornMaterial(hornColor);
  }
}
