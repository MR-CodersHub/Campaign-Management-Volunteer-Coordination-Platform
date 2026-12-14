/* ==========================================================================
   CivicPulse Admin Command Center Interactivity (js/admin.js)
   ========================================================================== */
(function () {
  "use strict";

  const toastEl = document.getElementById("cmdToast");
  let toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-show"), 3200);
  }

  // Dashboard Dark & Light Theme Sync
  const themeBtn = document.getElementById("cmdThemeToggle");
  const darkSettingToggle = document.getElementById("adminDarkSettingToggle");

  function applyDashboardTheme(theme, announce) {
    const next = theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("civicpulse-theme", next);
    if (darkSettingToggle) darkSettingToggle.checked = next === "dark";
    if (announce) {
      showToast(next === "dark" ? "Switched to Forest Night Dark lighting" : "Switched to Warm Cream Light lighting");
    }
  }

  applyDashboardTheme(localStorage.getItem("civicpulse-theme") || document.documentElement.getAttribute("data-theme") || "light", false);

  themeBtn?.addEventListener("click", () => {
    const cur = document.documentElement.getAttribute("data-theme") || "light";
    applyDashboardTheme(cur === "dark" ? "light" : "dark", true);
  });

  darkSettingToggle?.addEventListener("change", () => {
    applyDashboardTheme(darkSettingToggle.checked ? "dark" : "light", true);
  });

  // Live Formatted Date
  const dateEl = document.getElementById("cmdCurrentDate");
  if (dateEl) {
    try {
      dateEl.textContent = new Date().toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      });
    } catch (_) {
      dateEl.textContent = "Monday, 14 December 2026";
    }
  }

  // Responsive Mobile Sidebar & Active Link Tracking
  const sidebar = document.getElementById("cmdSidebar");
  const backdrop = document.getElementById("cmdSidebarBackdrop");
  const menuBtn = document.getElementById("cmdMenuToggle");
  const closeBtn = document.getElementById("cmdSidebarClose");

  function setSidebarOpen(open) {
    sidebar?.classList.toggle("is-open", open);
    backdrop?.classList.toggle("is-open", open);
  }

  menuBtn?.addEventListener("click", () => setSidebarOpen(true));
  closeBtn?.addEventListener("click", () => setSidebarOpen(false));
  backdrop?.addEventListener("click", () => setSidebarOpen(false));

  const VIEW_META = {
    dashboard: { heading: "Good Morning, Administrator!", subheading: "Here's what's happening across your CivicPulse community today." },
    analytics: { heading: "Campaign Performance Analytics", subheading: "Participation, engagement, and volunteer velocity trends across active drives." },
    campaigns: { heading: "Campaign Control Center", subheading: "Monitor active neighborhood campaigns, progress bars, and volunteer allocations." },
    volunteers: { heading: "Volunteer Management", subheading: "Review recent registrations, approve applicants, and coordinate ward stewards." },
    events: { heading: "Upcoming Events & Schedule", subheading: "Manage public gatherings, awareness drives, town halls, and interactive calendar slots." },
    initiatives: { heading: "Community Initiatives & Outreach", subheading: "Track active civic programs and neighborhood outreach drives across Chennai wards." },
    kanban: { heading: "Volunteer Assignment Tracker", subheading: "Move field responsibilities cleanly across Unassigned, Assigned, In Progress, and Completed lanes." },
    news: { heading: "News & Bulletin Feed", subheading: "Review field announcements, community dispatches, and recent operational updates." },
    reports: { heading: "Reports & Data Exports", subheading: "Download structured CSV summaries covering campaigns, volunteer rosters, and monthly metrics." },
    messages: { heading: "Quick Coordination & Alerts", subheading: "Trigger fast administrative dispatches and monitor direct system notifications." },
    settings: { heading: "Platform Settings", subheading: "Configure alert rules, default export formats, and permission controls." },
    profile: { heading: "Administrator Profile", subheading: "Lead coordinator credentials, Central Ward 113 details, and active access tier." },
  };

  function switchAdminView(requestedId) {
    const panelId = requestedId === "outreach" ? "initiatives" : requestedId;
    let activePane = null;
    document.querySelectorAll("[data-view-panel]").forEach((pane) => {
      const isMatch = pane.getAttribute("data-view-panel") === panelId;
      pane.classList.toggle("is-active", isMatch);
      if (isMatch) activePane = pane;
    });
    document.querySelectorAll("#cmdSidebar [data-cmd-view]").forEach((nav) => {
      const navView = nav.getAttribute("data-cmd-view");
      nav.classList.toggle("is-active", navView === requestedId || (requestedId === "profile" && navView === "profile"));
    });
    const meta = VIEW_META[panelId] || VIEW_META.dashboard;
    const headingEl = document.getElementById("cmdViewHeading");
    const subheadingEl = document.getElementById("cmdViewSubheading");
    if (headingEl) headingEl.textContent = meta.heading;
    if (subheadingEl) subheadingEl.textContent = meta.subheading;
    if (activePane && window.CivicMotion) {
      window.CivicMotion.animateSection(activePane, true);
      window.CivicMotion.bindHover(activePane);
    }
    setSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  document.querySelectorAll("[data-cmd-view]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const viewId = trigger.getAttribute("data-cmd-view");
      if (viewId) switchAdminView(viewId);
    });
  });

  // Role-Based Access Switcher
  const roleSelect = document.getElementById("adminRoleSelect");
  const roleChip = document.getElementById("cmdActiveRoleChip");
  const roleMirrored = document.getElementById("profileRoleMirrored");
  roleSelect?.addEventListener("change", () => {
    if (roleChip) roleChip.textContent = roleSelect.value;
    if (roleMirrored) roleMirrored.textContent = roleSelect.value;
    showToast(`Switched active view permissions to: ${roleSelect.value}`);
    addActivity(`Role switched to ${roleSelect.value}`, "Access permissions refreshed cleanly.", "Just now");
  });

  // Modals
  const modal = document.getElementById("cmdModal");
  const modalTitle = document.getElementById("cmdModalTitle");
  const modalBody = document.getElementById("cmdModalBody");
  const modalClose = document.getElementById("cmdModalClose");

  function openModal(title, html) {
    if (!modal || !modalTitle || !modalBody) return;
    modalTitle.textContent = title;
    modalBody.innerHTML = html;
    modal.classList.add("is-open");
  }

  function closeModal() {
    modal?.classList.remove("is-open");
  }

  modalClose?.addEventListener("click", closeModal);
  modal?.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });

  // Shared Operational State
  let volunteers = [
    { id: 1, name: "Ananya R.", email: "ananya.r@civicpulse.org", interest: "Education", ward: "Ward 113 · Anna Salai", status: "Approved", hours: 38 },
    { id: 2, name: "Rahul K.", email: "rahul.k@civicpulse.org", interest: "Environment", ward: "Ward 125 · Mylapore", status: "Pending", hours: 0 },
    { id: 3, name: "Priya S.", email: "priya.s@civicpulse.org", interest: "Community", ward: "Ward 101 · Anna Nagar", status: "Approved", hours: 52 },
    { id: 4, name: "Arjun M.", email: "arjun.m@civicpulse.org", interest: "Awareness", ward: "Ward 172 · Adyar", status: "Review", hours: 14 },
    { id: 5, name: "Meenakshi V.", email: "meenakshi.v@civicpulse.org", interest: "Health", ward: "Ward 125 · Mylapore", status: "Pending", hours: 0 },
  ];

  let campaigns = [
    { id: 1, title: "Green Tomorrow Urban Canopy", category: "Environment", assigned: 420, dates: "01 Nov 2026 – 28 Feb 2027", progress: 78, status: "Active" },
    { id: 2, title: "Education for All Literacy Drive", category: "Education", assigned: 295, dates: "10 Oct 2026 – 15 Mar 2027", progress: 64, status: "Active" },
    { id: 3, title: "Healthy Communities Mobile Clinics", category: "Health", assigned: 185, dates: "05 Dec 2026 – 30 Apr 2027", progress: 51, status: "Active" },
    { id: 4, title: "East Corridor Clean Transit Petition", category: "Awareness", assigned: 540, dates: "15 Sep 2026 – 24 Jan 2027", progress: 92, status: "Final Push" },
  ];

  let events = [
    { id: 1, day: 18, dateLabel: "18 Dec 2026 · 10:00 AM", title: "Green Tomorrow Coastal Cleanup Rally", type: "Community Gathering", venue: "Marina Promenade, Ward 125", rsvp: "180 / 220", cancelled: false },
    { id: 2, day: 20, dateLabel: "20 Dec 2026 · 2:00 PM", title: "Public Forum on Urban Green Spaces", type: "Public Meeting", venue: "Anna Salai Town Hall, Ward 113", rsvp: "1,240 / 1,400", cancelled: false },
    { id: 3, day: 22, dateLabel: "22 Dec 2026 · 9:00 AM", title: "Preventative Blood & Nutrition Drive", type: "Awareness Program", venue: "Anna Nagar Pavilion, Ward 101", rsvp: "145 / 200", cancelled: false },
    { id: 4, day: 24, dateLabel: "24 Dec 2026 · 4:30 PM", title: "Ward Captains Winter Planning Meetup", type: "Volunteer Meetup", venue: "Adyar Depot Commons, Ward 172", rsvp: "68 / 80", cancelled: false },
  ];

  let tasks = [
    { id: 101, title: "Verify Ward 101 Library Supply Boxes", owner: "Unassigned", tag: "Education", priority: "High", lane: "Unassigned" },
    { id: 102, title: "Distribute Clean Transit Flyers at Bus Stop 4", owner: "Arjun M.", tag: "Awareness", priority: "Normal", lane: "Assigned" },
    { id: 103, title: "Prepare 120 Sapling Kits for Sunday", owner: "Rahul K.", tag: "Environment", priority: "High", lane: "In Progress" },
    { id: 104, title: "Coordinate Senior Clinic Volunteer Roster", owner: "Priya S.", tag: "Health", priority: "Normal", lane: "In Progress" },
    { id: 105, title: "Finalize December Town Hall Sign-In Sheet", owner: "Ananya R.", tag: "Governance", priority: "Normal", lane: "Completed" },
  ];

  let activities = [
    { title: "New Volunteer Registration: Rahul K.", detail: "Applied for Environmental Activities in Ward 125 · Pending approval", time: "12 mins ago" },
    { title: "Campaign Milestone: East Corridor Transit Petition", detail: "Surpassed 15,600 verified resident signatures ahead of hearing", time: "1 hr ago" },
    { title: "Public Enquiry Logged (Ref: CP-8412)", detail: "Anna Nagar Civic Library requested 4 volunteer tutoring mentors", time: "2 hrs ago" },
    { title: "Event RSVP Surge: Public Forum on Green Spaces", detail: "1,240 seats confirmed for Dec 20 Public Meeting", time: "4 hrs ago" },
    { title: "Published Bulletin: Issue #48 Winter Assembly Agenda", detail: "Live on News & Updates portal across all 28 wards", time: "Yesterday" },
  ];

  let selectedVolFilter = "all";
  let globalSearchTerm = "";
  let selectedCalendarDay = null;

  function addActivity(title, detail, time = "Just now") {
    activities.unshift({ title, detail, time });
    if (activities.length > 8) activities.pop();
    renderActivities();
  }

  // 04. Analytics SVG Charts
  const analyticsPresets = {
    "30d": {
      labels: ["Wk 1", "Wk 2", "Wk 3", "Wk 4"],
      participation: [340, 460, 520, 690],
      engagement: [290, 410, 495, 610],
      completionRate: "86.2%",
      subtitle: "30-Day View: Campaign Participation (Gold) vs Engagement Hours (Sage)",
    },
    quarter: {
      labels: ["Sep", "Oct", "Nov", "Dec"],
      participation: [980, 1240, 1620, 2140],
      engagement: [840, 1110, 1480, 1890],
      completionRate: "89.4%",
      subtitle: "Quarterly View: Campaign Participation (Gold) vs Volunteer Engagement (Sage)",
    },
    year: {
      labels: ["Q1", "Q2", "Q3", "Q4"],
      participation: [3100, 4450, 5600, 7420],
      engagement: [2800, 3950, 4980, 6840],
      completionRate: "93.1%",
      subtitle: "Annual 2026 Telemetry: Citywide Growth Across All 28 Wards",
    },
  };

  function renderCharts(rangeKey = "quarter") {
    const data = analyticsPresets[rangeKey] || analyticsPresets.quarter;
    const subEl = document.getElementById("lineChartSubtitle");
    const rateEl = document.getElementById("completionRateVal");
    if (subEl) subEl.textContent = data.subtitle;
    if (rateEl) rateEl.textContent = data.completionRate;

    const lineSvg = document.getElementById("cmdLineChartSvg");
    const barSvg = document.getElementById("cmdBarChartSvg");
    const maxVal = Math.max(...data.participation, ...data.engagement) * 1.15;

    if (lineSvg) {
      const w = 640, h = 230, px = 48, py = 24, uw = w - px * 2, uh = h - py * 2;
      const stepX = uw / (data.labels.length - 1);
      const ptsA = data.participation.map((v, i) => [px + i * stepX, h - py - (v / maxVal) * uh]);
      const ptsB = data.engagement.map((v, i) => [px + i * stepX, h - py - (v / maxVal) * uh]);

      const grid = [0.25, 0.5, 0.75, 1].map((r) => {
        const y = h - py - r * uh;
        return `<line x1="${px}" y1="${y}" x2="${w - px}" y2="${y}" stroke="rgba(255,255,255,0.1)" stroke-dasharray="4 5"/>`;
      }).join("");

      const pathA = ptsA.map((p, i) => `${i === 0 ? "M" : "L"}${p[0]},${p[1]}`).join(" ");
      const pathB = ptsB.map((p, i) => `${i === 0 ? "M" : "L"}${p[0]},${p[1]}`).join(" ");
      const areaA = `${pathA} L${ptsA[ptsA.length - 1][0]},${h - py} L${ptsA[0][0]},${h - py} Z`;

      const dotsA = ptsA.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="5.5" fill="#F9CC24" stroke="#173B2B" stroke-width="2"><title>${data.labels[i]} Participation: ${data.participation[i]}</title></circle><text x="${p[0]}" y="${p[1] - 12}" text-anchor="middle" fill="#F9CC24" font-size="11" font-weight="700">${data.participation[i]}</text>`).join("");
      const dotsB = ptsB.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="4.5" fill="#B7C6A5"><title>${data.labels[i]} Engagement: ${data.engagement[i]}</title></circle>`).join("");
      const xLabels = data.labels.map((lbl, i) => `<text x="${px + i * stepX}" y="${h - 4}" text-anchor="middle" fill="#cfe0d6" font-size="11" font-weight="700">${lbl}</text>`).join("");

      lineSvg.innerHTML = `
        <defs><linearGradient id="cmdAreaGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="rgba(249,204,36,0.34)"/><stop offset="100%" stop-color="rgba(249,204,36,0)"/></linearGradient></defs>
        ${grid}
        <path d="${areaA}" fill="url(#cmdAreaGold)" />
        <path d="${pathB}" fill="none" stroke="#B7C6A5" stroke-width="2.6" stroke-dasharray="6 5" />
        <path d="${pathA}" fill="none" stroke="#F9CC24" stroke-width="3.4" stroke-linecap="round" />
        ${dotsB}${dotsA}${xLabels}
      `;
    }

    if (barSvg) {
      const w = 520, h = 230, px = 38, py = 24, uw = w - px * 2, uh = h - py * 2;
      const slot = uw / data.labels.length;
      const bars = data.labels.map((lbl, i) => {
        const x0 = px + i * slot + slot * 0.18;
        const bw = slot * 0.28;
        const h1 = (data.participation[i] / maxVal) * uh;
        const h2 = (data.engagement[i] / maxVal) * uh;
        return `
          <rect x="${x0}" y="${h - py - h1}" width="${bw}" height="${h1}" rx="6" fill="#F9CC24"><title>${lbl} Campaigns: ${data.participation[i]}</title></rect>
          <rect x="${x0 + bw + 6}" y="${h - py - h2}" width="${bw}" height="${h2}" rx="6" fill="#B7C6A5"><title>${lbl} Completed: ${data.engagement[i]}</title></rect>
          <text x="${x0 + bw + 3}" y="${h - 4}" text-anchor="middle" fill="#cfe0d6" font-size="11" font-weight="700">${lbl}</text>
        `;
      }).join("");
      barSvg.innerHTML = `<line x1="${px}" y1="${h - py}" x2="${w - px}" y2="${h - py}" stroke="rgba(255,255,255,0.2)"/>${bars}`;
    }
  }

  document.querySelectorAll("[data-range]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-range]").forEach((b) => b.classList.toggle("is-active", b === btn));
      renderCharts(btn.getAttribute("data-range"));
    });
  });

  // Notifications Sync + Volunteer Table
  function renderVolunteers() {
    const tbody = document.getElementById("volunteerTableBody");
    const notifList = document.getElementById("cmdNotifList");
    const notifCount = document.getElementById("cmdNotifCount");
    const sidebarBadge = document.getElementById("sidebarPendingBadge");

    const pending = volunteers.filter((v) => v.status === "Pending");
    if (notifCount) notifCount.textContent = String(pending.length);
    if (sidebarBadge) sidebarBadge.textContent = String(pending.length);

    if (notifList) {
      notifList.innerHTML = pending.length
        ? pending.map((v) => `<div class="cmd-notif-item"><span><strong>${v.name}</strong> &middot; ${v.interest}</span><button type="button" data-quick-approve="${v.id}">Approve</button></div>`).join("")
        : `<p style="font-size:0.78rem;color:#566e60;margin:4px 0;">All volunteer registrations reviewed!</p>`;
    }

    if (!tbody) return;
    const filtered = volunteers.filter((v) => {
      const matchTab = selectedVolFilter === "all" || v.status === selectedVolFilter;
      const q = globalSearchTerm.toLowerCase();
      const matchSearch = !q || v.name.toLowerCase().includes(q) || v.interest.toLowerCase().includes(q) || v.ward.toLowerCase().includes(q);
      return matchTab && matchSearch;
    });

    tbody.innerHTML = filtered.map((v) => {
      const cls = v.status === "Approved" ? "is-approved" : v.status === "Pending" ? "is-pending" : "is-review";
      return `
        <tr>
          <td class="vol-cell-name"><strong>${v.name}</strong><small>${v.email}</small></td>
          <td>${v.interest}</td>
          <td>${v.ward}</td>
          <td><span class="status-badge ${cls}">${v.status}</span></td>
          <td>
            <div class="cmd-row-actions">
              <button type="button" class="row-act-btn" data-vol-view="${v.id}">View Profile</button>
              ${v.status !== "Approved" ? `<button type="button" class="row-act-btn is-approve" data-vol-approve="${v.id}">Approve</button>` : ""}
              <button type="button" class="row-act-btn" data-vol-assign="${v.id}">Assign Task</button>
              <button type="button" class="row-act-btn" data-vol-manage="${v.id}">Manage</button>
            </div>
          </td>
        </tr>
      `;
    }).join("");
  }

  // Notifications Popover Toggle
  const notifBtn = document.getElementById("cmdNotifBtn");
  const notifPopover = document.getElementById("cmdNotifPopover");
  notifBtn?.addEventListener("click", (e) => {
    e.stopPropagation();
    const open = notifPopover?.classList.toggle("is-open");
    notifBtn.setAttribute("aria-expanded", String(Boolean(open)));
  });

  document.addEventListener("click", (e) => {
    if (notifPopover && !notifPopover.contains(e.target) && e.target !== notifBtn) {
      notifPopover.classList.remove("is-open");
      notifBtn?.setAttribute("aria-expanded", "false");
    }
  });

  document.getElementById("cmdApproveAllBtn")?.addEventListener("click", () => {
    let count = 0;
    volunteers.forEach((v) => {
      if (v.status === "Pending") {
        v.status = "Approved";
        count += 1;
      }
    });
    renderVolunteers();
    showToast(count ? `Approved ${count} pending volunteer registration(s).` : "No pending registrations.");
    if (count) addActivity("Batch Volunteer Approval", `Approved ${count} pending volunteer(s) cleanly.`);
  });

  document.addEventListener("click", (e) => {
    const qApprove = e.target.closest("[data-quick-approve]");
    const vApprove = e.target.closest("[data-vol-approve]");
    const vView = e.target.closest("[data-vol-view]");
    const vAssign = e.target.closest("[data-vol-assign]");
    const vManage = e.target.closest("[data-vol-manage]");

    if (qApprove || vApprove) {
      const id = Number((qApprove || vApprove).getAttribute(qApprove ? "data-quick-approve" : "data-vol-approve"));
      const vol = volunteers.find((v) => v.id === id);
      if (vol) {
        vol.status = "Approved";
        renderVolunteers();
        showToast(`${vol.name} registration approved!`);
        addActivity(`Approved Volunteer: ${vol.name}`, `${vol.interest} onboarding active in ${vol.ward}.`);
      }
    }

    if (vView) {
      const vol = volunteers.find((v) => v.id === Number(vView.getAttribute("data-vol-view")));
      if (vol) {
        openModal(`Volunteer Profile — ${vol.name}`, `
          <div style="display:grid;gap:10px;font-size:0.9rem;">
            <p><strong>Email:</strong> ${vol.email}</p>
            <p><strong>Primary Interest:</strong> ${vol.interest}</p>
            <p><strong>Assigned Ward:</strong> ${vol.ward}</p>
            <p><strong>Status:</strong> ${vol.status} &middot; <strong>Logged Hours:</strong> ${vol.hours} hrs</p>
          </div>
        `);
      }
    }

    if (vAssign) {
      const vol = volunteers.find((v) => v.id === Number(vAssign.getAttribute("data-vol-assign")));
      if (vol) openAssignTaskModal(vol.name, vol.interest);
    }

    if (vManage) {
      const vol = volunteers.find((v) => v.id === Number(vManage.getAttribute("data-vol-manage")));
      if (vol) {
        openModal(`Manage Volunteer — ${vol.name}`, `
          <form class="cmd-modal-form" id="manageVolForm">
            <label>Registration Status
              <select id="mvStatus">
                <option ${vol.status === "Approved" ? "selected" : ""}>Approved</option>
                <option ${vol.status === "Pending" ? "selected" : ""}>Pending</option>
                <option ${vol.status === "Review" ? "selected" : ""}>Review</option>
              </select>
            </label>
            <label>Ward Assignment
              <input type="text" id="mvWard" value="${vol.ward}" required />
            </label>
            <button type="submit" class="cmd-btn-gold">Save Volunteer Updates</button>
          </form>
        `);
        document.getElementById("manageVolForm")?.addEventListener("submit", (ev) => {
          ev.preventDefault();
          vol.status = document.getElementById("mvStatus").value;
          vol.ward = document.getElementById("mvWard").value.trim();
          closeModal();
          renderVolunteers();
          showToast(`Updated ${vol.name} status & ward assignment.`);
        });
      }
    }
  });

  document.querySelectorAll("[data-vol-status]").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll("[data-vol-status]").forEach((t) => t.classList.toggle("is-active", t === tab));
      selectedVolFilter = tab.getAttribute("data-vol-status");
      renderVolunteers();
    });
  });

  // 06. Campaign Control Center
  function renderCampaigns() {
    const container = document.getElementById("campaignControlList");
    const kpiCamps = document.getElementById("kpiActiveCamps");
    if (kpiCamps) kpiCamps.textContent = String(14 + campaigns.length);
    if (!container) return;

    const q = globalSearchTerm.toLowerCase();
    const visible = campaigns.filter((c) => !q || c.title.toLowerCase().includes(q) || c.category.toLowerCase().includes(q));

    container.innerHTML = visible.map((c) => `
      <article class="cmd-camp-row">
        <div>
          <span class="cmd-camp-cat">${c.category}</span>
          <h3>${c.title}</h3>
          <span class="cmd-camp-dates">${c.dates}</span>
        </div>
        <div><strong>${c.assigned}</strong><br/><small style="color:#566e60;">Volunteers</small></div>
        <div><span class="status-badge is-approved">${c.status}</span></div>
        <div>
          <div class="cmd-prog-top"><span>Progress</span><strong>${c.progress}%</strong></div>
          <div class="cmd-prog-track"><span style="width:${c.progress}%"></span></div>
        </div>
        <div class="cmd-row-actions">
          <button type="button" class="row-act-btn is-approve" data-boost-camp="${c.id}">+5% Progress</button>
        </div>
      </article>
    `).join("");
  }

  document.addEventListener("click", (e) => {
    const boost = e.target.closest("[data-boost-camp]");
    if (boost) {
      const c = campaigns.find((item) => item.id === Number(boost.getAttribute("data-boost-camp")));
      if (c) {
        c.progress = Math.min(100, c.progress + 5);
        if (c.progress === 100) c.status = "Completed";
        renderCampaigns();
        showToast(`${c.title} updated to ${c.progress}%`);
        addActivity(`Campaign Update: ${c.title}`, `Milestone advanced cleanly to ${c.progress}%.`);
      }
    }
  });

  // 07. Events Mini Calendar + Editable Agenda
  function renderCalendarAndEvents() {
    const grid = document.getElementById("cmdCalGrid");
    const agenda = document.getElementById("cmdEventAgenda");
    const eventDays = new Set(events.filter((ev) => !ev.cancelled).map((ev) => ev.day));

    if (grid) {
      let cells = "";
      for (let d = 1; d <= 31; d++) {
        const isEv = eventDays.has(d);
        const isSel = selectedCalendarDay === d;
        cells += `<button type="button" class="cmd-cal-day ${isEv ? "is-event" : ""} ${isSel ? "is-selected" : ""}" data-cal-day="${d}">${d}</button>`;
      }
      grid.innerHTML = cells;
    }

    if (agenda) {
      const list = events.filter((ev) => !selectedCalendarDay || ev.day === selectedCalendarDay);
      agenda.innerHTML = list.length
        ? list.map((ev) => `
          <article class="cmd-agenda-row ${ev.cancelled ? "is-cancelled" : ""}">
            <div class="cmd-agenda-info">
              <small>${ev.type} &middot; ${ev.dateLabel}</small>
              <strong>${ev.title} ${ev.cancelled ? "(Cancelled)" : ""}</strong>
              <span>${ev.venue} &middot; Attendance: <strong>${ev.rsvp}</strong></span>
            </div>
            <div class="cmd-row-actions">
              <button type="button" class="row-act-btn" data-edit-ev="${ev.id}">Edit Event</button>
              <button type="button" class="row-act-btn" data-cancel-ev="${ev.id}">${ev.cancelled ? "Restore" : "Cancel Event"}</button>
            </div>
          </article>
        `).join("")
        : `<p style="padding:18px;background:#fff;border-radius:14px;">No events scheduled for Dec ${selectedCalendarDay}.</p>`;
    }
  }

  document.addEventListener("click", (e) => {
    const calDayBtn = e.target.closest("[data-cal-day]");
    const editEvBtn = e.target.closest("[data-edit-ev]");
    const cancelEvBtn = e.target.closest("[data-cancel-ev]");

    if (calDayBtn) {
      const day = Number(calDayBtn.getAttribute("data-cal-day"));
      selectedCalendarDay = selectedCalendarDay === day ? null : day;
      renderCalendarAndEvents();
    }

    if (editEvBtn) {
      const evObj = events.find((item) => item.id === Number(editEvBtn.getAttribute("data-edit-ev")));
      if (evObj) {
        openModal(`Edit Event — ${evObj.title}`, `
          <form class="cmd-modal-form" id="editEvForm">
            <label>Event Title <input type="text" id="evEditTitle" value="${evObj.title}" required /></label>
            <label>Venue <input type="text" id="evEditVenue" value="${evObj.venue}" required /></label>
            <label>Attendance Count <input type="text" id="evEditRsvp" value="${evObj.rsvp}" required /></label>
            <button type="submit" class="cmd-btn-gold">Save Event Changes</button>
          </form>
        `);
        document.getElementById("editEvForm")?.addEventListener("submit", (e2) => {
          e2.preventDefault();
          evObj.title = document.getElementById("evEditTitle").value.trim();
          evObj.venue = document.getElementById("evEditVenue").value.trim();
          evObj.rsvp = document.getElementById("evEditRsvp").value.trim();
          closeModal();
          renderCalendarAndEvents();
          showToast("Event details updated.");
          addActivity(`Edited Event: ${evObj.title}`, `Updated venue/attendance at ${evObj.venue}.`);
        });
      }
    }

    if (cancelEvBtn) {
      const evObj = events.find((item) => item.id === Number(cancelEvBtn.getAttribute("data-cancel-ev")));
      if (evObj) {
        evObj.cancelled = !evObj.cancelled;
        renderCalendarAndEvents();
        showToast(evObj.cancelled ? `Cancelled "${evObj.title}".` : `Restored "${evObj.title}".`);
        addActivity(evObj.cancelled ? `Cancelled Event: ${evObj.title}` : `Restored Event: ${evObj.title}`, `Status updated by Administrator.`);
      }
    }
  });

  document.getElementById("cmdResetCalFilter")?.addEventListener("click", () => {
    selectedCalendarDay = null;
    renderCalendarAndEvents();
  });

  // 08. Kanban Board
  const lanes = ["Unassigned", "Assigned", "In Progress", "Completed"];

  function renderKanban() {
    lanes.forEach((lane) => {
      const laneEl = document.querySelector(`[data-lane="${lane}"]`);
      const countEl = document.querySelector(`[data-count-for="${lane}"]`);
      const laneTasks = tasks.filter((t) => {
        const q = globalSearchTerm.toLowerCase();
        const matchQ = !q || t.title.toLowerCase().includes(q) || t.owner.toLowerCase().includes(q);
        return t.lane === lane && matchQ;
      });
      if (countEl) countEl.textContent = String(laneTasks.length);
      if (!laneEl) return;

      const idx = lanes.indexOf(lane);
      laneEl.innerHTML = laneTasks.map((t) => `
        <div class="kanban-card">
          <span class="kanban-prio ${t.priority === "High" ? "is-high" : ""}">${t.priority} &middot; ${t.tag}</span>
          <strong>${t.title}</strong>
          <small>Owner: ${t.owner}</small>
          <div class="kanban-move-row">
            ${idx > 0 ? `<button type="button" data-move-task="${t.id}" data-move-dir="-1">&larr; Back</button>` : ""}
            ${idx < lanes.length - 1 ? `<button type="button" data-move-task="${t.id}" data-move-dir="1">Advance &rarr;</button>` : ""}
          </div>
        </div>
      `).join("");
    });
  }

  document.addEventListener("click", (e) => {
    const moveBtn = e.target.closest("[data-move-task]");
    if (moveBtn) {
      const t = tasks.find((item) => item.id === Number(moveBtn.getAttribute("data-move-task")));
      const dir = Number(moveBtn.getAttribute("data-move-dir"));
      if (t) {
        const nextIdx = Math.max(0, Math.min(lanes.length - 1, lanes.indexOf(t.lane) + dir));
        t.lane = lanes[nextIdx];
        renderKanban();
        showToast(`Moved task "${t.title}" to ${t.lane}.`);
        addActivity(`Task Status: ${t.title}`, `Moved to column "${t.lane}" (Owner: ${t.owner}).`);
      }
    }
  });

  // 10. Operations Activity Log
  function buildActivityHtml(items) {
    return items.map((act) => `
      <li class="cmd-timeline-entry">
        <div>
          <strong>${act.title}</strong>
          <span>${act.detail}</span>
        </div>
        <span class="cmd-timeline-time">${act.time}</span>
      </li>
    `).join("");
  }

  function renderActivities() {
    const list = document.getElementById("cmdActivityTimeline");
    if (list) list.innerHTML = buildActivityHtml(activities);
    const overviewList = document.getElementById("cmdOverviewActivityList");
    if (overviewList) overviewList.innerHTML = buildActivityHtml(activities.slice(0, 4));
  }

  // Modal Triggers (Create Campaign, Add Volunteer, Create Event, Assign Task, Publish News)
  function openCreateCampaignModal() {
    openModal("Create New Campaign", `
      <form class="cmd-modal-form" id="newCampModalForm">
        <label>Campaign Title <input type="text" id="ncTitle" required placeholder="e.g. Clean Marina Corridor 2027" /></label>
        <label>Category
          <select id="ncCat"><option>Environment</option><option>Education</option><option>Health</option><option>Awareness</option></select>
        </label>
        <label>Schedule Dates <input type="text" id="ncDates" required value="01 Jan 2027 – 30 Mar 2027" /></label>
        <label>Initial Volunteers <input type="number" id="ncVols" required value="120" /></label>
        <button type="submit" class="cmd-btn-gold">Launch Campaign</button>
      </form>
    `);
    document.getElementById("newCampModalForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const title = document.getElementById("ncTitle").value.trim();
      const category = document.getElementById("ncCat").value;
      const dates = document.getElementById("ncDates").value.trim();
      const assigned = Number(document.getElementById("ncVols").value) || 50;
      campaigns.unshift({ id: Date.now(), title, category, dates, assigned, progress: 12, status: "Active" });
      closeModal();
      renderCampaigns();
      showToast(`Created campaign "${title}".`);
      addActivity(`Launched Campaign: ${title}`, `${category} drive created with ${assigned} volunteers.`);
    });
  }

  function openAssignTaskModal(defaultOwner = "Ananya R.", defaultTag = "Community") {
    openModal("Assign Field Responsibility", `
      <form class="cmd-modal-form" id="newTaskForm">
        <label>Responsibility Title <input type="text" id="ntTitle" required placeholder="e.g.Coordinate Ward 113 Sign-In Booth" /></label>
        <label>Assign to Volunteer
          <select id="ntOwner">
            ${volunteers.map((v) => `<option ${v.name === defaultOwner ? "selected" : ""}>${v.name}</option>`).join("")}
            <option>Unassigned</option>
          </select>
        </label>
        <label>Tag <input type="text" id="ntTag" value="${defaultTag}" required /></label>
        <label>Priority <select id="ntPrio"><option>Normal</option><option>High</option></select></label>
        <button type="submit" class="cmd-btn-gold">Assign Responsibility</button>
      </form>
    `);
    document.getElementById("newTaskForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const title = document.getElementById("ntTitle").value.trim();
      const owner = document.getElementById("ntOwner").value;
      const tag = document.getElementById("ntTag").value.trim();
      const priority = document.getElementById("ntPrio").value;
      tasks.unshift({ id: Date.now(), title, owner, tag, priority, lane: owner === "Unassigned" ? "Unassigned" : "Assigned" });
      closeModal();
      renderKanban();
      showToast(`Assigned task to ${owner}.`);
      addActivity(`Task Assigned: ${title}`, `Assigned to ${owner} (${priority} priority).`);
    });
  }

  function openAddVolunteerModal() {
    openModal("Add New Volunteer", `
      <form class="cmd-modal-form" id="addVolForm">
        <label>Full Name <input type="text" id="nvName" required placeholder="e.g. Deepika S." /></label>
        <label>Email <input type="email" id="nvEmail" required placeholder="deepika@civicpulse.org" /></label>
        <label>Interest <select id="nvInt"><option>Education</option><option>Environment</option><option>Community</option><option>Health</option><option>Awareness</option></select></label>
        <label>Ward <input type="text" id="nvWard" required value="Ward 113 · Anna Salai" /></label>
        <button type="submit" class="cmd-btn-gold">Register Volunteer</button>
      </form>
    `);
    document.getElementById("addVolForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("nvName").value.trim();
      const email = document.getElementById("nvEmail").value.trim();
      const interest = document.getElementById("nvInt").value;
      const ward = document.getElementById("nvWard").value.trim();
      volunteers.unshift({ id: Date.now(), name, email, interest, ward, status: "Approved", hours: 0 });
      closeModal();
      renderVolunteers();
      showToast(`Added volunteer ${name}.`);
      addActivity(`Added Volunteer: ${name}`, `Assigned to ${interest} in ${ward}.`);
    });
  }

  function openCreateEventModal() {
    openModal("Create Scheduled Event", `
      <form class="cmd-modal-form" id="newEvForm">
        <label>Event Title <input type="text" id="neTitle" required placeholder="e.g. Community Budget Roundtable" /></label>
        <label>Type <select id="neType"><option>Public Meeting</option><option>Awareness Program</option><option>Community Gathering</option><option>Volunteer Meetup</option></select></label>
        <label>December Day (1–31) <input type="number" id="neDay" min="1" max="31" required value="28" /></label>
        <label>Venue <input type="text" id="neVenue" required value="Civic Commons Hall, Chennai" /></label>
        <button type="submit" class="cmd-btn-gold">Publish Event</button>
      </form>
    `);
    document.getElementById("newEvForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const title = document.getElementById("neTitle").value.trim();
      const type = document.getElementById("neType").value;
      const day = Math.min(31, Math.max(1, Number(document.getElementById("neDay").value) || 28));
      const venue = document.getElementById("neVenue").value.trim();
      events.unshift({ id: Date.now(), day, dateLabel: `${day} Dec 2026 · 10:00 AM`, title, type, venue, rsvp: "0 / 150", cancelled: false });
      closeModal();
      renderCalendarAndEvents();
      showToast(`Scheduled "${title}" on Dec ${day}.`);
      addActivity(`Created Event: ${title}`, `${type} added for Dec ${day} at ${venue}.`);
    });
  }

  function openPublishNewsModal() {
    openModal("Publish Announcement / Bulletin", `
      <form class="cmd-modal-form" id="pubNewsForm">
        <label>Headline <input type="text" id="pnTitle" required placeholder="e.g. New Ward 113 Evening Library Annex Open" /></label>
        <label>Summary <textarea id="pnDesc" rows="3" required placeholder="Brief dispatch summary for citizen readers..."></textarea></label>
        <button type="submit" class="cmd-btn-gold">Publish to Newsroom</button>
      </form>
    `);
    document.getElementById("pubNewsForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const title = document.getElementById("pnTitle").value.trim();
      const desc = document.getElementById("pnDesc").value.trim();
      closeModal();
      showToast(`Published dispatch: "${title}"`);
      addActivity(`Published News: ${title}`, desc);
    });
  }

  function exportCsvSummary() {
    const csvRows = [
      ["Section", "Title", "Metric / Status", "Details"],
      ...campaigns.map((c) => ["Campaign", c.title, `${c.progress}% (${c.status})`, `${c.assigned} volunteers`]),
      ...volunteers.map((v) => ["Volunteer", v.name, v.status, `${v.interest} - ${v.ward}`]),
    ];
    const csvText = csvRows.map((r) => r.map((f) => `"${String(f).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csvText], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "civicpulse-admin-report.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast("Exported civicpulse-admin-report.csv cleanly.");
    addActivity("Exported Operations Report", "Generated CSV report covering campaigns & volunteer roster.");
  }

  // Wire Buttons
  ["openCreateCampaignTop", "openCreateCampaignBtn", "qaNewCampaign"].forEach((id) => {
    document.getElementById(id)?.addEventListener("click", openCreateCampaignModal);
  });
  ["openAddVolunteerModal", "qaAddVolunteer"].forEach((id) => {
    document.getElementById(id)?.addEventListener("click", openAddVolunteerModal);
  });
  ["openCreateEventModal", "qaCreateEvent"].forEach((id) => {
    document.getElementById(id)?.addEventListener("click", openCreateEventModal);
  });
  ["openAssignTaskModal", "qaAssignTask"].forEach((id) => {
    document.getElementById(id)?.addEventListener("click", () => openAssignTaskModal());
  });
  ["openPublishNewsModal", "qaPublishNews"].forEach((id) => {
    document.getElementById(id)?.addEventListener("click", openPublishNewsModal);
  });
  ["exportAnalyticsBtn", "reportsDownloadBtn", "exportVolCsvBtn", "exportCampCsvBtn"].forEach((id) => {
    document.getElementById(id)?.addEventListener("click", exportCsvSummary);
  });

  document.getElementById("cmdTopProfileBtn")?.addEventListener("click", () => {
    switchAdminView("profile");
  });

  // Global Instant Search (Desktop + Mobile Collapsible Search Drawer)
  const adminDesktopSearch = document.getElementById("adminGlobalSearch");
  const adminMobileSearch = document.getElementById("adminMobileSearchInput");
  const adminMobileSearchBtn = document.getElementById("cmdMobileSearchBtn");
  const adminMobileSearchDrawer = document.getElementById("cmdMobileSearchDrawer");

  function syncAdminSearch(val) {
    globalSearchTerm = val.trim();
    if (adminDesktopSearch && adminDesktopSearch.value !== val) adminDesktopSearch.value = val;
    if (adminMobileSearch && adminMobileSearch.value !== val) adminMobileSearch.value = val;
    renderVolunteers();
    renderCampaigns();
    renderKanban();
  }

  adminDesktopSearch?.addEventListener("input", (e) => syncAdminSearch(e.target.value));
  adminMobileSearch?.addEventListener("input", (e) => syncAdminSearch(e.target.value));
  adminMobileSearchBtn?.addEventListener("click", () => {
    const isOpen = adminMobileSearchDrawer?.classList.toggle("is-open");
    adminMobileSearchBtn.setAttribute("aria-expanded", String(Boolean(isOpen)));
    if (isOpen) adminMobileSearch?.focus();
  });

  // Initial Hydrate
  renderCharts("quarter");
  renderVolunteers();
  renderCampaigns();
  renderCalendarAndEvents();
  renderKanban();
  renderActivities();

  if (window.CivicMotion) {
    const activePane = document.querySelector(".cmd-view-pane.is-active");
    if (activePane) window.CivicMotion.animateSection(activePane, true);
    window.CivicMotion.bindHover(document);
  }
})();
