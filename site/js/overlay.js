// Ein Vollbild-Fenster für Spiele, Modelle und Tabellen. Aufräumen passiert beim Schließen.
const overlay = document.querySelector('#overlay');
const body = document.querySelector('#ov-body');
let cleanup = null;
export function closeOverlay() {
  try { cleanup?.(); } catch { /* beim Aufräumen darf nichts hängen bleiben */ }
  cleanup = null;
  overlay.hidden = true;
  overlay.dataset.mode = '';
  body.replaceChildren();
  body.scrollTop = 0;
}
document.querySelector('#ov-close').addEventListener('click', closeOverlay);
// full: Inhalt füllt alles aus (3D). builder(body) darf eine Aufräumfunktion zurückgeben.
export function openOverlay(title, builder, { full = false } = {}) {
  closeOverlay();
  overlay.hidden = false;
  overlay.dataset.mode = full ? 'full' : '';
  document.querySelector('#ov-title').textContent = title;
  cleanup = builder(body) ?? null;
}
export { body as overlayBody };
