const setText = (selector, value) => {
  const element = document.querySelector(selector);
  if (element && typeof value === "string") {
    element.textContent = value;
  }
};

const setImage = (container, path, alt) => {
  if (!path) return;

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

const renderPortfolio = (items) => {
  const grid = document.querySelector("#portfolio-grid");
  if (!grid || !Array.isArray(items)) return;
  grid.replaceChildren();

  for (const item of items) {
    if (typeof item.title !== "string" || typeof item.description !== "string") {
      console.error("Ein Portfolio-Eintrag hat keinen gültigen Titel oder Beschreibung.");
      continue;
    }

    const card = document.createElement("article");
    card.className = "portfolio-card";

    const imageContainer = document.createElement("div");
    imageContainer.className = "image-placeholder";
    imageContainer.setAttribute("aria-hidden", "true");
    const placeholder = document.createElement("span");
    placeholder.textContent = item.image ? "Bild wird geladen …" : "Eigenes Foto hier einfügen";
    imageContainer.append(placeholder);
    setImage(imageContainer, item.image, item.title);

    const title = document.createElement("h3");
    title.textContent = item.title;
    const description = document.createElement("p");
    description.textContent = item.description;

    card.append(imageContainer, title, description);
    grid.append(card);
  }
};

const renderInstagram = (instagram) => {
  const profileLink = document.querySelector("#instagram-profile");
  const grid = document.querySelector("#instagram-grid");
  const status = document.querySelector("#instagram-status");
  const previousButton = document.querySelector("#instagram-previous");
  const nextButton = document.querySelector("#instagram-next");
  if (!profileLink || !grid || !status || !previousButton || !nextButton || !Array.isArray(instagram?.posts)) return;

  const updateScrollButtons = () => {
    previousButton.disabled = grid.scrollLeft <= 3;
    nextButton.disabled = grid.scrollLeft + grid.clientWidth >= grid.scrollWidth - 3;
  };

  const scrollGrid = (direction) => {
    const card = grid.querySelector(".instagram-card");
    const gap = Number.parseFloat(getComputedStyle(grid).columnGap) || 0;
    const step = card ? card.getBoundingClientRect().width + gap : grid.clientWidth * 0.8;
    grid.scrollBy({ left: direction * step, behavior: "auto" });
    updateScrollButtons();
  };

  previousButton.addEventListener("click", () => scrollGrid(-1));
  nextButton.addEventListener("click", () => scrollGrid(1));
  grid.addEventListener("scroll", updateScrollButtons, { passive: true });
  window.addEventListener("resize", updateScrollButtons);

  setText("#instagram-title", instagram.title);
  setText("#instagram-text", instagram.text);
  const posts = [];

  try {
    const profileUrl = new URL(instagram.profileUrl);
    if (profileUrl.protocol !== "https:" || profileUrl.hostname !== "www.instagram.com") {
      throw new Error("Ungültige Instagram-Profiladresse.");
    }
    profileLink.href = profileUrl.href;
    profileLink.textContent = `@${instagram.username}`;
  } catch (error) {
    console.error("Instagram-Profil konnte nicht eingerichtet werden:", error);
    profileLink.hidden = true;
  }

  for (const post of instagram.posts) {
    try {
      const postUrl = new URL(post.url);
      if (postUrl.protocol !== "https:" || postUrl.hostname !== "www.instagram.com") {
        throw new Error("Ungültige Instagram-Beitragsadresse.");
      }

      posts.push({ url: postUrl.href, caption: post.caption });

      const embed = document.createElement("blockquote");
      embed.className = "instagram-media instagram-embed";
      embed.dataset.instgrmPermalink = postUrl.href;
      embed.dataset.instgrmVersion = "14";
      const fallbackLink = document.createElement("a");
      fallbackLink.href = postUrl.href;
      fallbackLink.target = "_blank";
      fallbackLink.rel = "noopener noreferrer";
      fallbackLink.textContent = post.caption || "Beitrag auf Instagram ansehen";
      embed.append(fallbackLink);
      const card = document.createElement("div");
      card.className = "instagram-card";
      card.append(embed);
      grid.append(card);
    } catch (error) {
      console.error("Instagram-Beitrag wurde übersprungen:", error);
    }
  }

  if (posts.length === 0) {
    status.textContent = "Es sind keine Instagram-Beiträge zum Laden vorhanden.";
    return;
  }

  updateScrollButtons();
  status.textContent = "Instagram-Beiträge werden geladen …";
  const script = document.createElement("script");
  script.src = "https://www.instagram.com/embed.js";
  script.async = true;
  script.addEventListener("load", () => {
    if (typeof window.instgrm?.Embeds?.process !== "function") {
      status.textContent = "Instagram hat die Einbettung nicht bereitgestellt. Nutze die Beitragslinks oben.";
      return;
    }
    window.instgrm.Embeds.process();
    status.textContent = "";
  }, { once: true });
  script.addEventListener("error", () => {
    status.textContent = "Der Instagram-Feed konnte nicht geladen werden. Bitte prüfe die Browser-/Tracking-Einstellungen.";
    script.remove();
  }, { once: true });
  document.body.append(script);
};

const renderSite = (site) => {
  document.title = site.brand ? `${site.brand} – Fotografie` : "Fotografie";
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
  setText("#footer-note", site.footer);

  if (typeof site.contact?.email === "string" && site.contact.email.includes("@")) {
    const contactLink = document.querySelector("#contact-link");
    contactLink.href = `mailto:${site.contact.email}`;
  }

  setImage(document.querySelector("#hero-image"), site.hero?.image, site.hero?.imageAlt ?? "");
  setImage(document.querySelector("#about-image"), site.about?.image, site.about?.imageAlt ?? "");
  renderPortfolio(site.portfolio);
  renderInstagram(site.instagram);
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
  document.querySelector("#content-error").hidden = false;
}

if (site !== undefined) renderSite(site);
