// Roni Sadgan — portfolio interactions
(() => {
  "use strict";

  document.documentElement.classList.add("js");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- footer year ---------- */
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- nav: scrolled state ---------- */
  const nav = document.getElementById("nav");
  const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 10);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- nav: mobile menu ---------- */
  const toggle = document.getElementById("navToggle");
  const menu = document.getElementById("navMenu");

  const setMenu = (open) => {
    menu.classList.toggle("is-open", open);
    nav.classList.toggle("menu-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };

  toggle.addEventListener("click", () => setMenu(!menu.classList.contains("is-open")));
  menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
  window.addEventListener("resize", () => { if (window.innerWidth > 760) setMenu(false); });

  /* ---------- nav: highlight current section ---------- */
  const links = [...menu.querySelectorAll('a[href^="#"]')];
  const sections = links
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);

  const spy = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((a) =>
          a.classList.toggle("is-active", a.getAttribute("href") === "#" + entry.target.id)
        );
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  sections.forEach((s) => spy.observe(s));

  /* ---------- toast ---------- */
  const toast = document.getElementById("toast");
  let toastTimer;
  const showToast = (msg) => {
    toast.textContent = msg;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2200);
  };

  /* ---------- photo lightbox ---------- */
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  if (lightbox && lightbox.showModal) {
    document.querySelectorAll(".gallery__btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const img = btn.querySelector("img");
        lightboxImg.src = btn.dataset.full;
        lightboxImg.alt = img.alt;
        lightbox.showModal();
      });
    });
    lightbox.querySelector(".lightbox__close").addEventListener("click", () => lightbox.close());
    // Clicking the dark backdrop (outside the photo) also closes it.
    lightbox.addEventListener("click", (e) => { if (e.target === lightbox) lightbox.close(); });
  }

  /* ---------- demo video ---------- */
  // The video only starts downloading when someone opens it (preload="none").
  const demoBox = document.getElementById("demoBox");
  const demoVideo = document.getElementById("demoVideo");
  const demoOpen = document.getElementById("demoOpen");
  if (demoBox && demoBox.showModal && demoOpen) {
    demoOpen.addEventListener("click", () => {
      demoBox.showModal();
      demoVideo.play().catch(() => {});
    });
    demoBox.querySelector(".lightbox__close").addEventListener("click", () => demoBox.close());
    demoBox.addEventListener("click", (e) => { if (e.target === demoBox) demoBox.close(); });
    demoBox.addEventListener("close", () => demoVideo.pause());
  } else if (demoOpen) {
    // Very old browsers without <dialog>: just open the file.
    demoOpen.addEventListener("click", () => { window.location.href = "assets/demo/automation-demo.mp4"; });
  }

  /* ---------- duck easter egg ---------- */
  const duck = document.getElementById("duck");
  if (duck) {
    // Start walking only once the footer is on screen.
    new IntersectionObserver((entries) => {
      entries.forEach((e) => duck.classList.toggle("is-walking", e.isIntersecting));
    }, { threshold: 0.2 }).observe(duck.closest(".footer"));

    const quacks = [
      "Quack! You found the QA duck 🦆",
      "Quack quack: no bugs found down here 🦆",
      "This duck has 100% test coverage 🦆",
      "Rubber-duck debugging, but walking 🦆",
    ];
    let q = 0;
    duck.addEventListener("click", () => {
      showToast(quacks[q++ % quacks.length]);
      duck.classList.remove("is-hopping");
      void duck.offsetWidth; // restart the hop animation
      duck.classList.add("is-hopping");
    });
  }

  /* ---------- copy phone ---------- */
  const phoneBtn = document.getElementById("copyPhone");
  if (phoneBtn) {
    phoneBtn.addEventListener("click", async () => {
      const phone = phoneBtn.dataset.phone;
      try {
        await navigator.clipboard.writeText(phone);
        showToast("Phone number copied: " + phone);
      } catch {
        window.location.href = "tel:" + phone.replace(/-/g, "");
      }
    });
  }

  /* ---------- animated terminal ---------- */
  const body = document.getElementById("terminalBody");
  const terminal = document.getElementById("terminal");
  const replay = document.getElementById("terminalReplay");

  // Each step: a typed command, or output lines printed one by one.
  // Test file names come from the real repo.
  const script = [
    { type: "cmd", text: "pytest -q" },
    { type: "tests", files: [
      ["sites/fintech/tests/test_login.py", 12, 6],
      ["sites/fintech/tests/test_transfers.py", 14, 14],
      ["sites/fintech/tests/test_wallet_and_persistence.py", 8, 20],
      ["sites/fintech/tests/test_financial_edge_cases.py", 10, 27],
      ["sites/fintech/tests/test_cross_page_flows.py", 6, 31],
      ["sites/saucedemo/tests/test_checkout.py", 9, 38],
      ["sites/saucedemo/tests/test_cart.py", 8, 44],
      ["sites/saucedemo/tests/test_sorting.py", 6, 49],
      ["sites/the_internet/tests/test_login.py", 7, 55],
      ["sites/the_internet/tests/test_checkboxes.py", 5, 59],
      ["tests/api/test_http_contract.py", 12, 69],
      ["tests/api/test_api_ui_state.py", 10, 77],
      ["tests/unit/test_drift.py", 9, 85],
      ["tests/unit/test_scanner.py", 13, 94],
      ["tests/unit/test_generator.py", 8, 100],
    ]},
    { type: "out", lines: [
      ["", ""],
      ["t-summary", "=== 422 passed, 11 xfailed in 304.12s (0:05:04) ==="],
    ]},
    { type: "cmd", text: "pom-scan --site fintech --verify" },
    { type: "out", lines: [
      ["t-dim", "scanning ", "t-path", "localhost:8766/dashboard", "t-dim", " ..."],
      ["t-pass", "✓ ", "", "34 locators checked, all unique and stable"],
      ["t-pass", "✓ ", "", "no drift found", "t-dim", " (exit 0)"],
    ]},
    { type: "cmd", text: "git push origin main" },
    { type: "out", lines: [
      ["t-dim", "→ GitHub Actions: ", "t-pass", "ci ✓", "t-dim", " · ", "t-pass", "drift check ✓"],
    ]},
  ];

  let runId = 0;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  const span = (cls, text) => {
    const s = document.createElement("span");
    if (cls) s.className = cls;
    s.textContent = text;
    return s;
  };

  // On phones the terminal is narrow, so use a short prompt and drop the
  // progress column instead of making the lines scroll sideways.
  const isNarrow = () => body.clientWidth < 560;

  const promptLine = () => {
    const line = document.createElement("div");
    if (isNarrow()) line.append(span("t-prompt", "$ "));
    else line.append(span("t-prompt", "roni@qa"), span("t-dim", ":~/pom-automation-playwright"), span("t-prompt", " $ "));
    return line;
  };

  const scrollBottom = () => { body.scrollTop = body.scrollHeight; };

  async function run() {
    const id = ++runId;
    body.textContent = "";
    const cursor = span("t-cursor", "");

    for (const step of script) {
      if (id !== runId) return;
      if (step.type === "cmd") {
        const line = promptLine();
        const cmd = span("t-cmd", "");
        line.append(cmd, cursor);
        body.append(line);
        await sleep(reduceMotion ? 0 : 450);
        for (const ch of step.text) {
          if (id !== runId) return;
          cmd.textContent += ch;
          scrollBottom();
          await sleep(reduceMotion ? 0 : 38 + Math.random() * 40);
        }
        await sleep(reduceMotion ? 0 : 350);
      } else if (step.type === "tests") {
        for (const [path, n, pct] of step.files) {
          if (id !== runId) return;
          const line = document.createElement("div");
          if (isNarrow()) {
            line.append(span("t-path", path.replace(/^sites\//, "").replace("/tests/", "/")), span("t-pass", " " + ".".repeat(Math.min(n, 8))));
          } else {
            const dots = " " + ".".repeat(n);
            const pad = " ".repeat(Math.max(2, 66 - path.length - dots.length));
            line.append(span("t-path", path), span("t-pass", dots), span("t-dim", pad + "[" + String(pct).padStart(3) + "%]"));
          }
          body.append(line);
          scrollBottom();
          await sleep(reduceMotion ? 0 : 140);
        }
      } else {
        for (const parts of step.lines) {
          if (id !== runId) return;
          const line = document.createElement("div");
          for (let i = 0; i < parts.length; i += 2) line.append(span(parts[i], parts[i + 1]));
          if (parts.length === 2 && parts[1] === "") line.innerHTML = "&nbsp;";
          body.append(line);
          scrollBottom();
          await sleep(reduceMotion ? 0 : 140);
        }
      }
    }
    if (id !== runId) return;
    const last = promptLine();
    last.append(cursor);
    body.append(last);
    scrollBottom();
  }

  if (body && terminal) {
    if ("IntersectionObserver" in window) {
      const start = new IntersectionObserver(
        (entries, obs) => {
          if (entries.some((e) => e.isIntersecting)) {
            obs.disconnect();
            run();
          }
        },
        { threshold: 0.3 }
      );
      start.observe(terminal);
    } else {
      run();
    }
    replay.addEventListener("click", run);
  }
})();
