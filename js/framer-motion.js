/* ==========================================================================
   CivicPulse — Framer Motion Physics & Every-Section Animation Engine
   Applies spring-solved sequential reveals, scroll-triggered section cascades,
   tab/view transitions, and Section-2 spotlight hover physics across all 19 pages.
   ========================================================================== */
(function (global) {
  "use strict";

  const reducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /**
   * Solve second-order spring physics (mass-spring-damper) into smooth WAAPI keyframes
   * matching Framer Motion's spring({ stiffness, damping, mass }).
   */
  function generateSpringEasingSamples(stiffness = 220, damping = 24, mass = 1, steps = 28) {
    const dt = 1 / 60;
    const duration = 0.78;
    let x = 0;
    let v = 0;
    const target = 1;
    const samples = [];

    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * duration;
      const subSteps = Math.max(1, Math.round((duration / steps) / dt));
      for (let s = 0; s < subSteps; s++) {
        const force = -stiffness * (x - target) - damping * v;
        const accel = force / mass;
        v += accel * (dt / subSteps);
        x += v * (dt / subSteps);
      }
      if (i === 0) x = 0;
      if (i === steps) x = 1;
      samples.push({ t: t / duration, p: x });
    }
    return samples;
  }

  const SPRING_SAMPLES = generateSpringEasingSamples(215, 23, 1, 24);
  const SOFT_SPRING_SAMPLES = generateSpringEasingSamples(175, 22, 1, 24);

  function springAnimate(el, opts = {}) {
    if (!el || reducedMotion || typeof el.animate !== "function") return;
    if (el.dataset.cmAnimated === "1" && !opts.force) return;
    el.dataset.cmAnimated = "1";

    const isMobile = window.innerWidth <= 768;
    const yDist = opts.y !== undefined ? opts.y : (isMobile ? 18 : 28);
    const xDist = opts.x !== undefined ? opts.x : 0;
    const startScale = opts.scale !== undefined ? opts.scale : 0.965;
    const delay = opts.delay || 0;
    const duration = opts.duration || (isMobile ? 620 : 760);
    const samples = opts.bouncier ? SPRING_SAMPLES : SOFT_SPRING_SAMPLES;

    const keyframes = samples.map((pt) => {
      const inv = 1 - pt.p;
      const curY = (yDist * inv).toFixed(2);
      const curX = (xDist * inv).toFixed(2);
      const curS = (1 - (1 - startScale) * inv).toFixed(4);
      const curOpacity = Math.min(1, Math.max(0, pt.p * 1.45)).toFixed(3);
      return {
        offset: pt.t,
        opacity: Number(curOpacity),
        translate: `${curX}px ${curY}px`,
        scale: curS,
      };
    });

    keyframes[0].opacity = 0;
    keyframes[keyframes.length - 1] = {
      offset: 1,
      opacity: 1,
      translate: "0px 0px",
      scale: "1",
    };

    try {
      const anim = el.animate(keyframes, {
        duration,
        delay,
        easing: "linear",
        fill: "backwards",
      });
      anim.onfinish = () => {
        el.dataset.cmSettled = "1";
      };
    } catch (_) {
      // Fallback if Web Animations properties unsupported
    }
  }

  // Selector buckets tailored to CivicPulse's section & collage layouts
  const HERO_SELECTOR =
    "section.hero-outer, section.about-ref-hero, section.campaigns-hero, section.vol-stage-hero, section.init-stage-hero, section.news-stage-hero, section.contact-stage-hero, section.detail-hero, section.trust-hero-band";

  function animateHeroSection(heroRoot) {
    if (!heroRoot || reducedMotion) return;
    const seen = new Set();

    const textBuckets = [
      ".hero-eyebrow-line, .hero-kicker, .trust-hero-kicker, .vol-stage-eyebrow, .init-stage-eyebrow, .news-stage-eyebrow, .contact-stage-eyebrow, .campaigns-hero-eyebrow, .eyebrow",
      "h1",
      ".hero-subheadline, .campaigns-hero-sub, .vol-stage-sub, .init-stage-sub, .news-stage-sub, .contact-stage-sub, .trust-hero-lead, .detail-lead",
      ".hero-cta-row, .hero-actions, .vol-quick-card, .news-hero-search, .about-hero-ctas",
      ".hero-ref-stat-item, .about-glass-stat-card, .campaigns-stat-pill, .vol-stage-metrics > *, .init-topic-pills > *, .news-topic-chip, .contact-hero-trio > *, .trust-meta-chip",
      ".hero-latest-bar, .events-hero-bottom-bar",
    ];

    const mediaBuckets = [
      ".hero-polaroid-deck, .hero-polaroid-inset, .hero-circle-stamp, .hero-collage-script",
      ".about-orbit-center, .about-orbit-bubble, .about-orbit-pill, .about-orbit-stamp, .about-wave-caption",
      ".sculpted-hero-shield, .sculpted-sat-card, .campaign-sculpted-stamp, .campaigns-featured-pill",
      ".vol-mosaic-stage > figure, .vol-mosaic-stage > div, .vol-mosaic-stamp",
      ".events-foreground-stage > *",
      ".init-stage-visual > figure, .init-stage-visual > div, .init-gold-coin",
      ".news-stage-photo-box, .news-stage-visual > div, .news-press-coin",
      ".contact-stage-visual > figure, .contact-hero-form-card, .contact-stage-coin",
    ];

    let step = 0;
    textBuckets.forEach((sel) => {
      heroRoot.querySelectorAll(sel).forEach((el) => {
        if (seen.has(el)) return;
        seen.add(el);
        springAnimate(el, { y: 24, scale: 0.97, delay: 40 + step * 85, bouncier: false });
        step++;
      });
    });

    let mediaStep = 0;
    mediaBuckets.forEach((sel) => {
      heroRoot.querySelectorAll(sel).forEach((el) => {
        if (seen.has(el)) return;
        seen.add(el);
        springAnimate(el, { y: 22, x: 14, scale: 0.93, delay: 170 + mediaStep * 105, bouncier: true, duration: 820 });
        mediaStep++;
      });
    });
  }

  /**
   * Collect meaningful animatable children inside ANY section (works universally across all 19 pages)
   */
  function collectSectionTargets(section) {
    const targets = [];
    const seen = new Set();

    const add = (el) => {
      if (!el || seen.has(el)) return;
      if (el.getAttribute("aria-hidden") === "true") return;
      const tag = el.tagName;
      if (tag === "STYLE" || tag === "SCRIPT" || tag === "SVG" || el.classList.contains("hero-crowd-backdrop")) return;
      seen.add(el);
      targets.push(el);
    };

    // 1. Section headers, eyebrows, titles, quotes
    section
      .querySelectorAll(
        ":scope > .container > .section-header, :scope > .container > .section-header-center, :scope > .container > .events-section-intro, :scope > .section-header, .cmd-sec-head, .cmd-band-header"
      )
      .forEach(add);

    // 2. Direct layout children inside first grid/container wrapper
    const inner = section.querySelector(":scope > .container") || section;
    Array.from(inner.children).forEach((child) => {
      if (seen.has(child)) return;
      const cs = child.className && typeof child.className === "string" ? child.className : "";
      if (
        /(grid|list|row|strip|board|stack|timeline|accordion|cards|metrics|pillars|hub|desks|split|layout|dock|carousel)/i.test(cs) &&
        child.children.length > 1
      ) {
        Array.from(child.children).forEach((grandChild) => add(grandChild));
      } else {
        add(child);
      }
    });

    // 3. Also stagger rich inner cards & lists if they weren't direct grandchildren
    section
      .querySelectorAll(
        ".story-checklist > li, .wwd-card, .metric-card, .campaign-card, .role-card, .event-card, .news-card, .hope-subcard, .core-value-card, .team-spotlight-card, .team-card, .mv-editorial-card, .about-stat-tile, .step-card, .story-feature-card, .vol-benefit-row, .vol-opp-medallion, .vol-story-card, .vol-team-card, .event-cat-card, .moment-card, .init-pillar-block, .init-action-card, .init-guild-card, .newsroom-article-row, .news-infocus-card, .news-press-item, .news-essay-tile, .conn-path-card, .contact-ward-card, .charter-metric-card, .trust-article-card, .faq-item, .cmd-kpi-box, .cmd-chart-panel, .cmd-camp-row, .cmd-agenda-row, .kanban-col, .cmd-init-row, .cmd-timeline-entry, .cmd-shortcut-btn"
      )
      .forEach(add);

    return targets;
  }

  function animateSectionCascade(section, force = false) {
    if (!section || reducedMotion) return;
    if (section.dataset.cmSectionDone === "1" && !force) return;
    section.dataset.cmSectionDone = "1";

    const items = collectSectionTargets(section);
    if (!items.length) {
      springAnimate(section, { y: 24, scale: 0.985, delay: 0, force });
      return;
    }

    items.forEach((el, idx) => {
      const cappedIdx = Math.min(idx, 9);
      springAnimate(el, {
        y: 26,
        scale: 0.97,
        delay: cappedIdx * 65,
        bouncier: idx > 0,
        force,
      });
    });
  }

  /**
   * Bind Section-2 Signature Spotlight Hover Surface across ALL pages + cards
   */
  function bindSpotlightHover(rootScope = document) {
    const hoverSelectors = [
      ".story-main-photo",
      ".story-inset-photo",
      ".wwd-card",
      ".metric-card",
      ".campaign-card",
      ".role-card",
      ".event-card",
      ".news-card",
      ".hope-subcard",
      ".who-doc-primary",
      ".who-doc-secondary",
      ".who-statement-bar",
      ".mv-editorial-card",
      ".about-stat-tile",
      ".core-value-card",
      ".value-editorial-card",
      ".team-spotlight-card",
      ".team-card",
      ".ppl-bio-card",
      ".ppl-portrait-stage",
      ".collective-hands-band",
      ".heart-engagement-card",
      ".step-card",
      ".story-feature-card",
      ".vol-framed-photo",
      ".vol-benefit-row",
      ".vol-opp-medallion",
      ".vol-story-card",
      ".vol-team-card",
      ".featured-event-card",
      ".event-cat-card",
      ".event-agenda-card",
      ".moment-card",
      ".init-pillar-block",
      ".init-action-card",
      ".init-spotlight-panel",
      ".init-guild-card",
      ".news-infocus-card",
      ".mag-feature-lead",
      ".mag-mini-essay",
      ".photojournal-tile",
      ".day-step-card",
      ".news-press-item",
      ".news-essay-tile",
      ".newsroom-article-row",
      ".conn-path-card",
      ".contact-ward-card",
      ".charter-metric-card",
      ".trust-article-card",
      ".faq-item",
      ".auth-login-sheet",
      ".auth-register-sheet",
      ".cmd-kpi-box.is-white",
      ".cmd-kpi-box.is-sage-card",
      ".cmd-overview-log-card",
      ".cmd-camp-row",
      ".cmd-agenda-row",
      ".cmd-init-row",
      ".cmd-user-form-card",
      ".cmd-profile-panel",
    ].join(", ");

    rootScope.querySelectorAll(hoverSelectors).forEach((card) => {
      if (card.dataset.cmHoverBound === "1") return;
      card.dataset.cmHoverBound = "1";
      card.classList.add("cp-hover-surface");
      card.addEventListener(
        "pointermove",
        (e) => {
          const rect = card.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          const x = ((e.clientX - rect.left) / rect.width) * 100;
          const y = ((e.clientY - rect.top) / rect.height) * 100;
          card.style.setProperty("--cp-mx", `${x.toFixed(1)}%`);
          card.style.setProperty("--cp-my", `${y.toFixed(1)}%`);
        },
        { passive: true }
      );
    });
  }

  function initCivicMotion() {
    // 1. Hero Section One-by-One Spring Cascade
    const heroRoot = document.querySelector(HERO_SELECTOR);
    if (heroRoot) {
      animateHeroSection(heroRoot);
    }

    // 2. Auth Sheets (Login & Register)
    document.querySelectorAll(".auth-top-brand, .auth-login-sheet, .auth-register-sheet").forEach((el, i) => {
      springAnimate(el, { y: 24, scale: 0.97, delay: i * 95, bouncier: true });
    });

    // 3. Every Other <section> + <footer> Across the Entire Page
    const sections = Array.from(document.querySelectorAll("section, footer.site-footer")).filter(
      (sec) => sec !== heroRoot && !sec.classList.contains("cmd-view-pane") && !sec.classList.contains("doc-cinema-section")
    );

    if (!reducedMotion && "IntersectionObserver" in window && sections.length) {
      const sectionObserver = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            animateSectionCascade(entry.target);
            obs.unobserve(entry.target);
          });
        },
        { threshold: 0.06, rootMargin: "0px 0px -36px 0px" }
      );

      sections.forEach((sec) => {
        const rect = sec.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.95) {
          animateSectionCascade(sec);
        } else {
          sectionObserver.observe(sec);
        }
      });
    } else {
      sections.forEach((sec) => animateSectionCascade(sec));
    }

    // 4. Dashboard Active View Pane (Admin & User Dashboards)
    const activeDashboardPane = document.querySelector(".cmd-view-pane.is-active");
    if (activeDashboardPane) {
      animateSectionCascade(activeDashboardPane, true);
    }

    // 5. Global Section-2 Spotlight Hover Physics
    bindSpotlightHover(document);
  }

  // Run automatically on DOM Ready
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initCivicMotion);
  } else {
    initCivicMotion();
  }

  // Expose API so Admin/User Dashboards & dynamic renders animate smoothly on view switch
  global.CivicMotion = {
    animateSection: animateSectionCascade,
    animateElement: springAnimate,
    bindHover: bindSpotlightHover,
  };
})(window);
