// Set DUA_METRICS_TOKEN under Script properties.
// Run setupBxh() once. It syncs the report immediately and installs the daily trigger.
const BXH_REPORT_URL = 'https://duaedu.net/api/reports/daily-leaderboard-participants';
const BXH_SPREADSHEET_ID = '19e8eMxCZGGvA4LH_HtoBM5PNFyyYSNbPxLBs6YZeywk';
const BXH_SHEET_NAME = 'Leaderboard daily Metric';
const BXH_BOARDS = [
  ['level', 'Học bá'],
  ['wealth', 'Tài phiệt'],
  ['goals', 'Chuyên cần'],
  ['pets', 'Thợ săn']
];
const BXH_HEADERS = [
  'Ngày',
  ...BXH_BOARDS.map(([, label]) => label),
  ...BXH_BOARDS.map(([, label]) => '± ' + label)
];

function setupBxh() {
  syncBxh();

  const previousTriggers = ScriptApp.getProjectTriggers().filter(trigger =>
    trigger.getHandlerFunction() === 'syncBxh'
  );
  ScriptApp.newTrigger('syncBxh')
    .timeBased()
    .inTimezone('Asia/Ho_Chi_Minh')
    .atHour(7)
    .everyDays(1)
    .create();
  previousTriggers.forEach(trigger => ScriptApp.deleteTrigger(trigger));
}

function syncBxh() {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const settings = PropertiesService.getScriptProperties();
    const token = settings.getProperty('DUA_METRICS_TOKEN');
    if (!token) throw new Error('Thêm DUA_METRICS_TOKEN trong Script properties.');

    const response = UrlFetchApp.fetch(BXH_REPORT_URL, {
      headers: { Authorization: 'Bearer ' + token },
      followRedirects: false,
      muteHttpExceptions: true
    });
    const status = response.getResponseCode();
    if (status === 404) throw new Error('API báo cáo BXH chưa khả dụng trên DUA Edu.');
    if (status === 401) throw new Error('Kiểm tra DUA_METRICS_TOKEN trong Script properties.');
    if (status !== 200) throw new Error('API báo cáo BXH trả HTTP ' + status + '.');

    const report = JSON.parse(response.getContentText());
    const dates = new Set();
    if (!Array.isArray(report.rows) || report.timeZone !== 'Asia/Ho_Chi_Minh' ||
      !/^\d{4}-\d{2}-\d{2}$/.test(report.completeThrough) ||
      report.rows.some(row => {
        if (!row || !/^\d{4}-\d{2}-\d{2}$/.test(row.date) ||
          row.date > report.completeThrough || dates.has(row.date) ||
          BXH_BOARDS.some(([key]) => !Number.isSafeInteger(row[key]) || row[key] < 0 ||
            !Number.isSafeInteger(row.change?.[key]))) return true;
        dates.add(row.date);
        return false;
      })) {
      throw new Error('Dữ liệu báo cáo BXH không đúng định dạng.');
    }

    const spreadsheet = SpreadsheetApp.openById(BXH_SPREADSHEET_ID);
    const sheet = spreadsheet.getSheetByName(BXH_SHEET_NAME) || spreadsheet.insertSheet(BXH_SHEET_NAME);
    const timezone = spreadsheet.getSpreadsheetTimeZone();
    const lastRow = sheet.getLastRow();
    const header = sheet.getRange(1, 1, 1, BXH_HEADERS.length);
    const currentHeaders = header.getValues()[0];
    if (currentHeaders.every(value => value === '') && lastRow === 0) {
      header.setValues([BXH_HEADERS]).setFontWeight('bold');
      sheet.setFrozenRows(1);
    } else if (currentHeaders.some((value, index) => value !== BXH_HEADERS[index])) {
      throw new Error('Hàng tiêu đề ở tab ' + BXH_SHEET_NAME + ' khác mẫu báo cáo. Kiểm tra cột A đến I trước khi đồng bộ.');
    }

    const data = lastRow > 1 ? sheet.getRange(2, 1, lastRow - 1, BXH_HEADERS.length).getValues() : [];
    const rowsByDate = new Map();
    data.forEach(([date], index) => {
      if (date === '') return;
      const key = date instanceof Date ? Utilities.formatDate(date, timezone, 'yyyy-MM-dd') : String(date).trim();
      if (rowsByDate.has(key)) throw new Error('Tab ' + BXH_SHEET_NAME + ' có nhiều dòng cho ngày ' + key + '.');
      rowsByDate.set(key, index);
    });

    const pending = [];
    for (const row of report.rows) {
      const values = [
        ...BXH_BOARDS.map(([key]) => row[key]),
        ...BXH_BOARDS.map(([key]) => row.change[key])
      ];
      const index = rowsByDate.get(row.date);
      if (index === undefined) {
        pending.push([Utilities.parseDate(row.date, timezone, 'yyyy-MM-dd'), ...values]);
      } else if (values.some((value, column) => value !== data[index][column + 1])) {
        sheet.getRange(index + 2, 2, 1, values.length).setValues([values]);
      }
    }

    if (pending.length) {
      const firstRow = Math.max(lastRow, 1) + 1;
      const requiredRows = firstRow + pending.length - 1;
      const maxRows = sheet.getMaxRows();
      if (requiredRows > maxRows) sheet.insertRowsAfter(maxRows, requiredRows - maxRows);
      sheet.getRange(firstRow, 1, pending.length, BXH_HEADERS.length).setValues(pending);
      sheet.getRange(firstRow, 1, pending.length, 1).setNumberFormat('yyyy-mm-dd');
      sheet.getRange(firstRow, 6, pending.length, BXH_BOARDS.length).setNumberFormat('+0;-0;0');
    }
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }
}
