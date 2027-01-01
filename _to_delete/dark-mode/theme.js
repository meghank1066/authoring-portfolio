// pink by default. it only goes dark by itself when it's between 7pm and 7am on the visitor's own clock
// AND their device is set to dark mode. anyone can still click the moon whenever they like
// (runs in the head so the page never flashes pink first)
(() => {
  const NIGHT_STARTS = 19; // 7pm
  const NIGHT_ENDS = 7;    // 7am

  const root = document.documentElement;
  const isNight = (now) => now.getHours() >= NIGHT_STARTS || now.getHours() < NIGHT_ENDS;

  const deviceIsDark = window.matchMedia("(prefers-color-scheme: dark)").matches;

  // the next 7am or 7pm. a visitor's own pick lasts until then
  const nextChange = (now) => {
    const next = new Date(now);
    next.setHours(isNight(now) ? NIGHT_ENDS : NIGHT_STARTS, 0, 0, 0);
    if (next <= now) next.setDate(next.getDate() + 1);
    return next.getTime();
  };

  const savedPick = () => {
    try {
      const pick = JSON.parse(localStorage.getItem("themePick"));
      return pick && Date.now() < pick.until ? pick.theme : null;
    } catch { return null; }
  };

  const show = (theme) => {
    root.dataset.theme = theme;
    document.querySelector(".theme-toggle")?.setAttribute("aria-pressed", theme === "dark");
  };

  // the sky changes slowly when someone clicks the sun or moon (older browsers just switch)
  const changeSky = (theme) => {
    const change = () => {
      show(theme);
      document.dispatchEvent(new CustomEvent("themechange"));
    };
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!document.startViewTransition || calm) return change();

    const name = theme === "dark" ? "night-falling" : "sun-rising";
    root.classList.add(name);
    document.startViewTransition(change).finished.finally(() => root.classList.remove(name));
  };

  show(savedPick() || (deviceIsDark && isNight(new Date()) ? "dark" : "light"));

  document.addEventListener("DOMContentLoaded", () => {
    show(root.dataset.theme);

    // tells the ladybug trail when it's stuck to the top, so the fade behind it can show
    const trail = document.querySelector(".horizontal-crawl-container");
    const checkTrail = () => trail?.classList.toggle("is-stuck", trail.getBoundingClientRect().top <= 0);
    window.addEventListener("scroll", checkTrail, { passive: true });
    checkTrail();

    document.querySelector(".theme-toggle")?.addEventListener("click", () => {
      if (root.matches(".night-falling, .sun-rising")) return; // let the sky finish first
      const next = root.dataset.theme === "dark" ? "light" : "dark";
      changeSky(next);
      try {
        localStorage.setItem("themePick", JSON.stringify({ theme: next, until: nextChange(new Date()) }));
        localStorage.removeItem("theme"); // old version of this setting
      } catch { /* private browsing */ }
    });
  });
})();
