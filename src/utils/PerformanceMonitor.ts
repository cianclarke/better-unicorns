import { QualitySettings } from '../types';

/**
 * PerformanceMonitor tracks FPS and provides quality recommendations
 * based on current performance metrics.
 */
export class PerformanceMonitor {
  private frameCount: number = 0;
  private lastTime: number = performance.now();
  private currentFPS: number = 60;
  private frameTimes: number[] = [];
  private readonly maxFrameSamples: number = 60;
  private readonly targetFPS: number = 30;

  /**
   * Update the performance monitor with the current frame.
   * Should be called once per frame in the render loop.
   */
  update(): void {
    const currentTime = performance.now();
    const deltaTime = currentTime - this.lastTime;
    
    // Calculate instantaneous FPS
    const instantFPS = deltaTime > 0 ? 1000 / deltaTime : 60;
    
    // Add to rolling window
    this.frameTimes.push(instantFPS);
    
    // Keep only the last 60 frames
    if (this.frameTimes.length > this.maxFrameSamples) {
      this.frameTimes.shift();
    }
    
    // Calculate rolling average FPS
    if (this.frameTimes.length > 0) {
      const sum = this.frameTimes.reduce((acc, fps) => acc + fps, 0);
      this.currentFPS = sum / this.frameTimes.length;
    }
    
    this.lastTime = currentTime;
    this.frameCount++;
  }

  /**
   * Get the current rolling average FPS.
   * @returns The average FPS over the last 60 frames
   */
  getFPS(): number {
    return Math.round(this.currentFPS);
  }

  /**
   * Get the recommended quality settings based on current FPS.
   * @returns QualitySettings object with recommended settings
   */
  getRecommendedQuality(): QualitySettings {
    const fps = this.getFPS();
    
    if (fps >= 55) {
      // High quality - performance is excellent
      return {
        shadowMapSize: 4096,
        antialias: true,
        pixelRatio: Math.min(window.devicePixelRatio, 2),
        maxLights: 3
      };
    } else if (fps >= 40) {
      // Medium quality - performance is good
      return {
        shadowMapSize: 2048,
        antialias: true,
        pixelRatio: Math.min(window.devicePixelRatio, 1.5),
        maxLights: 3
      };
    } else {
      // Low quality - performance is struggling
      return {
        shadowMapSize: 1024,
        antialias: false,
        pixelRatio: 1,
        maxLights: 2
      };
    }
  }

  /**
   * Check if quality should be reduced based on current performance.
   * @returns true if FPS is below the target threshold (30 FPS)
   */
  shouldReduceQuality(): boolean {
    // Only trigger if we have enough samples to be confident
    if (this.frameTimes.length < 30) {
      return false;
    }
    
    return this.getFPS() < this.targetFPS;
  }

  /**
   * Reset the performance monitor, clearing all collected data.
   */
  reset(): void {
    this.frameCount = 0;
    this.lastTime = performance.now();
    this.currentFPS = 60;
    this.frameTimes = [];
  }

  /**
   * Get the total number of frames processed.
   * @returns The total frame count
   */
  getFrameCount(): number {
    return this.frameCount;
  }
}
