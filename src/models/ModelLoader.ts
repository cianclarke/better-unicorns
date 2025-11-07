import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { ErrorCode, RendererError, UnicornModelParts } from '../types/index.js';
import { ProceduralUnicornGenerator } from './ProceduralUnicornGenerator.js';

/**
 * ModelLoader handles loading glTF models with retry logic and error handling
 * Supports Draco compression for optimized model loading
 */
export class ModelLoader {
  private loader: GLTFLoader;
  private dracoLoader: DRACOLoader;
  private maxRetries: number = 1;

  constructor() {
    this.loader = new GLTFLoader();
    
    // Set up Draco loader for compressed glTF models
    this.dracoLoader = new DRACOLoader();
    // Use CDN for Draco decoder (production-ready)
    this.dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/');
    // Optionally use local decoder if available
    // this.dracoLoader.setDecoderPath('/draco/');
    this.dracoLoader.preload();
    
    // Attach Draco loader to GLTF loader
    this.loader.setDRACOLoader(this.dracoLoader);
  }

  /**
   * Load a glTF model from the specified URL, with procedural fallback
   * @param url - Path to the glTF model file (optional)
   * @returns Promise resolving to the loaded model group
   */
  async loadModel(url?: string): Promise<THREE.Group> {
    // If no URL provided, use procedural model
    if (!url) {
      console.info('No model URL provided, using procedural unicorn model');
      return this.generateProceduralModel();
    }
    
    try {
      return await this.loadWithRetry(url, 0);
    } catch (error) {
      // Fall back to procedural model if glTF loading fails
      console.warn('glTF model loading failed, falling back to procedural model');
      console.warn('Error:', error instanceof Error ? error.message : String(error));
      return this.generateProceduralModel();
    }
  }

  /**
   * Generate a procedural unicorn model as fallback
   * @returns Group containing procedural unicorn
   */
  private generateProceduralModel(): THREE.Group {
    const generator = new ProceduralUnicornGenerator();
    return generator.generate();
  }

  /**
   * Internal method to load model with retry logic
   */
  private async loadWithRetry(url: string, attempt: number): Promise<THREE.Group> {
    try {
      console.log(`Loading model from ${url}...`);
      
      const gltf = await new Promise<any>((resolve, reject) => {
        this.loader.load(
          url,
          (gltf) => {
            console.log(`Model loaded successfully from ${url}`);
            resolve(gltf);
          },
          (progress) => {
            // Optional: Log loading progress
            if (progress.lengthComputable) {
              const percentComplete = (progress.loaded / progress.total) * 100;
              console.log(`Loading model: ${percentComplete.toFixed(1)}%`);
            }
          },
          (error) => {
            console.error(`Error loading model from ${url}:`, error);
            reject(error);
          }
        );
      });

      return gltf.scene;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      
      if (attempt < this.maxRetries) {
        console.warn(`Model load failed (attempt ${attempt + 1}/${this.maxRetries + 1}), retrying...`);
        console.warn(`Error details: ${errorMessage}`);
        
        // Wait a bit before retrying
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        return this.loadWithRetry(url, attempt + 1);
      }

      // Final failure after all retries
      console.error(`Failed to load model after ${this.maxRetries + 1} attempts`);
      
      throw new RendererError(
        `Failed to load model from ${url} after ${this.maxRetries + 1} attempts. ${errorMessage}. Please check that the model file exists and is a valid glTF file.`,
        ErrorCode.MODEL_LOAD_FAILED,
        false
      );
    }
  }

  /**
   * Dispose of loader resources
   */
  dispose(): void {
    this.dracoLoader.dispose();
  }

  /**
   * Parse loaded model to extract mesh parts by name
   * @param model - The loaded model group
   * @returns UnicornModelParts with references to body, mane, and horn meshes
   */
  parseModelParts(model: THREE.Group): UnicornModelParts {
    const parts: Partial<UnicornModelParts> = {};
    let skeleton: THREE.Skeleton | undefined;
    const foundMeshes: string[] = [];

    // Traverse the model to find named parts
    model.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        const name = child.name.toLowerCase();
        foundMeshes.push(child.name);
        
        if (name.includes('body')) {
          parts.body = child;
          console.log(`Found body mesh: ${child.name}`);
        } else if (name.includes('mane')) {
          parts.mane = child;
          console.log(`Found mane mesh: ${child.name}`);
        } else if (name.includes('horn')) {
          parts.horn = child;
          console.log(`Found horn mesh: ${child.name}`);
        }
      }

      // Check for skeleton
      if (child instanceof THREE.SkinnedMesh && child.skeleton) {
        skeleton = child.skeleton;
        console.log('Found skeleton for animations');
      }
    });

    // Validate that all required parts were found
    if (!parts.body || !parts.mane || !parts.horn) {
      const missing = [];
      if (!parts.body) missing.push('Body');
      if (!parts.mane) missing.push('Mane');
      if (!parts.horn) missing.push('Horn');
      
      console.error('Model parsing failed. Required parts not found.');
      console.error(`Missing parts: ${missing.join(', ')}`);
      console.error(`Found meshes in model: ${foundMeshes.length > 0 ? foundMeshes.join(', ') : 'none'}`);
      
      throw new RendererError(
        `Model is missing required parts: ${missing.join(', ')}. ` +
        `Found meshes: ${foundMeshes.length > 0 ? foundMeshes.join(', ') : 'none'}. ` +
        `Ensure your model has meshes named with "body", "mane", and "horn" in their names.`,
        ErrorCode.MODEL_LOAD_FAILED,
        false
      );
    }

    console.log('Model parts parsed successfully');
    
    return {
      body: parts.body,
      mane: parts.mane,
      horn: parts.horn,
      skeleton
    };
  }
}
