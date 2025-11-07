import { QualitySettings } from '../types';

/**
 * QualityManager provides predefined quality presets and utilities
 * for managing rendering quality settings.
 */
export class QualityManager {
  /**
   * Low quality preset - optimized for performance on low-end devices
   */
  static readonly LOW: QualitySettings = {
    shadowMapSize: 1024,
    antialias: false,
    pixelRatio: 1,
    maxLights: 2
  };

  /**
   * Medium quality preset - balanced quality and performance
   */
  static readonly MEDIUM: QualitySettings = {
    shadowMapSize: 2048,
    antialias: true,
    pixelRatio: Math.min(window.devicePixelRatio, 1.5),
    maxLights: 3
  };

  /**
   * High quality preset - maximum visual quality
   */
  static readonly HIGH: QualitySettings = {
    shadowMapSize: 4096,
    antialias: true,
    pixelRatio: Math.min(window.devicePixelRatio, 2),
    maxLights: 3
  };

  /**
   * Get a quality preset by name
   * @param preset - The quality preset name ('low', 'medium', or 'high')
   * @returns The corresponding QualitySettings object
   */
  static getPreset(preset: 'low' | 'medium' | 'high'): QualitySettings {
    switch (preset) {
      case 'low':
        return { ...QualityManager.LOW };
      case 'medium':
        return { ...QualityManager.MEDIUM };
      case 'high':
        return { ...QualityManager.HIGH };
      default:
        return { ...QualityManager.MEDIUM };
    }
  }

  /**
   * Get the auto-detected quality based on device capabilities
   * @returns QualitySettings appropriate for the current device
   */
  static getAutoQuality(): QualitySettings {
    // Check if mobile device
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
      navigator.userAgent
    );

    // Check for high-end device indicators
    const hasHighDPI = window.devicePixelRatio >= 2;
    const hasGoodMemory = (navigator as any).deviceMemory 
      ? (navigator as any).deviceMemory >= 4 
      : true; // Assume good if not available

    if (isMobile) {
      // Mobile devices start at medium or low
      return hasHighDPI && hasGoodMemory 
        ? QualityManager.MEDIUM 
        : QualityManager.LOW;
    } else {
      // Desktop devices start at high or medium
      return hasGoodMemory 
        ? QualityManager.HIGH 
        : QualityManager.MEDIUM;
    }
  }

  /**
   * Compare two quality settings to determine if one is lower than the other
   * @param current - Current quality settings
   * @param target - Target quality settings to compare
   * @returns true if target is lower quality than current
   */
  static isLowerQuality(current: QualitySettings, target: QualitySettings): boolean {
    // Simple heuristic: compare shadow map size as primary indicator
    return target.shadowMapSize < current.shadowMapSize;
  }

  /**
   * Get the next lower quality preset from the current settings
   * @param current - Current quality settings
   * @returns Lower quality settings, or the same if already at lowest
   */
  static getNextLowerQuality(current: QualitySettings): QualitySettings {
    if (current.shadowMapSize >= 4096) {
      return { ...QualityManager.MEDIUM };
    } else if (current.shadowMapSize >= 2048) {
      return { ...QualityManager.LOW };
    } else {
      return { ...current }; // Already at lowest
    }
  }

  /**
   * Get the next higher quality preset from the current settings
   * @param current - Current quality settings
   * @returns Higher quality settings, or the same if already at highest
   */
  static getNextHigherQuality(current: QualitySettings): QualitySettings {
    if (current.shadowMapSize <= 1024) {
      return { ...QualityManager.MEDIUM };
    } else if (current.shadowMapSize <= 2048) {
      return { ...QualityManager.HIGH };
    } else {
      return { ...current }; // Already at highest
    }
  }
}
