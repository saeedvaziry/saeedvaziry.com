function control(bar: Element, label: string) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = label;
  bar.append(button);
  return button;
}

export function enhanceArticle(article: Element) {
  const diagrams: HTMLElement[] = [];
  for (const box of article.querySelectorAll<HTMLElement>(".code-block")) {
    const pre = box.querySelector("pre")!;
    const bar = box.querySelector(".code-bar")!;
    const wrap = control(bar, "Wrap lines");
    wrap.setAttribute("aria-pressed", "false");
    wrap.addEventListener("click", () => {
      const wrapped = pre.classList.toggle("wrapped");
      wrap.setAttribute("aria-pressed", String(wrapped));
    });

    const copy = control(bar, "Copy");
    copy.setAttribute("aria-live", "polite");
    copy.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(pre.textContent ?? "");
        copy.textContent = "Copied";
      } catch {
        copy.textContent = "Copy unavailable";
      }
      setTimeout(() => (copy.textContent = "Copy"), 1600);
    });

    if (box.dataset.language === "mermaid") diagrams.push(box);
  }

  if (diagrams.length) void renderDiagrams(diagrams);
}

// Mermaid loads only on articles with a mermaid fence. Keep the Markdown
// source in the document as a copyable fallback for invalid diagrams.
async function renderDiagrams(blocks: HTMLElement[]) {
  const module = await import("mermaid").catch(() => null);
  if (!module) return;
  await document.fonts.ready;
  if (!blocks[0].isConnected) return;
  const mermaid = module.default;
  const mobile = window.matchMedia("(max-width: 720px)");
  let revision = 0;
  async function paint() {
    const version = ++revision;
    const dark = document.documentElement.dataset.theme === "dark";
    const text = dark ? "#f7f7f3" : "#161616";
    const accent = dark ? "#b0bbff" : "#2338ed";
    mermaid.initialize({
      startOnLoad: false,
      suppressErrorRendering: true,
      securityLevel: "strict",
      htmlLabels: false,
      theme: "base",
      themeVariables: {
        darkMode: dark,
        background: dark ? "#1c1c1c" : "#ffffff",
        fontFamily: '"Inter Variable", sans-serif',
        primaryColor: dark ? "#292f56" : "#e4e6ff",
        primaryBorderColor: accent,
        primaryTextColor: text,
        textColor: text,
        lineColor: dark ? "#cacac6" : "#434342",
        edgeLabelBackground: dark ? "#1c1c1c" : "#ffffff",
      },
      flowchart: {
        curve: "linear",
        nodeSpacing: mobile.matches ? 24 : 50,
        rankSpacing: mobile.matches ? 38 : 60,
        padding: mobile.matches ? 10 : 15,
      },
    });
    for (const [index, box] of blocks.entries()) {
      if (version !== revision || !box.isConnected) return;
      const pre = box.querySelector("pre")!;
      const bar = box.querySelector(".code-bar")!;
      try {
        const source = pre.textContent!.trim();
        const diagram =
          mobile.matches && box.dataset.responsive
            ? source.replace(/^(flowchart|graph)\s+LR\b/m, "$1 TD")
            : source;
        const { svg } = await mermaid.render(
          "diagram-" + version + "-" + index,
          diagram
        );
        if (version !== revision || !box.isConnected) return;
        const view =
          box.querySelector<HTMLElement>(".diagram") ?? createDiagram(pre, bar);
        view.innerHTML = svg;
        const drawing = view.querySelector("svg")!;
        // Let very wide diagrams scroll instead of shrinking their labels.
        const width = drawing.viewBox.baseVal.width;
        if (width) drawing.style.minWidth = Math.round(width * 0.88) + "px";
      } catch {
        // The source is still visible if Mermaid couldn't parse this block.
        continue;
      }
    }
  }
  mobile.addEventListener("change", paint);
  const themes = new MutationObserver(paint);
  themes.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  document.addEventListener(
    "astro:before-swap",
    () => {
      mobile.removeEventListener("change", paint);
      themes.disconnect();
      revision++;
    },
    { once: true }
  );
  await paint();
}

function createDiagram(pre: HTMLPreElement, bar: Element) {
  const view = document.createElement("div");
  view.className = "diagram not-prose";
  view.tabIndex = 0;
  view.setAttribute("role", "region");
  view.setAttribute("aria-label", "Diagram");
  pre.before(view);
  pre.hidden = true;
  const wrap = bar.querySelector("button")!;
  wrap.hidden = true;
  const toggle = control(bar, "Source");
  wrap.before(toggle);
  toggle.addEventListener("click", () => {
    pre.hidden = !pre.hidden;
    wrap.hidden = pre.hidden;
    view.hidden = !pre.hidden;
    toggle.textContent = pre.hidden ? "Source" : "Diagram";
  });
  return view;
}
