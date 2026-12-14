/* ==========================================================================
   CivicPulse User / Volunteer Dashboard Interactivity (js/user-dashboard.js)
   ========================================================================== */
(function () {
  "use strict";

  const toastEl = document.getElementById("usrToast");
  let toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-show"), 3200);
  }

  // Live Date
  const dateEl = document.getElementById("usrCurrentDate");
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

  // Theme Sync (Light & Forest Night Dark Lighting)
  const themeBtn = document.getElementById("usrThemeToggle");
  const darkSettingToggle = document.getElementById("usrDarkSettingToggle");

  function applyTheme(theme, announce) {
    const next = theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("civicpulse-theme", next);
    if (darkSettingToggle) darkSettingToggle.checked = next === "dark";
    if (announce) {
      showToast(next === "dark" ? "Switched to Forest Night Dark lighting" : "Switched to Warm Cream Light lighting");
    }
  }

  applyTheme(localStorage.getItem("civicpulse-theme") || document.documentElement.getAttribute("data-theme") || "light", false);

  themeBtn?.addEventListener("click", () => {
    const cur = document.documentElement.getAttribute("data-theme") || "light";
    applyTheme(cur === "dark" ? "light" : "dark", true);
  });

  darkSettingToggle?.addEventListener("change", () => {
    applyTheme(darkSettingToggle.checked ? "dark" : "light", true);
  });

  // Responsive Mobile Sidebar
  const sidebar = document.getElementById("usrSidebar");
  const backdrop = document.getElementById("usrSidebarBackdrop");
  const menuBtn = document.getElementById("usrMenuToggle");
  const closeBtn = document.getElementById("usrSidebarClose");

  function setSidebarOpen(open) {
    sidebar?.classList.toggle("is-open", open);
    backdrop?.classList.toggle("is-open", open);
  }

  menuBtn?.addEventListener("click", () => setSidebarOpen(true));
  closeBtn?.addEventListener("click", () => setSidebarOpen(false));
  backdrop?.addEventListener("click", () => setSidebarOpen(false));

  // Isolated Single-View Router
  let activeProfileName = "Ananya";
  const VIEW_META = {
    dashboard: { heading: () => `Welcome Back, ${activeProfileName}!`, subheading: "Track your verified civic hours, assigned shifts, campaigns, and community RSVPs." },
    campaigns: { heading: () => "My Joined & Open Campaigns", subheading: "Monitor drives you participate in and join upcoming ward campaigns." },
    assignments: { heading: () => "Assigned Field Responsibilities", subheading: "Check in to scheduled shifts, update completion status, and coordinate tasks." },
    events: { heading: () => "Events & Personal RSVPs", subheading: "Filter the December community calendar and manage your event passes." },
    hours: { heading: () => "Civic Hours & Recognition Ledger", subheading: "Log volunteer hours, track coordinator approvals, and export service records." },
    initiatives: { heading: () => "Ward Community Initiatives", subheading: "Endorse and support ongoing literacy, greening, and public health initiatives." },
    messages: { heading: () => "Coordinator Inbox & Support", subheading: "Review ward notices and send direct notes to your campaign coordinator." },
    profile: { heading: () => "My Volunteer Profile & Fields", subheading: "Keep your contact, ward, skills, emergency contact, and availability fields up to date." },
    settings: { heading: () => "Preferences & Lighting Controls", subheading: "Customize Dark/Light theme lighting, shift reminders, and ward notifications." },
  };

  let currentView = "dashboard";

  function switchUserView(viewId) {
    currentView = VIEW_META[viewId] ? viewId : "dashboard";
    let activePane = null;
    document.querySelectorAll("[data-view-panel]").forEach((pane) => {
      const isMatch = pane.getAttribute("data-view-panel") === currentView;
      pane.classList.toggle("is-active", isMatch);
      if (isMatch) activePane = pane;
    });
    document.querySelectorAll("#usrSidebar [data-usr-view]").forEach((nav) => {
      if (nav.classList.contains("cmd-nav-item")) {
        nav.classList.toggle("is-active", nav.getAttribute("data-usr-view") === currentView);
      }
    });
    const meta = VIEW_META[currentView];
    const headingEl = document.getElementById("usrViewHeading");
    const subheadingEl = document.getElementById("usrViewSubheading");
    if (headingEl) headingEl.textContent = meta.heading();
    if (subheadingEl) subheadingEl.textContent = meta.subheading;
    if (activePane && window.CivicMotion) {
      window.CivicMotion.animateSection(activePane, true);
      window.CivicMotion.bindHover(activePane);
    }
    setSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  document.querySelectorAll("[data-usr-view]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const id = trigger.getAttribute("data-usr-view");
      if (id) switchUserView(id);
    });
  });

  // Volunteer State Data
  let totalVerifiedHours = 34.5;
  let searchQuery = "";
  let campFilter = "all";
  let taskFilter = "all";
  let selectedDay = null;

  const campaigns = [
    { id: 1, title: "Education for All", category: "Education", ward: "Ward 113 · Anna Salai", dates: "15 Nov 2026 – 20 Feb 2027", progress: 78, myRole: "Evening Literacy Tutor", joined: true },
    { id: 2, title: "Green Tomorrow Drive", category: "Environment", ward: "Ward 125 · Mylapore", dates: "01 Dec 2026 – 15 Mar 2027", progress: 84, myRole: "Canopy Planting Squad", joined: true },
    { id: 3, title: "City Budget Assembly Outreach", category: "Civic Advocacy", ward: "Central Plaza Ward 113", dates: "10 Dec 2026 – 30 Dec 2026", progress: 66, myRole: "Accessibility Desk Volunteer", joined: true },
    { id: 4, title: "Healthy Communities Wellness Camp", category: "Health", ward: "Ward 101 · Anna Nagar", dates: "05 Jan 2027 – 18 Apr 2027", progress: 52, myRole: "Open Volunteer Slot", joined: false },
  ];

  const tasks = [
    { id: 201, title: "Canvass Route B-12 Signatures", campaign: "Green Tomorrow Drive", schedule: "Sat · 9:30 AM", ward: "Oakwood Plaza · Ward 125", coordinator: "Rahul K.", status: "Assigned" },
    { id: 202, title: "Town Hall Accessibility Desk", campaign: "City Budget Assembly Outreach", schedule: "Thu · 6:00 PM", ward: "Civic Auditorium · Ward 113", coordinator: "Kavitha R.", status: "In Progress" },
    { id: 203, title: "Resident Survey Follow-Up Calls", campaign: "Education for All", schedule: "Mon · Flexible", ward: "Remote Volunteer Portal", coordinator: "Priya N.", status: "Assigned" },
    { id: 204, title: "Library Reading Kit Inventory", campaign: "Education for All", schedule: "Completed · Dec 11", ward: "Anna Salai Hub · Ward 113", coordinator: "Priya N.", status: "Completed" },
  ];

  const events = [
    { id: 301, day: 18, dateLabel: "18 Dec 2026 · 04:00 PM", title: "City Budget Public Town Hall", category: "Public Meeting", venue: "Anna Salai Civic Auditorium", rsvped: true },
    { id: 302, day: 20, dateLabel: "20 Dec 2026 · 07:30 AM", title: "Green Canopy Neighborhood Drive", category: "Volunteer Activity", venue: "Mylapore Tank Park", rsvped: true },
    { id: 303, day: 24, dateLabel: "24 Dec 2026 · 10:00 AM", title: "Ward Literacy & Digital Workshop", category: "Workshop", venue: "Ward 113 Library Annex", rsvped: false },
    { id: 304, day: 27, dateLabel: "27 Dec 2026 · 09:00 AM", title: "Healthy Ward Preventative Screening", category: "Awareness Program", venue: "Central Community Center", rsvped: false },
  ];

  const hoursLog = [
    { date: "11 Dec 2026", campaign: "Education for All", notes: "Evening literacy tutoring & homework coaching for 18 students.", ward: "Ward 113", hours: 4.5, status: "Verified" },
    { date: "07 Dec 2026", campaign: "Green Tomorrow Drive", notes: "Tagged 42 saplings and recorded watering roster.", ward: "Ward 125", hours: 5.0, status: "Verified" },
    { date: "02 Dec 2026", campaign: "City Budget Assembly Outreach", notes: "Distributed ward town hall accessibility pamphlets.", ward: "Ward 113", hours: 3.0, status: "Verified" },
  ];

  const initiatives = [
    { id: 401, badge: "Education Support", title: "After-School Community Literacy Hubs", desc: "Free evening tutoring & digital reading access for 320+ neighborhood students.", lead: "Priya N. · Ward 113", progress: 82, endorsed: true },
    { id: 402, badge: "Environment", title: "Zero-Waste Street & Canopy Restoration", desc: "Native tree corridors, compost units & plastic-free ward markets.", lead: "Rahul K. · Ward 125", progress: 74, endorsed: false },
    { id: 403, badge: "Health Welfare", title: "Mobile Preventative Health Clinics", desc: "Bi-weekly blood donation drives, nutrition kits, and elder check-ups.", lead: "Meenakshi V. · Ward 101", progress: 91, endorsed: true },
  ];

  const messages = [
    { title: "Kavitha Ramanathan (Ward 113 HQ)", detail: "Thank you for confirming the Town Hall Accessibility Desk shift on Dec 20. Check-in starts 30 mins early.", time: "2 hrs ago" },
    { title: "Priya N. (Education Lead)", detail: "4.5 hours logged for Library Reading Kit Inventory have been verified and added to your Q4 certificate total.", time: "Yesterday" },
    { title: "Rahul Krishnan (Green Tomorrow)", detail: "Gloves and sapling route maps for Saturday B-12 canvass route are ready at Oakwood booth.", time: "2 days ago" },
  ];

  const notifs = [
    { id: 1, title: "Shift check-in opens soon: Town Hall Accessibility Desk", unread: true },
    { id: 2, title: "Verified 4.5 civic hours for Education for All", unread: true },
  ];

  // Modal helpers
  const modal = document.getElementById("usrModal");
  const modalTitle = document.getElementById("usrModalTitle");
  const modalBody = document.getElementById("usrModalBody");

  function openModal(title, html) {
    if (!modal || !modalTitle || !modalBody) return;
    modalTitle.textContent = title;
    modalBody.innerHTML = html;
    modal.classList.add("is-open");
  }

  function closeModal() {
    modal?.classList.remove("is-open");
  }

  document.getElementById("usrModalClose")?.addEventListener("click", closeModal);
  modal?.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });

  // Notifications popover
  const notifBtn = document.getElementById("usrNotifBtn");
  const notifPopover = document.getElementById("usrNotifPopover");
  const notifList = document.getElementById("usrNotifList");
  const notifCount = document.getElementById("usrNotifCount");

  function renderNotifs() {
    const unreadCount = notifs.filter((n) => n.unread).length;
    if (notifCount) {
      notifCount.textContent = String(unreadCount);
      notifCount.style.display = unreadCount ? "grid" : "none";
    }
    if (!notifList) return;
    if (!notifs.length) {
      notifList.innerHTML = `<p style="font-size:0.78rem;color:var(--cmd-muted);margin:0;">All alerts reviewed cleanly.</p>`;
      return;
    }
    notifList.innerHTML = notifs.map((n) => `
      <div class="cmd-notif-item">
        <span>${n.title}</span>
        <button type="button" data-dismiss-notif="${n.id}">${n.unread ? "Ack" : "Done"}</button>
      </div>
    `).join("");
    notifList.querySelectorAll("[data-dismiss-notif]").forEach((b) => {
      b.addEventListener("click", () => {
        const id = Number(b.getAttribute("data-dismiss-notif"));
        const target = notifs.find((x) => x.id === id);
        if (target) target.unread = false;
        renderNotifs();
      });
    });
  }

  notifBtn?.addEventListener("click", (e) => {
    e.stopPropagation();
    const isOpen = notifPopover?.classList.toggle("is-open");
    notifBtn.setAttribute("aria-expanded", String(Boolean(isOpen)));
  });

  document.addEventListener("click", (e) => {
    if (notifPopover && !notifPopover.contains(e.target) && e.target !== notifBtn) {
      notifPopover.classList.remove("is-open");
      notifBtn?.setAttribute("aria-expanded", "false");
    }
  });

  document.getElementById("usrMarkAllReadBtn")?.addEventListener("click", () => {
    notifs.forEach((n) => (n.unread = false));
    renderNotifs();
    notifPopover?.classList.remove("is-open");
    showToast("Marked all volunteer alerts as read.");
  });

  // Render Overview KPIs & Timeline
  function updateKpis() {
    const hoursEl = document.getElementById("usrKpiHours");
    const campsEl = document.getElementById("usrKpiCamps");
    const shiftsEl = document.getElementById("usrKpiShifts");
    const rsvpsEl = document.getElementById("usrKpiRsvps");
    const campBadge = document.getElementById("usrCampBadge");
    const shiftBadge = document.getElementById("usrShiftBadge");

    const joinedCount = campaigns.filter((c) => c.joined).length;
    const activeShiftCount = tasks.filter((t) => t.status !== "Completed").length;
    const rsvpCount = events.filter((ev) => ev.rsvped).length;

    if (hoursEl) hoursEl.textContent = `${totalVerifiedHours.toFixed(1)} hrs`;
    if (campsEl) campsEl.textContent = String(joinedCount);
    if (campBadge) campBadge.textContent = String(joinedCount);
    if (shiftsEl) shiftsEl.textContent = String(activeShiftCount);
    if (shiftBadge) shiftBadge.textContent = String(activeShiftCount);
    if (rsvpsEl) rsvpsEl.textContent = String(rsvpCount);
  }

  function renderTimeline() {
    const list = document.getElementById("usrOverviewTimeline");
    if (!list) return;
    const items = [
      ...hoursLog.slice(0, 2).map((h) => ({
        title: `Logged ${h.hours} hrs · ${h.campaign}`,
        detail: `${h.notes} (${h.status})`,
        time: h.date,
      })),
      ...tasks.filter((t) => t.status !== "Completed").slice(0, 2).map((t) => ({
        title: `Upcoming Shift: ${t.title}`,
        detail: `${t.ward} · Lead: ${t.coordinator}`,
        time: t.schedule,
      })),
    ];
    list.innerHTML = items.map((item) => `
      <li class="cmd-timeline-entry">
        <div>
          <strong>${item.title}</strong>
          <span>${item.detail}</span>
        </div>
        <span class="cmd-timeline-time">${item.time}</span>
      </li>
    `).join("");
  }

  // Render Campaigns
  function renderCampaigns() {
    const wrap = document.getElementById("usrCampaignList");
    if (!wrap) return;
    const q = searchQuery.toLowerCase();
    const rows = campaigns.filter((c) => {
      const matchesFilter = campFilter === "all" || (campFilter === "Joined" ? c.joined : !c.joined);
      const matchesQ = !q || c.title.toLowerCase().includes(q) || c.category.toLowerCase().includes(q) || c.ward.toLowerCase().includes(q);
      return matchesFilter && matchesQ;
    });

    if (!rows.length) {
      wrap.innerHTML = `<div class="cmd-agenda-row"><span>No campaigns match the selected filter.</span></div>`;
      return;
    }

    wrap.innerHTML = rows.map((c) => `
      <article class="cmd-camp-row">
        <div>
          <span class="cmd-camp-cat">${c.category}</span>
          <h3>${c.title}</h3>
          <span class="cmd-camp-dates">${c.ward}</span>
        </div>
        <div class="cmd-camp-dates">${c.dates}</div>
        <div class="cmd-camp-dates"><strong>${c.myRole}</strong></div>
        <div>
          <div class="cmd-prog-top"><span>Drive Progress</span><span>${c.progress}%</span></div>
          <div class="cmd-prog-track"><span style="width:${c.progress}%"></span></div>
        </div>
        <div class="cmd-row-actions">
          <button type="button" class="row-act-btn ${c.joined ? "" : "is-approve"}" data-toggle-join="${c.id}">
            ${c.joined ? "Joined" : "Join Drive"}
          </button>
        </div>
      </article>
    `).join("");

    wrap.querySelectorAll("[data-toggle-join]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = Number(btn.getAttribute("data-toggle-join"));
        const c = campaigns.find((x) => x.id === id);
        if (!c) return;
        c.joined = !c.joined;
        c.myRole = c.joined ? "Active Ward Volunteer" : "Open Volunteer Slot";
        updateKpis();
        renderCampaigns();
        showToast(c.joined ? `Joined "${c.title}" campaign.` : `Stepped back from "${c.title}".`);
      });
    });
  }

  document.querySelectorAll("[data-usr-camp-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-usr-camp-filter]").forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      campFilter = btn.getAttribute("data-usr-camp-filter") || "all";
      renderCampaigns();
    });
  });

  // Render Assigned Tasks / Shifts
  function renderTasks() {
    const tbody = document.getElementById("usrTaskTableBody");
    if (!tbody) return;
    const q = searchQuery.toLowerCase();
    const rows = tasks.filter((t) => {
      const matchesStatus = taskFilter === "all" || t.status === taskFilter;
      const matchesQ = !q || t.title.toLowerCase().includes(q) || t.campaign.toLowerCase().includes(q) || t.ward.toLowerCase().includes(q);
      return matchesStatus && matchesQ;
    });

    tbody.innerHTML = rows.map((t) => {
      const badgeCls = t.status === "Completed" ? "is-approved" : t.status === "In Progress" ? "is-review" : "is-pending";
      return `
        <tr>
          <td class="vol-cell-name"><strong>${t.title}</strong><small>Coordinator: ${t.coordinator}</small></td>
          <td>${t.campaign}</td>
          <td class="vol-cell-name"><strong>${t.schedule}</strong><small>${t.ward}</small></td>
          <td><span class="status-badge ${badgeCls}">${t.status}</span></td>
          <td>
            <div class="cmd-row-actions">
              ${t.status === "Assigned" ? `<button type="button" class="row-act-btn is-approve" data-shift-act="start" data-id="${t.id}">Check In</button>` : ""}
              ${t.status !== "Completed" ? `<button type="button" class="row-act-btn" data-shift-act="done" data-id="${t.id}">Mark Complete</button>` : `<button type="button" class="row-act-btn" data-shift-act="view" data-id="${t.id}">Verified</button>`}
            </div>
          </td>
        </tr>
      `;
    }).join("") || `<tr><td colspan="5">No assigned shifts match the current filter.</td></tr>`;

    tbody.querySelectorAll("[data-shift-act]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = Number(btn.getAttribute("data-id"));
        const act = btn.getAttribute("data-shift-act");
        const task = tasks.find((x) => x.id === id);
        if (!task) return;
        if (act === "start") {
          task.status = "In Progress";
          showToast(`Checked in for "${task.title}".`);
        } else if (act === "done") {
          task.status = "Completed";
          showToast(`Marked "${task.title}" completed!`);
        } else {
          showToast(`"${task.title}" verified by ${task.coordinator}.`);
        }
        updateKpis();
        renderTasks();
        renderTimeline();
      });
    });
  }

  document.querySelectorAll("[data-usr-task-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-usr-task-filter]").forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      taskFilter = btn.getAttribute("data-usr-task-filter") || "all";
      renderTasks();
    });
  });

  // Render Events & December Calendar
  function renderCalendarAndEvents() {
    const grid = document.getElementById("usrCalGrid");
    const agenda = document.getElementById("usrEventAgenda");
    if (grid) {
      const eventDays = new Set(events.map((e) => e.day));
      let html = `<span></span>`; // Dec 1 2026 starts Tuesday
      for (let d = 1; d <= 31; d++) {
        const cls = ["cmd-cal-day"];
        if (eventDays.has(d)) cls.push("is-event");
        if (selectedDay === d) cls.push("is-selected");
        html += `<button type="button" class="${cls.join(" ")}" data-usr-cal-day="${d}">${d}</button>`;
      }
      grid.innerHTML = html;
      grid.querySelectorAll("[data-usr-cal-day]").forEach((b) => {
        b.addEventListener("click", () => {
          const day = Number(b.getAttribute("data-usr-cal-day"));
          selectedDay = selectedDay === day ? null : day;
          renderCalendarAndEvents();
        });
      });
    }

    if (agenda) {
      const q = searchQuery.toLowerCase();
      const visible = events.filter((ev) => {
        const matchDay = !selectedDay || ev.day === selectedDay;
        const matchQ = !q || ev.title.toLowerCase().includes(q) || ev.venue.toLowerCase().includes(q);
        return matchDay && matchQ;
      });

      agenda.innerHTML = visible.map((ev) => `
        <article class="cmd-agenda-row">
          <div class="cmd-agenda-info">
            <small>${ev.category} &middot; ${ev.dateLabel}</small>
            <strong>${ev.title}</strong>
            <span>${ev.venue}</span>
          </div>
          <div class="cmd-row-actions">
            <button type="button" class="row-act-btn ${ev.rsvped ? "is-approve" : ""}" data-rsvp-id="${ev.id}">
              ${ev.rsvped ? "RSVP Confirmed" : "Reserve Spot"}
            </button>
            <button type="button" class="row-act-btn" data-pass-id="${ev.id}">View Pass</button>
          </div>
        </article>
      `).join("") || `<div class="cmd-agenda-row"><span>No scheduled events on December ${selectedDay}. Click "Show All Scheduled Events".</span></div>`;

      agenda.querySelectorAll("[data-rsvp-id]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const ev = events.find((x) => x.id === Number(btn.getAttribute("data-rsvp-id")));
          if (!ev) return;
          ev.rsvped = !ev.rsvped;
          updateKpis();
          renderCalendarAndEvents();
          showToast(ev.rsvped ? `RSVP confirmed for "${ev.title}".` : `Cancelled RSVP for "${ev.title}".`);
        });
      });

      agenda.querySelectorAll("[data-pass-id]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const ev = events.find((x) => x.id === Number(btn.getAttribute("data-pass-id")));
          if (!ev) return;
          openModal("Volunteer Event Entry Pass", `
            <div style="display:grid;gap:10px;font-size:0.9rem;line-height:1.55;">
              <strong style="font-size:1.08rem;color:var(--cmd-title-ink);">${ev.title}</strong>
              <div><strong>Date &amp; Time:</strong> ${ev.dateLabel}</div>
              <div><strong>Venue:</strong> ${ev.venue}</div>
              <div><strong>Volunteer Pass Holder:</strong> ${document.getElementById("profFullName")?.value || "Ananya Ramesh"} (CP-VOL-1048)</div>
              <div><strong>RSVP Status:</strong> ${ev.rsvped ? "Confirmed Entry" : "Not Yet Reserved"}</div>
            </div>
          `);
        });
      });
    }
  }

  document.getElementById("usrResetCalFilter")?.addEventListener("click", () => {
    selectedDay = null;
    renderCalendarAndEvents();
  });

  // Render Hours Ledger + Log Form
  function renderHoursLedger() {
    const tbody = document.getElementById("usrHoursTableBody");
    if (!tbody) return;
    tbody.innerHTML = hoursLog.map((entry) => `
      <tr>
        <td><strong>${entry.date}</strong></td>
        <td class="vol-cell-name"><strong>${entry.campaign} (${entry.ward})</strong><small>${entry.notes}</small></td>
        <td><strong>${entry.hours.toFixed(1)} hrs</strong></td>
        <td><span class="status-badge ${entry.status === "Verified" ? "is-approved" : "is-pending"}">${entry.status}</span></td>
      </tr>
    `).join("");
  }

  document.getElementById("usrLogHoursForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const campaign = document.getElementById("logHoursCampaign").value;
    const rawDate = document.getElementById("logHoursDate").value || "2026-12-14";
    const hours = Number(document.getElementById("logHoursCount").value) || 2;
    const ward = document.getElementById("logHoursWard").value.trim() || "Ward 113";
    const notes = document.getElementById("logHoursNotes").value.trim();
    const formattedDate = new Date(rawDate).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });

    hoursLog.unshift({ date: formattedDate, campaign, ward, notes, hours, status: "Pending Review" });
    totalVerifiedHours += hours;
    updateKpis();
    renderHoursLedger();
    renderTimeline();
    document.getElementById("logHoursNotes").value = "";
    showToast(`Submitted ${hours.toFixed(1)} hrs for ${campaign}!`);
  });

  // Export Hours CSV & Certificate Preview
  function exportHoursCsv() {
    const rows = [
      ["Date", "Campaign", "Ward", "Hours", "Status", "Notes"],
      ...hoursLog.map((h) => [h.date, h.campaign, h.ward, h.hours, h.status, h.notes]),
    ];
    const csvText = rows.map((r) => r.map((f) => `"${String(f).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csvText], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "civicpulse-volunteer-hours.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast("Downloaded civicpulse-volunteer-hours.csv");
  }

  function openCertificatePreview() {
    const name = document.getElementById("profFullName")?.value || "Ananya Ramesh";
    const ward = document.getElementById("profWard")?.value || "Ward 113";
    openModal("CivicPulse Service Certificate", `
      <div style="padding:20px;border-radius:14px;border:2px dashed var(--cmd-gold);background:var(--cmd-white);text-align:center;display:grid;gap:10px;">
        <span style="font-size:0.72rem;font-weight:800;letter-spacing:0.12em;color:var(--cmd-soft-ink);">OFFICIAL VOLUNTEER RECOGNITION</span>
        <h4 style="margin:0;font-family:var(--font-serif);font-size:1.45rem;color:var(--cmd-title-ink);">${name}</h4>
        <p style="margin:0;font-size:0.86rem;color:var(--cmd-muted);line-height:1.55;">
          Recognized for completing <strong>${totalVerifiedHours.toFixed(1)} civic service hours</strong> across ${ward} grassroots campaigns and neighborhood drives in 2026.
        </p>
        <div style="font-size:0.76rem;font-weight:800;color:var(--cmd-gold);background:var(--cmd-forest);padding:6px 12px;border-radius:999px;width:fit-content;margin:4px auto 0;">
          Verified Volunteer ID: CP-VOL-1048
        </div>
      </div>
    `);
  }

  document.getElementById("usrExportHoursBtn")?.addEventListener("click", exportHoursCsv);
  document.getElementById("usrPreviewCertBtn")?.addEventListener("click", openCertificatePreview);
  document.getElementById("usrQaCertificate")?.addEventListener("click", openCertificatePreview);
  ["usrQuickLogHoursBtn", "usrQaLogHours"].forEach((id) => {
    document.getElementById(id)?.addEventListener("click", () => switchUserView("hours"));
  });

  // Render Ward Initiatives
  function renderInitiatives() {
    const wrap = document.getElementById("usrInitiativeList");
    if (!wrap) return;
    wrap.innerHTML = initiatives.map((init) => `
      <div class="cmd-init-row">
        <div class="cmd-init-meta">
          <span class="cmd-init-badge">${init.badge}</span>
          <strong>${init.title}</strong>
          <p>${init.desc}</p>
        </div>
        <div class="cmd-init-team">
          <small>WARD COORDINATOR</small>
          <strong>${init.lead}</strong>
        </div>
        <div class="cmd-init-progress-col">
          <div class="cmd-prog-top"><span>${init.progress}% Target</span><button type="button" class="row-act-btn ${init.endorsed ? "is-approve" : ""}" data-endorse-id="${init.id}">${init.endorsed ? "Endorsed" : "Endorse"}</button></div>
          <div class="cmd-prog-track"><span style="width:${init.progress}%"></span></div>
        </div>
      </div>
    `).join("");

    wrap.querySelectorAll("[data-endorse-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = initiatives.find((x) => x.id === Number(btn.getAttribute("data-endorse-id")));
        if (!item) return;
        item.endorsed = !item.endorsed;
        renderInitiatives();
        showToast(item.endorsed ? `Endorsed "${item.title}".` : `Removed endorsement for "${item.title}".`);
      });
    });
  }

  // Render Coordinator Messages
  function renderMessages() {
    const list = document.getElementById("usrMessagesList");
    if (!list) return;
    list.innerHTML = messages.map((m) => `
      <li class="cmd-timeline-entry">
        <div>
          <strong>${m.title}</strong>
          <span>${m.detail}</span>
        </div>
        <span class="cmd-timeline-time">${m.time}</span>
      </li>
    `).join("");
  }

  document.getElementById("usrCoordinatorMsgForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const rec = document.getElementById("usrMsgRecipient").value;
    const subj = document.getElementById("usrMsgSubject").value.trim();
    const body = document.getElementById("usrMsgBody").value.trim();
    messages.unshift({ title: `Sent to ${rec} — ${subj}`, detail: body, time: "Just now" });
    renderMessages();
    e.target.reset();
    showToast("Message delivered to ward coordinator.");
  });

  // Volunteer Profile Fields Form Sync
  document.getElementById("usrProfileForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const fullName = document.getElementById("profFullName").value.trim() || "Ananya Ramesh";
    const ward = document.getElementById("profWard").value.trim() || "Ward 113";
    const interest = document.getElementById("profInterest").value;
    const avail = document.getElementById("profAvailability").value;

    activeProfileName = fullName.split(" ")[0] || fullName;
    const shortName = fullName.includes(" ") ? `${activeProfileName} ${fullName.split(" ")[1][0]}.` : fullName;

    const topName = document.getElementById("usrTopName");
    const topWard = document.getElementById("usrTopWard");
    const wardChip = document.getElementById("usrWardChip");
    const profTitle = document.getElementById("usrProfileTitle");
    const profMeta = document.getElementById("usrProfileMeta");
    const profBadge = document.getElementById("usrProfileBadge");

    if (topName) topName.textContent = shortName;
    if (topWard) topWard.textContent = `${ward.split("·")[0].trim()} · ${interest.split(" ")[0]}`;
    if (wardChip) wardChip.textContent = `${ward.split("·")[0].trim()} · Verified Volunteer`;
    if (profTitle) profTitle.textContent = fullName;
    if (profMeta) profMeta.textContent = `${interest} Volunteer · ${ward}`;
    if (profBadge) profBadge.textContent = `Verified Volunteer · ${avail}`;

    if (currentView === "dashboard") {
      const headingEl = document.getElementById("usrViewHeading");
      if (headingEl) headingEl.textContent = `Welcome Back, ${activeProfileName}!`;
    }

    showToast("Saved all volunteer profile & coordination fields.");
  });

  document.getElementById("usrTopProfileBtn")?.addEventListener("click", () => switchUserView("profile"));

  document.getElementById("usrAvailabilitySelect")?.addEventListener("change", (e) => {
    showToast(`Availability updated to: ${e.target.value}`);
  });

  // Global Search (Desktop + Mobile Collapsible Search Drawer)
  const usrDesktopSearch = document.getElementById("usrGlobalSearch");
  const usrMobileSearch = document.getElementById("usrMobileSearchInput");
  const usrMobileSearchBtn = document.getElementById("usrMobileSearchBtn");
  const usrMobileSearchDrawer = document.getElementById("usrMobileSearchDrawer");

  function syncUserSearch(val) {
    searchQuery = val.trim();
    if (usrDesktopSearch && usrDesktopSearch.value !== val) usrDesktopSearch.value = val;
    if (usrMobileSearch && usrMobileSearch.value !== val) usrMobileSearch.value = val;
    renderCampaigns();
    renderTasks();
    renderCalendarAndEvents();
  }

  usrDesktopSearch?.addEventListener("input", (e) => syncUserSearch(e.target.value));
  usrMobileSearch?.addEventListener("input", (e) => syncUserSearch(e.target.value));
  usrMobileSearchBtn?.addEventListener("click", () => {
    const isOpen = usrMobileSearchDrawer?.classList.toggle("is-open");
    usrMobileSearchBtn.setAttribute("aria-expanded", String(Boolean(isOpen)));
    if (isOpen) usrMobileSearch?.focus();
  });

  // Initial Hydrate
  updateKpis();
  renderNotifs();
  renderTimeline();
  renderCampaigns();
  renderTasks();
  renderCalendarAndEvents();
  renderHoursLedger();
  renderInitiatives();
  renderMessages();

  if (window.CivicMotion) {
    const activePane = document.querySelector(".cmd-view-pane.is-active");
    if (activePane) window.CivicMotion.animateSection(activePane, true);
    window.CivicMotion.bindHover(document);
  }
})();
