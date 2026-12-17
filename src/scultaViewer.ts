function showMsg(el: HTMLElement | null, text: string, color: string) {
  if (!el) return;
  el.innerHTML =
    '<div style="display:flex;align-items:center;justify-content:center;height:100%;padding:1rem;text-align:center;font-size:0.85rem;color:' +
    color + ';">' + text + '</div>';
}

let corePromise: Promise<any> | null = null;
const debounceTimers = new WeakMap<HTMLElement, number>();

(window as any).renderSculta3D = function (
  modId: string, values: any, containerEl: HTMLElement, errorEl: HTMLElement, extraArgs?: any
) {
  if (!containerEl) return;
  const prevTimer = debounceTimers.get(containerEl);
  if (prevTimer !== undefined) {
    window.clearTimeout(prevTimer);
  }
  const timer = window.setTimeout(async () => {
    debounceTimers.delete(containerEl);
    try {
      if (!corePromise) {
        showMsg(containerEl, "Loading 3D engine…", "#4b5560");
        corePromise = import("./scultaCore").catch((err) => {
          corePromise = null;
          throw err;
        });
      }
      const core = await corePromise;
      await core.renderSculta3D(modId, values, containerEl, errorEl, extraArgs);
    } catch (err: any) {
      console.error("Sculta 3D load error:", err);
      showMsg(
        containerEl,
        '<span style="color:#b42318;font-weight:600;">3D could not load</span><br><span style="font-size:11px;color:#4b5560;">' +
          (err && err.message ? err.message : String(err)) +
          "</span>",
        "#4b5560"
      );
    }
  }, 350);
  debounceTimers.set(containerEl, timer);
};
