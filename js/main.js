(function () {
  const toggle = document.querySelector(".nav-toggle");
  const links = document.querySelector(".nav-links");
  const navAnchors = document.querySelectorAll('.nav-links a[href^="#"]');
  const sections = document.querySelectorAll("main section[id]");

  function closeMenu() {
    if (!toggle || !links) return;
    links.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.textContent = "Menu";
  }

  function openMenu() {
    if (!toggle || !links) return;
    links.classList.add("is-open");
    toggle.setAttribute("aria-expanded", "true");
    toggle.textContent = "Close";
  }

  if (toggle && links) {
    toggle.addEventListener("click", function () {
      const expanded = toggle.getAttribute("aria-expanded") === "true";
      if (expanded) closeMenu();
      else openMenu();
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeMenu();
    });

    document.addEventListener("click", function (event) {
      if (!links.classList.contains("is-open")) return;
      if (links.contains(event.target) || toggle.contains(event.target)) return;
      closeMenu();
    });
  }

  document.querySelectorAll(".nav-links a").forEach(function (anchor) {
    anchor.addEventListener("click", function () {
      closeMenu();
    });
  });

  if ("IntersectionObserver" in window && sections.length) {
    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          const id = entry.target.id;
          navAnchors.forEach(function (anchor) {
            const match = anchor.getAttribute("href") === "#" + id;
            if (match) anchor.setAttribute("aria-current", "true");
            else anchor.removeAttribute("aria-current");
          });
        });
      },
      { rootMargin: "-40% 0px -50% 0px", threshold: 0.01 }
    );
    sections.forEach(function (section) {
      observer.observe(section);
    });
  }

  document.querySelectorAll("[data-download-cv]").forEach(function (control) {
    control.addEventListener("click", function (event) {
      const href = control.getAttribute("href");
      if (!href) return;
      event.preventDefault();
      fetch(href)
        .then(function (response) {
          if (!response.ok) throw new Error("CV download failed");
          return response.blob();
        })
        .then(function (blob) {
          const url = URL.createObjectURL(blob);
          const temp = document.createElement("a");
          temp.href = url;
          temp.download = "AlejandroPerez-ai-engineer.pdf";
          document.body.appendChild(temp);
          temp.click();
          temp.remove();
          URL.revokeObjectURL(url);
        })
        .catch(function () {
          window.location.href = href;
        });
    });
  });
})();
