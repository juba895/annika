import { renderInstagram } from "./instagram.js?v=1";

const setText = (selector, value) => {
  const element = document.querySelector(selector);
  if (element && typeof value === "string") {
    element.textContent = value;
  }
};

const setLinkText = (selector, href, text) => {
  const element = document.querySelector(selector);
  if (!element || typeof href !== "string" || typeof text !== "string") return;
  element.href = href;
  element.textContent = text;
};

const setImage = (container, path, alt) => {
  if (!container || !path) return;

  const image = document.createElement("img");
  image.src = path;
  image.alt = alt;
  image.addEventListener("load", () => {
    container.replaceChildren(image);
  }, { once: true });
  image.addEventListener("error", () => {
    console.error(`Bild konnte nicht geladen werden: ${path}`);
  }, { once: true });
};

const setLogo = (selector, logo, brand) => {
  const element = document.querySelector(selector);
  if (!element) return;

  let image = element.querySelector("img");
  if (!image && !logo?.image) {
    element.textContent = brand ?? "";
    return;
  }
  if (!image) {
    image = document.createElement("img");
    element.replaceChildren(image);
  }
  image.alt = logo.alt ?? brand ?? "";
  if (logo?.image) image.src = logo.image;
  image.addEventListener("error", () => {
    console.error(`Logo konnte nicht geladen werden: ${logo.image}`);
  }, { once: true });
};

const setupMobileNavigation = (labels) => {
  const toggle = document.querySelector("#mobile-menu-toggle");
  const menu = document.querySelector("#mobile-menu");
  const closeButton = document.querySelector("#mobile-menu-close");
  const menuLinks = document.querySelector("#mobile-menu-links");
  const desktopNavigation = document.querySelector(".site-main-nav");
  if (!toggle || !menu || !closeButton || !menuLinks || !desktopNavigation) return;

  if (
    typeof labels?.openLabel !== "string" ||
    !labels.openLabel.trim() ||
    typeof labels.closeLabel !== "string" ||
    !labels.closeLabel.trim()
  ) {
    console.error("Beschriftungen für die mobile Navigation fehlen.");
    return;
  }

  menuLinks.replaceChildren(desktopNavigation.cloneNode(true));
  toggle.setAttribute("aria-label", labels.openLabel);
  closeButton.setAttribute("aria-label", labels.closeLabel);

  const resetToggle = () => {
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", labels.openLabel);
    toggle.focus();
  };
  const closeMenu = () => {
    if (!menu.open) return;
    menu.close();
    resetToggle();
  };

  toggle.addEventListener("click", () => {
    if (menu.open) return;
    menu.showModal();
    toggle.setAttribute("aria-expanded", "true");
    toggle.setAttribute("aria-label", labels.closeLabel);
    closeButton.focus();
  });
  closeButton.addEventListener("click", closeMenu);
  menu.addEventListener("cancel", (event) => {
    event.preventDefault();
    closeMenu();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !menu.open) return;
    event.preventDefault();
    closeMenu();
  });
  menu.addEventListener("close", resetToggle);
  menu.addEventListener("click", (event) => {
    if (event.target !== menu) return;
    const bounds = menu.getBoundingClientRect();
    if (
      event.clientX < bounds.left ||
      event.clientX > bounds.right ||
      event.clientY < bounds.top ||
      event.clientY > bounds.bottom
    ) {
      closeMenu();
    }
  });
  menuLinks.addEventListener("click", (event) => {
    if (event.target instanceof Element && event.target.closest("a")) closeMenu();
  });
};

const renderChapterNavigation = (chapters) => {
  const nav = document.querySelector("#chapter-nav");
  if (!nav) return;
  if (!Array.isArray(chapters) || chapters.length === 0) {
    console.error("Kapitel-Navigation ist nicht konfiguriert.");
    return;
  }

  const links = [];
  for (const chapter of chapters) {
    const target = typeof chapter.id === "string" ? document.getElementById(chapter.id) : null;
    if (!target || typeof chapter.label !== "string" || !chapter.label.trim()) {
      console.error("Ein Eintrag der Kapitel-Navigation ist ungültig.", chapter);
      continue;
    }

    const link = document.createElement("a");
    link.href = `#${chapter.id}`;
    link.setAttribute("aria-label", chapter.label);
    link.title = chapter.label;
    link.dataset.sectionId = chapter.id;
    nav.append(link);
    links.push(link);
  }

  if (links.length === 0) return;
  nav.hidden = false;

  const setActiveChapter = (id) => {
    for (const link of links) {
      if (link.dataset.sectionId === id) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    }
  };

  const observer = new IntersectionObserver((entries) => {
    const active = entries
      .filter((entry) => entry.isIntersecting)
      .sort((first, second) => first.boundingClientRect.top - second.boundingClientRect.top)[0];
    if (active) setActiveChapter(active.target.id);
  }, { rootMargin: "-42% 0px -42% 0px", threshold: 0 });

  for (const link of links) {
    observer.observe(document.getElementById(link.dataset.sectionId));
  }
};

const setupHorizontalScroller = (grid, previousButton, nextButton, itemSelector) => {
  const updateScrollButtons = () => {
    const hasOverflow = grid.scrollWidth > grid.clientWidth + 3;
    grid.classList.toggle("is-centered", !hasOverflow);
    previousButton.disabled = grid.scrollLeft <= 3;
    nextButton.disabled = grid.scrollLeft + grid.clientWidth >= grid.scrollWidth - 3;
  };

  const scrollGrid = (direction) => {
    const item = grid.querySelector(itemSelector);
    const gap = Number.parseFloat(getComputedStyle(grid).columnGap) || 0;
    const step = item ? item.getBoundingClientRect().width + gap : grid.clientWidth * 0.8;
    grid.scrollBy({ left: direction * step, behavior: "auto" });
    updateScrollButtons();
  };

  previousButton.addEventListener("click", () => scrollGrid(-1));
  nextButton.addEventListener("click", () => scrollGrid(1));
  grid.addEventListener("scroll", updateScrollButtons, { passive: true });
  grid.addEventListener("load", updateScrollButtons, true);
  const resizeObserver = new ResizeObserver(updateScrollButtons);
  resizeObserver.observe(grid);
  window.addEventListener("resize", updateScrollButtons);
  updateScrollButtons();
};

const setupBackToTop = () => {
  const button = document.querySelector(".back-to-top");
  const topSection = document.querySelector("#start");
  if (!button || !topSection) return;

  const observer = new IntersectionObserver(([entry]) => {
    button.hidden = entry.isIntersecting;
  });
  observer.observe(topSection);
};

const renderPortfolio = (items, navigation) => {
  const grid = document.querySelector("#portfolio-grid");
  if (!grid || !Array.isArray(items)) return;
  grid.replaceChildren();

  const previousButton = document.querySelector("#portfolio-previous");
  const nextButton = document.querySelector("#portfolio-next");
  if (!previousButton
    || !nextButton
    || !navigation?.trackLabel
    || !navigation?.previousLabel
    || !navigation?.nextLabel
    || !navigation?.galleryButtonLabel
    || !navigation?.galleryLoadingLabel
    || !navigation?.galleryErrorLabel
    || !navigation?.closeLabel
    || !navigation?.zoomLabel
    || !navigation?.closePhotoLabel
    || !navigation?.previousPhotoLabel
    || !navigation?.nextPhotoLabel
    ) {
    console.error("Portfolio-Navigation ist nicht vollständig konfiguriert.");
  } else {
    grid.setAttribute("aria-label", navigation.trackLabel);
    previousButton.setAttribute("aria-label", navigation.previousLabel);
    nextButton.setAttribute("aria-label", navigation.nextLabel);
  }

  const photoViewer = document.querySelector("#photo-viewer");
  const photoViewerGallery = document.querySelector("#photo-viewer-gallery");
  const photoViewerClose = document.querySelector("#photo-viewer-close");
  const photoDetail = document.querySelector("#photo-detail");
  const photoDetailImage = document.querySelector("#photo-detail-image");
  const photoDetailClose = document.querySelector("#photo-detail-close");
  const photoDetailPrevious = document.querySelector("#photo-detail-previous");
  const photoDetailNext = document.querySelector("#photo-detail-next");
  const galleries = new WeakMap();
  let viewerTrigger = null;
  let detailTrigger = null;
  let galleryPhotos = [];
  let imageObserver = null;
  let loadNearbyImages = null;

  const restoreViewerFocus = () => {
    const trigger = viewerTrigger;
    viewerTrigger = null;
    if (trigger?.isConnected) {
      setTimeout(() => trigger.focus({ preventScroll: true }), 0);
    }
  };

  const openViewer = (photos, title, trigger) => {
    galleryPhotos = photos;
    const figures = photos.map((photo, index) => {
      const figure = document.createElement("figure");
      figure.className = "photo-viewer-item";
      const image = document.createElement("img");
      image.alt = photo.alt;
      image.dataset.src = photo.src;
      image.addEventListener("error", () => {
        console.error(`Galeriefoto konnte nicht geladen werden: ${photo.src}`);
      }, { once: true });
      const zoomButton = document.createElement("button");
      zoomButton.type = "button";
      zoomButton.className = "photo-viewer-zoom";
      zoomButton.setAttribute("aria-label", `${photo.alt} – ${navigation.zoomLabel}`);
      zoomButton.dataset.photoIndex = String(index);
      zoomButton.append(image);
      figure.append(zoomButton);
      return figure;
    });

    photoViewer.setAttribute("aria-label", title);
    photoViewerGallery.setAttribute("aria-label", `${title} – Fotogalerie`);
    const columns = document.createElement("div");
    columns.className = "photo-viewer-columns";
    columns.append(...figures);
    photoViewerGallery.replaceChildren(columns);
    viewerTrigger = trigger;
    photoViewer.showModal();
    photoViewerGallery.scrollTop = 0;
    photoViewerGallery.focus({ preventScroll: true });

    const loadImage = (image) => {
      const source = image.dataset.src;
      if (!source) return;
      image.src = source;
      delete image.dataset.src;
    };
    loadNearbyImages = () => {
      const galleryBottom = photoViewerGallery.getBoundingClientRect().bottom + 300;
      figures.forEach((figure) => {
        const image = figure.querySelector("img");
        if (image.dataset.src && figure.getBoundingClientRect().top <= galleryBottom) {
          loadImage(image);
        }
      });
    };
    photoViewerGallery.addEventListener("scroll", loadNearbyImages, { passive: true });
    if ("IntersectionObserver" in window) {
      imageObserver = new IntersectionObserver((entries, observer) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          loadImage(entry.target.querySelector("img"));
          observer.unobserve(entry.target);
        }
      }, {
        root: photoViewerGallery,
        rootMargin: "300px 0px"
      });
      figures.forEach((figure) => imageObserver.observe(figure));
      loadNearbyImages();
    } else {
      loadNearbyImages();
    }
  };

  const updatePhotoDetail = (index) => {
    const photo = galleryPhotos[index];
    if (!photo) return;
    photoDetailImage.src = photo.src;
    photoDetailImage.alt = photo.alt;
    photoDetail.setAttribute("aria-label", photo.alt);
    photoDetailPrevious.disabled = galleryPhotos.length < 2;
    photoDetailNext.disabled = galleryPhotos.length < 2;
  };

  const openPhotoDetail = (index, trigger) => {
    if (!(photoDetail instanceof HTMLDialogElement)
      || !(photoDetailImage instanceof HTMLImageElement)) return;
    detailTrigger = trigger;
    updatePhotoDetail(index);
    photoDetail.showModal();
    photoDetailClose.focus();
  };

  const changePhotoDetail = (direction) => {
    const currentIndex = galleryPhotos.findIndex((photo) => photo.src === photoDetailImage.src);
    if (currentIndex < 0 || galleryPhotos.length < 2) return;
    const nextIndex = (currentIndex + direction + galleryPhotos.length) % galleryPhotos.length;
    updatePhotoDetail(nextIndex);
  };

  const loadGallery = async (directory, title) => {
    const folderUrl = new URL(directory, document.baseURI);
    const galleryRoot = new URL("images/gallery/", document.baseURI);
    if (folderUrl.origin !== galleryRoot.origin
      || !folderUrl.pathname.startsWith(galleryRoot.pathname)
      || !folderUrl.pathname.endsWith("/")) {
      throw new Error(`Ungültiger Galerie-Ordner: ${directory}`);
    }

    const response = await fetch(new URL("index.json", folderUrl));
    if (!response.ok) {
      throw new Error(`Galerie-Dateiliste konnte nicht geladen werden (HTTP ${response.status}).`);
    }
    const manifest = await response.json();
    const isImageName = (name) => typeof name === "string"
      && name.trim() === name
      && name !== "."
      && name !== ".."
      && !name.includes("/")
      && !name.includes("\\")
      && /\.(?:jpe?g|png|webp|avif)$/i.test(name);
    if (!Array.isArray(manifest.files) || manifest.files.length === 0 || !manifest.files.every(isImageName)) {
      throw new Error(`Galerie-Dateiliste ist ungültig oder leer: ${directory}`);
    }

    return manifest.files.map((name, index) => ({
      src: new URL(name, folderUrl).href,
      alt: `${title}, Foto ${index + 1}`
    }));
  };

  if (photoViewer instanceof HTMLDialogElement
    && photoViewerGallery instanceof HTMLElement
    && photoViewerClose instanceof HTMLButtonElement
    && photoDetail instanceof HTMLDialogElement
    && photoDetailImage instanceof HTMLImageElement
    && photoDetailClose instanceof HTMLButtonElement
    && photoDetailPrevious instanceof HTMLButtonElement
    && photoDetailNext instanceof HTMLButtonElement
    && navigation?.closeLabel) {
    photoViewerClose.setAttribute("aria-label", navigation.closeLabel);
    photoDetailClose.setAttribute("aria-label", navigation.closePhotoLabel);
    photoDetailPrevious.setAttribute("aria-label", navigation.previousPhotoLabel);
    photoDetailNext.setAttribute("aria-label", navigation.nextPhotoLabel);
    photoViewerClose.addEventListener("click", restoreViewerFocus);
    photoDetailClose.addEventListener("click", () => photoDetail.close());
    photoDetailPrevious.addEventListener("click", () => changePhotoDetail(-1));
    photoDetailNext.addEventListener("click", () => changePhotoDetail(1));
    photoDetailImage.addEventListener("error", () => {
      console.error(`Galeriefoto konnte nicht geladen werden: ${photoDetailImage.src}`);
    });
    photoDetail.addEventListener("click", (event) => {
      if (event.target === photoDetail) photoDetail.close();
    });
    photoDetail.addEventListener("close", () => {
      const trigger = detailTrigger;
      detailTrigger = null;
      if (trigger?.isConnected) trigger.focus({ preventScroll: true });
    });
    photoDetail.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        photoDetail.close();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        changePhotoDetail(-1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        changePhotoDetail(1);
      }
    });
    let touchStartX = null;
    photoDetail.addEventListener("touchstart", (event) => {
      touchStartX = event.changedTouches.length === 1
        ? event.changedTouches[0].clientX
        : null;
    }, { passive: true });
    photoDetail.addEventListener("touchend", (event) => {
      if (touchStartX === null || event.changedTouches.length !== 1) return;
      const distance = event.changedTouches[0].clientX - touchStartX;
      touchStartX = null;
      if (Math.abs(distance) >= 45) changePhotoDetail(distance < 0 ? 1 : -1);
    }, { passive: true });
    photoViewerGallery.addEventListener("click", (event) => {
      if (!(event.target instanceof Element)) return;
      const zoomButton = event.target.closest(".photo-viewer-zoom");
      if (!zoomButton) return;
      openPhotoDetail(Number(zoomButton.dataset.photoIndex), zoomButton);
    });
    grid.addEventListener("click", async (event) => {
      const photoButton = event.target.closest(".portfolio-photo");
      if (!photoButton) return;
      const gallery = galleries.get(photoButton);
      if (!gallery) {
        openViewer([{
          src: photoButton.dataset.photo,
          alt: photoButton.dataset.photoAlt
        }], photoButton.dataset.photoAlt, photoButton);
        return;
      }

      const status = photoButton.closest(".portfolio-card").querySelector(".portfolio-gallery-status");
      photoButton.disabled = true;
      photoButton.setAttribute("aria-busy", "true");
      photoButton.setAttribute("aria-label", `${navigation.galleryLoadingLabel}: ${gallery.title}`);
      status.textContent = navigation.galleryLoadingLabel;
      status.hidden = false;
      try {
        const photos = await loadGallery(gallery.directory, gallery.title);
        openViewer(photos, gallery.title, photoButton);
        status.hidden = true;
      } catch (error) {
        console.error(`Galerie konnte nicht geladen werden: ${gallery.directory}`, error);
        status.textContent = navigation.galleryErrorLabel;
      } finally {
        photoButton.disabled = false;
        photoButton.removeAttribute("aria-busy");
        photoButton.setAttribute("aria-label", `${navigation.galleryButtonLabel}: ${gallery.title}`);
      }
    });
    photoViewer.addEventListener("click", (event) => {
      if (event.target === photoViewer) {
        photoViewer.close();
        restoreViewerFocus();
      }
    });
    photoViewer.addEventListener("close", () => {
      imageObserver?.disconnect();
      imageObserver = null;
      if (loadNearbyImages) {
        photoViewerGallery.removeEventListener("scroll", loadNearbyImages);
        loadNearbyImages = null;
      }
      restoreViewerFocus();
    });
    document.addEventListener("keydown", (event) => {
      if (!photoViewer.open || photoDetail.open) return;
      if (event.key === "Escape") {
        event.preventDefault();
        photoViewer.close();
        restoreViewerFocus();
      }
    });
  } else {
    console.error("Fotoansicht ist nicht vollständig konfiguriert.");
  }

  for (const item of items) {
    if (typeof item.title !== "string" || typeof item.description !== "string") {
      console.error("Ein Portfolio-Eintrag hat keinen gültigen Titel oder Beschreibung.");
      continue;
    }

    const galleryDirectory = typeof item.gallery === "string" && item.gallery.trim()
      ? item.gallery
      : null;
    const card = document.createElement("article");
    card.className = "portfolio-card";

    const imageContainer = document.createElement("div");
    imageContainer.className = "image-placeholder";
    imageContainer.setAttribute("aria-hidden", "true");
    const placeholder = document.createElement("span");
    placeholder.textContent = item.image ? "Bild wird geladen …" : "Eigenes Foto hier einfügen";
    imageContainer.append(placeholder);
    setImage(imageContainer, item.image, item.title);

    if (item.image) {
      const photoButton = document.createElement("button");
      photoButton.type = "button";
      photoButton.className = "portfolio-photo";
      photoButton.setAttribute("aria-label", galleryDirectory
        ? `${navigation.galleryButtonLabel}: ${item.title}`
        : `${item.title} – Foto vergrößern`);
      photoButton.dataset.photo = item.image;
      photoButton.dataset.photoAlt = item.title;
      photoButton.append(imageContainer);
      card.append(photoButton);
      if (galleryDirectory) {
        galleries.set(photoButton, { directory: galleryDirectory, title: item.title });
      }
    } else {
      card.append(imageContainer);
    }

    const title = document.createElement("h3");
    title.textContent = item.title;
    const description = document.createElement("p");
    description.textContent = item.description;

    card.append(title, description);
    if (galleryDirectory && item.image) {
      const status = document.createElement("p");
      status.className = "portfolio-gallery-status";
      status.setAttribute("role", "status");
      status.hidden = true;
      card.append(status);
    } else if (item.gallery !== undefined) {
      console.error(`Der Galerie-Ordner für „${item.title}“ ist ungültig.`);
    }
    grid.append(card);
  }

  if (previousButton && nextButton) {
    setupHorizontalScroller(grid, previousButton, nextButton, ".portfolio-card");
  }
};

const renderContact = (contact) => {
  const form = document.querySelector("#contact-form");
  const status = document.querySelector("#contact-form-status");
  const copy = contact?.form;
  const recipient = typeof contact?.email === "string" ? contact.email.trim() : "";
  if (!form || !status) return;

  const copyKeys = ["requiredTitle", "optionalTitle", "nameLabel", "messageLabel", "eventLabel", "dateLabel", "timeLabel", "locationLabel", "peopleLabel", "sourceLabel", "submitLabel", "subject"];
  const eventOptions = Array.isArray(copy?.eventOptions)
    && copy.eventOptions.length > 1
    && copy.eventOptions.every((option) => typeof option.value === "string" && typeof option.label === "string");
  if (!recipient.includes("@") || !copyKeys.every((key) => typeof copy?.[key] === "string" && copy[key].trim()) || !eventOptions) {
    console.error("Kontaktformular ist nicht vollständig konfiguriert.");
    form.hidden = true;
    status.textContent = "Das Kontaktformular ist derzeit nicht verfügbar.";
    return;
  }

  setText("#contact-required-title", copy.requiredTitle);
  setText("#contact-optional-title", copy.optionalTitle);
  setText("#contact-name-label", copy.nameLabel);
  setText("#contact-message-label", copy.messageLabel);
  setText("#contact-event-label", copy.eventLabel);
  setText("#contact-date-label", copy.dateLabel);
  setText("#contact-time-label", copy.timeLabel);
  setText("#contact-location-label", copy.locationLabel);
  setText("#contact-people-label", copy.peopleLabel);
  setText("#contact-source-label", copy.sourceLabel);
  setText("#contact-submit", copy.submitLabel);

  const eventSelect = document.querySelector("#contact-event");
  eventSelect.replaceChildren();
  for (const item of copy.eventOptions) {
    const option = document.createElement("option");
    option.value = item.value;
    option.textContent = item.label;
    option.selected = item.value === "";
    option.disabled = item.value === "";
    eventSelect.append(option);
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const formatDetail = (label, value) => `${label.toLocaleUpperCase("de-DE")}: ${value}`;
    const details = [
      { label: copy.eventLabel, value: data.get("event") },
      { label: copy.dateLabel, value: data.get("date") },
      { label: copy.timeLabel, value: data.get("time") },
      { label: copy.locationLabel, value: data.get("location") },
      { label: copy.peopleLabel, value: data.get("people") },
      { label: copy.sourceLabel, value: data.get("source") }
    ].filter((detail) => typeof detail.value === "string" && detail.value.trim());
    const body = [
      formatDetail(copy.nameLabel, data.get("name")),
      ...details.map((detail) => formatDetail(detail.label, detail.value)),
      "",
      copy.messageLabel.toLocaleUpperCase("de-DE"),
      "------------------------------",
      String(data.get("message"))
    ].join("\n");
    const mailto = `mailto:${recipient}?subject=${encodeURIComponent(copy.subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = mailto;
  });
};

const renderFooterSocials = (instagram, socials) => {
  const links = [
    {
      selector: "#footer-instagram-link",
      url: instagram?.profileUrl,
      label: socials?.instagramLabel,
      hostname: "www.instagram.com"
    },
    {
      selector: "#footer-facebook-link",
      url: socials?.facebookUrl,
      label: socials?.facebookLabel,
      hostname: "www.facebook.com"
    }
  ];

  for (const { selector, url, label, hostname } of links) {
    const link = document.querySelector(selector);
    if (!link) continue;

    try {
      const profileUrl = new URL(url);
      if (
        profileUrl.protocol !== "https:" ||
        profileUrl.hostname !== hostname ||
        typeof label !== "string" ||
        label.trim() === ""
      ) {
        throw new Error("Ungültige Social-Media-Link-Konfiguration.");
      }
      link.href = profileUrl.href;
      link.setAttribute("aria-label", label);
      link.hidden = false;
    } catch (error) {
      console.error("Social-Media-Link konnte nicht eingerichtet werden:", error);
      link.hidden = true;
    }
  }
};

const renderLegalSections = (sections) => {
  const container = document.querySelector("#imprint-legal-sections");
  if (!container) return;

  const appendParagraphs = (parent, paragraphs) => {
    for (const text of paragraphs) {
      const paragraph = document.createElement("p");
      paragraph.textContent = text;
      parent.append(paragraph);
    }
  };

  const renderedSections = sections.map((entry, index) => {
    const section = document.createElement("section");
    const heading = document.createElement("h2");
    heading.id = `imprint-legal-heading-${index + 1}`;
    heading.textContent = entry.title;
    section.setAttribute("aria-labelledby", heading.id);
    section.append(heading);

    if (entry.subsections) {
      entry.subsections.forEach((subsection, subsectionIndex) => {
        const subsectionElement = document.createElement("section");
        const subsectionHeading = document.createElement("h3");
        subsectionHeading.id = `imprint-legal-heading-${index + 1}-${subsectionIndex + 1}`;
        subsectionHeading.textContent = subsection.title;
        subsectionElement.setAttribute("aria-labelledby", subsectionHeading.id);
        subsectionElement.append(subsectionHeading);
        appendParagraphs(subsectionElement, subsection.paragraphs);
        section.append(subsectionElement);
      });
    } else {
      appendParagraphs(section, entry.paragraphs);
    }

    return section;
  });

  container.replaceChildren(...renderedSections);
};

const renderImprint = (imprint) => {
  const requiredKeys = [
    "linkLabel",
    "backLabel",
    "eyebrow",
    "title",
    "description",
    "providerHeading",
    "provider",
    "address",
    "contactHeading",
    "email",
    "phone"
  ];
  if (!requiredKeys.every((key) => typeof imprint?.[key] === "string" && imprint[key].trim())) {
    console.error("Impressumsangaben sind nicht vollständig konfiguriert.");
    return;
  }

  const isParagraphList = (paragraphs) => Array.isArray(paragraphs)
    && paragraphs.length > 0
    && paragraphs.every((text) => typeof text === "string" && text.trim());
  const isValidLegalSection = (section) => typeof section?.title === "string"
    && section.title.trim()
    && (Array.isArray(section.subsections)
      ? section.subsections.length > 0
        && section.subsections.every((subsection) => typeof subsection.title === "string"
          && subsection.title.trim()
          && isParagraphList(subsection.paragraphs))
      : isParagraphList(section.paragraphs));
  if (!Array.isArray(imprint?.legalSections)
    || imprint.legalSections.length === 0
    || !imprint.legalSections.every(isValidLegalSection)) {
    console.error("Impressumstexte sind nicht vollständig konfiguriert.");
    return;
  }

  setText("#imprint-link", imprint.linkLabel);
  if (!document.querySelector("#imprint-title")) return;

  setText("#imprint-home-link", imprint.backLabel);
  setText("#imprint-footer-home", imprint.backLabel);
  setText("#imprint-eyebrow", imprint.eyebrow);
  setText("#imprint-title", imprint.title);
  setText("#imprint-description", imprint.description);
  setText("#imprint-provider-heading", imprint.providerHeading);
  setText("#imprint-provider", imprint.provider);
  setText("#imprint-address", imprint.address);
  setText("#imprint-contact-heading", imprint.contactHeading);
  setLinkText("#imprint-email", `mailto:${imprint.email}`, imprint.email);
  setLinkText("#imprint-phone", `tel:${imprint.phone.replace(/[^\d+]/g, "")}`, imprint.phone);
  renderLegalSections(imprint.legalSections);
};

const renderSite = (site) => {
  document.title = document.querySelector("#imprint-title") && site.imprint?.title
    ? `${site.imprint.title} – ${site.brand ?? "Fotografie"}`
    : site.brand ? `${site.brand} – Fotografie` : "Fotografie";
  renderChapterNavigation(site.chapterNavigation);
  setLogo("#brand", site.logo, site.brand);
  setLogo("#footer-brand", site.logo, site.brand);
  setText("#hero-eyebrow", site.hero?.eyebrow);
  setText("#hero-title", site.hero?.title);
  setText("#hero-text", site.hero?.text);
  setText("#hero-note", site.hero?.note);
  setText("#intro-title", site.intro?.title);
  setText("#intro-text", site.intro?.text);
  setText("#about-title", site.about?.title);
  setText("#about-text", site.about?.text);
  setText("#contact-title", site.contact?.title);
  setText("#contact-text", site.contact?.text);
  renderImprint(site.imprint);
  setupMobileNavigation(site.mobileNavigation);
  renderContact(site.contact);

  renderFooterSocials(site.instagram, site.footerSocials);
  setImage(document.querySelector("#hero-image"), site.hero?.image, site.hero?.imageAlt ?? "");
  setImage(document.querySelector("#about-image"), site.about?.image, site.about?.imageAlt ?? "");
  renderPortfolio(site.portfolio, site.portfolioNavigation);
  renderInstagram(site.instagram, setupHorizontalScroller);
};

let site;
try {
  const response = await fetch("./content/site.json");
  if (!response.ok) {
    throw new Error(`Inhaltsdatei konnte nicht geladen werden (HTTP ${response.status}).`);
  }
  site = await response.json();
} catch (error) {
  console.error("Website-Inhalte konnten nicht geladen werden:", error);
  const contentError = document.querySelector("#content-error");
  if (contentError) contentError.hidden = false;
}

if (site !== undefined) renderSite(site);
setupBackToTop();
