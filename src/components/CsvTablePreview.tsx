import React, { useState } from "react";
import { CsvParsedData } from "../types";
import { Table, Eye, FileSpreadsheet, ChevronLeft, ChevronRight, Hash, TextCursorInput } from "lucide-react";

interface CsvTablePreviewProps {
  parsedData: CsvParsedData;
}

export default function CsvTablePreview({ parsedData }: CsvTablePreviewProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 5;

  const { headers, rows, numericColumns } = parsedData;

  if (headers.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 bg-[#0a0a14] border border-dashed border-[#1e1e38] rounded-2xl text-gray-400">
        <FileSpreadsheet className="w-12 h-12 mb-3 text-zinc-600 animate-pulse" />
        <p className="text-sm font-medium">尚未貼上或載入 CSV 數據</p>
        <p className="text-xs text-gray-500 mt-1">您可以貼上 CSV 內容或點擊上方「範例數據」體驗</p>
      </div>
    );
  }

  const totalRows = rows.length;
  const totalPages = Math.ceil(totalRows / rowsPerPage);
  const indexOfLastRow = currentPage * rowsPerPage;
  const indexOfFirstRow = indexOfLastRow - rowsPerPage;
  const currentRows = rows.slice(indexOfFirstRow, indexOfLastRow);

  const handlePrevPage = () => {
    setCurrentPage(prev => Math.max(prev - 1, 1));
  };

  const handleNextPage = () => {
    setCurrentPage(prev => Math.min(prev + 1, totalPages));
  };

  return (
    <div className="bg-[#0b0b14] border border-white/10 rounded-2xl overflow-hidden shadow-2xl transition-all duration-300">
      {/* Table Metadata Header */}
      <div className="px-6 py-4 bg-black/40 border-b border-white/10 flex flex-wrap gap-4 items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-blue-900/40 text-blue-400 rounded-lg border border-blue-500/20">
            <Table className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-semibold text-white text-sm md:text-base flex items-center gap-1.5">
              數據即時預覽
              <span className="text-[10px] bg-blue-900/30 text-blue-400 border border-blue-500/30 px-2 py-0.5 rounded font-mono">
                PARSED_SUCCESS
              </span>
            </h3>
            <p className="text-xs text-gray-400 mt-0.5">預覽經格式化排版後的數據矩陣結構</p>
          </div>
        </div>

        {/* Badges for summary stats */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 px-3 py-1 bg-green-950/40 text-green-400 rounded-lg text-xs font-semibold border border-green-550/30 shadow-[0_0_10px_rgba(16,185,129,0.1)]">
            <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-ping"></span>
            總筆數：<strong className="font-bold">{totalRows}</strong> 列
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1 bg-indigo-950/40 text-indigo-400 rounded-lg text-xs font-semibold border border-indigo-550/30">
            總欄位：<strong className="font-bold">{headers.length}</strong> 個
          </div>
        </div>
      </div>

      {/* Numerical and String column indicators */}
      <div className="px-6 py-2.5 bg-white/[0.02] border-b border-white/5 flex flex-wrap gap-x-6 gap-y-2 text-xs">
        <div className="flex items-center gap-1 text-gray-400">
          <span className="font-semibold text-gray-300">欄位剖析：</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {headers.map((header) => {
            const isNumeric = numericColumns.includes(header);
            return (
              <span
                key={header}
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium border ${
                  isNumeric
                    ? "bg-sky-950/30 text-sky-450 border-sky-500/20"
                    : "bg-purple-950/30 text-purple-450 border-purple-500/20"
                }`}
              >
                {isNumeric ? <Hash className="w-2.5 h-2.5 text-sky-400" /> : <TextCursorInput className="w-2.5 h-2.5 text-purple-400" />}
                {header}
              </span>
            );
          })}
        </div>
      </div>

      {/* Grid Container */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-white/[0.01] border-b border-white/10">
              {headers.map((header) => {
                const isNumeric = numericColumns.includes(header);
                return (
                  <th
                    key={header}
                    className={`px-6 py-3.5 text-xs font-semibold text-gray-300 tracking-wider uppercase ${
                      isNumeric ? "text-right" : "text-left"
                    }`}
                  >
                    {header}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {currentRows.map((row, rowIndex) => (
              <tr
                key={rowIndex}
                className="hover:bg-white/[0.02] transition-colors duration-150"
              >
                {headers.map((header, colIndex) => {
                  const isNumeric = numericColumns.includes(header);
                  const cellValue = row[colIndex];
                  return (
                    <td
                      key={colIndex}
                      className={`px-6 py-3 text-sm font-normal whitespace-nowrap ${
                        isNumeric ? "text-right text-green-455 font-mono text-green-400" : "text-left text-gray-300"
                      }`}
                    >
                      {cellValue === undefined || cellValue === "" ? (
                        <span className="text-zinc-600 italic text-xs">無數據</span>
                      ) : (
                        cellValue
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination Bar */}
      {totalPages > 1 && (
        <div className="px-6 py-4 bg-black/20 border-t border-white/10 flex items-center justify-between">
          <span className="text-xs text-gray-400">
            顯示第 {indexOfFirstRow + 1} 至 {Math.min(indexOfLastRow, totalRows)} 筆，共 {totalRows} 筆
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrevPage}
              disabled={currentPage === 1}
              className="p-1.5 rounded-lg border border-white/10 text-gray-300 hover:bg-white/5 disabled:opacity-20 disabled:cursor-not-allowed transition-all cursor-pointer"
              title="上一頁"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-medium text-gray-300 px-2">
              頁次 {currentPage} / {totalPages}
            </span>
            <button
              onClick={handleNextPage}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded-lg border border-white/10 text-gray-300 hover:bg-white/5 disabled:opacity-20 disabled:cursor-not-allowed transition-all cursor-pointer"
              title="下一頁"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
