(() => {
  const header = document.querySelector(".site-header");
  const hero = document.querySelector(".hero");
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".site-nav");

  if (header) {
    requestAnimationFrame(() => {
      header.classList.add("is-visible");
    });

    const pastCover = () => {
      if (hero) return hero.getBoundingClientRect().bottom <= 80;
      return window.scrollY > header.offsetHeight - 8;
    };

    const syncSticky = () => {
      const past = pastCover();
      const mobile = window.matchMedia("(max-width: 860px)").matches;

      if (past) {
        if (!header.classList.contains("is-sticky")) {
          header.classList.add("is-sticky");
          requestAnimationFrame(() => header.classList.add("is-bar"));
        }
      } else {
        header.classList.remove("is-bar", "is-sticky");
      }

      if (!hero && past && mobile) {
        document.body.style.paddingTop = `${header.offsetHeight}px`;
      } else {
        document.body.style.paddingTop = "";
      }
    };

    window.addEventListener("scroll", syncSticky, { passive: true });
    window.addEventListener("resize", syncSticky);
    syncSticky();
  }

  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  const lightbox = document.querySelector("[data-lightbox]");
  if (!lightbox) return;

  const img = lightbox.querySelector("img");
  const closeBtn = lightbox.querySelector(".lightbox-close");

  const close = () => {
    lightbox.classList.remove("is-open");
    img.removeAttribute("src");
    document.body.style.overflow = "";
  };

  document.querySelectorAll("[data-gallery] a").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      img.src = link.getAttribute("href");
      img.alt = link.querySelector("img")?.alt || "";
      lightbox.classList.add("is-open");
      document.body.style.overflow = "hidden";
    });
  });

  closeBtn?.addEventListener("click", close);
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) close();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") close();
  });
})();
