(() => {
  const config = window.APP_CONFIG || {};
  const dialog = document.querySelector("#app-update-dialog");
  const timeoutMs = 4500;
  const currentVersion = Number(config.appVersion);
  const manifestUrl = String(config.updateManifestUrl || "").trim();
  let dismissVersion = "";
  let activeVersion = "";

  if (!dialog || !window.AppNative?.isNative || !Number.isFinite(currentVersion)) return;
  if (!manifestUrl || manifestUrl.startsWith("SET_")) return;

  const close = () => {
    dismissVersion = activeVersion;
    dialog.close();
  };
  document.querySelector("#app-update-later").addEventListener("click", close);
  document.querySelector("#app-update-dismiss").addEventListener("click", close);
  dialog.addEventListener("close", () => {
    if (!dismissVersion) return;
    try {
      sessionStorage.setItem("together-dismissed-app-update", dismissVersion);
    } catch {}
    dismissVersion = "";
  });

  async function checkForUpdate() {
    try {
      const update = window.AppNative?.getUpdateManifest
        ? await window.AppNative.getUpdateManifest(manifestUrl, timeoutMs)
        : await fetch(manifestUrl, {
            cache: "no-store",
            headers: { Accept: "application/json" },
            signal: AbortSignal.timeout(timeoutMs)
          }).then(response => response.ok ? response.json() : null);
      if (!update) return;
      const latestVersion = Number(update?.version);
      const downloadUrl = String(update?.apkUrl || "").trim();
      if (!Number.isSafeInteger(latestVersion) || latestVersion <= currentVersion) return;
      if (!downloadUrl.startsWith("https://")) return;

      let dismissed = "";
      try {
        dismissed = sessionStorage.getItem("together-dismissed-app-update") || "";
      } catch {}
      if (dismissed === String(latestVersion)) return;

      const notes = Array.isArray(update.notes) ? update.notes : [];
      activeVersion = String(latestVersion);
      document.querySelector("#app-update-title").textContent =
        String(update.title || "发现新版本");
      document.querySelector(".app-update-version").textContent =
        `当前版本 v${currentVersion} · 新版本 v${latestVersion}`;
      const noteList = document.querySelector(".app-update-notes");
      noteList.replaceChildren(...notes
        .filter(note => typeof note === "string" && note.trim())
        .map(note => {
          const item = document.createElement("li");
          item.textContent = note.trim();
          return item;
        }));

      const download = document.querySelector("#app-update-download");
      download.href = downloadUrl;
      download.addEventListener("click", () => {
        dismissVersion = activeVersion;
      }, { once: true });
      if (window.lucide?.createIcons) window.lucide.createIcons();
      dialog.showModal();
    } catch {
      // Version checks are optional and must never delay app use.
    }
  }

  window.setTimeout(checkForUpdate, 1600);
})();
