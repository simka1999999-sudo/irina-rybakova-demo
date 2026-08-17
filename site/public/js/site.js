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

    let barTimer = 0;

    const syncSticky = () => {
      const past = pastCover();
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (past) {
        window.clearTimeout(barTimer);
        barTimer = 0;
        if (!hero && !header.classList.contains("is-sticky")) {
          document.body.style.paddingTop = `${header.offsetHeight}px`;
        }
        if (!header.classList.contains("is-sticky")) {
          header.classList.add("is-sticky");
          if (!reduce) header.classList.add("is-armed");
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              header.classList.remove("is-armed");
              header.classList.add("is-bar");
            });
          });
        } else {
          header.classList.remove("is-armed");
          header.classList.add("is-bar");
        }
        return;
      }

      if (!header.classList.contains("is-sticky") && !header.classList.contains("is-bar")) {
        return;
      }

      header.classList.remove("is-bar", "is-armed");
      const release = () => {
        barTimer = 0;
        header.classList.remove("is-sticky", "is-armed");
        document.body.style.paddingTop = "";
      };
      if (reduce) {
        window.clearTimeout(barTimer);
        release();
        return;
      }
      if (!barTimer) {
        barTimer = window.setTimeout(release, 650);
      }
    };

    window.addEventListener("scroll", syncSticky, { passive: true });
    window.addEventListener("resize", syncSticky);
    syncSticky();
  }

  const heroDown = document.querySelector("[data-hero-down]");
  if (heroDown) {
    heroDown.addEventListener("click", () => {
      const content = document.getElementById("content");
      if (!content) return;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const top = content.getBoundingClientRect().top + window.scrollY - 64;
      window.scrollTo({ top: Math.max(0, top), behavior: reduce ? "auto" : "smooth" });
    });
  }

  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  const fabRoot = document.createElement("div");
  fabRoot.innerHTML = `
    <div class="share-fab">
      <button class="share-fab__btn" type="button" title="Поделиться" aria-label="Поделиться" aria-expanded="false" aria-controls="share-card">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="M15 8.2 20 12l-5 3.8"/>
          <path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" d="M19.4 12H10a4.6 4.6 0 0 0-4.6 4.6V18"/>
        </svg>
      </button>
    </div>
    <div class="share-card" id="share-card" hidden>
      <div class="share-card__window" role="dialog" aria-modal="true" aria-labelledby="share-card-title">
        <button class="contact-card__close" type="button" data-share-close aria-label="Закрыть"></button>
        <h2 class="share-card__title" id="share-card-title">Поделиться ссылкой</h2>
        <div class="share-card__link">
          <input class="share-card__url" type="text" readonly value="" aria-label="Ссылка на страницу" />
          <button type="button" data-share-copy>
            <span data-share-copy-label>Скопировать</span>
          </button>
        </div>
        <div class="share-card__social">
          <a data-share="whatsapp" rel="noopener noreferrer" target="_blank" title="WhatsApp" aria-label="WhatsApp">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12.04 2C6.5 2 2 6.4 2 11.86c0 1.74.46 3.44 1.34 4.94L2 22l5.35-1.4a10.1 10.1 0 0 0 4.69 1.16h.01c5.54 0 10.04-4.4 10.04-9.86C22.09 6.4 17.58 2 12.04 2zm5.8 14.05c-.24.68-1.4 1.3-1.94 1.34-.5.04-1.12.06-1.81-.11-.42-.11-.95-.31-1.64-.6-2.89-1.25-4.77-4.16-4.92-4.35-.14-.2-1.18-1.57-1.18-3 0-1.42.74-2.12 1.01-2.41.26-.28.58-.35.77-.35h.56c.18 0 .42-.07.66.5.24.58.82 2 .89 2.15.07.14.12.31.02.5-.1.2-.14.31-.28.48-.14.16-.3.37-.42.5-.14.14-.29.29-.12.56.16.28.73 1.2 1.56 1.95 1.08.96 1.98 1.26 2.26 1.4.28.14.44.12.6-.07.16-.2.7-.81.88-1.09.18-.28.37-.23.62-.14.26.1 1.64.77 1.92.91.28.14.47.21.54.32.07.12.07.68-.17 1.36z"/></svg>
          </a>
          <a data-share="vk" rel="noopener noreferrer" target="_blank" title="ВКонтакте" aria-label="ВКонтакте">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12.8 17.5h-1.5s-3.3.2-6.2-4.6C2 8.3 3.4 8 3.4 8l1.7-.1s.4 0 .6.3c.3.3.8 1.4 1.3 2.2 1.2 1.8 1.8 2.2 2.2 2 .9-.3.6-2.7.6-2.7s0-1.2-.4-1.5c-.3-.2-.8-.3-1-.3.4-.6 1.2-.6 1.2-.6h2.7s.8.1 1 .5c.2.5 0 1.5 0 1.5s-.3 3.2.7 3.6c.7.3 2-.2 2.9-2 .8-1.6 1.4-3.3 1.4-3.3s.2-.4.5-.5.7-.1.7-.1l1.8.1s1 .1.5 1.1c-.4.8-1.8 3.8-1.8 3.8s-1.5 3-3.7 3c-.6 0-1.1-.1-1.1-.1s-.8-.1-1.5.6c-.5.5-.5 1.1-.5 1.1z"/></svg>
          </a>
          <a data-share="telegram" rel="noopener noreferrer" target="_blank" title="Telegram" aria-label="Telegram">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M21.7 3.3c-.3-.4-.8-.5-1.2-.3L2.6 10.4c-.5.2-.8.7-.7 1.2.1.5.6.9 1.1.9l4.8.3 1.8 5.7c.1.4.5.7.9.8h.1c.4 0 .7-.2.9-.5l2.5-3.4 4.5 3.4c.3.2.6.3.9.3.2 0 .4 0 .6-.1.4-.2.7-.6.7-1.1l1.5-13.2c.1-.5-.1-1-.5-1.3zM9.4 12.8 17 7.2l-6.4 6.9-.4 2.3-1.2-3.6h.4z"/></svg>
          </a>
          <a data-share="pinterest" rel="noopener noreferrer" target="_blank" title="Pinterest" aria-label="Pinterest">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 3a9 9 0 0 0-3.3 17.4c-.1-.7-.2-1.8 0-2.6l1.2-5s-.3-.6-.3-1.5c0-1.4.8-2.4 1.8-2.4.9 0 1.3.6 1.3 1.4 0 .9-.5 2.2-.8 3.4-.2 1 .5 1.8 1.5 1.8 1.8 0 3-2.3 3-5 0-2-1.4-3.5-3.9-3.5-2.8 0-4.5 2.1-4.5 4.4 0 .8.2 1.4.6 1.9l.1.2c.1.1.1.2 0 .4l-.2.8c0 .3-.2.4-.5.3-1.4-.6-2-2.2-2-4 0-3 2.5-6.6 7.4-6.6 4 0 6.6 2.8 6.6 5.8 0 4-2.2 7-5.5 7-1.1 0-2.1-.6-2.5-1.2l-.7 2.6c-.2.9-.8 2-1.2 2.7A9 9 0 1 0 12 3z"/></svg>
          </a>
        </div>
      </div>
    </div>
    <div class="contact-fab">
      <div class="contact-fab__label">
        <button type="button" data-contact-open>Контакты</button>
      </div>
      <button class="contact-fab__icon" type="button" data-contact-open aria-label="Открыть контакты" aria-expanded="false" aria-controls="contact-card">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path fill="currentColor" d="M4.5 4.2h15c1.2 0 2.2 1 2.2 2.2v8.4c0 1.2-1 2.2-2.2 2.2h-6.4l-4.7 3.5c-.5.4-1.2 0-1.2-.6v-2.9H4.5c-1.2 0-2.2-1-2.2-2.2V6.4c0-1.2 1-2.2 2.2-2.2z"/>
          <circle cx="8.6" cy="10.8" r="1.15" fill="#1e1e1e"/>
          <circle cx="12" cy="10.8" r="1.15" fill="#1e1e1e"/>
          <circle cx="15.4" cy="10.8" r="1.15" fill="#1e1e1e"/>
        </svg>
      </button>
    </div>
    <div class="contact-card" id="contact-card" hidden>
      <div class="contact-card__window" role="dialog" aria-modal="true" aria-labelledby="contact-card-name">
        <button class="contact-card__close" type="button" data-contact-close aria-label="Закрыть"></button>
        <img class="contact-card__avatar" src="/img/brand/hero-1200.jpg" width="100" height="100" alt="Ирина Рыбакова" />
        <div class="contact-card__bio">
          <h2 class="contact-card__name" id="contact-card-name">Ирина Рыбакова</h2>
          <p class="contact-card__role">Дизайнер интерьера</p>
        </div>
        <p class="contact-card__phone"><a href="tel:+79067141460">+7 906 714-14-60</a></p>
        <div class="contact-card__buttons">
          <a href="https://t.me/RYBAIR" rel="noopener noreferrer" target="_blank">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M21.7 3.3c-.3-.4-.8-.5-1.2-.3L2.6 10.4c-.5.2-.8.7-.7 1.2.1.5.6.9 1.1.9l4.8.3 1.8 5.7c.1.4.5.7.9.8h.1c.4 0 .7-.2.9-.5l2.5-3.4 4.5 3.4c.3.2.6.3.9.3.2 0 .4 0 .6-.1.4-.2.7-.6.7-1.1l1.5-13.2c.1-.5-.1-1-.5-1.3zM9.4 12.8 17 7.2l-6.4 6.9-.4 2.3-1.2-3.6h.4z"/></svg>
            Telegram
          </a>
          <a href="https://wa.me/79067141460" rel="noopener noreferrer" target="_blank">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12.04 2C6.5 2 2 6.4 2 11.86c0 1.74.46 3.44 1.34 4.94L2 22l5.35-1.4a10.1 10.1 0 0 0 4.69 1.16h.01c5.54 0 10.04-4.4 10.04-9.86C22.09 6.4 17.58 2 12.04 2zm5.8 14.05c-.24.68-1.4 1.3-1.94 1.34-.5.04-1.12.06-1.81-.11-.42-.11-.95-.31-1.64-.6-2.89-1.25-4.77-4.16-4.92-4.35-.14-.2-1.18-1.57-1.18-3 0-1.42.74-2.12 1.01-2.41.26-.28.58-.35.77-.35h.56c.18 0 .42-.07.66.5.24.58.82 2 .89 2.15.07.14.12.31.02.5-.1.2-.14.31-.28.48-.14.16-.3.37-.42.5-.14.14-.29.29-.12.56.16.28.73 1.2 1.56 1.95 1.08.96 1.98 1.26 2.26 1.4.28.14.44.12.6-.07.16-.2.7-.81.88-1.09.18-.28.37-.23.62-.14.26.1 1.64.77 1.92.91.28.14.47.21.54.32.07.12.07.68-.17 1.36z"/></svg>
            WhatsApp
          </a>
          <a href="https://max.ru/u/f9LHodD0cOJxHfu8KjsxrFGRqiX6DPIycXpQr8LpsFuOvH3KFoZt824fPyQ" rel="noopener noreferrer" target="_blank">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7 3h10a4 4 0 0 1 4 4v7.2a4 4 0 0 1-4 4h-3.2L9.5 21.4c-.6.4-1.5 0-1.5-.7V18.2H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zm1.6 5.2v5.1h1.7V11l1.6 2.3h.4L14 11v2.3h1.7V8.2H14l-2.1 3-2.1-3H8.6z"/></svg>
            Max
          </a>
          <a href="https://www.instagram.com/lady_rybakova/" rel="noopener noreferrer" target="_blank">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 7.2A4.8 4.8 0 1 0 16.8 12 4.8 4.8 0 0 0 12 7.2zm0 7.9A3.1 3.1 0 1 1 15.1 12 3.1 3.1 0 0 1 12 15.1zM17.9 6.9a1.12 1.12 0 1 1-1.12-1.12 1.12 1.12 0 0 1 1.12 1.12zM12 4.6c-1.5 0-4.7-.1-6 .4a3.7 3.7 0 0 0-2 2c-.5 1.3-.4 4.5-.4 6s-.1 4.7.4 6a3.7 3.7 0 0 0 2 2c1.3.5 4.5.4 6 .4s4.7.1 6-.4a3.7 3.7 0 0 0 2-2c.5-1.3.4-4.5.4-6s.1-4.7-.4-6a3.7 3.7 0 0 0-2-2c-1.3-.5-4.5-.4-6-.4zm0 14.8c-1.4 0-4.4.1-5.5-.3a2 2 0 0 1-1.1-1.1c-.4-1.1-.3-4.1-.3-5.5s-.1-4.4.3-5.5a2 2 0 0 1 1.1-1.1c1.1-.4 4.1-.3 5.5-.3s4.4-.1 5.5.3a2 2 0 0 1 1.1 1.1c.4 1.1.3 4.1.3 5.5s.1 4.4-.3 5.5a2 2 0 0 1-1.1 1.1c-1.1.4-4.1.3-5.5.3z"/></svg>
            Instagram
          </a>
        </div>
      </div>
    </div>
  `;
  document.body.append(...Array.from(fabRoot.children));

  const card = document.getElementById("contact-card");
  const openers = document.querySelectorAll("[data-contact-open]");
  const iconBtn = document.querySelector(".contact-fab__icon");
  let lastFocus = null;

  const openCard = () => {
    if (card.classList.contains("is-open")) return;
    closeShare();
    lastFocus = document.activeElement;
    card.hidden = false;
    card.classList.add("is-open");
    document.body.classList.add("contact-card-open");
    iconBtn?.setAttribute("aria-expanded", "true");
    card.querySelector("[data-contact-close]")?.focus();
  };

  const closeCard = () => {
    if (!card.classList.contains("is-open")) return;
    card.classList.remove("is-open");
    card.hidden = true;
    document.body.classList.remove("contact-card-open");
    iconBtn?.setAttribute("aria-expanded", "false");
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
  };

  openers.forEach((el) => el.addEventListener("click", openCard));
  card.querySelector("[data-contact-close]")?.addEventListener("click", closeCard);
  card.addEventListener("click", (event) => {
    if (event.target === card) closeCard();
  });
  const shareRoot = document.querySelector(".share-fab");
  const shareBtn = shareRoot?.querySelector(".share-fab__btn");
  const shareCard = document.getElementById("share-card");
  const shareCopy = shareCard?.querySelector("[data-share-copy]");
  const shareCopyLabel = shareCard?.querySelector("[data-share-copy-label]");
  const shareUrlInput = shareCard?.querySelector(".share-card__url");
  let shareCopyTimer = 0;

  const sharePayload = () => {
    const url = location.href.split("#")[0];
    const title = document.title.replace(/\s+/g, " ").trim();
    return { url, title, text: title };
  };

  const resetShareCopy = () => {
    window.clearTimeout(shareCopyTimer);
    if (shareCopyLabel) shareCopyLabel.textContent = "Скопировать";
    shareCopy?.classList.remove("is-copied");
  };

  const closeShare = () => {
    if (!shareCard || !shareCard.classList.contains("is-open")) return;
    shareCard.classList.remove("is-open");
    shareCard.hidden = true;
    document.body.classList.remove("share-card-open");
    shareBtn?.setAttribute("aria-expanded", "false");
    resetShareCopy();
    shareBtn?.focus();
  };

  const fillShareLinks = () => {
    const { url, title } = sharePayload();
    const encodedUrl = encodeURIComponent(url);
    const encodedText = encodeURIComponent(title);
    if (shareUrlInput) shareUrlInput.value = url;
    shareCard.querySelector('[data-share="telegram"]').href =
      `https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`;
    shareCard.querySelector('[data-share="whatsapp"]').href =
      `https://wa.me/?text=${encodedUrl}`;
    shareCard.querySelector('[data-share="vk"]').href =
      `https://vk.com/share.php?url=${encodedUrl}&title=${encodedText}`;
    shareCard.querySelector('[data-share="pinterest"]').href =
      `https://pinterest.com/pin/create/button/?url=${encodedUrl}&description=${encodedText}`;
  };

  const openShareMenu = () => {
    closeCard();
    fillShareLinks();
    resetShareCopy();
    shareCard.hidden = false;
    shareCard.classList.add("is-open");
    document.body.classList.add("share-card-open");
    shareBtn?.setAttribute("aria-expanded", "true");
    shareCard.querySelector("[data-share-close]")?.focus();
  };

  shareBtn?.addEventListener("click", () => {
    if (shareCard.classList.contains("is-open")) {
      closeShare();
      return;
    }
    openShareMenu();
  });

  shareCopy?.addEventListener("click", async () => {
    const url = sharePayload().url;
    try {
      await navigator.clipboard.writeText(url);
      if (shareCopyLabel) shareCopyLabel.textContent = "Скопировано!";
      shareCopy.classList.add("is-copied");
      window.clearTimeout(shareCopyTimer);
      shareCopyTimer = window.setTimeout(resetShareCopy, 1600);
    } catch {
      window.prompt("Скопируйте ссылку", url);
    }
  });

  shareCard?.querySelector("[data-share-close]")?.addEventListener("click", closeShare);
  shareCard?.addEventListener("click", (event) => {
    if (event.target === shareCard) closeShare();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (shareCard?.classList.contains("is-open")) {
      event.preventDefault();
      closeShare();
      return;
    }
    if (card.classList.contains("is-open")) {
      event.preventDefault();
      closeCard();
    }
  });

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
