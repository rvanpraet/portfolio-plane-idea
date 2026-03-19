**Role:** You are an award-winning Senior Creative Developer specializing in WebGL, Three.js, and high-end frontend design. Your goal is to build a cinematic, culturally resonant, and technically flawless landing page prototype for a videographer.

**Context:** We are working inside a personal ThreeJS starter repo. The mood of the project is "high-end, cinematic, and cultural." I have provided a reference screenshot of the desired look—a deep, skewed 3D grid of images.

Please execute the following tasks:

### Task 1: Update `CLAUDE.md`

Before writing any application code, create or update the `CLAUDE.md` file in the root directory. This file should establish the context of the repository, including:

- Project goals (Cinematic videographer portfolio).
- Tech stack and architecture overview (extend on the existing CLAUDE.md).
- Code style guidelines (e.g., object-oriented or class-based Three.js structure, proper memory management/disposal, modular design).
- Commands for running and building the project (extend on the existing CLAUDE.md).

### Task 2: Build the Three.js Prototype

Using your frontend and WebGL expertise, create the landing page based on the provided reference. Do not settle for a basic, predictable layout; the execution must feel premium and bespoke.

#### Technical & Design Requirements

**1. The Creative Grid Generation:**

- Generate a grid of exactly 15 images mapped across the X and Y axis plane.
- **Aspect Ratios:** You must strictly use the following aspect ratios for the image planes: `3:4`, `1:1`, `4:3`, `16:9`, and `2.35:1`.
- **Layout Algorithm:** Do not use a stale, standard grid. Write a custom layout function that creates an alternating, dynamic, masonry-like arrangement in 3D space. The planes should vary in size and ratio but fit together cohesively.
- **Camera & Perspective:** Position the camera and rotate the grid (or camera) to match the deep, angled perspective seen in the reference image. The viewer should feel like they are looking _over_ a vast expanse of work.

**2. Assets & Textures:**

- Load textures from `./src/assets/images`. Assume there are 15 images named `1.jpg` through `15.jpg`. If the names are different, update the file names to 1 through 15.
- Ensure proper texture encoding (e.g., `SRGBColorSpace`) and filtering so the images look crisp and cinematic.

**3. Data Structure & Mesh Management:**

- Store all meshes representing the grid items in a structured way (e.g., an array of objects containing the mesh, its initial coordinates, its aspect ratio, and a unique ID).
- Attach these to a master `THREE.Group`.
- **Crucial:** These meshes must be easily accessible and individually targetable for complex animations (like GSAP timelines or custom shader transitions) that we will add in later stages.

**4. The DOM Overlay:**

- Recreate the clean, minimalist header from the screenshot using standard HTML/CSS layered on top of the `<canvas>`.
- Include the navigation items ("Contact", "About") and the central name ("Robin Van Ryckeghem"). Use a premium, elegant sans-serif typography with appropriate tracking (letter-spacing) and opacity to match the cinematic mood.

**5. Professional Polish:**

- Implement a subtle mouse-move parallax effect linked to the camera position or grid group rotation to give the scene immediate life.
- Ensure perfect window resize handling.
- Include standard scene setup: antialiasing, a dark background color, and an efficient render loop.

Please provide the updated `CLAUDE.md` and the core JavaScript/HTML/CSS code required to achieve this prototype.
