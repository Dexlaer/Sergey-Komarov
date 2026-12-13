"use strict";

const printButton = document.querySelector("[data-print]");
printButton.hidden = false;
printButton.addEventListener("click", () => window.print());

const favoriteButton = document.querySelector("[data-favorite]");
const favoriteLabel = favoriteButton.querySelector("[data-favorite-label]");
const favoriteIcon = favoriteButton.querySelector(".favorite-icon");
const favoriteKey = "kinodosye-komarov-favorite";

function showFavorite(isFavorite) {
  favoriteButton.setAttribute("aria-pressed", String(isFavorite));
  favoriteLabel.textContent = isFavorite ? "В любимых" : "Любимая звезда";
  favoriteIcon.textContent = isFavorite ? "♥" : "♡";
}

try {
  showFavorite(localStorage.getItem(favoriteKey) === "true");
} catch {
  showFavorite(false);
}
favoriteButton.hidden = false;
favoriteButton.addEventListener("click", () => {
  const isFavorite = favoriteButton.getAttribute("aria-pressed") !== "true";
  showFavorite(isFavorite);
  try {
    localStorage.setItem(favoriteKey, String(isFavorite));
  } catch {
    // The control still works for the open page if storage is unavailable.
  }
});

const dialog = document.querySelector("[data-work-dialog]");

if (typeof dialog.showModal === "function") {
  const dialogTitle = dialog.querySelector("h3");
  const dialogContent = dialog.querySelector("[data-work-content]");
  const workNotes = document.querySelector(".work-notes");
  workNotes.hidden = true;

  function openWork(note) {
    dialogTitle.textContent = note.querySelector("summary").textContent;
    dialogContent.querySelector("video")?.pause();
    const content = [...note.children].filter((element) => element.tagName !== "SUMMARY");
    dialogContent.replaceChildren(...content.map((element) => element.cloneNode(true)));
    if (!dialog.open) dialog.showModal();
  }

  for (const link of document.querySelectorAll("[data-work]")) {
    link.addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      const note = document.getElementById(link.dataset.work);
      if (!note) return;
      event.preventDefault();
      openWork(note);
    });
  }

  dialog.addEventListener("close", () => {
    if (!dialog.open) dialogContent.querySelector("video")?.pause();
  });

  dialogContent.addEventListener("click", (event) => {
    if (event.target.closest("[data-scene-link]")) dialog.close();
  });

  function openLinkedWork() {
    const linkedNote = document.getElementById(location.hash.slice(1));
    if (linkedNote && workNotes.contains(linkedNote)) openWork(linkedNote);
  }

  window.addEventListener("hashchange", openLinkedWork);
  openLinkedWork();
}

const tabs = document.querySelector(".tabs");
const sectionLinks = [...tabs.querySelectorAll("a[href^='#']")];
const sections = sectionLinks.map((link) => document.getElementById(link.hash.slice(1)));
let updatePending = false;

function markCurrentSection() {
  const readingLine = Math.max(tabs.offsetHeight + 24, window.innerHeight * 0.24);
  let activeIndex = 0;
  sections.forEach((section, index) => {
    if (section.getBoundingClientRect().top <= readingLine) activeIndex = index;
  });
  sectionLinks.forEach((link, index) => {
    if (index === activeIndex) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
  updatePending = false;
}

function scheduleSectionUpdate() {
  if (updatePending) return;
  updatePending = true;
  requestAnimationFrame(markCurrentSection);
}

window.addEventListener("scroll", scheduleSectionUpdate, { passive: true });
window.addEventListener("resize", scheduleSectionUpdate);
markCurrentSection();

const photoDialog = document.querySelector("[data-photo-dialog]");
const photoLinks = [...document.querySelectorAll("[data-photo]")];

if (typeof photoDialog.showModal === "function") {
  const photoImage = photoDialog.querySelector("[data-photo-image]");
  const photoCaption = photoDialog.querySelector("[data-photo-caption]");
  let photoIndex = 0;

  function showPhoto(index) {
    photoIndex = (index + photoLinks.length) % photoLinks.length;
    const link = photoLinks[photoIndex];
    const label = link.querySelector("img").alt;
    photoImage.src = link.href;
    photoImage.alt = label;
    photoCaption.textContent = label;
  }

  photoLinks.forEach((link, index) => {
    link.addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      showPhoto(index);
      photoDialog.showModal();
    });
  });
  photoDialog.querySelector("[data-photo-previous]").addEventListener("click", () => showPhoto(photoIndex - 1));
  photoDialog.querySelector("[data-photo-next]").addEventListener("click", () => showPhoto(photoIndex + 1));
  photoDialog.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") showPhoto(photoIndex - 1);
    if (event.key === "ArrowRight") showPhoto(photoIndex + 1);
  });
}
