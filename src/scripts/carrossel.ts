const sceneSelector = "[data-hero-carousel]";

function initializeCarousel(scene: HTMLElement): () => void {
  const cards = Array.from(
    scene.querySelectorAll<HTMLElement>("[data-carousel-card]"),
  );
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let width = scene.clientWidth;
  let height = scene.clientHeight;
  let visible = true;
  let frameId = 0;
  let elapsed = 0;
  let previousFrame = 0;

  function render(seconds: number): void {
    const mobile = width < 768;
    const baseWidth = mobile
      ? Math.min(140, Math.max(100, width * 0.27))
      : Math.min(208, Math.max(145, width * 0.13));
    const baseHeight = Math.min(height * (mobile ? 0.68 : 0.76), mobile ? 290 : 355);
    const span = width + baseWidth * 2.6;
    const cycle = seconds / 38;

    cards.forEach((card, index) => {
      const phase = (cycle + (index + 0.5) / cards.length) % 1;
      const x = (phase - 0.5) * span;
      const edge = Math.min(1, Math.abs(x) / (span * 0.5));
      const scale = 0.8 + 0.3 * Math.pow(edge, 1.7);
      const cardWidth = baseWidth * (0.88 + 0.19 * edge);
      const fade = Math.max(0, Math.min(1, (1 - edge) / 0.12));
      const blur = Math.max(0, (edge - 0.58) / 0.42) * (mobile ? 1.5 : 2.6);

      card.style.width = `${cardWidth.toFixed(2)}px`;
      card.style.height = `${baseHeight.toFixed(2)}px`;
      card.style.transform = `translate3d(calc(-50% + ${x.toFixed(2)}px), -50%, 0) scale(${scale.toFixed(4)})`;
      card.style.opacity = ((0.78 - edge * 0.12) * fade).toFixed(3);
      card.style.filter = `blur(${blur.toFixed(2)}px)`;
    });
  }

  function stop(): void {
    window.cancelAnimationFrame(frameId);
    frameId = 0;
    previousFrame = 0;
  }

  function tick(time: number): void {
    if (previousFrame) elapsed += Math.min((time - previousFrame) / 1000, 0.1);
    previousFrame = time;
    render(elapsed);
    frameId = window.requestAnimationFrame(tick);
  }

  function synchronizePlayback(): void {
    stop();
    if (reducedMotion.matches) {
      render(0);
    } else if (visible && !document.hidden) {
      frameId = window.requestAnimationFrame(tick);
    }
  }

  const resizeObserver = new ResizeObserver(() => {
    width = scene.clientWidth;
    height = scene.clientHeight;
    render(reducedMotion.matches ? 0 : elapsed);
  });
  resizeObserver.observe(scene);

  const intersectionObserver = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      synchronizePlayback();
    },
    { rootMargin: "80px" },
  );
  intersectionObserver.observe(scene);

  reducedMotion.addEventListener("change", synchronizePlayback);
  document.addEventListener("visibilitychange", synchronizePlayback);
  render(0);
  synchronizePlayback();

  return () => {
    stop();
    resizeObserver.disconnect();
    intersectionObserver.disconnect();
    reducedMotion.removeEventListener("change", synchronizePlayback);
    document.removeEventListener("visibilitychange", synchronizePlayback);
  };
}

let cleanups: Array<() => void> = [];

function initializeCarousels(): void {
  cleanups.forEach((cleanup) => cleanup());
  cleanups = Array.from(document.querySelectorAll<HTMLElement>(sceneSelector)).map(
    initializeCarousel,
  );
}

document.addEventListener("astro:page-load", initializeCarousels);
document.addEventListener("astro:before-swap", () => {
  cleanups.forEach((cleanup) => cleanup());
  cleanups = [];
});
initializeCarousels();
