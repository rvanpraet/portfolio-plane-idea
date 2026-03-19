/**
 * Manages camera position, lookAt, and FOV with target-based lerping.
 */
export class CameraController {
  constructor(camera, basePos, baseLookAt) {
    this.camera = camera;
    this.basePos = basePos.clone();
    this.baseLookAt = baseLookAt.clone();
    this.baseFov = camera.fov;

    this.targetPos = basePos.clone();
    this.targetLookAt = baseLookAt.clone();
    this.currentLookAt = baseLookAt.clone();
    this.targetFov = camera.fov;

    camera.position.copy(basePos);
    camera.lookAt(baseLookAt);
  }

  setTarget(position, lookAt) {
    this.targetPos.copy(position);
    this.targetLookAt.copy(lookAt);
  }

  setTargetXYZ(px, py, pz, lx, ly, lz) {
    this.targetPos.set(px, py, pz);
    this.targetLookAt.set(lx, ly, lz);
  }

  setTargetFov(fov) {
    this.targetFov = fov;
  }

  resetToBase() {
    this.targetPos.copy(this.basePos);
    this.targetLookAt.copy(this.baseLookAt);
    this.targetFov = this.baseFov;
  }

  /** Lerp toward targets. Call once per frame. */
  update(easing) {
    this.camera.position.lerp(this.targetPos, easing);
    this.currentLookAt.lerp(this.targetLookAt, easing);
    this.camera.lookAt(this.currentLookAt);

    // Lerp FOV (3x position easing for snappier zoom feel)
    const fovDelta = this.targetFov - this.camera.fov;
    if (Math.abs(fovDelta) > 0.01) {
      this.camera.fov += fovDelta * easing * 3;
      this.camera.updateProjectionMatrix();
    }
  }
}
