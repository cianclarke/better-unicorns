// Type definitions for the Unicorn Renderer
// This file will contain all TypeScript interfaces and types

export interface UnicornRendererConfig {
  container: HTMLElement;
  modelUrl?: string;
  initialColors?: ColorConfig;
  enableShadows?: boolean;
  autoRotate?: boolean;
  qualityPreset?: 'low' | 'medium' | 'high' | 'auto';
}

export interface ColorConfig {
  body?: string;
  mane?: string;
  horn?: string;
}

export interface ControlsConfig {
  enableZoom: boolean;
  enableRotate: boolean;
  enablePan: boolean;
  autoRotate: boolean;
  dampingFactor: number;
}

export interface RenderConfig {
  container: HTMLElement;
  width?: number;
  height?: number;
  backgroundColor?: string;
  modelUrl: string;
  initialColors: ColorConfig;
  quality: QualitySettings;
  controls: ControlsConfig;
}

export interface QualitySettings {
  shadowMapSize: number;
  antialias: boolean;
  pixelRatio: number;
  maxLights: number;
}

export interface PerformanceSettings {
  targetFPS: number;
  monitorInterval: number;
}

export interface RendererEvent {
  type: EventType;
  timestamp: number;
  data?: any;
}

export type EventType = 
  | 'initialized'
  | 'modelLoaded'
  | 'colorChanged'
  | 'poseChanged'
  | 'cameraChanged'
  | 'performanceWarning'
  | 'error';

export interface UnicornModelParts {
  body: THREE.Mesh;
  mane: THREE.Mesh;
  horn: THREE.Mesh;
  skeleton?: THREE.Skeleton;
}

export interface Pose {
  name: string;
  rotations: Map<string, THREE.Quaternion>;
  positions?: Map<string, THREE.Vector3>;
}

export enum ErrorCode {
  WEBGL_NOT_SUPPORTED = 'WEBGL_NOT_SUPPORTED',
  MODEL_LOAD_FAILED = 'MODEL_LOAD_FAILED',
  INVALID_CONFIGURATION = 'INVALID_CONFIGURATION',
  RENDER_FAILED = 'RENDER_FAILED',
  ANIMATION_ERROR = 'ANIMATION_ERROR'
}

export class RendererError extends Error {
  code: ErrorCode;
  recoverable: boolean;

  constructor(message: string, code: ErrorCode, recoverable: boolean = false) {
    super(message);
    this.name = 'RendererError';
    this.code = code;
    this.recoverable = recoverable;
  }
}
