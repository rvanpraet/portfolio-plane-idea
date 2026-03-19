# Project Context: Three.js + Bun + Tailwind + Biome

This is a minimalist, high-performance starter template. Speed is prioritized by using Bun for the runtime and Biome for linting/formatting.

## Tech Stack

- **Runtime & Package Manager:** Bun
- **Bundler:** Vite
- **3D Engine:** Three.js
- **Styling:** Tailwind CSS v4 (CSS-native config, no `tailwind.config.js`)
- **PostCSS Plugin:** `@tailwindcss/postcss` (required for Tailwind v4)
- **Linting & Formatting:** Biome (2-space indentation, recommended rules)
- **Language:** Vanilla JavaScript (ESM)

## Project Structure

- `index.html`: Entry point with `<canvas id="bg">` and Tailwind-styled overlay.
- `src/main.js`: Three.js scene logic.
- `src/style.css`: Tailwind import (`@import "tailwindcss"`) + body reset.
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

## Coding Standards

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
