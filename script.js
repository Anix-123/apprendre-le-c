const buttons = document.querySelectorAll(".chapter");
const panels = document.querySelectorAll(".panel");
const pcount = document.getElementById("pcount");
const pbar = document.getElementById("pbar");
const total = panels.length;

let read = new Set();

try {
  const saved = JSON.parse(localStorage.getItem("c-read") || "[]");
  if (Array.isArray(saved)) {
    read = new Set(saved.filter((id) => document.getElementById(id)));
  }
} catch (error) {
  read = new Set();
}

function save() {
  try {
    localStorage.setItem("c-read", JSON.stringify([...read]));
  } catch (error) {
    /* storage can be blocked: the page still works */
  }
}

function updateProgress() {
  pcount.textContent = String(read.size);
  pbar.style.width = (read.size / total) * 100 + "%";
}

function show(id, scroll = true) {
  const panel = document.getElementById(id);
  if (!panel) return;

  panels.forEach((p) => p.classList.toggle("active", p === panel));
  buttons.forEach((b) => b.classList.toggle("active", b.dataset.target === id));

  read.add(id);
  save();
  updateProgress();

  if (!scroll) return;

  if (window.innerWidth < 820) {
    panel.scrollIntoView({ behavior: "smooth", block: "start" });
  } else {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

buttons.forEach((button) => {
  button.addEventListener("click", () => show(button.dataset.target));
});

document.querySelectorAll("[data-goto]").forEach((button) => {
  button.addEventListener("click", () => show(button.dataset.goto));
});

const hash = window.location.hash.replace("#", "");
if (hash && document.getElementById(hash)) {
  show(hash, false);
}

updateProgress();
