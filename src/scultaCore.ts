import { loadSculta } from "sculta-3d/edge";
import scultaWasmBase64 from "virtual:sculta-wasm";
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

function decodeBase64(b64: string): Uint8Array | null {
  if (!b64) return null;
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function xhrBytes(url: string, ms: number): Promise<Uint8Array> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("GET", url, true);
    xhr.responseType = "arraybuffer";
    xhr.timeout = ms;
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300 && xhr.response) {
        resolve(new Uint8Array(xhr.response));
      } else {
        reject(new Error("HTTP " + xhr.status));
      }
    };
    xhr.onerror = () => reject(new Error("network error"));
    xhr.ontimeout = () => reject(new Error("timeout"));
    xhr.send();
  });
}

const WASM_FALLBACK_URL = "https://cdn.jsdelivr.net/npm/sculta-3d@0.4.7/wasm/sculta.wasm";

export async function getEngine() {
  if (!scultaEnginePromise) {
    scultaEnginePromise = (async () => {
      let bytes = decodeBase64(scultaWasmBase64);
      if (!bytes) {
        try {
          bytes = await xhrBytes(wasmUrl, 15000);
        } catch {
          bytes = await xhrBytes(WASM_FALLBACK_URL, 30000);
        }
      }
      const eng = await loadSculta(bytes);
      return eng;
    })().catch((err: any) => {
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

function status(el: HTMLElement, text: string) {
  el.innerHTML = '<div style="display:flex;align-items:center;justify-content:center;height:100%;padding:1rem;text-align:center;font-size:0.9rem;font-weight:400;color:#4b5560;">' + text + '</div>';
}

function escapeHtml(s: string): string {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

const WRENCH: Record<number, number> = { 6: 10, 8: 13, 10: 16, 12: 18, 14: 21, 16: 24, 18: 27, 20: 30, 22: 34, 24: 36, 27: 41, 30: 46 };
const PITCH: Record<number, number> = { 6: 1, 8: 1.25, 10: 1.5, 12: 1.75, 14: 2, 16: 2, 18: 2.5, 20: 2.5, 22: 2.5, 24: 3, 27: 3, 30: 3.5 };

export function translateBearing(values: any, dims: any) {
  const num = String(values.bearingNumber || "").toUpperCase().replace(/[\s-]+/g, "");
  if (!num) return { error: "size missing: bearing number" };
  const d = parseNum(dims?.bore), D = parseNum(dims?.od), B = parseNum(dims?.width);
  if (d === null || D === null || B === null) return { error: "size missing: bore, OD or width (not in table)" };

  let type = String(values.drawingType || "Auto");
  if (type === "Auto") {
    type = /^(HMK|RNA|NKI|HK|NK|NA|BK)\d/.test(num) ? "Needle" : /^N[A-Z]*\d/.test(num) ? "Cylindrical"
      : /^2[0-4]\d{3}/.test(num) ? "Spherical" : /^3[0-3]\d{3}/.test(num) ? "Tapered" : /^5[1-4]\d{3}/.test(num) ? "Thrust" : "Ball";
  }
  type = type.split(" ")[0];
  const t = (D - d) / 2, pm = (D + d) / 4, h = B / 2, c = Math.min(t, B) * 0.08;
  const re = type === "Needle" ? Math.min(t * 0.24, B * 0.2) : Math.min(t * 0.27, B * (type === "Spherical" ? 0.2 : 0.38));
  const n = Math.max(6, Math.floor((2 * Math.PI * pm) / (re * 2.3)));
  const ring = (z: number) => `at=[(${pm}*cos(2*pi*i/${n}), ${pm}*sin(2*pi*i/${n}), ${z}) for i in range(${n})]`;
  const steel = `mat("steel", color=(0.74,0.76,0.80), metallic=0.9, roughness=0.28)`;
  const roll = `mat("roller", color=(0.55,0.58,0.63), metallic=0.9, roughness=0.22)`;

  let code = `units("mm")\n`;
  if (type === "Thrust") {
    code += `low = pipe(${D / 2}, ${d / 2}, ${B * 0.32}, segs=96, at=(0,0,${-B * 0.34})) | ${steel}
top = pipe(${D / 2}, ${d / 2}, ${B * 0.32}, segs=96, at=(0,0,${B * 0.34})) | ${steel}
balls = sphere(${Math.min(t * 0.3, B * 0.22)}, segs=24, ${ring(0)}) | ${roll}`;
    return { code };
  }
  const Ro = D / 2 - t * 0.27, Ri = d / 2 + t * 0.27;
  const profile = (a: number, b: number) => `revolve([(${a},${-h}), (${b - c},${-h}), (${b},${-h + c}), (${b},${h - c}), (${b - c},${h}), (${a},${h}), (${a},${-h})], segs=96)`;
  code += `outer = ${profile(Ro, D / 2)} | ${steel}
inner = revolve([(${d / 2},${-h + c}), (${d / 2 + c},${-h}), (${Ri},${-h}), (${Ri},${h}), (${d / 2 + c},${h}), (${d / 2},${h - c}), (${d / 2},${-h + c})], segs=96) | ${steel}
`;
  if (type === "Spherical") {
    const l = B * 0.17;
    const barrel = `_b = revolve([(0,${-l}), (${re * 0.7},${-l}), (${re},0), (${re * 0.7},${l}), (0,${l})], segs=20)`;
    code += `${barrel}
r1 = _b | move(${pm},0,${-B * 0.22}) | radial(${n}, r=0) | ${roll}
r2 = _b | move(${pm},0,${B * 0.22}) | radial(${n}, r=0) | ${roll}`;
  } else if (type === "Cylindrical" || type === "Needle") {
    code += `rollers = cyl(${re}, ${B * 0.64}, segs=20, ${ring(0)}) | ${roll}`;
  } else if (type === "Tapered") {
    code += `rollers = cone(${re}, ${re * 0.65}, ${B * 0.66}, ${ring(0)}) | ${roll}`;
  } else {
    code += `balls = sphere(${re}, segs=24, ${ring(0)}) | ${roll}`;
  }

  const sfx = [values.suffix1, values.suffix2, values.suffix3, values.suffix1Other, values.suffix2Other, values.suffix3Other].join(" ").toUpperCase();
  const seal = /RS/.test(sfx), two = /2Z|ZZ|2RS/.test(sfx), one = two || seal || /(^| )Z( |$)/.test(sfx);
  const cover = seal ? `mat("rubber", color=(0.08,0.08,0.09), roughness=0.8)` : `mat("shield", color=(0.66,0.69,0.73), metallic=0.9, roughness=0.4)`;
  if (one) code += `\ns1 = pipe(${Ro + 0.2}, ${Ri - 0.2}, ${B * 0.04}, segs=96, at=(0,0,${h - B * 0.07})) | ${cover}`;
  if (two) code += `\ns2 = pipe(${Ro + 0.2}, ${Ri - 0.2}, ${B * 0.04}, segs=96, at=(0,0,${-h + B * 0.07})) | ${cover}`;
  return { code };
}

export function translateBolt(values: any) {
  if (values.type && values.type !== "HEX") return { error: "3D for HEX bolts only" };
  const d = parseNum(values.diameter), L = parseNum(values.length);
  if (d === null) return { error: "size missing: diameter" };
  if (L === null) return { error: "size missing: length" };
  const s = WRENCH[d] || d * 1.5, k = d * 0.65;
  const P = parseNum(values.pitch) || PITCH[d] || d * 0.13;
  const half = String(values.thread || "").toUpperCase().includes("HALF");
  const turns = Math.max(2, Math.floor((half ? L / 2 : L * 0.9) / P));
  const T = turns * P;
  const color = values.material === "HT" ? "(0.32,0.34,0.38)" : values.material === "COPPER" ? "(0.80,0.50,0.32)" : "(0.74,0.76,0.80)";
  const code = `units("mm")
_round = revolve([(0,${L}), (${s * 0.48},${L}), (${s / Math.sqrt(3) + 0.05},${L + k * 0.18}), (${s / Math.sqrt(3) + 0.05},${L + k * 0.82}), (${s * 0.48},${L + k}), (0,${L + k})], segs=72)
_head = cyl(${s / Math.sqrt(3)}, ${k}, segs=6, z0=${L}) | intersect(_round)
_face = cyl(${s * 0.47}, 0.5, segs=72, z0=${L - 0.4})
_plain = cyl(${d / 2}, ${L - T + 0.2}, segs=64, z0=${T - 0.1})
_thread = thread(${d / 2 - 0.55 * P}, ${d / 2}, ${P}, ${turns}) | align_z0(0)
bolt = _head | add(_face) | add(_plain) | add(_thread) | mat("steel", color=${color}, metallic=0.85, roughness=0.32)`;
  return { code };
}

export function translateNut(values: any) {
  const d = parseNum(values.diameter);
  if (d === null) return { error: "size missing: diameter" };
  const type = String(values.type || "HEX");
  const s = WRENCH[d] || d * 1.5, P = PITCH[d] || d * 0.13, R = s / Math.sqrt(3);
  const k = type === "COUPLING" ? d * 3 : type === "THIN" || type === "JAM" ? d * 0.5 : d * 0.8;
  const color = values.material === "HT" ? "(0.32,0.34,0.38)" : values.material === "COPPER" ? "(0.80,0.50,0.32)" : "(0.74,0.76,0.80)";
  let code = `units("mm")
_round = revolve([(0,0), (${s * 0.48},0), (${R + 0.05},${k * 0.14}), (${R + 0.05},${k * 0.86}), (${s * 0.48},${k}), (0,${k})], segs=72)
_body = cyl(${R}, ${k}, segs=6, z0=0) | intersect(_round)
_thread = thread(${d / 2 - 0.55 * P}, ${d / 2}, ${P}, ${Math.ceil(k / P) + 2}) | align_z0(${-P})
nut = _body | cut(_thread) | mat("steel", color=${color}, metallic=0.85, roughness=0.32)`;
  if (type === "NYLOC") code += `\ninsert = pipe(${s * 0.42}, ${d / 2}, ${d * 0.2}, segs=72, at=(0,0,${k + d * 0.1})) | mat("nylon", color=(0.10,0.35,0.85), roughness=0.6)`;
  return { code };
}

const renderTokens = new WeakMap<HTMLElement, number>();
const activeRenderInstances = new WeakMap<HTMLElement, { stop: () => void; renderer: THREE.WebGLRenderer }>();

export async function renderSculta3D(modId: string, values: any, containerEl: HTMLElement, errorEl: HTMLElement, extraArgs?: any) {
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
    let friendly = res.error;
    if (res.error.startsWith("size missing")) {
      friendly = "Fill the required fields to see the 3D view";
    } else if (/only$/i.test(res.error) || /unsupported/i.test(res.error)) {
      friendly = "3D for this type is coming soon";
    }
    status(containerEl, escapeHtml(friendly));
    return;
  }

  try {
    status(containerEl, "Loading 3D...");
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

      const width = containerEl.clientWidth || 280;
      const height = containerEl.clientHeight || 220;

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0xc3c8ce);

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

          // Soft blob shadow below the model (+Y is up)
          const shadowCanvas = document.createElement("canvas");
          shadowCanvas.width = 256;
          shadowCanvas.height = 256;
          const shadowCtx = shadowCanvas.getContext("2d");
          if (shadowCtx) {
            const grad = shadowCtx.createRadialGradient(128, 128, 0, 128, 128, 128);
            grad.addColorStop(0, "rgba(0,0,0,0.38)");
            grad.addColorStop(1, "rgba(0,0,0,0)");
            shadowCtx.fillStyle = grad;
            shadowCtx.fillRect(0, 0, 256, 256);
          }
          const shadowTexture = new THREE.CanvasTexture(shadowCanvas);
          const shadowRadius = 0.75 * Math.max(size.x, size.z);
          const shadowGeometry = new THREE.CircleGeometry(shadowRadius, 48);
          const shadowMaterial = new THREE.MeshBasicMaterial({
            map: shadowTexture,
            transparent: true,
            depthWrite: false
          });
          const shadowMesh = new THREE.Mesh(shadowGeometry, shadowMaterial);
          shadowMesh.rotation.x = -Math.PI / 2;
          const placedBox = new THREE.Box3().setFromObject(model);
          shadowMesh.position.set(0, placedBox.min.y - size.y * 0.06, 0);
          shadowMesh.renderOrder = -1;
          scene.add(shadowMesh);

          const maxDim = Math.max(size.x, size.y, size.z);
          const fov = camera.fov * (Math.PI / 180);
          const cameraDistance = Math.abs(maxDim / Math.sin(fov / 2)) * 0.62;

          if (modId === "bolt") camera.position.set(cameraDistance * 0.55, cameraDistance * 0.3, cameraDistance * 0.78);
          else camera.position.set(cameraDistance * 0.3, cameraDistance * 0.9, cameraDistance * 0.55);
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
              shadowGeometry.dispose();
              shadowMaterial.dispose();
              shadowTexture.dispose();
            },
            renderer
          });
        },
        (loadErr: any) => {
          renderer.dispose();
          const msg = escapeHtml(loadErr && loadErr.message ? loadErr.message : String(loadErr));
          containerEl.innerHTML = `<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%;padding:1rem;text-align:center;gap:0.35rem;"><div style="color:#b42318;font-size:0.9rem;font-weight:600;">3D could not load</div><div style="color:#4b5560;font-size:11px;max-width:100%;word-break:break-word;">${msg}</div></div>`;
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
      errorEl.style.display = "none";
      errorEl.textContent = "";
    }
    const errMsg = escapeHtml(err && err.message ? err.message : String(err));
    containerEl.innerHTML = `<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%;padding:1rem;text-align:center;gap:0.35rem;"><div style="color:#b42318;font-size:0.9rem;font-weight:600;">3D could not load</div><div style="color:#4b5560;font-size:11px;max-width:100%;word-break:break-word;">${errMsg}</div></div>`;
  }
}
