import * as THREE from 'three';
import { ProceduralUnicornGenerator2 } from '../models/ProceduralUnicornGenerator2';

export class UnicornRenderer2 {
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private unicornGenerator: ProceduralUnicornGenerator2;
  private platform: THREE.Mesh;
  private animationId: number | null = null;
  private clock: THREE.Clock;
  private cameraAngle: number = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.clock = new THREE.Clock();

    // Renderer setup
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.2;

    // Scene
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x87ceeb); // Sky blue
    this.scene.fog = new THREE.Fog(0x87ceeb, 10, 50);

    // Camera
    this.camera = new THREE.PerspectiveCamera(
      50,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    this.camera.position.set(5, 3, 5);
    this.camera.lookAt(0, 1.5, 0);

    // Lighting
    this.setupLighting();

    // Platform
    this.platform = this.createPlatform();
    this.scene.add(this.platform);

    // Unicorn
    this.unicornGenerator = new ProceduralUnicornGenerator2(this.scene);

    // Event listeners
    window.addEventListener('resize', this.handleResize.bind(this));
  }

  private setupLighting(): void {
    // Ambient light - pastel tone
    const ambientLight = new THREE.AmbientLight(0xffd1dc, 0.6);
    this.scene.add(ambientLight);

    // Main directional light - warm
    const mainLight = new THREE.DirectionalLight(0xfff5e1, 1.2);
    mainLight.position.set(5, 8, 3);
    mainLight.castShadow = true;
    mainLight.shadow.mapSize.width = 2048;
    mainLight.shadow.mapSize.height = 2048;
    mainLight.shadow.camera.near = 0.5;
    mainLight.shadow.camera.far = 50;
    mainLight.shadow.camera.left = -10;
    mainLight.shadow.camera.right = 10;
    mainLight.shadow.camera.top = 10;
    mainLight.shadow.camera.bottom = -10;
    this.scene.add(mainLight);

    // Accent light - neon purple
    const accentLight1 = new THREE.PointLight(0xff00ff, 1, 15);
    accentLight1.position.set(-3, 3, 3);
    this.scene.add(accentLight1);

    // Accent light - neon cyan
    const accentLight2 = new THREE.PointLight(0x00ffff, 1, 15);
    accentLight2.position.set(3, 3, -3);
    this.scene.add(accentLight2);

    // Rim light - golden
    const rimLight = new THREE.DirectionalLight(0xffd700, 0.8);
    rimLight.position.set(-5, 2, -5);
    this.scene.add(rimLight);
  }

  private createPlatform(): THREE.Mesh {
    // Floating platform with grass-like appearance
    const platformGeometry = new THREE.CylinderGeometry(4, 4, 0.5, 8);
    const platformMaterial = new THREE.MeshStandardMaterial({
      color: 0x90ee90,
      roughness: 0.8,
      metalness: 0.1,
    });
    const platform = new THREE.Mesh(platformGeometry, platformMaterial);
    platform.position.y = -0.25;
    platform.receiveShadow = true;
    platform.castShadow = true;

    // Add some decorative blocks on platform
    const decorGeometry = new THREE.BoxGeometry(0.3, 0.3, 0.3);
    const decorColors = [0xff69b4, 0xffd700, 0x9370db, 0x00ced1];
    
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const radius = 3.2;
      const decorMaterial = new THREE.MeshStandardMaterial({
        color: decorColors[i % decorColors.length],
        roughness: 0.3,
        metalness: 0.5,
      });
      const decor = new THREE.Mesh(decorGeometry, decorMaterial);
      decor.position.set(
        Math.cos(angle) * radius,
        0.15,
        Math.sin(angle) * radius
      );
      decor.castShadow = true;
      platform.add(decor);
    }

    return platform;
  }

  private handleResize(): void {
    const width = window.innerWidth;
    const height = window.innerHeight;

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();

    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  }

  private animate(): void {
    this.animationId = requestAnimationFrame(this.animate.bind(this));

    const deltaTime = this.clock.getDelta();

    // Animate unicorn
    this.unicornGenerator.animate(deltaTime);

    // Camera orbit
    this.cameraAngle += deltaTime * 0.3;
    const radius = 7;
    this.camera.position.x = Math.cos(this.cameraAngle) * radius;
    this.camera.position.z = Math.sin(this.cameraAngle) * radius;
    this.camera.position.y = 3 + Math.sin(this.cameraAngle * 0.5) * 0.5;
    this.camera.lookAt(0, 1.5, 0);

    // Rotate platform slowly
    this.platform.rotation.y += deltaTime * 0.1;

    this.renderer.render(this.scene, this.camera);
  }

  public start(): void {
    if (!this.animationId) {
      this.clock.start();
      this.animate();
    }
  }

  public stop(): void {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
  }

  public dispose(): void {
    this.stop();
    window.removeEventListener('resize', this.handleResize.bind(this));
    
    this.unicornGenerator.dispose();
    
    this.platform.geometry.dispose();
    (this.platform.material as THREE.Material).dispose();
    
    this.renderer.dispose();
  }
}
