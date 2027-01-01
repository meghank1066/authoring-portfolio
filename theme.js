// dark mode: follows the visitor's device until they pick a side, then remembers it
// (runs in the head so the page never flashes pink first)
(() => {
  const root = document.documentElement;
  const device = window.matchMedia("(prefers-color-scheme: dark)");

  let picked = null; // only needed if the browser won't let us save the choice

  const saved = () => {
    try { return localStorage.getItem("theme") || picked; } catch { return picked; }
  };

  const apply = () => {
    const dark = (saved() || (device.matches ? "dark" : "light")) === "dark";
    root.dataset.theme = dark ? "dark" : "light";
    document.querySelector(".theme-toggle")?.setAttribute("aria-pressed", dark);
  };

  apply();
  device.addEventListener("change", apply);

  document.addEventListener("DOMContentLoaded", () => {
    apply();

    // tells the ladybug trail when it's stuck to the top, so the fade behind it can show
    const trail = document.querySelector(".horizontal-crawl-container");
    const checkTrail = () => trail?.classList.toggle("is-stuck", trail.getBoundingClientRect().top <= 0);
    window.addEventListener("scroll", checkTrail, { passive: true });
    checkTrail();

    document.querySelector(".theme-toggle")?.addEventListener("click", () => {
      const next = root.dataset.theme === "dark" ? "light" : "dark";
      picked = next;
      try { localStorage.setItem("theme", next); } catch { /* private browsing */ }
      apply();
    });
  });
})();
