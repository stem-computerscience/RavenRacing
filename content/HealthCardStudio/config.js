// ============================================================
//  Health Card Studio — teacher settings. This is the only file
//  you need to edit. See readme.md for the full setup steps.
// ============================================================
window.CCS_CONFIG = {
  // Shown on the turn-in window and the teacher dashboard.
  className: "Health Card Studio",

  // The class periods students can pick from.
  periods: ["1", "2", "3", "4", "5"],

  // Your Cloudflare Worker URL (e.g. https://health-card-studio.NAME.workers.dev).
  // This is the recommended way to collect cards. See cloudflare/ in readme.md.
  apiUrl: "https://health-card-studio.tracy-robbins.workers.dev",

  // Or a Google Apps Script web app URL (ends in /exec). Used only if apiUrl is empty.
  sheetUrl: ""

  // With both empty, everything still works: students download a turn-in
  // file and you drop those files into teacher.html.
};
