import { loadSculta } from "sculta-3d/edge";
// @ts-ignore
import wasmUrl from "sculta-3d/sculta.wasm?url";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

if (typeof window !== 'undefined' && import.meta.env.DEV) {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.getRegistrations().then((registrations) => {
      for (const reg of registrations) reg.unregister();
    }).catch(() => {});
  }
  if ('caches' in window) {
    caches.keys().then((keys) => {
      for (const key of keys) caches.delete(key);
    }).catch(() => {});
  }
}

let scultaEnginePromise: Promise<any> | null = null;

async function getEngine() {
  if (!scultaEnginePromise) {
    scultaEnginePromise = loadSculta(fetch(wasmUrl)).catch((err: any) => {
      scultaEnginePromise = null;
      throw new Error("Failed to load Sculta WASM engine: " + (err.message || err));
    });
  }
  return scultaEnginePromise;
}

function parseNum(str: string): number | null {
  if (!str) return null;
  const m = String(str).match(/\d+(?:\.\d+)?/);
  return m ? parseFloat(m[0]) : null;
}

function translateBearing(values: any, dims: any) {
  const brgNum = String(values.bearingNumber || "").trim();
  if (!brgNum) {
    return { error: "size missing: bearing number" };
  }
  if (!dims || !dims.bore || !dims.od || !dims.width) {
    return { error: "size missing: bore, OD, or width (not in table)" };
  }
  const d = parseNum(dims.bore);
  const D = parseNum(dims.od);
  const B = parseNum(dims.width);
  if (d === null) return { error: "size missing: bore" };
  if (D === null) return { error: "size missing: OD" };
  if (B === null) return { error: "size missing: width" };

  const allText = [
    values.bearingNumber,
    values.suffix1,
    values.suffix2,
    values.suffix3,
    values.suffix1Other,
    values.suffix2Other,
    values.suffix3Other
  ].join(" ").toUpperCase();
  const hasShield = allText.includes("Z") || allText.includes("2Z") || allText.includes("ZZ");

  let code = `units("mm")
d = ${d}
D = ${D}
B = ${B}
t = (D - d) / 2
pm = (D + d) / 4
rr = t * 0.22
outer = pipe(D/2, D/2 - t*0.22, B, segs=64)
inner = pipe(d/2 + t*0.22, d/2, B, segs=64)
n = 14
r1 = sphere(rr, segs=16, at=[(pm*cos(2*pi*i/n), pm*sin(2*pi*i/n), -B*0.22) for i in range(n)])
r2 = sphere(rr, segs=16, at=[(pm*cos(2*pi*i/n), pm*sin(2*pi*i/n), B*0.22) for i in range(n)])`;

  if (hasShield) {
    code += `
s1 = pipe(D/2 - t*0.2, d/2 + t*0.2, 1.5, segs=64, at=(0, 0, B/2 - 1))
s2 = pipe(D/2 - t*0.2, d/2 + t*0.2, 1.5, segs=64, at=(0, 0, 1 - B/2))`;
  }
  return { code };
}

function translateBolt(values: any) {
  const d = parseNum(values.diameter);
  const L = parseNum(values.length);
  if (d === null) return { error: "size missing: diameter" };
  if (L === null) return { error: "size missing: length" };

  const wrenchSizes: Record<number, number> = { 6: 10, 8: 13, 10: 16, 12: 18, 14: 21, 16: 24, 18: 27, 20: 30, 22: 34, 24: 36, 27: 41, 30: 46 };
  const s = wrenchSizes[d] || (d * 1.5);
  const boltType = String(values.type || values.boltType || "").trim().toUpperCase();
  if (boltType && boltType !== "HEX") {
    return { error: "3D for HEX bolts only" };
  }

  const k = d * 0.65;
  const P = parseNum(values.pitch) || ({ 6: 1, 8: 1.25, 10: 1.5, 12: 1.75, 14: 2, 16: 2, 18: 2.5, 20: 2.5, 22: 2.5, 24: 3, 27: 3, 30: 3.5 } as Record<number, number>)[d] || d * 0.13;
  const half = String(values.thread || "").toUpperCase().includes("HALF");
  const turns = Math.max(2, Math.floor((half ? L / 2 : L * 0.9) / P));
  const T = turns * P;
  const color = String(values.material || "").toUpperCase() === "HT" ? "(0.32,0.34,0.38)" : "(0.72,0.74,0.78)";

  const code = `units("mm")
d = ${d}
L = ${L}
s = ${s}
k = ${k}
P = ${P}
T = ${T}
_hex = cyl(s/sqrt(3), k, segs=6, z0=L)
_round = revolve([(0, L), (s*0.48, L), (s/sqrt(3)+0.05, L + k*0.18), (s/sqrt(3)+0.05, L + k*0.82), (s*0.48, L + k), (0, L + k)], segs=72)
_head = _hex | intersect(_round)
_face = cyl(s*0.47, 0.5, segs=72, z0=L-0.4)
_plain = cyl(d/2, L - T + 0.2, segs=64, z0=T - 0.1)
_thread = thread(d/2 - 0.55*P, d/2, P, ${turns}) | align_z0(0)
bolt = _head | add(_face) | add(_plain) | add(_thread) | mat("steel", color=${color}, metallic=0.85, roughness=0.35)`;
  return { code };
}

function translateNut(values: any) {
  const d = parseNum(values.diameter);
  if (d === null) return { error: "size missing: diameter" };

  const wrenchSizes: Record<number, number> = { 6: 10, 8: 13, 10: 16, 12: 18, 14: 21, 16: 24, 18: 27, 20: 30, 22: 34, 24: 36, 27: 41, 30: 46 };
  const s = wrenchSizes[d] || (d * 1.5);
  const k = Math.max(3, d * 0.8);

  const code = `units("mm")
d = ${d}
s = ${s}
k = ${k}
nut = cyl(s/sqrt(3), k, segs=6, z0=0) | cut(cyl(d/2, k + 2))`;
  return { code };
}

const renderTokens = new WeakMap<HTMLElement, number>();
const activeRenderInstances = new WeakMap<HTMLElement, { stop: () => void; renderer: THREE.WebGLRenderer }>();

(window as any).renderSculta3D = async function (modId: string, values: any, containerEl: HTMLElement, errorEl: HTMLElement, extraArgs?: any) {
  if (!containerEl) return;

  const currentToken = (renderTokens.get(containerEl) || 0) + 1;
  renderTokens.set(containerEl, currentToken);

  // Stop and dispose old animation/renderer
  const oldInstance = activeRenderInstances.get(containerEl);
  if (oldInstance) {
    try { oldInstance.stop(); } catch (e) {}
    try { oldInstance.renderer.dispose(); } catch (e) {}
    activeRenderInstances.delete(containerEl);
  }

  if (errorEl) {
    errorEl.style.display = "none";
    errorEl.textContent = "";
  }

  if (["bearing", "bolt", "nut"].indexOf(modId) === -1) {
    containerEl.innerHTML = '<div style="display:flex;align-items:center;justify-content:center;height:100%;color:var(--text-muted);font-size:0.85rem;text-align:center;padding:1rem;">3D view available for Bearing, Bolt, and Nut (Batch 1)</div>';
    return;
  }

  let res: { code?: string; error?: string } = { error: "size missing" };
  if (modId === "bearing") {
    res = translateBearing(values, extraArgs);
  } else if (modId === "bolt") {
    res = translateBolt(values);
  } else if (modId === "nut") {
    res = translateNut(values);
  }

  if (res.error) {
    if (renderTokens.get(containerEl) !== currentToken) return;
    containerEl.innerHTML = `<div style="position:relative;width:100%;height:100%;display:flex;align-items:center;justify-content:center;color:#d97706;font-weight:600;font-size:0.95rem;text-align:center;padding:1rem;">${res.error}<div style="position:absolute;bottom:4px;right:6px;font-size:10px;opacity:0.7;color:inherit;pointer-events:none;">3D v2</div></div>`;
    return;
  }

  try {
    const engine = await getEngine();
    if (renderTokens.get(containerEl) !== currentToken) return;

    const session = engine.createSession();
    try {
      session.eval(res.code!, { strict: true });
      const glbBytes = session.exportSceneBytes("glb");
      session.free();

      if (renderTokens.get(containerEl) !== currentToken) return;

      containerEl.innerHTML = "";
      containerEl.style.position = containerEl.style.position || "relative";
      const badge = document.createElement("div");
      badge.textContent = "3D v2";
      badge.style.cssText = "position:absolute;bottom:4px;right:6px;font-size:10px;color:#9adec6;opacity:0.7;pointer-events:none;z-index:10;background:rgba(0,0,0,0.3);padding:1px 4px;border-radius:3px;";
      containerEl.appendChild(badge);

      const width = containerEl.clientWidth || 280;
      const height = containerEl.clientHeight || 220;

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x0f172a);

      const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
      camera.position.set(50, 50, 50);

      const renderer = new THREE.WebGLRenderer({ antialias: true });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      containerEl.appendChild(renderer.domElement);

      const pmrem = new THREE.PMREMGenerator(renderer);
      scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      pmrem.dispose();

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.05;

      const ambientLight = new THREE.AmbientLight(0xffffff, 0.3);
      scene.add(ambientLight);

      const dirLight1 = new THREE.DirectionalLight(0xffffff, 1.2);
      dirLight1.position.set(50, 100, 50);
      scene.add(dirLight1);

      const dirLight2 = new THREE.DirectionalLight(0x90caf9, 0.6);
      dirLight2.position.set(-50, -50, -50);
      scene.add(dirLight2);

      const loader = new GLTFLoader();
      loader.parse(
        glbBytes.buffer,
        "",
        (gltf: any) => {
          if (renderTokens.get(containerEl) !== currentToken) {
            renderer.dispose();
            return;
          }

          const model = gltf.scene;

          // Scale model from meters to appropriate units
          const raw = new THREE.Box3().setFromObject(model).getSize(new THREE.Vector3());
          const maxRaw = Math.max(raw.x, raw.y, raw.z);
          if (maxRaw > 0) {
            model.scale.setScalar(100 / maxRaw);
            model.updateMatrixWorld(true);
          }

          const box = new THREE.Box3().setFromObject(model);
          const center = box.getCenter(new THREE.Vector3());
          const size = box.getSize(new THREE.Vector3());

          model.position.sub(center);
          scene.add(model);

          const maxDim = Math.max(size.x, size.y, size.z);
          const fov = camera.fov * (Math.PI / 180);
          const cameraDistance = Math.abs(maxDim / Math.sin(fov / 2)) * 0.62;

          camera.position.set(cameraDistance * 0.55, cameraDistance * 0.3, cameraDistance * 0.78);
          controls.target.set(0, 0, 0);
          controls.update();

          let animId: number;
          function animate() {
            animId = requestAnimationFrame(animate);
            controls.update();
            renderer.render(scene, camera);
          }
          animate();

          const resizeObserver = new ResizeObserver((entries) => {
            for (const entry of entries) {
              const w = entry.contentRect.width;
              const h = entry.contentRect.height;
              if (w > 0 && h > 0) {
                camera.aspect = w / h;
                camera.updateProjectionMatrix();
                renderer.setSize(w, h);
              }
            }
          });
          resizeObserver.observe(containerEl);

          activeRenderInstances.set(containerEl, {
            stop: () => {
              cancelAnimationFrame(animId);
              resizeObserver.disconnect();
            },
            renderer
          });
        },
        (loadErr: any) => {
          throw new Error("GLTF parse error: " + (loadErr.message || loadErr));
        }
      );

    } catch (evalErr: any) {
      session.free();
      throw evalErr;
    }
  } catch (err: any) {
    if (renderTokens.get(containerEl) !== currentToken) return;
    console.error("Sculta 3D Render Error:", err);
    if (errorEl) {
      errorEl.textContent = "3D Error: " + (err.message || String(err));
      errorEl.style.display = "block";
    }
    containerEl.innerHTML = `<div style="position:relative;width:100%;height:100%;padding:1rem;color:#f87171;font-size:0.85rem;display:flex;align-items:center;justify-content:center;">3D Error: ${err.message || String(err)}<div style="position:absolute;bottom:4px;right:6px;font-size:10px;opacity:0.7;color:inherit;pointer-events:none;">3D v2</div></div>`;
  }
};
