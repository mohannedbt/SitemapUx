/**
 * Tree test MédiaCité — stockage gratuit des résultats dans Google Sheets.
 *
 * Installation (5 min) : voir README.md
 *  1. Créez un Google Sheet vide.
 *  2. Extensions > Apps Script, collez ce fichier, enregistrez.
 *  3. Changez READ_KEY ci-dessous.
 *  4. Déployer > Nouveau déploiement > Application Web
 *     - Exécuter en tant que : Moi
 *     - Qui a accès : Tout le monde
 *  5. Copiez l'URL /exec dans config.js.
 */

// Clé demandée pour LIRE les résultats depuis l'onglet « Résultats » du site.
// Changez-la ! Tout le monde peut envoyer des réponses, seuls ceux qui ont la clé peuvent les lire.
const READ_KEY = "change-moi";

const SHEET_NAME = "Réponses";
const HEADERS = [
  "received_at", "sid", "participant", "date", "task", "success", "direct",
  "level", "score", "first_click", "answer", "path", "seconds", "clicks",
  "back", "wrong", "answer_changes"
];

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) sh = ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) {
    sh.appendRow(HEADERS);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold");
  }
  return sh;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function clean_(v, max) {
  return String(v == null ? "" : v).slice(0, max || 300);
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const data = JSON.parse(e.postData.contents);
    if (data.action !== "save" || !data.session || !Array.isArray(data.session.res)) {
      return json_({ ok: false, error: "Requête invalide" });
    }
    const s = data.session;
    const sh = sheet_();

    // Ignore a session already saved (retries after a network error)
    const sid = clean_(s.sid, 40);
    const last = sh.getLastRow();
    if (last > 1) {
      const sids = sh.getRange(2, 2, last - 1, 1).getValues().flat();
      if (sids.indexOf(sid) !== -1) return json_({ ok: true, duplicate: true });
    }

    const now = new Date();
    const rows = s.res.slice(0, 50).map(function (r) {
      return [
        now, sid, clean_(s.p, 60), clean_(s.date, 40), clean_(r.id, 10),
        !!r.success, !!r.direct, clean_(r.level, 20), Number(r.score) || 0,
        clean_(r.first), clean_(r.answer), clean_(r.path, 1000),
        Number(r.sec) || 0, Number(r.clicks) || 0, Number(r.back) || 0,
        Number(r.wrong) || 0, Number(r.selChanges) || 0
      ];
    });
    if (rows.length) sh.getRange(sh.getLastRow() + 1, 1, rows.length, HEADERS.length).setValues(rows);
    return json_({ ok: true, saved: rows.length });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function doGet(e) {
  const p = (e && e.parameter) || {};
  if (p.action !== "list") return json_({ ok: true, service: "tree-test MédiaCité" });
  if (p.key !== READ_KEY) return json_({ ok: false, error: "Clé de lecture incorrecte" });
  const sh = sheet_();
  const values = sh.getDataRange().getValues();
  const head = values.shift();
  const rows = values.map(function (v) {
    const o = {};
    head.forEach(function (h, i) { o[h] = v[i] instanceof Date ? v[i].toISOString() : v[i]; });
    return o;
  });
  return json_({ ok: true, rows: rows });
}
