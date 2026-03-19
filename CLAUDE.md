# Project Context: Cinematic Videographer Portfolio

A high-end, cinematic landing page for videographer Robin Van Ryckeghem. Built with Three.js for an immersive 3D image grid experience with deep perspective and parallax effects.

## Project Goals

- **Cinematic Portfolio:** Showcase videography work in a dramatic, skewed 3D grid layout.
- **Premium Feel:** Deep perspective camera angles, smooth parallax, elegant typography.
- **Performance:** GPU-efficient rendering with proper texture management and disposal.

## Tech Stack

- **Runtime & Package Manager:** Bun
- **Bundler:** Vite
- **3D Engine:** Three.js (vanilla, class-based architecture)
- **Styling:** Tailwind CSS v4 (CSS-native config, no `tailwind.config.js`)
- **PostCSS Plugin:** `@tailwindcss/postcss` (required for Tailwind v4)
- **Linting & Formatting:** Biome (2-space indentation, recommended rules)
- **Language:** Vanilla JavaScript (ESM)

## Architecture

- **Class-based Three.js:** Scene logic organized in a main `App` class for clean lifecycle management.
- **Modular Grid System:** Custom masonry-like layout algorithm generates a dynamic 3D grid with mixed aspect ratios (3:4, 1:1, 4:3, 16:9, 2.35:1).
- **Structured Mesh Data:** Each grid item stored as `{ mesh, x, y, width, height, aspectRatio, id }` for easy targeting in future GSAP/shader animations.
- **Master Group:** All image planes attached to a single `THREE.Group` for unified transforms.
- **Memory Management:** Proper disposal of geometries, materials, and textures on cleanup.

## Project Structure

- `index.html`: Entry point with `<canvas id="bg">` and cinematic header overlay.
- `src/main.js`: Three.js scene — App class with grid generation, texture loading, parallax, and render loop.
- `src/style.css`: Tailwind import (`@import "tailwindcss"`) + custom typography and overlay styles.
- `src/assets/images/`: 15 portfolio images named `1.jpg` through `15.jpg`.
- `postcss.config.js`: PostCSS config using `@tailwindcss/postcss`.
- `biome.json`: Biome configuration (2-space indent, recommended lint + format).

## Tailwind v4 Notes

Tailwind v4 no longer uses `tailwind.config.js` or `@tailwind base/components/utilities` directives. Instead:

- Import Tailwind in CSS with `@import "tailwindcss"`.
- Content scanning is automatic — no content paths to configure.
- PostCSS integration requires `@tailwindcss/postcss`, not the old `tailwindcss` plugin.
- `npx tailwindcss init` does not exist in v4; create `postcss.config.js` manually.

## Three.js Notes

- Use linear light units for `PointLight` intensity (e.g. `80` not `1`) — required since r155+.
- Maintain a single `requestAnimationFrame` loop.
- Set `renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))` for sharpness without excess GPU load.
- Use `SRGBColorSpace` for texture encoding on photographic images.
- Use `renderer.outputColorSpace = THREE.SRGBColorSpace` for correct color output.

## Coding Standards

- **Architecture:** Class-based Three.js structure. Main `App` class owns the scene lifecycle.
- **Memory Management:** Always dispose geometries, materials, and textures when removing objects.
- **Modularity:** Grid layout logic, texture loading, and animation are separate methods for future extensibility.
- **Formatting:** Handled by Biome. Favor clean, readable ESM.
- **DOM:** Use Tailwind for any UI overlays; keep the canvas fullscreen.
- **Validation:** Always run `bun lint` before committing.

## Common Commands

- `bun install`: Install dependencies.
- `bun dev`: Start Vite dev server.
- `bun lint`: Check for linting/formatting issues with Biome.
- `bun format`: Fix formatting issues automatically.
- `bun build`: Production build.

## Scaffolding a Fresh Copy

```sh
bun init -y
bun add three three-stdlib
bun add -d @biomejs/biome tailwindcss @tailwindcss/postcss postcss autoprefixer vite
bun x biome init
# Then create postcss.config.js, src/style.css, src/main.js, index.html manually
bun format
```
