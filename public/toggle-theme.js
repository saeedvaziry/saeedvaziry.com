(() => {
  const saved = () => {
    try {
      return localStorage.getItem("theme");
    } catch {
      return null;
    }
  };
  let theme = saved() || "dark";
  function reflect() {
    document.documentElement.dataset.theme = theme;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", "#2338ed");
    const label = theme === "dark" ? "Use light theme" : "Use dark theme";
    document.querySelector("#theme-btn")?.setAttribute("aria-label", label);
  }
  reflect();
  document.addEventListener("astro:before-swap", event => {
    event.newDocument.documentElement.dataset.theme = theme;
  });
  document.addEventListener("astro:page-load", reflect);
  document.addEventListener("click", event => {
    if (!event.target.closest("#theme-btn")) return;
    theme = theme === "dark" ? "light" : "dark";
    try {
      localStorage.setItem("theme", theme);
    } catch {
      /* Keep the current tab usable with blocked storage. */
    }
    reflect();
  });
})();
