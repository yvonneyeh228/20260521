export interface CsvParsedData {
  headers: string[];
  rows: string[][];
  rowObjects: Record<string, string>[];
  numericColumns: string[];
}

export interface AnalysisRecord {
  id: string;
  timestamp: string;
  csvName: string;
  csvContent: string;
  question: string;
  insights: string;
}
