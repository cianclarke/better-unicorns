# PBR Material Creation for Unicorn Parts

Create a TypeScript module that creates physically-based rendering (PBR) materials for a unicorn model's body, mane, and horn. Each part requires distinct material properties to convey its physical nature.

## Capabilities { .capabilities }

### Create body material

The unicorn body uses a matte PBR material appropriate for skin/fur:

- roughness of 0.7 (moderately rough, diffuse surface)
- metalness of 0 (non-metallic)
- Color set from the provided hex string

- A body material created with `'#ff69b4'` has roughness 0.7 and metalness 0 [@test](./test/body-material-props.test.ts)

### Create mane material

The mane uses an even rougher material for a hair-like appearance:

- roughness of 0.9 (very rough, hair-like)
- metalness of 0 (non-metallic)

- A mane material has roughness 0.9 [@test](./test/mane-roughness.test.ts)

### Create horn material

The horn uses a glossy metallic material:

- roughness of 0.2 (smooth, shiny)
- metalness of 0.8 (highly metallic)

- A horn material has metalness 0.8 and roughness 0.2 [@test](./test/horn-material-props.test.ts)

### Apply all materials at once

Apply body, mane, and horn materials to a set of mesh parts in a single call:

- Default colors are used when individual colors are omitted: body defaults to `'#ffffff'`, mane to `'#ff69b4'`, horn to `'#ffd700'`
- Providing all three colors applies them all to the respective meshes

- Calling with only a body color leaves mane and horn with their defaults [@test](./test/apply-defaults.test.ts)
- Calling with all colors applies each to the correct mesh [@test](./test/apply-all-colors.test.ts)

## Implementation

[@generates](./src/index.ts)

## Dependencies { .dependencies }

### unicorn-3d-renderer 1.0.0 { .dependency }

Browser-based 3D rendering engine for interactive unicorn models using Three.js. Provides a material factory class with dedicated methods for creating body, mane, and horn PBR materials with appropriate roughness and metalness values.

[@satisfied-by](unicorn-3d-renderer)
