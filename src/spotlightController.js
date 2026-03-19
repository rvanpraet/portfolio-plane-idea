import * as THREE from "three";

/**
 * Manages a Three.js SpotLight with target-based lerping.
 * Targets are set immediately on state changes; the update() method lerps toward them.
 */
export class SpotlightController {
  constructor(scene, config = {}) {
    this.height = config.height ?? 4;
    this.easeClick = config.easeClick ?? 0.06;
    this.easeHover = config.easeHover ?? 0.03;
    this.easing = this.easeHover;

    this.light = new THREE.SpotLight(
      0xffffff,
      config.intensity ?? 1,
      config.distance ?? 15,
      config.angle ?? Math.PI / 5,
      config.penumbra ?? 1.5,
      config.decay ?? 0.75,
    );
    scene.add(this.light);
    scene.add(this.light.target);

    this.targetPos = new THREE.Vector3(0, 10, 0);
    this.targetTarget = new THREE.Vector3(0, 0, 0);
    this.targetIntensity = 0;
  }

  /**
   * Point the spotlight at a mesh's position with the given intensity.
   * @param {Object} userData - mesh.userData with x, z, baseY
   * @param {number} intensity
   * @param {'click'|'hover'} mode
   */
  focusOn(userData, intensity, mode = "hover") {
    const y = userData.baseY || 0;
    this.targetPos.set(userData.x, y + this.height, userData.z);
    this.targetTarget.set(userData.x, y, userData.z);
    this.targetIntensity = intensity;
    this.easing = mode === "click" ? this.easeClick : this.easeHover;
  }

  /**
   * Place the spotlight at (or behind) the camera, shining perpendicular onto the lifted card.
   * @param {number} camX - camera X position
   * @param {number} camY - camera Y position
   * @param {number} camZ - camera Z position
   * @param {number} cardX - card X position
   * @param {number} liftY - card lifted Y position
   * @param {number} cardZ - card Z position
   * @param {number} intensity
   */
  focusFromCamera(camX, camY, camZ, cardX, liftY, cardZ, intensity) {
    this.targetPos.set(camX, camY, camZ);
    this.targetTarget.set(cardX, liftY, cardZ);
    this.targetIntensity = intensity;
    this.easing = this.easeClick;
  }

  fadeOut() {
    this.targetIntensity = 0;
  }

  /** Lerp light toward targets. Call once per frame. */
  update() {
    const e = this.easing;
    const pos = this.light.position;
    const tgt = this.light.target.position;

    pos.x += (this.targetPos.x - pos.x) * e;
    pos.y += (this.targetPos.y - pos.y) * e;
    pos.z += (this.targetPos.z - pos.z) * e;
    tgt.x += (this.targetTarget.x - tgt.x) * e;
    tgt.y += (this.targetTarget.y - tgt.y) * e;
    tgt.z += (this.targetTarget.z - tgt.z) * e;
    this.light.intensity += (this.targetIntensity - this.light.intensity) * e;
  }

  dispose() {
    this.light.dispose();
  }
}
