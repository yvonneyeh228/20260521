import { CsvParsedData } from "../types";

export function parseCSV(csvText: string): CsvParsedData {
  if (!csvText || !csvText.trim()) {
    return { headers: [], rows: [], rowObjects: [], numericColumns: [] };
  }

  // Split lines, ignoring completely empty spaces
  const lines = csvText.split(/\r?\n/).map(line => line.trim()).filter(line => line.length > 0);
  if (lines.length === 0) {
    return { headers: [], rows: [], rowObjects: [], numericColumns: [] };
  }

  // Parse lines considering quoted fields that contain commas
  const parseLine = (line: string): string[] => {
    const result: string[] = [];
    let current = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"' || char === "'") {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        result.push(current.trim());
        current = "";
      } else {
        current += char;
      }
    }
    result.push(current.trim());
    // Strip trailing/leading extra quotes
    return result.map(val => val.replace(/^"|"$/g, "").replace(/^'|'$/g, "").trim());
  };

  const headers = parseLine(lines[0]);
  const rows = lines.slice(1).map(parseLine).filter(row => row.length > 0 && (row.some(val => val !== "")));

  // Determine numeric columns
  const numericColumns: string[] = [];
  headers.forEach((header, colIndex) => {
    let isNumeric = true;
    let validCount = 0;

    for (const row of rows) {
      const cellValue = row[colIndex];
      if (cellValue === undefined || cellValue === "") {
        continue;
      }
      // Strip percentage sign or clean common monetary signs for numerical testing
      const cleanVal = cellValue.replace(/[%$￥,，]/g, "").trim();
      if (cleanVal === "" || isNaN(Number(cleanVal))) {
        isNumeric = false;
        break;
      }
      validCount++;
    }

    if (isNumeric && validCount > 0) {
      numericColumns.push(header);
    }
  });

  const rowObjects = rows.map(row => {
    const obj: Record<string, string> = {};
    headers.forEach((header, index) => {
      obj[header] = row[index] !== undefined ? row[index] : "";
    });
    return obj;
  });

  return { headers, rows, rowObjects, numericColumns };
}
