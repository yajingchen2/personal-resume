import * as THREE from "three";
import { canAgitatePhoto, canViewPhoto } from "./photo-access";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { OutlinePass } from "three/addons/postprocessing/OutlinePass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

export function makeDarkroom(
  host,
  {
    onReady,
    onSelect,
    onHover,
    onError,
    onRoomChange,
    onTransition,
    onLampPull,
    onPhotoState,
    onPhotoSound,
    onPhotoOpen,
    onDesignOpen,
    onDesignFlipChange,
    onComputerScreenRect,
    designWorks = [],
    initialView,
    labels,
    photoSeries = [],
    initialRoom = "studio",
  },
) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: "high-performance",
    });
  } catch {
    onError();
    return { dispose() {}, focus() {}, setMotion() {} };
  }
  let disposed = false,
    motion = !matchMedia("(prefers-reduced-motion: reduce)").matches,
    visible = true;
  let lit = false,
    litMix = 0;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.32;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.setAttribute(
    "aria-label",
    "三维摄影暗房：拖动观察，点击显影台、设计样本或电脑探索作品",
  );
  renderer.domElement.setAttribute("role", "img");
  host.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#111a19");
  scene.fog = new THREE.Fog("#111a19", 24, 48);
  const darkRoom = new THREE.Group();
  const studio = new THREE.Group();
  studio.position.x = 14;
  scene.add(darkRoom, studio);
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 90);
  const outlineTarget = new THREE.WebGLRenderTarget(1, 1, {
    type: THREE.HalfFloatType,
    samples: Math.min(4, renderer.capabilities.maxSamples),
  });
  const composer = new EffectComposer(renderer, outlineTarget);
  composer.addPass(new RenderPass(scene, camera));
  const outline = new OutlinePass(new THREE.Vector2(1, 1), scene, camera);
  outline.visibleEdgeColor.set("#f4e5b4");
  outline.hiddenEdgeColor.set("#000000");
  outline.edgeStrength = 4;
  outline.edgeThickness = 1.4;
  outline.edgeGlow = 0;
  outline.pulsePeriod = 0;
  composer.addPass(outline);
  composer.addPass(new OutputPass());
  const materials = [],
    textures = [],
    interactive = [],
    anchors = {};
  const areaOutlines = {};
  let hoverOutlines = [];
  const loader = new THREE.TextureLoader();
  const m = (color, roughness = 0.7, metalness = 0) => {
    const material = new THREE.MeshStandardMaterial({
      color,
      roughness,
      metalness,
    });
    materials.push(material);
    return material;
  };
  const wallMat = m("#7e8270"),
    wood = m("#6d5c48"),
    darkwood = m("#3c4639"),
    iron = m("#2a3430", 0.45, 0.5),
    brass = m("#a1854b", 0.45, 0.55),
    paper = m("#d2cbb4"),
    cream = m("#9a9a80"),
    black = m("#121a17", 0.55, 0.2);
  function box(parent, size, position, material, rounded = 0) {
    const radius = rounded
      ? Math.min(rounded * 1.6, Math.min(...size) * 0.35)
      : material !== wallMat && Math.min(...size) > 0.12
        ? Math.min(0.07, Math.min(...size) * 0.12)
        : 0;
    const geometry = radius
      ? new RoundedBoxGeometry(...size, 3, radius)
      : new THREE.BoxGeometry(...size);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(...position);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }
  function cylinder(
    parent,
    radius,
    height,
    position,
    material,
    topRadius = radius,
  ) {
    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(topRadius, radius, height, 24),
      material,
    );
    mesh.position.set(...position);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }
  function emissive(color, intensity = 1) {
    const material = new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: intensity,
      roughness: 0.5,
    });
    materials.push(material);
    return material;
  }
  function texture(url) {
    const tex = loader.load(url, () => {
      if (!disposed) render();
    });
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 4);
    textures.push(tex);
    return tex;
  }
  function print(
    parent,
    url,
    w,
    h,
    position,
    rotation = [0, 0, 0],
    flat = false,
  ) {
    const mat = new THREE.MeshStandardMaterial({
      map: texture(url),
      color: "#ffffff",
      roughness: 0.85,
      side: THREE.DoubleSide,
    });
    materials.push(mat);
    if (flat) {
      mat.emissive = new THREE.Color("#ffffff");
      mat.emissiveMap = mat.map;
      mat.emissiveIntensity = 0.12;
    }
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    mesh.position.set(...position);
    mesh.rotation.set(...rotation);
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }
  function sign(
    parent,
    lines,
    position,
    width = 1.5,
    height = 0.9,
    background = "#c6c2a7",
    ink = "#313c30",
  ) {
    const canvas = document.createElement("canvas");
    canvas.width = 768;
    canvas.height = 512;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, 768, 512);
    ctx.fillStyle = ink;
    ctx.textAlign = "center";
    lines.forEach((text, index) => {
      ctx.font = `${index === 0 ? "600 66px" : "30px"} Georgia, 'PingFang SC', serif`;
      ctx.fillText(text, 384, 170 + index * 83);
    });
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    textures.push(tex);
    const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 1 });
    materials.push(mat);
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), mat);
    mesh.position.set(...position);
    parent.add(mesh);
    return mesh;
  }
  // Code-generated plaster and wood grain are materials, not borrowed scene assets.
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#91a091";
  ctx.fillRect(0, 0, 512, 512);
  let seed = 63;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < 17000; i++) {
    const shade = Math.floor(70 + random() * 130);
    ctx.fillStyle = `rgba(${shade},${shade + 5},${shade},${random() * 0.22})`;
    ctx.fillRect(
      random() * 512,
      random() * 512,
      1 + random() * 3,
      1 + random() * 3,
    );
  }
  for (let i = 0; i < 9; i++) {
    ctx.strokeStyle = "#485c4d25";
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    let x = random() * 512,
      y = random() * 512;
    ctx.moveTo(x, y);
    for (let j = 0; j < 8; j++) {
      x += (random() - 0.5) * 24;
      y += 12 + random() * 12;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  const plaster = new THREE.CanvasTexture(canvas);
  plaster.wrapS = plaster.wrapT = THREE.RepeatWrapping;
  plaster.repeat.set(3, 2);
  textures.push(plaster);
  wallMat.map = plaster;
  // An open-front room, with real depth, furniture and lighting.
  box(darkRoom, [14, 0.3, 16], [0, -0.2, 3.5], m("#292b21"));
  for (let row = 0; row < 20; row++)
    for (let col = 0; col < 7; col++) {
      const plank = box(
        darkRoom,
        [1.96, 0.07, 0.79],
        [-6 + col * 2, 0.005, -4 + row * 0.81],
        m(new THREE.Color().setHSL(0.09, 0.15, 0.18 + random() * 0.045)),
      );
      for (let n = 0; n < 2; n++)
        box(
          plank,
          [1.8, 0.002, 0.006],
          [0, 0.036, -0.3 + random() * 0.6],
          darkwood,
        );
    }
  box(darkRoom, [14, 6.4, 0.23], [0, 3.2, -4.3], wallMat);
  box(darkRoom, [0.24, 6.4, 16], [-7, 3.2, 3.5], wallMat);
  // Shared light-tight wall with a real doorway at z = .5.
  box(darkRoom, [0.24, 6.4, 3.5], [7, 3.2, -2.55], wallMat);
  box(darkRoom, [0.24, 6.4, 9.7], [7, 3.2, 6.65], wallMat);
  box(darkRoom, [0.24, 1.5, 2.6], [7, 5.65, 0.5], wallMat);
  box(darkRoom, [14, 0.18, 16], [0, 6.5, 3.5], wallMat);
  box(darkRoom, [14, 0.22, 0.3], [0, 0.18, -4.07], darkwood);
  box(darkRoom, [0.3, 0.22, 8.5], [-6.84, 0.18, 0], darkwood);
  // Pipes, wall clock, shelves and pinned photographic prints.
  const pipe = cylinder(darkRoom, 0.065, 5.5, [-6.55, 2.8, -4.03], iron);
  const cross = cylinder(darkRoom, 0.065, 5, [-4.1, 5.4, -4.03], iron);
  cross.rotation.z = Math.PI / 2;
  for (let x = -6; x <= 6; x += 2)
    box(darkRoom, [0.08, 0.09, 0.16], [x, 5.67, -4.12], iron);
  box(darkRoom, [12.5, 0.13, 0.13], [0, 5.68, -4.02], iron);
  const clock = cylinder(darkRoom, 0.4, 0.1, [5.9, 5.9, -4.05], cream);
  clock.rotation.x = Math.PI / 2;
  const clockCanvas = document.createElement("canvas");
  clockCanvas.width = 768;
  clockCanvas.height = 512;
  const clockCtx = clockCanvas.getContext("2d");
  const clockTex = new THREE.CanvasTexture(clockCanvas);
  clockTex.colorSpace = THREE.SRGBColorSpace;
  textures.push(clockTex);
  const clockMat = new THREE.MeshStandardMaterial({
    map: clockTex,
    roughness: 1,
  });
  materials.push(clockMat);
  const clockFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.66, 0.43),
    clockMat,
  );
  clockFace.position.set(5.9, 5.9, -3.98);
  darkRoom.add(clockFace);
  let lastSecond = -1;
  function updateClock() {
    const now = new Date();
    const second = Math.floor(now.getTime() / 1000);
    if (second === lastSecond) return;
    lastSecond = second;
    clockCtx.fillStyle = "#b9bba0";
    clockCtx.fillRect(0, 0, 768, 512);
    clockCtx.fillStyle = "#29372e";
    clockCtx.textAlign = "center";
    clockCtx.textBaseline = "middle";
    clockCtx.font = "600 105px Georgia, serif";
    clockCtx.fillText(String(now.getHours()).padStart(2, "0"), 240, 256);
    clockCtx.fillText(String(now.getMinutes()).padStart(2, "0"), 528, 256);
    clockCtx.globalAlpha = !motion || now.getSeconds() % 2 === 0 ? 1 : 0.45;
    clockCtx.fillText(":", 384, 256);
    clockCtx.globalAlpha = 1;
    clockTex.needsUpdate = true;
  }
  updateClock();
  const identitySign = sign(
    darkRoom,
    ["YA JING", "PHOTO ARCHIVE"],
    [-6.85, 4.1, -2.2],
    1.25,
    0.9,
  );
  identitySign.rotation.y = Math.PI / 2;
  sign(
    darkRoom,
    ["PHOTOGRAPHY ARCHIVE", "SIX SERIES"],
    [0, 5.98, -4.15],
    3.1,
    0.45,
    "#b7baa2",
    "#3c4938",
  );
  // Continuous work counter and lower storage.
  box(darkRoom, [7.4, 0.22, 1.8], [-2.7, 1.8, -2.3], wood, 0.07);
  box(studio, [14, 0.22, 1.8], [1, 1.8, -2.3], wood, 0.07);
  box(darkRoom, [5.5, 1.55, 1.65], [-3.4, 0.9, -2.36], darkwood, 0.05);
  for (let x = -5.5; x <= -1.3; x += 1.4) {
    box(darkRoom, [1.28, 1.2, 0.06], [x, 0.95, -1.49], m("#3d493c"), 0.025);
    cylinder(darkRoom, 0.055, 0.08, [x + 0.38, 1, -1.41], brass).rotation.x =
      Math.PI / 2;
  }
  box(studio, [2.5, 1.55, 1.65], [4.6, 0.9, -2.36], darkwood, 0.05);
  for (let y = 0.45; y < 1.7; y += 0.42) {
    box(studio, [2.3, 0.33, 0.07], [4.6, y, -1.49], m("#414b3d"), 0.02);
    box(studio, [0.38, 0.055, 0.08], [4.6, y, -1.4], brass, 0.02);
  }
  for (const x of [0.25, 2.9])
    for (const z of [-1.6, -3])
      box(studio, [0.13, 1.65, 0.13], [x, 0.8, z], iron);
  // Photographic developing station.
  const photoGroup = new THREE.Group();
  darkRoom.add(photoGroup);
  photoGroup.userData.area = "photography";
  function tray(x, z, w = 2, h = 1.25) {
    const group = new THREE.Group();
    group.position.set(x, 1.96, z);
    photoGroup.add(group);
    box(group, [w, 0.07, h], [0, 0, 0], cream, 0.07);
    box(group, [w, 0.13, 0.08], [0, 0.065, -h / 2], cream, 0.03);
    box(group, [w, 0.13, 0.08], [0, 0.065, h / 2], cream, 0.03);
    box(group, [0.08, 0.13, h], [-w / 2, 0.065, 0], cream, 0.03);
    box(group, [0.08, 0.13, h], [w / 2, 0.065, 0], cream, 0.03);
    box(group, [w - 0.12, 0.015, h - 0.12], [0, 0.045, 0], m("#47332d", 0.12));
    return group;
  }
  const trayA = tray(-4.7, -1.4, 2.15, 1.35);
  const developing = print(
    trayA,
    "/assets/city.webp",
    1.65,
    0.93,
    [0, 0.066, 0],
    [-Math.PI / 2, 0, -0.08],
    true,
  );
  developing.material.transparent = true;
  developing.material.opacity = 0.16;
  developing.material.emissiveIntensity = 0;
  const trayB = tray(-2.2, -1.4, 1.8, 1.3);
  print(
    trayB,
    "/assets/city.webp",
    1.4,
    0.85,
    [0, 0.066, 0],
    [-Math.PI / 2, 0, 0.12],
    false,
  );
  const enlarger = new THREE.Group();
  photoGroup.add(enlarger);
  box(enlarger, [1.3, 0.13, 1.1], [-4.3, 1.99, -3.04], iron, 0.06);
  cylinder(enlarger, 0.055, 1.7, [-4.3, 2.85, -3.4], iron);
  box(enlarger, [1.13, 0.72, 0.82], [-4.3, 3.5, -3.1], m("#26352d"), 0.12);
  cylinder(enlarger, 0.27, 0.32, [-4.3, 2.98, -3.05], black);
  cylinder(enlarger, 0.17, 0.1, [-4.3, 2.78, -3.05], brass);
  cylinder(enlarger, 0.2, 0.08, [-4.3, 3.91, -3.1], black);
  const focusArm = box(enlarger, [0.55, 0.06, 0.05], [-3.64, 3.5, -3.1], iron);
  cylinder(enlarger, 0.09, 0.08, [-3.35, 3.5, -3.1], black).rotation.z =
    Math.PI / 2;
  // Bottles with their own small paper labels.
  function bottle(parent, x, y, z, color, label) {
    const group = new THREE.Group();
    group.position.set(x, y, z);
    parent.add(group);
    const glass = m(color, 0.16, 0.12);
    const profile = [
      [0, 0],
      [0.115, 0],
      [0.15, 0.008],
      [0.17, 0.035],
      [0.174, 0.07],
      [0.174, 0.43],
      [0.169, 0.47],
      [0.153, 0.51],
      [0.126, 0.55],
      [0.093, 0.575],
      [0.078, 0.6],
      [0.078, 0.69],
      [0.091, 0.699],
      [0.091, 0.72],
      [0.075, 0.73],
      [0, 0.73],
    ];
    const body = new THREE.Mesh(
      new THREE.LatheGeometry(
        profile.map(([r, h]) => new THREE.Vector2(r, h)),
        48,
      ),
      glass,
    );
    group.add(body);
    cylinder(group, 0.171, 0.025, [0, 0.025, 0], m(color, 0.1, 0.18));
    cylinder(group, 0.094, 0.024, [0, 0.718, 0], m("#c6bea4", 0.35, 0.25));
    const capMat = m("#151c18", 0.35, 0.12);
    const capProfile = [
      [0, 0.73],
      [0.085, 0.73],
      [0.099, 0.742],
      [0.101, 0.805],
      [0.095, 0.822],
      [0.081, 0.828],
      [0, 0.828],
    ];
    group.add(
      new THREE.Mesh(
        new THREE.LatheGeometry(
          capProfile.map(([r, h]) => new THREE.Vector2(r, h)),
          32,
        ),
        capMat,
      ),
    );
    for (let i = 0; i < 20; i++) {
      const angle = (i / 20) * Math.PI * 2;
      const rib = box(
        group,
        [0.009, 0.052, 0.009],
        [Math.sin(angle) * 0.102, 0.775, Math.cos(angle) * 0.102],
        capMat,
      );
      rib.rotation.y = angle;
    }
    const labelCanvas = document.createElement("canvas");
    labelCanvas.width = 1024;
    labelCanvas.height = 768;
    const labelCtx = labelCanvas.getContext("2d");
    labelCtx.fillStyle = "#d8cfac";
    labelCtx.fillRect(0, 0, 1024, 768);
    labelCtx.strokeStyle = "#796e4b";
    labelCtx.lineWidth = 5;
    labelCtx.strokeRect(30, 30, 964, 708);
    labelCtx.textAlign = "center";
    labelCtx.fillStyle = "#3b4334";
    labelCtx.font = "32px Georgia,serif";
    labelCtx.fillText("YAJING / DARKROOM", 512, 111);
    labelCtx.font = "bold 190px Georgia,serif";
    labelCtx.fillText(label, 512, 330);
    labelCtx.font = '48px "PingFang SC",sans-serif';
    labelCtx.fillText(
      label === "DEV"
        ? "显 影 液"
        : label === "FIX"
          ? "定 影 液"
          : label === "STOP"
            ? "停 显 液"
            : "水 洗",
      512,
      436,
    );
    labelCtx.fillRect(150, 485, 724, 3);
    labelCtx.font = "32px Georgia,serif";
    labelCtx.fillText("500 mL  /  20°C", 512, 565);
    labelCtx.font = "25px Georgia,serif";
    labelCtx.fillText("PHOTOGRAPHIC CHEMISTRY", 512, 651);
    const labelTex = new THREE.CanvasTexture(labelCanvas);
    labelTex.colorSpace = THREE.SRGBColorSpace;
    textures.push(labelTex);
    const labelMat = new THREE.MeshStandardMaterial({
      map: labelTex,
      roughness: 0.78,
      metalness: 0,
      side: THREE.FrontSide,
    });
    materials.push(labelMat);
    // The body has a constant radius along the entire label height.
    const curvedLabel = new THREE.Mesh(
      new THREE.CylinderGeometry(
        0.1755,
        0.1755,
        0.285,
        48,
        1,
        true,
        -1.02,
        2.04,
      ),
      labelMat,
    );
    curvedLabel.position.y = 0.285;
    group.add(curvedLabel);
    return group;
  }
  const devBottle = bottle(photoGroup, -6.04, 1.915, -1.9, "#6b3826", "DEV");
  const fixBottle = bottle(photoGroup, -5.62, 1.915, -2.5, "#2d4237", "FIX");
  devBottle.scale.setScalar(1.12);
  fixBottle.scale.setScalar(1.12);
  const bottleHomes = new Map(
    [devBottle, fixBottle].map((b) => [b, b.position.clone()]),
  );
  let photoStage = "latent",
    photoProgress = 0,
    photoUnlocked = false;
  let developerAdded = false;
  const photoAccessState = () => ({
    stage: photoStage,
    progress: Math.round(photoProgress * 100),
    unlocked: photoUnlocked,
    developerAdded,
  });
  let photoPaper =
      photoSeries.find((series) => series.id === "city")?.id ||
      photoSeries[0]?.id,
    photoAgitation = null,
    photoRock = 0,
    photoPour = null;
  let photoLastSwish = 0,
    photoLastPercent = -1;
  let photoTapAt = -Infinity,
    photoTapDirection = 1;
  const photoTextures = new Map();
  const rippleMaterial = new THREE.MeshBasicMaterial({
    color: "#ead7a1",
    transparent: true,
    opacity: 0,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  materials.push(rippleMaterial);
  const ripples = [0, 1, 2].map((i) => {
    const mesh = new THREE.Mesh(
      new THREE.RingGeometry(0.16, 0.17, 48),
      rippleMaterial,
    );
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(0.25, 0.08, 0);
    trayA.add(mesh);
    return mesh;
  });
  function photoEmit() {
    const percent = Math.round(photoProgress * 100);
    photoLastPercent = percent;
    onPhotoState?.({
      stage: photoStage,
      progress: percent,
      unlocked: photoUnlocked,
      developerAdded,
      paper: photoPaper,
    });
  }
  function setPhotoPaper(id, reset = false) {
    const series = photoSeries.find((item) => item.id === id);
    if (!series) return;
    photoPaper = id;
    if (!photoTextures.has(id)) photoTextures.set(id, texture(series.url));
    developing.material.map = photoTextures.get(id);
    developing.material.needsUpdate = true;
    if (reset) {
      photoPour = null;
      photoAgitation = null;
      photoStage = "latent";
      photoProgress = 0;
      developerAdded = false;
      photoUnlocked = false;
      photoTapAt = -Infinity;
      photoRock = 0;
    }
    photoEmit();
  }
  function finishPhotoPour(kind) {
    if (kind === "fix" && (!developerAdded || photoProgress < 1)) return;
    if (kind === "dev") developerAdded = true;
    photoStage = kind === "dev" ? "agitating" : "fixed";
    if (kind === "fix") {
      photoUnlocked = true;
      photoProgress = 1;
      onPhotoSound?.("ding");
    }
    photoEmit();
  }
  function pourPhotoChemical(kind) {
    if (current !== "photography" || !lit || photoPour) return;
    if (
      (kind === "dev" && photoStage !== "latent") ||
      (kind === "fix" &&
        (photoStage !== "ready-fix" || !developerAdded || photoProgress < 1)) ||
      !["dev", "fix"].includes(kind)
    )
      return;
    onPhotoSound?.("pour");
    if (!motion) {
      finishPhotoPour(kind);
      return;
    }
    photoStage = kind === "dev" ? "pour-dev" : "pour-fix";
    photoPour = { kind, start: performance.now() };
    photoEmit();
  }
  function advancePhotoProgress(amount, tap = false) {
    if (
      current !== "photography" ||
      !lit ||
      photoPour ||
      !canAgitatePhoto(photoAccessState())
    )
      return;
    photoProgress = Math.min(1, photoProgress + amount);
    const now = performance.now();
    if (tap || now - photoLastSwish > 240) {
      photoLastSwish = now;
      onPhotoSound?.("swish");
    }
    if (photoProgress >= 1) photoStage = "ready-fix";
    if (Math.round(photoProgress * 100) !== photoLastPercent) photoEmit();
  }
  function agitatePhoto(distance) {
    advancePhotoProgress(Math.min(90, Math.abs(distance)) / 1100);
  }
  function tapPhotoTray() {
    if (
      current !== "photography" ||
      !lit ||
      photoPour ||
      !canAgitatePhoto(photoAccessState())
    )
      return;
    photoTapAt = performance.now();
    photoTapDirection *= -1;
    advancePhotoProgress(0.18, true);
  }
  function tickPhoto(time, delta) {
    if (photoPour) {
      const t = motion ? Math.min(1, (time - photoPour.start) / 900) : 1,
        lift = Math.sin(t * Math.PI);
      const b = photoPour.kind === "dev" ? devBottle : fixBottle;
      b.position.copy(bottleHomes.get(b));
      b.position.y += lift * 0.45;
      b.position.z += lift * 0.9;
      b.rotation.z = -lift * 0.85;
      if (t === 1) {
        const kind = photoPour.kind;
        photoPour = null;
        finishPhotoPour(kind);
      }
    }
    for (const b of [devBottle, fixBottle])
      if (
        !photoPour ||
        b !== (photoPour.kind === "dev" ? devBottle : fixBottle)
      ) {
        b.position.copy(bottleHomes.get(b));
        b.rotation.z = 0;
      }
    if (!photoAgitation)
      photoRock = THREE.MathUtils.damp(photoRock, 0, 12, delta);
    const tapElapsed = Math.max(0, (time - photoTapAt) / 1000);
    const tapEnvelope = tapElapsed < 1.2 ? Math.exp(-tapElapsed * 4.5) : 0;
    const tapRock =
      tapEnvelope > 0
        ? photoTapDirection * Math.sin(tapElapsed * 21) * 0.075 * tapEnvelope
        : 0;
    trayA.rotation.z = motion
      ? THREE.MathUtils.clamp(photoRock + tapRock, -0.075, 0.075)
      : 0;
    developing.material.opacity = THREE.MathUtils.damp(
      developing.material.opacity,
      0.16 + 0.84 * photoProgress,
      10,
      delta,
    );
    const image = developing.material.map?.image;
    if (image?.width) {
      const r = image.width / image.height;
      developing.scale.set(
        Math.min(1, (0.93 * r) / 1.65),
        Math.min(1, 1.65 / r / 0.93),
        1,
      );
    }
    rippleMaterial.opacity = motion
      ? photoPour || photoAgitation
        ? 0.18
        : 0.24 * tapEnvelope
      : 0;
    ripples.forEach((r, i) => {
      const phase = (time * 0.00065 + i / 3) % 1;
      r.scale.setScalar(0.5 + phase * 2);
    });
  }
  // Safety light and a hanging photo line.
  const redGlow = emissive("#eab37b", 1.3);
  const shade = box(darkRoom, [0.58, 0.3, 0.22], [-6.75, 4, -2.3], black, 0.06);
  box(darkRoom, [0.35, 0.2, 0.19], [-6.65, 3.96, -2.3], redGlow, 0.04);
  const safeLight = new THREE.PointLight("#eab078", 18, 12, 1.8);
  safeLight.position.set(-5.8, 3.85, -0.5);
  scene.add(safeLight);
  const wire = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-4.15, 4.65, -3.65),
      new THREE.Vector3(-1, 4.52, -3.6),
      new THREE.Vector3(2.15, 4.65, -3.65),
    ]),
    new THREE.LineBasicMaterial({ color: "#726a50" }),
  );
  darkRoom.add(wire);
  const hanging = [],
    hangingImages = [];
  photoSeries.forEach((series, index) => {
    const group = new THREE.Group();
    group.position.set(
      -3.5 + index * 1.0,
      4.35 - Math.sin((index / 5) * Math.PI) * 0.12,
      -3.5,
    );
    group.rotation.z = (index % 2 ? 1 : -1) * 0.025;
    // About a 25 cm print relative to the 90 cm worktop, rather than a poster.
    group.scale.setScalar(0.34);
    darkRoom.add(group);
    box(group, [1.45, 1.55, 0.025], [0, 0, 0], paper, 0.015);
    const picture = print(group, series.url, 1.28, 1.14, [0, 0.1, 0.017]);
    picture.userData.fit = { w: 1.28, h: 1.14 };
    picture.userData.requiresPhotoDevelopment = true;
    picture.visible = false;
    hangingImages.push(picture);
    sign(
      group,
      [`${index + 1} / ${series.label}`],
      [0, -0.61, 0.019],
      1.28,
      0.23,
      "#d2cbb4",
      "#4f5844",
    );
    box(group, [0.1, 0.18, 0.07], [0, 0.85, 0], brass, 0.015);
    const hitMaterial = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    materials.push(hitMaterial);
    const hit = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 2.1), hitMaterial);
    hit.position.z = 0.035;
    group.add(hit);
    group.userData.area = `photo:${series.id}`;
    hanging.push(group);
  });
  // Design work zone, lit by a neutral desk lamp.
  const designGroup = new THREE.Group();
  studio.add(designGroup);
  designGroup.userData.area = "design";
  // An open portfolio on a low reading stand replaces the product sample display.
  const portfolio = new THREE.Group();
  portfolio.position.set(1.15, 2.28, -1.95);
  portfolio.rotation.x = -1.02;
  portfolio.rotation.z = -0.04;
  designGroup.add(portfolio);
  box(portfolio, [2.25, 1.36, 0.065], [0, 0, 0], m("#58634d"), 0.025);
  const designPageGroups = [];
  for (const side of [-1, 1]) {
    const page = new THREE.Group();
    page.position.set(side * 0.52, 0, 0.065);
    page.rotation.y = side * 0.07;
    portfolio.add(page);
    box(page, [1.02, 1.24, 0.055], [0, 0, 0], paper, 0.012);
    designPageGroups.push(page);
  }
  const bookCanvas = () => {
    const surface = document.createElement("canvas");
    surface.width = 1024;
    surface.height = 1240;
    return surface;
  };
  const canvasMap = (surface) => {
    const map = new THREE.CanvasTexture(surface);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    textures.push(map);
    return map;
  };
  function paperCanvas(surface) {
    const ctx = surface.getContext("2d");
    ctx.fillStyle = "#e6ddc7";
    ctx.fillRect(0, 0, 1024, 1240);
    ctx.fillStyle = "#9a88600a";
    for (let y = 0; y < 1240; y += 9)
      for (let x = (y % 7) * 3; x < 1024; x += 17) ctx.fillRect(x, y, 1, 2);
    const fold = ctx.createLinearGradient(0, 0, 1024, 0);
    fold.addColorStop(0, "#5e493500");
    fold.addColorStop(0.92, "#5e493500");
    fold.addColorStop(1, "#5e49351c");
    ctx.fillStyle = fold;
    ctx.fillRect(0, 0, 1024, 1240);
    return ctx;
  }
  function bookLines(ctx, text, x, y, width, leading, limit) {
    const lines = [];
    let line = "";
    for (const char of String(text || "")) {
      if (
        char === "\n" ||
        (line && ctx.measureText(line + char).width > width)
      ) {
        lines.push(line);
        line = char === "\n" ? "" : char;
      } else line += char;
    }
    if (line) lines.push(line);
    lines.slice(0, limit).forEach((value, index) => {
      if (index === limit - 1 && lines.length > limit) {
        while (ctx.measureText(value + "…").width > width)
          value = value.slice(0, -1);
        value += "…";
      }
      ctx.fillText(value, x, y + index * leading);
    });
    return y + Math.min(lines.length, limit) * leading;
  }
  function paintDesignText(surface, work, index, total) {
    const ctx = paperCanvas(surface);
    ctx.textBaseline = "top";
    ctx.fillStyle = "#66705a";
    ctx.font = "500 30px 'PingFang SC', sans-serif";
    ctx.fillText(work.designCategory || work.category, 82, 76);
    ctx.textAlign = "right";
    ctx.fillText(
      `${String(index + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`,
      942,
      76,
    );
    ctx.textAlign = "left";
    ctx.fillStyle = "#29392e";
    ctx.font = "600 62px 'PingFang SC', sans-serif";
    let y = bookLines(ctx, work.title, 82, 168, 855, 84, 2) + 30;
    ctx.fillStyle = "#60694f";
    ctx.font = "400 34px 'PingFang SC', sans-serif";
    y = bookLines(ctx, work.subtitle, 82, y, 855, 52, 2) + 38;
    ctx.strokeStyle = "#6d785442";
    ctx.beginPath();
    ctx.moveTo(82, y);
    ctx.lineTo(942, y);
    ctx.stroke();
    y += 44;
    ctx.fillStyle = "#414b38";
    ctx.font = "400 34px 'PingFang SC', sans-serif";
    bookLines(ctx, work.intro, 82, y, 855, 57, 6);
    ctx.fillStyle = "#788166";
    ctx.font = "500 25px 'PingFang SC', sans-serif";
    ctx.fillText("工具 / TOOLS", 82, 1010);
    ctx.fillStyle = "#4b573e";
    ctx.font = "400 28px 'PingFang SC', sans-serif";
    bookLines(ctx, work.tools, 82, 1058, 855, 42, 2);
    ctx.fillStyle = "#7b806a";
    ctx.font = "400 23px 'PingFang SC', sans-serif";
    ctx.fillText(work.year || "YAJING CHEN / DESIGN ARCHIVE", 82, 1172);
  }
  const designTextCanvas = bookCanvas(),
    turnFrontCanvas = bookCanvas(),
    turnBackCanvas = bookCanvas();
  paperCanvas(designTextCanvas);
  const designTextMap = canvasMap(designTextCanvas);
  const turnFrontMap = canvasMap(turnFrontCanvas),
    turnBackMap = canvasMap(turnBackCanvas);
  turnBackMap.repeat.x = -1;
  turnBackMap.offset.x = 1;
  const bookInkMaterials = [];
  const bookMaterial = (map, side = THREE.FrontSide) => {
    // Printed ink stays legible under the strong practical desk light.
    const material = new THREE.MeshBasicMaterial({
      map,
      side,
      toneMapped: false,
    });
    bookInkMaterials.push(material);
    materials.push(material);
    return material;
  };
  const designText = new THREE.Mesh(
    new THREE.PlaneGeometry(0.96, 1.16),
    bookMaterial(designTextMap),
  );
  designText.position.z = 0.031;
  designPageGroups[0].add(designText);
  const designArtMaterial = bookMaterial(null);
  designArtMaterial.transparent = true;
  designArtMaterial.alphaTest = 0.01;
  designArtMaterial.depthWrite = false;
  const designArtwork = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    designArtMaterial,
  );
  designArtwork.position.set(0, 0, 0.035);
  designArtwork.visible = false;
  designPageGroups[1].add(designArtwork);
  const turnPivot = new THREE.Group();
  turnPivot.position.set(0, 0, 0.14);
  turnPivot.visible = false;
  portfolio.add(turnPivot);
  const turnGeometry = new THREE.PlaneGeometry(1.04, 1.24, 30, 12);
  turnGeometry.translate(0.52, 0, 0);
  const turnFront = new THREE.Mesh(turnGeometry, bookMaterial(turnFrontMap));
  const turnBack = new THREE.Mesh(
    turnGeometry,
    bookMaterial(turnBackMap, THREE.BackSide),
  );
  turnFront.userData.bookLeaf = turnBack.userData.bookLeaf = true;
  turnFront.castShadow = turnBack.castShadow = true;
  turnPivot.add(turnFront, turnBack);
  const designTextureCache = new Map();
  const designURL = (work) =>
    `/assets/${work.image.includes(".") ? work.image : `${work.image}.${work.image.endsWith("-cutout") ? "png" : "webp"}`}`;
  function loadDesignTexture(work) {
    if (!work?.image) return Promise.resolve(null);
    const url = designURL(work);
    if (designTextureCache.has(url)) return designTextureCache.get(url).promise;
    const entry = {};
    entry.promise = new Promise((resolve) => {
      entry.texture = loader.load(
        url,
        () => resolve(disposed ? null : entry.texture),
        undefined,
        () => resolve(null),
      );
      entry.texture.colorSpace = THREE.SRGBColorSpace;
      entry.texture.anisotropy = Math.min(
        8,
        renderer.capabilities.getMaxAnisotropy(),
      );
      textures.push(entry.texture);
    });
    designTextureCache.set(url, entry);
    return entry.promise;
  }
  let designWork = null,
    designWorkTexture = null,
    designRequest = 0,
    designPending = false,
    designTurn = null;
  function paintDesignImage(surface, map) {
    const ctx = paperCanvas(surface);
    if (!map?.image) return;
    const ratio = Math.min(850 / map.image.width, 1050 / map.image.height);
    const w = map.image.width * ratio,
      h = map.image.height * ratio;
    ctx.drawImage(map.image, (1024 - w) / 2, (1240 - h) / 2, w, h);
  }
  function commitDesignWork(work, index, total, map) {
    paintDesignText(designTextCanvas, work, index, total);
    designTextMap.needsUpdate = true;
    designWork = work;
    designWorkTexture = map;
    if (map?.image) {
      const ratio = map.image.width / map.image.height;
      const width = Math.min(0.88, 1.07 * ratio);
      designArtwork.scale.set(width, width / ratio, 1);
      designArtMaterial.map = map;
      designArtMaterial.needsUpdate = true;
      designArtwork.visible = true;
    } else designArtwork.visible = false;
  }
  async function setDesignWork(work, index, total, direction) {
    if (!work || disposed) return;
    const version = ++designRequest;
    designPending = true;
    onDesignFlipChange?.(true);
    const neighbor = (offset) => designWorks[(index + offset + total) % total];
    loadDesignTexture(neighbor(-1));
    loadDesignTexture(neighbor(1));
    const map = await loadDesignTexture(work);
    if (disposed || version !== designRequest) return;
    designPending = false;
    if (
      !designWork ||
      !direction ||
      !motion ||
      current !== "design" ||
      designWork.id === work.id
    ) {
      commitDesignWork(work, index, total, map);
      turnPivot.visible = false;
      designTurn = null;
      onDesignFlipChange?.(false);
      return;
    }
    if (direction === "prev") {
      paintDesignImage(turnFrontCanvas, map);
      turnBackCanvas.getContext("2d").drawImage(designTextCanvas, 0, 0);
    } else {
      paintDesignImage(turnFrontCanvas, designWorkTexture);
      paintDesignText(turnBackCanvas, work, index, total);
    }
    turnFrontMap.needsUpdate = turnBackMap.needsUpdate = true;
    turnPivot.visible = true;
    turnPivot.rotation.y = direction === "prev" ? -Math.PI : 0;
    designTurn = {
      start: performance.now(),
      direction,
      work,
      index,
      total,
      map,
      committed: false,
    };
    hoverOutlines = [];
  }
  function tickDesignBook(time) {
    if (!designTurn) return;
    const turn = designTurn;
    const t = motion ? Math.min(1, (time - turn.start) / 500) : 1;
    const eased = t * t * (3 - 2 * t);
    turnPivot.rotation.y =
      turn.direction === "prev" ? -Math.PI * (1 - eased) : -Math.PI * eased;
    const positions = turnGeometry.attributes.position;
    for (let i = 0; i < positions.count; i++) {
      const u = positions.getX(i) / 1.04;
      positions.setZ(i, Math.sin(u * Math.PI) * Math.sin(t * Math.PI) * 0.11);
    }
    positions.needsUpdate = true;
    turnGeometry.computeVertexNormals();
    if (t >= 0.5 && !turn.committed) {
      commitDesignWork(turn.work, turn.index, turn.total, turn.map);
      turn.committed = true;
    }
    if (t >= 1) {
      turnPivot.visible = false;
      designTurn = null;
      onDesignFlipChange?.(false);
    }
  }
  box(portfolio, [0.025, 1.2, 0.025], [0, 0, 0.11], darkwood);
  box(designGroup, [1.8, 0.045, 1.1], [1.15, 1.94, -1.95], wood, 0.02);
  const support = box(
    designGroup,
    [0.07, 0.4, 0.52],
    [1.15, 2.13, -2.26],
    darkwood,
  );
  support.rotation.x = -0.3;
  const designCloseOccluders = [
    box(
      portfolio,
      [0.11, 0.44, 0.015],
      [0.75, -0.52, 0.12],
      m("#a68b65"),
      0.005,
    ),
  ];
  const designSamples = [...designGroup.children];
  const lampBase = cylinder(designGroup, 0.21, 0.07, [0.08, 1.99, -3], iron);
  const lampStem = cylinder(designGroup, 0.025, 0.85, [0.08, 2.43, -3], iron);
  const lamp = cylinder(
    designGroup,
    0.27,
    0.28,
    [0.08, 2.98, -3],
    m("#babaa0"),
    0.14,
  );
  lamp.rotation.z = 0.3;
  const deskLight = new THREE.PointLight("#ffe6b5", 12, 5, 2);
  deskLight.position.set(14.15, 2.9, -2.5);
  scene.add(deskLight);
  const deskBulbMat = emissive("#fff1cf", 1.5);
  const deskBulb = cylinder(
    designGroup,
    0.16,
    0.025,
    [0.08, 2.82, -3],
    deskBulbMat,
  );
  const lampCordGroup = new THREE.Group();
  lampCordGroup.position.set(0.22, 2.82, -3);
  designGroup.add(lampCordGroup);
  const lampCord = new THREE.Mesh(
    new THREE.CylinderGeometry(0.008, 0.008, 0.44, 12),
    brass,
  );
  lampCord.position.y = -0.22;
  const lampPullWeight = new THREE.Mesh(
    new THREE.SphereGeometry(0.038, 16, 12),
    brass,
  );
  lampPullWeight.position.y = -0.44;
  const lampPullHitMat = new THREE.MeshBasicMaterial({
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  materials.push(lampPullHitMat);
  const lampPullHit = new THREE.Mesh(
    new THREE.CylinderGeometry(0.2, 0.2, 0.72, 12),
    lampPullHitMat,
  );
  lampPullHit.position.y = -0.3;
  lampCordGroup.add(lampCord, lampPullWeight, lampPullHit);
  let pullingLamp = null,
    lampPull = 0;

  for (let i = 0; i < 5; i++)
    designCloseOccluders.push(
      box(
        designGroup,
        [0.12, 0.05, 0.7],
        [0.2 + i * 0.14, 2.04, -1.2],
        m(["#b28c76", "#b69a98", "#5a7b68", "#687b84", "#bbb390"][i]),
      ),
    );
  // Computer and film experiments. The screen uses the real game image.
  const digitalGroup = new THREE.Group();
  studio.add(digitalGroup);
  digitalGroup.userData.area = "experiments";
  box(
    digitalGroup,
    [2.2, 1.4, 0.2],
    [4.75, 2.94, -2.86],
    m("#707d72", 0.45, 0.25),
    0.08,
  );
  const screen = print(
    digitalGroup,
    "/assets/game-menu.jpg",
    1.99,
    1.12,
    [4.75, 2.98, -2.749],
    [0, 0, 0],
    true,
  );
  const desktopWallpaper = document.createElement("canvas");
  desktopWallpaper.width = 1024;
  desktopWallpaper.height = 576;
  const desktopCtx = desktopWallpaper.getContext("2d");
  const desktopGradient = desktopCtx.createLinearGradient(0, 0, 1024, 576);
  desktopGradient.addColorStop(0, "#263d32");
  desktopGradient.addColorStop(1, "#10241b");
  desktopCtx.fillStyle = desktopGradient;
  desktopCtx.fillRect(0, 0, 1024, 576);
  desktopCtx.strokeStyle = "#d8e4c80a";
  for (let x = 0; x < 1024; x += 32) {
    desktopCtx.beginPath();
    desktopCtx.moveTo(x, 0);
    desktopCtx.lineTo(x, 576);
    desktopCtx.stroke();
  }
  for (let y = 0; y < 576; y += 32) {
    desktopCtx.beginPath();
    desktopCtx.moveTo(0, y);
    desktopCtx.lineTo(1024, y);
    desktopCtx.stroke();
  }
  desktopCtx.fillStyle = "#d8dfc6";
  desktopCtx.font = "500 18px sans-serif";
  desktopCtx.fillText("YAJING OS / 互动与影像工作站", 28, 32);
  ["01 互动体验", "02 影像短片", "03 动效设计"].forEach((label, index) => {
    const x = 170 + index * 300;
    desktopCtx.fillStyle = "#b5bd90";
    desktopCtx.fillRect(x, 225, 40, 12);
    desktopCtx.fillStyle = "#d5dab3";
    desktopCtx.fillRect(x, 235, 86, 55);
    desktopCtx.textAlign = "center";
    desktopCtx.fillStyle = "#e2e7cf";
    desktopCtx.fillText(label, x + 43, 327);
  });
  const desktopMap = new THREE.CanvasTexture(desktopWallpaper);
  desktopMap.colorSpace = THREE.SRGBColorSpace;
  textures.push(desktopMap);
  screen.material.map = screen.material.emissiveMap = desktopMap;
  screen.material.emissiveIntensity = 0.5;
  box(digitalGroup, [0.32, 0.45, 0.22], [4.75, 2.13, -2.86], iron, 0.04);
  box(digitalGroup, [1.1, 0.07, 0.7], [4.75, 1.98, -2.7], iron, 0.06);
  box(digitalGroup, [1.65, 0.08, 0.58], [4.6, 1.97, -1.7], m("#6d796b"), 0.035);
  for (let row = 0; row < 3; row++)
    for (let col = 0; col < 13; col++)
      box(
        digitalGroup,
        [0.09, 0.025, 0.11],
        [3.91 + col * 0.112, 2.025, -1.88 + row * 0.14],
        m("#adb6a0"),
        0.012,
      );
  box(digitalGroup, [0.22, 0.09, 0.36], [5.65, 2, -1.67], m("#adb6a0"), 0.08);
  const screenLight = new THREE.PointLight("#b8c3ac", 2, 6, 2);
  screenLight.position.set(18.7, 3.2, -1.7);
  scene.add(screenLight);
  // Above-counter shelf, books and film canisters.
  box(studio, [5.4, 0.15, 0.6], [3.65, 4.35, -3.95], wood, 0.035);
  for (let i = 0; i < 9; i++) {
    const bookMat = m(
      ["#65765e", "#8c8168", "#464b3c", "#5d766d", "#aa9e80"][i % 5],
    );
    const g = box(
      studio,
      [0.22, 0.7 + random() * 0.3, 0.4],
      [1.8 + i * 0.3, 4.85, -3.91],
      bookMat,
      0.015,
    );
    g.rotation.z = i === 8 ? -0.15 : 0;
  }
  for (let i = 0; i < 3; i++)
    cylinder(studio, 0.16, 0.2, [5.3 + i * 0.33, 4.52, -3.92], iron);
  // Stool and a half-open drawer bring a lived-in scale to the foreground.
  cylinder(studio, 0.49, 0.12, [3.1, 1.08, 0.6], wood);
  for (const dx of [-0.3, 0.3])
    for (const dz of [-0.3, 0.3])
      cylinder(studio, 0.04, 1, [3.1 + dx, 0.53, 0.6 + dz], iron);
  box(darkRoom, [1.3, 0.3, 1], [-4.3, 0.45, -0.35], wood, 0.025);
  box(darkRoom, [1.37, 0.4, 0.1], [-4.3, 0.48, 0.16], darkwood, 0.02);
  box(darkRoom, [0.35, 0.055, 0.08], [-4.3, 0.48, 0.24], brass, 0.02);
  for (let i = 0; i < 3; i++) {
    const sheet = box(
      darkRoom,
      [0.8, 0.01, 0.55],
      [-4.25 + i * 0.1, 0.63, -0.25],
      paper,
    );
    sheet.rotation.y = (i - 1) * 0.2;
  }
  // Lighting: warm practicals, a red safety zone and a restrained cool fill.
  const roomAmbient = new THREE.HemisphereLight("#cbbca0", "#39342a", 0.95);
  scene.add(roomAmbient);
  const redFill = new THREE.DirectionalLight("#d6b08a", 1.15);
  redFill.position.set(0, 5, 6);
  scene.add(redFill);
  const secondSafeLight = new THREE.PointLight("#dfb183", 14, 16, 1.6);
  secondSafeLight.position.set(2, 4.6, -1);
  scene.add(secondSafeLight);
  const key = new THREE.DirectionalLight("#e3cba6", 1.35);
  key.position.set(14, 8, 7);
  key.target.position.set(15, 2, -2);
  scene.add(key.target);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.left = -10;
  key.shadow.camera.right = 10;
  key.shadow.camera.top = 8;
  key.shadow.camera.bottom = -8;
  key.shadow.normalBias = 0.025;
  scene.add(key);
  const blueFill = new THREE.PointLight("#b5bcad", 4, 13, 2);
  blueFill.position.set(19, 5, 2);
  scene.add(blueFill);
  const coolPractical = new THREE.PointLight("#c4c9af", 5, 8, 2);
  coolPractical.position.set(20.45, 4.1, -2.8);
  scene.add(coolPractical);
  box(
    studio,
    [0.15, 0.6, 0.16],
    [6.7, 4.15, -3.3],
    emissive("#d1c9ab", 1.1),
    0.07,
  );
  for (let i = 0; i < 3; i++) {
    cylinder(photoGroup, 0.13, 0.2, [-2.8 + i * 0.3, 2.08, -3.05], iron);
    cylinder(photoGroup, 0.145, 0.04, [-2.8 + i * 0.3, 2.2, -3.05], cream);
  }
  const tongsA = box(
    photoGroup,
    [0.04, 0.03, 0.65],
    [-2.95, 2.08, -0.6],
    brass,
    0.01,
  );
  tongsA.rotation.y = 0.4;
  const tongsB = box(
    photoGroup,
    [0.04, 0.03, 0.65],
    [-2.84, 2.08, -0.6],
    brass,
    0.01,
  );
  tongsB.rotation.y = 0.1;
  const hangingLamp = cylinder(studio, 0.3, 0.2, [0.1, 5.65, -0.5], iron, 0.16);
  cylinder(studio, 0.14, 0.1, [0.1, 5.49, -0.5], emissive("#fff0ce", 1.5));
  cylinder(studio, 0.018, 1, [0.1, 6.2, -0.5], black);
  const overhead = new THREE.PointLight("#e8d0a7", 10, 10, 2);
  overhead.position.set(14.1, 5.25, -0.5);
  scene.add(overhead);

  // A wash station remains with the photographic wet process.
  const washGroup = new THREE.Group();
  darkRoom.add(washGroup);
  box(washGroup, [3.8, 0.18, 1.75], [3.5, 1.8, -2.3], wood, 0.07);
  for (const x of [1.9, 5.1])
    for (const z of [-1.65, -2.95])
      cylinder(washGroup, 0.05, 1.65, [x, 0.85, z], iron);
  box(washGroup, [3.05, 0.1, 1.28], [3.5, 1.94, -2.3], m("#222e27", 0.2), 0.08);
  box(washGroup, [3.2, 0.15, 0.12], [3.5, 2, -2.97], cream, 0.04);
  box(washGroup, [3.2, 0.15, 0.12], [3.5, 2, -1.63], cream, 0.04);
  box(washGroup, [0.12, 0.15, 1.4], [1.92, 2, -2.3], cream, 0.04);
  box(washGroup, [0.12, 0.15, 1.4], [5.08, 2, -2.3], cream, 0.04);
  cylinder(washGroup, 0.045, 0.75, [3.5, 2.36, -3.05], iron);
  const spout = cylinder(washGroup, 0.045, 0.5, [3.5, 2.73, -2.82], iron);
  spout.rotation.x = Math.PI / 2;
  cylinder(washGroup, 0.06, 0.11, [3.5, 2.65, -2.58], brass);
  sign(
    darkRoom,
    ["WASH / DRY", "洗片与晾片"],
    [3.5, 4.25, -4.15],
    1.8,
    0.65,
    "#9c9b82",
    "#303a2b",
  );
  // The separate dry studio starts beyond the shared wall at world x = 7.
  const studioWall = wallMat;
  studioWall.map = plaster;
  box(studio, [16, 0.3, 16], [1, -0.2, 3.5], m("#3c3b2d"));
  box(studio, [16, 6.4, 0.23], [1, 3.2, -4.3], studioWall);
  box(studio, [0.24, 6.4, 16], [9, 3.2, 3.5], studioWall);
  box(studio, [16, 0.18, 16], [1, 6.5, 3.5], studioWall);
  for (let row = 0; row < 20; row++)
    for (let col = 0; col < 8; col++)
      box(
        studio,
        [1.96, 0.05, 0.79],
        [-6 + col * 2, 0, -4 + row * 0.81],
        m(new THREE.Color().setHSL(0.09, 0.15, 0.18 + random() * 0.045)),
      );
  box(studio, [3, 1.55, 1.65], [-3.5, 0.9, -2.36], darkwood, 0.06);
  box(studio, [2.8, 1.2, 0.08], [-3.5, 0.95, -1.49], m("#59634d"), 0.025);
  sign(
    studio,
    ["THE STUDY", "书房 / 阅读与创作"],
    [-2.1, 5.05, -4.14],
    2.25,
    0.55,
  );
  const recordGroup = new THREE.Group();
  studio.add(recordGroup);
  // A slim phone rests on the worktop; the rear notebooks remain scenery.
  const recordPhone = new THREE.Group();
  recordPhone.position.set(-3, 1.93, -1.9);
  recordPhone.scale.setScalar(0.5);
  recordPhone.rotation.y = 0.14;
  recordGroup.add(recordPhone);
  const phoneMetal = m("#303b36", 0.28, 0.7);
  box(recordPhone, [0.78, 0.075, 1.46], [0, 0, 0], phoneMetal, 0.07);
  box(recordPhone, [0.72, 0.016, 1.4], [0, 0.043, 0], black, 0.065);
  const recordScreen = print(
    recordPhone,
    "/assets/pdf/art-crop-47-1.webp",
    0.65,
    1.2,
    [0, 0.053, 0],
    [-Math.PI / 2, 0, 0],
    true,
  );
  recordScreen.material.emissiveIntensity = 0.22;
  box(recordPhone, [0.18, 0.006, 0.027], [0, 0.057, -0.66], iron, 0.01);
  box(recordPhone, [0.17, 0.005, 0.012], [0, 0.056, 0.665], cream, 0.004);
  box(recordPhone, [0.015, 0.025, 0.18], [0.397, 0, -0.22], phoneMetal, 0.005);
  box(recordPhone, [0.015, 0.025, 0.12], [-0.397, 0, -0.31], phoneMetal, 0.005);
  // A forgiving invisible hit target keeps the small, flat phone easy to hover.
  const recordHitMat = new THREE.MeshBasicMaterial({
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  materials.push(recordHitMat);
  box(recordPhone, [1.02, 0.22, 1.68], [0, 0.06, 0], recordHitMat, 0.08);
  const recordNote = box(
    studio,
    [0.42, 0.012, 0.45],
    [-2.35, 1.995, -1.86],
    paper,
    0.01,
  );
  recordNote.rotation.y = -0.12;
  const noteInk = sign(
    studio,
    ["IDEA / 01", "LIGHT & LIFE"],
    [-2.35, 2.004, -1.86],
    0.35,
    0.32,
    "#d2cbb4",
    "#4c5744",
  );
  noteInk.rotation.x = -Math.PI / 2;
  noteInk.rotation.z = 0.12;
  for (let i = 0; i < 3; i++)
    box(
      studio,
      [1.5, 0.09, 1.0],
      [-3.5, 2.0 + i * 0.09, -3.05],
      m(["#4c6358", "#89896c", "#b6b393"][i]),
      0.03,
    );
  const studioLamp = new THREE.PointLight("#e8d0a7", 14, 13, 2);
  studioLamp.position.set(10.6, 5, -0.6);
  scene.add(studioLamp);
  const studioLamps = [
    key,
    blueFill,
    coolPractical,
    overhead,
    deskLight,
    screenLight,
    studioLamp,
  ];
  const studioIntensities = studioLamps.map((light) => light.intensity);
  studioLamps.forEach((light) => {
    light.intensity = 0;
    light.visible = false;
  });
  const doorHinge = new THREE.Group();
  doorHinge.position.set(7, 0, -0.8);
  scene.add(doorHinge);
  const doorPanel = box(
    doorHinge,
    [0.15, 4.9, 2.6],
    [0, 2.45, 1.3],
    m("#2b332b"),
    0.055,
  );
  box(doorHinge, [0.19, 4.3, 0.1], [0, 2.45, 0.2], wood, 0.03);
  const doorHandle = box(
    doorHinge,
    [0.18, 0.12, 0.4],
    [-0.12, 2.3, 2.2],
    brass,
    0.04,
  );
  for (const z of [-0.9, 1.9])
    box(scene, [0.35, 5.05, 0.18], [7, 2.52, z], wood, 0.04);
  box(scene, [0.35, 0.18, 2.95], [7, 5.05, 0.5], wood, 0.04);
  const doorSign = sign(
    doorHinge,
    ["STUDY", "书房 →"],
    [-0.085, 3.5, 1.3],
    1.5,
    0.8,
    "#acb69b",
    "#263728",
  );
  doorSign.rotation.y = -Math.PI / 2;
  const returnSign = sign(
    doorHinge,
    ["DARKROOM", "← 摄影暗房"],
    [0.085, 3.5, 1.3],
    1.5,
    0.8,
    "#959d87",
    "#263728",
  );
  returnSign.rotation.y = Math.PI / 2;
  // Quiet working details: these props are intentionally noninteractive.
  const rust = m("#79674e"),
    enamel = m("#a5a58b", 0.35),
    clay = m("#746453");
  box(darkRoom, [2.1, 0.12, 0.55], [4.2, 3.4, -3.9], wood, 0.03);
  bottle(darkRoom, 4, 3.47, -3.88, "#655135", "STOP");
  bottle(darkRoom, 4.5, 3.47, -3.88, "#565e48", "WASH");
  // Graduated measuring beaker beside the wash basin.
  cylinder(darkRoom, 0.18, 0.45, [5.5, 2.15, -2.8], enamel, 0.21);
  for (let i = 0; i < 4; i++)
    box(darkRoom, [0.11, 0.012, 0.015], [5.5, 2 + i * 0.08, -2.6], iron);
  box(darkRoom, [0.62, 0.12, 0.38], [5.5, 1.97, -1.7], paper, 0.03);
  for (let i = 0; i < 3; i++)
    box(darkRoom, [0.6, 0.008, 0.015], [5.5, 2.035, -1.8 + i * 0.09], cream);
  const timer = new THREE.Group();
  darkRoom.add(timer);
  box(timer, [0.68, 0.65, 0.22], [-1.1, 2.26, -3.05], iron, 0.07);
  sign(
    timer,
    ["02 : 30", "EXPOSURE"],
    [-1.1, 2.3, -2.93],
    0.53,
    0.42,
    "#adad8b",
    "#343b2b",
  );
  // Film reels, sleeves and a lidded developing tank.
  cylinder(darkRoom, 0.22, 0.5, [-0.2, 2.17, -2.9], black);
  cylinder(darkRoom, 0.25, 0.07, [-0.2, 2.45, -2.9], iron);
  cylinder(darkRoom, 0.09, 0.06, [-0.2, 2.51, -2.9], brass);
  for (let i = 0; i < 3; i++) {
    cylinder(darkRoom, 0.12, 0.25, [-5.4 + i * 0.29, 2.06, -2], iron);
    cylinder(darkRoom, 0.135, 0.03, [-5.4 + i * 0.29, 2.2, -2], rust);
  }
  box(darkRoom, [1.0, 0.12, 0.72], [-0.25, 1.98, -1.6], rust, 0.02);
  sign(
    darkRoom,
    ["ILFORD", "PHOTO PAPER"],
    [-0.25, 2.047, -1.6],
    0.85,
    0.55,
  ).rotation.x = -Math.PI / 2;
  // Apron on a wall hook, away from the wet working surface.
  cylinder(darkRoom, 0.045, 0.16, [6.05, 4.1, -4.03], brass).rotation.x =
    Math.PI / 2;
  box(darkRoom, [0.5, 0.8, 0.055], [6.05, 3.5, -4.04], clay, 0.08);
  box(darkRoom, [0.75, 0.7, 0.06], [6.05, 2.93, -4.03], clay, 0.07);
  box(darkRoom, [0.36, 0.24, 0.025], [6.05, 3.05, -3.98], rust, 0.02);
  // Studio stationery, a camera, contact sheets and a small plant.
  cylinder(studio, 0.15, 0.35, [-1, 2.1, -3], clay);
  for (let i = 0; i < 6; i++) {
    const pencil = cylinder(
      studio,
      0.015,
      0.58,
      [-1.09 + i * 0.035, 2.44, -3],
      i % 2 ? brass : iron,
    );
    pencil.rotation.z = (i - 2.5) * 0.055;
  }
  box(studio, [0.9, 0.025, 0.7], [-1.6, 1.94, -1.9], paper);
  box(studio, [0.9, 0.025, 0.7], [-1.5, 1.97, -1.85], cream).rotation.y = 0.18;
  const ruler = box(studio, [1.2, 0.025, 0.12], [-0.8, 1.95, -1.3], rust);
  ruler.rotation.y = -0.12;
  cylinder(studio, 0.18, 0.26, [6.7, 2.07, -2.1], enamel);
  const handle = new THREE.Mesh(
    new THREE.TorusGeometry(0.12, 0.025, 8, 20),
    enamel,
  );
  handle.position.set(6.94, 2.1, -2.1);
  studio.add(handle);
  cylinder(studio, 0.145, 0.008, [6.7, 2.205, -2.1], m("#332d23"));
  box(studio, [0.72, 0.44, 0.3], [-2.1, 2.16, -3], iron, 0.04);
  const lens = cylinder(studio, 0.17, 0.3, [-2.1, 2.16, -2.74], black);
  lens.rotation.x = Math.PI / 2;
  box(studio, [0.2, 0.08, 0.2], [-2.28, 2.42, -3], black);
  cylinder(studio, 0.23, 0.38, [7.4, 2.12, -3], clay, 0.28);
  for (let i = 0; i < 7; i++) {
    const leaf = new THREE.Mesh(
      new THREE.SphereGeometry(1, 10, 8),
      m(i % 2 ? "#68765a" : "#4d6048"),
    );
    leaf.scale.set(0.09, 0.35, 0.045);
    leaf.position.set(
      7.4 + Math.sin(i * 2.4) * 0.15,
      2.6 + (i % 3) * 0.09,
      -3 + Math.cos(i * 2.4) * 0.12,
    );
    leaf.rotation.z = Math.sin(i * 2.4) * 0.5;
    studio.add(leaf);
  }
  // A small reference board using the existing photography, purely decorative.
  box(studio, [1.55, 1, 0.045], [-3.6, 3.65, -4.12], rust, 0.025);
  for (let i = 0; i < 6; i++) {
    const x = -4.07 + (i % 3) * 0.47,
      y = 3.9 - Math.floor(i / 3) * 0.48;
    box(studio, [0.37, 0.34, 0.012], [x, y, -4.08], paper);
    if (photoSeries[i]) {
      const picture = print(studio, photoSeries[i].url, 0.29, 0.22, [
        x,
        y + 0.02,
        -4.065,
      ]);
      picture.userData.fit = { w: 0.29, h: 0.22 };
      hangingImages.push(picture);
    }
  }
  // A personal desk portrait is the entrance to the existing About section.
  const portraitFrame = new THREE.Group();
  portraitFrame.position.set(-1.5, 1.94, -2.45);
  portraitFrame.rotation.y = 0.22;
  portraitFrame.scale.setScalar(0.62);
  studio.add(portraitFrame);
  const frameFace = new THREE.Group();
  frameFace.rotation.x = -0.16;
  portraitFrame.add(frameFace);
  box(frameFace, [0.86, 1.22, 0.1], [0, 0.64, 0], wood, 0.025);
  box(frameFace, [0.76, 1.12, 0.02], [0, 0.64, 0.058], paper, 0.01);
  const portrait = print(
    frameFace,
    "/assets/about-portrait-new.jpg",
    0.66,
    (0.66 * 1616) / 1080,
    [0, 0.64, 0.073],
    [0, 0, 0],
    true,
  );
  portrait.material.emissiveIntensity = 0.15;
  box(portraitFrame, [0.62, 0.06, 0.44], [0, 0.035, -0.12], darkwood, 0.02);
  const frameStand = box(
    portraitFrame,
    [0.08, 0.73, 0.065],
    [0, 0.38, -0.25],
    wood,
  );
  frameStand.rotation.x = -0.4;
  // Domestic book storage and a reading pile give the dry room a study character.
  box(studio, [1.4, 3.85, 0.65], [-5.55, 1.94, -3.8], darkwood, 0.035);
  for (const y of [0.22, 1.35, 2.5, 3.65]) {
    box(studio, [1.3, 0.09, 0.7], [-5.55, y, -3.72], wood, 0.02);
    if (y > 3) continue;
    for (let i = 0; i < 5; i++) {
      const bookHeight = 0.65 + (i % 3) * 0.09;
      const spine = box(
        studio,
        [0.15, bookHeight, 0.45],
        [-6.04 + i * 0.22, y + 0.07 + bookHeight / 2, -3.67],
        m(["#7b7b60", "#a29374", "#536454", "#8a7462", "#6b7564"][i]),
        0.01,
      );
      if (i === 4) spine.rotation.z = -0.1;
      box(
        studio,
        [0.1, 0.018, 0.012],
        [-6.04 + i * 0.22, y + 0.28, -3.435],
        paper,
      );
    }
  }
  for (let i = 0; i < 3; i++) {
    const volume = box(
      studio,
      [0.95, 0.1, 0.67],
      [6.9, 1.99 + i * 0.11, -1.3],
      i % 2 ? clay : darkwood,
      0.02,
    );
    volume.rotation.y = (i - 1) * 0.09;
  }
  // Small reading and making objects remain decorative, leaving clear content entrances.
  const cloth = m("#68725b");
  box(studio, [5.8, 0.012, 1.35], [-0.55, 1.918, -2.28], cloth, 0.015);
  // Glasses set down beside the journal.
  for (const x of [-3.92, -3.58]) {
    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(0.145, 0.013, 8, 24),
      iron,
    );
    rim.rotation.x = -Math.PI / 2;
    rim.scale.y = 0.75;
    rim.position.set(x, 1.96, -1.14);
    studio.add(rim);
  }
  box(studio, [0.075, 0.02, 0.02], [-3.75, 1.96, -1.14], iron);
  for (const x of [-4.06, -3.44])
    box(studio, [0.018, 0.02, 0.36], [x, 1.96, -1.32], iron);
  // A short stack of magazines with a fabric bookmark.
  for (let i = 0; i < 4; i++) {
    const magazine = box(
      studio,
      [1.0, 0.065, 0.7],
      [-4.65, 1.95 + i * 0.07, -2.8],
      i % 2 ? paper : cream,
      0.01,
    );
    magazine.rotation.y = (i % 2 ? 1 : -1) * 0.05;
  }
  box(studio, [0.09, 0.014, 0.33], [-4.45, 2.17, -2.38], rust);
  // Dividers with folders, distinct from the clickable journal and portfolio.
  box(studio, [0.85, 0.07, 0.62], [2.8, 1.97, -3], wood, 0.02);
  for (let i = 0; i < 4; i++) {
    box(studio, [0.045, 0.62, 0.55], [2.47 + i * 0.22, 2.29, -3], iron, 0.015);
    if (i < 3) {
      const folder = box(
        studio,
        [0.12, 0.49 + i * 0.05, 0.48],
        [2.58 + i * 0.22, 2.24, -3],
        i % 2 ? paper : rust,
        0.01,
      );
      folder.rotation.z = -0.04;
    }
  }
  // A few clipped notes on the blank wall above the personal part of the desk.
  for (let i = 0; i < 3; i++) {
    const note = new THREE.Group();
    note.position.set(-1.22 + i * 0.52, 3.78 + (i % 2) * 0.12, -4.13);
    note.rotation.z = (i - 1) * 0.07;
    studio.add(note);
    box(note, [0.43, 0.51, 0.018], [0, 0, 0], i % 2 ? paper : cream);
    box(note, [0.13, 0.04, 0.026], [0, 0.245, 0.02], brass);
    for (let row = 0; row < 3; row++)
      box(
        note,
        [0.21 - row * 0.035, 0.008, 0.007],
        [-0.035, 0.05 - row * 0.07, 0.014],
        rust,
      );
  }
  // Personal capability folder and contact card complete the guided visit.
  const skillsFolder = new THREE.Group();
  skillsFolder.position.set(-4.4, 1.94, -2.1);
  skillsFolder.rotation.y = 0.17;
  skillsFolder.scale.setScalar(0.8);
  studio.add(skillsFolder);
  box(skillsFolder, [0.93, 0.94, 0.14], [0, 0.48, 0], m("#7c8064"), 0.025);
  box(skillsFolder, [0.85, 0.86, 0.055], [0, 0.48, 0.08], paper, 0.01);
  sign(
    skillsFolder,
    ["PROFILE", "个人能力与履历"],
    [0, 0.5, 0.112],
    0.76,
    0.6,
    "#d2cbb4",
    "#3a4936",
  );
  for (let i = 0; i < 3; i++)
    box(
      skillsFolder,
      [0.1, 0.11, 0.035],
      [0.43, 0.7 - i * 0.2, 0.05],
      i % 2 ? rust : cream,
      0.008,
    );
  box(skillsFolder, [0.15, 0.04, 0.1], [0, 0.96, 0.04], brass, 0.01);
  const contactCard = new THREE.Group();
  contactCard.position.set(2.9, 1.94, -1.5);
  contactCard.rotation.y = -0.12;
  contactCard.scale.setScalar(0.6);
  studio.add(contactCard);
  const cardFace = new THREE.Group();
  cardFace.rotation.x = -0.32;
  contactCard.add(cardFace);
  box(cardFace, [1.05, 0.58, 0.035], [0, 0.32, 0], paper, 0.015);
  sign(
    cardFace,
    ["YAJING CHEN", "陈雅静 / CONTACT"],
    [0, 0.34, 0.021],
    0.98,
    0.48,
    "#d2cbb4",
    "#3b4634",
  );
  box(contactCard, [0.8, 0.055, 0.34], [0, 0.035, -0.08], wood, 0.02);
  function register(root, area, room, members = null) {
    const meshes = [];
    const collect = (obj) => {
      if (
        !obj.userData.bookLeaf &&
        obj.isMesh &&
        !(obj.material.transparent && obj.material.opacity === 0)
      )
        meshes.push(obj);
    };
    if (members) members.forEach((obj) => obj.traverse(collect));
    else root.traverse(collect);
    areaOutlines[area] = [
      ...new Set([...(areaOutlines[area] || []), ...meshes]),
    ];
    const targets = [];
    root.traverse((obj) => {
      if (obj.isMesh) targets.push(obj);
    });
    (members ? meshes : targets).forEach((obj) => {
      obj.userData.area = area;
      obj.userData.room = room;
      obj.userData.outlineMeshes = meshes;
      if (!interactive.includes(obj)) interactive.push(obj);
    });
  }
  register(designGroup, "lamp", "studio", [
    lampBase,
    lampStem,
    lamp,
    deskBulb,
    lampCordGroup,
  ]);
  const lampOutlineMeshes = lamp.userData.outlineMeshes;
  register(lampCordGroup, "lamp-pull", "studio");
  register(doorHinge, "portal");
  register(recordPhone, "records", "studio");
  register(skillsFolder, "skills", "studio");
  register(contactCard, "contact", "studio");
  register(portraitFrame, "about", "studio");
  register(enlarger, "photography", "darkroom");
  register(trayA, "photography", "darkroom");
  register(trayA, "photo-tray", "darkroom");
  register(devBottle, "photo-dev", "darkroom");
  register(fixBottle, "photo-fix", "darkroom");
  register(trayB, "photography", "darkroom");
  // Preserve the wide-view outline independently from each close-view action.
  areaOutlines.photography = [
    ...new Set([
      ...areaOutlines.photography,
      ...areaOutlines["photo-dev"],
      ...areaOutlines["photo-fix"],
    ]),
  ];
  register(designGroup, "design", "studio", designSamples);
  register(digitalGroup, "experiments", "studio");
  hanging.forEach((group) => register(group, group.userData.area, "darkroom"));
  anchors.photography = new THREE.Vector3(-4.1, 2.4, -1.3);
  anchors.design = new THREE.Vector3(15.15, 2.28, -1.95);
  anchors.experiments = new THREE.Vector3(18.7, 3.2, -2.3);
  studio.updateMatrixWorld(true);
  anchors.about = portraitFrame.localToWorld(
    new THREE.Vector3(0.65, 0.32, 0.12),
  );
  anchors.skills = new THREE.Vector3(9.6, 2.35, -2.0);
  anchors.contact = new THREE.Vector3(16.9, 2.15, -1.4);
  anchors.records = new THREE.Vector3(11, 1.96, -1.9);
  anchors.portal = new THREE.Vector3(6.8, 3.4, 0.5);
  const studioGlowMaterials = new Map();
  studio.traverse((object) => {
    const material = object.material;
    if (
      material &&
      material !== deskBulbMat &&
      material.emissiveIntensity > 0 &&
      !studioGlowMaterials.has(material)
    ) {
      studioGlowMaterials.set(material, material.emissiveIntensity);
    }
  });
  const views = {
    lamp: { pos: [13.55, 2.75, -0.75], look: [14.15, 2.55, -2.95] },
    overview: { pos: [0.2, 2.8, 6.7], look: [0.2, 3.05, -3] },
    photography: { pos: [-4.9, 4.4, 1.35], look: [-4.75, 2.22, -2.0] },
    studio: { pos: [15.3, 2.8, 6.7], look: [15.3, 3.05, -3] },
    design: { pos: [15.15, 4.55, -0.56], look: [15.15, 2.28, -1.95] },
    experiments: { pos: [18.75, 2.98, 0.301], look: [18.75, 2.98, -2.749] },
    records: { pos: [11, 4.45, -0.4], look: [11, 1.96, -1.9] },
    about: { pos: [12.65, 2.75, 0.3], look: [12.5, 2.35, -2.45] },
    skills: { pos: [9.8, 2.8, 1.1], look: [9.6, 2.35, -2.1] },
    contact: { pos: [16.9, 2.7, 1.0], look: [16.9, 2.3, -1.5] },
  };
  // Each hanging print has its own close view, rather than the generic wet bench view.
  darkRoom.updateMatrixWorld(true);
  hanging.forEach((group) => {
    const center = group.getWorldPosition(new THREE.Vector3());
    views[group.userData.area] = {
      pos: [center.x, center.y - 0.05, center.z + 2.6],
      look: [center.x, center.y, center.z],
    };
  });
  let occupiedRoom = initialRoom,
    route = null;
  const roomFor = (view) =>
    [
      "studio",
      "lamp",
      "design",
      "experiments",
      "records",
      "about",
      "skills",
      "contact",
    ].includes(view)
      ? "studio"
      : "darkroom";
  let current = views[initialView]
      ? initialView
      : initialRoom === "studio"
        ? "studio"
        : "overview",
    lampReturning = false,
    yaw = 0,
    pitch = 0,
    gazeX = 0,
    gazeY = 0,
    lastPointer = null,
    hoveredArea = null,
    inspecting = false,
    pagePaused = false,
    storyTarget = null,
    pointerHeld = false,
    allowedAreas = new Set(["about", "studio"]),
    drag = null,
    raf,
    lastFrame = 0;
  const wantedPos = new THREE.Vector3(),
    wantedLook = new THREE.Vector3(),
    currentLook = new THREE.Vector3(...views[current].look);
  function destination() {
    const view = views[current];
    wantedPos.set(...view.pos);
    wantedLook.set(...view.look);
    const narrow = host.clientWidth / Math.max(host.clientHeight, 1) < 1;
    if (narrow) {
      if (current === "overview") wantedPos.set(0.8, 2.8, 7.5);
      else if (current === "studio") wantedPos.set(15.3, 2.8, 7.5);
      else if (!["lamp", "design", "experiments", "records"].includes(current))
        wantedPos.z += 1.5;
      if (
        ["studio", "overview"].includes(current) &&
        storyTarget &&
        anchors[storyTarget] &&
        storyTarget !== "portal" &&
        !(current === "overview" && canViewPhoto(photoAccessState()))
      ) {
        wantedPos.x = anchors[storyTarget].x + 0.3;
        wantedLook.x = anchors[storyTarget].x + 0.1;
      }
    }
    if (narrow && current === "overview" && canViewPhoto(photoAccessState())) {
      wantedPos.x = -1;
      wantedLook.x = -1;
    }
    if (current === "design") {
      const offset = wantedPos.clone().sub(wantedLook);
      const aspect = host.clientWidth / Math.max(host.clientHeight, 1);
      const fov = ((aspect < 1 ? 54 : 46) * Math.PI) / 180;
      const distance = Math.max(
        offset.length(),
        2.55 / (2 * Math.tan(fov / 2) * aspect * 0.82),
      );
      wantedPos
        .copy(wantedLook)
        .add(offset.normalize().multiplyScalar(distance));
    }
    if (current === "records") {
      const aspect = host.clientWidth / Math.max(host.clientHeight, 1);
      const offset = wantedPos.clone().sub(wantedLook);
      const distance = Math.max(
        offset.length(),
        1.35 /
          (2 *
            Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) *
            aspect *
            0.78),
      );
      wantedPos
        .copy(wantedLook)
        .add(offset.normalize().multiplyScalar(distance));
    }
    if (current === "experiments") {
      const aspect = host.clientWidth / Math.max(host.clientHeight, 1);
      const fov = ((aspect < 1 ? 54 : 46) * Math.PI) / 180;
      const distance = Math.max(
        3.05,
        1.99 / (2 * Math.tan(fov / 2) * aspect * 0.84),
        1.12 / (2 * Math.tan(fov / 2) * 0.68),
      );
      wantedLook.set(18.75, 2.98, -2.749);
      wantedPos.set(18.75, 2.98, -2.749 + distance);
    }
    const offset = wantedPos.clone().sub(wantedLook);
    offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
    wantedPos.copy(wantedLook).add(offset);
    wantedPos.y += pitch;
    if (
      motion &&
      !inspecting &&
      !["design", "experiments", "photography", "records"].includes(current)
    ) {
      // Translate slightly as well as look: near and far objects gain different parallax.
      wantedPos.x += gazeX * 0.16;
      wantedPos.y -= gazeY * 0.045;
      wantedLook.x += gazeX * 0.65;
      wantedLook.y -= gazeY * 0.22;
    }
  }
  destination();
  camera.position.copy(wantedPos);
  camera.lookAt(currentLook);
  function resize() {
    if (disposed) return;
    const w = host.clientWidth,
      h = host.clientHeight;
    renderer.setSize(w, h);
    composer.setSize(w, h);
    camera.aspect = w / h;
    camera.fov = w / h < 1 ? 54 : 46;
    camera.updateProjectionMatrix();
    destination();
    render();
  }
  function projectLabels() {
    for (const [id, anchor] of Object.entries(anchors)) {
      const element = labels[id]?.current;
      if (!element) continue;
      const allowed =
        id === "portal" ||
        (occupiedRoom === "darkroom"
          ? id === "photography"
          : [
              "design",
              "experiments",
              "records",
              "about",
              "skills",
              "contact",
            ].includes(id));
      const point = anchor.clone().project(camera);
      element.style.left = `${(point.x * 0.5 + 0.5) * host.clientWidth}px`;
      element.style.top = `${(-point.y * 0.5 + 0.5) * host.clientHeight}px`;
      element.style.visibility =
        !allowed || route || point.z > 1 || point.x < -0.98 || point.x > 0.98
          ? "hidden"
          : "visible";
    }
  }
  function projectComputerScreen() {
    if (!onComputerScreenRect || current !== "experiments") return;
    const corners = [
      [-0.995, 0.56],
      [0.995, 0.56],
      [-0.995, -0.56],
      [0.995, -0.56],
    ].map(([x, y]) =>
      new THREE.Vector3(x, y, 0)
        .applyMatrix4(screen.matrixWorld)
        .project(camera),
    );
    const xs = corners.map((point) => (point.x * 0.5 + 0.5) * host.clientWidth);
    const ys = corners.map(
      (point) => (-point.y * 0.5 + 0.5) * host.clientHeight,
    );
    const width = Math.max(...xs) - Math.min(...xs);
    const height = (width * 9) / 16;
    onComputerScreenRect({
      left: Math.min(...xs),
      top: (Math.min(...ys) + Math.max(...ys) - height) / 2,
      width,
      height,
      ready:
        !route &&
        !pagePaused &&
        camera.position.distanceTo(wantedPos) < 0.045 &&
        currentLook.distanceTo(wantedLook) < 0.045,
    });
  }
  function render() {
    if (disposed) return;
    camera.lookAt(currentLook);
    if (outline.selectedObjects.length) {
      // Transparent raycast targets must not occlude the visible paper in the mask pass.
      const hitTargets = interactive.filter(
        (obj) => obj.material.transparent && obj.material.opacity === 0,
      );
      hitTargets.forEach((obj) => {
        obj.visible = false;
      });
      composer.render();
      hitTargets.forEach((obj) => {
        obj.visible = true;
      });
    } else renderer.render(scene, camera);
    projectLabels();
    projectComputerScreen();
  }
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(host);
  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
  });
  intersection.observe(host);
  const raycaster = new THREE.Raycaster(),
    pointer = new THREE.Vector2();
  function pick(event) {
    const bounds = renderer.domElement.getBoundingClientRect();
    pointer.set(
      ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
      (-(event.clientY - bounds.top) / bounds.height) * 2 + 1,
    );
    raycaster.setFromCamera(pointer, camera);
    if (route) {
      hoverOutlines = [];
      return null;
    }
    if (lit && ["experiments", "records"].includes(current)) {
      hoverOutlines = [];
      return null;
    }
    if (lit && current === "design") {
      const hit =
        !designPending &&
        !designTurn &&
        designArtwork.visible &&
        raycaster.intersectObject(designArtwork, false)[0];
      hoverOutlines = hit ? [designArtwork] : [];
      return hit ? "design-image" : null;
    }
    const eligible = interactive.filter(
      (obj) =>
        (!lit
          ? ["lamp", "lamp-pull"].includes(obj.userData.area)
          : !["lamp", "lamp-pull"].includes(obj.userData.area)) &&
        (obj.userData.area === "portal" || obj.userData.room === occupiedRoom),
    );
    const hits = raycaster.intersectObjects(eligible, false);
    let hit = hits[0]?.object;
    if (lit && current === "photography") {
      // Visible bottles take precedence over a tray surface along the same ray.
      const bottleHit = hits.find((entry) =>
        ["photo-dev", "photo-fix"].includes(entry.object.userData.area),
      )?.object;
      if (
        bottleHit &&
        (!hit ||
          ["photography", "photo-tray", "photo-dev", "photo-fix"].includes(
            hit.userData.area,
          ))
      )
        hit = bottleHit;
    }
    let raw = hit?.userData.area;
    if (raw?.startsWith("photo-") && current !== "photography")
      raw = "photography";
    const area =
      !lit && current !== "lamp" && (raw === "lamp" || raw === "lamp-pull")
        ? "lamp"
        : raw === "portal"
          ? occupiedRoom === "darkroom"
            ? "studio"
            : "overview"
          : raw;
    hoverOutlines = areaIsAllowed(area)
      ? area === "lamp"
        ? lampOutlineMeshes
        : area === "photography"
          ? areaOutlines.photography
          : hit?.userData.outlineMeshes || []
      : [];
    return area;
  }
  function down(event) {
    if (
      route ||
      inspecting ||
      lampReturning ||
      (event.button !== undefined && event.button !== 0)
    )
      return;
    if (!lit && current === "lamp" && pick(event) === "lamp-pull") {
      event.preventDefault();
      pullingLamp = {
        startY: event.clientY,
        triggered: false,
        pointerId: event.pointerId,
      };
      host.style.cursor = "grabbing";
      renderer.domElement.setPointerCapture(event.pointerId);
      return;
    }
    if (!lit && (current === "lamp" || pick(event) !== "lamp")) return;
    if (
      lit &&
      current === "photography" &&
      pick(event) === "photo-tray" &&
      photoStage === "agitating"
    ) {
      event.preventDefault();
      photoAgitation = {
        x: event.clientX,
        y: event.clientY,
        startX: event.clientX,
        startY: event.clientY,
        travel: 0,
        id: event.pointerId,
      };
      renderer.domElement.setPointerCapture(event.pointerId);
      hoverOutlines = [];
      host.style.cursor = "grabbing";
      return;
    }
    hoverOutlines = [];
    host.style.cursor = "grabbing";
    drag = {
      x: event.clientX,
      y: event.clientY,
      lastX: event.clientX,
      lastY: event.clientY,
    };
    renderer.domElement.setPointerCapture(event.pointerId);
  }
  function move(event) {
    if (photoAgitation) {
      if (event.pointerId !== photoAgitation.id) return;
      event.preventDefault();
      const dx = event.clientX - photoAgitation.x;
      photoAgitation.travel += Math.hypot(dx, event.clientY - photoAgitation.y);
      photoAgitation.x = event.clientX;
      photoAgitation.y = event.clientY;
      photoRock = THREE.MathUtils.clamp(dx * 0.003, -0.055, 0.055);
      agitatePhoto(dx);
      return;
    }
    if (pullingLamp) {
      if (event.pointerId !== pullingLamp.pointerId) return;
      event.preventDefault();
      const dy = Math.max(0, event.clientY - pullingLamp.startY);
      lampPull = Math.min(0.28, dy * 0.0045);
      if (dy >= 36 && !pullingLamp.triggered) {
        pullingLamp.triggered = true;
        onLampPull?.();
      }
      return;
    }
    if (route || inspecting || lampReturning) return;
    lastPointer = { clientX: event.clientX, clientY: event.clientY };
    if (drag) {
      if (
        !lit ||
        ["design", "experiments", "photography", "records"].includes(current)
      )
        return;
      yaw = THREE.MathUtils.clamp(
        yaw + (event.clientX - drag.lastX) * 0.002,
        -0.35,
        0.35,
      );
      pitch = THREE.MathUtils.clamp(
        pitch + (event.clientY - drag.lastY) * 0.003,
        -0.25,
        0.25,
      );
      drag.lastX = event.clientX;
      drag.lastY = event.clientY;
      destination();
    } else {
      const area = pick(event);
      reportHover(area);
    }
  }
  function up(event) {
    if (photoAgitation) {
      if (event.pointerId !== photoAgitation.id) return;
      const gesture = photoAgitation;
      const distance = Math.hypot(
        event.clientX - gesture.startX,
        event.clientY - gesture.startY,
      );
      photoAgitation = null;
      if (distance < 7 && gesture.travel < 7 && photoStage === "agitating")
        tapPhotoTray();
      if (renderer.domElement.hasPointerCapture(event.pointerId))
        renderer.domElement.releasePointerCapture(event.pointerId);
      reportHover(pick(event));
      return;
    }

    if (pullingLamp) {
      if (event.pointerId !== pullingLamp.pointerId) return;
      if (
        !pullingLamp.triggered &&
        Math.abs(event.clientY - pullingLamp.startY) < 8
      ) {
        pullingLamp.triggered = true;
        onLampPull?.();
      }
      pullingLamp = null;
      if (renderer.domElement.hasPointerCapture(event.pointerId))
        renderer.domElement.releasePointerCapture(event.pointerId);
      reportHover(null);
      return;
    }
    if (!drag) return;
    const distance = Math.hypot(event.clientX - drag.x, event.clientY - drag.y);
    drag = null;
    if (distance < 7) {
      const area = pick(event);
      reportHover(area);
      if (area === "photo-dev" && areaIsAllowed(area)) pourPhotoChemical("dev");
      else if (area === "photo-fix" && areaIsAllowed(area))
        pourPhotoChemical("fix");
      else if (area === "photo-tray") {
        if (photoStage === "agitating") tapPhotoTray();
        else if (canViewPhoto(photoAccessState())) onPhotoOpen?.(photoPaper);
      } else if (area === "design-image") onDesignOpen?.(designWork);
      else if (area) onSelect(area);
    } else reportHover(pick(event));
  }
  function areaIsAllowed(area) {
    if (area?.startsWith("photo:"))
      return (
        lit &&
        allowedAreas.has("photography") &&
        canViewPhoto(photoAccessState())
      );
    if (area?.startsWith("photo-"))
      return (
        lit &&
        current === "photography" &&
        allowedAreas.has("photography") &&
        (area === "photo-dev"
          ? photoStage === "latent"
          : area === "photo-fix"
            ? photoStage === "ready-fix"
            : canAgitatePhoto(photoAccessState()) ||
              canViewPhoto(photoAccessState()))
      );

    if (area === "design-image")
      return current === "design" && allowedAreas.has("design");
    if (area === "lamp" || area === "lamp-pull") return !lit;
    if (!lit) return !area;
    return (
      !area ||
      allowedAreas.has(area.startsWith("photo:") ? "photography" : area)
    );
  }
  function getGuideOutlines() {
    if (
      route ||
      lampReturning ||
      drag ||
      pagePaused ||
      pullingLamp ||
      photoAgitation ||
      inspecting
    )
      return [];
    if (!lit)
      return current === "lamp"
        ? areaOutlines["lamp-pull"] || []
        : lampOutlineMeshes || [];
    if (current === "photography") {
      if (photoStage === "pour-dev" || photoStage === "pour-fix") return [];
      if (photoStage === "latent") return areaOutlines["photo-dev"] || [];
      if (photoStage === "agitating") return areaOutlines["photo-tray"] || [];
      if (photoStage === "ready-fix") return areaOutlines["photo-fix"] || [];
      if (canViewPhoto(photoAccessState()))
        return [
          developing,
          ...hanging.flatMap(
            (group) => areaOutlines[group.userData.area] || [],
          ),
        ];
      return [];
    }
    if (current === "overview" && canViewPhoto(photoAccessState()))
      return hanging.flatMap(
        (group) => areaOutlines[group.userData.area] || [],
      );
    if ((current === "studio" || current === "overview") && storyTarget)
      return areaOutlines[storyTarget] || [];
    return [];
  }
  function reportHover(area) {
    const cursor =
      drag || pullingLamp || photoAgitation
        ? "grabbing"
        : area === "lamp-pull" && !lit
          ? "grab"
          : area && !areaIsAllowed(area)
            ? "var(--room-cursor-locked)"
            : area === "studio"
              ? "var(--room-cursor-right)"
              : area === "overview"
                ? "var(--room-cursor-left)"
                : area
                  ? "var(--room-cursor-inspect)"
                  : "grab";
    if (host.style.cursor !== cursor) host.style.cursor = cursor;
    const next = area || null;
    if (next !== hoveredArea) {
      hoveredArea = next;
      onHover(next);
    }
  }
  function lost() {
    pullingLamp = null;
    photoAgitation = null;
    lastPointer = null;
    hoverOutlines = [];
    host.style.cursor = "grab";
    drag = null;
    reportHover(null);
  }
  renderer.domElement.addEventListener("pointerdown", down);
  renderer.domElement.addEventListener("pointermove", move);
  renderer.domElement.addEventListener("pointerup", up);
  renderer.domElement.addEventListener("pointercancel", lost);
  renderer.domElement.addEventListener("pointerleave", lost);
  renderer.domElement.addEventListener("webglcontextlost", onError);
  const darkAmbientColor = new THREE.Color("#cbbca0"),
    studioAmbientColor = new THREE.Color("#cbbca0");
  function changeRoom(area) {
    const targetRoom = roomFor(area);
    const leavingLamp = current === "lamp" && area === "studio";
    const approachingLamp = !lit && current !== "lamp" && area === "lamp";
    if (leavingLamp || approachingLamp) hoverOutlines = [];
    current = area;
    designCloseOccluders.forEach((object) => {
      object.visible = current !== "design";
    });
    hoverOutlines = [];
    onHover(null);
    yaw = 0;
    pitch = 0;
    gazeX = gazeY = 0;
    lastPointer = null;
    destination();
    if (targetRoom === occupiedRoom) {
      if ((leavingLamp || approachingLamp) && motion) {
        lampReturning = true;
        onTransition?.(true, targetRoom);
      }
      return;
    }
    onHover(null);
    hoverOutlines = [];
    if (!motion) {
      camera.position.copy(wantedPos);
      currentLook.copy(wantedLook);
      occupiedRoom = targetRoom;
      doorHinge.rotation.y = 0;
      onRoomChange?.(targetRoom);
      return;
    }
    const positions =
      targetRoom === "studio"
        ? [
            [5.1, 3.3, 3],
            [7.2, 3.3, 0.5],
            [10, 3.3, 3],
          ]
        : [
            [10, 3.3, 3],
            [7, 3.3, 0.5],
            [4.7, 3.3, 3],
          ];
    const looks =
      targetRoom === "studio"
        ? [
            [7, 3.2, 0.5],
            [10, 3.1, 0.5],
            [14, 3, -2],
          ]
        : [
            [7, 3.2, 0.5],
            [4.5, 3.1, 0.5],
            [0, 3, -2.5],
          ];
    route = {
      position: new THREE.CatmullRomCurve3([
        camera.position.clone(),
        ...positions.map((p) => new THREE.Vector3(...p)),
        wantedPos.clone(),
      ]),
      look: new THREE.CatmullRomCurve3([
        currentLook.clone(),
        ...looks.map((p) => new THREE.Vector3(...p)),
        wantedLook.clone(),
      ]),
      start: performance.now(),
      duration: 3200,
      targetRoom,
    };
    onTransition?.(true, targetRoom);
  }
  function tick(time) {
    raf = requestAnimationFrame(tick);
    if (!visible || pagePaused || time - lastFrame < 32) return;
    const frameDelta = Math.min((time - lastFrame) / 1000, 0.1);
    lastFrame = time;
    updateClock();
    tickDesignBook(time);
    tickPhoto(time, frameDelta);
    if (!pullingLamp)
      lampPull = motion ? THREE.MathUtils.damp(lampPull, 0, 14, frameDelta) : 0;
    const cordLength = 0.44 + lampPull;
    lampCord.scale.y = cordLength / 0.44;
    lampCord.position.y = -cordLength / 2;
    lampPullWeight.position.y = -cordLength;
    litMix = motion
      ? THREE.MathUtils.damp(litMix, lit ? 1 : 0.06, 8, frameDelta)
      : lit
        ? 1
        : 0.06;
    bookInkMaterials.forEach((material) =>
      material.color.setScalar(Math.max(litMix, 0.06)),
    );
    const lampBreath = motion
      ? 1 + Math.sin(time * 0.0022) * 0.06 + Math.hypot(gazeX, gazeY) * 0.14
      : 1;
    if (route) {
      const t = Math.min(1, (time - route.start) / route.duration),
        ease = t * t * (3 - 2 * t);
      camera.position.copy(route.position.getPoint(ease));
      currentLook.copy(route.look.getPoint(ease));
      doorHinge.rotation.y =
        Math.max(0, Math.min(1, t * 5, (1 - t) * 5)) * Math.PI * 0.49;
      if (t >= 1) {
        occupiedRoom = route.targetRoom;
        route = null;
        doorHinge.rotation.y = 0;
        onRoomChange?.(occupiedRoom);
        onTransition?.(false, occupiedRoom);
        destination();
      }
    } else if (!pointerHeld) {
      destination();
      const approach = motion
        ? lampReturning
          ? 1 - Math.exp(-6 * frameDelta)
          : 0.075
        : 1;
      camera.position.lerp(wantedPos, approach);
      currentLook.lerp(wantedLook, approach);
      if (
        lampReturning &&
        camera.position.distanceTo(wantedPos) < 0.045 &&
        currentLook.distanceTo(wantedLook) < 0.045
      ) {
        lampReturning = false;
        onTransition?.(false, occupiedRoom);
      }
    }
    if (
      lastPointer &&
      !drag &&
      !pullingLamp &&
      !route &&
      !lampReturning &&
      !inspecting
    ) {
      const area = pick(lastPointer);
      reportHover(area);
    }
    const studioMix = THREE.MathUtils.smoothstep(camera.position.x, 7.1, 8.7);
    roomAmbient.color
      .copy(darkAmbientColor)
      .lerp(studioAmbientColor, studioMix);
    const lightLevel = THREE.MathUtils.clamp((litMix - 0.06) / 0.94, 0, 1);
    roomAmbient.intensity = THREE.MathUtils.lerp(
      0.22,
      0.95 + studioMix * 0.05,
      lightLevel,
    );
    redFill.intensity = 1.15 * (1 - studioMix);
    secondSafeLight.intensity = 14 * (1 - studioMix * 0.95);
    safeLight.intensity = 18 * (1 - studioMix * 0.95);
    const deskGlow = Math.max(litMix, 0.36) * lampBreath;
    studioLamps.forEach((light, index) => {
      light.visible = studioMix > 0.005;
      light.intensity =
        studioIntensities[index] *
        studioMix *
        (light === deskLight ? deskGlow : litMix);
    });
    deskBulbMat.emissiveIntensity = 1.5 * deskGlow;
    studioGlowMaterials.forEach((intensity, material) => {
      material.emissiveIntensity = intensity * litMix;
    });
    if (motion)
      hanging.forEach(
        (group, index) =>
          (group.rotation.y = Math.sin(time * 0.0006 + index) * 0.018),
      );
    hangingImages.forEach((picture) => {
      if (picture.userData.requiresPhotoDevelopment)
        picture.visible = canViewPhoto(photoAccessState());
      const fit = picture.userData.fit,
        image = picture.material.map?.image;
      if (!fit || !image?.width) return;
      const ratio = image.width / image.height;
      picture.scale.set(
        ratio > fit.w / fit.h ? 1 : (fit.h * ratio) / fit.w,
        ratio > fit.w / fit.h ? fit.w / ratio / fit.h : 1,
        1,
      );
      delete picture.userData.fit;
    });
    if (hoverOutlines.length > 0) {
      outline.selectedObjects = hoverOutlines;
      outline.edgeStrength = 4;
      outline.edgeGlow = 0;
    } else {
      const guide = getGuideOutlines();
      outline.selectedObjects = guide;
      if (guide.length > 0) {
        const isDevelopment = current === "photography";
        outline.edgeStrength = motion
          ? (isDevelopment ? 3.3 : 2.1) +
            Math.sin(time * 0.0032) * (isDevelopment ? 0.5 : 0.85)
          : isDevelopment
            ? 3.3
            : 2.2;
        outline.edgeGlow = isDevelopment ? 0.85 : 0.65;
      }
    }
    render();
  }
  resize();
  raf = requestAnimationFrame(tick);
  onReady();
  return {
    setDesignWork,
    setPhotoPaper,
    pourPhotoChemical,
    agitatePhoto,
    tapPhotoTray,
    focus(area) {
      if (route) return;
      const next = views[area] ? area : "overview";
      changeRoom(next);
    },
    lookAround(clientX, clientY) {
      if (
        !motion ||
        ["design", "experiments", "photography", "records"].includes(current) ||
        !lit ||
        route ||
        drag ||
        pullingLamp ||
        lampReturning ||
        inspecting ||
        pointerHeld
      )
        return;
      const bounds = host.getBoundingClientRect();
      gazeX = THREE.MathUtils.clamp(
        ((clientX - bounds.left) / bounds.width) * 2 - 1,
        -1,
        1,
      );
      gazeY = THREE.MathUtils.clamp(
        ((clientY - bounds.top) / bounds.height) * 2 - 1,
        -1,
        1,
      );
    },
    restPointer() {
      pointerHeld = false;
      gazeX = gazeY = 0;
      lost();
    },
    holdPointer(value) {
      pointerHeld = value;
    },
    setAllowedAreas(values) {
      allowedAreas = new Set(values);
      lost();
    },
    setStoryTarget(value) {
      storyTarget = value;
    },
    setPaused(value) {
      pagePaused = value;
    },
    setInspection(value) {
      inspecting = value;
      gazeX = gazeY = 0;
      lost();
    },
    setLit(value) {
      lit = Boolean(value);
      if (!motion) litMix = lit ? 1 : 0.06;
    },
    setMotion(value) {
      motion = value;
      gazeX = gazeY = 0;
      lost();
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      intersection.disconnect();
      renderer.domElement.removeEventListener("pointerdown", down);
      renderer.domElement.removeEventListener("pointermove", move);
      renderer.domElement.removeEventListener("pointerup", up);
      renderer.domElement.removeEventListener("pointercancel", lost);
      renderer.domElement.removeEventListener("pointerleave", lost);
      renderer.domElement.removeEventListener("webglcontextlost", onError);
      scene.traverse((obj) => obj.geometry?.dispose());
      materials.forEach((mat) => mat.dispose());
      textures.forEach((tex) => tex.dispose());
      outline.dispose();
      composer.passes.forEach((pass) => {
        if (pass !== outline) pass.dispose?.();
      });
      composer.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
