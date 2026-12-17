import { loadSculta } from "sculta-3d/edge";
import scultaWasmBase64 from "virtual:sculta-wasm";
// @ts-ignore
import wasmUrl from "sculta-3d/sculta.wasm?url";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import {
  parseNum,
  WRENCH,
  PITCH,
  translateBearing,
  translateBolt,
  translateNut,
  translatePipe,
  translateElbow,
  translateTee,
  translateReducer,
  translateNipple,
  gradeLabel,
  fitDistance
} from "./scultaShapes";

export {
  translateBearing,
  translateBolt,
  translateNut,
  translatePipe,
  translateElbow,
  translateTee,
  translateReducer,
  translateNipple
};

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

function status(el: HTMLElement, text: string) {
  el.innerHTML = '<div style="display:flex;align-items:center;justify-content:center;height:100%;padding:1rem;text-align:center;font-size:0.9rem;font-weight:400;color:#4b5560;">' + text + '</div>';
}

function escapeHtml(s: string): string {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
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

  if (["bearing", "bolt", "nut", "pipe", "elbow", "tee", "reducer", "nipple"].indexOf(modId) === -1) {
    containerEl.innerHTML = '<div style="display:flex;align-items:center;justify-content:center;height:100%;color:var(--text-muted);font-size:0.85rem;text-align:center;padding:1rem;">3D view is not available for this item yet</div>';
    return;
  }

  let res: { code?: string; error?: string } = { error: "size missing" };
  if (modId === "bearing") {
    res = translateBearing(values, extraArgs);
  } else if (modId === "bolt") {
    res = translateBolt(values);
  } else if (modId === "nut") {
    res = translateNut(values);
  } else if (modId === "pipe") {
    res = translatePipe(values);
  } else if (modId === "elbow") {
    res = translateElbow(values);
  } else if (modId === "tee") {
    res = translateTee(values);
  } else if (modId === "reducer") {
    res = translateReducer(values);
  } else if (modId === "nipple") {
    res = translateNipple(values);
  }

  if (res.error) {
    if (renderTokens.get(containerEl) !== currentToken) return;
    let friendly = res.error;
    if (res.error.startsWith("size missing")) {
      friendly = "Fill the required fields to see the 3D view";
    } else if (/only$/i.test(res.error) || /unsupported/i.test(res.error) || /coming soon$/i.test(res.error)) {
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

      const realW = containerEl.clientWidth;
      const realH = containerEl.clientHeight;
      const width = realW || 280;
      const height = realH || 220;
      const initAspect = realW > 0 && realH > 0 ? realW / realH : 1.5;

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0xc3c8ce);

      const camera = new THREE.PerspectiveCamera(45, initAspect, 0.1, 1000);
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
          model.updateMatrixWorld(true);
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

          // Grade number decal on the bolt head / rod top / side wall
          let decalGeometry: THREE.BufferGeometry | null = null;
          let decalMaterial: THREE.MeshBasicMaterial | null = null;
          let decalTexture: THREE.CanvasTexture | null = null;
          if (modId === "bolt") {
            const label = gradeLabel(values?.grade || "");
            if (label) {
              const rawType = String(values?.type || "HEX").trim().toUpperCase();
              const dMm = parseNum(values?.diameter) || 12;
              const lMm = parseNum(values?.length) || 80;
              const totalMm = rawType === "HEX" ? lMm + dMm * 0.65 : rawType === "ALLEN" ? lMm + dMm : lMm;
              const mmToScene = totalMm > 0 ? size.y / totalMm : 1;
              const topSlice = Math.min(size.y * 0.08, dMm * 0.4 * mmToScene);
              const yCut = placedBox.max.y - topSlice;
              let minTX = Infinity, maxTX = -Infinity, minTZ = Infinity, maxTZ = -Infinity;
              let topVerts = 0;
              const v = new THREE.Vector3();
              model.traverse((obj) => {
                const mesh = obj as THREE.Mesh;
                if (mesh.isMesh && mesh.geometry && mesh.geometry.attributes.position) {
                  const pos = mesh.geometry.attributes.position;
                  for (let i = 0; i < pos.count; i++) {
                    v.fromBufferAttribute(pos, i).applyMatrix4(mesh.matrixWorld);
                    if (v.y >= yCut) {
                      topVerts++;
                      if (v.x < minTX) minTX = v.x;
                      if (v.x > maxTX) maxTX = v.x;
                      if (v.z < minTZ) minTZ = v.z;
                      if (v.z > maxTZ) maxTZ = v.z;
                    }
                  }
                }
              });
              const headWidth = topVerts >= 3
                ? Math.min(maxTX - minTX, maxTZ - minTZ)
                : Math.max(size.x, size.z);
              const centerTopX = topVerts >= 3 ? (minTX + maxTX) / 2 : 0;
              const centerTopZ = topVerts >= 3 ? (minTZ + maxTZ) / 2 : 0;

              const decalCanvas = document.createElement("canvas");
              decalCanvas.width = 512;
              decalCanvas.height = 512;
              const dCtx = decalCanvas.getContext("2d");
              if (dCtx) {
                const isDarkMat = String(values?.material || "").trim().toUpperCase() === "HT";
                const mainColor = isDarkMat ? "#f1f3f5" : "#1d2125";
                const embossColor = isDarkMat ? "rgba(0,0,0,0.50)" : "rgba(255,255,255,0.60)";
                const targetWidth = rawType === "STUD" ? 512 * 0.55 : 512 * 0.70;
                let fontPx = 220;
                dCtx.font = `bold ${fontPx}px sans-serif`;
                const measured = dCtx.measureText(label).width;
                if (measured > 0) {
                  fontPx = Math.min(260, Math.max(48, Math.floor(fontPx * (targetWidth / measured))));
                }
                dCtx.font = `bold ${fontPx}px sans-serif`;
                dCtx.textAlign = "center";
                dCtx.textBaseline = "middle";
                let scaleY = 1;
                if (rawType === "ALLEN") {
                  const rHead = headWidth / 2;
                  const headH = Math.max(0.01, dMm * mmToScene);
                  const arcW = 1.6 * rHead;
                  const cylH = headH * 0.45;
                  const ratio = arcW / Math.max(0.01, cylH);
                  const maxScaleY = 440 / Math.max(1, fontPx * 0.85);
                  scaleY = Math.min(maxScaleY, Math.max(1, ratio));
                }
                dCtx.save();
                dCtx.translate(256, 256);
                dCtx.scale(1, scaleY);
                dCtx.fillStyle = embossColor;
                dCtx.fillText(label, 2, 2);
                dCtx.fillStyle = mainColor;
                dCtx.fillText(label, 0, 0);
                dCtx.restore();
              }
              decalTexture = new THREE.CanvasTexture(decalCanvas);
              decalTexture.colorSpace = THREE.SRGBColorSpace;
              decalMaterial = new THREE.MeshBasicMaterial({
                map: decalTexture,
                transparent: true,
                depthWrite: false,
                polygonOffset: true,
                polygonOffsetFactor: -2
              });

              if (rawType === "ALLEN") {
                const rHead = headWidth / 2;
                const headHeight = dMm * mmToScene;
                const startAngle = Math.atan2(0.55, 0.78) - 0.8;
                decalGeometry = new THREE.CylinderGeometry(
                  rHead + 0.03,
                  rHead + 0.03,
                  headHeight * 0.45,
                  48,
                  1,
                  true,
                  startAngle,
                  1.6
                );
                const decalMesh = new THREE.Mesh(decalGeometry, decalMaterial);
                decalMesh.position.set(centerTopX, placedBox.max.y - headHeight / 2, centerTopZ);
                scene.add(decalMesh);
              } else {
                const decalDia = 0.55 * headWidth;
                decalGeometry = new THREE.CircleGeometry(decalDia / 2, 48);
                const decalMesh = new THREE.Mesh(decalGeometry, decalMaterial);
                decalMesh.rotation.order = "YXZ";
                decalMesh.rotation.y = Math.atan2(0.55, 0.78);
                decalMesh.rotation.x = -Math.PI / 2;
                decalMesh.position.set(centerTopX, placedBox.max.y + 0.02, centerTopZ);
                scene.add(decalMesh);
              }
            }
          }

          const curW = containerEl.clientWidth;
          const curH = containerEl.clientHeight;
          const curAspect = curW > 0 && curH > 0 ? curW / curH : 1.5;
          camera.aspect = curAspect;
          camera.updateProjectionMatrix();

          const radius = size.length() / 2;
          const cameraDistance = fitDistance(radius, camera.fov, curAspect);

          if (modId === "bolt") camera.position.set(cameraDistance * 0.55, cameraDistance * 0.8, cameraDistance * 0.78);
          else if (modId === "pipe" || modId === "elbow" || modId === "tee" || modId === "reducer" || modId === "nipple") camera.position.set(cameraDistance * 0.62, cameraDistance * 0.48, cameraDistance * 0.62);
          else camera.position.set(cameraDistance * 0.3, cameraDistance * 0.9, cameraDistance * 0.55);
          camera.position.normalize().multiplyScalar(cameraDistance);
          controls.target.set(0, 0, 0);
          controls.update();

          let userMoved = false;
          const onControlStart = () => {
            userMoved = true;
          };
          controls.addEventListener("start", onControlStart);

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
                const newAspect = w / h;
                camera.aspect = newAspect;
                camera.updateProjectionMatrix();
                renderer.setSize(w, h);
                if (!userMoved) {
                  const newDist = fitDistance(radius, camera.fov, newAspect);
                  const offset = camera.position.clone().sub(controls.target);
                  if (offset.lengthSq() > 0) {
                    offset.normalize().multiplyScalar(newDist);
                    camera.position.copy(controls.target).add(offset);
                    controls.update();
                  }
                }
              }
            }
          });
          resizeObserver.observe(containerEl);

          activeRenderInstances.set(containerEl, {
            stop: () => {
              cancelAnimationFrame(animId);
              resizeObserver.disconnect();
              controls.removeEventListener("start", onControlStart);
              shadowGeometry.dispose();
              shadowMaterial.dispose();
              shadowTexture.dispose();
              if (decalGeometry) decalGeometry.dispose();
              if (decalMaterial) decalMaterial.dispose();
              if (decalTexture) decalTexture.dispose();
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
