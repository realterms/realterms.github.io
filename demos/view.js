import * as T from "../vendor/scene.js";
import { btn } from "./lab.js";
export const viewport = `<canvas tabindex="0" aria-label="Vista 3D. Arrastra o usa las flechas para girar"></canvas><div class="row"><small>Arrastra para girar</small>${btn("left", "Izquierda")}${btn("right", "Derecha")}</div>`;
export async function view({ $, signal }, flat = false) {
  const canvas = $("canvas"),
    gl = canvas.getContext("webgl2", { antialias: true, alpha: true });
  if (!gl) {
    canvas.outerHTML =
      '<p role="status">Activa WebGL 2 para ver el modelo. Puedes seguir usando las opciones.</p>';
    return () => {};
  }
  const renderer = new T.WebGLRenderer({
    canvas,
    context: gl,
    alpha: true,
    antialias: true,
  });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio));
  const scene = new T.Scene(),
    model = new T.Group(),
    sun = new T.DirectionalLight(0xffeed9, 2.4),
    sky = new T.HemisphereLight(0xfffaff, 0xffd9ba, 1.85);
  sun.position.set(-3, 6, 4);
  scene.add(sun, sky, model);
  let angle = 0.42,
    pitch = 0.68,
    room = 0,
    state = {},
    mesh;
  const rooms = [
    [0, 0, 0, 0],
    [-2, 0.8, -1.7, -0.14],
    [2.5, 0.9, -2, 0.2],
    [-2, 0.68, 2, 0.34],
    [2.6, 0.65, 2, -0.37],
  ];
  const ortho = new T.OrthographicCamera(),
    eye = new T.PerspectiveCamera(73, 1, 0.04, 50);
  function clear() {
    model.traverse((o) => {
      if (o.isMesh) {
        o.geometry.dispose();
        o.material.dispose();
      }
    });
    model.clear();
  }
  function box(x, y, z, w, h, d, color) {
    const geometry = new T.BoxGeometry(w, h, d, 8, 8, 8);
    const pos = geometry.attributes.position;
    const radius = Math.min(0.09, w * 0.44, h * 0.44, d * 0.44);
    for (let i = 0; i < pos.count; i++) {
      const a = [pos.getX(i), pos.getY(i), pos.getZ(i)];
      const inner = a.map(
        (v, j) =>
          Math.sign(v) * Math.min(Math.abs(v), [w, h, d][j] / 2 - radius),
      );
      const delta = a.map((v, j) => v - inner[j]);
      const len = Math.hypot(...delta);
      pos.setXYZ(i, ...inner.map((v, j) => v + (radius * delta[j]) / len));
    }
    geometry.computeVertexNormals();
    const o = new T.Mesh(geometry, new T.MeshStandardMaterial({ color }));
    o.position.set(x, y, z);
    model.add(o);
    return o;
  }
  function dish(i) {
    function oval(x, y, z, w, h, d, color, angle = 0) {
      const geo = new T.BoxGeometry(1, 1, 1, 10, 10, 10),
        pos = geo.attributes.position;
      for (let j = 0; j < pos.count; j++) {
        const a = [pos.getX(j), pos.getY(j), pos.getZ(j)],
          len = Math.hypot(...a);
        pos.setXYZ(j, ...a.map((v) => v / len));
      }
      geo.computeVertexNormals();
      const o = new T.Mesh(geo, new T.MeshStandardMaterial({ color }));
      o.scale.set(w, h, d);
      o.position.set(x, y, z);
      o.rotation.y = angle;
      model.add(o);
    }
    oval(0, -0.28, 0, 1.56, 0.19, 1.56, 0x317673);
    oval(0, -0.21, 0, 1.47, 0.17, 1.47, 0xfff9e8);
    const red = 0xd83220,
      green = 0x488139;
    if (i === 5) {
      oval(0, 0.01, 0, 1, 0.08, 1, 0xa13e13);
      oval(0, 0.25, 0, 0.79, 0.38, 0.79, 0xffc344);
      oval(0, 0.53, 0, 0.59, 0.13, 0.59, 0xba4f23);
      oval(0, 0.75, 0, 0.18, 0.18, 0.18, red);
    } else if (i === 1) {
      for (let j = -1; j < 2; j++) {
        oval(
          0.15 * j,
          0.05 + 0.18 * (j + 1),
          0.47 * j,
          0.95,
          0.18,
          0.43,
          0xb05a20,
          0.28,
        );
        oval(
          0.15 * j,
          0.1 + 0.18 * (j + 1),
          0.47 * j,
          0.86,
          0.16,
          0.37,
          0xffd88c,
          0.28,
        );
      }
    } else if (i === 2 || i === 3) {
      oval(0, 0.1, 0, 1.07, 0.25, 1.07, i === 2 ? 0xeca537 : 0x84a24e);
      for (let j = 0; j < 46; j++) {
        const r = Math.sqrt(j / 50),
          t = j * 2.4;
        oval(
          Math.sin(t) * r,
          0.36 - r * r * 0.16,
          Math.cos(t) * r,
          i === 3 ? 0.24 : 0.12,
          0.065,
          0.07,
          j % 7 === 0 ? red : j % 5 === 0 ? green : 0xffd057,
          t,
        );
      }
    } else {
      for (let j = 0; j < 7; j++) {
        const a = (j * 6.28) / 7,
          x = Math.cos(a) * 0.75,
          z = Math.sin(a) * 0.75;
        oval(x, 0.13, z, 0.44, i ? 0.38 : 0.16, 0.37, red, a);
        oval(
          x,
          0.3 + (i ? 0.2 : 0),
          z,
          0.17,
          0.045,
          0.09,
          i ? green : 0xff9461,
          a,
        );
      }
    }
    for (let j = 0; j < 3; j++)
      oval(
        0.12 * j - 0.1,
        i === 5 ? 0.72 : 0.51,
        0,
        0.31,
        0.06,
        0.12,
        green,
        j * 2.1,
      );
  }
  function furnish() {
    clear();
    const { color: c, kitchen, extra, wide, tiles, index } = state;
    const wood = 0xb17347,
      dark = 0x342f45,
      cream = 0xfff5dc;
    if (state.dish != null) {
      dish(state.dish);
      return;
    }
    if (kitchen) {
      const n = wide;
      box(0, -1, 0, n + 0.5, 0.12, 2.6, wood);
      box(0, 0.25, -1.2, n + 0.5, 2.5, 0.1, tiles ? 0x95d7ca : cream);
      for (let i = 0; i < n; i++) {
        let x = i - (n - 1) / 2;
        box(x, -0.35, -0.52, 0.98, 1.2, 1.2, c);
        box(x, 0.04, 0.1, 0.36, 0.055, 0.05, dark);
        if (i !== 1) {
          box(x, 1.08, -0.85, 0.98, 0.85, 0.67, c);
          box(x, 0.78, -0.49, 0.32, 0.045, 0.04, dark);
        }
      }
      box(0, 0.27, -0.53, n + 0.14, 0.12, 1.28, cream);
      box(1 - n / 2 + 0.5, 0.35, -0.5, 0.88, 0.05, 0.79, dark);
      if (extra) {
        box(0, -0.44, 0.78, n * 0.62, 1, 0.7, wood);
        box(0, 0.09, 0.78, n * 0.68, 0.09, 0.81, cream);
      }
    } else {
      // Seis muebles, con cuatro patas y herrajes propios
      let [w, h, d] = [
        [2, 0.8, 1.45],
        [1.24, 0.4, 1.16],
        [2.4, 0.52, 1.1],
        [2, 1.5, 0.9],
        [1.15, 0.42, 1.1],
        [2.28, 1.45, 1.12],
      ][index];

      for (const x of [-1, 1])
        for (const z of [-1, 1])
          box(
            x * (w / 2 - 0.12),
            -0.48,
            z * (d / 2 - 0.12),
            0.15,
            1.08,
            0.15,
            wood,
          );
      if (index === 3 || index === 5) {
        box(0, 0.24, 0, w, h, d, c);
        for (let i = -1; i <= 1; i++) {
          box(0, 0.24 + i * 0.47, d / 2, w - 0.08, 0.435, 0.06, cream);
          box(0, 0.24 + i * 0.47, d / 2 + 0.08, 0.28, 0.08, 0.08, wood);
        }
      } else {
        box(0, 0, 0, w, 0.22, d, c);
        if (index === 1 || index === 4) {
          box(0, 0.58, -0.49, w, 1.2, 0.19, c);
          box(0, 0.14, 0.08, w - 0.04, 0.14, d - 0.12, cream);
        }
      }
    }
  }
  function paint() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h || signal.aborted) return;
    let camera = room ? eye : ortho;
    const ratio = w / h;
    if (room) {
      const [x, y, z] = rooms[room];
      eye.aspect = ratio;
      eye.position.set(
        x + Math.sin(angle) * 1.12,
        1.69,
        z + Math.cos(angle) * 1.17,
      );
      eye.lookAt(
        x - Math.sin(angle) * 1.35,
        y + (pitch - 0.68) * 2,
        z - Math.cos(angle) * 1.35,
      );
    } else {
      const half =
        (flat ? 5.55 : state.kitchen ? state.wide * 0.53 + 0.85 : 1.75) /
        Math.min(1, ratio);
      Object.assign(ortho, {
        left: -half * ratio,
        right: half * ratio,
        top: half,
        bottom: -half,
        near: 0.01,
        far: 60,
      });
      ortho.position.set(
        Math.sin(angle) * Math.cos(pitch) * 18,
        Math.sin(pitch) * 18,
        Math.cos(angle) * Math.cos(pitch) * 18,
      );
      ortho.lookAt(0, 0, 0);
    }
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  }
  const resize = new ResizeObserver(() => {
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    paint();
  });
  resize.observe(canvas);
  signal.addEventListener(
    "abort",
    () => {
      resize.disconnect();
      clear();
      renderer.dispose();
      renderer.forceContextLoss();
    },
    { once: true },
  );
  let drag;
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    drag = [e.clientX, e.clientY, angle, pitch];
  };
  canvas.onlostpointercapture = () => (drag = null);
  canvas.onpointermove = (e) => {
    if (drag) {
      angle = drag[2] - (e.clientX - drag[0]) * 0.014;
      pitch = Math.max(
        0.12,
        Math.min(1.48, drag[3] + (e.clientY - drag[1]) * 0.01),
      );
      paint();
    }
  };
  canvas.onkeydown = (e) => {
    if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
      e.preventDefault();
      angle += e.key === "ArrowLeft" ? -0.4 : 0.4;
      paint();
    }
  };
  if (flat) {
    mesh = (
      await new T.GLTFLoader()
        .setMeshoptDecoder(T.MeshoptDecoder)
        .loadAsync("img/piso.glb")
    ).scene;
    model.add(mesh);
    if (signal.aborted) {
      clear();
      return () => {};
    }
  }
  return (s, action) => {
    if (action === "left" || action === "right")
      angle += action === "left" ? -0.5 : 0.5;
    else if (flat) {
      if (room !== s.room || action === "room0") {
        room = s.room;
        angle = room ? rooms[room][3] : 0.42;
        pitch = 0.68;
      }
      sun.intensity = s.night ? 0.4 : 2.4;
      sky.intensity = s.night ? 0.84 : 1.85;
      sky.color.set(s.night ? 0x8db0ff : 0xfffaff);
      canvas.style.background = s.night ? "#232442" : "#f2e5ce";
      mesh.traverse((o) => {
        if (o.material?.name === "cb8653")
          o.material.color.set(s.oak ? 0xeed4a4 : 0xcb8653);
      });
    } else {
      state = s;
      furnish();
    }
    paint();
    canvas.dataset.ready = "true";
  };
}
