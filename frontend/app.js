/**
 * KaamSetu — Unobtrusive Frontend Controller
 * Connects all pages without modifying existing HTML markup or classes.
 */
document.addEventListener("DOMContentLoaded", () => {
  const page = window.location.pathname.split("/").pop() || "index.html";

  // --- 1. CENTRALIZED STATE (localStorage) ---
  const defaultState = {
    user: {
      name: "Asha Kulkarni",
      mobile: "+91 98765 43210",
      email: "asha@example.com",
      city: "Pune",
      address: "Flat 402, Sunrise Residency, Baner, Pune 411045",
      savedProviders: ["Ramesh Patil", "Sunita Deshmukh"]
    },
    provider: {
      name: "Ramesh Patil",
      mobile: "+91 98234 56789",
      service: "Electrician",
      experience: 9,
      available: true,
      earningsWeek: 12450,
      jobsCompleted: 14,
      requests: [
        { id: "REQ-1", customer: "Asha Kulkarni", initials: "AK", detail: "Fan fitting · Baner · Today, 5 PM", status: "New" },
        { id: "REQ-2", customer: "Rohit Nair", initials: "RN", detail: "Switchboard repair · Aundh · Tomorrow, 11 AM", status: "New" }
      ]
    },
    bookings: [
      { id: "KS-20418", provider: "Imran Shaikh", initials: "IS", service: "Plumber", price: 349, time: "Today, 5:00 PM", status: "Confirmed", step: 2 },
      { id: "KS-20419", provider: "Sunita Deshmukh", initials: "SD", service: "Home cleaning", price: 599, time: "Tue, 9 Dec, 10:00 AM", status: "Pending", step: 1 },
      { id: "KS-20390", provider: "Ramesh Patil", initials: "RP", service: "Electrician", price: 418, time: "28 Nov, 2:00 PM", status: "Completed", step: 4 },
      { id: "KS-20312", provider: "Anil Jadhav", initials: "AJ", service: "AC repair", price: 449, time: "12 Nov, 11:00 AM", status: "Cancelled", step: 0 }
    ]
  };

  const state = JSON.parse(localStorage.getItem("kaamsetu_state")) || defaultState;
  const saveState = () => localStorage.setItem("kaamsetu_state", JSON.stringify(state));

  // --- 2. TOAST NOTIFICATION SYSTEM (No HTML changes needed) ---
  function showToast(message, isError = false) {
    let toast = document.getElementById("ks-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "ks-toast";
      Object.assign(toast.style, {
        position: "fixed", bottom: "24px", right: "24px", zIndex: "9999",
        padding: "12px 20px", borderRadius: "8px", color: "#fff",
        fontFamily: "'Hind', sans-serif", fontSize: "0.95rem", fontWeight: "500",
        boxShadow: "0 10px 25px rgba(0,0,0,0.2)", transition: "all 0.3s ease",
        opacity: "0", transform: "translateY(10px)"
      });
      document.body.appendChild(toast);
    }
    toast.style.background = isError ? "#dc2626" : "#1e293b";
    toast.textContent = message;
    requestAnimationFrame(() => {
      toast.style.opacity = "1";
      toast.style.transform = "translateY(0)";
    });
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateY(10px)";
    }, 3000);
  }

  // --- 3. GLOBAL NAVIGATION & SEARCH HANDLING ---
  const searchForm = document.querySelector("form.searchbar");
  if (searchForm) {
    searchForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const inputs = searchForm.querySelectorAll("input, select");
      const query = Array.from(inputs).map(el => el.value).filter(Boolean).join(" - ");
      localStorage.setItem("kaamsetu_last_search", query);
      window.location.href = searchForm.getAttribute("action") || "services.html";
    });
  }

  // Category Cards click tracking
  document.querySelectorAll(".card.cat").forEach(card => {
    card.addEventListener("click", () => {
      const catName = card.querySelector("b")?.textContent || "";
      localStorage.setItem("kaamsetu_selected_category", catName);
    });
  });

  // --- 4. PAGE-SPECIFIC LOGIC ---

  // A. LOGIN PAGE (login.html)
  if (page === "login.html") {
    const loginForm = document.querySelector(".auth-box form");
    if (loginForm) {
      loginForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const emailInput = loginForm.querySelector('input[type="text"]');
        const passInput = loginForm.querySelector('input[type="password"]');
        if (!emailInput.value.trim() || !passInput.value.trim()) {
          showToast("Please enter both email/mobile and password.", true);
          return;
        }
        localStorage.setItem("kaamsetu_role", "customer");
        showToast("Welcome back! Redirecting...");
        setTimeout(() => window.location.href = "customer-dashboard.html", 600);
      });

      const googleBtn = loginForm.querySelector('button[type="button"]');
      if (googleBtn) {
        googleBtn.addEventListener("click", () => {
          showToast("Authenticated with Google!");
          setTimeout(() => window.location.href = "customer-dashboard.html", 600);
        });
      }
    }
  }

  // B. BOOK SERVICE PAGE (book-service.html)
  if (page === "book-service.html") {
    const form = document.querySelector(".split form.card");
    const summaryCard = document.querySelector(".split aside.card");
    const serviceSelect = form?.querySelector("select");
    const addressArea = form?.querySelectorAll("textarea")[0];
    const problemArea = form?.querySelectorAll("textarea")[1];
    const dateInput = form?.querySelector('input[type="date"]');

    // Pre-fill saved address & default tomorrow's date
    if (addressArea && state.user.address) addressArea.value = state.user.address;
    if (dateInput) {
      const tomorrow = new Date(Date.now() + 86400000).toISOString().split("T")[0];
      dateInput.value = tomorrow;
      dateInput.min = tomorrow;
    }

    // Dynamic Price Summary Calculator
    if (serviceSelect && summaryCard) {
      const updateSummary = () => {
        const text = serviceSelect.options[serviceSelect.selectedIndex].text;
        const [serviceName, priceStr] = text.split("—").map(s => s.trim());
        const basePrice = parseInt(priceStr.replace(/[^\d]/g, ""), 10) || 349;
        const visitCharge = 49;
        const platformFee = 20;
        const total = basePrice + visitCharge + platformFee;

        const kvs = summaryCard.querySelectorAll(".kv");
        if (kvs.length >= 4) {
          kvs[0].querySelector("span").textContent = serviceName;
          kvs[0].querySelector("b").textContent = `₹${basePrice}`;
          kvs[3].querySelector("b").textContent = `₹${total}`;
        }
      };
      serviceSelect.addEventListener("change", updateSummary);
      updateSummary();
    }

    // Submit Booking
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        if (!addressArea.value.trim()) {
          showToast("Please enter your service address.", true);
          addressArea.focus();
          return;
        }
        const selectedSlot = form.querySelector('input[name="t"]:checked')?.nextElementSibling?.textContent || "9–11 AM";
        const serviceText = serviceSelect.options[serviceSelect.selectedIndex].text.split("—")[0].trim();
        const totalText = summaryCard.querySelector(".kv.tot b")?.textContent.replace(/[^\d]/g, "") || "418";

        const newBooking = {
          id: "KS-" + Math.floor(20500 + Math.random() * 900),
          provider: "Ramesh Patil",
          initials: "RP",
          service: `${serviceText} (${problemArea.value.trim() || "General check"})`,
          price: parseInt(totalText, 10),
          time: `${dateInput.value}, ${selectedSlot}`,
          status: "Pending",
          step: 1
        };

        state.bookings.unshift(newBooking);
        saveState();
        showToast("Booking confirmed! Redirecting to My Bookings...");
        setTimeout(() => window.location.href = "my-bookings.html", 800);
      });
    }
  }

  // C. MY BOOKINGS PAGE (my-bookings.html)
  if (page === "my-bookings.html") {
    const chips = document.querySelectorAll(".chips .chip");
    const bookingsContainer = document.querySelector("main .card");

    function renderBookings(filter = "All") {
      if (!bookingsContainer) return;
      const filtered = filter === "All"
        ? state.bookings
        : state.bookings.filter(b => {
            if (filter === "Upcoming") return b.status === "Confirmed" || b.status === "Pending";
            return b.status === filter;
          });

      if (filtered.length === 0) {
        bookingsContainer.innerHTML = `<p class="muted" style="padding:16px 0">No ${filter.toLowerCase()} bookings found.</p>`;
        return;
      }

      bookingsContainer.innerHTML = filtered.map(b => {
        const badgeClass = b.status === "Confirmed" ? "b-info" : b.status === "Pending" ? "b-wait" : b.status === "Completed" ? "b-ok" : "b-off";
        let actions = "";
        if (b.status === "Confirmed" || b.status === "Pending") {
          actions = `${b.status === "Confirmed" ? `<a class="btn btn-sm" href="#" data-action="reschedule" data-id="${b.id}">Reschedule</a>` : ""}
                     <a class="btn btn-sm btn-danger" href="#" data-action="cancel" data-id="${b.id}">Cancel</a>`;
        } else if (b.status === "Completed") {
          actions = `<a class="btn btn-sm btn-primary" href="#" data-action="rate" data-id="${b.id}">Rate & review</a>
                     <a class="btn btn-sm" href="book-service.html">Book again</a>`;
        } else {
          actions = `<a class="btn btn-sm" href="book-service.html">Book again</a>`;
        }

        return `<div class="row">
          <div class="av alt">${b.initials}</div>
          <div class="grow"><h4>${b.provider}</h4><div class="muted small">${b.service} · ₹${b.price} · ${b.time}</div></div>
          <span class="badge ${badgeClass}">${b.status}</span>
          <div class="acts">${actions}</div>
        </div>`;
      }).join("");
    }

    chips.forEach(chip => {
      chip.style.cursor = "pointer";
      chip.addEventListener("click", () => {
        chips.forEach(c => c.classList.remove("on"));
        chip.classList.add("on");
        renderBookings(chip.textContent.trim());
      });
    });

    // Event delegation for Cancel / Reschedule / Rate
    bookingsContainer?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-action]");
      if (!btn) return;
      e.preventDefault();
      const id = btn.dataset.id;
      const action = btn.dataset.action;
      const booking = state.bookings.find(b => b.id === id);
      if (!booking) return;

      if (action === "cancel") {
        if (confirm(`Cancel booking with ${booking.provider}?`)) {
          booking.status = "Cancelled";
          saveState();
          renderBookings(document.querySelector(".chip.on")?.textContent.trim() || "All");
          showToast("Booking cancelled.");
        }
      } else if (action === "reschedule") {
        const newTime = prompt("Enter preferred new date & time:", "Tomorrow, 11:00 AM");
        if (newTime) {
          booking.time = newTime;
          saveState();
          renderBookings(document.querySelector(".chip.on")?.textContent.trim() || "All");
          showToast("Booking rescheduled!");
        }
      } else if (action === "rate") {
        const rating = prompt(`Rate ${booking.provider} (1-5 stars):`, "5");
        if (rating) showToast(`Thanks! You rated ${booking.provider} ${rating}★`);
      }
    });

    renderBookings("All");
  }

  // D. CUSTOMER DASHBOARD (customer-dashboard.html)
  if (page === "customer-dashboard.html") {
    const h1 = document.querySelector(".pagehead h1");
    if (h1) h1.textContent = `Namaste, ${state.user.name.split(" ")[0]} 👋`;

    // Handle quick cancel on dashboard
    document.querySelectorAll(".btn-danger").forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        const row = btn.closest(".row");
        if (row && confirm("Cancel this upcoming booking?")) {
          row.querySelector(".badge").className = "badge b-off";
          row.querySelector(".badge").textContent = "Cancelled";
          btn.remove();
          showToast("Booking cancelled.");
        }
      });
    });
  }

  // E. CUSTOMER PROFILE (customer-profile.html)
  if (page === "customer-profile.html") {
    const forms = document.querySelectorAll("main form.card");
    const profileForm = forms[0];
    const passwordForm = forms[1];

    if (profileForm) {
      const inputs = profileForm.querySelectorAll("input, textarea");
      // Populate from state
      if (inputs.length >= 5) {
        inputs[0].value = state.user.name;
        inputs[1].value = state.user.mobile;
        inputs[2].value = state.user.email;
        inputs[3].value = state.user.city;
        inputs[4].value = state.user.address;
      }

      profileForm.addEventListener("submit", (e) => {
        e.preventDefault();
        state.user.name = inputs[0].value.trim();
        state.user.mobile = inputs[1].value.trim();
        state.user.email = inputs[2].value.trim();
        state.user.city = inputs[3].value.trim();
        state.user.address = inputs[4].value.trim();
        saveState();
        profileForm.querySelector("h3").textContent = state.user.name;
        showToast("Profile updated successfully!");
      });
    }

    if (passwordForm) {
      passwordForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const [p1, p2] = passwordForm.querySelectorAll('input[type="password"]');
        if (!p1.value || p1.value !== p2.value) {
          showToast("Passwords do not match or are empty.", true);
          return;
        }
        p1.value = "";
        p2.value = "";
        showToast("Password updated!");
      });
    }
  }

  // F. PROVIDER DETAIL (provider-detail.html)
  if (page === "provider-detail.html") {
    const saveBtn = document.querySelector("aside button.btn-block");
    if (saveBtn) {
      const updateSaveBtn = () => {
        const isSaved = state.user.savedProviders.includes("Ramesh Patil");
        saveBtn.textContent = isSaved ? "♥ Saved provider" : "♡ Save provider";
      };
      updateSaveBtn();
      saveBtn.addEventListener("click", () => {
        const idx = state.user.savedProviders.indexOf("Ramesh Patil");
        if (idx > -1) {
          state.user.savedProviders.splice(idx, 1);
          showToast("Removed from saved providers.");
        } else {
          state.user.savedProviders.push("Ramesh Patil");
          showToast("Ramesh Patil saved to your favorites!");
        }
        saveState();
        updateSaveBtn();
      });
    }
  }

  // G. PROVIDER DASHBOARD (provider-dashboard.html)
  if (page === "provider-dashboard.html") {
    const availSwitch = document.querySelector('.pagehead input[type="checkbox"]');
    if (availSwitch) {
      availSwitch.checked = state.provider.available;
      availSwitch.addEventListener("change", () => {
        state.provider.available = availSwitch.checked;
        saveState();
        showToast(availSwitch.checked ? "You are now online & visible for jobs." : "You are marked offline.");
      });
    }

    // Accept / Decline job requests
    document.querySelectorAll(".split .card:first-child .row").forEach(row => {
      const acceptBtn = row.querySelector(".btn-ok");
      const declineBtn = row.querySelector(".btn-danger");
      const badge = row.querySelector(".badge");

      acceptBtn?.addEventListener("click", (e) => {
        e.preventDefault();
        badge.className = "badge b-ok";
        badge.textContent = "Accepted";
        row.querySelector(".acts").innerHTML = `<span class="small muted">Confirmed</span>`;
        showToast("Job request accepted!");
      });

      declineBtn?.addEventListener("click", (e) => {
        e.preventDefault();
        row.style.opacity = "0.5";
        badge.className = "badge b-off";
        badge.textContent = "Declined";
        row.querySelector(".acts").innerHTML = "";
        showToast("Job request declined.");
      });
    });
  }

  // H. PROVIDER EARNINGS (provider-earnings.html)
  if (page === "provider-earnings.html") {
    const downloadBtn = document.querySelector(".card.mt .btn-sm");
    if (downloadBtn) {
      downloadBtn.addEventListener("click", (e) => {
        e.preventDefault();
        const csv = "Customer,Service,Date,Status,Amount\nAsha Kulkarni,Fan fitting,Today,Pending,418\nNitin Patil,Wiring check,5 Dec,Paid,999\nFarah Sayyed,Switchboard,3 Dec,Paid,449";
        const blob = new Blob([csv], { type: "text/csv" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "KaamSetu-Earnings-Statement.csv";
        a.click();
        showToast("Earnings statement downloaded!");
      });
    }
  }

  // I. PROVIDER PROFILE (provider-profile.html)
  if (page === "provider-profile.html") {
    const form = document.querySelector(".split form.card");
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        showToast("Provider profile & service details saved!");
      });
    }

    document.querySelectorAll(".upload").forEach(box => {
      box.style.cursor = "pointer";
      box.addEventListener("click", () => {
        const fileInput = document.createElement("input");
        fileInput.type = "file";
        fileInput.accept = "image/*,.pdf";
        fileInput.onchange = () => {
          if (fileInput.files.length) {
            box.textContent = `✓ Uploaded: ${fileInput.files[0].name}`;
            box.style.borderColor = "#16a34a";
            showToast("File uploaded for verification!");
          }
        };
        fileInput.click();
      });
    });
  }

  // Load Dynamic Popular Services Counts
async function loadPopularServiceCounts() {
    try {
        const response = await fetch(
            "http://localhost:5000/api/services/public-category-counts"
        );

        const data = await response.json();

        if (!data.success) {
            throw new Error("Unable to load category counts");
        }

        document.querySelectorAll("[data-category-count]").forEach(element => {
            const category = element.dataset.categoryCount;
            const count = data.counts[category] ?? 0;

            element.textContent = `${count} pros`;
        });

    } catch (error) {
        console.error("Popular Services Count Error:", error);

        document.querySelectorAll("[data-category-count]").forEach(element => {
            element.textContent = "0 pros";
        });
    }
}

if (page === "index.html") {
    loadPopularServiceCounts();
}
});