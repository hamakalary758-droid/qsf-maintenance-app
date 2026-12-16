function showMsg(el: HTMLElement | null, text: string, color: string) {
  if (!el) return;
  el.innerHTML =
    '<div style="display:flex;align-items:center;justify-content:center;height:100%;padding:1rem;text-align:center;font-size:0.85rem;color:' +
    color + ';">' + text + '</div>';
}

let corePromise: Promise<any> | null = null;

(window as any).renderSculta3D = async function (
  modId: string, values: any, containerEl: HTMLElement, errorEl: HTMLElement, extraArgs?: any
) {
  if (!containerEl) return;
  try {
    if (!corePromise) {
      showMsg(containerEl, "Loading 3D engine…", "#9aa5a1");
      corePromise = import("./scultaCore").catch((err) => {
        corePromise = null;
        throw err;
      });
    }
    const core = await corePromise;
    await core.renderSculta3D(modId, values, containerEl, errorEl, extraArgs);
  } catch (err: any) {
    console.error("Sculta 3D load error:", err);
    showMsg(containerEl, "3D could not load: " + (err && err.message ? err.message : String(err)), "#f87171");
  }
};
