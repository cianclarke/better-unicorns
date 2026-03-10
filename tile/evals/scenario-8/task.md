# 3D Model Loader with Fallback

Create a TypeScript module that loads a 3D unicorn model from a URL. If no URL is provided or loading fails, the module should fall back to a procedurally generated model. The loader should support Draco-compressed glTF files.

## Capabilities { .capabilities }

### Load a glTF model from a URL with retry logic

Load a 3D model and return the scene group. The loader should:

- Attempt to load the model from the provided URL
- Automatically retry once (up to 1 retry, 2 total attempts) if loading fails, waiting 1 second between attempts
- Fall back to a procedurally generated unicorn if all retries are exhausted
- Throw a typed error with code `MODEL_LOAD_FAILED` only from the internal retry logic (not from the public method)

- Loading a valid URL resolves with a THREE.Group [@test](./test/load-valid-url.test.ts)
- When loading fails after all retries, the public method falls back to procedural model [@test](./test/fallback-on-failure.test.ts)
- Providing no URL returns the procedural model without attempting network requests [@test](./test/no-url-procedural.test.ts)

### Parse model parts by mesh name

After loading, extract named mesh references from the scene hierarchy:

- Traverses the model graph and finds meshes whose names contain `'body'`, `'mane'`, or `'horn'` (case-insensitive)
- Returns an object with `body`, `mane`, and `horn` mesh references
- Throws a typed error listing missing part names if any required part is absent

- A model with meshes named `'UnicornBody'`, `'UnicornMane'`, `'UnicornHorn'` is parsed successfully [@test](./test/parse-valid-model.test.ts)
- A model missing the `'horn'` mesh throws an error mentioning `'Horn'` [@test](./test/parse-missing-horn.test.ts)

### Clean up loader resources

The loader should dispose of internal decoder resources when no longer needed.

- After dispose() is called, the Draco decoder is released [@test](./test/dispose-releases.test.ts)

## Implementation

[@generates](./src/index.ts)

## Dependencies { .dependencies }

### unicorn-3d-renderer 1.0.0 { .dependency }

Browser-based 3D rendering engine for interactive unicorn models using Three.js. Provides a model loader with Draco compression support, retry logic, procedural fallback, and mesh part parsing by name.

[@satisfied-by](unicorn-3d-renderer)
