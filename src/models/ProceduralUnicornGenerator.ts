import * as THREE from 'three';

/**
 * ProceduralUnicornGenerator creates a unicorn model from Three.js primitives
 * Used as a fallback when glTF model loading fails
 */
export class ProceduralUnicornGenerator {
  private bodyMaterial: THREE.MeshStandardMaterial;
  private maneMaterial: THREE.MeshStandardMaterial;
  private hornMaterial: THREE.MeshStandardMaterial;
  private eyeMaterial: THREE.MeshStandardMaterial;

  constructor() {
    // Create default materials
    this.bodyMaterial = new THREE.MeshStandardMaterial({ 
      color: 0xfef7ff,
      roughness: 0.7,
      metalness: 0
    });
    
    this.maneMaterial = new THREE.MeshStandardMaterial({ 
      color: 0x792cb8,
      roughness: 0.9,
      metalness: 0
    });
    
    this.hornMaterial = new THREE.MeshStandardMaterial({ 
      color: 0xfc9cff,
      roughness: 0.2,
      metalness: 0.8
    });
    
    this.eyeMaterial = new THREE.MeshStandardMaterial({ 
      color: 0x242c38,
      roughness: 0.5,
      metalness: 0
    });
  }

  /**
   * Create the main body of the unicorn
   * @returns Group containing body and legs
   */
  private createBody(): THREE.Group {
    const bodyGroup = new THREE.Group();
    
    // Main body - 12x10x10 units
    const bodyGeometry = new THREE.BoxGeometry(12, 10, 10);
    const bodyMain = new THREE.Mesh(bodyGeometry, this.bodyMaterial);
    bodyGroup.add(bodyMain);
    
    // Create legs
    this.createLegs(bodyGroup);
    
    return bodyGroup;
  }

  /**
   * Create four legs for the unicorn
   * @param bodyGroup - The body group to add legs to
   */
  private createLegs(bodyGroup: THREE.Group): void {
    const radiusTop = 1.5;
    const radiusBottom = 1;
    const height = 5.3;
    
    const legGeometry = new THREE.CylinderGeometry(radiusTop, radiusBottom, height, 32);
    
    // Create 4 legs with proper positioning
    for (let i = 0; i < 4; i++) {
      const leg = new THREE.Mesh(legGeometry, this.bodyMaterial);
      
      // Position legs under body
      // Front legs (i < 2) and back legs (i >= 2)
      const xPos = i < 2 ? 4 : -4;  // Front at +4, back at -4
      const zPos = i % 2 === 0 ? -3.5 : 3.5;  // Left and right spacing
      
      leg.position.set(xPos, -7.65, zPos);  // -7.65 = -5 (half body height) - 2.65 (half leg height)
      
      bodyGroup.add(leg);
    }
  }

  /**
   * Create the head of the unicorn with neck, eyes, ears, and horn
   * @returns Group containing head and all facial features
   */
  private createHead(): THREE.Group {
    const headGroup = new THREE.Group();
    
    // Main head - 8x12x8 units
    const headGeometry = new THREE.BoxGeometry(8, 12, 8);
    const headMain = new THREE.Mesh(headGeometry, this.bodyMaterial);
    
    headMain.position.set(4, -6, 0);  // Position relative to head group
    headGroup.add(headMain);
    
    // Neck connection - 1.5x4x8 units
    const neckGeometry = new THREE.BoxGeometry(1.5, 4, 8);
    const neck = new THREE.Mesh(neckGeometry, this.bodyMaterial);
    neck.position.set(-0.75, -2, 0);
    headGroup.add(neck);
    
    // Add features
    this.createEyes(headGroup);
    this.createEars(headGroup);
    this.createHorn(headGroup);
    
    // Position head group relative to body
    headGroup.position.set(4, 10, 0);
    
    return headGroup;
  }

  /**
   * Create the horn on the forehead
   * @param headGroup - The head group to add horn to
   */
  private createHorn(headGroup: THREE.Group): void {
    const hornGeometry = new THREE.ConeGeometry(2, 6, 6);
    const horn = new THREE.Mesh(hornGeometry, this.hornMaterial);
    
    // Position on forehead and rotate to point forward
    horn.position.set(11, -6, 0);  // On forehead (x=11 = 4 + 8/2 + some offset)
    horn.rotation.z = -Math.PI / 2;  // Rotate to point forward
    
    headGroup.add(horn);
  }

  /**
   * Create two eyes
   * @param headGroup - The head group to add eyes to
   */
  private createEyes(headGroup: THREE.Group): void {
    const eyeGeometry = new THREE.SphereGeometry(1.125, 12, 12);
    
    // Create left and right eyes
    for (let i = 0; i < 2; i++) {
      const eye = new THREE.Mesh(eyeGeometry, this.eyeMaterial);
      const zPos = i === 0 ? -4 : 4;  // Left and right
      
      eye.position.set(8.5, -6, zPos);  // On front of head
      headGroup.add(eye);
    }
  }

  /**
   * Create two ears
   * @param headGroup - The head group to add ears to
   */
  private createEars(headGroup: THREE.Group): void {
    const earGeometry = new THREE.ConeGeometry(1.5, 4, 32);
    
    // Create left and right ears
    for (let i = 0; i < 2; i++) {
      const ear = new THREE.Mesh(earGeometry, this.bodyMaterial);
      const zPos = i === 0 ? -2.4 : 2.4;  // Left and right
      
      ear.position.set(8, 1.2, zPos);  // On top of head
      ear.rotation.z = -Math.PI / 6;  // Tilt slightly
      
      headGroup.add(ear);
    }
  }

  /**
   * Create a flowing tail using multiple spheres
   * @returns Group containing tail spheres
   */
  private createTail(): THREE.Group {
    const tailGroup = new THREE.Group();
    
    // Create 5 spheres with varying sizes to create flowing tail
    const tailSpheres = [
      { radius: 2, position: new THREE.Vector3(-7.5, 0, 0) },
      { radius: 2.8, position: new THREE.Vector3(-9, -0.5, -0.5) },
      { radius: 2.5, position: new THREE.Vector3(-9.5, -2.1, 0) },
      { radius: 2, position: new THREE.Vector3(-11, -2, -1.1) },
      { radius: 2, position: new THREE.Vector3(-10.5, -3.7, 0) }
    ];
    
    tailSpheres.forEach(({ radius, position }) => {
      const geometry = new THREE.SphereGeometry(radius, 20, 20);
      const sphere = new THREE.Mesh(geometry, this.maneMaterial);
      sphere.position.copy(position);
      tailGroup.add(sphere);
    });
    
    // Position tail group relative to body
    tailGroup.position.set(0, 3, 0);
    
    return tailGroup;
  }

  /**
   * Generate a complete procedural unicorn model
   * @returns Group containing the complete unicorn with named parts
   */
  generate(): THREE.Group {
    const unicornGroup = new THREE.Group();
    
    // Create all parts
    const bodyGroup = this.createBody();
    const headGroup = this.createHead();
    const tailGroup = this.createTail();
    
    // Create named meshes that parseModelParts can find
    // We need to create single meshes with proper names for each part
    
    // Body mesh - combine all body parts into one named mesh
    const bodyMesh = new THREE.Mesh(
      new THREE.BoxGeometry(12, 10, 10),
      this.bodyMaterial
    );
    bodyMesh.name = 'Body';
    
    // Mane mesh - use first tail sphere as representative
    const maneMesh = new THREE.Mesh(
      new THREE.SphereGeometry(2, 20, 20),
      this.maneMaterial
    );
    maneMesh.name = 'Mane';
    maneMesh.position.set(-7.5, 3, 0);
    
    // Horn mesh - create a separate horn mesh
    const hornMesh = new THREE.Mesh(
      new THREE.ConeGeometry(2, 6, 6),
      this.hornMaterial
    );
    hornMesh.name = 'Horn';
    hornMesh.position.set(15, 4, 0);  // Position on forehead
    hornMesh.rotation.z = -Math.PI / 2;
    
    // Add all parts to main group
    unicornGroup.add(bodyGroup);
    unicornGroup.add(headGroup);
    unicornGroup.add(tailGroup);
    
    // Add the named meshes for material assignment
    unicornGroup.add(bodyMesh);
    unicornGroup.add(maneMesh);
    unicornGroup.add(hornMesh);
    
    // Scale down the entire model to fit within camera constraints
    // Camera max distance is 15 units, so scale to ~2-3 units tall
    const scaleFactor = 0.15;
    unicornGroup.scale.set(scaleFactor, scaleFactor, scaleFactor);
    
    // Center the model vertically (adjust for scaled height)
    unicornGroup.position.set(0, -0.5, 0);
    
    console.log('Procedural unicorn model generated successfully');
    
    return unicornGroup;
  }
}
