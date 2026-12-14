// Körs direkt i <head> så att rätt ljust/mörkt läge syns innan sidan ritas
document.documentElement.classList.add("js");
try {
  const t = localStorage.getItem("oskar-tema");
  if (t === "light" || t === "dark") document.documentElement.dataset.theme = t;
} catch (e) {}
