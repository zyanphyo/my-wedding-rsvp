/**
 * Wedding RSVP + Wishes API for Google Sheets
 *
 * Setup:
 * 1. Create a Google Sheet with tabs named "RSVPs" and "Wishes"
 * 2. Extensions → Apps Script → paste this file
 * 3. Set SPREADSHEET_ID below (or bind the script to the sheet)
 * 4. Deploy → New deployment → Web app
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 5. Copy the web app URL into js/config.js → apiUrl
 *
 * Security note: This is a public endpoint. Anyone with the URL can POST.
 * Do not put secrets in the sheet. Moderate wishes manually via the status column.
 */

var SPREADSHEET_ID = ''; // Optional if script is container-bound to the sheet
var RSVP_SHEET = 'RSVPs';
var WISH_SHEET = 'Wishes';
var MAX_GUESTS = 5;
var MAX_MESSAGE = 500;
function doGet(e) {
  try {
    var action = (e && e.parameter && e.parameter.action) || 'getWishes';
    if (action === 'getWishes') {
      return jsonResponse_({
        ok: true,
        data: { wishes: getVisibleWishes_() },
      });
    }
    return jsonResponse_({ ok: false, error: 'Unknown action.' });
  } catch (err) {
    return jsonResponse_({ ok: false, error: String(err && err.message ? err.message : err) });
  }
}

function doPost(e) {
  try {
    var body = parseBody_(e);
    var action = body.action || '';

    if (action === 'submitRsvp') {
      return jsonResponse_(submitRsvp_(body));
    }
    if (action === 'submitWish') {
      return jsonResponse_(submitWish_(body));
    }
    return jsonResponse_({ ok: false, error: 'Unknown action.' });
  } catch (err) {
    return jsonResponse_({ ok: false, error: String(err && err.message ? err.message : err) });
  }
}

function parseBody_(e) {
  if (!e || !e.postData || !e.postData.contents) {
    return {};
  }
  try {
    return JSON.parse(e.postData.contents);
  } catch (err) {
    throw new Error('Invalid JSON body.');
  }
}

function jsonResponse_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function getSpreadsheet_() {
  if (SPREADSHEET_ID) {
    return SpreadsheetApp.openById(SPREADSHEET_ID);
  }
  return SpreadsheetApp.getActiveSpreadsheet();
}

function ensureHeaders_(sheet, headers) {
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    return;
  }
  var first = sheet.getRange(1, 1, 1, headers.length).getValues()[0];
  var needs = false;
  for (var i = 0; i < headers.length; i++) {
    if (String(first[i] || '') !== headers[i]) {
      needs = true;
      break;
    }
  }
  if (needs && sheet.getLastRow() === 1 && !String(first[0] || '')) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  }
}

function createId_(prefix) {
  return (
    prefix +
    '-' +
    Utilities.getUuid().replace(/-/g, '').slice(0, 12) +
    '-' +
    Date.now().toString(36)
  );
}

function cleanText_(value, maxLen) {
  var text = String(value == null ? '' : value).trim();
  if (maxLen && text.length > maxLen) {
    text = text.slice(0, maxLen);
  }
  return text;
}

function submitRsvp_(body) {
  var guestName = cleanText_(body.guest_name, 80);
  var attendance = String(body.attendance || '').toLowerCase();
  var message = cleanText_(body.message, MAX_MESSAGE);
  var guestCount = Number(body.guest_count);

  if (!guestName) {
    return { ok: false, error: 'Guest name is required.' };
  }
  if (attendance !== 'accepted' && attendance !== 'declined') {
    return { ok: false, error: 'Attendance must be accepted or declined.' };
  }
  if (attendance === 'declined') {
    guestCount = 0;
  } else {
    if (!isFinite(guestCount) || guestCount < 1 || guestCount > MAX_GUESTS) {
      return { ok: false, error: 'Guest count must be between 1 and ' + MAX_GUESTS + '.' };
    }
    guestCount = Math.floor(guestCount);
  }

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var ss = getSpreadsheet_();
    var sheet = ss.getSheetByName(RSVP_SHEET);
    if (!sheet) {
      sheet = ss.insertSheet(RSVP_SHEET);
    }
    ensureHeaders_(sheet, [
      'id',
      'guest_name',
      'attendance',
      'guest_count',
      'message',
      'submitted_at',
    ]);

    var id = createId_('rsvp');
    var submittedAt = new Date().toISOString();
    sheet.appendRow([id, guestName, attendance, guestCount, message, submittedAt]);
    return { ok: true, data: { id: id, submitted_at: submittedAt } };
  } finally {
    lock.releaseLock();
  }
}

function submitWish_(body) {
  var guestName = cleanText_(body.guest_name, 80);
  var wishMessage = cleanText_(body.wish_message, MAX_MESSAGE);

  if (!guestName) {
    return { ok: false, error: 'Guest name is required.' };
  }
  if (!wishMessage) {
    return { ok: false, error: 'Wish message is required.' };
  }

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var ss = getSpreadsheet_();
    var sheet = ss.getSheetByName(WISH_SHEET);
    if (!sheet) {
      sheet = ss.insertSheet(WISH_SHEET);
    }
    ensureHeaders_(sheet, [
      'id',
      'guest_name',
      'wish_message',
      'status',
      'submitted_at',
      'approved_at',
    ]);

    var id = createId_('wish');
    var submittedAt = new Date().toISOString();
    var status = 'approved';
    sheet.appendRow([id, guestName, wishMessage, status, submittedAt, submittedAt]);
    return {
      ok: true,
      data: { id: id, status: status, submitted_at: submittedAt },
    };
  } finally {
    lock.releaseLock();
  }
}

function getVisibleWishes_() {
  var ss = getSpreadsheet_();
  var sheet = ss.getSheetByName(WISH_SHEET);
  if (!sheet || sheet.getLastRow() < 2) {
    return [];
  }

  var values = sheet.getDataRange().getValues();
  var headers = values[0].map(function (h) {
    return String(h || '').toLowerCase();
  });
  var idx = {
    guest_name: headers.indexOf('guest_name'),
    wish_message: headers.indexOf('wish_message'),
    status: headers.indexOf('status'),
    submitted_at: headers.indexOf('submitted_at'),
  };

  var wishes = [];
  for (var r = 1; r < values.length; r++) {
    var row = values[r];
    var status = String(row[idx.status] || '').toLowerCase();
    // Show approved (and legacy pending); hide rejected
    if (status === 'rejected') continue;
    if (status && status !== 'approved' && status !== 'pending') continue;
    wishes.push({
      guest_name: String(row[idx.guest_name] || ''),
      wish_message: String(row[idx.wish_message] || ''),
      submitted_at: String(row[idx.submitted_at] || ''),
    });
  }

  // Newest first when possible
  wishes.reverse();
  return wishes;
}
