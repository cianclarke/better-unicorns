# 🦄 Unicorn 3D Renderer

A low-poly, geometric unicorn renderer built with Three.js featuring vibrant lighting, particle effects, and smooth animations.

## Features

- ✨ **Procedurally Generated** - Built entirely from Three.js primitives (boxes, cones, cylinders)
- 🎨 **Customizable Colors** - Change body, mane, horn, and tail colors in real-time
- 💫 **Particle Effects** - Magical sparkles around the horn with spiral motion
- 🌈 **Vibrant Lighting** - Pastel and neon tones with physically based materials
- 📹 **Dynamic Camera** - Smooth auto-rotating camera with manual controls
- 🏝️ **Floating Platform** - Minimal grassy platform with decorative blocks
- 🎭 **Smooth Animations** - Gentle bobbing, tail sway, and particle effects

## Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

Visit `http://localhost:3001/` to see the unicorn in action!

## Controls

### Mouse/Touch
- **Left-click + Drag** - Rotate camera around unicorn
- **Scroll Wheel** - Zoom in/out
- **Right-click + Drag** - Pan camera
- **Pinch** - Zoom (touch devices)

### UI Controls
- **Color Pickers** - Customize body, mane, horn, and tail colors in real-time
- **Toggle Auto-Rotate** - Enable/disable automatic camera rotation
- **Reset Camera** - Return camera to default position and angle

## Technical Details

### Architecture
- `UnicornRenderer2` - Main renderer with scene setup and animation loop
- `ProceduralUnicornGenerator2` - Geometric unicorn builder with material management

### Rendering
- PBR materials with proper roughness and metalness
- Soft shadows with PCF shadow mapping
- ACES filmic tone mapping for better color reproduction
- 5-light setup (ambient, directional, 2 point lights, rim light)

### Performance
- Optimized geometry with minimal polygons
- Efficient particle system (100 particles)
- Smooth 60fps animations
- Responsive design for all screen sizes

## Project Structure

```
src/
├── core/
│   └── UnicornRenderer2.ts      # Main renderer
└── models/
    └── ProceduralUnicornGenerator2.ts  # Unicorn geometry builder
```

## Browser Support

Works in all modern browsers with WebGL support:
- Chrome/Edge 90+
- Firefox 88+
- Safari 14+

## License

MIT
