/* ---------- Altijd de nieuwste versie (alleen in de bundel op GitHub Pages) ---------- */
// Een app op het beginscherm van de iPad blijft lang in het geheugen en heeft geen ververs-knop.
// bundel.py zet KAT_VERSIE in de pagina en schrijft version.json. Bij het openen, bij terugkomen
// in de app en elke 5 minuten kijken we of er een nieuwere versie online staat.
// Herladen gebeurt niet midden in een potje: alleen op het startscherm, of als de app
// langer dan 2 minuten op de achtergrond stond.
let versieNieuw = null,
  versieWeg = 0;
function versieCheck(direct) {
  if (!window.KAT_VERSIE || location.protocol == "file:") return;
  fetch("version.json?t=" + Date.now(), { cache: "no-store" })
    .then((r) => r.json())
    .then((d) => {
      if (d.v && d.v != KAT_VERSIE) {
        versieNieuw = d.v;
        versieNu(direct);
      }
    })
    .catch(() => {});
}
function versieNu(direct) {
  if (!versieNieuw || !(direct || (!on && !$("start").hidden))) return;
  // nooit blijven herladen: per versie maar één poging (voor als de cache toch de oude pagina geeft)
  if (sessionStorage.getItem("kat-herlaad") == versieNieuw) return;
  sessionStorage.setItem("kat-herlaad", versieNieuw);
  saveNow();
  location.replace(location.pathname + "?v=" + versieNieuw);
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) versieWeg = Date.now();
  else versieCheck(versieWeg && Date.now() - versieWeg > 120000);
});
setInterval(() => (versieNieuw ? versieNu() : versieCheck()), 5 * 60 * 1000);
versieCheck(true);
