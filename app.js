const subjects = [
  { id: "arabic", name: "اللغة العربية", icon: "📚", desc: "النصوص والنحو والقراءة", count: 1 },
  { id: "national-history", name: "التاريخ الوطني", icon: "🏛️", desc: "الأحداث والشخصيات الوطنية", count: 15 },
  { id: "english", name: "اللغة الإنجليزية", icon: "🌐", desc: "Reading, Grammar & Writing", count: 14 },
  { id: "programming", name: "البرمجة", icon: "💻", desc: "التفكير البرمجي والتطبيق", count: 14 }
];

const homePage = document.getElementById("homePage");
const subjectsPage = document.getElementById("subjectsPage");
const evaluationsPage = document.getElementById("evaluationsPage");
const pdfOverlay = document.getElementById("pdfOverlay");
let currentSubject = null;

function showPage(id) {
  document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
  document.getElementById(id).classList.add("active");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function subjectCard(s) {
  const b = document.createElement("button");
  b.className = "subject-card ripple";
  b.innerHTML = `
    <span class="subject-arrow">←</span>
    <span class="subject-icon">${s.icon}</span>
    <b>${s.name}</b>
    <small>${s.desc}</small>
  `;
  b.addEventListener("click", () => openSubject(s.id));
  return b;
}

function renderSubjects() {
  const el = document.getElementById("subjectSubjects");
  if (!el) return;
  el.innerHTML = "";
  subjects.forEach(s => el.appendChild(subjectCard(s)));
}

function openSubject(id) {
  currentSubject = subjects.find(s => s.id === id);
  if (!currentSubject) return;

  document.getElementById("selectedSubjectTitle").innerHTML = `تقييمات <span class="accent-text">${currentSubject.name}</span>`;
  document.getElementById("summaryName").textContent = currentSubject.name;
  document.getElementById("summaryIcon").textContent = currentSubject.icon;
  document.getElementById("summaryCount").textContent = `${currentSubject.count} تقييمًا متاحًا`;
  document.getElementById("bannerRange").textContent = currentSubject.count === 1 ? "1" : `01 — ${String(currentSubject.count).padStart(2,"0")}`;

  const grid = document.getElementById("evaluationGrid");
  grid.innerHTML = "";

  for (let n = 1; n <= currentSubject.count; n++) {
    const btn = document.createElement("button");
    btn.className = "evaluation-card ripple";
    btn.innerHTML = `
      <span class="num">${String(n).padStart(2, "0")}</span>
      <b>التقييم ${n}</b>
      <small>اضغط لفتح ملف الحل</small>
    `;
    btn.addEventListener("click", () => openEvaluation(n));
    grid.appendChild(btn);
  }

  showPage("evaluationsPage");
}

function openEvaluation(n) {
  const path = `pdf/${currentSubject.id}/${n}.pdf`;
  fetch(path, { method: "HEAD" })
    .then(r => {
      if (!r.ok) throw new Error("missing");
      showPdf(path, n);
    })
    .catch(() => {
      alert(`ملف التقييم غير موجود بعد.\n\nضع ملف PDF في هذا المسار:\n${path}\n\nواستخدم الاسم بالضبط: ${n}.pdf`);
    });
}

function showPdf(path, n) {
  document.getElementById("pdfTitle").textContent = `${currentSubject.name} — التقييم ${n}`;
  document.getElementById("pdfSubtitle").textContent = "ملف الحل بصيغة PDF";
  document.getElementById("pdfFrame").src = path;
  document.getElementById("openPdf").href = path;
  pdfOverlay.classList.add("open");
  pdfOverlay.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closePdf() {
  pdfOverlay.classList.remove("open");
  pdfOverlay.setAttribute("aria-hidden", "true");
  document.getElementById("pdfFrame").src = "about:blank";
  document.body.style.overflow = "";
}

// Event Listeners
document.getElementById("startBtn").addEventListener("click", () => showPage("subjectsPage"));
document.getElementById("brandHome").addEventListener("click", e => {
  e.preventDefault();
  showPage("homePage");
});
document.querySelectorAll("[data-back]").forEach(b => 
  b.addEventListener("click", () => showPage(b.dataset.back))
);
document.getElementById("closePdf").addEventListener("click", closePdf);
pdfOverlay.addEventListener("click", e => {
  if (e.target === pdfOverlay) closePdf();
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape") closePdf();
});

// Initialize
renderSubjects();
