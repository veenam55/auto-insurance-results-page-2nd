(function () {
  const journey = document.querySelector(".journey");
  const versionToggle = document.querySelector(".journey-version-toggle");

  function setVersion(version) {
    if (!journey || !versionToggle || (version !== "a" && version !== "b" && version !== "final")) return;
    journey.dataset.version = version;
    versionToggle.querySelectorAll("[data-set-version]").forEach((button) => {
      const on = button.getAttribute("data-set-version") === version;
      button.setAttribute("aria-checked", on ? "true" : "false");
      button.tabIndex = on ? 0 : -1;
    });
    document.querySelectorAll("[data-show-version]").forEach((panel) => {
      const panelVersion = panel.getAttribute("data-show-version");
      // Final uses A design/content, except panels marked data-hide-on-final
      const show =
        panelVersion === version ||
        (version === "final" &&
          panelVersion === "a" &&
          !panel.hasAttribute("data-hide-on-final"));
      panel.hidden = !show;
    });
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("v", version);
      window.history.replaceState(null, "", url);
    } catch (_) {}
  }

  if (versionToggle) {
    versionToggle.addEventListener("click", (event) => {
      const button = event.target.closest("[data-set-version]");
      if (!button || !versionToggle.contains(button)) return;
      event.preventDefault();
      setVersion(button.getAttribute("data-set-version"));
    });
    const initialVersion = new URLSearchParams(window.location.search).get("v");
    setVersion(initialVersion === "b" || initialVersion === "final" ? initialVersion : "a");
  }

  const match = document.getElementById("match-screen");
  const handoff = document.getElementById("handoff-screen");
  const offers = document.getElementById("offers");
  const dialog = document.getElementById("coverage-dialog");
  let handoffTimer = 0;

  function setFold(id, open) {
    document.querySelectorAll(".journey-offer-toggle").forEach((button) => {
      const panel = document.getElementById(button.getAttribute("aria-controls"));
      const isOpen = button.getAttribute("aria-controls") === id && open;
      button.setAttribute("aria-expanded", String(isOpen));
      if (panel) panel.hidden = !isOpen;
    });
  }

  function showMatch() {
    clearTimeout(handoffTimer);
    match.hidden = false;
    match.classList.add("is-in");
    handoff.hidden = true;
    handoff.classList.remove("is-in");
    window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
  }

  function showHandoff() {
    match.hidden = true;
    match.classList.remove("is-in");
    handoff.hidden = false;
    handoff.classList.remove("is-in");
    void handoff.offsetWidth;
    handoff.classList.add("is-in");
    handoff.scrollIntoView({ behavior: "smooth", block: "start" });
    clearTimeout(handoffTimer);
    handoffTimer = setTimeout(showMatch, 1600);
  }

  function openCoverage() {
    dialog.showModal();
  }

  const openCoverageBtn = document.getElementById("open-coverage");
  if (openCoverageBtn) openCoverageBtn.addEventListener("click", openCoverage);

  document.querySelectorAll("[data-open-coverage]").forEach((button) => {
    button.addEventListener("click", openCoverage);
  });

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });

  document.querySelectorAll("[data-close-coverage]").forEach((button) => {
    button.addEventListener("click", () => dialog.close());
  });

  document.querySelectorAll(".journey-offer-toggle").forEach((button) => {
    button.addEventListener("click", () => {
      const id = button.getAttribute("aria-controls");
      const open = button.getAttribute("aria-expanded") !== "true";
      setFold(id, open);
    });
  });

  document.querySelectorAll(".journey-offers-how").forEach((button) => {
    const wrap = button.closest(".journey-offers-how-wrap");
    button.addEventListener("click", () => {
      if (wrap.hasAttribute("data-open")) wrap.removeAttribute("data-open");
      else wrap.setAttribute("data-open", "");
    });
    button.addEventListener("blur", () => wrap.removeAttribute("data-open"));
  });

  const whatHappens = document.getElementById("what-happens");
  if (whatHappens) {
    whatHappens.addEventListener("click", () => {
      const article = offers.querySelector("article");
      if (!article) return;
      const button = article.querySelector(".journey-offer-toggle");
      if (button) setFold(button.getAttribute("aria-controls"), true);
      article.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  document.querySelectorAll("[data-quote]").forEach((button) => {
    button.addEventListener("click", showHandoff);
  });

  document.querySelector(".journey-wordmark").addEventListener("click", () => {
    if (!handoff.hidden) showMatch();
  });

  document.querySelector(".journey-wordmark").style.cursor = "pointer";

  document.querySelectorAll('a[href="#"]').forEach((link) => {
    link.addEventListener("click", (event) => event.preventDefault());
  });

  showMatch();
})();
