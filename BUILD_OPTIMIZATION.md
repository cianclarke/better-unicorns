# Production Build Optimization

This document describes the production optimizations configured for the Unicorn 3D Renderer.

## Build Configuration

### Minification
- **Terser** is used for JavaScript minification with aggressive settings:
  - Console statements removed in production
  - Multiple compression passes for better results
  - Comments stripped
  - Safari 10 compatibility fixes

### Code Splitting
- **Three.js** is automatically split into a separate chunk
- Reduces initial bundle size
- Enables better caching (Three.js changes less frequently than app code)
- Chunk files are hashed for cache busting

### Tree Shaking
- Enabled by default with ES modules
- Removes unused code from the final bundle
- Works automatically with proper ES6 imports

### Source Maps
- Generated for production builds
- Enables debugging in production without exposing unminified code
- Maps minified code back to original source

### Asset Optimization
- Assets smaller than 4KB are inlined as base64
- Larger assets are optimized and hashed
- CSS is code-split for better loading performance

### Compression
- **Gzip** compression for broad browser support
- **Brotli** compression for modern browsers (better compression ratio)
- Only files larger than 1KB are compressed
- Original files are preserved

### Draco Compression Support
- glTF models can use Draco compression for geometry
- Reduces model file size by 90%+ in many cases
- Decoder loaded from CDN (no bundle size impact)
- Automatically detected and handled

## Build Commands

```bash
# Development build with hot reload
npm run dev

# Production build
npm run build

# Preview production build locally
npm run preview

# Type checking without building
npm run type-check
```

## Build Output

After running `npm run build`, you'll find:

```
dist/
├── unicorn-renderer.js          # Main bundle (ES module)
├── unicorn-renderer.js.gz       # Gzip compressed
├── unicorn-renderer.js.br       # Brotli compressed
├── unicorn-renderer.umd.cjs     # UMD bundle for legacy support
├── chunks/
│   └── three-[hash].js          # Three.js chunk
└── assets/
    └── [various assets]         # Optimized assets
```

## Performance Targets

The build is optimized to meet these requirements:
- **Initial load**: < 3 seconds
- **Frame rate**: ≥ 30 FPS
- **Bundle size**: Minimized through code splitting and tree shaking

## Using Draco Compressed Models

To use Draco compression with your glTF models:

1. Install gltf-pipeline:
   ```bash
   npm install -g gltf-pipeline
   ```

2. Compress your model:
   ```bash
   gltf-pipeline -i unicorn.glb -o unicorn-draco.glb -d
   ```

3. Use the compressed model:
   ```javascript
   const renderer = new UnicornRenderer({
     container: document.getElementById('container'),
     modelUrl: '/models/unicorn-draco.glb'
   });
   ```

The ModelLoader automatically detects and handles Draco-compressed models.

## Server Configuration

For optimal performance, configure your server to:

1. Serve pre-compressed files (.gz, .br) when available
2. Set proper cache headers for hashed assets
3. Enable HTTP/2 for better multiplexing

### Nginx Example

```nginx
# Serve pre-compressed files
gzip_static on;
brotli_static on;

# Cache hashed assets forever
location ~* \.[0-9a-f]{8}\.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
}
```

### Apache Example

```apache
# Serve pre-compressed files
<IfModule mod_rewrite.c>
    RewriteCond %{HTTP:Accept-Encoding} br
    RewriteCond %{REQUEST_FILENAME}.br -f
    RewriteRule ^(.*)$ $1.br [L]
</IfModule>

# Cache hashed assets
<FilesMatch "\.[0-9a-f]{8}\.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2)$">
    Header set Cache-Control "max-age=31536000, public, immutable"
</FilesMatch>
```

## Bundle Analysis

To analyze your bundle size:

```bash
# Install bundle analyzer
npm install --save-dev rollup-plugin-visualizer

# Add to vite.config.ts plugins array:
# import { visualizer } from 'rollup-plugin-visualizer';
# visualizer({ open: true })

# Build and view analysis
npm run build
```

## Optimization Checklist

- [x] Minification enabled (Terser)
- [x] Tree-shaking enabled
- [x] Code splitting (Three.js separate chunk)
- [x] Source maps generated
- [x] Asset optimization configured
- [x] Gzip compression
- [x] Brotli compression
- [x] Draco loader for compressed models
- [x] Console statements removed in production
- [x] Proper cache busting with hashed filenames
