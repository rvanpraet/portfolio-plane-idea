import * as THREE from "three";

/**
 * Manages texture loading, material caching, and cover-crop UV application.
 * Each unique image index loads one texture and creates one base material.
 * Per-mesh material clones enable individual emissiveIntensity animation.
 */
export class MaterialSystem {
  constructor() {
    this.textureLoader = new THREE.TextureLoader();
    this.textureCache = new Map();
    this.materialCache = new Map();
    this.pendingCoverCrops = new Map();
  }

  /**
   * Returns a cached base material for the given image index.
   * Loads the texture on first call; subsequent calls return the cached material.
   */
  getBaseMaterial(imageIndex) {
    if (this.materialCache.has(imageIndex)) {
      return this.materialCache.get(imageIndex);
    }

    const texture = this.textureLoader.load(
      `./src/assets/images/${imageIndex}.jpg`,
      (tex) => {
        const pending = this.pendingCoverCrops.get(imageIndex);
        if (pending) {
          for (const entry of pending) {
            this.applyCoverCropUVs(entry.mesh, tex, entry.meshW, entry.meshH);
          }
          this.pendingCoverCrops.delete(imageIndex);
        }
      },
    );
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.anisotropy = 4;

    const material = new THREE.MeshStandardMaterial({
      map: texture,
      roughness: 1.0,
      metalness: 0.0,
      emissive: new THREE.Color(0xffffff),
      emissiveMap: texture,
      emissiveIntensity: 0.0,
      toneMapped: false,
      dithering: true,
    });

    this.textureCache.set(imageIndex, texture);
    this.materialCache.set(imageIndex, material);
    return material;
  }

  /**
   * Returns a cloned material for a specific mesh, enabling per-mesh emissive animation.
   */
  createMeshMaterial(imageIndex) {
    return this.getBaseMaterial(imageIndex).clone();
  }

  /**
   * Schedules cover-crop UV application for a mesh.
   * If the texture is already loaded, applies immediately; otherwise queues for later.
   */
  scheduleCoverCrop(imageIndex, mesh, width, height) {
    const tex = this.textureCache.get(imageIndex);
    if (tex?.image) {
      this.applyCoverCropUVs(mesh, tex, width, height);
    } else {
      if (!this.pendingCoverCrops.has(imageIndex)) {
        this.pendingCoverCrops.set(imageIndex, []);
      }
      this.pendingCoverCrops
        .get(imageIndex)
        .push({ mesh, meshW: width, meshH: height });
    }
  }

  /**
   * Remaps UV coordinates so the texture covers the plane like CSS object-fit: cover.
   */
  applyCoverCropUVs(mesh, texture, meshWidth, meshHeight) {
    const imageAspect = texture.image.width / texture.image.height;
    const meshAspect = meshWidth / meshHeight;

    let uScale, vScale, uOffset, vOffset;

    if (meshAspect > imageAspect) {
      uScale = 1;
      vScale = imageAspect / meshAspect;
      uOffset = 0;
      vOffset = (1 - vScale) / 2;
    } else {
      uScale = meshAspect / imageAspect;
      vScale = 1;
      uOffset = (1 - uScale) / 2;
      vOffset = 0;
    }

    const uvAttr = mesh.geometry.attributes.uv;
    for (let i = 0; i < uvAttr.count; i++) {
      const u = uvAttr.getX(i);
      const v = uvAttr.getY(i);
      uvAttr.setXY(i, uOffset + u * uScale, vOffset + v * vScale);
    }
    uvAttr.needsUpdate = true;
  }

  dispose() {
    for (const tex of this.textureCache.values()) tex.dispose();
    for (const mat of this.materialCache.values()) mat.dispose();
    this.textureCache.clear();
    this.materialCache.clear();
    this.pendingCoverCrops.clear();
  }
}
