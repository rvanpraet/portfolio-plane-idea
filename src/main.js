import GUI from "lil-gui";
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { SMAAPass } from "three/addons/postprocessing/SMAAPass.js";
import { CameraController } from "./cameraController.js";
import { MaterialSystem } from "./materialSystem.js";
import { projects } from "./mockdata.js";
import { cinematicRowLayout } from "./packing.js";
import "./style.css";

/**
 * Cinematic 3D Image Grid — Videographer Portfolio
 */
class App {
  constructor() {
    this.gridItems = [];
    this.gridGroup = new THREE.Group();
    this.mousePos = new THREE.Vector2(-9999, -9999);
    this.raycaster = new THREE.Raycaster();
    this.frameCount = 0;

    // ── Animation constants ──
    this.baseY = 7.5;
    this.liftAmount = 1;
    this.cameraZOffset = 7;
    this.hoverTiltAngle = Math.atan2(
      this.cameraZOffset,
      this.baseY - this.liftAmount,
    );
    this.liftEasing = 0.03;
    this.cameraEasing = 0.01;
    this.baseFov = 30;
    this.selectFov = 22;
    this.litColor = 1.0;
    this.baseEmissive = 0.08;
    this.colorEasing = 0.06;
    this.backdropOpacity = 0.65;
    this.backdropEasing = 0.04;
    this.postProcessingEnabled = false;

    this.hoveredMesh = null;
    this.selectedMesh = null;

    this.init();
    this.buildGrid();
    this.addListeners();
    this.animate();
  }

  init() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x121212);

    const canvas = document.getElementById("bg");
    this.container = canvas.parentElement;
    this.containerRect = this.container.getBoundingClientRect();
    const { clientWidth: w, clientHeight: h } = this.container;

    // Camera
    const baseCameraPos = new THREE.Vector3(0, this.baseY, 6);
    const baseLookAt = new THREE.Vector3(0, -1.0, -4);
    this.camera = new THREE.PerspectiveCamera(30, w / h, 0.1, 100);
    this.camCtrl = new CameraController(this.camera, baseCameraPos, baseLookAt);

    // Renderer
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    // Shared geometry (cards lie flat on XZ plane)
    this.sharedGeometry = new THREE.PlaneGeometry(1, 1);
    this.sharedGeometry.rotateX(-Math.PI / 2);

    // Material system
    this.materials = new MaterialSystem();

    // Dim ambient so unlit cards stay dark; emissive handles the "lighting"
    this.scene.add(new THREE.AmbientLight(0xffffff, 0.1));

    this.scene.add(this.gridGroup);

    // Backdrop — sits between the grid and the lifted card, fades in on select
    const backdropGeo = new THREE.PlaneGeometry(200, 200);
    backdropGeo.rotateX(-Math.PI / 2);
    this.backdropMat = new THREE.MeshBasicMaterial({
      color: 0x0a0e1a,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    this.backdrop = new THREE.Mesh(backdropGeo, this.backdropMat);
    this.backdrop.position.y = 0.01;
    this.backdrop.renderOrder = 1;
    this.scene.add(this.backdrop);

    // Post-processing — multisampled render target (8x MSAA)
    const pixelRatio = this.renderer.getPixelRatio();
    const renderTarget = new THREE.WebGLRenderTarget(
      w * pixelRatio,
      h * pixelRatio,
      {
        samples: 8,
        type: THREE.HalfFloatType,
      },
    );
    this.composer = new EffectComposer(this.renderer, renderTarget);
    this.composer.addPass(new RenderPass(this.scene, this.camera));

    // SMAA — screen-space anti-aliasing on top of MSAA for clean edges
    this.composer.addPass(new SMAAPass(w * pixelRatio, h * pixelRatio));

    this.composer.addPass(new OutputPass());

    // ── Debug GUI ──
    this.initGUI();

    // Cache sidebar DOM elements
    this.sidebarPanel = document.getElementById("sidebar-project");
    if (this.sidebarPanel) {
      this.sidebarEls = {
        title: this.sidebarPanel.querySelector(".project__title"),
        client: this.sidebarPanel.querySelector(".project__client"),
        year: this.sidebarPanel.querySelector(".project__year"),
        desc: this.sidebarPanel.querySelector(".project__description"),
        roles: this.sidebarPanel.querySelector(".project__roles"),
        cta: this.sidebarPanel.querySelector(".project__cta"),
      };
    }
  }

  initGUI() {
    const toneMappingOptions = {
      None: THREE.NoToneMapping,
      Linear: THREE.LinearToneMapping,
      Reinhard: THREE.ReinhardToneMapping,
      Cinematic: THREE.CinematicToneMapping,
      ACESFilmic: THREE.ACESFilmicToneMapping,
      AgX: THREE.AgXToneMapping,
      Neutral: THREE.NeutralToneMapping,
    };

    const params = {
      toneMapping: "None",
      exposure: this.renderer.toneMappingExposure,
    };

    const gui = new GUI();
    gui
      .add(params, "toneMapping", Object.keys(toneMappingOptions))
      .name("Tone Mapping")
      .onChange((v) => {
        this.renderer.toneMapping = toneMappingOptions[v];
      });
    gui
      .add(params, "exposure", 0, 3, 0.01)
      .name("Exposure")
      .onChange((v) => {
        this.renderer.toneMappingExposure = v;
      });
  }

  buildGrid() {
    const { items, CHUNK_W, CHUNK_D } = cinematicRowLayout(projects, {
      rows: 10,
      cardsPerRow: 8,
      rowH: 2.4,
      gap: 0.25,
    });

    this.CHUNK_W = CHUNK_W;
    this.CHUNK_D = CHUNK_D;

    for (const item of items) {
      this.createImagePlane(item);
    }
  }

  createImagePlane({ img, w: width, h: height, x, z, arName, id, project }) {
    const material = this.materials.createMeshMaterial(img);
    const geometry = this.sharedGeometry.clone();
    const mesh = new THREE.Mesh(geometry, material);
    mesh.scale.set(width, 1, height);

    const y = 0;
    mesh.userData = {
      x,
      z,
      id,
      baseY: y,
      width,
      height,
      title: project?.title ?? `Project ${img}`,
      description: project?.description ?? "",
      roles: project?.roles ?? [],
      year: project?.year ?? "",
      client: project?.client ?? "",
    };

    mesh.position.set(x, y, z);
    this.gridGroup.add(mesh);

    // Schedule cover-crop UVs
    this.materials.scheduleCoverCrop(img, mesh, width, height);

    this.gridItems.push({
      mesh,
      id,
      x,
      y,
      z,
      width,
      height,
      aspectRatio: arName,
    });
  }

  addListeners() {
    window.addEventListener("resize", () => this.onResize());
    window.addEventListener("mousemove", (e) => this.onMouseMove(e));
    window.addEventListener("keydown", (e) => {
      if (e.key === "f" || e.key === "F") {
        this.postProcessingEnabled = !this.postProcessingEnabled;
      }
      if (e.key === "Escape") this.deselect();
    });
    window.addEventListener("click", () => {
      // While a card is selected, only allow deselecting — never pick up cards behind it
      if (this.selectedMesh) {
        this.deselect();
        return;
      }
      if (this.hoveredMesh) {
        this.select(this.hoveredMesh);
      }
    });
  }

  updateSidebar(data) {
    if (!this.sidebarPanel) return;

    if (!data?.title) {
      this.sidebarPanel.classList.remove("is-visible");
      return;
    }

    const els = this.sidebarEls;
    if (els.title) els.title.textContent = data.title;
    if (els.client) els.client.textContent = data.client || "";
    if (els.year) els.year.textContent = data.year || "";
    if (els.desc) els.desc.textContent = data.description || "";
    if (els.roles) {
      els.roles.innerHTML = (data.roles || [])
        .map((r) => `<span class="project__role-tag">${r}</span>`)
        .join("");
    }

    this.sidebarPanel.classList.add("is-visible");
  }

  select(mesh) {
    this.selectedMesh = mesh;
    const { x, z, baseY } = mesh.userData;
    const liftY = (baseY || 0) + this.liftAmount;
    const camZ = z + this.cameraZOffset;

    this.camCtrl.setTargetXYZ(x, this.baseY, camZ, x, liftY, z);
    this.camCtrl.setTargetFov(this.selectFov);
    this.updateSidebar(mesh.userData);

    // Show CTA and set link
    if (this.sidebarPanel) {
      this.sidebarPanel.classList.add("is-selected");
      const slug = (mesh.userData.title || "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      if (this.sidebarEls.cta) {
        this.sidebarEls.cta.href = `/projects/${slug}`;
      }
    }
  }

  deselect() {
    const wasMesh = this.selectedMesh;
    this.selectedMesh = null;

    // Hide CTA
    if (this.sidebarPanel) {
      this.sidebarPanel.classList.remove("is-selected");
    }

    if (wasMesh) {
      // Keep camera aimed at the card's resting position — no jump
      const { x, z, baseY } = wasMesh.userData;
      this.camCtrl.setTargetXYZ(
        x,
        this.baseY,
        z + this.cameraZOffset,
        x,
        baseY || 0,
        z,
      );
      this.updateSidebar(wasMesh.userData);
    } else {
      this.updateSidebar(null);
    }

    // Restore base FOV
    this.camCtrl.setTargetFov(this.baseFov);
  }

  onResize() {
    const { clientWidth: w, clientHeight: h } = this.container;
    this.containerRect = this.container.getBoundingClientRect();
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.composer.setSize(w, h);
  }

  onMouseMove(e) {
    const rect = this.containerRect;
    this.mousePos.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.mousePos.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }

  animate() {
    requestAnimationFrame(() => this.animate());
    this.frameCount++;

    // ── Raycasting (throttled, disabled during selection) ──
    if (!this.selectedMesh && this.frameCount % 3 === 0) {
      this.raycaster.setFromCamera(this.mousePos, this.camera);
      const intersects = this.raycaster.intersectObjects(
        this.gridGroup.children,
      );

      if (intersects.length > 0) {
        const mesh = intersects[0].object;
        if (mesh.userData?.id !== undefined && this.hoveredMesh !== mesh) {
          this.hoveredMesh = mesh;
          this.container.style.cursor = "pointer";
          this.updateSidebar(mesh.userData);

          const { x, z, baseY } = mesh.userData;
          const liftY = (baseY || 0) + 0.1;
          this.camCtrl.setTargetXYZ(
            x,
            this.baseY,
            z + this.cameraZOffset,
            x,
            liftY,
            z,
          );
        }
      }
    } else if (this.selectedMesh) {
      this.container.style.cursor = "default";
      this.hoveredMesh = null;
    }

    // ── Per-card animation ──
    const items = this.gridItems;
    const len = items.length;
    const camX = this.camera.position.x;
    const camZ = this.camera.position.z;
    const halfW = this.CHUNK_W / 2;
    const halfD = this.CHUNK_D / 2;

    for (let i = 0; i < len; i++) {
      const { mesh } = items[i];
      const baseY = mesh.userData.baseY || 0;
      const isSelected = mesh === this.selectedMesh;
      const isHovered = mesh === this.hoveredMesh;

      // Lift, scale, tilt
      let targetY, targetScale, targetRotX;
      if (isSelected) {
        targetY = baseY + this.liftAmount;
        targetScale = 1.05;
        targetRotX = this.hoverTiltAngle;
      } else if (isHovered) {
        targetY = baseY + 0.1;
        targetScale = 1.0;
        targetRotX = 0;
      } else {
        targetY = baseY;
        targetScale = 1.0;
        targetRotX = 0;
      }

      const e = this.liftEasing;
      mesh.position.y += (targetY - mesh.position.y) * e;
      mesh.scale.x += (mesh.userData.width * targetScale - mesh.scale.x) * e;
      mesh.scale.z += (mesh.userData.height * targetScale - mesh.scale.z) * e;
      mesh.rotation.x += (targetRotX - mesh.rotation.x) * e;

      // Emissive intensity
      const targetEmissive = isSelected
        ? this.litColor
        : isHovered
          ? this.litColor * 0.5
          : this.baseEmissive;
      mesh.material.emissiveIntensity +=
        (targetEmissive - mesh.material.emissiveIntensity) * this.colorEasing;

      // ── Infinite wraparound ──
      const dx = mesh.position.x - camX;
      const dz = mesh.position.z - camZ;

      if (dx > halfW) {
        mesh.position.x -= this.CHUNK_W;
        mesh.userData.x -= this.CHUNK_W;
      } else if (dx < -halfW) {
        mesh.position.x += this.CHUNK_W;
        mesh.userData.x += this.CHUNK_W;
      }

      if (dz > halfD) {
        mesh.position.z -= this.CHUNK_D;
        mesh.userData.z -= this.CHUNK_D;
      } else if (dz < -halfD) {
        mesh.position.z += this.CHUNK_D;
        mesh.userData.z += this.CHUNK_D;
      }
    }

    // ── Backdrop ──
    const targetOpacity = this.selectedMesh ? this.backdropOpacity : 0;
    this.backdropMat.opacity +=
      (targetOpacity - this.backdropMat.opacity) * this.backdropEasing;
    this.backdrop.position.x = camX;
    this.backdrop.position.z = camZ;

    // ── Update controllers ──
    this.camCtrl.update(this.cameraEasing);

    // ── Render ──
    if (this.postProcessingEnabled) {
      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }
  }

  dispose() {
    for (const item of this.gridItems) {
      item.mesh.geometry.dispose();
    }
    this.sharedGeometry.dispose();
    this.backdrop.geometry.dispose();
    this.backdropMat.dispose();
    this.materials.dispose();
    this.renderer.dispose();
  }
}

new App();
