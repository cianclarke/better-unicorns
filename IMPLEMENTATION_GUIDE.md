# 🦄 Unicorn 3D Renderer - Two Implementations

This project now contains two distinct Three.js unicorn implementations.

## Implementation #1 (Original)
**URL:** `http://localhost:3001/` or `/index.html`

**Features:**
- Model loader-based approach (expects GLB/GLTF files)
- Interactive controls for colors and poses
- Full UI with color pickers and pose buttons
- Camera controls with orbit functionality
- Event-driven architecture
- Quality management system

**Files:**
- `src/index.ts` - Main entry point
- `src/core/UnicornRenderer.ts` - Main renderer class
- `src/models/UnicornModel.ts` - Model management
- `index.html` - Full-featured UI

## Implementation #2 (New - Geometric/Low-Poly)
**URL:** `http://localhost:3001/index2.html`

**Features:**
- ✨ **Procedurally generated** using Three.js primitives (boxes, cones, cylinders)
- 🎨 **Low-poly aesthetic** - Minecraft/blocky style with clean geometric shapes
- 💫 **Particle effects** - Sparkles around the magical horn
- 🌈 **Vibrant lighting** - Pastel and neon tones (pink, purple, cyan, gold)
- 📹 **Dynamic camera orbit** - Smooth automatic rotation
- 🏝️ **Floating platform** - Minimal grassy octagonal platform with decorative blocks
- 🎭 **Smooth animations** - Gentle bobbing, tail sway, particle spirals
- ⚡ **PBR materials** - Physically based rendering with proper roughness/metalness

**Technical Details:**
- Body: Pink pastel boxes with smooth edges
- Horn: Golden cone with emissive glow
- Mane & Tail: Colorful geometric segments (hot pink, purple, cyan, gold)
- Legs: Simple box geometry with proper proportions
- Particles: 100 additive-blended points with spiral motion
- Lighting: 5-light setup (ambient, directional, 2 point lights, rim light)
- Shadows: Enabled with PCF soft shadows
- Post-processing: ACES filmic tone mapping

**Files:**
- `src/index2.ts` - Entry point for implementation #2
- `src/core/UnicornRenderer2.ts` - Renderer with camera orbit
- `src/models/ProceduralUnicornGenerator2.ts` - Geometric unicorn builder
- `index2.html` - Minimal UI with info panel

## Running the Project

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Access implementations:
# Implementation #1: http://localhost:3001/
# Implementation #2: http://localhost:3001/index2.html
```

## Switching Between Implementations

Both HTML files include buttons to switch between implementations:
- From #1 → #2: Click "Switch to Implementation #2" button (top right)
- From #2 → #1: Click "Switch to Implementation #1" button (top right)

## Key Differences

| Feature | Implementation #1 | Implementation #2 |
|---------|------------------|-------------------|
| Model Source | External GLB file | Procedural geometry |
| Style | Realistic/Smooth | Low-poly/Blocky |
| Interactivity | Full controls | View-only |
| Particles | None | Horn sparkles |
| Camera | Manual orbit | Auto orbit |
| Lighting | Standard | Vibrant/Neon |
| Platform | None | Floating grass |
| Animation | Pose-based | Continuous |

## Build Configuration

The `vite.config.ts` has been updated to support multi-page builds:

```typescript
build: {
  rollupOptions: {
    input: {
      main: resolve(__dirname, 'index.html'),
      implementation2: resolve(__dirname, 'index2.html')
    }
  }
}
```

Both implementations will be built and deployed together.
