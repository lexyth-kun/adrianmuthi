// Lightbox viewer for karya/*.html (keeps direct image links when dialog is unavailable)
(() => {
  const lightbox = document.querySelector(".lightbox");
  if (!lightbox || typeof lightbox.showModal !== "function") return;
  const preview = lightbox.querySelector("img");
  let opener = null;

  document.querySelectorAll(".enlarge").forEach((link) => {
    link.addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
        return;
      event.preventDefault();
      opener = link;
      preview.src = link.href;
      preview.alt = link.querySelector("img")?.alt || "";
      lightbox.showModal();
      lightbox.querySelector("button")?.focus();
    });
  });

  lightbox
    .querySelector("button")
    ?.addEventListener("click", () => lightbox.close());

  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) lightbox.close();
  });

  lightbox.addEventListener("close", () => {
    preview.removeAttribute("src");
    opener?.focus({ preventScroll: true });
  });
})();
