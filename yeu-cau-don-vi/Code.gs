// ============================================================
//  GOOGLE APPS SCRIPT – Backend API (dùng doGet để tránh CORS)
//  BĐT Gia Lai – Quản lý Yêu cầu Đơn vị
//
//  HƯỚNG DẪN DEPLOY:
//  1. Dán code này vào Apps Script (script.google.com)
//  2. Deploy → New deployment → Web app
//     - Execute as: Me
//     - Who has access: Anyone
//  3. Copy URL → dán vào GAS_URL trong index.html
//  4. Mỗi lần sửa code: Deploy → Manage deployments → Edit → New version
// ============================================================

const SHEET_NAME = 'YeuCau';

const HEADERS = ['id','unit','content','phanHoi','status','createdAt','updatedAt'];

// ---------- ENTRY POINT DUY NHẤT — dùng GET để tránh CORS ----------
function doGet(e) {
  try {
    const action  = e.parameter.action  || '';
    const rawData = e.parameter.data    || '{}';
    const payload = JSON.parse(rawData);

    let result;
    if      (action === 'getAll') result = getAll();
    else if (action === 'add')    result = addRecord(payload.record);
    else if (action === 'update') result = updateRecord(payload.record);
    else if (action === 'delete') result = deleteRecord(payload.id);
    else result = {ok:true, message:'API hoat dong. Truyen ?action=getAll|add|update|delete'};

    return jsonResponse(result);
  } catch(err) {
    return jsonResponse({ok:false, error: err.message});
  }
}

// ---------- HELPERS ----------
function jsonResponse(data) {
  const output = ContentService.createTextOutput(JSON.stringify(data));
  output.setMimeType(ContentService.MimeType.JSON);
  return output;
}

function getSheet() {
  const ss    = SpreadsheetApp.getActiveSpreadsheet();
  let sheet   = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    // Tạo header row
    sheet.appendRow(HEADERS);
    const hRange = sheet.getRange(1, 1, 1, HEADERS.length);
    hRange.setFontWeight('bold');
    hRange.setBackground('#1e3a5f');
    hRange.setFontColor('#ffffff');
    sheet.setFrozenRows(1);
    // Độ rộng cột
    sheet.setColumnWidth(1, 180);  // id
    sheet.setColumnWidth(2, 180);  // unit
    sheet.setColumnWidth(3, 300);  // content
    sheet.setColumnWidth(4, 280);  // phanHoi
    sheet.setColumnWidth(5, 130);  // status
    sheet.setColumnWidth(6, 150);  // createdAt
    sheet.setColumnWidth(7, 150);  // updatedAt
  }
  return sheet;
}

function sheetToObjects(sheet) {
  const data = sheet.getDataRange().getValues();
  if (data.length <= 1) return [];
  const headers = data[0];
  return data.slice(1).map(function(row) {
    var obj = {};
    headers.forEach(function(h, i) { obj[h] = row[i] !== undefined ? String(row[i]) : ''; });
    return obj;
  });
}

// ---------- CRUD ----------
function getAll() {
  const sheet = getSheet();
  const data  = sheetToObjects(sheet);
  return {ok: true, data: data};
}

function addRecord(record) {
  if (!record || !record.id) return {ok:false, error:'Thieu du lieu'};
  const sheet = getSheet();
  const row   = HEADERS.map(function(h) { return record[h] || ''; });
  sheet.appendRow(row);
  return {ok: true};
}

function updateRecord(record) {
  if (!record || !record.id) return {ok:false, error:'Thieu id'};
  const sheet  = getSheet();
  const values = sheet.getDataRange().getValues();
  for (var i = 1; i < values.length; i++) {
    if (String(values[i][0]) === String(record.id)) {
      HEADERS.forEach(function(h, colIdx) {
        if (record[h] !== undefined) {
          sheet.getRange(i + 1, colIdx + 1).setValue(record[h]);
        }
      });
      return {ok: true};
    }
  }
  return {ok: false, error: 'Khong tim thay ban ghi id=' + record.id};
}

function deleteRecord(id) {
  if (!id) return {ok:false, error:'Thieu id'};
  const sheet  = getSheet();
  const values = sheet.getDataRange().getValues();
  for (var i = 1; i < values.length; i++) {
    if (String(values[i][0]) === String(id)) {
      sheet.deleteRow(i + 1);
      return {ok: true};
    }
  }
  return {ok: false, error: 'Khong tim thay ban ghi id=' + id};
}
