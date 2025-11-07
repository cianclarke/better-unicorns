# Unicorn 3D Renderer

A browser-based 3D rendering engine for interactive unicorn models built with Three.js and TypeScript.

## Features

- Interactive 3D unicorn visualization
- Customizable colors (body, mane, horn)
- Multiple predefined poses
- Smooth camera controls
- Performance monitoring and quality adjustment
- WebGL-based rendering

## Installation

```bash
npm install
```

## Development

```bash
npm run dev
```

## Build

```bash
npm run build
```

## Usage

```typescript
import { UnicornRenderer } from 'unicorn-3d-renderer';

const renderer = new UnicornRenderer({
  container: document.getElementById('unicorn-container'),
  modelUrl: '/models/unicorn.glb',
  initialColors: {
    body: '#ffffff',
    mane: '#ff69b4',
    horn: '#ffd700'
  }
});

await renderer.init();
```

## Project Structure

```
src/
├── core/          # Core rendering components
├── models/        # Model loading and management
├── materials/     # Material and color management
├── controls/      # Camera and interaction controls
├── utils/         # Utility functions
└── types/         # TypeScript type definitions
```

## Requirements

- Node.js 18+
- Modern browser with WebGL support
