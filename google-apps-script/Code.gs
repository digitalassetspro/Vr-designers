/**
 * VR Designers — Google Apps Script Web App for Instant Quotation Leads
 * Bound / Target Spreadsheet ID: 1MDu5aPmKxodbSyrw5QUN1y9WBpd-nkdk4ffp8JhbajQ
 *
 * Setup:
 * 1. Open your Google Sheet -> Extensions -> Apps Script.
 * 2. Replace everything in Code.gs with this script and click Save.
 * 3. Click Deploy -> New deployment -> Web app:
 *      - Execute as: Me
 *      - Who has access: Anyone
 * 4. Authorize access and copy the Web App URL ending in /exec.
 * 5. Open the /exec URL in an Incognito window — you should see {"ok":true,"status":"VR Designers Webhook Ready"}.
 * 6. Save that /exec URL in AI Studio -> Settings -> Secrets as GOOGLE_SHEETS_APPS_SCRIPT_URL.
 */

var SPREADSHEET_ID = '1MDu5aPmKxodbSyrw5QUN1y9WBpd-nkdk4ffp8JhbajQ';

var HEADERS = [
  'Reference ID',
  'Submitted At (IST)',
  'Full Name',
  'Phone Number',
  'Plot Size Range',
  'Plot Located At',
  'Construction Budget',
  'Planning to Start Construction',
  'Project Context',
];

function doGet() {
  return ContentService.createTextOutput(
    JSON.stringify({ ok: true, status: 'VR Designers Webhook Ready' })
  ).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);

    var ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    var sheet = ss.getSheets()[0];

    if (sheet.getLastRow() === 0) {
      sheet.appendRow(HEADERS);
      sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
      sheet.setFrozenRows(1);
    }

    var raw = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    var data = JSON.parse(raw);

    sheet.appendRow([
      data.referenceId || '',
      data.submittedAt || new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
      data.fullName || '',
      data.phoneNumber || '',
      data.plotSizeRange || '',
      data.plotLocation || '',
      data.constructionBudget || '',
      data.planningToStart || '',
      data.sourceNote || 'Website Instant Quotation Form',
    ]);

    return ContentService.createTextOutput(
      JSON.stringify({ ok: true, referenceId: data.referenceId || '' })
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ ok: false, error: String(err) })
    ).setMimeType(ContentService.MimeType.JSON);
  } finally {
    try {
      lock.releaseLock();
    } catch (_) {}
  }
}
