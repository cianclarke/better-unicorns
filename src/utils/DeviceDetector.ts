/**
 * DeviceDetector provides capability detection for WebGL, device type,
 * and hardware limitations to help optimize rendering settings.
 */
export class DeviceDetector {
  private static webglSupport: boolean | null = null;
  private static webgl2Support: boolean | null = null;
  private static maxTextureSize: number | null = null;
  private static isMobileDevice: boolean | null = null;
  private static hasTouchSupport: boolean | null = null;

  /**
   * Check if WebGL is supported in the current browser.
   * @returns true if WebGL is available, false otherwise
   */
  static checkWebGL(): boolean {
    if (this.webglSupport !== null) {
      return this.webglSupport;
    }

    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      this.webglSupport = gl !== null && gl !== undefined;
      return this.webglSupport;
    } catch (e) {
      this.webglSupport = false;
      return false;
    }
  }

  /**
   * Check if WebGL 2.0 is supported in the current browser.
   * @returns true if WebGL 2.0 is available, false otherwise
   */
  static checkWebGL2(): boolean {
    if (this.webgl2Support !== null) {
      return this.webgl2Support;
    }

    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl2');
      this.webgl2Support = gl !== null && gl !== undefined;
      return this.webgl2Support;
    } catch (e) {
      this.webgl2Support = false;
      return false;
    }
  }

  /**
   * Get the maximum texture size supported by the GPU.
   * @returns The maximum texture size in pixels, or 2048 as a safe fallback
   */
  static getMaxTextureSize(): number {
    if (this.maxTextureSize !== null) {
      return this.maxTextureSize;
    }

    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') as WebGLRenderingContext | null;
      
      if (gl) {
        this.maxTextureSize = gl.getParameter(gl.MAX_TEXTURE_SIZE) as number;
        return this.maxTextureSize;
      }
    } catch (e) {
      console.warn('Failed to query max texture size:', e);
    }

    // Safe fallback for older devices
    this.maxTextureSize = 2048;
    return this.maxTextureSize;
  }

  /**
   * Detect if the current device is a mobile device.
   * Uses user agent detection and screen size heuristics.
   * @returns true if the device is likely a mobile device
   */
  static isMobile(): boolean {
    if (this.isMobileDevice !== null) {
      return this.isMobileDevice;
    }

    // Check user agent for mobile indicators
    const userAgent = navigator.userAgent || navigator.vendor || (window as any).opera;
    const mobileRegex = /android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini/i;
    const isMobileUA = mobileRegex.test(userAgent.toLowerCase());

    // Check screen size as additional heuristic
    const isSmallScreen = window.innerWidth <= 768;

    // Consider it mobile if either condition is true
    this.isMobileDevice = isMobileUA || (isSmallScreen && this.supportsTouch());
    return this.isMobileDevice;
  }

  /**
   * Check if the device supports touch input.
   * @returns true if touch events are supported
   */
  static supportsTouch(): boolean {
    if (this.hasTouchSupport !== null) {
      return this.hasTouchSupport;
    }

    // Check for touch event support
    const hasTouchEvents = 'ontouchstart' in window || 
                          navigator.maxTouchPoints > 0 || 
                          (navigator as any).msMaxTouchPoints > 0;

    this.hasTouchSupport = hasTouchEvents;
    return this.hasTouchSupport;
  }

  /**
   * Check if the device supports float textures.
   * Useful for advanced rendering techniques.
   * @returns true if float textures are supported
   */
  static supportsFloatTextures(): boolean {
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') as WebGLRenderingContext | null;
      
      if (!gl) {
        return false;
      }

      // Check for OES_texture_float extension
      const ext = gl.getExtension('OES_texture_float');
      return ext !== null;
    } catch (e) {
      return false;
    }
  }

  /**
   * Get the device pixel ratio, capped at a reasonable maximum.
   * @param maxRatio Maximum pixel ratio to return (default: 2)
   * @returns The device pixel ratio, capped at maxRatio
   */
  static getPixelRatio(maxRatio: number = 2): number {
    return Math.min(window.devicePixelRatio || 1, maxRatio);
  }

  /**
   * Get recommended default quality preset based on device capabilities.
   * @returns 'low', 'medium', or 'high' quality preset
   */
  static getRecommendedQualityPreset(): 'low' | 'medium' | 'high' {
    // Mobile devices get lower quality by default
    if (this.isMobile()) {
      return 'low';
    }

    // Check GPU capabilities
    const maxTextureSize = this.getMaxTextureSize();
    const hasWebGL2 = this.checkWebGL2();

    // High-end desktop
    if (hasWebGL2 && maxTextureSize >= 8192) {
      return 'high';
    }

    // Mid-range desktop
    if (maxTextureSize >= 4096) {
      return 'medium';
    }

    // Low-end or older devices
    return 'low';
  }

  /**
   * Get a summary of device capabilities for debugging.
   * @returns Object containing all detected capabilities
   */
  static getCapabilities() {
    return {
      webgl: this.checkWebGL(),
      webgl2: this.checkWebGL2(),
      maxTextureSize: this.getMaxTextureSize(),
      isMobile: this.isMobile(),
      supportsTouch: this.supportsTouch(),
      supportsFloatTextures: this.supportsFloatTextures(),
      pixelRatio: window.devicePixelRatio || 1,
      recommendedQuality: this.getRecommendedQualityPreset(),
      userAgent: navigator.userAgent,
      screenSize: {
        width: window.innerWidth,
        height: window.innerHeight
      }
    };
  }

  /**
   * Reset all cached detection results.
   * Useful for testing or when device capabilities might change.
   */
  static reset(): void {
    this.webglSupport = null;
    this.webgl2Support = null;
    this.maxTextureSize = null;
    this.isMobileDevice = null;
    this.hasTouchSupport = null;
  }
}
