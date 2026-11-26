const gallery = document.querySelector<HTMLElement>('[data-project-gallery]');

if (gallery) {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const dialogs = new Map(
    Array.from(document.querySelectorAll<HTMLDialogElement>('[data-project-dialog]'))
      .map(dialog => [dialog.dataset.projectDialog!, dialog] as const),
  );

  interface ReturnPoint {
    source: HTMLElement | null;
    scrollY: number;
  }

  interface OpenProject extends ReturnPoint {
    slug: string;
    dialog: HTMLDialogElement;
    detail: HTMLElement;
    sheet: HTMLElement;
  }

  let active: OpenProject | null = null;
  let revision = 0;
  let routedSlug: string | null | undefined;
  let runningAnimations: Animation[] = [];
  const returnPoints = new Map<string, ReturnPoint>();

  const projectSlug = () => {
    const match = window.location.hash.match(/^#projeto\/(.+)$/);
    if (!match) return null;
    try {
      const slug = decodeURIComponent(match[1]);
      return dialogs.has(slug) ? slug : null;
    } catch {
      return null;
    }
  };

  const cancelAnimations = () => {
    runningAnimations.forEach(animation => animation.cancel());
    runningAnimations = [];
  };

  const animate = async (element: HTMLElement, keyframes: Keyframe[], options: KeyframeAnimationOptions) => {
    if (reducedMotion.matches || !element.animate) return;
    const animation = element.animate(keyframes, options);
    runningAnimations.push(animation);
    await animation.finished.catch(() => undefined);
  };

  const sectionBounds = (source: HTMLElement | null) => source?.closest<HTMLElement>('[data-project-case]')?.getBoundingClientRect();

  const frame = (bounds: { x: number; y: number; width: number; height: number }) => ({
    left: `${bounds.x}px`,
    top: `${bounds.y}px`,
    width: `${bounds.width}px`,
    height: `${bounds.height}px`,
  });

  const expandedFrame = () => frame({
    x: -152,
    y: -152,
    width: window.innerWidth + 304,
    height: window.innerHeight + 304,
  });

  const closePanel = async (project: OpenProject, currentRevision: number, restoreFocus: boolean) => {
    const bounds = sectionBounds(project.source);
    project.dialog.classList.add('project-dialog--closing');
    project.sheet.hidden = false;
    if (bounds && bounds.bottom > 0 && bounds.top < window.innerHeight && !reducedMotion.matches) {
      await Promise.all([
        animate(project.detail, [{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' }),
        animate(project.sheet, [expandedFrame(), frame(bounds)], {
          duration: 900,
          easing: 'cubic-bezier(.45, 0, .18, 1)',
          fill: 'forwards',
        }),
      ]);
    }
    if (currentRevision !== revision) return;
    project.dialog.classList.remove('project-dialog--visible', 'project-dialog--closing');
    project.dialog.close();
    project.sheet.hidden = true;
    document.documentElement.classList.remove('project-modal-open');
    window.scrollTo({ top: project.scrollY, behavior: 'instant' });
    if (restoreFocus) project.source?.focus({ preventScroll: true });
    active = null;
  };

  const openPanel = async (slug: string, currentRevision: number) => {
    const dialog = dialogs.get(slug)!;
    const detail = dialog.querySelector<HTMLElement>('[data-project-detail]')!;
    const sheet = dialog.querySelector<HTMLElement>('[data-project-blowout]')!;
    const matchingLink = Array.from(gallery.querySelectorAll<HTMLAnchorElement>('[data-open-project]'))
      .find(link => link.dataset.openProject === slug) ?? null;
    const fallbackSection = matchingLink?.closest<HTMLElement>('[data-project-case]');
    const headerHeight = Number.parseFloat(window.getComputedStyle(gallery).getPropertyValue('--gallery-header')) || 76;
    const fallbackScroll = fallbackSection
      ? Math.max(0, window.scrollY + fallbackSection.getBoundingClientRect().top - headerHeight)
      : window.scrollY;
    const point = returnPoints.get(slug) ?? { source: matchingLink, scrollY: fallbackScroll };
    const bounds = sectionBounds(point.source);
    active = { slug, dialog, detail, sheet, ...point };
    dialog.scrollTop = 0;
    dialog.classList.remove('project-dialog--visible', 'project-dialog--closing');
    sheet.hidden = false;
    if (!dialog.open) dialog.showModal();
    document.documentElement.classList.add('project-modal-open');
    dialog.querySelector<HTMLButtonElement>('[data-close-project]')?.focus({ preventScroll: true });
    if (bounds && bounds.bottom > 0 && bounds.top < window.innerHeight && !reducedMotion.matches) {
      await animate(sheet, [frame(bounds), expandedFrame()], {
        duration: 1000,
        easing: 'cubic-bezier(.45, 0, .18, 1)',
        fill: 'forwards',
      });
    }
    if (currentRevision !== revision) return;
    dialog.classList.add('project-dialog--visible');
    sheet.hidden = true;
    await animate(detail, [{ opacity: 0 }, { opacity: 1 }], {
      duration: 320,
      easing: 'cubic-bezier(.22, 1, .36, 1)',
      fill: 'forwards',
    });
  };

  const syncRoute = async () => {
    const slug = projectSlug();
    if (slug === routedSlug) return;
    routedSlug = slug;
    const currentRevision = ++revision;
    cancelAnimations();
    if (active && active.slug !== slug) {
      await closePanel(active, currentRevision, !slug);
    }
    if (currentRevision !== revision) return;
    if (slug) await openPanel(slug, currentRevision);
  };

  const requestClose = () => {
    if (!active) return;
    if (window.history.state?.portfolioProject === active.slug) {
      window.history.back();
      return;
    }
    window.history.replaceState(window.history.state, '', `${window.location.pathname}${window.location.search}#projetos`);
    void syncRoute();
  };

  gallery.addEventListener('click', event => {
    if (!(event instanceof MouseEvent) || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const link = (event.target as Element).closest<HTMLAnchorElement>('[data-open-project]');
    if (!link) return;
    const slug = link.dataset.openProject!;
    if (!dialogs.has(slug)) return;
    event.preventDefault();
    if (!reducedMotion.matches) {
      link.animate([{ scale: 1 }, { scale: 0.92, offset: 0.3 }, { scale: 1 }], {
        duration: 320,
        easing: 'cubic-bezier(.34, 1.56, .64, 1)',
      });
    }
    returnPoints.set(slug, { source: link, scrollY: window.scrollY });
    window.history.pushState({ ...window.history.state, portfolioProject: slug }, '', `#projeto/${encodeURIComponent(slug)}`);
    void syncRoute();
  });

  dialogs.forEach(dialog => {
    dialog.addEventListener('cancel', event => {
      event.preventDefault();
      requestClose();
    });
    dialog.querySelectorAll<HTMLButtonElement>('[data-close-project]').forEach(button => {
      button.addEventListener('click', requestClose);
    });
  });

  const sections = Array.from(gallery.querySelectorAll<HTMLElement>('[data-project-case]'));
  if ('IntersectionObserver' in window && !reducedMotion.matches) {
    gallery.classList.add('gallery-motion-ready');
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('project-case--seen');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -14% 0px' });
    sections.forEach(section => observer.observe(section));
  }

  window.addEventListener('hashchange', () => { void syncRoute(); });
  window.addEventListener('popstate', () => { void syncRoute(); });
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) {
      cancelAnimations();
      gallery.classList.remove('gallery-motion-ready');
      active?.dialog.classList.add('project-dialog--visible');
      if (active) active.sheet.hidden = true;
    }
  });

  void syncRoute();
}
