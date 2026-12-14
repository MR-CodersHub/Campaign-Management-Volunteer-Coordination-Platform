/* ==========================================================================
   CivicPulse — Main Interactive Script
   Handles Theme Toggle, Navbar, Profile Portal, Filters, Dashboards & Modals
   ========================================================================== */

(function () {
  "use strict";

  const root = document.documentElement;
  const siteHeader = document.getElementById("siteHeader");
  const themeToggle = document.getElementById("themeToggle");
  const profileToggle = document.getElementById("profileToggle");
  const profileDropdown = document.getElementById("profileDropdown");
  const toastEl = document.getElementById("toast");

  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("is-visible");
    }, 3400);
  }

  /* ------------------------------------------------------------------------
     1. Light & Dark Theme Toggle
     ------------------------------------------------------------------------ */
  function setTheme(theme) {
    root.setAttribute("data-theme", theme);
    localStorage.setItem("civicpulse-theme", theme);
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const current = root.getAttribute("data-theme") || "light";
      const next = current === "dark" ? "light" : "dark";
      setTheme(next);
      showToast(next === "dark" ? "Switched to Moss Night (Dark)" : "Switched to Botanical Forest (Light)");
    });
  }

  /* ------------------------------------------------------------------------
     2. Header Scroll State & Active Section Tracking
     ------------------------------------------------------------------------ */
  const navLinks = document.querySelectorAll(".nav-pill-dock .nav-link");
  const railBtns = document.querySelectorAll(".hero-vertical-rail .rail-btn");
  const trackedSections = ["home", "about", "campaigns", "volunteer", "dashboard-preview", "events", "initiatives", "news", "contact"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  const isHomePage = Boolean(document.getElementById("home"));

  function updateScrollState() {
    const scrollY = window.scrollY;
    if (siteHeader) {
      siteHeader.classList.toggle("is-scrolled", scrollY > 36);
    }

    if (!isHomePage) return;

    // Keep "Home" active in the navbar throughout the entire homepage
    navLinks.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("data-nav") === "home");
    });

    // Left floating vertical rail tracks section scroll gently
    let currentId = "home";
    for (const sec of trackedSections) {
      const rect = sec.getBoundingClientRect();
      if (rect.top <= 180) {
        currentId = sec.id;
      }
    }

    railBtns.forEach((btn) => {
      const href = btn.getAttribute("href");
      btn.classList.toggle("active", href === `#${currentId}`);
    });
  }

  window.addEventListener("scroll", updateScrollState, { passive: true });
  updateScrollState();

  /* ------------------------------------------------------------------------
     3. Profile Dropdown Menu
     ------------------------------------------------------------------------ */
  function closeProfileDropdown() {
    if (!profileDropdown || !profileToggle) return;
    profileDropdown.classList.remove("is-open");
    profileToggle.setAttribute("aria-expanded", "false");
  }

  if (profileToggle && profileDropdown) {
    profileToggle.addEventListener("click", (e) => {
      e.stopPropagation();
      const isOpen = profileDropdown.classList.toggle("is-open");
      profileToggle.setAttribute("aria-expanded", String(isOpen));
    });

    document.addEventListener("click", (e) => {
      if (!profileDropdown.contains(e.target) && e.target !== profileToggle) {
        closeProfileDropdown();
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const mobileDrawer = document.getElementById("mobileDrawer");
  const closeMobileDrawer = document.getElementById("closeMobileDrawer");

  function setDrawerOpen(open) {
    if (!mobileDrawer) return;
    mobileDrawer.classList.toggle("is-open", open);
    mobileDrawer.setAttribute("aria-hidden", String(!open));
  }

  if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener("click", () => setDrawerOpen(true));
  }
  if (closeMobileDrawer) {
    closeMobileDrawer.addEventListener("click", () => setDrawerOpen(false));
  }
  if (mobileDrawer) {
    mobileDrawer.querySelectorAll("a, button[data-open-auth]").forEach((el) => {
      el.addEventListener("click", () => setDrawerOpen(false));
    });
  }

  /* ------------------------------------------------------------------------
     5. Auth Modal (Login / Register + Role/Campaign Context)
     ------------------------------------------------------------------------ */
  const authModal = document.getElementById("authModal");
  const authTitle = document.getElementById("authModalTitle");
  const authSub = document.getElementById("authModalSub");
  const authNameWrap = document.getElementById("authNameWrap");
  const authDistrictWrap = document.getElementById("authDistrictWrap");
  const authSubmitText = document.getElementById("authSubmitText");
  const authForm = document.getElementById("authForm");
  const authModeBtns = document.querySelectorAll("[data-auth-mode]");

  function setAuthMode(mode, contextNote) {
    const isRegister = mode === "register";
    authModeBtns.forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-auth-mode") === mode);
    });
    if (authNameWrap) authNameWrap.style.display = isRegister ? "grid" : "none";
    if (authDistrictWrap) authDistrictWrap.style.display = isRegister ? "grid" : "none";
    if (authTitle) authTitle.textContent = isRegister ? "Join CivicPulse" : "Welcome Back";
    if (authSub) {
      authSub.textContent =
        contextNote ||
        (isRegister
          ? "Register as a volunteer to receive ward assignments and shift alerts."
          : "Sign in to access your Volunteer or Campaign Admin portal.");
    }
    if (authSubmitText) {
      authSubmitText.textContent = isRegister ? "Complete Volunteer Registration" : "Sign In to CivicPulse";
    }
  }

  function openModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add("is-open");
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove("is-open");
  }

  document.querySelectorAll("[data-open-auth]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      closeProfileDropdown();
      const mode = trigger.getAttribute("data-open-auth") || "login";
      setAuthMode(mode);
      openModal("authModal");
    });
  });

  authModeBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      setAuthMode(btn.getAttribute("data-auth-mode"));
    });
  });

  document.querySelectorAll("[data-apply-role]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const role = btn.getAttribute("data-apply-role");
      setAuthMode("register", `Applying for: ${role}. Complete your volunteer profile below.`);
      openModal("authModal");
    });
  });

  document.querySelectorAll("[data-join-campaign]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const campaign = btn.getAttribute("data-join-campaign");
      setAuthMode("register", `Joining campaign: ${campaign}.`);
      openModal("authModal");
    });
  });

  if (authForm) {
    authForm.addEventListener("submit", (e) => {
      e.preventDefault();
      closeModal("authModal");
      authForm.reset();
      showToast("Success! Your CivicPulse portal request has been recorded.");
    });
  }

  /* ------------------------------------------------------------------------
     6. Close Modals on Backdrop / Button / Escape
     ------------------------------------------------------------------------ */
  document.querySelectorAll("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", () => closeModal(btn.getAttribute("data-close-modal")));
  });

  document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) backdrop.classList.remove("is-open");
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeProfileDropdown();
      setDrawerOpen(false);
      document.querySelectorAll(".modal-backdrop.is-open").forEach((m) => m.classList.remove("is-open"));
    }
  });

  /* ------------------------------------------------------------------------
     7. About Mission Tabs
     ------------------------------------------------------------------------ */
  const missionTabBtns = document.querySelectorAll("[data-mission-tab]");
  const missionPanels = document.querySelectorAll(".mission-panel");

  missionTabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.getAttribute("data-mission-tab");
      missionTabBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", String(active));
      });
      missionPanels.forEach((p) => {
        p.classList.toggle("active", p.id === `mission-panel-${target}`);
      });
    });
  });

  /* ------------------------------------------------------------------------
     8. Campaigns Category Filter + Hero Finder Integration
     ------------------------------------------------------------------------ */
  const filterBtns = document.querySelectorAll("[data-filter]");
  const campaignCards = document.querySelectorAll(".campaign-card, .cause-card");

  function applyCampaignFilter(category) {
    filterBtns.forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-filter") === category);
    });
    campaignCards.forEach((card) => {
      const cardCat = card.getAttribute("data-category");
      const show = category === "all" || cardCat === category;
      card.classList.toggle("is-hidden", !show);
    });
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      applyCampaignFilter(btn.getAttribute("data-filter"));
    });
  });

  document.querySelectorAll("[data-hero-filter]").forEach((pill) => {
    pill.addEventListener("click", () => {
      const cat = pill.getAttribute("data-hero-filter");
      if (cat) applyCampaignFilter(cat);
    });
  });

  const heroFinderForm = document.getElementById("heroFinderForm");
  if (heroFinderForm) {
    heroFinderForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const district = document.getElementById("finderDistrict").value;
      const cause = document.getElementById("finderCause").value;
      const role = document.getElementById("finderRole").value;

      applyCampaignFilter(cause);
      const targetSec = document.getElementById("campaigns");
      if (targetSec) {
        targetSec.scrollIntoView({ behavior: "smooth" });
      }
      showToast(`Matched ${role} opportunities in ${district}`);
    });
  }

  /* ------------------------------------------------------------------------
     9. Dashboard Preview Switch (Admin vs User Dashboard)
     ------------------------------------------------------------------------ */
  const dashSwitchBtns = document.querySelectorAll("[data-dash]");
  const dashPanels = document.querySelectorAll(".dash-panel");
  const dashUrlLabel = document.getElementById("dashUrlLabel");

  function switchDashboard(view) {
    dashSwitchBtns.forEach((b) => {
      const active = b.getAttribute("data-dash") === view;
      b.classList.toggle("active", active);
      b.setAttribute("aria-selected", String(active));
    });
    dashPanels.forEach((p) => {
      p.classList.toggle("active", p.id === `dash-panel-${view}`);
    });
    if (dashUrlLabel) {
      dashUrlLabel.textContent =
        view === "admin"
          ? "civicpulse.org/admin/command-center"
          : "civicpulse.org/volunteer/my-dashboard";
    }
  }

  dashSwitchBtns.forEach((btn) => {
    btn.addEventListener("click", () => switchDashboard(btn.getAttribute("data-dash")));
  });

  document.querySelectorAll("[data-jump-dashboard]").forEach((btn) => {
    btn.addEventListener("click", () => {
      closeProfileDropdown();
      const view = btn.getAttribute("data-jump-dashboard");
      if (view === "admin") {
        window.location.href = "admin-dashboard.html";
        return;
      }
      if (view === "user") {
        window.location.href = "user-dashboard.html";
        return;
      }
    });
  });

  /* ------------------------------------------------------------------------
     10. Event RSVP Interactive Toggle
     ------------------------------------------------------------------------ */
  document.querySelectorAll("[data-rsvp]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const eventName = btn.getAttribute("data-rsvp");
      const confirmed = btn.classList.toggle("is-confirmed");
      btn.textContent = confirmed ? "RSVP Confirmed \u2713" : "Reserve Seat (RSVP)";
      showToast(confirmed ? `Seat reserved for ${eventName}` : `RSVP cancelled for ${eventName}`);
    });
  });

  /* ------------------------------------------------------------------------
     11. News Dispatch Modal Reader
     ------------------------------------------------------------------------ */
  const newsModalTitle = document.getElementById("newsModalTitle");
  const newsModalDate = document.getElementById("newsModalDate");
  const newsModalBody = document.getElementById("newsModalBody");

  document.querySelectorAll("[data-news-title]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (newsModalTitle) newsModalTitle.textContent = btn.getAttribute("data-news-title");
      if (newsModalDate) newsModalDate.textContent = btn.getAttribute("data-news-date");
      if (newsModalBody) newsModalBody.textContent = btn.getAttribute("data-news-body");
      openModal("newsModal");
    });
  });

  /* ------------------------------------------------------------------------
     12. Quick Enquiry & Newsletter Forms
     ------------------------------------------------------------------------ */
  const quickEnquiryForm = document.getElementById("quickEnquiryForm");
  if (quickEnquiryForm) {
    quickEnquiryForm.addEventListener("submit", (e) => {
      e.preventDefault();
      quickEnquiryForm.reset();
      showToast("Enquiry sent to the CivicPulse coordination desk.");
    });
  }

  const newsletterForm = document.getElementById("newsletterForm");
  if (newsletterForm) {
    newsletterForm.addEventListener("submit", (e) => {
      e.preventDefault();
      newsletterForm.reset();
      showToast("Subscribed to the weekly Civic Dispatch.");
    });
  }

  /* ------------------------------------------------------------------------
     13. Watch Story Modal & What We Do Card Focus Switcher
     ------------------------------------------------------------------------ */
  const openStoryModalBtn = document.getElementById("openStoryModal");
  if (openStoryModalBtn) {
    openStoryModalBtn.addEventListener("click", () => openModal("storyModal"));
  }

  const wwdCards = document.querySelectorAll(".wwd-card[data-wwd-index]");
  const wwdDots = document.querySelectorAll(".wwd-dot-btn[data-wwd-dot]");
  wwdDots.forEach((dot) => {
    dot.addEventListener("click", () => {
      const idx = dot.getAttribute("data-wwd-dot");
      wwdDots.forEach((d) => d.classList.toggle("active", d === dot));
      wwdCards.forEach((card) => {
        card.classList.toggle("is-featured", card.getAttribute("data-wwd-index") === idx);
      });
    });
  });

  /* ------------------------------------------------------------------------
     15. Civic FAQ Accordion, Volunteer Pledge Selector & Tilted Testimonials
     ------------------------------------------------------------------------ */
  const faqItems = document.querySelectorAll(".faq-item");
  faqItems.forEach((item) => {
    const trigger = item.querySelector(".faq-trigger");
    if (!trigger) return;
    trigger.addEventListener("click", () => {
      const wasOpen = item.classList.contains("is-open");
      faqItems.forEach((el) => {
        el.classList.remove("is-open");
        const t = el.querySelector(".faq-trigger");
        if (t) {
          t.setAttribute("aria-expanded", "false");
          const sym = t.querySelector("span:last-child");
          if (sym) sym.textContent = "+";
        }
      });
      if (!wasOpen) {
        item.classList.add("is-open");
        trigger.setAttribute("aria-expanded", "true");
        const sym = trigger.querySelector("span:last-child");
        if (sym) sym.textContent = "\u2212";
      }
    });
  });

  const freqBtns = document.querySelectorAll("[data-pledge-freq]");
  const hrsBtns = document.querySelectorAll("[data-pledge-hrs]");
  const confirmPledgeBtn = document.getElementById("confirmPledgeBtn");

  freqBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      freqBtns.forEach((b) => b.classList.toggle("active", b === btn));
    });
  });

  hrsBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      hrsBtns.forEach((b) => b.classList.toggle("active", b === btn));
    });
  });

  if (confirmPledgeBtn) {
    confirmPledgeBtn.addEventListener("click", () => {
      const freq = document.querySelector("[data-pledge-freq].active")?.getAttribute("data-pledge-freq") || "Weekly";
      const hrs = document.querySelector("[data-pledge-hrs].active")?.getAttribute("data-pledge-hrs") || "4 hrs";
      setAuthMode("register", `Pledge selected: ${freq} (${hrs}). Complete your volunteer profile below.`);
      openModal("authModal");
    });
  }

  const tiltCards = document.querySelectorAll("[data-tilt-card]");
  tiltCards.forEach((card) => {
    card.addEventListener("click", () => {
      tiltCards.forEach((c) => c.classList.remove("is-active"));
      card.classList.add("is-active");
    });
  });

  /* ------------------------------------------------------------------------
     15. About Page Story Modal & Ascending Journey Next-Step Animation
     ------------------------------------------------------------------------ */
  const openAboutStory = document.getElementById("openAboutStory");
  if (openAboutStory) {
    openAboutStory.addEventListener("click", () => openModal("aboutStoryModal"));
  }

  const journeySteps = document.querySelectorAll("[data-journey-step]");
  if (journeySteps.length > 0) {
    let activeStepIdx = 0;
    let journeyPaused = false;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function highlightJourneyStep(index) {
      activeStepIdx = index;
      journeySteps.forEach((step, idx) => {
        step.classList.toggle("is-active-step", idx === index);
      });
    }

    journeySteps.forEach((step, idx) => {
      step.addEventListener("click", () => {
        journeyPaused = true;
        highlightJourneyStep(idx);
      });
      step.addEventListener("mouseenter", () => {
        journeyPaused = true;
        highlightJourneyStep(idx);
      });
      step.addEventListener("mouseleave", () => {
        journeyPaused = false;
      });
    });

    if (!prefersReduced) {
      setInterval(() => {
        if (!journeyPaused) {
          highlightJourneyStep((activeStepIdx + 1) % journeySteps.length);
        }
      }, 2400);
    }
  }

  /* ------------------------------------------------------------------------
     16. Campaigns Page: Animated Ward Map Sync, Stories Carousel & Details
     ------------------------------------------------------------------------ */
  const wardZones = Array.from(document.querySelectorAll(".ward-zone[data-ward-id]"));
  const progressItems = Array.from(document.querySelectorAll(".horiz-progress-item[data-target-ward]"));
  const wardSelectedName = document.getElementById("wardSelectedName");
  const wardSelectedInfo = document.getElementById("wardSelectedInfo");
  const wardDetailLink = document.getElementById("wardDetailLink");
  const wardRadarBeacon = document.getElementById("wardRadarBeacon");
  const wardRouteLine = document.getElementById("wardRouteLine");
  const wardMapCard = document.getElementById("wardMapCard");
  const animatedProgressFills = document.querySelectorAll(".horiz-progress-fill[data-target-width]");

  if (animatedProgressFills.length) {
    const animateBars = () => {
      animatedProgressFills.forEach((fill) => {
        const target = fill.getAttribute("data-target-width") || "0";
        fill.style.width = `${target}%`;
      });
    };

    if ("IntersectionObserver" in window) {
      const barObserver = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              animateBars();
              obs.disconnect();
            }
          });
        },
        { threshold: 0.25 }
      );
      const firstProgressEl = document.getElementById("wardProgressList");
      if (firstProgressEl) barObserver.observe(firstProgressEl);
      else animateBars();
    } else {
      animateBars();
    }
  }

  if (wardZones.length) {
    let activeWardIdx = 0;
    let wardCyclePaused = false;
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function activateWardByElement(zone) {
      const wardId = zone.getAttribute("data-ward-id");
      const cx = Number(zone.getAttribute("data-cx") || 254);
      const cy = Number(zone.getAttribute("data-cy") || 176);

      wardZones.forEach((z, idx) => {
        const match = z === zone;
        z.classList.toggle("active", match);
        if (match) activeWardIdx = idx;
      });

      progressItems.forEach((item) => {
        item.classList.toggle("is-map-linked", item.getAttribute("data-target-ward") === wardId);
      });

      if (wardSelectedName) wardSelectedName.textContent = zone.getAttribute("data-ward-name");
      if (wardSelectedInfo) wardSelectedInfo.textContent = zone.getAttribute("data-ward-info");
      if (wardDetailLink) {
        const href = zone.getAttribute("data-ward-link");
        if (href) wardDetailLink.href = href;
      }
      const wardSpotPhoto = document.getElementById("wardSpotPhoto");
      if (wardSpotPhoto) {
        const wardPhotos = {
          W4: "images/initiative-community.jpg",
          W7: "images/campaign-education.jpg",
          W9: "images/hero-greenery.jpg",
          W2: "images/campaign-health.jpg",
          W5: "images/event-townhall.jpg",
          W8: "images/hero-volunteers.jpg"
        };
        if (wardPhotos[wardId]) wardSpotPhoto.src = wardPhotos[wardId];
      }

      if (wardRadarBeacon) {
        wardRadarBeacon.setAttribute("transform", `translate(${cx}, ${cy})`);
      }

      if (wardRouteLine) {
        const hubX = 254;
        const hubY = 176;
        const ctrlX = Math.round((hubX + cx) / 2);
        const ctrlY = Math.round(Math.min(hubY, cy) - 24);
        wardRouteLine.setAttribute("d", `M ${hubX} ${hubY} Q ${ctrlX} ${ctrlY} ${cx} ${cy}`);
      }
    }

    wardZones.forEach((zone) => {
      zone.addEventListener("click", () => {
        wardCyclePaused = true;
        activateWardByElement(zone);
      });
      zone.addEventListener("mouseenter", () => {
        wardCyclePaused = true;
        activateWardByElement(zone);
      });
    });

    progressItems.forEach((item) => {
      const targetWard = item.getAttribute("data-target-ward");
      const matchingZone = wardZones.find((z) => z.getAttribute("data-ward-id") === targetWard);
      if (!matchingZone) return;

      item.addEventListener("mouseenter", () => {
        wardCyclePaused = true;
        activateWardByElement(matchingZone);
      });
      item.addEventListener("click", () => {
        wardCyclePaused = true;
        activateWardByElement(matchingZone);
      });
    });

    if (wardMapCard) {
      wardMapCard.addEventListener("mouseleave", () => {
        wardCyclePaused = false;
      });
    }

    if (!prefersReducedMotion) {
      setInterval(() => {
        if (!wardCyclePaused && wardZones.length) {
          const nextIdx = (activeWardIdx + 1) % wardZones.length;
          activateWardByElement(wardZones[nextIdx]);
        }
      }, 3600);
    }
  }

  const storySlides = [
    {
      tag: "Education · Field Story",
      title: "180 Students Paired With Neighborhood Mentors in Ward 7",
      desc: "Every Tuesday and Thursday evening, local educators and college volunteers transform community library tables into welcoming homework and civic literacy workshops.",
      img: "images/campaign-education.jpg",
      link: "campaign-details.html?id=education-for-all",
    },
    {
      tag: "Environment · Field Story",
      title: "360 Volunteers Restored Four Community Parks in One Season",
      desc: "Neighbors planted 140 native shade trees, installed rain-watered garden beds, and launched weekly eco-captain check-ins across Ward 4 and Ward 9.",
      img: "images/initiative-community.jpg",
      link: "campaign-details.html?id=green-tomorrow",
    },
    {
      tag: "Public Welfare · Field Story",
      title: "546 Households Supported Through Together We Care",
      desc: "Volunteer drivers and neighborhood stewards deliver fresh garden produce and host monthly housing rights clinics across all participating blocks.",
      img: "images/hero-greenery.jpg",
      link: "campaign-details.html?id=together-we-care",
    },
    {
      tag: "Awareness · Field Story",
      title: "18 Elementary Crosswalks Upgraded via Safe Streets Audits",
      desc: "420 commuter volunteers documented pedestrian bottlenecks along Ward 4 transit lines and secured municipal speed-calming improvements.",
      img: "images/campaign-transit.jpg",
      link: "campaign-details.html?id=safe-streets-transit",
    },
    {
      tag: "Health · Field Story",
      title: "450 Residents Served at Outdoor Seasonal Wellness Clinics",
      desc: "Community nurses and civic helpers organized pop-up hydration hubs, health screenings, and senior doorstep wellness check-ins.",
      img: "images/campaign-health.jpg",
      link: "campaign-details.html?id=healthy-communities",
    },
    {
      tag: "Environment · Field Story",
      title: "Zero-Waste Sorting Stations Launched Across 28 Wards",
      desc: "More than 250 weekend volunteers transformed shared neighborhood pocket parks and built lasting weekend compost stations.",
      img: "images/event-townhall.jpg",
      link: "campaign-details.html?id=community-cleanup",
    },
  ];

  const carouselStoryImg = document.getElementById("carouselStoryImg");
  const carouselStoryTag = document.getElementById("carouselStoryTag");
  const carouselStoryTitle = document.getElementById("carouselStoryTitle");
  const carouselStoryDesc = document.getElementById("carouselStoryDesc");
  const carouselStoryLink = document.getElementById("carouselStoryLink");
  const storySlideCounter = document.getElementById("storySlideCounter");
  const storyPrevBtn = document.getElementById("storyPrevBtn");
  const storyNextBtn = document.getElementById("storyNextBtn");

  if (carouselStoryImg && storyPrevBtn && storyNextBtn) {
    let slideIdx = 0;

    function renderStorySlide(idx) {
      const s = storySlides[idx];
      carouselStoryImg.src = s.img;
      if (carouselStoryTag) carouselStoryTag.textContent = s.tag;
      if (carouselStoryTitle) carouselStoryTitle.textContent = s.title;
      if (carouselStoryDesc) carouselStoryDesc.textContent = s.desc;
      if (carouselStoryLink) carouselStoryLink.href = s.link;
      if (storySlideCounter) {
        const num = String(idx + 1).padStart(2, "0");
        const total = String(storySlides.length).padStart(2, "0");
        storySlideCounter.textContent = `${num} / ${total}`;
      }
    }

    storyPrevBtn.addEventListener("click", () => {
      slideIdx = (slideIdx - 1 + storySlides.length) % storySlides.length;
      renderStorySlide(slideIdx);
    });

    storyNextBtn.addEventListener("click", () => {
      slideIdx = (slideIdx + 1) % storySlides.length;
      renderStorySlide(slideIdx);
    });
  }

  // Dynamic Campaign Details Page Data Loader (with 4 additional rich sections)
  const detailTitle = document.getElementById("detailTitle");
  if (detailTitle) {
    const campaignDatabase = {
      "community-cleanup": {
        category: "Environment",
        status: "Ongoing",
        title: "Community Clean-Up Movement",
        tagline: "Mobilizing neighborhood blocks for weekly park restoration, urban planting, and zero-waste stewardship.",
        photo: "images/hero-greenery.jpg",
        description: "Community Clean-Up Movement brings neighbors together every weekend to care for shared green spaces, clear public footpaths, plant native shade trees, and educate households on neighborhood recycling practices.",
        objectives: [
          "Restore 18 neighborhood pocket parks and pedestrian walkways across participating wards.",
          "Equip 250+ volunteers with reusable gloves, safety vests, and sorting kits.",
          "Host monthly zero-waste repair and composting workshops for local families.",
        ],
        volunteerInfo: "Volunteers are paired into 6-person ward teams led by an experienced Coordinator. First-time participants receive a 15-minute safety and toolkit briefing on site.",
        targetText: "250+ Volunteers Joined",
        percent: 80,
        location: "Community-wide (All 28 Wards)",
        schedule: "Saturdays · 8:30 AM – 12:00 PM",
        coordinator: "Maya Deshmukh · Ward 4",
        volunteers: "250+ Active Volunteers",
        impactStats: [
          { value: "250+", label: "Active Enrolled Volunteers" },
          { value: "28 Wards", label: "Neighborhood Sectors Covered" },
          { value: "1,420 hrs", label: "Verified Field Hours Logged" },
          { value: "96%", label: "Cleanup Toolkit & Supply Readiness" },
        ],
        milestones: [
          { date: "Phase 01 · Oct", status: "Completed", title: "Ward Audit & Toolkit Supply", desc: "Mapped 18 priority alleyways and distributed 300 reusable sorting & safety kits.", active: false },
          { date: "Phase 02 · Nov", status: "Completed", title: "12 Pocket Parks Cleared", desc: "Removed 4.2 tons of civic litter and built raised organic mulch beds.", active: false },
          { date: "Phase 03 · Dec", status: "Active Now", title: "Zero-Waste Compost Hubs", desc: "Opening weekly Saturday sorting hubs staffed by block eco-captains.", active: true },
          { date: "Phase 04 · Jan", status: "Upcoming", title: "Full 28-Ward Maintenance Grid", desc: "Handing off monthly neighborhood stewardship kits to local block councils.", active: false },
        ],
        roles: [
          { badge: "18 Slots Open", shift: "Sat · 8:30 AM", title: "Park Restoration Crew", desc: "Lead green-space clearing, mulch spreading, and tool station setup with neighbors." },
          { badge: "9 Slots Open", shift: "Sat · 9:00 AM", title: "Zero-Waste Sorter", desc: "Guide residents at neighborhood sorting stations and log clean recycling tallies." },
          { badge: "6 Slots Open", shift: "Flexible", title: "Block Team Captain", desc: "Coordinate 6-person neighborhood squads and record completed hours on dashboard." },
        ],
        quote: "“When neighbors show up together on Saturday mornings, clean blocks stop feeling like a chore and become a shared celebration of home.”",
        quoteAuthor: "— Maya Deshmukh, Lead Coordinator · Updated Dec 2026",
      },
      "green-tomorrow": {
        category: "Environment",
        status: "Ongoing",
        title: "Green Tomorrow",
        tagline: "Expanding urban shade canopies, native street trees, and neighborhood climate resilience.",
        photo: "images/initiative-community.jpg",
        description: "Green Tomorrow mobilizes block captains and youth volunteers to plant native trees along warm residential corridors, maintain community garden beds, and monitor urban cooling zones.",
        objectives: [
          "Plant 500 native shade trees along elementary school walking routes.",
          "Recruit and train 500 volunteer stewards across Ward 4 and Ward 9.",
          "Establish rainwater harvesting barrels at 12 neighborhood commons.",
        ],
        volunteerInfo: "No prior gardening experience is required—shift captains supply saplings, tools, and hydration stations at each check-in point.",
        targetText: "360 / 500 Volunteers",
        percent: 72,
        location: "Ward 4 & Ward 9 Green Corridors",
        schedule: "Sundays · 8:00 AM – 11:30 AM",
        coordinator: "Elena Rostova · Ward 9",
        volunteers: "360 Active Volunteers",
        impactStats: [
          { value: "360", label: "Trained Tree Stewards" },
          { value: "385 Trees", label: "Native Saplings Rooted" },
          { value: "12 Schools", label: "Cool Walkways Connected" },
          { value: "72%", label: "Season Target Reached" },
        ],
        milestones: [
          { date: "Phase 01 · Sep", status: "Completed", title: "Soil & Canopy Mapping", desc: "Identified heat-island street blocks in Ward 4 and Ward 9 with resident assemblies.", active: false },
          { date: "Phase 02 · Nov", status: "Completed", title: "First 250 Saplings Planted", desc: "Hosted four family planting mornings across Riverwalk and North Canopy.", active: false },
          { date: "Phase 03 · Dec", status: "Active Now", title: "Watering & Mulch Care", desc: "Pairing every young tree with a nearby resident caretaker and rain barrel.", active: true },
          { date: "Phase 04 · Feb", status: "Upcoming", title: "500-Tree Goal Celebration", desc: "Completing the spring nursery planting wave along Eastside school trails.", active: false },
        ],
        roles: [
          { badge: "24 Slots Open", shift: "Sun · 8:00 AM", title: "Sapling Planting Helper", desc: "Prepare tree pits, plant native saplings, and place breathable protective stakes." },
          { badge: "12 Slots Open", shift: "Midweek", title: "Street Caretaker", desc: "Adopt 3 street trees on your block for weekly soil moisture & mulch checks." },
          { badge: "7 Slots Open", shift: "Sun · 7:30 AM", title: "Nursery Logistics", desc: "Load burlap saplings, watering cans, and shovels from ward supply hubs." },
        ],
        quote: "“Every sapling we plant along an elementary school route is decades of cooler summers and cleaner air gifted to our kids.”",
        quoteAuthor: "— Elena Rostova, Ward 9 Green Coordinator",
      },
      "education-for-all": {
        category: "Education",
        status: "Ongoing",
        title: "Education for All",
        tagline: "Empowering students and youth fellows through community library mentoring and open civic literacy.",
        photo: "images/campaign-education.jpg",
        description: "Education for All pairs volunteer mentors, retired teachers, and university fellows with neighborhood youth for after-school homework support, reading circles, and hands-on municipal literacy workshops.",
        objectives: [
          "Mentor 300 local students across three public library annexes.",
          "Distribute 450 stocked study kits for families ahead of the new term.",
          "Run bi-weekly youth civic fellowship workshops on local budgeting.",
        ],
        volunteerInfo: "Mentors commit 2 to 4 hours per week either in person at Ward 7 Public Library or via supervised study sessions.",
        targetText: "180 / 300 Students",
        percent: 60,
        location: "Ward 7 · River Public Library",
        schedule: "Tue & Thu · 4:30 PM – 6:30 PM",
        coordinator: "Liam O'Connor · Ward 7",
        volunteers: "95 Volunteer Mentors",
        impactStats: [
          { value: "180", label: "Students Mentored Weekly" },
          { value: "95 Mentors", label: "Educators & Youth Fellows" },
          { value: "3 Libraries", label: "Neighborhood Study Hubs" },
          { value: "450 Kits", label: "School Supply Packs Prepped" },
        ],
        milestones: [
          { date: "Phase 01 · Oct", status: "Completed", title: "Library Annexes Equipped", desc: "Stocked three Ward 7 library reading corners with notebooks and tablets.", active: false },
          { date: "Phase 02 · Nov", status: "Completed", title: "95 Mentors Onboarded", desc: "Matched educators and college students with neighborhood high-schoolers.", active: false },
          { date: "Phase 03 · Dec", status: "Active Now", title: "Civic Budget Fellowships", desc: "Students draft micro-grant proposals for neighborhood park improvements.", active: true },
          { date: "Phase 04 · Jan", status: "Upcoming", title: "300-Student Term Expansion", desc: "Opening Saturday morning reading workshops across two additional wards.", active: false },
        ],
        roles: [
          { badge: "14 Slots Open", shift: "Tue & Thu · 4:30 PM", title: "Homework Mentor", desc: "Support grades 4–10 students in reading comprehension, math, and study skills." },
          { badge: "6 Slots Open", shift: "Thu · 5:00 PM", title: "Civic Literacy Fellow", desc: "Lead plain-language workshops explaining local governance and community petitions." },
          { badge: "10 Slots Open", shift: "Sat · 10:00 AM", title: "Study Kit Organizer", desc: "Pack and distribute school backpacks, bilingual workbooks, and art kits." },
        ],
        quote: "“A quiet library table and an encouraging neighbor mentor can unlock confidence a student carries for the rest of their life.”",
        quoteAuthor: "— Liam O'Connor, Ward 7 Literacy Coordinator",
      },
      "healthy-communities": {
        category: "Health",
        status: "Upcoming",
        title: "Healthy Communities",
        tagline: "Neighborhood preventative wellness camps, hydration hubs, and senior care check-ins.",
        photo: "images/campaign-health.jpg",
        description: "Healthy Communities partners volunteer nurses, health students, and neighborhood captains to host accessible outdoor wellness pop-ups, seasonal care kit distribution, and senior check-in visits.",
        objectives: [
          "Serve 1,000 local residents with free preventative wellness screenings.",
          "Assemble 600 seasonal care and hydration kits for outdoor workers and seniors.",
          "Maintain multilingual wellness resource desks across Ward 2 and Ward 5.",
        ],
        volunteerInfo: "Both clinical volunteers and general logistics helpers (setup, translation, check-in greeting) are warmly welcomed.",
        targetText: "450 / 1,000 Residents Reached",
        percent: 45,
        location: "Ward 2 & Ward 5 Plaza Tents",
        schedule: "Alternate Saturdays · 9:00 AM – 1:00 PM",
        coordinator: "Tariq Rahman · Citywide",
        volunteers: "145 Health Volunteers",
        impactStats: [
          { value: "450", label: "Residents Screened Safely" },
          { value: "145", label: "Clinical & Care Volunteers" },
          { value: "600 Kits", label: "Seasonal Care Packs Target" },
          { value: "5 Languages", label: "Translated Wellness Guides" },
        ],
        milestones: [
          { date: "Phase 01 · Nov", status: "Completed", title: "Nurse Coalition Partnership", desc: "Signed memorandums with 3 neighborhood clinics and pharmacy partners.", active: false },
          { date: "Phase 02 · Dec", status: "Active Now", title: "Winter Care Kit Assembly", desc: "Preparing 600 thermal hydration & preventative check kits for seniors.", active: true },
          { date: "Phase 03 · Jan", status: "Upcoming", title: "Ward 2 & 5 Wellness Pop-Ups", desc: "Launching bilingual blood-pressure & nutrition pop-up tents.", active: false },
          { date: "Phase 04 · Feb", status: "Upcoming", title: "1,000-Resident Milestone", desc: "Expanding senior doorstep check-in teams across Eastside blocks.", active: false },
        ],
        roles: [
          { badge: "8 Slots Open", shift: "Sat · 9:00 AM", title: "Clinic Greeter & Intake", desc: "Welcome residents, help translate intake forms, and manage shaded waiting spaces." },
          { badge: "5 Slots Open", shift: "Sat · 8:30 AM", title: "Licensed Health Screen", desc: "Administer basic vitals checks and seasonal preventative referrals (certification needed)." },
          { badge: "15 Slots Open", shift: "Wed · 5:00 PM", title: "Care Kit Packer", desc: "Assemble hydration, wellness guide, and seasonal supply bundles at Central HQ." },
        ],
        quote: "“Healthcare trust begins right in the neighborhood plaza—with warm welcomes, multilingual resources, and preventive care for everyone.”",
        quoteAuthor: "— Tariq Rahman, Wellness Outreach Lead",
      },
      "together-we-care": {
        category: "Public Welfare",
        status: "Ongoing",
        title: "Together We Care",
        tagline: "Weekly neighborhood produce baskets, tenant legal aid clinics, and mutual-aid deliveries.",
        photo: "images/hero-greenery.jpg",
        description: "Together We Care connects community rooftop growers, volunteer drivers, and pro-bono legal helpers to support senior housing centers and working families every single week.",
        objectives: [
          "Deliver fresh weekly produce crates to 650 senior and family households.",
          "Host free bi-weekly tenant rights and housing clinics in every district.",
          "Expand volunteer bicycle & EV delivery routes across Eastside hubs.",
        ],
        volunteerInfo: "Choose between morning garden packing shifts, doorstep delivery routes, or clinic reception support.",
        targetText: "546 / 650 Households",
        percent: 84,
        location: "Community-wide · Eastside Hub",
        schedule: "Wednesdays & Saturdays · 9:00 AM",
        coordinator: "Sofia Lindqvist · Welfare Lead",
        volunteers: "215 Welfare Volunteers",
        impactStats: [
          { value: "546", label: "Households Served Weekly" },
          { value: "215", label: "Mutual Aid Volunteers" },
          { value: "4.8 Tons", label: "Fresh Local Harvest Shared" },
          { value: "84%", label: "Household Coverage Goal" },
        ],
        milestones: [
          { date: "Phase 01 · Sep", status: "Completed", title: "Eastside Cold Pantry Hub", desc: "Outfitted Central & Ward 8 community kitchens for weekly crate sorting.", active: false },
          { date: "Phase 02 · Nov", status: "Completed", title: "Legal Aid Clinic Integration", desc: "Added tenant advocacy desks right beside Wednesday food distributions.", active: false },
          { date: "Phase 03 · Dec", status: "Active Now", title: "EV & Cargo Bike Routes", desc: "Cutting delivery times in half for homebound senior neighbors.", active: true },
          { date: "Phase 04 · Jan", status: "Upcoming", title: "650-Household Full Reach", desc: "Onboarding 40 new neighborhood delivery stewards for winter expansion.", active: false },
        ],
        roles: [
          { badge: "16 Slots Open", shift: "Wed · 8:30 AM", title: "Harvest Crate Packer", desc: "Sort fresh farm produce and assemble balanced family pantry baskets." },
          { badge: "11 Slots Open", shift: "Wed & Sat", title: "Doorstep Delivery Driver", desc: "Drop produce boxes safely to senior homes along a compact 6-stop ward loop." },
          { badge: "4 Slots Open", shift: "Sat · 11:00 AM", title: "Tenant Clinic Assistant", desc: "Greet neighbors seeking housing guidance and coordinate follow-up schedules." },
        ],
        quote: "“Dignity means neighbors supporting neighbors—fresh food on the table and friendly advocacy side by side every week.”",
        quoteAuthor: "— Sofia Lindqvist, Public Welfare Director",
      },
      "safe-streets-transit": {
        category: "Awareness",
        status: "Ongoing",
        title: "Safe Streets & Clean Transit",
        tagline: "Resident listening tours, crosswalk safety audits, and clean electric light-rail advocacy.",
        photo: "images/campaign-transit.jpg",
        description: "Safe Streets & Clean Transit coordinates neighborhood canvassing teams and commuter roundtables to document pedestrian bottlenecks and advance clean light-rail service across Metro East.",
        objectives: [
          "Gather 20,000 verified resident signatures for clean light-rail expansion.",
          "Complete pedestrian crosswalk audits at 18 elementary school zones.",
          "Present resident testimonies at the Municipal Transit Committee hearing.",
        ],
        volunteerInfo: "Canvassers receive route maps, talking points, and digital signature logging inside the User Dashboard.",
        targetText: "15,600 / 20,000 Signatures",
        percent: 78,
        location: "Ward 4 · Metro Corridor",
        schedule: "Weekends · 10:00 AM – 2:00 PM",
        coordinator: "Maya Deshmukh · Ward 4",
        volunteers: "420 Active Volunteers",
        impactStats: [
          { value: "15,600", label: "Verified Resident Signatures" },
          { value: "420", label: "Transit Field Canvassers" },
          { value: "18 Zones", label: "School Crosswalks Audited" },
          { value: "78%", label: "Petition Threshold Progress" },
        ],
        milestones: [
          { date: "Phase 01 · Oct", status: "Completed", title: "18 School Audits Finished", desc: "Photographed visibility gaps and peak-hour crossings with parents.", active: false },
          { date: "Phase 02 · Nov", status: "Completed", title: "12,000 Signatures Surpassed", desc: "Activated weekend station listening tables across four Metro stops.", active: false },
          { date: "Phase 03 · Dec", status: "Active Now", title: "Final 20K Signature Push", desc: "Closing the final 4,400 signatures ahead of January Council docket.", active: true },
          { date: "Phase 04 · Jan", status: "Upcoming", title: "Municipal Hearing Delivery", desc: "Neighbors and student reps testify publicly with audit evidence.", active: false },
        ],
        roles: [
          { badge: "20 Slots Open", shift: "Sat & Sun · 10 AM", title: "Transit Station Canvasser", desc: "Engage commuters politely at transit hubs and log verified petition entries." },
          { badge: "7 Slots Open", shift: "Weekdays · 8 AM", title: "Crosswalk Safety Auditor", desc: "Time pedestrian signals and log curb accessibility observations on checklist." },
          { badge: "5 Slots Open", shift: "Thu · 6:30 PM", title: "Storyteller & Outreach", desc: "Collect short commuter voice quotes to include in the Municipal packet." },
        ],
        quote: "“Clean, safe, reliable light rail connects families to opportunity without choking neighborhood streets with noise and exhaust.”",
        quoteAuthor: "— Maya Deshmukh, Metro Corridor Coordinator",
      },
    };

    const params = new URLSearchParams(window.location.search);
    const id = params.get("id") || "community-cleanup";
    const data = campaignDatabase[id] || campaignDatabase["community-cleanup"];

    document.title = `${data.title} — CivicPulse`;
    const bc = document.getElementById("detailBreadcrumb");
    const cat = document.getElementById("detailCategoryBadge");
    const stat = document.getElementById("detailStatusBadge");
    const tag = document.getElementById("detailTagline");
    const photo = document.getElementById("detailPhoto");
    const desc = document.getElementById("detailDescription");
    const objList = document.getElementById("detailObjectives");
    const volInfo = document.getElementById("detailVolunteerInfo");
    const targetTxt = document.getElementById("detailTargetText");
    const pctTxt = document.getElementById("detailPercentText");
    const fill = document.getElementById("detailProgressFill");
    const loc = document.getElementById("detailLocation");
    const sched = document.getElementById("detailSchedule");
    const coord = document.getElementById("detailCoordinator");
    const vols = document.getElementById("detailVolunteers");
    const joinBtn = document.getElementById("detailJoinBtn");

    detailTitle.textContent = data.title;
    if (bc) bc.textContent = data.title;
    if (cat) cat.textContent = data.category;
    if (stat) stat.textContent = data.status;
    if (tag) tag.textContent = data.tagline;
    if (photo) { photo.src = data.photo; photo.alt = data.title; }
    if (desc) desc.textContent = data.description;
    if (volInfo) volInfo.textContent = data.volunteerInfo;
    if (targetTxt) targetTxt.textContent = data.targetText;
    if (pctTxt) pctTxt.textContent = `${data.percent}%`;
    if (fill) fill.style.width = `${data.percent}%`;
    if (loc) loc.textContent = data.location;
    if (sched) sched.textContent = data.schedule;
    if (coord) coord.textContent = data.coordinator;
    if (vols) vols.textContent = data.volunteers;

    if (objList) {
      objList.innerHTML = data.objectives
        .map(
          (item) => `
          <li>
            <span class="story-check-icon" aria-hidden="true"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><polyline points="20 6 9 17 4 12"/></svg></span>
            <span>${item}</span>
          </li>`
        )
        .join("");
    }

    // Populate Section 3: Impact Stats
    if (data.impactStats) {
      data.impactStats.forEach((st, idx) => {
        const valEl = document.getElementById(`impactStat${idx + 1}Value`);
        const lblEl = document.getElementById(`impactStat${idx + 1}Label`);
        if (valEl) valEl.textContent = st.value;
        if (lblEl) lblEl.textContent = st.label;
      });
    }

    // Populate Section 4: Execution Timeline
    const timelineGrid = document.getElementById("detailTimelineGrid");
    if (timelineGrid && data.milestones) {
      timelineGrid.innerHTML = data.milestones
        .map(
          (ms) => `
          <article class="detail-milestone-card ${ms.active ? "is-active" : ""}">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
              <span class="detail-milestone-date">${ms.date}</span>
              <span class="status-chip ${ms.active ? "live" : ""}">${ms.status}</span>
            </div>
            <h3 class="news-title" style="font-size:1.18rem;">${ms.title}</h3>
            <p style="font-size:0.86rem;color:var(--text-secondary);line-height:1.55;">${ms.desc}</p>
          </article>`
        )
        .join("");
    }

    // Populate Section 5: Volunteer Roles & Shifts
    const rolesGrid = document.getElementById("detailRolesGrid");
    if (rolesGrid && data.roles) {
      rolesGrid.innerHTML = data.roles
        .map(
          (r) => `
          <article class="detail-role-card">
            <div class="role-head">
              <span class="role-badge">${r.badge}</span>
              <span style="font-size:0.78rem;color:var(--text-muted);">${r.shift}</span>
            </div>
            <h3 class="role-title">${r.title}</h3>
            <p class="role-meta">${r.desc}</p>
            <button type="button" class="role-apply-btn reserve-role-btn" data-reserve-role="${r.title}">
              Reserve This Role &rarr;
            </button>
          </article>`
        )
        .join("");

      rolesGrid.querySelectorAll(".reserve-role-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const roleName = btn.getAttribute("data-reserve-role");
          setAuthMode("register", `Reserving ${roleName} for: ${data.title}.`);
          openModal("authModal");
        });
      });
    }

    // Populate Section 6: Coordinator Field Dispatch + Related Campaigns
    const quoteEl = document.getElementById("detailFieldQuote");
    const authorEl = document.getElementById("detailFieldQuoteAuthor");
    const dispatchJoinBtn = document.getElementById("detailDispatchJoinBtn");
    if (quoteEl && data.quote) quoteEl.textContent = data.quote;
    if (authorEl && data.quoteAuthor) authorEl.textContent = data.quoteAuthor;
    if (dispatchJoinBtn) {
      dispatchJoinBtn.addEventListener("click", () => {
        setAuthMode("register", `Joining campaign: ${data.title}.`);
        openModal("authModal");
      });
    }

    const relatedGrid = document.getElementById("detailRelatedGrid");
    if (relatedGrid) {
      const otherKeys = Object.keys(campaignDatabase)
        .filter((k) => k !== id)
        .slice(0, 3);
      relatedGrid.innerHTML = otherKeys
        .map((key) => {
          const c = campaignDatabase[key];
          return `
            <article class="story-mini-card">
              <div class="story-mini-media">
                <img src="${c.photo}" alt="${c.title}" />
                <span class="story-date-chip">${c.percent}% Goal</span>
              </div>
              <div class="story-mini-body">
                <span class="news-tag">${c.category}</span>
                <h3 class="news-title" style="font-size:1.18rem;">${c.title}</h3>
                <p style="font-size:0.86rem;color:var(--text-secondary);">${c.tagline}</p>
                <a href="campaign-details.html?id=${key}" class="campaign-action-link">View Campaign &rarr;</a>
              </div>
            </article>`;
        })
        .join("");
    }

    if (joinBtn) {
      joinBtn.addEventListener("click", () => {
        setAuthMode("register", `Joining campaign: ${data.title}.`);
        openModal("authModal");
      });
    }
  }

  /* ------------------------------------------------------------------------
     17. Volunteer Page: Opportunity Sync & Central Registration Application
     ------------------------------------------------------------------------ */
  const volForm = document.getElementById("volunteerApplicationForm");
  const volConfirmBox = document.getElementById("volConfirmBox");
  const volConfirmSummary = document.getElementById("volConfirmSummary");
  const volResetFormBtn = document.getElementById("volResetFormBtn");
  const volInterestGroup = document.getElementById("volInterestGroup");
  const medallionBtns = document.querySelectorAll(".vol-medallion-btn[data-pick-interest]");
  const oppSelectBtns = document.querySelectorAll("[data-select-interest]");

  function selectVolunteerInterest(areaName, scrollToForm = true) {
    medallionBtns.forEach((btn) => {
      btn.classList.toggle("is-selected", btn.getAttribute("data-pick-interest") === areaName);
    });

    if (volInterestGroup) {
      const checkboxes = volInterestGroup.querySelectorAll('input[name="interest"]');
      checkboxes.forEach((cb) => {
        if (cb.value === areaName) cb.checked = true;
      });
    }

    if (scrollToForm && volForm) {
      if (volConfirmBox && volConfirmBox.classList.contains("is-visible")) {
        volConfirmBox.classList.remove("is-visible");
        volForm.style.display = "grid";
      }
      volForm.scrollIntoView({ behavior: "smooth", block: "center" });
      showToast(`Selected "${areaName}" — complete your application below.`);
    }
  }

  medallionBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const area = btn.getAttribute("data-pick-interest");
      medallionBtns.forEach((b) => b.classList.toggle("is-selected", b === btn));
      if (volInterestGroup) {
        const cb = volInterestGroup.querySelector(`input[value="${area}"]`);
        if (cb) cb.checked = true;
      }
      showToast(`${area} highlighted in application checklist.`);
    });
  });

  oppSelectBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      selectVolunteerInterest(btn.getAttribute("data-select-interest"), true);
    });
  });

  if (volForm && volConfirmBox) {
    volForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const fullName = (document.getElementById("volFullName")?.value || "").trim();
      const email = (document.getElementById("volEmail")?.value || "").trim();
      const phone = (document.getElementById("volPhone")?.value || "").trim();
      const age = (document.getElementById("volAge")?.value || "").trim();
      const location = (document.getElementById("volLocation")?.value || "").trim();
      const occupation = (document.getElementById("volOccupation")?.value || "").trim();
      const availability = (document.getElementById("volAvailability")?.value || "").trim();
      const motivation = (document.getElementById("volMotivation")?.value || "").trim();

      const selectedInterests = Array.from(
        document.querySelectorAll('#volInterestGroup input[name="interest"]:checked')
      ).map((cb) => cb.value);

      if (!fullName || !email || !phone || !age || !location || !occupation || !availability || !motivation) {
        showToast("Please complete all required application fields marked with *.");
        return;
      }

      if (selectedInterests.length === 0) {
        showToast("Please select at least one Area of Interest.");
        return;
      }

      if (volConfirmSummary) {
        volConfirmSummary.textContent = `Thank you, ${fullName}! Your volunteer application for ${location} (${selectedInterests.join(", ")}) with "${availability}" availability has been submitted. Our district lead will contact ${email} within 24 hours.`;
      }

      volForm.style.display = "none";
      volConfirmBox.classList.add("is-visible");
      volConfirmBox.scrollIntoView({ behavior: "smooth", block: "center" });
      showToast("Volunteer application submitted successfully!");
    });

    if (volResetFormBtn) {
      volResetFormBtn.addEventListener("click", () => {
        volForm.reset();
        volConfirmBox.classList.remove("is-visible");
        volForm.style.display = "grid";
      });
    }
  }

  /* ------------------------------------------------------------------------
     18. Events Page & Event Details Page Interactivity
     ------------------------------------------------------------------------ */
  const eventFilterBtns = document.querySelectorAll("[data-event-filter]");
  const eventCards = document.querySelectorAll(".event-listing-card[data-event-cat]");

  function applyEventFilter(cat) {
    eventFilterBtns.forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-event-filter") === cat);
    });
    eventCards.forEach((card) => {
      const cardCat = card.getAttribute("data-event-cat");
      card.classList.toggle("is-hidden", cat !== "all" && cardCat !== cat);
    });
  }

  eventFilterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      applyEventFilter(btn.getAttribute("data-event-filter"));
    });
  });

  // 4 Panoramic Event Category Tiles -> Jump & Filter Upcoming Events
  document.querySelectorAll("[data-jump-filter]").forEach((tile) => {
    tile.addEventListener("click", () => {
      const targetCat = tile.getAttribute("data-jump-filter");
      if (targetCat) {
        applyEventFilter(targetCat);
        const upcomingSec = document.getElementById("upcoming-events");
        if (upcomingSec) upcomingSec.scrollIntoView({ behavior: "smooth" });
      }
    });
  });

  // Live Countdown to Next Big Event (Community Action Day - 16 Jan 2027)
  const cdDays = document.getElementById("cdDays");
  const cdHours = document.getElementById("cdHours");
  const cdMins = document.getElementById("cdMins");
  const cdSecs = document.getElementById("cdSecs");

  if (cdDays && cdHours && cdMins && cdSecs) {
    const targetEventTime = new Date("2027-01-16T09:00:00").getTime();

    function updateCountdown() {
      const diff = Math.max(0, targetEventTime - Date.now());
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const mins = Math.floor((diff / (1000 * 60)) % 60);
      const secs = Math.floor((diff / 1000) % 60);

      cdDays.textContent = String(days).padStart(2, "0");
      cdHours.textContent = String(hours).padStart(2, "0");
      cdMins.textContent = String(mins).padStart(2, "0");
      cdSecs.textContent = String(secs).padStart(2, "0");
    }

    updateCountdown();
    setInterval(updateCountdown, 1000);
  }

  // Events Hero Bottom Gatherings Bar Cycler
  const eventsBarNext = document.getElementById("eventsBarNext");
  const eventsBarAction = document.getElementById("eventsBarAction");
  const eventsDockPrev = document.getElementById("eventsDockPrev");
  const eventsDockNext = document.getElementById("eventsDockNext");

  if (eventsBarNext && eventsDockPrev && eventsDockNext) {
    const dockGatherings = [
      { label: "Next: Green Tomorrow Summit — Dec 18", href: "event-details.html?id=city-cleanup-drive" },
      { label: "Featured: Civic Town Hall Forum — Dec 20", href: "event-details.html?id=community-action-day" },
      { label: "Health: Community Blood & Wellness Drive — Dec 22", href: "event-details.html?id=blood-donation-camp" },
      { label: "Dialogue: Civic Awareness Forum — Dec 24", href: "event-details.html?id=youth-leadership-summit" },
    ];
    let dockIdx = 0;

    function syncDockGathering(step) {
      dockIdx = (dockIdx + step + dockGatherings.length) % dockGatherings.length;
      const item = dockGatherings[dockIdx];
      eventsBarNext.textContent = item.label;
      if (eventsBarAction) eventsBarAction.href = item.href;
    }

    eventsDockPrev.addEventListener("click", () => syncDockGathering(-1));
    eventsDockNext.addEventListener("click", () => syncDockGathering(1));
  }

  // Interactive Living Community Calendar (Jan & Feb 2027 + Category Filter)
  const calDaysGrid = document.getElementById("calDaysGrid");
  const calMonthTitle = document.getElementById("calMonthTitle");
  const calPrevMonth = document.getElementById("calPrevMonth");
  const calNextMonth = document.getElementById("calNextMonth");
  const calSelectedDateHeading = document.getElementById("calSelectedDateHeading");
  const calSelectedEventBox = document.getElementById("calSelectedEventBox");
  const calFilterBtns = document.querySelectorAll("[data-cal-filter]");

  if (calDaysGrid && calMonthTitle) {
    const calendarMonths = [
      {
        label: "January 2027",
        startOffset: 5,
        daysCount: 31,
        defaultDay: 16,
        events: {
          16: [
            {
              title: "Community Action Day 2027",
              time: "9:00 AM - 3:00 PM · Central Civic Plaza, Ward 5",
              filterCat: "community",
              cat: "Community",
              link: "event-details.html?id=community-action-day",
            },
          ],
          18: [
            {
              title: "Metropolitan City Cleanup Mobilization",
              time: "8:30 AM - 12:30 PM · Riverfront Greenbelt, Ward 4",
              filterCat: "community",
              cat: "Community",
              link: "event-details.html?id=city-cleanup-drive",
            },
          ],
          22: [
            {
              title: "Youth Leadership & Political Awareness Summit",
              time: "10:00 AM - 3:00 PM · Central Civic Hall, Ward 3",
              filterCat: "workshop",
              cat: "Workshop",
              link: "event-details.html?id=youth-leadership-summit",
            },
          ],
          29: [
            {
              title: "Citywide Blood Donation & Wellness Camp",
              time: "9:00 AM - 2:00 PM · North Pavilion Clinic, Ward 2",
              filterCat: "awareness",
              cat: "Awareness",
              link: "event-details.html?id=blood-donation-camp",
            },
          ],
        },
      },
      {
        label: "February 2027",
        startOffset: 1,
        daysCount: 28,
        defaultDay: 5,
        events: {
          5: [
            {
              title: "Civic & Political Awareness Open Forum",
              time: "5:30 PM - 7:30 PM · Heritage Auditorium, Ward 1",
              filterCat: "townhall",
              cat: "Town Hall",
              link: "event-details.html?id=civic-awareness-forum",
            },
          ],
          8: [
            {
              title: "Clean Transit & Crosswalks Town Hall",
              time: "6:00 PM - 8:00 PM · Municipal Auditorium",
              filterCat: "townhall",
              cat: "Town Hall",
              link: "event-details.html?id=metro-transit-townhall",
            },
          ],
          14: [
            {
              title: "Community Service & Repair Fair",
              time: "10:00 AM - 2:00 PM · Eastside Courtyard Hub, Ward 8",
              filterCat: "community",
              cat: "Community",
              link: "event-details.html?id=community-service-fair",
            },
          ],
          19: [
            {
              title: "First-Aid & Neighborhood Resilience Clinic",
              time: "10:00 AM - 1:30 PM · West Gardens Center, Ward 6",
              filterCat: "awareness",
              cat: "Awareness",
              link: "event-details.html?id=first-aid-clinic",
            },
          ],
          22: [
            {
              title: "Senior Digital Literacy & Civic Aid Lab",
              time: "1:00 PM - 4:00 PM · River Public Library, Ward 7",
              filterCat: "workshop",
              cat: "Workshop",
              link: "event-details.html?id=digital-literacy-workshop",
            },
          ],
          27: [
            {
              title: "Housing & Tenant Rights Roundtable",
              time: "11:00 AM - 1:30 PM · South Commons Pavilion, Ward 9",
              filterCat: "townhall",
              cat: "Town Hall",
              link: "event-details.html?id=tenant-rights-roundtable",
            },
          ],
        },
      },
    ];

    let calMonthIdx = 0;
    let activeCalCat = "all";

    function filteredEventsForDay(monthObj, day) {
      const list = monthObj.events[day] || [];
      if (activeCalCat === "all") return list;
      return list.filter((e) => e.filterCat === activeCalCat);
    }

    function selectCalendarDay(monthObj, day) {
      calDaysGrid.querySelectorAll(".calendar-day-btn").forEach((b) => {
        b.classList.toggle("is-selected", Number(b.getAttribute("data-day")) === day);
      });

      if (calSelectedDateHeading) {
        calSelectedDateHeading.textContent = `${String(day).padStart(2, "0")} ${monthObj.label}`;
      }

      if (calSelectedEventBox) {
        calSelectedEventBox.classList.remove("cal-animated-panel");
        void calSelectedEventBox.offsetWidth;
        calSelectedEventBox.classList.add("cal-animated-panel");

        const list = filteredEventsForDay(monthObj, day);
        if (list.length) {
          calSelectedEventBox.innerHTML = list
            .map(
              (ev) => `
              <div style="padding:16px 18px;border-radius:16px;background:var(--bg-surface-soft);border:1px solid var(--border-hairline);display:grid;gap:6px;">
                <span class="role-badge" style="width:fit-content;">${ev.cat}</span>
                <strong style="font-family:var(--font-serif);font-size:1.22rem;color:var(--text-primary);">${ev.title}</strong>
                <span style="font-size:0.84rem;color:var(--text-secondary);">${ev.time}</span>
                <a href="${ev.link}" class="campaign-action-link" style="margin-top:4px;">Explore Event Details &rarr;</a>
              </div>`
            )
            .join("");
        } else {
          calSelectedEventBox.innerHTML = `
            <p style="font-size:0.9rem;color:var(--text-secondary);line-height:1.58;">
              No headline event matching this category on this date. Weekly neighborhood pantry pickups and ward drop-in circles still run Wednesdays &amp; Saturdays.
            </p>
            <a href="volunteer.html#volunteer-registration" class="campaign-action-link">Register for regular shifts &rarr;</a>`;
        }
      }
    }

    function renderCalendarMonth(idx) {
      const m = calendarMonths[idx];
      calMonthTitle.textContent = m.label;
      let html = "";
      let firstMatchingDay = null;

      for (let i = 0; i < m.startOffset; i++) {
        html += `<span class="calendar-day-btn is-empty" aria-hidden="true"></span>`;
      }
      for (let d = 1; d <= m.daysCount; d++) {
        const dayEvents = filteredEventsForDay(m, d);
        if (dayEvents.length && firstMatchingDay === null) firstMatchingDay = d;
        const dots = dayEvents.length
          ? `<span class="cal-dot-row">${dayEvents.map(() => `<span class="cal-cat-dot"></span>`).join("")}</span>`
          : "";
        html += `<button type="button" class="calendar-day-btn ${dayEvents.length ? "has-event" : ""}" data-day="${d}">
          <span>${d}</span>
          ${dots}
        </button>`;
      }
      calDaysGrid.innerHTML = html;

      calDaysGrid.querySelectorAll(".calendar-day-btn[data-day]").forEach((btn) => {
        btn.addEventListener("click", () => {
          selectCalendarDay(m, Number(btn.getAttribute("data-day")));
        });
      });

      const initialDay = filteredEventsForDay(m, m.defaultDay).length
        ? m.defaultDay
        : (firstMatchingDay || m.defaultDay);
      selectCalendarDay(m, initialDay);
    }

    renderCalendarMonth(0);

    calFilterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        activeCalCat = btn.getAttribute("data-cal-filter") || "all";
        calFilterBtns.forEach((b) => b.classList.toggle("active", b === btn));
        renderCalendarMonth(calMonthIdx);
      });
    });

    if (calPrevMonth) {
      calPrevMonth.addEventListener("click", () => {
        calMonthIdx = (calMonthIdx - 1 + calendarMonths.length) % calendarMonths.length;
        renderCalendarMonth(calMonthIdx);
      });
    }
    if (calNextMonth) {
      calNextMonth.addEventListener("click", () => {
        calMonthIdx = (calMonthIdx + 1) % calendarMonths.length;
        renderCalendarMonth(calMonthIdx);
      });
    }
  }

  // Interactive City Ward Map Pins
  const cityMapPins = document.querySelectorAll("[data-map-event]");
  const cityMapPreviewImg = document.getElementById("cityMapPreviewImg");
  const cityMapPreviewCat = document.getElementById("cityMapPreviewCat");
  const cityMapPreviewTitle = document.getElementById("cityMapPreviewTitle");
  const cityMapPreviewMeta = document.getElementById("cityMapPreviewMeta");
  const cityMapPreviewDesc = document.getElementById("cityMapPreviewDesc");
  const cityMapPreviewLink = document.getElementById("cityMapPreviewLink");

  cityMapPins.forEach((pin) => {
    const activatePin = () => {
      cityMapPins.forEach((p) => p.classList.toggle("active", p === pin));
      if (cityMapPreviewImg) cityMapPreviewImg.src = pin.getAttribute("data-pin-img") || "images/events-hero.jpg";
      if (cityMapPreviewCat) cityMapPreviewCat.textContent = pin.getAttribute("data-pin-cat") || "";
      if (cityMapPreviewTitle) cityMapPreviewTitle.textContent = pin.getAttribute("data-pin-title") || "";
      if (cityMapPreviewMeta) cityMapPreviewMeta.textContent = pin.getAttribute("data-pin-meta") || "";
      if (cityMapPreviewDesc) cityMapPreviewDesc.textContent = pin.getAttribute("data-pin-desc") || "";
      if (cityMapPreviewLink) cityMapPreviewLink.href = pin.getAttribute("href") || "events.html";
    };
    pin.addEventListener("mouseenter", activatePin);
    pin.addEventListener("focus", activatePin);
  });

  // Scroll-Driven Day Schedule Timeline Reveal
  const dayTimelineSteps = document.querySelectorAll(".day-timeline-step");
  if (dayTimelineSteps.length && "IntersectionObserver" in window) {
    const scheduleObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
          }
        });
      },
      { threshold: 0.25 }
    );
    dayTimelineSteps.forEach((step) => scheduleObserver.observe(step));
  } else {
    dayTimelineSteps.forEach((step) => step.classList.add("is-revealed"));
  }

  // Animated Monthly Growth Chart & Timeline Month Selector (news.html)
  const journeyChart = document.getElementById("journeyGrowthChart");
  if (journeyChart) {
    if ("IntersectionObserver" in window) {
      const chartObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              journeyChart.classList.add("is-animated");
              chartObs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.2 }
      );
      chartObs.observe(journeyChart);
    } else {
      journeyChart.classList.add("is-animated");
    }

    const barButtons = journeyChart.querySelectorAll("[data-journey-month]");
    barButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const m = btn.getAttribute("data-journey-month");
        barButtons.forEach((b) => b.classList.toggle("is-active", b === btn));
        const targetStep = document.querySelector(`[data-journey-step="${m}"]`);
        document.querySelectorAll("[data-journey-step]").forEach((s) => {
          s.classList.toggle("is-focused", s === targetStep);
        });
        if (targetStep) {
          targetStep.classList.add("is-revealed");
          targetStep.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      });
    });
  }

  // Moments Lightbox Modal
  const lightboxTriggers = document.querySelectorAll("[data-lightbox-img]");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxTitle = document.getElementById("lightboxTitle");
  const lightboxMeta = document.getElementById("lightboxMeta");
  const lightboxDesc = document.getElementById("lightboxDesc");

  lightboxTriggers.forEach((tile) => {
    tile.addEventListener("click", () => {
      if (lightboxImg) lightboxImg.src = tile.getAttribute("data-lightbox-img");
      if (lightboxTitle) lightboxTitle.textContent = tile.getAttribute("data-lightbox-title");
      if (lightboxMeta) lightboxMeta.textContent = tile.getAttribute("data-lightbox-meta");
      if (lightboxDesc) lightboxDesc.textContent = tile.getAttribute("data-lightbox-desc");
      openModal("momentsLightboxModal");
    });
  });

  // Voices From the Community Testimonial Slider
  const voicesData = [
    {
      eventTag: "Attended: Open Municipal Budget Assembly",
      quote: "“Walking into CivicPulse’s town hall felt completely welcoming. Within twenty minutes, neighbors from three streets had shared ideas and scheduled our first park planting day.”",
      author: "Elena Rostova",
      role: "Neighborhood Representative · Ward 9",
      img: "images/person-representative.jpg",
    },
    {
      eventTag: "Attended: Autumn Green Canopy Drive",
      quote: "“Bringing our kids to plant street trees together on a crisp Saturday morning showed them that local change starts right outside our front door.”",
      author: "Tariq Rahman",
      role: "Community Volunteer · Ward 4",
      img: "images/person-volunteer.jpg",
    },
    {
      eventTag: "Attended: Civic Literacy Workshop",
      quote: "“I always thought municipal policy was intimidating until a Youth Fellow broke it down over neighborhood tables. Now I host sessions on my own block.”",
      author: "Liam O'Connor",
      role: "Library Workshop Mentor · Ward 7",
      img: "images/person-campaign.jpg",
    },
    {
      eventTag: "Attended: Senior Produce & Wellness Day",
      quote: "“Beyond receiving fresh produce crates and checkups, the warmth of volunteers greeting every elder by name made the plaza feel like family.”",
      author: "Maya Deshmukh",
      role: "Program Organizer · Citywide",
      img: "images/person-leadership.jpg",
    },
  ];

  const voiceImg = document.getElementById("voiceImg");
  const voiceEventTag = document.getElementById("voiceEventTag");
  const voiceQuote = document.getElementById("voiceQuote");
  const voiceAuthor = document.getElementById("voiceAuthor");
  const voiceRole = document.getElementById("voiceRole");
  const voicePrevBtn = document.getElementById("voicePrevBtn");
  const voiceNextBtn = document.getElementById("voiceNextBtn");

  if (voiceQuote && voicePrevBtn && voiceNextBtn) {
    let voiceIdx = 0;

    function renderVoice(idx) {
      const v = voicesData[idx];
      if (voiceImg) voiceImg.src = v.img;
      if (voiceEventTag) voiceEventTag.textContent = v.eventTag;
      voiceQuote.textContent = v.quote;
      if (voiceAuthor) voiceAuthor.textContent = v.author;
      if (voiceRole) voiceRole.textContent = v.role;
    }

    voicePrevBtn.addEventListener("click", () => {
      voiceIdx = (voiceIdx - 1 + voicesData.length) % voicesData.length;
      renderVoice(voiceIdx);
    });
    voiceNextBtn.addEventListener("click", () => {
      voiceIdx = (voiceIdx + 1) % voicesData.length;
      renderVoice(voiceIdx);
    });
  }

  // Event Details Dynamic Page Loader (event-details.html)
  const evDetailTitle = document.getElementById("evDetailTitle");
  if (evDetailTitle) {
    const eventsDatabase = {
      "green-community-day": {
        category: "Awareness Programs · Environment",
        status: "Upcoming",
        title: "Green Community Day",
        tagline: "Community environmental awareness, neighborhood tree stewardship, and zero-waste workshops.",
        photo: "images/initiative-community.jpg",
        description: "Green Community Day welcomes families, youth fellows, and ward stewards together for a full morning of outdoor environmental workshops, native sapling planting, and practical home composting training.",
        objectives: [
          "Plant 120 native shade saplings along Riverfront pedestrian walkways.",
          "Equip 200 households with backyard composting starters and sorting guides.",
          "Sign up neighborhood block captains for monthly seasonal watering routes.",
        ],
        agenda: [
          { time: "09:00 AM", title: "Welcome Gathering & Safety Tools Check-In", desc: "Check in at the Main Commons Pergola, meet block captains, and pick up gloves." },
          { time: "09:45 AM", title: "Guided Sapling Planting & Soil Prep", desc: "Split into 6-person ward teams for greenbelt mulching and watering hubs." },
          { time: "11:30 AM", title: "Zero-Waste Composting & Repair Lab", desc: "Interactive table demos on kitchen scraps sorting and household tool repair." },
          { time: "12:45 PM", title: "Neighborhood Lunch & Pledge Wall", desc: "Share zero-waste refreshments and celebrate Ward 4 planting totals." },
        ],
        highlights: [
          { title: "Free Sapling Take-Home", desc: "Every attending household can adopt a balcony-friendly native herb or shrub." },
          { title: "Family Eco-Trail", desc: "Kid-friendly nature scavenger hunt led by Youth Fellows." },
          { title: "Bicycle Tune-Up Corner", desc: "Free basic tire inflation and chain checks on site." },
          { title: "Verified Civic Credit", desc: "4 verified volunteer hours credited automatically via check-in badge." },
        ],
        teamName: "Tariq Rahman",
        teamRole: "Ward 4 Environmental & Logistics Lead",
        teamImg: "images/person-volunteer.jpg",
        teamBio: "Supported by 18 block eco-captains, municipal arborists, and welcoming volunteer hosts.",
        date: "18 January 2027",
        time: "9:00 AM – 1:30 PM",
        venue: "Riverfront Commons Plaza, Ward 4",
        capacity: "310 / 400 Seats Reserved",
        transit: "Metro Line 2 · Free Bike Valet",
      },
      "education-for-everyone": {
        category: "Workshops · Education",
        status: "Upcoming",
        title: "Education for Everyone",
        tagline: "A community learning and civic literacy gathering empowering parents, youth, and library mentors.",
        photo: "images/campaign-education.jpg",
        description: "Education for Everyone brings educators, parents, and university fellows into River Public Library for open tutoring demos, bilingual study kit assembly, and participatory youth budget workshops.",
        objectives: [
          "Pair 60 new youth learners with local homework mentors for spring term.",
          "Assemble and distribute 250 family study & reading backpacks on site.",
          "Host an interactive plain-language seminar on civic budget proposals.",
        ],
        agenda: [
          { time: "04:00 PM", title: "Library Annex Open Doors & Book Exchange", desc: "Swap gently loved children's and teen books over warm herbal tea." },
          { time: "04:45 PM", title: "Interactive Study Skills & Reading Circles", desc: "Educators run live small-group reading and STEM problem solving stations." },
          { time: "05:45 PM", title: "Youth Civic Budget Roundtable", desc: "High school fellows present ideas for ward library upgrades and safe bike routes." },
          { time: "06:30 PM", title: "Study Kit Distribution & Volunteer Pairings", desc: "Match returning library mentors and distribute packed learning toolkits." },
        ],
        highlights: [
          { title: "Bilingual Family Toolkits", desc: "Workbooks and educational guides available in 5 community languages." },
          { title: "Study Backpack Packing", desc: "Hands-on volunteer station stocking notebooks and STEM supplies." },
          { title: "Mentor Speed-Orientation", desc: "New mentors can finish orientation directly during the gathering." },
          { title: "Open Q&A With Educators", desc: "Informal guidance on youth scholarships and neighborhood fellowships." },
        ],
        teamName: "Liam O'Connor",
        teamRole: "Ward 7 Civic Literacy Coordinator",
        teamImg: "images/person-campaign.jpg",
        teamBio: "Partnering with 22 volunteer teachers, librarians, and high-school student fellows.",
        date: "25 January 2027",
        time: "4:00 PM – 7:00 PM",
        venue: "River Public Library Hall, Ward 7",
        capacity: "195 / 260 Seats Reserved",
        transit: "Bus Routes 14 & 22 · Accessible Entrance",
      },
      "healthy-communities-meet": {
        category: "Awareness · Health",
        status: "Upcoming",
        title: "Healthy Communities Meet",
        tagline: "Public health awareness, preventative wellness kiosks, and senior neighbor care check-ins.",
        photo: "images/campaign-health.jpg",
        description: "Healthy Communities Meet sets up an inviting shaded wellness pavilion in Ward 2 where volunteer nurses, public health students, and block captains offer free vitals checks, nutrition demos, and winter care kits.",
        objectives: [
          "Deliver 300 free preventative blood-pressure and wellness consultations.",
          "Distribute 350 seasonal thermal hydration and preventative health kits.",
          "Connect senior residents to recurring neighborhood check-in volunteers.",
        ],
        agenda: [
          { time: "09:30 AM", title: "Wellness Pavilion Opens & Warm Reception", desc: "Multilingual hosts welcome families and elders with warm drinks." },
          { time: "10:15 AM", title: "Preventative Health & Vitals Screenings", desc: "Free blood pressure, hydration guidance, and clinic referral tables." },
          { time: "11:45 AM", title: "Healthy Neighborhood Cooking Demo", desc: "Fresh local produce recipes shared with take-home recipe cards." },
          { time: "01:00 PM", title: "Care Kit Assembly & Senior Delivery Dispatch", desc: "Volunteer couriers pack and head out with kits for homebound seniors." },
        ],
        highlights: [
          { title: "Multilingual Care Navigators", desc: "Supportive health educators available in 5 local languages." },
          { title: "Free Seasonal Care Packs", desc: "Reusable flasks, winter wellness supplies, and local clinic directory." },
          { title: "Senior Buddy Matching", desc: "Connect older residents with friendly weekly check-in neighbors." },
          { title: "Child-Friendly Activity Corner", desc: "Supervised drawing and nutrition games while parents visit booths." },
        ],
        teamName: "Maya Deshmukh",
        teamRole: "Citywide Outreach Director",
        teamImg: "images/person-leadership.jpg",
        teamBio: "Coordinated jointly with 14 volunteer nurses and neighborhood clinic partners.",
        date: "02 February 2027",
        time: "9:30 AM – 1:30 PM",
        venue: "West Gardens Pavilion, Ward 2",
        capacity: "240 / 320 Seats Reserved",
        transit: "Light Rail West Stop · Wheelchair Accessible",
      },
      "community-action-day": {
        category: "Community Gatherings",
        status: "Upcoming · Marquee",
        title: "Community Action Day 2027",
        tagline: "Our flagship all-ward gathering uniting residents, volunteers, and community assemblies under one pavilion.",
        photo: "images/events-hero.jpg",
        description: "Community Action Day brings all 28 districts together at Central Civic Plaza for a full day of live neighborhood town halls, seed and book swaps, volunteer onboarding circles, and shared local food.",
        objectives: [
          "Unite residents from all 28 wards for 2027 neighborhood initiative voting.",
          "Onboard 150 new seasonal volunteers into live campaigns right on site.",
          "Celebrate outgoing ward captains and publish quarterly impact reports publicly.",
        ],
        agenda: [
          { time: "09:00 AM", title: "Plaza Doors Open & District Booth Gallery", desc: "Explore 28 ward booths, swap seeds/books, and collect event passports." },
          { time: "10:30 AM", title: "Main Pavilion Open Community Assembly", desc: "Live panel with ward organizers, youth fellows, and public transit advocates." },
          { time: "12:15 PM", title: "Neighborhood Potluck & Music Under Trees", desc: "Acoustic community stage alongside rooftop-grown lunch baskets." },
          { time: "01:45 PM", title: "Hands-On Action Workshops & Team Sign-Ups", desc: "Join neighborhood cleanup, education, or welfare squads directly." },
        ],
        highlights: [
          { title: "28-Ward Showcase Street", desc: "Interactive maps, photo walls, and open coordinator desks." },
          { title: "Instant Volunteer Onboarding", desc: "Walk away paired with your neighborhood captain and first shift date." },
          { title: "Seed, Book & Tool Swap", desc: "Bring one item to share and take home seasonal supplies free." },
          { title: "Live Citizen Idea Wall", desc: "Post priorities directly onto the Open Civic Budget docket." },
        ],
        teamName: "CivicPulse Leadership Council",
        teamRole: "All-Ward Coordination Desk · Central Plaza",
        teamImg: "images/person-leadership.jpg",
        teamBio: "Hosted by 45 volunteer hosts, accessibility aides, and neighborhood storytellers.",
        date: "16 January 2027",
        time: "9:00 AM – 3:00 PM",
        venue: "Central Civic Plaza, Ward 5",
        capacity: "385 / 500 Seats Reserved",
        transit: "Central Hub Station · Accessible Shuttles Every 15 Min",
      },
      "metro-transit-townhall": {
        category: "Public Meetings",
        status: "Upcoming",
        title: "Metro Clean Transit Town Hall",
        tagline: "Resident Q&A forum reviewing electric shuttle expansions and elementary crosswalk upgrades.",
        photo: "images/campaign-transit.jpg",
        description: "Residents, transit commuters, and municipal planners convene at the Municipal Auditorium for transparent dialogue on Ward 4 light-rail frequency, safe school zone crossings, and zero-emission bus routes.",
        objectives: [
          "Present findings from 18 neighborhood elementary crosswalk safety audits.",
          "Gather resident testimonies for the Municipal Transit Committee docket.",
          "Finalize priority stops for the spring zero-emission electric shuttle pilot.",
        ],
        agenda: [
          { time: "06:00 PM", title: "Interactive Route Maps & Early Arrival Viewing", desc: "Inspect ward corridor maps and sticky-note street safety bottlenecks." },
          { time: "06:30 PM", title: "Crosswalk Audit Briefing & Petition Tally", desc: "Summary of 15,600+ resident signatures and speed-calming requests." },
          { time: "07:05 PM", title: "Open Resident Microphone Q&A", desc: "Structured 2-minute community floor turns with ASL and live captioning." },
          { time: "07:45 PM", title: "Working Group Next Steps", desc: "Sign up as a Station Ambassador or Crosswalk Audit Volunteer." },
        ],
        highlights: [
          { title: "ASL & Live Captioning", desc: "Full accessibility seating and live visual transcripts on site." },
          { title: "Interactive Corridor Maps", desc: "Add direct neighborhood pinpoints right onto printed engineering boards." },
          { title: "Light Evening Refreshments", desc: "Warm coffee and tea table welcoming evening commuters." },
          { title: "Verified Public Record", desc: "All submitted testimonies archived cleanly inside News & Dispatches." },
        ],
        teamName: "Maya Deshmukh",
        teamRole: "Safe Streets & Clean Transit Coordinator",
        teamImg: "images/person-leadership.jpg",
        teamBio: "Co-hosted alongside commuter advocates and parent crossing stewards.",
        date: "08 February 2027",
        time: "6:00 PM – 8:00 PM",
        venue: "Municipal Auditorium, Metro Core",
        capacity: "215 / 300 Seats Reserved",
        transit: "Subway Stop A · Evening Free Parking Adjacent",
      },
      "zero-waste-lab": {
        category: "Volunteer Activities",
        status: "Upcoming",
        title: "District Zero-Waste Block Lab",
        tagline: "Hands-on volunteer sorting workshop, repair cafe, and Eastside harvest crate preparation.",
        photo: "images/hero-greenery.jpg",
        description: "Spend an energizing Saturday morning inside our Eastside Hub sorting reusable community supplies, learning basic clothing & appliance mending at the repair cafe, and packing fresh harvest baskets for elders.",
        objectives: [
          "Pack 250 fresh produce baskets for weekend doorstep senior deliveries.",
          "Divert 1.5 tons of household items via community repair and swap booths.",
          "Train 30 volunteer sorters on municipal clean-stream recycling rules.",
        ],
        agenda: [
          { time: "10:00 AM", title: "Hub Welcome & Repair Station Assignments", desc: "Choose between Produce Packing, Sorting Lab, or Fix-It Volunteer tables." },
          { time: "10:30 AM", title: "Hands-On Packing & Community Repair Cafe", desc: "Team up alongside master fixers to mend small household items." },
          { time: "12:30 PM", title: "Delivery Route Handoff & Volunteer Brunch", desc: "Load EV cargo bikes and share fresh seasonal salads." },
        ],
        highlights: [
          { title: "Learn Everyday Repair", desc: "Volunteer fixers teach sewing, small electronics, and bike tune-ups." },
          { title: "EV Cargo Bike Dispatch", desc: "Help load clean zero-emission deliveries across Eastside blocks." },
          { title: "Beginner Friendly", desc: "No tools needed—we provide every supply and protective apron." },
          { title: "Youth Service Hours", desc: "Signed civic service documentation ready on checkout." },
        ],
        teamName: "Elena Rostova",
        teamRole: "Eastside Hub Welfare & Sustainability Lead",
        teamImg: "images/person-representative.jpg",
        teamBio: "Supported by 24 seasoned pantry sorters and volunteer bike couriers.",
        date: "14 February 2027",
        time: "10:00 AM – 2:00 PM",
        venue: "Eastside Community Hub, Ward 8",
        capacity: "140 / 180 Seats Reserved",
        transit: "Bus Line 8 · Cargo Bike Rack & Ramp",
      },
      "youth-leadership-summit": {
        category: "Workshop · Youth Leadership",
        status: "Upcoming",
        title: "Youth Leadership & Political Awareness Summit",
        tagline: "Interactive civic leadership lab empowering high-school and college organizers across all 28 wards.",
        photo: "images/about-showcase-main.jpg",
        description: "The Youth Leadership & Political Awareness Summit gathers young citizens, civics educators, and municipal fellows at Central Civic Hall for interactive workshops in public speaking, voter registration, and ward budget drafting.",
        objectives: [
          "Train 200+ young organizers on city charter mechanics and public advocacy.",
          "Launch 12 student-led neighborhood climate and school safety working groups.",
          "Pair emerging youth leaders with experienced civic fellows for spring mentoring.",
        ],
        agenda: [
          { time: "10:00 AM", title: "Opening Keynote & Youth Cohort Check-In", desc: "Meet ward student leads and receive the Civic Literacy Handbook." },
          { time: "11:15 AM", title: "Civic Policy & Budget Drafting Labs", desc: "Hands-on small tables modeling real municipal proposal pitches." },
          { time: "01:00 PM", title: "Shared Courtyard Lunch & Fellowship Desk", desc: "Network directly with community representatives over local catering." },
          { time: "02:00 PM", title: "Open Mic Floor Pitches & Certificates", desc: "Present 3-minute neighborhood pitches and lock in semester service credits." },
        ],
        highlights: [
          { title: "Certified Service Hours", desc: "5 verified leadership hours logged for school and fellowship records." },
          { title: "Non-Partisan Voter Desk", desc: "Practical guidance on ballot initiatives and local voter lookup tools." },
          { title: "Live Pitch Feedback", desc: "Constructive review from ward organizers and municipal policy mentors." },
          { title: "Warm Student Lounge", desc: "Free notebooks, pens, and coffee/tea bar throughout the summit." },
        ],
        teamName: "Liam O'Connor",
        teamRole: "Youth Fellowship & Civic Literacy Director",
        teamImg: "images/person-campaign.jpg",
        teamBio: "Hosted alongside 18 high-school fellows and civic educators.",
        date: "22 January 2027",
        time: "10:00 AM – 3:00 PM",
        venue: "Central Civic Hall, Ward 3",
        capacity: "240 / 300 Seats Reserved",
        transit: "Metro Line 1 · Free Student Rail Pass Validation",
      },
      "blood-donation-camp": {
        category: "Awareness · Blood Donation & Health",
        status: "Upcoming · Priority",
        title: "Citywide Blood Donation & Wellness Camp",
        tagline: "Voluntary neighborhood blood donation suites paired with clinical nurses, nutrition recovery tables, and free health checks.",
        photo: "images/campaign-health.jpg",
        description: "CivicPulse partners with municipal hospital nurses and neighborhood volunteers to host a calm, shaded, fully accessible community blood donation and public wellness camp in Ward 2.",
        objectives: [
          "Collect 180+ screened whole-blood units for regional public hospital reserves.",
          "Deliver 300+ free hemoglobin, blood pressure, and general wellness screenings.",
          "Sign up recurring quarterly emergency donor circles across all 28 wards.",
        ],
        agenda: [
          { time: "09:00 AM", title: "Donor Check-In & Clinical Screening", desc: "Quick hydration, hemoglobin check, and nurse consultation." },
          { time: "10:00 AM", title: "Donor Suites & Public Wellness Fair", desc: "Comfortable donor bays open while families explore preventative health booths." },
          { time: "12:30 PM", title: "Recovery Lounge & Volunteer Care Packs", desc: "Hot soup, citrus trays, and reusable iron-wellness resource booklets." },
        ],
        highlights: [
          { title: "Hospital-Grade Care", desc: "Staffed completely by licensed regional nurses and sterile mobile units." },
          { title: "Warm Recovery Cafe", desc: "Fresh fruit, electrolytes, and iron-rich snacks hosted by ward volunteers." },
          { title: "Non-Donor Helper Roles", desc: "Register neighbors, organize kits, or staff kids' play tables." },
          { title: "Express Slot Booking", desc: "Walk-ins welcome; pre-registered donors enjoy priority 25-minute turnaround." },
        ],
        teamName: "Maya Deshmukh",
        teamRole: "Public Health & Outreach Coordinator",
        teamImg: "images/person-leadership.jpg",
        teamBio: "Coordinated with Ward 2 clinics and 28 community health nurses.",
        date: "29 January 2027",
        time: "9:00 AM – 2:00 PM",
        venue: "North Pavilion Clinic, Ward 2",
        capacity: "185 / 250 Donor Slots Booked",
        transit: "Light Rail North Stop · Ground-Floor Accessible Bay",
      },
      "city-cleanup-drive": {
        category: "Community · City Cleanup",
        status: "Upcoming",
        title: "Metropolitan City Cleanup Mobilization",
        tagline: "All-neighborhood canal walk, park litter sweep, and native sapling mulching led by local eco-captains.",
        photo: "images/campaigns-hero.jpg",
        description: "Join more than 300 residents along the Ward 4 Riverfront Greenbelt to restore pedestrian trails, sort recyclable streams cleanly, and spread natural compost mulch around newly rooted street saplings.",
        objectives: [
          "Clear 6 kilometers of riverfront footpaths and neighborhood pocket parks.",
          "Divert 100% of recovered bottles and metals through ward sorting depots.",
          "Mulch and tag 90 spring saplings ready for community watering pledges.",
        ],
        agenda: [
          { time: "08:30 AM", title: "Coffee Greeting & Safety Gear Distribution", desc: "Collect ergonomic grabbers, work gloves, and color-coded sorting sacks." },
          { time: "09:15 AM", title: "Ward Canal & Trail Sweep", desc: "Coordinate in 8-neighbor zone brigades with block captains." },
          { time: "11:45 AM", title: "Sorting Station Weigh-In & Picnic", desc: "Weigh recovered materials and enjoy a zero-waste community brunch." },
        ],
        highlights: [
          { title: "All Tools Provided", desc: "Gloves, pickers, wagons, and reusable sorting totes supplied on site." },
          { title: "Family-Safe Zones", desc: "Paved stroller-friendly park sections assigned specifically for parents and kids." },
          { title: "Green Mulch Learning", desc: "Quick 10-minute demo on protecting young urban street trees." },
          { title: "Live Ward Tally", desc: "Watch total weight diverted and park zones completed live." },
        ],
        teamName: "Tariq Rahman",
        teamRole: "Ward 4 Environmental Mobilization Lead",
        teamImg: "images/person-volunteer.jpg",
        teamBio: "Backed by 32 neighborhood block stewards and parks staff.",
        date: "18 January 2027",
        time: "8:30 AM – 12:30 PM",
        venue: "Riverfront Greenbelt, Ward 4",
        capacity: "310 / 400 Volunteers Joined",
        transit: "Metro Line 2 · Riverfront Gate B",
      },
      "civic-awareness-forum": {
        category: "Town Hall · Political Awareness",
        status: "Upcoming",
        title: "Civic & Political Awareness Open Forum",
        tagline: "Non-partisan resident dialogue explaining ward charters, ballot measures, and participatory public budgets.",
        photo: "images/hero-together.jpg",
        description: "Held inside Ward 1 Heritage Auditorium, this open-floor forum demystifies municipal budget cycles, neighborhood charter rules, and citizen petition timelines so every resident feels confident participating.",
        objectives: [
          "Publish plain-language guides covering spring municipal policy measures.",
          "Host open 2-minute floor Q&A turns with civic legal educators.",
          "Assist 150+ first-time residents with voter verification and ward notifications.",
        ],
        agenda: [
          { time: "05:30 PM", title: "Resource Tables & Voter Literacy Booths", desc: "Browse printed bilingual guides on ward governance and petitions." },
          { time: "06:00 PM", title: "Panel Briefing: How Neighborhood Budgets Work", desc: "Transparent walk-through of local funding allocation timelines." },
          { time: "06:45 PM", title: "Open Citizen Microphone Session", desc: "Moderated Q&A and live community priority polling." },
        ],
        highlights: [
          { title: "100% Non-Partisan Guides", desc: "Fact-checked civic handbooks in English, Spanish, and local dialects." },
          { title: "Live Closed Captioning", desc: "Accessible seating and full live transcription on main screens." },
          { title: "Direct Floor Voice", desc: "Equal 2-minute speaker queue accessible in person or via card drop." },
          { title: "Light Evening Refreshments", desc: "Complimentary herbal tea and bakery bites from Ward 1 kitchens." },
        ],
        teamName: "Elena Rostova",
        teamRole: "Civic Charter & Engagement Chair",
        teamImg: "images/person-representative.jpg",
        teamBio: "Moderated jointly with independent civic educators and translators.",
        date: "05 February 2027",
        time: "5:30 PM – 7:30 PM",
        venue: "Heritage Auditorium, Ward 1",
        capacity: "260 / 350 Seats Reserved",
        transit: "Bus 4 & 11 · Heritage Square Entrance",
      },
      "community-service-fair": {
        category: "Community · Service & Repair",
        status: "Upcoming",
        title: "Community Service & Repair Fair",
        tagline: "Neighbor-helping-neighbor morning repairing home tools, sharing harvest boxes, and painting ward planters.",
        photo: "images/initiatives-hero.jpg",
        description: "Bring a torn jacket, wobbling lamp, or bike in need of a tune-up! Skilled Ward 8 residents team up with weekend volunteers to mend household essentials while neighbors share rooftop vegetables and paint street planters.",
        objectives: [
          "Repair 100+ small household appliances, bicycles, and textiles free of charge.",
          "Distribute 200 fresh produce boxes prepared by Eastside volunteers.",
          "Beautify 24 cedar corner planters alongside neighborhood youth artists.",
        ],
        agenda: [
          { time: "10:00 AM", title: "Repair Cafe Check-In & Produce Tables", desc: "Drop broken items at specialty benches and meet volunteer fixers." },
          { time: "11:00 AM", title: "Mural Planter Painting & Repair Sessions", desc: "Hands-on woodworking, sewing, and appliance troubleshooting." },
          { time: "01:00 PM", title: "Courtyard Soup Table & Tool Library", desc: "Share homemade lunch and borrow shared household tools." },
        ],
        highlights: [
          { title: "Free Fix-It Benches", desc: "Electricians, tailors, and bike mechanics teach while fixing." },
          { title: "Intergenerational Space", desc: "Kids' planter painting table runs safely beside tool benches." },
          { title: "Produce Crate Share", desc: "No sign-up gate for fresh seasonal greens and root vegetables." },
          { title: "Zero-Waste Craft", desc: "Learn practical mending skills you can carry back to your block." },
        ],
        teamName: "Tariq Rahman",
        teamRole: "Eastside Courtyard Coordination Lead",
        teamImg: "images/person-volunteer.jpg",
        teamBio: "Co-hosted by 24 neighborhood fixers, painters, and senior couriers.",
        date: "14 February 2027",
        time: "10:00 AM – 2:00 PM",
        venue: "Eastside Courtyard Hub, Ward 8",
        capacity: "140 / 180 Seats Reserved",
        transit: "Bus Line 8 · Courtyard Accessible Gate",
      },
      "first-aid-clinic": {
        category: "Awareness · Emergency Prep & Health",
        status: "Upcoming",
        title: "First-Aid & Neighborhood Resilience Clinic",
        tagline: "Practical hands-only CPR practice, block heatwave buddy planning, and free emergency pocket kit assembly.",
        photo: "images/hero-civic.jpg",
        description: "Led by neighborhood volunteer paramedics and Red Cross trainers in Ward 6, this practical clinic equips everyday residents with CPR confidence, bleed-control essentials, and block resilience check-in lists.",
        objectives: [
          "Certify 160+ residents in practical hands-only CPR and emergency triage.",
          "Assemble 200 compact household emergency supply & flashlight kits.",
          "Establish block-by-block summer heatwave and storm check-in rosters.",
        ],
        agenda: [
          { time: "10:00 AM", title: "Safety Briefing & CPR Skill Stations", desc: "Practice hands-only compressions with certified paramedics." },
          { time: "11:15 AM", title: "Block Buddy Resilience Planning", desc: "Map nearby senior households and accessibility support contacts." },
          { time: "12:30 PM", title: "Emergency Pocket Kit Packing", desc: "Pack bandages, whistle, backup contacts card, and saline wipes." },
        ],
        highlights: [
          { title: "Free Take-Home Aid Kit", desc: "Every attendee packs a practical first-aid pouch to keep in their home or car." },
          { title: "Beginner Accessible", desc: "Zero prior medical training required; calm small-group coaching." },
          { title: "Multilingual Flip-Cards", desc: "Pocket CPR & emergency steps printed in 4 community languages." },
          { title: "Verified Civic Credit", desc: "3.5 certified preparedness training hours logged at check-out." },
        ],
        teamName: "Maya Deshmukh",
        teamRole: "Neighborhood Resilience & Health Coordinator",
        teamImg: "images/person-leadership.jpg",
        teamBio: "Partnered with Ward 6 volunteer EMTs and civic safety block captains.",
        date: "19 February 2027",
        time: "10:00 AM – 1:30 PM",
        venue: "West Gardens Center, Ward 6",
        capacity: "160 / 220 Seats Reserved",
        transit: "Metro Line 3 · West Gardens Ramp",
      },
      "digital-literacy-workshop": {
        category: "Workshop · Civic & Digital Inclusion",
        status: "Upcoming",
        title: "Senior Digital Literacy & Civic Aid Lab",
        tagline: "Patient one-on-one mentoring helping older adults use transit apps, clinic portals, and city tax relief forms.",
        photo: "images/campaign-education.jpg",
        description: "Student fellows and library mentors sit one-on-one beside Ward 7 older adults for a calm afternoon demystifying smartphone settings, phishing protection, transit fare passes, and online senior civic tax rebates.",
        objectives: [
          "Pair 95+ senior neighbors with patient one-on-one digital tech buddies.",
          "Walk through municipal property-tax relief & senior transit card applications.",
          "Install scam-call filters and clear large-print accessibility settings.",
        ],
        agenda: [
          { time: "01:00 PM", title: "Warm Tea Reception & Device Check-In", desc: "Match each senior attendee with a bilingual youth mentor." },
          { time: "01:30 PM", title: "Hands-On Transit, Clinic & Tax Form Labs", desc: "Step-by-step guided completion without rushing." },
          { time: "03:00 PM", title: "Scam Shield Q&A & Resource Folders", desc: "Large-print cheat sheets to tape beside home phones." },
        ],
        highlights: [
          { title: "Large-Print Handbooks", desc: "Bold high-contrast step-by-step guides created specifically for seniors." },
          { title: "Bring Your Own Device", desc: "Phones, tablets, or borrow a clean library Chromebook on site." },
          { title: "Zero Judgment Pace", desc: "Dedicated 1:1 pairing so nobody feels left behind." },
          { title: "Free Notary & Form Scan", desc: "Print, scan, and download completed civic applications on site." },
        ],
        teamName: "Liam O'Connor",
        teamRole: "Ward 7 Intergenerational Inclusion Lead",
        teamImg: "images/person-campaign.jpg",
        teamBio: "Staffed by 30 trained high-school fellows and public librarians.",
        date: "22 February 2027",
        time: "1:00 PM – 4:00 PM",
        venue: "River Public Library, Ward 7",
        capacity: "95 / 120 Pairs Booked",
        transit: "Bus 14 & 22 · Level Street Elevator",
      },
      "tenant-rights-roundtable": {
        category: "Town Hall · Housing & Tenant Equity",
        status: "Upcoming",
        title: "Housing & Tenant Rights Roundtable",
        tagline: "Multilingual neighborhood forum connecting renters, housing advocates, and civic legal aid clinics.",
        photo: "images/event-townhall.jpg",
        description: "Residents across Ward 9 convene at South Commons Pavilion for a plain-language dialogue on lease renewal protections, healthy building maintenance timelines, utility assistance grants, and tenant association organizing.",
        objectives: [
          "Provide free confidential 15-minute legal clinic consultations for attending renters.",
          "Publish updated 2027 Municipal Utility & Rental Stabilization grant guides.",
          "Strengthen neighborhood tenant associations across 12 residential corridors.",
        ],
        agenda: [
          { time: "11:00 AM", title: "Legal Aid Table Sign-Ups & Resource Booths", desc: "Meet volunteer housing attorneys and multilingual navigators." },
          { time: "11:30 AM", title: "Know Your Housing Protections Briefing", desc: "Clear overview of maintenance standards, notices, and repair rights." },
          { time: "12:15 PM", title: "Neighborhood Floor Roundtable", desc: "Open community discussion on street lighting and shared courtyard safety." },
        ],
        highlights: [
          { title: "Pro Bono Legal Tables", desc: "Volunteer tenant-law attorneys answer real lease questions privately." },
          { title: "Multilingual Interpreters", desc: "Live support available in Spanish, Mandarin, Arabic, and English." },
          { title: "Childcare Corner", desc: "Supervised drawing and storybooks so parents can participate fully." },
          { title: "Action Contact Book", desc: "Leave with verified municipal hotline contacts and sample repair letters." },
        ],
        teamName: "Elena Rostova",
        teamRole: "Ward 9 Housing & Community Representative",
        teamImg: "images/person-representative.jpg",
        teamBio: "Co-hosted with volunteer tenant attorneys and civic outreach fellows.",
        date: "27 February 2027",
        time: "11:00 AM – 1:30 PM",
        venue: "South Commons Pavilion, Ward 9",
        capacity: "190 / 260 Seats Reserved",
        transit: "Metro South Stop · Family Accessible Pavilion",
      },
    };

    const params = new URLSearchParams(window.location.search);
    const id = params.get("id") || "green-community-day";
    const ev = eventsDatabase[id] || eventsDatabase["green-community-day"];

    document.title = `${ev.title} — CivicPulse Events`;
    evDetailTitle.textContent = ev.title;

    const setTxt = (elId, val) => {
      const el = document.getElementById(elId);
      if (el) el.textContent = val;
    };

    setTxt("evDetailBreadcrumb", ev.title);
    setTxt("evDetailCategory", ev.category);
    setTxt("evDetailStatus", ev.status);
    setTxt("evDetailTagline", ev.tagline);
    setTxt("evDetailDescription", ev.description);
    setTxt("evDetailTeamName", ev.teamName);
    setTxt("evDetailTeamRole", ev.teamRole);
    setTxt("evDetailTeamBio", ev.teamBio);
    setTxt("evDetailDate", ev.date);
    setTxt("evDetailTime", ev.time);
    setTxt("evDetailVenue", ev.venue);
    setTxt("evDetailCapacity", ev.capacity);
    setTxt("evDetailMapTitle", ev.venue);
    setTxt("evDetailTransitNote", ev.transit);
    setTxt("evDetailMapPinLabel", ev.venue);

    const evPhoto = document.getElementById("evDetailPhoto");
    if (evPhoto) {
      evPhoto.src = ev.photo;
      evPhoto.alt = ev.title;
    }

    const evTeamImg = document.getElementById("evDetailTeamImg");
    if (evTeamImg) {
      evTeamImg.src = ev.teamImg;
      evTeamImg.alt = ev.teamName;
    }

    const objList = document.getElementById("evDetailObjectives");
    if (objList) {
      objList.innerHTML = ev.objectives
        .map(
          (o) => `
          <li>
            <span class="story-check-icon" aria-hidden="true"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><polyline points="20 6 9 17 4 12"/></svg></span>
            <span>${o}</span>
          </li>`
        )
        .join("");
    }

    const agendaEl = document.getElementById("evDetailAgenda");
    if (agendaEl) {
      agendaEl.innerHTML = ev.agenda
        .map(
          (a) => `
          <div class="event-agenda-item">
            <span class="event-agenda-time">${a.time}</span>
            <div>
              <strong style="display:block;font-size:1rem;color:var(--text-primary);">${a.title}</strong>
              <span style="font-size:0.88rem;color:var(--text-secondary);">${a.desc}</span>
            </div>
          </div>`
        )
        .join("");
    }

    const hlEl = document.getElementById("evDetailHighlights");
    if (hlEl) {
      hlEl.innerHTML = ev.highlights
        .map(
          (h) => `
          <div style="padding:16px 18px;border-radius:16px;background:var(--bg-surface);border:1px solid var(--border-hairline);">
            <strong style="display:block;font-size:0.96rem;color:var(--text-primary);">${h.title}</strong>
            <span style="display:block;font-size:0.84rem;color:var(--text-secondary);margin-top:4px;line-height:1.5;">${h.desc}</span>
          </div>`
        )
        .join("");
    }

    const relatedGrid = document.getElementById("evRelatedGrid");
    if (relatedGrid) {
      const otherEvs = Object.keys(eventsDatabase)
        .filter((k) => k !== id)
        .slice(0, 3);
      relatedGrid.innerHTML = otherEvs
        .map((k) => {
          const r = eventsDatabase[k];
          return `
            <article class="story-mini-card">
              <div class="story-mini-media">
                <img src="${r.photo}" alt="${r.title}" />
                <span class="story-date-chip">${r.date}</span>
              </div>
              <div class="story-mini-body">
                <span class="news-tag">${r.category}</span>
                <h3 class="news-title" style="font-size:1.18rem;">${r.title}</h3>
                <p style="font-size:0.86rem;color:var(--text-secondary);">${r.tagline}</p>
                <a href="event-details.html?id=${k}" class="campaign-action-link">View Event Details &rarr;</a>
              </div>
            </article>`;
        })
        .join("");
    }

    const evRegForm = document.getElementById("eventRegisterForm");
    const evRegSuccess = document.getElementById("evRegSuccess");
    const evRegSuccessText = document.getElementById("evRegSuccessText");
    const evRegAgainBtn = document.getElementById("evRegAgainBtn");

    if (evRegForm && evRegSuccess) {
      evRegForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const guestName = (document.getElementById("evRegName")?.value || "").trim();
        const guestEmail = (document.getElementById("evRegEmail")?.value || "").trim();
        const guestRole = document.getElementById("evRegRole")?.value || "General Attendee";

        if (!guestName || !guestEmail) {
          showToast("Please enter your name and email address to RSVP.");
          return;
        }

        if (evRegSuccessText) {
          evRegSuccessText.textContent = `Spot confirmed for ${guestName} (${guestRole}) at "${ev.title}" on ${ev.date}. Pass & directions sent to ${guestEmail}.`;
        }
        evRegForm.style.display = "none";
        evRegSuccess.classList.add("is-visible");
        showToast(`Registered for ${ev.title}!`);
      });

      if (evRegAgainBtn) {
        evRegAgainBtn.addEventListener("click", () => {
          evRegForm.reset();
          evRegSuccess.classList.remove("is-visible");
          evRegForm.style.display = "flex";
        });
      }
    }
  }

  /* ------------------------------------------------------------------------
     19. Initiatives Page & Initiative Details Interactivity
     ------------------------------------------------------------------------ */
  // 5-Stage Journey Connecting Line Draw + Progressive Nodes
  const initJourneyTrack = document.getElementById("initJourneyTrack");
  const initJourneyLineFill = document.getElementById("initJourneyLineFill");
  const initJourneyNodes = Array.from(document.querySelectorAll(".init-journey-node"));

  if (initJourneyTrack && initJourneyNodes.length) {
    const activateJourneyLine = () => {
      if (initJourneyLineFill) initJourneyLineFill.style.width = "100%";
      initJourneyNodes.forEach((node, idx) => {
        setTimeout(() => {
          node.classList.add("is-lit");
        }, idx * 240);
      });
    };

    if ("IntersectionObserver" in window) {
      const journeyObs = new IntersectionObserver(
        (entries, o) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              activateJourneyLine();
              o.disconnect();
            }
          });
        },
        { threshold: 0.25 }
      );
      journeyObs.observe(initJourneyTrack);
    } else {
      activateJourneyLine();
    }
  }

  // Animated Metric Count-Up (Supports Whole Numbers + Decimals like 2.5K+)
  const initCountEls = document.querySelectorAll("[data-init-count]");
  if (initCountEls.length) {
    const animateSingleCounter = (el) => {
      const target = Number(el.getAttribute("data-init-count") || 0);
      const decimals = Number(el.getAttribute("data-init-decimal") || 0);
      const suffix = el.getAttribute("data-init-suffix") || "";
      const duration = 1400;
      const start = performance.now();

      function step(now) {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        const current = target * eased;
        const formatted = decimals > 0 ? current.toFixed(decimals) : String(Math.round(current));
        el.textContent = `${formatted}${suffix}`;
        if (t < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    };

    if ("IntersectionObserver" in window) {
      const counterObs = new IntersectionObserver(
        (entries, o) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              animateSingleCounter(entry.target);
              o.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.35 }
      );
      initCountEls.forEach((el) => counterObs.observe(el));
    } else {
      initCountEls.forEach((el) => animateSingleCounter(el));
    }
  }

  // Interactive Circular Visual (Communities We Support)
  const orbitBtns = document.querySelectorAll(".orbit-node-btn");
  const orbitDetailGroup = document.getElementById("orbitDetailGroup");
  const orbitDetailCount = document.getElementById("orbitDetailCount");
  const orbitDetailDesc = document.getElementById("orbitDetailDesc");
  const orbitDetailInitiatives = document.getElementById("orbitDetailInitiatives");
  const orbitDetailLink = document.getElementById("orbitDetailLink");
  const orbitLeftImg = document.getElementById("orbitLeftImg");
  const orbitRightImg = document.getElementById("orbitRightImg");

  orbitBtns.forEach((btn) => {
    const updateOrbitHub = () => {
      orbitBtns.forEach((b) => b.classList.toggle("active", b === btn));
      if (orbitDetailGroup) orbitDetailGroup.textContent = btn.getAttribute("data-orbit-group") || "";
      if (orbitDetailCount) orbitDetailCount.textContent = btn.getAttribute("data-orbit-count") || "";
      if (orbitDetailDesc) orbitDetailDesc.textContent = btn.getAttribute("data-orbit-desc") || "";
      if (orbitDetailInitiatives) orbitDetailInitiatives.textContent = btn.getAttribute("data-orbit-prog") || "";
      if (orbitDetailLink) orbitDetailLink.href = btn.getAttribute("data-orbit-link") || "initiatives.html";
      if (orbitLeftImg && btn.getAttribute("data-orbit-left-img")) orbitLeftImg.src = btn.getAttribute("data-orbit-left-img");
      if (orbitRightImg && btn.getAttribute("data-orbit-right-img")) orbitRightImg.src = btn.getAttribute("data-orbit-right-img");
    };

    btn.addEventListener("mouseenter", updateOrbitHub);
    btn.addEventListener("focus", updateOrbitHub);
    btn.addEventListener("click", updateOrbitHub);
  });

  // Initiative Spotlight Horizontal Storytelling Slider
  const spotlightStories = [
    {
      cat: "Environmental Care · Ward 4 & 8",
      title: "Project Green Streets",
      tagline: "A neighborhood initiative focused on cleaner public spaces, shared street gardening, and ongoing environmental awareness.",
      background: "Launched after resident ward walks identified littered transit stops and unshaded sidewalks facing rising summer heat.",
      objective: "Maintain 18 resident-adopted street blocks with weekly sorting sweeps, pollinator planters, and storm-drain care.",
      activities: "Saturday morning block sweeps, school eco-clubs, native planter tending, and zero-waste household sorting kits.",
      progressLabel: "Current Progress: 14 of 18 Street Corridors Active",
      percent: 78,
      img: "images/campaigns-hero.jpg",
      link: "initiative-details.html?id=project-green-streets",
    },
    {
      cat: "Education for All · Ward 7 & 4",
      title: "Every Child Deserves Education",
      tagline: "Free after-school neighborhood library labs pairing students with patient mentors and bilingual study backpacks.",
      background: "Working families requested welcoming evening study corners close to home staffed by retired educators and youth fellows.",
      objective: "Serve 320 local students weekly across 3 library annexes with free laptops, textbooks, and STEM mentorship.",
      activities: "Evening homework circles, term-opening school kit packing, bilingual story hours, and youth budget roundtables.",
      progressLabel: "Current Progress: 240 of 320 Families Reached",
      percent: 76,
      img: "images/campaign-education.jpg",
      link: "initiative-details.html?id=every-child-education",
    },
    {
      cat: "Healthy Communities · Ward 2 & 5",
      title: "Preventative Health & Care Hubs",
      tagline: "Outdoor wellness pavilions delivering accessible blood-pressure clinics, nutrition workshops, and senior home check-ins.",
      background: "Neighborhood seniors cited language barriers and clinic distance as key obstacles to routine seasonal checkups.",
      objective: "Deliver 1,000+ community preventative health consultations and 500 insulated seasonal wellness kits yearly.",
      activities: "Mobile nursing booths, volunteer blood donor triage, bilingual medicine navigation, and friendly elder buddy visits.",
      progressLabel: "Current Progress: 680 of 1,000 Screenings Completed",
      percent: 68,
      img: "images/campaign-health.jpg",
      link: "initiative-details.html?id=community-health-hubs",
    },
    {
      cat: "Youth Empowerment · All 28 Wards",
      title: "Youth Empowerment Fellowship",
      tagline: "Developing citywide student organizers with hands-on leadership training, civic literacy labs, and community action micro-grants.",
      background: "High-school and college volunteers wanted direct mentorship and structured roles shaping neighborhood decisions.",
      objective: "Graduate 200+ civic youth fellows guiding sustainability projects, homework clubs, and local town halls.",
      activities: "Monthly leadership summits, public speaking coaching, digital inclusion teaching, and ward micro-grant pitching.",
      progressLabel: "Current Progress: 180 of 200 Fellows Active",
      percent: 90,
      img: "images/about-showcase-main.jpg",
      link: "initiative-details.html?id=youth-empowerment",
    },
  ];

  const spotImg = document.getElementById("spotImg");
  const spotCategoryBadge = document.getElementById("spotCategoryBadge");
  const spotTitle = document.getElementById("spotTitle");
  const spotTagline = document.getElementById("spotTagline");
  const spotBackground = document.getElementById("spotBackground");
  const spotObjective = document.getElementById("spotObjective");
  const spotActivities = document.getElementById("spotActivities");
  const spotProgressLabel = document.getElementById("spotProgressLabel");
  const spotProgressPct = document.getElementById("spotProgressPct");
  const spotProgressFill = document.getElementById("spotProgressFill");
  const spotViewLink = document.getElementById("spotViewLink");
  const spotCounterLabel = document.getElementById("spotCounterLabel");
  const spotPrevBtn = document.getElementById("spotPrevBtn");
  const spotNextBtn = document.getElementById("spotNextBtn");
  const spotDotBtns = document.querySelectorAll(".spot-dot[data-spot-idx]");

  if (spotTitle && spotPrevBtn && spotNextBtn) {
    let spotIdx = 0;

    function renderSpotlight(idx) {
      spotIdx = (idx + spotlightStories.length) % spotlightStories.length;
      const item = spotlightStories[spotIdx];
      if (spotImg) {
        spotImg.src = item.img;
        spotImg.alt = item.title;
      }
      if (spotCategoryBadge) spotCategoryBadge.textContent = item.cat;
      spotTitle.textContent = item.title;
      if (spotTagline) spotTagline.textContent = item.tagline;
      if (spotBackground) spotBackground.textContent = item.background;
      if (spotObjective) spotObjective.textContent = item.objective;
      if (spotActivities) spotActivities.textContent = item.activities;
      if (spotProgressLabel) spotProgressLabel.textContent = item.progressLabel;
      if (spotProgressPct) spotProgressPct.textContent = `${item.percent}%`;
      if (spotProgressFill) spotProgressFill.style.width = `${item.percent}%`;
      if (spotViewLink) spotViewLink.href = item.link;
      if (spotCounterLabel) spotCounterLabel.textContent = `0${spotIdx + 1} / 0${spotlightStories.length}`;
      spotDotBtns.forEach((d, dIdx) => d.classList.toggle("active", dIdx === spotIdx));
    }

    spotPrevBtn.addEventListener("click", () => renderSpotlight(spotIdx - 1));
    spotNextBtn.addEventListener("click", () => renderSpotlight(spotIdx + 1));
    spotDotBtns.forEach((btn) => {
      btn.addEventListener("click", () => renderSpotlight(Number(btn.getAttribute("data-spot-idx") || 0)));
    });
  }

  // Initiative Details Page Hydrator (initiative-details.html)
  const initDetailTitle = document.getElementById("initDetailTitle");
  if (initDetailTitle) {
    const initiativesDatabase = {
      "every-child-education": {
        category: "Education & Learning",
        status: "Active Initiative",
        title: "Every Child Deserves Education",
        tagline: "Sustaining free neighborhood learning hubs, bilingual study backpacks, and evening mentoring across riverfront wards.",
        photo: "images/campaign-education.jpg",
        description: "Every Child Deserves Education connects local educators, university mentors, and families to turn community library corners into vibrant after-school academies—ensuring every young learner has books, digital tools, and patient guidance.",
        objectives: [
          "Serve 320 local students and families across three accessible library annexes.",
          "Equip youth workshops with laptops, bilingual textbooks, and art supplies.",
          "Host monthly parent-teacher roundtable assemblies on local educational grants.",
        ],
        activities: [
          { title: "Evening Homework Labs", desc: "Tue & Thu small-group tutoring led by volunteer retired teachers." },
          { title: "Study Backpack Drives", desc: "Stocking 450 term-ready learning kits ahead of school openings." },
          { title: "Youth Civic Fellowships", desc: "Plain-language workshops guiding students through local budgeting." },
          { title: "Weekend Reading Circles", desc: "Multilingual storybook mornings welcoming young children and elders." },
        ],
        targetText: "240 / 320 Families Reached",
        percent: 76,
        location: "Ward 7 & Ward 4 Library Annexes",
        community: "320 Families & Youth",
        coordinator: "Liam O'Connor · Education Lead",
        gallery: ["images/campaign-education.jpg", "images/hero-volunteers.jpg", "images/event-townhall.jpg"],
      },
      "urban-canopy-commons": {
        category: "Environmental Care",
        status: "Active Initiative",
        title: "Urban Canopy & Pocket Parks",
        tagline: "Transforming dormant gravel lots into cool shaded community parks, native tree walks, and rain gardens.",
        photo: "images/initiative-community.jpg",
        description: "Urban Canopy & Pocket Parks empowers block captains and families to replace paved heat-islands with cool shade trees, neighborhood flower beds, rain-harvesting barrels, and shared seating hubs.",
        objectives: [
          "Convert 14 dormant neighborhood corners into green pocket commons.",
          "Plant 500+ drought-resilient native shade trees along school walking paths.",
          "Install community rainwater storage hubs tended by ward garden clubs.",
        ],
        activities: [
          { title: "Sapling Planting Sprints", desc: "Weekend family planting days across Ward 4 and Ward 9 corridors." },
          { title: "Soil & Compost Labs", desc: "Turning household organic waste into dark garden compost." },
          { title: "Adopt-a-Tree Network", desc: "Pairing every young sapling with nearby block caretakers." },
          { title: "Clean River Walks", desc: "Monthly riverbank debris sweeps and wildlife stewardship counts." },
        ],
        targetText: "11 / 14 Commons Restored",
        percent: 79,
        location: "Ward 4 & Ward 9 Green Belt",
        community: "18 Neighborhood Blocks",
        coordinator: "Elena Rostova · Green Care Lead",
        gallery: ["images/initiative-community.jpg", "images/hero-greenery.jpg", "images/events-hero.jpg"],
      },
      "community-health-hubs": {
        category: "Public Health",
        status: "Active Initiative",
        title: "Preventative Health & Care Hubs",
        tagline: "Delivering neighborhood wellness tents, multilingual health guides, and senior doorstep safety visits.",
        photo: "images/campaign-health.jpg",
        description: "Preventative Health & Care Hubs removes distance and language barriers by stationing friendly preventative care booths, nurse educators, and seasonal hydration supplies directly inside neighborhood gathering plazas.",
        objectives: [
          "Deliver 1,000+ preventative blood pressure, wellness, and vision checks.",
          "Publish preventative wellness booklets across 5 local languages.",
          "Maintain weekly wellness buddy check-ins for isolated senior neighbors.",
        ],
        activities: [
          { title: "Pop-Up Wellness Screenings", desc: "Weekend nurses offering pressure & wellness checks in Ward 2." },
          { title: "Hydration & Care Kit Packaging", desc: "Assembling insulated flasks and thermal weather gear for outdoor workers." },
          { title: "Healthy Cooking Demos", desc: "Hands-on nutrition workshops utilizing rooftop garden harvests." },
          { title: "Elder Home Check-Ins", desc: "Trained volunteers delivering wellness boxes and friendly visits." },
        ],
        targetText: "680 / 1,000 Screenings",
        percent: 68,
        location: "Ward 2 & Ward 5 Plazas",
        community: "1,000+ Neighbors & Seniors",
        coordinator: "Maya Deshmukh · Health Outreach",
        gallery: ["images/campaign-health.jpg", "images/volunteer-hero.jpg", "images/hero-greenery.jpg"],
      },
      "neighbor-care-pantry": {
        category: "Social Welfare",
        status: "Active Initiative",
        title: "Rooftop Harvest & Legal Welfare",
        tagline: "Uniting community growers, delivery cyclists, and legal clinics to uplift working families.",
        photo: "images/hero-greenery.jpg",
        description: "Rooftop Harvest & Legal Welfare combines fresh, locally grown neighborhood produce deliveries with accessible pro-bono housing clinics—ensuring every resident enjoys dignified access to fresh food and civic support.",
        objectives: [
          "Distribute weekly harvest crates to 650 senior and working family homes.",
          "Provide free bi-weekly tenant advocacy and benefits navigation clinics.",
          "Eliminate delivery emissions using volunteer cargo bicycles and EV vans.",
        ],
        activities: [
          { title: "Rooftop Harvest Mornings", desc: "Volunteers harvesting fresh greens across 12 shared community roofs." },
          { title: "Doorstep Delivery Loops", desc: "Bicycle and EV delivery teams dropping weekly pantry boxes." },
          { title: "Tenant Rights Desk", desc: "Pro-bono attorneys guiding residents politely on housing protections." },
          { title: "Repair & Share Swap", desc: "Neighbor pantry table welcoming extra garden surpluses." },
        ],
        targetText: "546 / 650 Households",
        percent: 84,
        location: "Ward 8 · Eastside Hub",
        community: "650 Senior & Family Homes",
        coordinator: "Tariq Rahman · Welfare Desk",
        gallery: ["images/hero-greenery.jpg", "images/initiative-community.jpg", "images/hero-volunteers.jpg"],
      },
      "project-green-streets": {
        category: "Greener Neighborhoods",
        status: "Active Initiative",
        title: "Project Green Streets",
        tagline: "Sustained neighborhood care creating cleaner sidewalks, community-tended street planters, and zero-waste public corridors.",
        photo: "images/campaigns-hero.jpg",
        description: "Project Green Streets unites shopkeepers, parents, students, and weekend volunteers to care continuously for 18 shared transit corridors—replacing sidewalk clutter with lush cedar planters, shaded benches, and clean recycling pods.",
        objectives: [
          "Adopt 18 busy neighborhood street corridors under weekly volunteer block stewardship.",
          "Install 110 cedar pollinator planters and clean-stream waste separation stations.",
          "Engage neighborhood schools in monthly urban ecology & composting workshops.",
        ],
        activities: [
          { title: "Saturday Block Care Sweeps", desc: "Friendly 2-hour street cleanup and planter watering circles every weekend." },
          { title: "Pollinator Corner Planters", desc: "Hardy native perennials tended jointly by corner shop owners." },
          { title: "Transit Stop Cleanups", desc: "Keeping bus & light-rail shelters clean, bright, and welcoming." },
          { title: "Home Sorting Guides", desc: "Door-to-door biodegradable compost & clean recycling starter pouches." },
        ],
        targetText: "14 / 18 Street Corridors",
        percent: 78,
        location: "Ward 4 & Ward 8 Corridors",
        community: "1,400+ Daily Commuters & Families",
        coordinator: "Elena Rostova · Green Care Lead",
        gallery: ["images/campaigns-hero.jpg", "images/initiative-community.jpg", "images/hero-greenery.jpg"],
      },
      "youth-empowerment": {
        category: "Youth Empowerment",
        status: "Active Initiative",
        title: "Youth Empowerment Fellowship",
        tagline: "Equipping high-school and university changemakers with civic leadership coaching, public speaking, and ward action stipends.",
        photo: "images/about-showcase-main.jpg",
        description: "The Youth Empowerment Fellowship gives neighborhood students and young adults genuine co-leadership—training cohorts in collaborative organizing, community budget research, digital literacy mentoring, and youth-led environmental micro-grants.",
        objectives: [
          "Graduate 200+ civic youth fellows guiding projects across all 28 neighborhood wards.",
          "Award seed micro-grants for student-designed school & park improvements.",
          "Build intergenerational mentorship bridges pairing youth fellows with senior elders.",
        ],
        activities: [
          { title: "Monthly Leadership Labs", desc: "Practical training in facilitation, research, and project coordination." },
          { title: "Peer Homework Mentoring", desc: "High-school fellows guiding younger neighborhood learners at library annexes." },
          { title: "Intergenerational Tech Help", desc: "Pairing youth volunteers with seniors for phone & portal support." },
          { title: "District Action Showcase", desc: "Quarterly public showcase presenting youth-led ward achievements." },
        ],
        targetText: "180 / 200 Active Fellows",
        percent: 90,
        location: "Central Hall & All 28 Wards",
        community: "200+ Youth Leaders & Mentors",
        coordinator: "Liam O'Connor · Youth Fellowship Lead",
        gallery: ["images/about-showcase-main.jpg", "images/about-orbit-gathering.jpg", "images/campaign-education.jpg"],
      },
    };

    const params = new URLSearchParams(window.location.search);
    const id = params.get("id") || "every-child-education";
    const init = initiativesDatabase[id] || initiativesDatabase["every-child-education"];

    document.title = `${init.title} — CivicPulse Initiatives`;
    initDetailTitle.textContent = init.title;

    const setT = (i, v) => { const e = document.getElementById(i); if (e) e.textContent = v; };
    setT("initDetailBreadcrumb", init.title);
    setT("initDetailCategory", init.category);
    setT("initDetailStatus", init.status);
    setT("initDetailTagline", init.tagline);
    setT("initDetailDescription", init.description);
    setT("initDetailTargetText", init.targetText);
    setT("initDetailPercentText", `${init.percent}%`);
    setT("initDetailLocation", init.location);
    setT("initDetailCommunity", init.community);
    setT("initDetailCoordinator", init.coordinator);

    const photoEl = document.getElementById("initDetailPhoto");
    if (photoEl) { photoEl.src = init.photo; photoEl.alt = init.title; }
    const fillEl = document.getElementById("initDetailProgressFill");
    if (fillEl) fillEl.style.width = `${init.percent}%`;

    const objEl = document.getElementById("initDetailObjectives");
    if (objEl) {
      objEl.innerHTML = init.objectives
        .map(
          (item) => `
          <li>
            <span class="story-check-icon" aria-hidden="true"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><polyline points="20 6 9 17 4 12"/></svg></span>
            <span>${item}</span>
          </li>`
        )
        .join("");
    }

    const actEl = document.getElementById("initDetailActivities");
    if (actEl) {
      actEl.innerHTML = init.activities
        .map(
          (a) => `
          <div style="padding:16px 18px;border-radius:16px;background:var(--bg-surface);border:1px solid var(--border-hairline);">
            <strong style="display:block;font-size:0.96rem;color:var(--text-primary);">${a.title}</strong>
            <span style="display:block;font-size:0.84rem;color:var(--text-secondary);margin-top:4px;line-height:1.5;">${a.desc}</span>
          </div>`
        )
        .join("");
    }

    const galEl = document.getElementById("initDetailGallery");
    if (galEl) {
      galEl.innerHTML = init.gallery
        .map(
          (src) => `
          <div style="border-radius:16px;overflow:hidden;height:160px;border:1px solid var(--border-hairline);">
            <img src="${src}" alt="${init.title} field activity" style="width:100%;height:100%;object-fit:cover;" />
          </div>`
        )
        .join("");
    }

    const relGrid = document.getElementById("initRelatedGrid");
    if (relGrid) {
      relGrid.innerHTML = Object.keys(initiativesDatabase)
        .filter((k) => k !== id)
        .slice(0, 3)
        .map((k) => {
          const item = initiativesDatabase[k];
          return `
            <article class="story-mini-card">
              <div class="story-mini-media">
                <img src="${item.photo}" alt="${item.title}" />
                <span class="story-date-chip">${item.percent}% Progress</span>
              </div>
              <div class="story-mini-body">
                <span class="news-tag">${item.category}</span>
                <h3 class="news-title" style="font-size:1.18rem;">${item.title}</h3>
                <p style="font-size:0.86rem;color:var(--text-secondary);">${item.tagline}</p>
                <a href="initiative-details.html?id=${k}" class="campaign-action-link">Learn More &rarr;</a>
              </div>
            </article>`;
        })
        .join("");
    }

    const partForm = document.getElementById("initParticipateForm");
    const partSuccess = document.getElementById("initParticipateSuccess");
    const partMsg = document.getElementById("initParticipateSuccessMsg");
    const resetBtn = document.getElementById("initResetBtn");

    if (partForm && partSuccess) {
      partForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const n = (document.getElementById("initPartName")?.value || "").trim();
        const em = (document.getElementById("initPartEmail")?.value || "").trim();
        const r = document.getElementById("initPartRole")?.value || "Volunteer Time";
        if (!n || !em) {
          showToast("Please enter your name and email address.");
          return;
        }
        if (partMsg) partMsg.textContent = `Thank you, ${n}! Registered for "${init.title}" (${r}). Coordinator details sent to ${em}.`;
        partForm.style.display = "none";
        partSuccess.classList.add("is-visible");
        showToast(`Joined "${init.title}"!`);
      });

      if (resetBtn) {
        resetBtn.addEventListener("click", () => {
          partForm.reset();
          partSuccess.classList.remove("is-visible");
          partForm.style.display = "flex";
        });
      }
    }
  }

  /* ------------------------------------------------------------------------
     20. Homepage Hero Marigold "Latest" Switcher + Floating Side Icons Rail
     ------------------------------------------------------------------------ */
  const heroTickerItems = Array.from(document.querySelectorAll("[data-ticker-item]"));
  const heroTickerPrev = document.getElementById("heroTickerPrev");
  const heroTickerNext = document.getElementById("heroTickerNext");
  const heroLatestBar = document.getElementById("heroLatestBar");

  if (heroTickerItems.length && heroTickerPrev && heroTickerNext) {
    let tickerIdx = 0;
    let tickerPaused = false;
    const reducedTickerMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function highlightTicker(idx) {
      tickerIdx = idx;
      heroTickerItems.forEach((item, i) => {
        item.classList.toggle("is-active", i === idx);
      });
    }

    heroTickerPrev.addEventListener("click", () => {
      tickerPaused = true;
      highlightTicker((tickerIdx - 1 + heroTickerItems.length) % heroTickerItems.length);
    });

    heroTickerNext.addEventListener("click", () => {
      tickerPaused = true;
      highlightTicker((tickerIdx + 1) % heroTickerItems.length);
    });

    if (heroLatestBar) {
      heroLatestBar.addEventListener("mouseenter", () => { tickerPaused = true; });
      heroLatestBar.addEventListener("mouseleave", () => { tickerPaused = false; });
    }

    if (!reducedTickerMotion) {
      setInterval(() => {
        if (!tickerPaused) {
          highlightTicker((tickerIdx + 1) % heroTickerItems.length);
        }
      }, 4200);
    }
  }

  // Scroll-Spy Active Highlight for Floating Side Icons Rail
  const sideRailBtns = Array.from(document.querySelectorAll(".side-rail-btn[data-rail-target]"));
  if (sideRailBtns.length) {
    const sections = sideRailBtns
      .map((btn) => document.getElementById(btn.getAttribute("data-rail-target")))
      .filter(Boolean);

    function updateRailActive() {
      const scrollY = window.scrollY + 240;
      let currentId = sections[0]?.id || "home";
      sections.forEach((sec) => {
        if (scrollY >= sec.offsetTop) currentId = sec.id;
      });
      sideRailBtns.forEach((btn) => {
        btn.classList.toggle("active", btn.getAttribute("data-rail-target") === currentId);
      });
    }

    window.addEventListener("scroll", updateRailActive, { passive: true });
    updateRailActive();
  }

  /* ------------------------------------------------------------------------
     21. Animated Polaroid Card Decks (Home & About — 2s Pop-Up & Move-Back)
     ------------------------------------------------------------------------ */
  const polaroidDecks = document.querySelectorAll(".hero-polaroid-deck");
  const reducedDeckMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  polaroidDecks.forEach((deck) => {
    const deckCards = Array.from(deck.querySelectorAll(".hero-deck-card"));
    if (deckCards.length < 3) return;

    let frontIdx = 0;
    let deckPaused = false;
    let deckAnimating = false;

    function applyDeckStates(activeIdx, leavingIdx = -1) {
      const total = deckCards.length;
      const nextIdx = (activeIdx + 1) % total;
      const backIdx = (activeIdx + 2) % total;

      deckCards.forEach((card, i) => {
        card.classList.remove("is-front", "is-next", "is-back", "is-rest", "is-moving-back");
        if (i === leavingIdx) {
          card.classList.add("is-moving-back");
        } else if (i === activeIdx) {
          card.classList.add("is-front");
        } else if (i === nextIdx) {
          card.classList.add("is-next");
        } else if (i === backIdx) {
          card.classList.add("is-back");
        } else {
          card.classList.add("is-rest");
        }
      });
    }

    function advanceDeck() {
      if (deckAnimating) return;
      deckAnimating = true;
      const outgoingIdx = frontIdx;
      frontIdx = (frontIdx + 1) % deckCards.length;

      applyDeckStates(frontIdx, outgoingIdx);

      setTimeout(() => {
        applyDeckStates(frontIdx);
        deckAnimating = false;
      }, 320);
    }

    deck.addEventListener("mouseenter", () => { deckPaused = true; });
    deck.addEventListener("mouseleave", () => { deckPaused = false; });
    deck.addEventListener("click", () => { advanceDeck(); });

    if (!reducedDeckMotion) {
      setInterval(() => {
        if (!deckPaused) advanceDeck();
      }, 2000);
    }
  });

  /* ------------------------------------------------------------------------
     22. Scroll-Triggered Metrics Count-Up (#impact & #about-impact)
     ------------------------------------------------------------------------ */
  function animateCounterValue(el) {
    if (el.dataset.counted === "1") return;
    el.dataset.counted = "1";
    const target = parseFloat(el.getAttribute("data-count") || "0");
    const decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
    const suffix = el.getAttribute("data-suffix") || "";
    const duration = 1350;
    const startTime = performance.now();

    function formatValue(val) {
      if (decimals > 0) {
        return val.toFixed(decimals) + suffix;
      }
      return Math.round(val).toLocaleString("en-US") + suffix;
    }

    function step(now) {
      const elapsed = now - startTime;
      const t = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = formatValue(target * eased);
      if (t < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = formatValue(target);
      }
    }

    requestAnimationFrame(step);
  }

  const scrollCounterEls = document.querySelectorAll("[data-count]");
  if (scrollCounterEls.length > 0) {
    if ("IntersectionObserver" in window) {
      const counterObserver = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              animateCounterValue(entry.target);
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.25 }
      );
      scrollCounterEls.forEach((el) => counterObserver.observe(el));
    } else {
      scrollCounterEls.forEach(animateCounterValue);
    }
  }

  /* ------------------------------------------------------------------------
     23. About Page Mission & Vision Unified Split-to-Full Image Frame
     ------------------------------------------------------------------------ */
  const mvExpandFrame = document.getElementById("mvExpandFrame");
  const mvSceneBtns = document.querySelectorAll("[data-mv-src]");
  const mvImgA = document.getElementById("mvUnifiedImgA");
  const mvImgB = document.getElementById("mvUnifiedImgB");

  if (mvExpandFrame) {
    const toggleExpand = () => {
      const next = mvExpandFrame.classList.toggle("is-expanded");
      mvExpandFrame.setAttribute("aria-pressed", String(next));
    };
    mvExpandFrame.addEventListener("click", toggleExpand);
    mvExpandFrame.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggleExpand();
      }
    });
  }

  if (mvSceneBtns.length && mvImgA && mvImgB) {
    mvSceneBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const src = btn.getAttribute("data-mv-src");
        mvImgA.src = src;
        mvImgB.src = src;
        mvSceneBtns.forEach((b) => b.classList.toggle("active", b === btn));
        if (mvExpandFrame) {
          mvExpandFrame.classList.add("is-expanded");
          mvExpandFrame.setAttribute("aria-pressed", "true");
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     24. News & Dispatches Page Reader + Deep-Link Hydration
     ------------------------------------------------------------------------ */
  const dispatchData = {
    "east-corridor-petition": {
      category: "Campaign Milestone",
      date: "Dec 10, 2026",
      author: "By Ward 4 Field Desk",
      img: "images/campaign-transit.jpg",
      title: "East Corridor Petition Crosses 15,000 Verified Signatures",
      lead: "Over the past six weeks, 420 CivicPulse volunteers knocked on 22,000 doors and hosted nine transit pop-ups across Ward 4. With 15,600 verified resident signatures submitted ahead of schedule, the Municipal Transit Committee has scheduled a formal public hearing for January 24.",
      detail: "Coordinated route assignments inside the CivicPulse Admin Console ensured zero duplicated blocks and verified ADA curb-cut feedback alongside commuter polling. Volunteers can join the final pre-hearing neighborhood briefing next Thursday evening."
    },
    "ward-checkins": {
      category: "Platform Release",
      date: "Dec 04, 2026",
      author: "By CivicPulse Engineering & Operations",
      img: "images/event-townhall.jpg",
      title: "Real-Time Ward Check-Ins Launch in Admin Console",
      lead: "Our latest CivicPulse update introduces ward-level readiness heatmaps, automated volunteer shift reminders, and one-tap check-in QR badges for public assemblies.",
      detail: "Campaign leads across 28 wards helped shape the offline-resilient check-in flow so volunteers arriving at busy town halls or park cleanups log verified service hours within seconds."
    },
    "literacy-hubs": {
      category: "Community Grant",
      date: "Nov 27, 2026",
      author: "By Youth & Education Coalition",
      img: "images/hero-greenery.jpg",
      title: "Three New Neighborhood Literacy Hubs Open Next Month",
      lead: "CivicPulse's Community Initiatives fund has awarded equipment and curriculum grants to three neighborhood hubs in Ward 7 and Ward 9 for youth fellowships and budget workshops.",
      detail: "Each library kiosk offers printed and digital municipal budget guides translated into nine neighborhood languages alongside weekly drop-in mentoring hours led by alumni fellows."
    },
    "urban-harvest": {
      category: "Community Stories",
      date: "Nov 19, 2026",
      author: "By Mutual Aid & Food Security Desk",
      img: "images/initiative-community.jpg",
      title: "Urban Harvest Delivers 1,200 Produce Crates to Seniors",
      lead: "Twelve community-managed rooftop gardens completed their autumn harvest cycle, partnering with volunteer drivers to deliver fresh greens to senior residences across four wards.",
      detail: "Weekend planting and packing shifts remain open through winter cold-frame preparation. Families can reserve an hour shift directly through the Volunteer Registration portal."
    },
    "org-volunteer-charter": {
      category: "Organization News",
      date: "Nov 12, 2026",
      author: "By CivicPulse Governance Board",
      img: "images/about-showcase-main.jpg",
      title: "CivicPulse Publishes 2027 Community Access & Safety Charter",
      lead: "Updated accessibility standards ensure ASL interpretation, multilingual print handouts, and transit stipends across all public forums and training rooms.",
      detail: "Crafted alongside 45 neighborhood representatives, the charter establishes baseline safety gear, shade stations at summer cleanups, and transparent incident reporting across every active campaign."
    },
    "winter-assembly-recap": {
      category: "Community Events",
      date: "Nov 04, 2026",
      author: "By Metro Assemblies Desk",
      img: "images/events-hero.jpg",
      title: "510 Residents Pack Municipal Hall for Open Budget Dialogue",
      lead: "Neighborhood delegates reviewed spring park restoration proposals and locked in 140 new weekend steward sign-ups in a packed open civic session.",
      detail: "Every citizen testimony from the open floor Q&A has been indexed into the Municipal Charter packet ahead of next quarter's participatory budget round."
    }
  };

  const spotlightTitle = document.getElementById("spotlightTitle");
  if (spotlightTitle) {
    const spotlightImg = document.getElementById("spotlightImg");
    const spotlightCategory = document.getElementById("spotlightCategory");
    const spotlightDate = document.getElementById("spotlightDate");
    const spotlightAuthor = document.getElementById("spotlightAuthor");
    const spotlightLead = document.getElementById("spotlightLead");
    const spotlightDetail = document.getElementById("spotlightDetail");
    const spotlightExpandedCopy = document.getElementById("spotlightExpandedCopy");
    const readFullDispatchBtn = document.getElementById("readFullDispatchBtn");
    const readFullDispatchLabel = document.getElementById("readFullDispatchLabel");
    const feedRows = document.querySelectorAll(".news-feed-row");
    const newsFilterBtns = document.querySelectorAll("[data-news-filter]");

    function setExpandedState(open) {
      if (!spotlightExpandedCopy) return;
      spotlightExpandedCopy.classList.toggle("is-open", open);
      if (readFullDispatchLabel) {
        readFullDispatchLabel.textContent = open ? "Collapse Story" : "Read Full Story";
      }
    }

    if (readFullDispatchBtn && spotlightExpandedCopy) {
      readFullDispatchBtn.addEventListener("click", () => {
        setExpandedState(!spotlightExpandedCopy.classList.contains("is-open"));
      });
    }

    function renderDispatch(slug, scrollToReader = false) {
      const item = dispatchData[slug] || dispatchData["east-corridor-petition"];
      if (!item) return;
      if (spotlightImg) {
        spotlightImg.src = item.img;
        spotlightImg.alt = item.title;
      }
      if (spotlightCategory) spotlightCategory.textContent = item.category;
      if (spotlightDate) spotlightDate.textContent = item.date;
      if (spotlightAuthor) spotlightAuthor.textContent = item.author;
      spotlightTitle.textContent = item.title;
      if (spotlightLead) spotlightLead.textContent = item.lead;
      if (spotlightDetail) spotlightDetail.textContent = item.detail;

      feedRows.forEach((row) => {
        row.classList.toggle("is-selected", row.getAttribute("data-dispatch-id") === slug);
      });

      if (scrollToReader) {
        setExpandedState(true);
        const readerSec = document.getElementById("dispatch-reader");
        if (readerSec) readerSec.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }

    const params = new URLSearchParams(window.location.search);
    const initialSlug = params.get("dispatch");
    if (initialSlug && dispatchData[initialSlug]) {
      renderDispatch(initialSlug, true);
    }

    document.querySelectorAll("[data-select-dispatch]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const slug = btn.getAttribute("data-select-dispatch");
        renderDispatch(slug, true);
      });
    });

    newsFilterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const cat = btn.getAttribute("data-news-filter");
        newsFilterBtns.forEach((b) => b.classList.toggle("active", b === btn));
        document.querySelectorAll("[data-hero-news-filter]").forEach((chip) => {
          chip.classList.toggle("is-active", chip.getAttribute("data-hero-news-filter") === cat);
        });
        feedRows.forEach((row) => {
          const match = cat === "all" || row.getAttribute("data-news-category") === cat;
          row.style.display = match ? "" : "none";
        });
      });
    });

    // News Stage Hero Search + Quick Filter Chips
    const newsHeroSearchForm = document.getElementById("newsHeroSearchForm");
    const newsHeroSearchInput = document.getElementById("newsHeroSearchInput");

    document.querySelectorAll("[data-hero-news-filter]").forEach((chip) => {
      chip.addEventListener("click", () => {
        const chosen = chip.getAttribute("data-hero-news-filter");
        const targetBtn = Array.from(newsFilterBtns).find((b) => b.getAttribute("data-news-filter") === chosen);
        if (targetBtn) targetBtn.click();
        const updatesSec = document.getElementById("latest-updates");
        if (updatesSec) updatesSec.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });

    if (newsHeroSearchForm && newsHeroSearchInput) {
      newsHeroSearchForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const q = newsHeroSearchInput.value.trim().toLowerCase();
        let shown = 0;
        feedRows.forEach((row) => {
          const match = !q || row.textContent.toLowerCase().includes(q);
          row.style.display = match ? "" : "none";
          if (match) shown += 1;
        });
        const updatesSec = document.getElementById("latest-updates");
        if (updatesSec) updatesSec.scrollIntoView({ behavior: "smooth", block: "start" });
        showToast(q ? `Showing ${shown} dispatch match(es) for "${newsHeroSearchInput.value.trim()}".` : "Showing all CivicPulse news dispatches.");
      });
    }

    const playPodcastBtns = [document.getElementById("openNewsPodcastBtn"), document.getElementById("playPodcastEp42")];
    playPodcastBtns.forEach((btn) => {
      if (!btn) return;
      btn.addEventListener("click", () => {
        showToast("Streaming Podcast Ep. 42: Voices from Ward 14 — audio transcript highlighted in In Focus.");
        const inFocus = document.getElementById("news-infocus");
        if (inFocus) inFocus.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });

    // Chronological Expandable Timeline
    document.querySelectorAll(".news-chrono-trigger").forEach((trigger) => {
      trigger.addEventListener("click", () => {
        const item = trigger.closest(".news-chrono-item");
        if (!item) return;
        const isOpen = item.classList.toggle("is-open");
        trigger.setAttribute("aria-expanded", String(isOpen));
        const sym = trigger.querySelector(".news-chrono-plus");
        if (sym) sym.textContent = isOpen ? "−" : "+";
      });
    });

    // Press & Media Kit Download Trigger
    const triggerMediaKitDownload = () => {
      const content = [
        "CIVICPULSE PRESS & MEDIA KIT (2026 EDITION)",
        "==========================================",
        "Platform: CivicPulse - Campaign Management & Volunteer Coordination Platform",
        "Media Contact: press@civicpulse.org | +1 (555) 234-8910",
        "Office: 240 Civic Commons Way, Suite 4B",
        "",
        "KEY HIGHLIGHTS:",
        "- 28 Civic Wards Connected",
        "- 1,240+ Active Neighborhood Volunteers",
        "- 15,600+ Verified East Corridor Transit Signatures",
        "- Non-partisan community transparency ledger verified weekly.",
      ].join("\n");
      const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "CivicPulse-Media-Kit-2026.txt";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast("Downloaded CivicPulse-Media-Kit-2026.txt press package.");
    };

    const downloadMediaKitBtn = document.getElementById("downloadMediaKitBtn");
    const openPressAssetsBtn = document.getElementById("openPressAssetsBtn");
    if (downloadMediaKitBtn) downloadMediaKitBtn.addEventListener("click", triggerMediaKitDownload);
    if (openPressAssetsBtn) openPressAssetsBtn.addEventListener("click", triggerMediaKitDownload);

    // Stay Connected Section Newsletter Form
    const newsroomSubscribeForm = document.getElementById("newsroomSubscribeForm");
    if (newsroomSubscribeForm) {
      newsroomSubscribeForm.addEventListener("submit", (e) => {
        e.preventDefault();
        newsroomSubscribeForm.reset();
        showToast("Subscribed! You will receive the CivicPulse Bulletin every Friday.");
      });
    }
  }

  // News Details Page Dynamic Hydrator (news-details.html)
  const newsDetailTitle = document.getElementById("newsDetailTitle");
  if (newsDetailTitle) {
    const newsExtendedMeta = {
      "east-corridor-petition": {
        sector: "Public Transit & Petitions",
        actionHref: "campaign-details.html?id=clean-transit-corridor",
        actionLabel: "View Transit Campaign",
        quote: "“Neighbors stepped onto porches ready to talk about safer school crossings and reliable electric shuttle timing.” — Maya Deshmukh, Ward Coordinator",
        highlights: [
          "15,600+ verified resident signatures gathered across 28 neighborhood wards.",
          "22,000 doorstep conversations documented by 420 weekend volunteer canvassers.",
          "Formal Municipal Transit Committee public hearing set for January 24, 2027.",
        ],
      },
      "ward-checkins": {
        sector: "Civic Platform & Coordination",
        actionHref: "volunteer.html#volunteer-registration",
        actionLabel: "Join Volunteer Dispatch",
        quote: "“One-tap check-in badges eliminated Sunday sign-in bottlenecks so crews head straight onto neighborhood routes.” — Liam O'Connor, Ward 7 Lead",
        highlights: [
          "Live readiness visibility across all 28 municipal community hubs.",
          "Automated accessible shuttle and weather schedule updates sent to RSVPs.",
          "Instant verified community service hours recorded upon arrival.",
        ],
      },
      "literacy-hubs": {
        sector: "Youth & Education Initiatives",
        actionHref: "initiative-details.html?id=every-child-education",
        actionLabel: "Explore Education Initiative",
        quote: "“Having patient mentors two blocks from home helps students treat civic literacy as an everyday conversation.” — Priya Nair, Youth Volunteer",
        highlights: [
          "Three new neighborhood study corners opening inside Ward 7 & 9 libraries.",
          "Municipal charter & budget guides translated across nine spoken languages.",
          "450 term-ready learning kits prepared by volunteer library teams.",
        ],
      },
      "urban-harvest": {
        sector: "Mutual Aid & Public Welfare",
        actionHref: "initiative-details.html?id=neighbor-care-pantry",
        actionLabel: "Explore Harvest Initiative",
        quote: "“Fresh rooftop harvests remind isolated elders that an entire neighborhood cares about their table.” — Tariq Rahman, Hub Lead",
        highlights: [
          "1,200 seasonal vegetable crates grown across 12 community rooftop beds.",
          "Zero-emission cargo bicycle and EV routes delivering to four senior wards.",
          "Bi-weekly tenant rights and family assistance tables bundled at hubs.",
        ],
      },
      "org-volunteer-charter": {
        sector: "Governance & Accessibility",
        actionHref: "about.html#core-values",
        actionLabel: "Read Our Core Values",
        quote: "“Accessibility is not an afterthought—when sign language and translated ballots appear first, everyone speaks freely.” — Elena Rostova, Ward 9",
        highlights: [
          "Full ASL interpretation and live open captioning pledged across town halls.",
          "Complimentary shaded hydration bays and work gear guaranteed at all drives.",
          "Public incident transparency and open charter standards renewed annually.",
        ],
      },
      "winter-assembly-recap": {
        sector: "Public Town Halls & Budgets",
        actionHref: "events.html",
        actionLabel: "Browse Upcoming Assemblies",
        quote: "“Walking into an open floor dialogue where residents hold the microphone builds real civic confidence.” — Sofia Lindqvist, Resident",
        highlights: [
          "510 neighborhood delegates convened across open budget breakout tables.",
          "140 new block captains onboarded onto spring urban canopy brigades.",
          "All resident proposals published inside next quarter's charter packet.",
        ],
      },
    };

    const params = new URLSearchParams(window.location.search);
    const id = params.get("id") || params.get("dispatch") || "east-corridor-petition";
    const story = dispatchData[id] || dispatchData["east-corridor-petition"];
    const meta = newsExtendedMeta[id] || newsExtendedMeta["east-corridor-petition"];

    document.title = `${story.title} — CivicPulse Newsroom`;
    newsDetailTitle.textContent = story.title;

    const setNewsTxt = (elId, val) => {
      const el = document.getElementById(elId);
      if (el) el.textContent = val;
    };

    setNewsTxt("newsDetailBreadcrumb", story.title);
    setNewsTxt("newsDetailCategory", story.category);
    setNewsTxt("newsDetailDate", story.date);
    setNewsTxt("newsDetailAuthor", `${story.author} · CivicPulse Editorial Desk`);
    setNewsTxt("newsDetailLead", story.lead);
    setNewsTxt("newsDetailBody", story.detail);
    setNewsTxt("newsDetailQuote", meta.quote);
    setNewsTxt("newsDetailMetaAuthor", story.author.replace(/^By\s+/i, ""));
    setNewsTxt("newsDetailMetaDate", story.date);
    setNewsTxt("newsDetailMetaSector", meta.sector);

    const detailPhoto = document.getElementById("newsDetailPhoto");
    if (detailPhoto) {
      detailPhoto.src = story.img;
      detailPhoto.alt = story.title;
    }

    const actionLink = document.getElementById("newsDetailActionPrimary");
    if (actionLink) {
      actionLink.href = meta.actionHref;
      const spanLbl = actionLink.querySelector("span");
      if (spanLbl) spanLbl.textContent = meta.actionLabel;
    }

    const kpList = document.getElementById("newsDetailKeyPoints");
    if (kpList && meta.highlights) {
      kpList.innerHTML = meta.highlights
        .map(
          (pt) => `
          <li>
            <span class="story-check-icon" aria-hidden="true"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><polyline points="20 6 9 17 4 12"/></svg></span>
            <span>${pt}</span>
          </li>`
        )
        .join("");
    }

    const metricsGrid = document.getElementById("newsDetailMetricsGrid");
    if (metricsGrid) {
      const dispatchMetricSets = {
        "east-corridor-petition": [
          { tag: "SIGNATURES VERIFIED", val: "15,600+", desc: "Validated resident signatures handed to the Municipal Transit Committee." },
          { tag: "VOLUNTEER CANVASSERS", val: "420 Stewards", desc: "Neighborhood volunteers knocking on 22,000 household doors across Ward 4." },
          { tag: "PUBLIC HEARING SET", val: "24 Jan 2027", desc: "Open community docket confirmed inside Municipal Auditorium." },
        ],
        "ward-checkins": [
          { tag: "ACTIVE CIVIC HUBS", val: "28 Wards", desc: "Synchronized live readiness boards spanning every municipal ward." },
          { tag: "AVERAGE CHECK-IN", val: "4 Seconds", desc: "Fast QR volunteer badge scanning eliminating arrival bottlenecks." },
          { tag: "HOURS VERIFIED", val: "18,400+", desc: "Automated civic service hours logged cleanly across winter drives." },
        ],
        "literacy-hubs": [
          { tag: "NEW LIBRARY ANNEXES", val: "3 Ward Hubs", desc: "Evening reading and homework mentorship spaces across Wards 7 & 9." },
          { tag: "TRANSLATED LANGUAGES", val: "9 Dialects", desc: "Plain-language municipal budget handbooks printed for whole families." },
          { tag: "STUDENTS ENROLLED", val: "320+ Youth", desc: "Paired beside retired teachers and university civic fellows." },
        ],
        "urban-harvest": [
          { tag: "PRODUCE DISTRIBUTED", val: "1,200 Crates", desc: "Fresh greens and herbs grown cleanly across 12 civic rooftops." },
          { tag: "SENIOR RESIDENCES", val: "4 Ward Hubs", desc: "Doorstep volunteer cargo bikes serving homebound elders weekly." },
          { tag: "ZERO-EMISSION DROPS", val: "100% EV & Bike", desc: "Delivered via community electric vans and cargo bicycles." },
        ],
        "org-volunteer-charter": [
          { tag: "LANGUAGE ACCESS", val: "100% Bilingual", desc: "Dedicated ASL captioning and community interpreters at assemblies." },
          { tag: "TRANSIT STIPENDS", val: "All Volunteers", desc: "Complimentary light-rail cards and refreshments provided at shifts." },
          { tag: "WARD SIGN-OFF", val: "45 Leads", desc: "Co-authored directly by elected ward organizers across the city." },
        ],
        "winter-assembly-recap": [
          { tag: "RESIDENTS ATTENDING", val: "510 Citizens", desc: "Packed Municipal Hall floor participating in open civic debate." },
          { tag: "NEW STEWARDS SIGNED", val: "140 Leads", desc: "Joined neighborhood tree planting and safe street working groups." },
          { tag: "BUDGET PROPOSALS", val: "18 Tracked", desc: "Resident recommendations published cleanly onto next quarter's docket." },
        ],
      };
      const cards = dispatchMetricSets[id] || dispatchMetricSets["east-corridor-petition"];
      metricsGrid.innerHTML = cards
        .map(
          (c) => `
          <article class="detail-schedule-card">
            <span class="day-step-zone">${c.tag}</span>
            <h3>${c.val}</h3>
            <p>${c.desc}</p>
          </article>`
        )
        .join("");
    }

    const newsGalleryEl = document.getElementById("newsDetailGallery");
    if (newsGalleryEl) {
      const photos = [
        { img: story.img, cap: story.title },
        { img: "images/hero-together.jpg", cap: "Neighbors uniting across open ward assemblies" },
        { img: "images/initiatives-hero.jpg", cap: "Shared weekend collaboration and stewardship" },
      ];
      newsGalleryEl.innerHTML = photos
        .map(
          (p) => `
          <div style="border-radius:18px;overflow:hidden;border:1px solid var(--border-hairline);background:var(--bg-surface);">
            <img src="${p.img}" alt="${p.cap}" style="width:100%;height:190px;object-fit:cover;display:block;" />
            <p style="padding:12px 14px;font-size:0.84rem;color:var(--text-secondary);margin:0;">${p.cap}</p>
          </div>`
        )
        .join("");
    }

    const newsCommentForm = document.getElementById("newsCommentForm");
    const newsCommentList = document.getElementById("newsCommentList");
    if (newsCommentForm && newsCommentList) {
      newsCommentForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const cName = (document.getElementById("newsCommentName")?.value || "Neighbor").trim();
        const cWard = (document.getElementById("newsCommentWard")?.value || "CivicPulse Reader").trim();
        const cBody = (document.getElementById("newsCommentBody")?.value || "").trim();
        if (!cBody) return;
        const row = document.createElement("div");
        row.className = "press-doc-row";
        row.innerHTML = `
          <div>
            <span class="press-doc-type">${cWard.toUpperCase()} &middot; JUST NOW</span>
            <h3>&ldquo;${cBody.replace(/</g, "&lt;")}&rdquo;</h3>
            <p>Posted by ${cName.replace(/</g, "&lt;")}</p>
          </div>`;
        newsCommentList.prepend(row);
        newsCommentForm.reset();
        showToast("Your community note has been posted below the dispatch.");
      });
    }

    const relNewsGrid = document.getElementById("newsRelatedGrid");
    if (relNewsGrid) {
      relNewsGrid.innerHTML = Object.keys(dispatchData)
        .filter((k) => k !== id)
        .slice(0, 3)
        .map((k) => {
          const item = dispatchData[k];
          return `
            <article class="story-mini-card">
              <div class="story-mini-media">
                <img src="${item.img}" alt="${item.title}" />
                <span class="story-date-chip">${item.date}</span>
              </div>
              <div class="story-mini-body">
                <span class="news-tag">${item.category}</span>
                <h3 class="news-title" style="font-size:1.18rem;">${item.title}</h3>
                <p style="font-size:0.86rem;color:var(--text-secondary);">${item.lead.slice(0, 96)}...</p>
                <a href="news-details.html?id=${k}" class="campaign-action-link">Read More &rarr;</a>
              </div>
            </article>`;
        })
        .join("");
    }

    const copyBtn = document.getElementById("copyDispatchLinkBtn");
    if (copyBtn) {
      copyBtn.addEventListener("click", () => {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(window.location.href).catch(() => {});
        }
        showToast("Copied story link to clipboard.");
      });
    }
  }

  /* ------------------------------------------------------------------------
     25. Footer Trust & Support Policy Drawer Handler
     ------------------------------------------------------------------------ */
  const policyBtns = document.querySelectorAll("[data-open-policy]");
  if (policyBtns.length > 0) {
    const policyMap = {
      privacy: {
        title: "CivicPulse Privacy Commitment",
        body: "We collect only the essential contact and ward preference details needed to coordinate volunteer shifts, campaign petitions, and community event RSVPs. Resident records are never sold or shared with third-party advertisers."
      },
      terms: {
        title: "Terms & Community Guidelines",
        body: "CivicPulse is a non-partisan community mobilization platform. All participants agree to uphold respectful neighborhood dialogue, accurate shift logging, and inclusive accessibility standards across every ward event."
      }
    };

    function ensurePolicyModal() {
      let existing = document.getElementById("policyModal");
      if (existing) return existing;
      existing = document.createElement("div");
      existing.className = "modal-backdrop";
      existing.id = "policyModal";
      existing.setAttribute("role", "dialog");
      existing.setAttribute("aria-modal", "true");
      existing.innerHTML = `
        <div class="modal-card">
          <button type="button" class="modal-close" aria-label="Close policy dialog">&times;</button>
          <span class="eyebrow"><span class="eyebrow-dot"></span> Support &amp; Trust</span>
          <h3 class="modal-title" id="policyModalTitle" style="margin-top:12px;"></h3>
          <p class="modal-sub" id="policyModalBody" style="margin-top:10px;line-height:1.68;"></p>
        </div>
      `;
      document.body.appendChild(existing);
      existing.querySelector(".modal-close").addEventListener("click", () => {
        existing.classList.remove("is-open");
      });
      existing.addEventListener("click", (e) => {
        if (e.target === existing) existing.classList.remove("is-open");
      });
      return existing;
    }

    policyBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-open-policy");
        const entry = policyMap[key];
        if (!entry) return;
        const modal = ensurePolicyModal();
        modal.querySelector("#policyModalTitle").textContent = entry.title;
        modal.querySelector("#policyModalBody").textContent = entry.body;
        modal.classList.add("is-open");
      });
    });
  }

  /* ------------------------------------------------------------------------
     26. Campaigns Hero Overview Button & Staggered Wave Ribbon Arrows
     ------------------------------------------------------------------------ */
  const openCampaignOverview = document.getElementById("openCampaignOverview");
  if (openCampaignOverview) {
    openCampaignOverview.addEventListener("click", () => {
      const target = document.getElementById("collective-hands") || document.getElementById("featured-campaign");
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
        showToast("Viewing CivicPulse Collective Impact & Campaign Overview.");
      }
    });
  }

  const staggeredPrev = document.getElementById("staggeredPrevBtn");
  const staggeredNext = document.getElementById("staggeredNextBtn");
  const campaignsRibbonGrid = document.getElementById("campaignsGrid");
  if (campaignsRibbonGrid && (staggeredPrev || staggeredNext)) {
    const cycleRibbon = (dir) => {
      const cards = Array.from(campaignsRibbonGrid.children).filter((el) => !el.classList.contains("is-hidden"));
      if (cards.length < 2) return;
      if (dir > 0) {
        campaignsRibbonGrid.appendChild(cards[0]);
      } else {
        campaignsRibbonGrid.insertBefore(cards[cards.length - 1], cards[0]);
      }
    };
    if (staggeredPrev) staggeredPrev.addEventListener("click", () => cycleRibbon(-1));
    if (staggeredNext) staggeredNext.addEventListener("click", () => cycleRibbon(1));
  }

  /* ------------------------------------------------------------------------
     27. Volunteer Page Purpose Tabs & Team Lineup Highlighter
     ------------------------------------------------------------------------ */
  const volPillarTabs = document.querySelectorAll("[data-vol-tab]");
  const volPillarCopy = document.getElementById("volPillarCopy");
  if (volPillarTabs.length && volPillarCopy) {
    const pillarCopyMap = {
      mission: "Our mission is to connect everyday citizens into welcoming ward teams with clear shift coordination, safety briefings, and transparent measurable civic progress.",
      vision: "Our vision is thriving, inclusive neighborhoods across all 28 district wards where every voice has an approachable pathway to meaningful public leadership.",
      support: "Our coordination desk equips every registered volunteer with zero-fee orientation kits, bilingual resources, and automatically verified service certificates."
    };
    volPillarTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const key = tab.getAttribute("data-vol-tab");
        volPillarTabs.forEach((t) => t.classList.toggle("active", t === tab));
        if (pillarCopyMap[key]) volPillarCopy.textContent = pillarCopyMap[key];
      });
    });
  }

  const volTeamMembers = document.querySelectorAll("#volTeamLineup .vol-team-member");
  if (volTeamMembers.length) {
    volTeamMembers.forEach((member) => {
      const activateMember = () => {
        volTeamMembers.forEach((m) => m.classList.toggle("is-active", m === member));
      };
      member.addEventListener("click", activateMember);
      member.addEventListener("mouseenter", activateMember);
    });
  }

  /* ------------------------------------------------------------------------
     28. Volunteer Hero Quick Shift Pledge Card & Finder Bar Pre-Fill
     ------------------------------------------------------------------------ */
  const heroVolHrsBtns = document.querySelectorAll("[data-vol-hrs]");
  const heroQuickPledgeBtn = document.getElementById("heroQuickPledgeBtn");
  const heroFinderTabs = document.querySelectorAll("[data-hero-track]");
  const volHeroFinderBtn = document.getElementById("volHeroFinderBtn");

  if (heroVolHrsBtns.length) {
    heroVolHrsBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        heroVolHrsBtns.forEach((b) => b.classList.toggle("is-selected", b === btn));
      });
    });
  }

  if (heroFinderTabs.length) {
    heroFinderTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        heroFinderTabs.forEach((t) => t.classList.toggle("is-active", t === tab));
      });
    });
  }

  function jumpToVolRegWithContext(causeVal, wardVal, availVal) {
    const regSec = document.getElementById("volunteer-registration");
    const locInput = document.getElementById("volLocation");
    const availSelect = document.getElementById("volAvailability");
    if (locInput && wardVal) locInput.value = wardVal;
    if (availSelect && availVal) {
      Array.from(availSelect.options).forEach((opt) => {
        if (opt.value === availVal) availSelect.value = availVal;
      });
    }
    if (causeVal) {
      document.querySelectorAll('#volInterestGroup input[type="checkbox"]').forEach((cb) => {
        cb.checked = cb.value === causeVal;
      });
    }
    if (regSec) regSec.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  if (heroQuickPledgeBtn) {
    heroQuickPledgeBtn.addEventListener("click", () => {
      const selectedHrs = document.querySelector("[data-vol-hrs].is-selected")?.getAttribute("data-vol-hrs") || "4 hrs";
      jumpToVolRegWithContext(null, null, "4–6 Hours Weekly");
      showToast(`Shift duration "${selectedHrs}" pre-selected for registration.`);
    });
  }

  if (volHeroFinderBtn) {
    volHeroFinderBtn.addEventListener("click", () => {
      const cause = document.getElementById("heroFinderCause")?.value;
      const ward = document.getElementById("heroFinderWard")?.value;
      const avail = document.getElementById("heroFinderAvail")?.value;
      const track = document.querySelector("[data-hero-track].is-active")?.getAttribute("data-hero-track") || "Weekly Shifts";
      jumpToVolRegWithContext(cause, ward, avail);
      showToast(`Matched "${cause}" (${track}) — complete your application below.`);
    });
  }

  const volHeroQuickForm = document.getElementById("volHeroQuickForm");
  if (volHeroQuickForm) {
    volHeroQuickForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const nameVal = document.getElementById("volHeroName")?.value.trim();
      const emailVal = document.getElementById("volHeroEmail")?.value.trim();
      const interestVal = document.getElementById("volHeroInterest")?.value;

      const regName = document.getElementById("volFullName");
      const regEmail = document.getElementById("volEmail");
      if (regName && nameVal) regName.value = nameVal;
      if (regEmail && emailVal) regEmail.value = emailVal;

      const regSec = document.getElementById("volunteer-registration");
      if (regSec) {
        regSec.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      showToast(`Welcome, ${nameVal || "Neighbor"}! Pre-filled ${interestVal || "your volunteer interest"} below.`);
    });
  }

  /* ------------------------------------------------------------------------
     29. Contact & Public Coordination Hub Page Interactivity (contact.html)
     ------------------------------------------------------------------------ */
  const enquirySelect = document.getElementById("contactEnquiryType");
  const wardHubSelect = document.getElementById("contactWardHub");

  document.querySelectorAll("[data-pick-enquiry]").forEach((card) => {
    card.addEventListener("click", () => {
      const chosen = card.getAttribute("data-pick-enquiry");
      if (enquirySelect && chosen) {
        enquirySelect.value = chosen;
      }
      const desk = document.getElementById("contact-workspace");
      if (desk) desk.scrollIntoView({ behavior: "smooth", block: "start" });
      showToast(`Selected "${chosen}" — fill out the message workspace below.`);
    });
  });

  const civicHubs = {
    "central-hq": {
      title: "Chennai Central HQ \u00b7 240 Anna Salai",
      address: "240 Anna Salai, Thousand Lights, Chennai 600006",
      hours: "Mon\u2013Fri 9:00 AM\u20136:30 PM \u00b7 Sat 10:00 AM\u20132:00 PM",
      transit: "Thousand Lights Metro (3 min walk) \u00b7 Step-Free Entry",
      phone: "+91 44 2815 4900 \u00b7 Kavitha Ramanathan (HQ Lead)",
      lat: 13.0604,
      lng: 80.2528,
    },
    "mylapore-ward125": {
      title: "Marina & Mylapore Hub \u00b7 Ward 125",
      address: "88 Kamarajar Salai, Mylapore, Chennai 600004",
      hours: "Tue\u2013Sat 10:00 AM\u20135:30 PM",
      transit: "Lighthouse MRTS Station & MTC 21G \u00b7 Coastal Plaza",
      phone: "+91 44 2815 4925 \u00b7 Arjun Subramanian (Ward 125)",
      lat: 13.0405,
      lng: 80.2785,
    },
    "annanagar-ward101": {
      title: "Anna Nagar West Desk \u00b7 Ward 101",
      address: "415 2nd Avenue, Anna Nagar, Chennai 600040",
      hours: "Mon\u2013Fri 9:30 AM\u20136:00 PM",
      transit: "Anna Nagar Tower Metro (2 min walk) \u00b7 Elevator Access",
      phone: "+91 44 2815 4911 \u00b7 Priya Nair (Ward 101)",
      lat: 13.085,
      lng: 80.2101,
    },
    "adyar-ward172": {
      title: "Adyar Outreach Station \u00b7 Ward 172",
      address: "120 Sardar Patel Road, Adyar, Chennai 600020",
      hours: "Wed\u2013Sun 10:00 AM\u20135:00 PM",
      transit: "Indira Nagar MRTS & MTC Adyar Depot \u00b7 Ramp Access",
      phone: "+91 44 2815 4972 \u00b7 Karthik Venkataraman (Ward 172)",
      lat: 13.0067,
      lng: 80.2572,
    },
  };

  const liveMapEl = document.getElementById("civicPulseLiveMap");
  const googleFrameEl = document.getElementById("civicPulseGoogleFrame");
  const mapViewportEl = document.querySelector(".live-map-viewport");
  let leafletMapInstance = null;
  const leafletMarkers = {};

  if (liveMapEl && typeof window.L !== "undefined") {
    const hq = civicHubs["central-hq"];
    leafletMapInstance = window.L.map(liveMapEl, { scrollWheelZoom: false }).setView([hq.lat, hq.lng], 13);

    let tileErrors = 0;
    const primaryTiles = window.L.tileLayer(
      "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
      {
        subdomains: "abcd",
        attribution: "&copy; OpenStreetMap &copy; CARTO",
        maxZoom: 19,
      }
    ).addTo(leafletMapInstance);

    primaryTiles.on("tileerror", () => {
      tileErrors += 1;
      if (tileErrors === 4 && leafletMapInstance) {
        leafletMapInstance.removeLayer(primaryTiles);
        window.L.tileLayer(
          "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}",
          {
            attribution: "Tiles &copy; Esri &mdash; Chennai Street Map",
            maxZoom: 19,
          }
        ).addTo(leafletMapInstance);
      }
    });

    const customPinIcon = window.L.divIcon({
      className: "civic-leaflet-divicon",
      html: '<div class="civic-custom-pin"></div>',
      iconSize: [34, 34],
      iconAnchor: [17, 34],
      popupAnchor: [0, -34],
    });

    Object.entries(civicHubs).forEach(([hubId, info]) => {
      const marker = window.L.marker([info.lat, info.lng], { icon: customPinIcon }).addTo(leafletMapInstance);
      marker.bindPopup(
        `<div>` +
          `<strong class="civic-map-popup-title">${info.title}</strong>` +
          `<span class="civic-map-popup-addr">${info.address}</span>` +
          `<span class="civic-map-popup-hrs">${info.hours}</span>` +
        `</div>`
      );
      marker.on("click", () => selectCivicHub(hubId, false));
      leafletMarkers[hubId] = marker;
    });

    leafletMarkers["central-hq"].openPopup();
  } else if (mapViewportEl) {
    mapViewportEl.classList.add("is-google");
  }

  function selectCivicHub(hubId, flyMap = true) {
    const info = civicHubs[hubId];
    if (!info) return;

    document.querySelectorAll("[data-hub-id]").forEach((chip) => {
      chip.classList.toggle("is-active", chip.getAttribute("data-hub-id") === hubId);
    });

    if (wardHubSelect) wardHubSelect.value = hubId;

    const labelEl = document.getElementById("activeHubLabel");
    const addrEl = document.getElementById("hubAddressOut");
    const hrsEl = document.getElementById("hubHoursOut");
    const trEl = document.getElementById("hubTransitOut");
    const phEl = document.getElementById("hubPhoneOut");
    const dirLink = document.getElementById("hubGoogleMapsLink");

    if (labelEl) labelEl.textContent = info.title;
    if (addrEl) addrEl.textContent = info.address;
    if (hrsEl) hrsEl.textContent = info.hours;
    if (trEl) trEl.textContent = info.transit;
    if (phEl) phEl.textContent = info.phone;
    if (dirLink) dirLink.href = `https://www.google.com/maps/search/?api=1&query=${info.lat},${info.lng}`;
    if (googleFrameEl) googleFrameEl.src = `https://maps.google.com/maps?q=${info.lat},${info.lng}&z=15&output=embed`;

    if (leafletMapInstance && flyMap) {
      leafletMapInstance.flyTo([info.lat, info.lng], 15, { duration: 0.7 });
      if (leafletMarkers[hubId]) {
        leafletMarkers[hubId].openPopup();
      }
    }
  }

  document.querySelectorAll("[data-hub-id]").forEach((chip) => {
    chip.addEventListener("click", () => {
      const hubId = chip.getAttribute("data-hub-id");
      if (hubId) selectCivicHub(hubId, true);
    });
  });

  if (wardHubSelect) {
    wardHubSelect.addEventListener("change", () => {
      selectCivicHub(wardHubSelect.value, true);
    });
  }

  document.querySelectorAll("[data-focus-hub]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const hubId = btn.getAttribute("data-focus-hub");
      if (hubId) selectCivicHub(hubId, true);
      const workspace = document.getElementById("contact-workspace");
      if (workspace) workspace.scrollIntoView({ behavior: "smooth", block: "start" });
      showToast("Located selected regional ward hub on the interactive map.");
    });
  });

  document.querySelectorAll("[data-map-engine]").forEach((tab) => {
    tab.addEventListener("click", () => {
      const mode = tab.getAttribute("data-map-engine");
      document.querySelectorAll("[data-map-engine]").forEach((btn) => {
        const active = btn === tab;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-selected", String(active));
      });
      if (mapViewportEl) {
        mapViewportEl.classList.toggle("is-google", mode === "google");
      }
      if (mode === "leaflet" && leafletMapInstance) {
        setTimeout(() => leafletMapInstance.invalidateSize(), 60);
      }
    });
  });

  const deskForm = document.getElementById("conversationDeskForm");
  const deskSuccess = document.getElementById("contactDeskSuccess");
  const deskSuccessText = document.getElementById("contactDeskSuccessText");
  const resetDeskBtn = document.getElementById("resetContactDeskBtn");

  if (deskForm && deskSuccess) {
    deskForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const sender = (document.getElementById("deskFullName")?.value || "Neighbor").trim();
      const enqType = enquirySelect?.value || "General Enquiries";
      const hubName = civicHubs[wardHubSelect?.value]?.title || "Central Hub HQ";
      const priorityFlag = document.getElementById("deskPriorityCallback")?.checked
        ? " Priority accessibility callback requested."
        : "";
      const ticket = `CP-${Math.floor(1000 + Math.random() * 9000)}`;
      if (deskSuccessText) {
        deskSuccessText.textContent = `Thank you, ${sender}! Your "${enqType}" message (Ref: ${ticket}) has been routed to ${hubName}.${priorityFlag}`;
      }
      deskForm.style.display = "none";
      deskSuccess.classList.add("is-visible");
      showToast(`Ticket ${ticket} logged with CivicPulse Coordination Desk.`);
    });

    if (resetDeskBtn) {
      resetDeskBtn.addEventListener("click", () => {
        deskForm.reset();
        deskForm.style.display = "grid";
        deskSuccess.classList.remove("is-visible");
      });
    }
  }

  const hubDirectionsBtn = document.getElementById("hubDirectionsBtn");
  if (hubDirectionsBtn) {
    hubDirectionsBtn.addEventListener("click", () => {
      const currentHub = civicHubs[wardHubSelect?.value] || civicHubs["central-hq"];
      showToast(`Transit Route (${currentHub.title}): ${currentHub.transit}`);
    });
  }

  const downloadPressBriefBtn = document.getElementById("downloadPressBriefBtn");
  if (downloadPressBriefBtn) {
    downloadPressBriefBtn.addEventListener("click", () => {
      showToast("2026 CivicPulse Press Dossier & Impact Audit request prepared — check press@civicpulse.org reply.");
    });
  }

  const contactFaqTriggers = document.querySelectorAll(".contact-faq-trigger");
  contactFaqTriggers.forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.closest(".contact-faq-item");
      if (!item) return;
      const isOpen = item.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", String(isOpen));
      const plus = btn.querySelector(".faq-plus");
      if (plus) plus.textContent = isOpen ? "−" : "+";
    });
  });

  const contactHeroQuickForm = document.getElementById("contactHeroQuickForm");
  if (contactHeroQuickForm) {
    contactHeroQuickForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const sender = (document.getElementById("contactHeroName")?.value || "Neighbor").trim();
      const topic = document.getElementById("contactHeroTopic")?.value || "General Enquiries";
      const ticket = `CP-${Math.floor(1000 + Math.random() * 9000)}`;
      if (enquirySelect) enquirySelect.value = topic;
      contactHeroQuickForm.reset();
      showToast(`Thank you, ${sender}! Message logged (Ref: ${ticket}) under ${topic}.`);
    });
  }

  const contactNewsletterForm = document.getElementById("contactNewsletterForm");
  if (contactNewsletterForm) {
    contactNewsletterForm.addEventListener("submit", (e) => {
      e.preventDefault();
      contactNewsletterForm.reset();
      showToast("Subscribed! Welcome to the weekly CivicPulse community bulletin.");
    });
  }

  /* ------------------------------------------------------------------------
     30. Standalone Login & Two-Stage Registration Logic (login.html, register.html)
     ------------------------------------------------------------------------ */
  document.querySelectorAll("[data-toggle-password]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("data-toggle-password");
      const input = targetId ? document.getElementById(targetId) : null;
      if (!input) return;
      const reveal = input.type === "password";
      input.type = reveal ? "text" : "password";
      btn.classList.toggle("is-visible", reveal);
      btn.setAttribute("aria-label", reveal ? "Hide password" : "Show password");
    });
  });

  document.querySelectorAll("[data-dummy-oauth]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const provider = btn.getAttribute("data-dummy-oauth") || "Account";
      const pageType = btn.getAttribute("data-oauth-page");
      if (pageType === "login") {
        const form = document.getElementById("civicLoginForm");
        const successBox = document.getElementById("loginSuccessState");
        const successCopy = document.getElementById("loginSuccessCopy");
        if (form) form.style.display = "none";
        if (successCopy) successCopy.textContent = `Signed in cleanly via ${provider} (demo preview).`;
        if (successBox) successBox.classList.add("is-visible");
      } else if (pageType === "register") {
        const regForm = document.getElementById("civicRegisterForm");
        const regProg = document.getElementById("regProgressHeader");
        const regSuccess = document.getElementById("registerSuccessState");
        const regCopy = document.getElementById("registerSuccessCopy");
        if (regForm) regForm.style.display = "none";
        if (regProg) regProg.style.display = "none";
        if (regCopy) regCopy.textContent = `Demo account initialized cleanly via ${provider}. Welcome to CivicPulse!`;
        if (regSuccess) regSuccess.classList.add("is-visible");
      }
      showToast(`Continue with ${provider} — demo session connected.`);
    });
  });

  const civicLoginForm = document.getElementById("civicLoginForm");
  const forgotPanel = document.getElementById("forgotPasswordBox");
  const openForgotBtn = document.getElementById("openForgotBtn");
  const closeForgotBtn = document.getElementById("closeForgotBtn");
  const loginSuccessState = document.getElementById("loginSuccessState");
  const loginSuccessCopy = document.getElementById("loginSuccessCopy");
  const loginSignOutReset = document.getElementById("loginSignOutReset");

  if (openForgotBtn && forgotPanel && civicLoginForm) {
    openForgotBtn.addEventListener("click", () => {
      civicLoginForm.style.display = "none";
      forgotPanel.classList.add("is-visible");
    });
  }

  if (closeForgotBtn && forgotPanel && civicLoginForm) {
    closeForgotBtn.addEventListener("click", () => {
      forgotPanel.classList.remove("is-visible");
      civicLoginForm.style.display = "grid";
    });
  }

  if (forgotPanel && civicLoginForm) {
    forgotPanel.addEventListener("submit", (e) => {
      e.preventDefault();
      const mail = document.getElementById("forgotEmailInput")?.value.trim() || "your inbox";
      forgotPanel.classList.remove("is-visible");
      civicLoginForm.style.display = "grid";
      showToast(`Demo reset link dispatched to ${mail}.`);
    });
  }

  if (civicLoginForm && loginSuccessState) {
    civicLoginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const email = document.getElementById("loginEmail")?.value.trim() || "Citizen";
      civicLoginForm.style.display = "none";
      if (loginSuccessCopy) loginSuccessCopy.textContent = `Signed in as ${email} (demo preview mode).`;
      loginSuccessState.classList.add("is-visible");
      showToast("Welcome back to CivicPulse!");
    });
  }

  if (loginSignOutReset && civicLoginForm && loginSuccessState) {
    loginSignOutReset.addEventListener("click", () => {
      civicLoginForm.reset();
      loginSuccessState.classList.remove("is-visible");
      civicLoginForm.style.display = "grid";
    });
  }

  // Two-Stage Registration Step Switcher
  const civicRegisterForm = document.getElementById("civicRegisterForm");
  const regStep1 = document.getElementById("regStep1");
  const regStep2 = document.getElementById("regStep2");
  const regContinueBtn = document.getElementById("regContinueBtn");
  const regBackBtn = document.getElementById("regBackBtn");
  const regStepBadge = document.getElementById("regStepBadge");
  const regStepCaption = document.getElementById("regStepCaption");
  const regBar2 = document.getElementById("regBar2");
  const registerSuccessState = document.getElementById("registerSuccessState");
  const registerSuccessCopy = document.getElementById("registerSuccessCopy");
  const regProgressHeader = document.getElementById("regProgressHeader");

  function setRegisterStage(stage) {
    if (!regStep1 || !regStep2) return;
    const isTwo = stage === 2;
    regStep1.classList.toggle("is-active", !isTwo);
    regStep2.classList.toggle("is-active", isTwo);
    if (regStepBadge) regStepBadge.textContent = isTwo ? "Step 2 of 2" : "Step 1 of 2";
    if (regStepCaption) regStepCaption.textContent = isTwo ? "Interests & account security" : "Let’s get to know you";
    if (regBar2) regBar2.classList.toggle("is-filled", isTwo);
  }

  if (regContinueBtn) {
    regContinueBtn.addEventListener("click", () => {
      const nameEl = document.getElementById("regFullName");
      const mailEl = document.getElementById("regEmail");
      const phoneEl = document.getElementById("regPhone");
      if (!nameEl?.value.trim() || !mailEl?.value.trim() || !phoneEl?.value.trim()) {
        showToast("Please complete your Full Name, Email, and Phone Number to continue.");
        return;
      }
      setRegisterStage(2);
    });
  }

  if (regBackBtn) {
    regBackBtn.addEventListener("click", () => setRegisterStage(1));
  }

  if (civicRegisterForm && registerSuccessState) {
    civicRegisterForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const fullName = document.getElementById("regFullName")?.value.trim() || "Neighbor";
      const interest = document.getElementById("regInterest")?.value || "Community Campaigns";
      const location = document.getElementById("regLocation")?.value.trim() || "Your Ward";
      const pass = document.getElementById("regPassword")?.value || "";
      const confirmPass = document.getElementById("regConfirmPassword")?.value || "";

      if (pass.length < 4) {
        showToast("Please choose a password (at least 4 characters for demo).");
        return;
      }
      if (pass !== confirmPass) {
        showToast("Passwords do not match — please verify Confirm Password.");
        return;
      }

      civicRegisterForm.style.display = "none";
      if (regProgressHeader) regProgressHeader.style.display = "none";
      if (registerSuccessCopy) {
        registerSuccessCopy.textContent = `Demo account created for ${fullName} (${interest} · ${location}).`;
      }
      registerSuccessState.classList.add("is-visible");
      showToast("CivicPulse demo account created!");
    });
  }

  // Standalone FAQ Category Filter Pills (faq.html)
  const faqFilterBtns = document.querySelectorAll("[data-faq-cat]");
  const faqTopicItems = document.querySelectorAll(".faq-item[data-faq-topic]");
  if (faqFilterBtns.length && faqTopicItems.length) {
    faqFilterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const cat = btn.getAttribute("data-faq-cat") || "all";
        faqFilterBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
        faqTopicItems.forEach((item) => {
          const match = cat === "all" || item.getAttribute("data-faq-topic") === cat;
          item.style.display = match ? "" : "none";
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     HOMEPAGE DOCUMENTARY CINEMA: "A DAY IN THE MOVEMENT"
     ------------------------------------------------------------------------ */
  const docSection = document.getElementById("day-in-movement");
  if (docSection) {
    const docChapters = [
      {
        chapter: "CHAPTER 01 / 04",
        time: "08:00 AM",
        meta: "FIELD REEL 01 · CENTRAL COURTYARD STAGING",
        title: "The Preparation",
        desc: "Volunteers gather, organize materials and prepare for the day\u2019s activities.",
        hourAngle: 240,
        minAngle: 0,
      },
      {
        chapter: "CHAPTER 02 / 04",
        time: "11:00 AM",
        meta: "FIELD REEL 02 · NEIGHBORHOOD BLOCK OUTREACH",
        title: "On the Ground",
        desc: "Campaign teams interact with people in their neighborhoods.",
        hourAngle: 330,
        minAngle: 360,
      },
      {
        chapter: "CHAPTER 03 / 04",
        time: "02:00 PM",
        meta: "FIELD REEL 03 · LIBRARY ANNEX LISTENING CIRCLE",
        title: "Listening to Voices",
        desc: "Community members share concerns and ideas.",
        hourAngle: 420,
        minAngle: 720,
      },
      {
        chapter: "CHAPTER 04 / 04",
        time: "05:00 PM",
        meta: "FIELD REEL 04 · GOLDEN HOUR NEIGHBORHOOD ACTION",
        title: "Making It Happen",
        desc: "Volunteers work together on community initiatives.",
        hourAngle: 510,
        minAngle: 1080,
      },
    ];

    const docScenes = docSection.querySelectorAll(".doc-scene");
    const docTabs = docSection.querySelectorAll(".doc-chapter-btn[data-doc-tab]");
    const docHourHand = document.getElementById("docClockHourHand");
    const docMinHand = document.getElementById("docClockMinHand");
    const docChapterLbl = document.getElementById("docClockChapterLabel");
    const docDigital = document.getElementById("docClockDigital");
    const docCopyBox = document.getElementById("docChapterCopyBox");
    const docCaptionMeta = document.getElementById("docCaptionMeta");
    const docHeadline = document.getElementById("docChapterHeadline");
    const docDesc = document.getElementById("docChapterDesc");
    const docScrubber = document.getElementById("docScrubberFill");

    let activeChapter = 0;

    function setDocChapter(idx) {
      if (idx === activeChapter || !docChapters[idx]) return;
      activeChapter = idx;
      const ch = docChapters[idx];

      docScenes.forEach((sc, i) => {
        sc.classList.toggle("is-active", i === idx);
        sc.classList.toggle("is-past", i < idx);
      });

      docTabs.forEach((tab, i) => {
        tab.classList.toggle("is-active", i === idx);
        tab.setAttribute("aria-selected", String(i === idx));
      });

      if (docHourHand) docHourHand.style.transform = `rotate(${ch.hourAngle}deg)`;
      if (docMinHand) docMinHand.style.transform = `rotate(${ch.minAngle}deg)`;
      if (docChapterLbl) docChapterLbl.textContent = ch.chapter;
      if (docDigital) docDigital.textContent = ch.time;

      if (docCopyBox) {
        docCopyBox.classList.add("is-switching");
        setTimeout(() => {
          if (docCaptionMeta) docCaptionMeta.textContent = ch.meta;
          if (docHeadline) docHeadline.textContent = ch.title;
          if (docDesc) docDesc.textContent = ch.desc;
          docCopyBox.classList.remove("is-switching");
        }, 160);
      }
    }

    docTabs.forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-doc-tab"));
        setDocChapter(idx);
        if (docScrubber) {
          docScrubber.style.width = `${((idx + 1) / docChapters.length) * 100}%`;
        }
      });
    });

    let docTicking = false;
    function updateDocOnScroll() {
      docTicking = false;
      const rect = docSection.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      if (rect.bottom < 0 || rect.top > vh) return;
      // Normal non-blocking scroll progression as the cinema card passes smoothly across viewport
      const progress = Math.min(1, Math.max(0, (vh * 0.72 - rect.top) / (vh * 0.85)));
      if (docScrubber) {
        docScrubber.style.width = `${Math.max(20, progress * 100).toFixed(1)}%`;
      }
      const nextIdx = Math.min(docChapters.length - 1, Math.floor(progress * docChapters.length));
      setDocChapter(nextIdx);
    }

    window.addEventListener(
      "scroll",
      () => {
        if (!docTicking) {
          docTicking = true;
          requestAnimationFrame(updateDocOnScroll);
        }
      },
      { passive: true }
    );
  }

  /* ------------------------------------------------------------------------
     ABOUT US: "THE PEOPLE BEHIND THE PURPOSE" INTERACTIVE PORTRAIT SHOWCASE
     ------------------------------------------------------------------------ */
  const pplSection = document.getElementById("people-purpose");
  if (pplSection) {
    const teamStories = [
      {
        plate: "PLATE 01 / 04 · LEADERSHIP TEAM",
        counter: "01 / 04",
        role: "Leadership Team · Program Strategy",
        name: "Maya Deshmukh",
        desc: "Guiding civic strategy, coalition ethics & open ward governance across all 28 neighborhoods.",
        quote: "\u201cI believe every community deserves to be heard.\u201d",
        sign: "\u2014 Maya Deshmukh",
      },
      {
        plate: "PLATE 02 / 04 · CAMPAIGN COORDINATORS",
        counter: "02 / 04",
        role: "Campaign Coordinator · Field Organizing",
        name: "Liam O\u2019Connor",
        desc: "Organizing neighborhood transit drives, public forums & transparent block-level milestone tracking.",
        quote: "\u201cSmall actions can create lasting change.\u201d",
        sign: "\u2014 Liam O\u2019Connor",
      },
      {
        plate: "PLATE 03 / 04 · VOLUNTEER COORDINATORS",
        counter: "03 / 04",
        role: "Volunteer Coordinator · Care & Safety",
        name: "Tariq Rahman",
        desc: "Welcoming first-time volunteers, matching skills to shifts & leading neighborhood field orientations.",
        quote: "\u201cProgress begins when people participate.\u201d",
        sign: "\u2014 Tariq Rahman",
      },
      {
        plate: "PLATE 04 / 04 · COMMUNITY REPRESENTATIVES",
        counter: "04 / 04",
        role: "Community Representative · Ward 7 & 11",
        name: "Elena Rostova",
        desc: "Bringing senior, family & resident voices directly into monthly municipal budget assemblies.",
        quote: "\u201cWhen neighbors listen first, trust builds itself.\u201d",
        sign: "\u2014 Elena Rostova",
      },
    ];

    const slides = pplSection.querySelectorAll(".ppl-portrait-slide[data-ppl-slide]");
    const thumbBtns = pplSection.querySelectorAll(".ppl-thumb-btn[data-ppl-btn]");
    const plateTag = document.getElementById("pplPlateTag");
    const bioCard = document.getElementById("pplBioCard");
    const roleEl = document.getElementById("pplRoleText");
    const nameEl = document.getElementById("pplMemberName");
    const descEl = document.getElementById("pplMemberDesc");
    const quoteWrap = document.getElementById("pplQuoteWrap");
    const quoteEl = document.getElementById("pplHandwrittenQuote");
    const signEl = document.getElementById("pplHandwrittenSign");
    const counterEl = document.getElementById("pplCounterText");
    const prevBtn = document.getElementById("pplPrevBtn");
    const nextBtn = document.getElementById("pplNextBtn");

    let activePerson = 0;
    let manualSelected = false;
    let pplSwapTimer = null;

    function selectTeamMember(idx) {
      const target = ((idx % teamStories.length) + teamStories.length) % teamStories.length;
      if (target === activePerson) return;
      activePerson = target;
      const member = teamStories[target];

      slides.forEach((s, i) => s.classList.toggle("is-active", i === target));
      thumbBtns.forEach((b, i) => {
        b.classList.toggle("is-active", i === target);
        b.setAttribute("aria-selected", String(i === target));
      });
      if (plateTag) plateTag.textContent = member.plate;
      if (counterEl) counterEl.textContent = member.counter;

      clearTimeout(pplSwapTimer);
      if (quoteWrap) quoteWrap.classList.remove("is-revealed");
      if (bioCard) bioCard.classList.add("is-updating");

      pplSwapTimer = setTimeout(() => {
        if (roleEl) roleEl.textContent = member.role;
        if (nameEl) nameEl.textContent = member.name;
        if (descEl) descEl.textContent = member.desc;
        if (quoteEl) quoteEl.textContent = member.quote;
        if (signEl) signEl.textContent = member.sign;
        if (bioCard) bioCard.classList.remove("is-updating");
        requestAnimationFrame(() => {
          if (quoteWrap) quoteWrap.classList.add("is-revealed");
        });
      }, 170);
    }

    thumbBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        manualSelected = true;
        selectTeamMember(Number(btn.getAttribute("data-ppl-btn")));
      });
    });

    prevBtn?.addEventListener("click", () => {
      manualSelected = true;
      selectTeamMember(activePerson - 1);
    });

    nextBtn?.addEventListener("click", () => {
      manualSelected = true;
      selectTeamMember(activePerson + 1);
    });

    let pplTicking = false;
    function updatePeopleOnScroll() {
      pplTicking = false;
      const rect = pplSection.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      if (rect.bottom < 0 || rect.top > vh) {
        manualSelected = false;
        return;
      }
      if (manualSelected) return;
      const progress = Math.min(1, Math.max(0, (vh * 0.72 - rect.top) / (vh * 0.9)));
      const nextIdx = Math.min(teamStories.length - 1, Math.floor(progress * teamStories.length));
      selectTeamMember(nextIdx);
    }

    window.addEventListener(
      "scroll",
      () => {
        if (!pplTicking) {
          pplTicking = true;
          requestAnimationFrame(updatePeopleOnScroll);
        }
      },
      { passive: true }
    );
  }
})();
