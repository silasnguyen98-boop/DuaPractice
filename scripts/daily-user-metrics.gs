// Project Settings > Script properties: set DUA_METRICS_URL and DUA_METRICS_TOKEN.
function syncDailyUserMetrics() {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const settings = PropertiesService.getScriptProperties();
    const url = settings.getProperty('DUA_METRICS_URL');
    const token = settings.getProperty('DUA_METRICS_TOKEN');
    if (!url || !url.startsWith('https://') || !token) {
      throw new Error('Cần cấu hình DUA_METRICS_URL (HTTPS) và DUA_METRICS_TOKEN.');
    }

    const response = UrlFetchApp.fetch(url, {
      headers: { Authorization: 'Bearer ' + token },
      followRedirects: false,
      muteHttpExceptions: true
    });
    if (response.getResponseCode() !== 200) {
      throw new Error('API báo cáo trả HTTP ' + response.getResponseCode());
    }
    const rows = JSON.parse(response.getContentText()).rows;
    if (!Array.isArray(rows) || rows.some(row =>
      !/^\d{4}-\d{2}-\d{2}$/.test(row.date) ||
      !Number.isSafeInteger(row.newUsers) || row.newUsers < 0 ||
      !Number.isSafeInteger(row.totalUsers) || row.totalUsers < row.newUsers ||
      (row.dailyActiveUsers != null &&
        (!Number.isSafeInteger(row.dailyActiveUsers) || row.dailyActiveUsers < 0))
    )) {
      throw new Error('Dữ liệu báo cáo không đúng định dạng.');
    }

    const spreadsheet = SpreadsheetApp.openById('19e8eMxCZGGvA4LH_HtoBM5PNFyyYSNbPxLBs6YZeywk');
    const sheet = spreadsheet.getSheetByName('Daily User Metrics');
    if (!sheet) throw new Error('Không tìm thấy tab Daily User Metrics.');

    const lastRow = sheet.getLastRow();
    const existing = lastRow > 1 ? sheet.getRange(2, 1, lastRow - 1, 4).getValues() : [];
    const timezone = spreadsheet.getSpreadsheetTimeZone();
    const indexByDate = new Map();
    existing.forEach(([date], index) => {
      if (!date) return;
      const key = date instanceof Date ? Utilities.formatDate(date, timezone, 'yyyy-MM-dd') : String(date);
      if (indexByDate.has(key)) throw new Error('Ngày đã có nhiều dòng: ' + key);
      indexByDate.set(key, index);
    });

    const pending = [];
    for (const { date, newUsers, totalUsers, dailyActiveUsers } of rows) {
      const index = indexByDate.get(date);
      if (index === undefined) {
        pending.push([Utilities.parseDate(date, timezone, 'yyyy-MM-dd'), newUsers, totalUsers, dailyActiveUsers ?? ""]);
        continue;
      }
      if (dailyActiveUsers != null && existing[index][3] !== dailyActiveUsers) {
        sheet.getRange(index + 2, 4).setValue(dailyActiveUsers);
      }
      if (existing[index][1] !== newUsers || existing[index][2] !== totalUsers) {
        sheet.getRange(index + 2, 2, 1, 2).setValues([[newUsers, totalUsers]]);
      }
    }
    if (pending.length) {
      const requiredRows = lastRow + pending.length;
      if (requiredRows > sheet.getMaxRows()) {
        sheet.insertRowsAfter(sheet.getMaxRows(), requiredRows - sheet.getMaxRows());
      }
      sheet.getRange(lastRow + 1, 1, pending.length, 1).setNumberFormat('yyyy-mm-dd');
      sheet.getRange(lastRow + 1, 1, pending.length, 4).setValues(pending);
    }
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }
}

// Run once after syncDailyUserMetrics has succeeded.
function installDailyUserMetricsTrigger() {
  const oldTriggers = ScriptApp.getProjectTriggers().filter(trigger =>
    trigger.getHandlerFunction() === 'syncDailyUserMetrics'
  );
  ScriptApp.newTrigger('syncDailyUserMetrics')
    .timeBased()
    .atHour(7)
    .everyDays(1)
    .inTimezone('Asia/Ho_Chi_Minh')
    .create();
  oldTriggers.forEach(trigger => ScriptApp.deleteTrigger(trigger));
}
