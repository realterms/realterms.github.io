/* Modelos 3D procedurales de la tienda «Lumbre»: visor giratorio y renders de producto.
   La lámpara procedural y su escena proceden de «lumen-configurator» © 2026 Affif Ariza Adiwijaya, licencia MIT
   (https://github.com/affifariza04/lumen-configurator).
   MIT License — Permission is hereby granted, free of charge, to any person obtaining a copy of this software and
   associated documentation files (the "Software"), to deal in the Software without restriction, subject to the
   above copyright notice and this permission notice being included in all copies or substantial portions. */
export const FINISH = {
  brass: { color: "#B8925A", metalness: 1, roughness: 0.3 },
  graphite: { color: "#2B2B2E", metalness: 0.85, roughness: 0.42 },
  chalk: { color: "#ECE8E1", metalness: 0, roughness: 0.55 },
};
export const FABRIC = { linen: "#E6DCCB", terracotta: "#B9603F", sage: "#8F9E80", ink: "#2A3146" };
const SIZE = { s: 0.85, m: 1, l: 1.18 };
const CABLE = { black: "#1d1c1c", rust: "#A4502C", cream: "#E9E0CE" };
const BG = "#EEE8DF", BG_LIT = "#2A241F";
// encuadre por tipo: [altura del punto de mira, distancia]
const FRAME = { lamp: [0.31, 1.9], globe: [0.22, 1.45], arc: [0.27, 1.9], shade: [0.13, 1.3], bulb: [0.15, 1.05] };
const VIEWS = {
  main: null,
  base: { pos: [0.42, 0.36, 0.58], target: [0, 0.055, 0] },
  shade: { pos: [0.62, 0.78, 0.86], target: [0, 0.49, 0] },
  neck: { pos: [0.3, 0.55, 0.5], target: [0, 0.42, 0] },
};

export async function createStudio() {
  const T = await import("../../vendor/three.js");

  function world(renderer) {
    renderer.outputColorSpace = T.SRGBColorSpace; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.82;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
    const scene = new T.Scene(); scene.background = new T.Color(BG);
    const pm = new T.PMREMGenerator(renderer);
    scene.environment = pm.fromScene(new T.RoomEnvironment(), 0.04).texture; pm.dispose();
    const key = new T.DirectionalLight("#fff6ea", 1.5); key.position.set(1.2, 2, 1); key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 6;
    Object.assign(key.shadow.camera, { left: -0.9, right: 0.9, top: 0.9, bottom: -0.9 });
    const floor = new T.Mesh(new T.CircleGeometry(3, 64), new T.ShadowMaterial({ opacity: 0.17 }));
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
    const hemi = new T.HemisphereLight("#ffffff", "#d8cbb8", 0.5);
    const bulb = new T.PointLight("#FFC988", 0, 3, 1.6);
    const model = new T.Group();
    scene.add(key, hemi, floor, bulb, model);
    return { scene, key, hemi, bulb, model };
  }

  const lathe = (pts) => new T.LatheGeometry(pts.map(([x, y]) => new T.Vector2(x, y)), 96);
  // perfiles de abajo arriba (normales hacia fuera)
  const SHADES = {
    dome: Array.from({ length: 24 }, (_, i) => { const a = (1 - i / 23) * Math.PI * 0.5; return [0.06 + 0.2 * Math.sin(a), 0.2 * Math.cos(a)]; }),
    cone: [[0.23, 0], [0.075, 0.21]],
    drum: [[0.19, 0], [0.175, 0.19]],
  };

  function build(w, spec, lit) {
    const { model, bulb, scene, key, hemi } = w;
    model.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
    model.clear();
    const metal = new T.MeshStandardMaterial(FINISH[spec.finish || "brass"]);
    const warm = spec.tone === "neutral" ? "#FFF1DE" : "#FFCB85";
    const add = (geo, mat, x = 0, y = 0, z = 0, parent = model) => {
      const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
    };
    const shade = (kind, color, y, scale = 1, x = 0) => {
      const g = new T.Group(), pts = SHADES[kind], geo = lathe(pts);
      add(geo, new T.MeshStandardMaterial({ color: FABRIC[color], roughness: 0.92 }), 0, 0, 0, g);
      const inner = add(geo.clone(), new T.MeshStandardMaterial({ side: T.BackSide, color: "#FFF3DF", roughness: 0.9, emissive: new T.Color(warm), emissiveIntensity: lit ? 1.1 : 0 }), 0, 0, 0, g);
      inner.scale.set(0.985, 0.995, 0.985);
      for (const [r, h] of [pts[0], pts[pts.length - 1]]) add(new T.TorusGeometry(r, 0.0035, 8, 96), metal, 0, h, 0, g).rotation.x = Math.PI / 2;
      g.position.set(x, y, 0); g.scale.setScalar(scale); model.add(g);
    };
    const cable = () => {
      const m = new T.MeshStandardMaterial({ color: CABLE[spec.cable || "black"], roughness: 0.8 });
      add(new T.CylinderGeometry(0.004, 0.004, 0.24, 12), m, -0.2, 0.004, -0.05).rotation.z = Math.PI / 2;
    };
    const glow = (color, on) => new T.MeshStandardMaterial({ color, roughness: 0.25, emissive: new T.Color(warm), emissiveIntensity: lit ? on : 0.04 });
    let bulbPos = [0, 0.47, 0];
    if (spec.kind === "globe") {
      add(lathe([[0, 0], [0.1, 0], [0.104, 0.008], [0.098, 0.05], [0.06, 0.07], [0.055, 0.09], [0, 0.09]]), metal);
      add(new T.SphereGeometry(0.155, 64, 48), glow(spec.fabric ? FABRIC[spec.fabric] : "#F3EDE2", 0.9), 0, 0.23);
      bulbPos = [0, 0.42, 0.1];
    } else if (spec.kind === "arc") {
      add(new T.CylinderGeometry(0.11, 0.115, 0.035, 64), metal, -0.17, 0.018);
      add(new T.CylinderGeometry(0.009, 0.009, 0.36, 24), metal, -0.17, 0.21);
      add(new T.TorusGeometry(0.17, 0.009, 16, 96, Math.PI), metal, 0, 0.39);
      add(new T.CylinderGeometry(0.009, 0.009, 0.04, 24), metal, 0.17, 0.375);
      add(new T.SphereGeometry(0.022, 24, 16), metal, 0.17, 0.357);
      shade("dome", spec.fabric || "linen", 0.23, 0.6, 0.17);
      bulbPos = [0.17, 0.24, 0];
    } else if (spec.kind === "shade") {
      shade(spec.shade, spec.fabric || "linen", 0.004);
      bulbPos = [0, 0.1, 0];
    } else if (spec.kind === "bulb") {
      add(new T.SphereGeometry(0.085, 64, 48), glow("#F6F1E6", 1.3), 0, 0.215);
      add(lathe([[0.036, 0.08], [0.04, 0.11], [0.062, 0.162]]), glow("#F6F1E6", 1.3));
      add(new T.CylinderGeometry(0.036, 0.036, 0.062, 48), metal, 0, 0.05);
      for (let i = 0; i < 4; i++) add(new T.TorusGeometry(0.036, 0.004, 8, 48), metal, 0, 0.028 + i * 0.014).rotation.x = Math.PI / 2;
      add(new T.CylinderGeometry(0.014, 0.026, 0.018, 32), new T.MeshStandardMaterial({ color: "#222" }), 0, 0.01);
      bulbPos = [0, 0.33, 0.1];
    } else {
      add(lathe([[0, 0], [0.12, 0], [0.126, 0.007], [0.122, 0.02], [0.03, 0.028], [0.012, 0.034], [0, 0.034]]), metal);
      add(new T.CylinderGeometry(0.009, 0.01, 0.37, 32), metal, 0, 0.215);
      add(lathe([[0, 0], [0.022, 0], [0.024, 0.022], [0.015, 0.05], [0, 0.05]]), metal, 0, 0.39);
      if (spec.dimmer !== false) add(new T.CylinderGeometry(0.016, 0.016, 0.016, 32), metal, 0.026, 0.414).rotation.z = Math.PI / 2;
      shade(spec.shade || "dome", spec.fabric || "linen", 0.4);
      cable();
    }
    const s = spec.kind === "lamp" ? SIZE[spec.size || "m"] : 1;
    model.scale.setScalar(s);
    bulb.position.set(bulbPos[0] * s, bulbPos[1] * s, bulbPos[2]);
    bulb.intensity = lit ? 0.9 : 0; bulb.color.set(warm);
    scene.background.set(lit ? BG_LIT : spec.bg || BG);
    key.intensity = lit ? 0.18 : 1.5; hemi.intensity = lit ? 0.18 : 0.5; scene.environmentIntensity = lit ? 0.25 : 1;
  }

  const place = (camera, spec, view) => {
    const [ty, d] = FRAME[spec.kind], v = VIEWS[view || "main"];
    const k = spec.kind === "lamp" ? SIZE[spec.size || "m"] : 1; // los detalles acompañan al tamaño
    const t = v ? v.target.map((n) => n * k) : [0, ty, 0], p = v ? v.pos.map((n) => n * k) : [d * 0.55, ty + d * 0.2, d * 0.81];
    camera.position.set(...p); camera.lookAt(...t); return t;
  };

  // Renders fijos (miniaturas y galería), con caché.
  let shot = null;
  const cache = new Map();
  function picture(spec, { lit = false, view = "main" } = {}) {
    const id = JSON.stringify([spec, lit, view]);
    if (cache.has(id)) return cache.get(id);
    if (!shot) {
      const renderer = new T.WebGLRenderer({ antialias: true });
      renderer.setPixelRatio(1); renderer.setSize(640, 640, false);
      shot = { renderer, w: world(renderer), camera: new T.PerspectiveCamera(28, 1, 0.01, 20) };
    }
    build(shot.w, spec, lit); place(shot.camera, spec, view);
    shot.renderer.render(shot.w.scene, shot.camera);
    const url = shot.renderer.domElement.toDataURL("image/jpeg", 0.88);
    cache.set(id, url); return url;
  }

  // Visor giratorio (un solo contexto; el canvas se recoloca al cambiar de vista).
  let live = null;
  function viewer() {
    if (live) return live;
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-label", "Vista 3D del producto. Arrastra para girarlo");
    canvas.setAttribute("role", "img");
    const renderer = new T.WebGLRenderer({ canvas, antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    const w = world(renderer), camera = new T.PerspectiveCamera(30, 1, 0.01, 20);
    const controls = new T.OrbitControls(camera, canvas);
    Object.assign(controls, { enableDamping: true, enablePan: false, enableZoom: false, minDistance: 0.4, maxDistance: 3, maxPolarAngle: Math.PI * 0.49, autoRotateSpeed: 0.9 });
    controls.autoRotate = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    canvas.addEventListener("pointerdown", () => (controls.autoRotate = false));
    let framed = "";
    const resize = () => {
      const p = canvas.parentElement; if (!p?.clientWidth || !p.clientHeight) return;
      renderer.setSize(p.clientWidth, p.clientHeight, false);
      camera.aspect = p.clientWidth / p.clientHeight;
      camera.fov = camera.aspect < 1 ? 36 : 30; camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    live = {
      mount(host) { ro.disconnect(); host.prepend(canvas); ro.observe(host); resize(); renderer.setAnimationLoop(() => { controls.update(); renderer.render(w.scene, camera); }); },
      stop() { ro.disconnect(); renderer.setAnimationLoop(null); canvas.remove(); framed = ""; },
      apply(spec, lit, view = "main") {
        build(w, spec, lit);
        const id = spec.kind + view;
        if (id !== framed) { framed = id; controls.target.set(...place(camera, spec, view)); controls.update(); }
      },
      dispose() { this.stop(); controls.dispose(); renderer.dispose(); renderer.forceContextLoss(); },
    };
    return live;
  }

  function dispose() { live?.dispose(); if (shot) { shot.renderer.dispose(); shot.renderer.forceContextLoss(); } }
  return { picture, viewer, dispose };
}
