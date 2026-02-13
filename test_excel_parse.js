const XLSX = require('xlsx');

// Read the file
const workbook = XLSX.readFile('test_upload.xlsx');
const sheetName = workbook.SheetNames[0];
const sheet = workbook.Sheets[sheetName];
const jsonData = XLSX.utils.sheet_to_json(sheet);

// Check first 3 rows
console.log('First 3 rows:');
jsonData.slice(0, 3).forEach((row, i) => {
    console.log(`\nRow ${i + 1}:`);
    console.log('  Amount raw:', row['Amount'], 'Type:', typeof row['Amount']);
    console.log('  Remarks raw:', row['Remarks'], 'Type:', typeof row['Remarks']);
    console.log('  All keys:', Object.keys(row));
});
