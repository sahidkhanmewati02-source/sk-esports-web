/* Public GitHub Release APK download totals. These count APK downloads, not installs or unique people. */
(() => {
  const nodes = [...document.querySelectorAll("[data-download-count][data-repo]")];
  if (!nodes.length) return;
  const CACHE_MS = 5 * 60 * 1000;
  const format = value => new Intl.NumberFormat().format(value);
  async function load(node) {
    const repo = node.dataset.repo;
    const status = node.parentElement.querySelector("[data-download-status]");
    const cacheKey = "skps-apk-downloads:" + repo;
    try {
      let cached = null;
      try { cached = JSON.parse(localStorage.getItem(cacheKey) || "null"); } catch (_) {}
      if (cached && Number.isFinite(cached.count) && Date.now() - cached.savedAt < CACHE_MS) {
        node.textContent = format(cached.count);
        if (status) status.textContent = "GitHub APK downloads · Updated recently";
        return;
      }
      const response = await fetch("https://api.github.com/repos/" + repo + "/releases?per_page=100", {
        headers: { Accept: "application/vnd.github+json" },
        cache: "no-store"
      });
      if (!response.ok) throw new Error("GitHub API returned " + response.status);
      const releases = await response.json();
      const total = releases.reduce((sum, release) => {
        if (release.draft || release.prerelease) return sum;
        return sum + (release.assets || []).reduce((assetSum, asset) => {
          return asset.name && asset.name.toLowerCase().endsWith(".apk")
            ? assetSum + (Number(asset.download_count) || 0) : assetSum;
        }, 0);
      }, 0);
      node.textContent = format(total);
      if (status) status.textContent = "Total official APK downloads · Updated just now";
      try { localStorage.setItem(cacheKey, JSON.stringify({ count: total, savedAt: Date.now() })); } catch (_) {}
    } catch (error) {
      if (status) status.textContent = "Download count temporarily unavailable. Please try again later.";
      if (node.textContent === "Loading…") node.textContent = "—";
    }
  }
  nodes.forEach(load);
})();
