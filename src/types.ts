export interface CsvTemplate {
  id: string;
  name: string;
  emoji: string;
  description: string;
  csvContent: string;
}

export interface CsvParsedData {
  headers: string[];
  rows: string[][];
  rowObjects: Record<string, string>[];
  numericColumns: string[];
}

export interface SystemInstructionsPreset {
  id: string;
  title: string;
  role: string;
  description: string;
  instruction: string;
}

export interface AnalysisRecord {
  id: string;
  timestamp: string;
  csvName: string;
  csvContent: string;
  presetTitle: string;
  question: string;
  insights: string;
}
