// Ryadbrise WhatsApp
const WHATSAPP_NUMBER = "33662072950"; // +33 6 62 07 29 50 (sans +)

// State
let selectedSide = "Gauche"; // Gauche | Droite
let selectedGlass = "Pare-brise avant";
let selectedFiles = [];

const pill = document.getElementById("selectedGlassPill");
const bottomGlass = document.getElementById("bottomGlass");
const segLeft = document.getElementById("segLeft");
const segRight = document.getElementById("segRight");
const fileNames = document.getElementById("fileNames");

function formatDateFR(iso) {
  // iso: YYYY-MM-DD
  if (!iso) return "-";
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return iso;
  const [, y, mo, d] = m;
  return `${d}/${mo}/${y}`;
}

function normalizeLatGlass(kind) {
  if (kind === "Custode") return selectedSide === "Gauche" ? "Custode gauche" : "Custode droite";
  if (kind === "Vitre avant") return selectedSide === "Gauche" ? "Vitre avant gauche" : "Vitre avant droite";
  if (kind === "Vitre arrière") return selectedSide === "Gauche" ? "Vitre arrière gauche" : "Vitre arrière droite";
  return kind;
}

function updateSideTags() {
  document.querySelectorAll("[data-side-tag]").forEach(el => {
    el.textContent = selectedSide;
  });
}

function setSide(side) {
  selectedSide = side;
  segLeft.classList.toggle("active", side === "Gauche");
  segRight.classList.toggle("active", side === "Droite");
  updateSideTags();

  // If currently a side-based glass, mirror to same kind
  if (selectedGlass.startsWith("Vitre avant")) setSelectedGlass(normalizeLatGlass("Vitre avant"));
  if (selectedGlass.startsWith("Vitre arrière")) setSelectedGlass(normalizeLatGlass("Vitre arrière"));
  if (selectedGlass.startsWith("Custode")) setSelectedGlass(normalizeLatGlass("Custode"));
}

function setSelectedGlass(glass) {
  selectedGlass = glass;
  pill.textContent = `Vitrage : ${glass}`;
  bottomGlass.textContent = glass;

  document.querySelectorAll(".glass-card").forEach(btn => {
    const g = btn.dataset.glass;
    const kind = btn.dataset.glassKind;
    let isActive = false;

    if (g) isActive = (g === glass);
    if (kind) isActive = (normalizeLatGlass(kind) === glass);

    btn.classList.toggle("active", isActive);
  });
}

function getFormValues() {
  const name = (document.getElementById("name")?.value || "").trim();
  const phone = (document.getElementById("phone")?.value || "").trim();
  const address = (document.getElementById("address")?.value || "").trim();
  const dateIso = document.getElementById("date")?.value || "";
  const date = formatDateFR(dateIso);
  const slot = document.getElementById("slot")?.value || "-";
  const insurance = document.getElementById("insurance")?.value || "-";
  const car = (document.getElementById("car")?.value || "").trim();
  const plate = (document.getElementById("plate")?.value || "").trim();
  const notes = (document.getElementById("notes")?.value || "").trim();

  return { name, phone, address, date, slot, insurance, car, plate, notes };
}

function formatFilesLine() {
  if (!selectedFiles.length) return "Fichiers sélectionnés : aucun";
  const names = selectedFiles.map(f => f.name).slice(0, 6).join(", ");
  const more = selectedFiles.length > 6 ? ` (+${selectedFiles.length - 6})` : "";
  return `Fichiers sélectionnés : ${names}${more} (à envoyer dans WhatsApp)`;
}

function buildMessage() {
  const { name, phone, address, date, slot, insurance, car, plate, notes } = getFormValues();
  const phoneOk = phone.replace(/\s+/g, "").length >= 8;
  const addressOk = address.length >= 4;

  const msg =
`Bonjour Ryadbrise,

Je souhaite un rendez-vous pour un changement de vitrage (déplacement).

Vitrage : ${selectedGlass}
Nom : ${name || "-"}
Téléphone : ${phone || "-"}
Adresse d’intervention : ${address || "-"}

Date/Créneau : ${date} / ${slot || "-"}

Assurance : ${insurance || "-"}

Véhicule : ${car || "-"}
Immatriculation : ${plate || "-"}

Notes : ${notes || "-"}

${formatFilesLine()}

Je joins sur WhatsApp : attestation d’assurance + carte grise.`;

  return { msg, ok: (phoneOk && addressOk) };
}

function openWhatsApp() {
  const { msg, ok } = buildMessage();
  if (!ok) {
    alert("Merci d’indiquer un téléphone valide + une adresse d’intervention.");
    return;
  }
  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
  window.open(url, "_blank");
}

// Init
updateSideTags();
setSelectedGlass(selectedGlass);

// Side segmented
segLeft.addEventListener("click", () => setSide("Gauche"));
segRight.addEventListener("click", () => setSide("Droite"));

// Glass cards clicks
document.querySelectorAll("[data-glass]").forEach(btn => {
  btn.addEventListener("click", () => setSelectedGlass(btn.dataset.glass));
});
document.querySelectorAll("[data-glass-kind]").forEach(btn => {
  btn.addEventListener("click", () => setSelectedGlass(normalizeLatGlass(btn.dataset.glassKind)));
});

// File input
const filesInput = document.getElementById("files");
filesInput.addEventListener("change", () => {
  selectedFiles = Array.from(filesInput.files || []);
  fileNames.textContent = selectedFiles.length
    ? selectedFiles.map(f => f.name).slice(0, 4).join(", ") + (selectedFiles.length > 4 ? ` (+${selectedFiles.length - 4})` : "")
    : "Aucun fichier sélectionné";
});

// Buttons
document.getElementById("ctaTop").addEventListener("click", openWhatsApp);
document.getElementById("ctaForm").addEventListener("click", openWhatsApp);
document.getElementById("ctaBottom").addEventListener("click", openWhatsApp);

// Reveal on scroll
const io = new IntersectionObserver((entries) => {
  for (const e of entries) if (e.isIntersecting) e.target.classList.add("in");
}, { threshold: 0.12 });

document.querySelectorAll(".reveal").forEach(el => io.observe(el));
