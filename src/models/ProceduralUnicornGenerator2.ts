import * as THREE from 'three';

export class ProceduralUnicornGenerator2 {
  private scene: THREE.Scene;
  private unicornGroup: THREE.Group;
  private particles: THREE.Points;
  private time: number = 0;
  private bodyMaterial: THREE.MeshStandardMaterial;
  private maneMaterials: THREE.MeshStandardMaterial[] = [];
  private hornMaterial: THREE.MeshStandardMaterial;
  private tailMaterial: THREE.MeshStandardMaterial;

  constructor(scene: THREE.Scene) {
    this.scene = scene;
    this.unicornGroup = new THREE.Group();
    
    // Initialize materials
    this.bodyMaterial = new THREE.MeshStandardMaterial({
      color: 0xffd1dc,
      roughness: 0.3,
      metalness: 0.2,
    });
    
    this.hornMaterial = new THREE.MeshStandardMaterial({
      color: 0xffd700,
      emissive: 0xffaa00,
      emissiveIntensity: 0.5,
      roughness: 0.1,
      metalness: 0.8,
    });
    
    this.tailMaterial = new THREE.MeshStandardMaterial({
      color: 0xff69b4,
      roughness: 0.5,
      metalness: 0.3,
    });
    
    this.particles = this.createParticles();
    this.buildUnicorn();
  }

  private buildUnicorn(): void {
    // Body - main torso
    const bodyGeometry = new THREE.BoxGeometry(2, 1.2, 1);
    const body = new THREE.Mesh(bodyGeometry, this.bodyMaterial);
    body.position.set(0, 1.5, 0);
    body.castShadow = true;
    this.unicornGroup.add(body);

    // Neck
    const neckGeometry = new THREE.BoxGeometry(0.6, 1, 0.6);
    const neck = new THREE.Mesh(neckGeometry, this.bodyMaterial);
    neck.position.set(0.8, 2, 0);
    neck.rotation.z = -0.3;
    neck.castShadow = true;
    this.unicornGroup.add(neck);

    // Head
    const headGeometry = new THREE.BoxGeometry(0.8, 0.8, 0.7);
    const head = new THREE.Mesh(headGeometry, this.bodyMaterial);
    head.position.set(1.3, 2.6, 0);
    head.castShadow = true;
    this.unicornGroup.add(head);

    // Snout
    const snoutGeometry = new THREE.BoxGeometry(0.5, 0.4, 0.5);
    const snout = new THREE.Mesh(snoutGeometry, this.bodyMaterial);
    snout.position.set(1.7, 2.4, 0);
    snout.castShadow = true;
    this.unicornGroup.add(snout);

    // Horn - magical!
    const hornGeometry = new THREE.ConeGeometry(0.15, 0.8, 4);
    const horn = new THREE.Mesh(hornGeometry, this.hornMaterial);
    horn.position.set(1.5, 3.3, 0);
    horn.rotation.z = -0.5;
    horn.castShadow = true;
    this.unicornGroup.add(horn);

    // Store horn reference for particle positioning
    (this.unicornGroup as any).horn = horn;

    // Ears
    const earGeometry = new THREE.ConeGeometry(0.15, 0.4, 3);
    const leftEar = new THREE.Mesh(earGeometry, this.bodyMaterial);
    leftEar.position.set(1.2, 3.1, -0.25);
    leftEar.rotation.z = -0.3;
    leftEar.castShadow = true;
    this.unicornGroup.add(leftEar);

    const rightEar = new THREE.Mesh(earGeometry, this.bodyMaterial);
    rightEar.position.set(1.2, 3.1, 0.25);
    rightEar.rotation.z = -0.3;
    rightEar.castShadow = true;
    this.unicornGroup.add(rightEar);

    // Eyes
    const eyeGeometry = new THREE.SphereGeometry(0.1, 8, 8);
    const eyeMaterial = new THREE.MeshStandardMaterial({ color: 0x000000 });
    
    const leftEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
    leftEye.position.set(1.6, 2.7, -0.25);
    this.unicornGroup.add(leftEye);

    const rightEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
    rightEye.position.set(1.6, 2.7, 0.25);
    this.unicornGroup.add(rightEye);

    // Legs
    const legGeometry = new THREE.BoxGeometry(0.3, 1.2, 0.3);
    const legMaterial = new THREE.MeshStandardMaterial({
      color: 0xffb6c1,
      roughness: 0.4,
      metalness: 0.1,
    });

    const legPositions = [
      { x: 0.6, z: -0.4 },  // front left
      { x: 0.6, z: 0.4 },   // front right
      { x: -0.6, z: -0.4 }, // back left
      { x: -0.6, z: 0.4 },  // back right
    ];

    legPositions.forEach((pos) => {
      const leg = new THREE.Mesh(legGeometry, legMaterial);
      leg.position.set(pos.x, 0.6, pos.z);
      leg.castShadow = true;
      this.unicornGroup.add(leg);
    });

    // Tail - multiple segments for flow
    const tailSegmentGeometry = new THREE.BoxGeometry(0.2, 0.6, 0.2);

    for (let i = 0; i < 3; i++) {
      const segment = new THREE.Mesh(tailSegmentGeometry, this.tailMaterial);
      segment.position.set(-1.2 - i * 0.3, 1.8 - i * 0.2, 0);
      segment.rotation.z = 0.3 + i * 0.2;
      segment.castShadow = true;
      segment.name = `tail${i}`;
      this.unicornGroup.add(segment);
    }

    // Mane - colorful blocks
    const maneColors = [0xff1493, 0x9370db, 0x00ced1, 0xffd700];
    const maneGeometry = new THREE.BoxGeometry(0.3, 0.5, 0.2);

    for (let i = 0; i < 4; i++) {
      const maneMaterial = new THREE.MeshStandardMaterial({
        color: maneColors[i],
        roughness: 0.4,
        metalness: 0.2,
      });
      this.maneMaterials.push(maneMaterial);
      const maneSegment = new THREE.Mesh(maneGeometry, maneMaterial);
      maneSegment.position.set(0.9 - i * 0.2, 2.5 + Math.sin(i) * 0.2, -0.4);
      maneSegment.rotation.z = -0.2;
      maneSegment.castShadow = true;
      this.unicornGroup.add(maneSegment);
    }

    this.scene.add(this.unicornGroup);
  }

  private createParticles(): THREE.Points {
    const particleCount = 100;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const sizes = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      positions[i3] = (Math.random() - 0.5) * 0.5;
      positions[i3 + 1] = Math.random() * 1.5;
      positions[i3 + 2] = (Math.random() - 0.5) * 0.5;

      // Pastel sparkle colors
      const colorChoice = Math.random();
      if (colorChoice < 0.33) {
        colors[i3] = 1; colors[i3 + 1] = 0.84; colors[i3 + 2] = 0; // Gold
      } else if (colorChoice < 0.66) {
        colors[i3] = 1; colors[i3 + 1] = 0.71; colors[i3 + 2] = 0.76; // Pink
      } else {
        colors[i3] = 0.58; colors[i3 + 1] = 0.44; colors[i3 + 2] = 0.86; // Purple
      }

      sizes[i] = Math.random() * 0.05 + 0.02;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

    const material = new THREE.PointsMaterial({
      size: 0.05,
      vertexColors: true,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    });

    const particles = new THREE.Points(geometry, material);
    particles.position.set(1.5, 3.3, 0); // Near horn
    this.scene.add(particles);

    return particles;
  }

  public animate(deltaTime: number): void {
    this.time += deltaTime;

    // Gentle bobbing animation
    this.unicornGroup.position.y = Math.sin(this.time * 2) * 0.1;

    // Tail sway
    for (let i = 0; i < 3; i++) {
      const tail = this.unicornGroup.getObjectByName(`tail${i}`);
      if (tail) {
        tail.rotation.z = 0.3 + i * 0.2 + Math.sin(this.time * 3 + i) * 0.2;
      }
    }

    // Particle animation
    const positions = this.particles.geometry.attributes.position.array as Float32Array;
    for (let i = 0; i < positions.length; i += 3) {
      positions[i + 1] += 0.01;
      if (positions[i + 1] > 1.5) {
        positions[i + 1] = 0;
      }
      // Spiral motion
      const angle = this.time * 2 + i;
      positions[i] = Math.cos(angle) * 0.3;
      positions[i + 2] = Math.sin(angle) * 0.3;
    }
    this.particles.geometry.attributes.position.needsUpdate = true;

    // Rotate particles
    this.particles.rotation.y = this.time * 0.5;
  }

  public getGroup(): THREE.Group {
    return this.unicornGroup;
  }

  public setBodyColor(color: string): void {
    this.bodyMaterial.color.set(color);
  }

  public setManeColor(color: string): void {
    this.maneMaterials.forEach(material => {
      material.color.set(color);
    });
  }

  public setHornColor(color: string): void {
    this.hornMaterial.color.set(color);
    this.hornMaterial.emissive.set(color);
    this.hornMaterial.emissiveIntensity = 0.3;
  }

  public setTailColor(color: string): void {
    this.tailMaterial.color.set(color);
  }

  public dispose(): void {
    this.scene.remove(this.unicornGroup);
    this.scene.remove(this.particles);
    
    this.unicornGroup.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.geometry.dispose();
        if (Array.isArray(child.material)) {
          child.material.forEach(m => m.dispose());
        } else {
          child.material.dispose();
        }
      }
    });

    this.particles.geometry.dispose();
    (this.particles.material as THREE.Material).dispose();
  }
}
