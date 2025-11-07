import * as THREE from 'three';

/**
 * SceneManager handles the Three.js scene, camera, renderer, and lighting setup
 */
export class SceneManager {
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private lights: Map<string, THREE.Light>;
  private container: HTMLElement;

  constructor(container: HTMLElement) {
    this.container = container;
    this.lights = new Map();
    
    // Initialize core Three.js components
    this.scene = new THREE.Scene();
    this.camera = this.createCamera();
    this.renderer = this.createRenderer();
    
    // Set up lighting
    this.setupLights();
    
    // Append renderer to container
    this.container.appendChild(this.renderer.domElement);
  }

  /**
   * Create and configure the perspective camera
   */
  private createCamera(): THREE.PerspectiveCamera {
    const aspect = this.container.clientWidth / this.container.clientHeight;
    const camera = new THREE.PerspectiveCamera(75, aspect, 0.1, 1000);
    camera.position.set(0, 5, 10);
    camera.lookAt(0, 0, 0);
    return camera;
  }

  /**
   * Create and configure the WebGL renderer
   */
  private createRenderer(): THREE.WebGLRenderer {
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true
    });
    
    // Enable shadow mapping with graceful degradation
    try {
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    } catch (error) {
      console.warn('Shadow mapping not supported, continuing without shadows:', error);
      renderer.shadowMap.enabled = false;
    }
    
    // Set pixel ratio and size
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(this.container.clientWidth, this.container.clientHeight);
    
    return renderer;
  }

  /**
   * Set up the lighting system with key, fill, and rim lights
   */
  private setupLights(): void {
    // Key Light: Directional light with shadow casting
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1.5);
    directionalLight.position.set(5, 10, 5);
    
    // Try to enable shadows with graceful degradation
    try {
      if (this.renderer.shadowMap.enabled) {
        directionalLight.castShadow = true;
        
        // Configure shadow map size to 2048x2048
        directionalLight.shadow.mapSize.width = 2048;
        directionalLight.shadow.mapSize.height = 2048;
        directionalLight.shadow.camera.near = 0.5;
        directionalLight.shadow.camera.far = 50;
        directionalLight.shadow.camera.left = -10;
        directionalLight.shadow.camera.right = 10;
        directionalLight.shadow.camera.top = 10;
        directionalLight.shadow.camera.bottom = -10;
      }
    } catch (error) {
      console.warn('Failed to configure shadows on directional light, continuing without shadows:', error);
      directionalLight.castShadow = false;
    }
    
    this.scene.add(directionalLight);
    this.lights.set('directional', directionalLight);
    
    // Fill Light: Ambient light for overall illumination
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    this.scene.add(ambientLight);
    this.lights.set('ambient', ambientLight);
    
    // Rim Light: Point light with slight blue tint
    const pointLight = new THREE.PointLight(0xaaccff, 0.8);
    pointLight.position.set(-5, 5, -5);
    this.scene.add(pointLight);
    this.lights.set('rim', pointLight);
  }

  /**
   * Add an object to the scene
   */
  addToScene(object: THREE.Object3D): void {
    this.scene.add(object);
  }

  /**
   * Remove an object from the scene
   */
  removeFromScene(object: THREE.Object3D): void {
    this.scene.remove(object);
  }

  /**
   * Handle window resize events
   */
  resize(width?: number, height?: number): void {
    const w = width || this.container.clientWidth;
    const h = height || this.container.clientHeight;
    
    // Update camera aspect ratio
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    
    // Update renderer size
    this.renderer.setSize(w, h);
  }

  /**
   * Execute the rendering pass
   */
  render(): void {
    try {
      this.renderer.render(this.scene, this.camera);
    } catch (error) {
      console.error('Render failed:', error);
      // Don't throw - allow the render loop to continue
      // This provides graceful degradation if a single frame fails
    }
  }

  /**
   * Get the Three.js scene
   */
  getScene(): THREE.Scene {
    return this.scene;
  }

  /**
   * Get the camera
   */
  getCamera(): THREE.PerspectiveCamera {
    return this.camera;
  }

  /**
   * Get the renderer
   */
  getRenderer(): THREE.WebGLRenderer {
    return this.renderer;
  }

  /**
   * Get a specific light by name
   */
  getLight(name: string): THREE.Light | undefined {
    return this.lights.get(name);
  }

  /**
   * Clean up resources
   */
  dispose(): void {
    this.renderer.dispose();
    if (this.container.contains(this.renderer.domElement)) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
