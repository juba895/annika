export const renderInstagram = (instagram, setupHorizontalScroller) => {
  const title = document.querySelector("#instagram-title");
  const description = document.querySelector("#instagram-text");
  const profileLink = document.querySelector("#instagram-profile");
  const track = document.querySelector("#instagram-track");
  const status = document.querySelector("#instagram-status");
  const previousButton = document.querySelector("#instagram-previous");
  const nextButton = document.querySelector("#instagram-next");
  const navigation = instagram?.navigation;

  if (!title || !description || !profileLink || !track || !status || !previousButton || !nextButton) return;
  if (typeof setupHorizontalScroller !== "function" || !Array.isArray(instagram?.posts)) {
    console.error("Instagram-Fotos konnten nicht eingerichtet werden.");
    return;
  }
  if (
    typeof navigation?.trackLabel !== "string" ||
    typeof navigation.previousLabel !== "string" ||
    typeof navigation.nextLabel !== "string" ||
    typeof navigation.emptyMessage !== "string"
  ) {
    console.error("Instagram-Navigation ist nicht vollständig konfiguriert.");
    return;
  }

  title.textContent = instagram.title ?? "";
  description.textContent = instagram.text ?? "";
  track.setAttribute("aria-label", navigation.trackLabel);
  previousButton.setAttribute("aria-label", navigation.previousLabel);
  nextButton.setAttribute("aria-label", navigation.nextLabel);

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
      if (
        typeof post.image !== "string" ||
        !post.image.startsWith("images/instagram/") ||
        post.image.includes("..") ||
        typeof post.alt !== "string" ||
        !post.alt.trim()
      ) {
        throw new Error("Instagram-Foto benötigt einen lokalen Bildpfad und Alternativtext.");
      }

      const link = document.createElement("a");
      link.className = "instagram-card-link";
      link.href = postUrl.href;
      link.target = "_blank";
      link.rel = "noopener noreferrer";

      const image = document.createElement("img");
      image.src = post.image;
      image.alt = post.alt;
      image.loading = "lazy";
      image.decoding = "async";
      image.addEventListener("error", () => {
        console.error(`Instagram-Foto konnte nicht geladen werden: ${post.image}`);
      }, { once: true });
      link.append(image);

      const card = document.createElement("div");
      card.className = "instagram-card";
      card.append(link);
      track.append(card);
    } catch (error) {
      console.error("Instagram-Beitrag wurde übersprungen:", error);
    }
  }

  if (track.childElementCount === 0) {
    status.textContent = navigation.emptyMessage;
    return;
  }

  setupHorizontalScroller(track, previousButton, nextButton, ".instagram-card");
  status.textContent = "";
};
