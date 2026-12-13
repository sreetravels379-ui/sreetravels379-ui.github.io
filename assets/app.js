(function () {
  var FORM_URL = "https://docs.google.com/forms/d/e/1FAIpQLSfbvSQOfNbTOVE0J-Y2poSPACvCihKNdfbIyGMrTBZinmiK6Q/formResponse";

  /* ── Mobile Drawer Toggle ── */
  var menuBtn = document.getElementById("stMenuToggle");
  var drawer = document.getElementById("stMobileDrawer");
  if (menuBtn && drawer) {
    menuBtn.addEventListener("click", function () {
      var isOpen = drawer.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });
  }

  /* ── Animated KPI Count-Up ── */
  var counters = document.querySelectorAll("[data-count]");
  if (counters.length > 0 && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        io.unobserve(el);
        var target = parseFloat(el.getAttribute("data-count") || "0");
        var suffix = el.getAttribute("data-suffix") || "";
        var prefix = el.getAttribute("data-prefix") || "";
        var decimals = (el.getAttribute("data-count") || "").indexOf(".") !== -1 ? 1 : 0;
        var start = 0;
        var duration = 900;
        var startTime = performance.now();

        function step(now) {
          var progress = Math.min((now - startTime) / duration, 1);
          var eased = 1 - Math.pow(1 - progress, 3);
          var current = start + (target - start) * eased;
          el.textContent = prefix + (decimals ? current.toFixed(1) : Math.round(current)) + suffix;
          if (progress < 1) {
            requestAnimationFrame(step);
          } else {
            el.textContent = prefix + target + suffix;
          }
        }
        requestAnimationFrame(step);
      });
    }, { threshold: 0.2 });

    counters.forEach(function (c) { io.observe(c); });
  }

  /* ── Set Default Min Date on Pickup Date ── */
  var dateInput = document.getElementById("bfDate");
  if (dateInput) {
    var today = new Date().toISOString().split("T")[0];
    dateInput.setAttribute("min", today);
    if (!dateInput.value) dateInput.value = today;
  }

  /* ── Quick Car Prefill Buttons ── */
  var prefillButtons = document.querySelectorAll("[data-prefill-cab]");
  prefillButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var cab = btn.getAttribute("data-prefill-cab");
      var cabSelect = document.getElementById("bfCab");
      if (cabSelect && cab) cabSelect.value = cab;
      var bookEl = document.getElementById("book-ride");
      if (bookEl) bookEl.scrollIntoView({ behavior: "smooth" });
    });
  });

  /* ── Functional Booking Form -> Google Form Email Dispatch (sreetravels379@gmail.com) ── */
  var form = document.getElementById("stBookingForm");
  var statusBox = document.getElementById("stFormStatus");
  if (form && statusBox) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = (document.getElementById("bfName") || {}).value || "";
      var phone = (document.getElementById("bfPhone") || {}).value || "";
      var pickup = (document.getElementById("bfPickup") || {}).value || "";
      var drop = (document.getElementById("bfDrop") || {}).value || "";
      var pax = (document.getElementById("bfPax") || {}).value || "Not specified";
      var cab = (document.getElementById("bfCab") || {}).value || "Swift Dzire (Sedan)";
      var pDate = (document.getElementById("bfDate") || {}).value || "";
      var pTime = (document.getElementById("bfTime") || {}).value || "Flexible";

      name = name.trim();
      phone = phone.replace(/\D/g, "").slice(-10);
      pickup = pickup.trim();
      drop = drop.trim();

      if (name.length < 2 || !/^[6-9]\d{9}$/.test(phone) || !pickup || !drop || !pDate) {
        statusBox.className = "bf-status show error";
        statusBox.innerHTML = "<strong>Please check your details:</strong> Enter your name, valid 10-digit mobile number, pickup, drop, and date.";
        return;
      }

      var submitBtn = form.querySelector("button[type='submit']");
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "DISPATCHING...";
      }

      var payload = new URLSearchParams();
      payload.append("entry.1041346621", name + " [GitHub Pages]");
      payload.append("entry.908055841", phone);
      payload.append("entry.393713426", pickup);
      payload.append("entry.361780490", drop);
      payload.append("entry.1735576812", pax);
      payload.append("entry.1214963402", cab);
      payload.append("entry.433610560", pDate);
      payload.append("entry.830537503", pTime);

      var refId = "ST-" + Math.floor(100000 + Math.random() * 900000);
      var waMsg = encodeURIComponent(
        "Hello Sree Travels, Booking Ref " + refId + " — " + name + " (+91 " + phone + "), " +
        pickup + " to " + drop + " | " + cab + " | " + pDate + " " + pTime + ". Please confirm availability."
      );

      fetch(FORM_URL, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: payload.toString()
      })
        .then(function () {
          statusBox.className = "bf-status show";
          statusBox.innerHTML =
            "<strong>Booking Locked! Ref ID: " + refId + "</strong> — Your trip details have been dispatched to <strong>sreetravels379@gmail.com</strong>. " +
            "Our 24/7 Jamshedpur desk will call +91 " + phone + " shortly. " +
            "<a href='https://wa.me/919204714249?text=" + waMsg + "' target='_blank' rel='noopener noreferrer' " +
            "style='display:inline-block;margin-top:8px;padding:6px 14px;border-radius:50px;background:#12803c;color:#fff;font-weight:700;text-decoration:none;'>Confirm Now on WhatsApp &rarr;</a>";
          form.reset();
          if (dateInput) dateInput.value = new Date().toISOString().split("T")[0];
        })
        .catch(function () {
          statusBox.className = "bf-status show error";
          statusBox.innerHTML = "Network error while sending. Please call <a href='tel:+919204714249' style='font-weight:700;text-decoration:underline;'>+91 92047 14249</a> or WhatsApp directly.";
        })
        .finally(function () {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = "BOOK NOW →";
          }
        });
    });
  }
})();
