import React, { useState, useEffect } from "react";
import { CsvParsedData } from "../types";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from "recharts";
import { BarChart3, LineChart as LucideLineChart, AreaChart as LucideAreaChart, HelpCircle, Palette } from "lucide-react";

interface DataVisualizerProps {
  parsedData: CsvParsedData;
}

type ChartType = "line" | "bar" | "area";

export default function DataVisualizer({ parsedData }: DataVisualizerProps) {
  const { headers, rowObjects, numericColumns } = parsedData;

  const [xAxisKey, setXAxisKey] = useState<string>("");
  const [yAxisKey, setYAxisKey] = useState<string>("");
  const [chartType, setChartType] = useState<ChartType>("bar");
  const [colorTheme, setColorTheme] = useState<string>("#4f46e5"); // Indigo default

  // Automatically select default X and Y axis keys when parsedData changes
  useEffect(() => {
    if (headers.length > 0) {
      // Find a suitable column for X-axis (non-numeric first, like "日期", "月份", "來源" etc.)
      const nonNumericCols = headers.filter(h => !numericColumns.includes(h));
      const defaultXKey = nonNumericCols.length > 0 ? nonNumericCols[0] : headers[0];
      setXAxisKey(defaultXKey);

      // Find first numerical column as Y-axis default
      if (numericColumns.length > 0) {
        setYAxisKey(numericColumns[0]);
      } else {
        // Fallback to any second column if no numeric columns found
        const fallbackYKey = headers.find(h => h !== defaultXKey) || headers[0];
        setYAxisKey(fallbackYKey);
      }
    }
  }, [headers, numericColumns]);

  if (headers.length === 0 || rowObjects.length === 0) {
    return null;
  }

  // Prepared chart data: converts string values for Y-axis key into number
  const chartData = rowObjects.map(obj => {
    const cleanNum = (val: string) => {
      if (!val) return 0;
      return Number(val.replace(/[%$￥,，]/g, "").trim());
    };
    return {
      ...obj,
      [yAxisKey]: cleanNum(obj[yAxisKey])
    };
  });

  const themes = [
    { name: "經典靛藍", color: "#3b82f6", bg: "bg-blue-950/40 text-blue-400" },
    { name: "翡翠湖綠", color: "#10b981", bg: "bg-emerald-950/40 text-emerald-400" },
    { name: "蔚藍群青", color: "#0ea5e9", bg: "bg-sky-950/40 text-sky-400" },
    { name: "珊瑚艷橘", color: "#f97316", bg: "bg-orange-950/40 text-orange-400" },
    { name: "薔薇嫣紅", color: "#f43f5e", bg: "bg-rose-950/40 text-rose-400" }
  ];

  return (
    <div className="bg-[#0b0b14] border border-white/10 rounded-2xl shadow-2xl p-6 transition-all duration-300">
      {/* Visualizer Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4 mb-6">
        <div>
          <h3 className="font-semibold text-white text-base md:text-lg flex items-center gap-2">
            <span className="flex h-2.5 w-2.5 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-blue-500"></span>
            </span>
            數據趨勢自動視覺化
          </h3>
          <p className="text-xs text-gray-400 mt-1">
            設定座標軸即時生成直觀的統計圖表，輔助您了解指標分佈
          </p>
        </div>

        {/* Chart type options */}
        <div className="flex bg-black/40 border border-white/10 p-1 rounded-xl shrink-0 w-fit">
          <button
            onClick={() => setChartType("bar")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all duration-250 ${
              chartType === "bar"
                ? "bg-white/10 text-white shadow-md"
                : "text-gray-400 hover:text-white"
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            長條圖
          </button>
          <button
            onClick={() => setChartType("line")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all duration-250 ${
              chartType === "line"
                ? "bg-white/10 text-white shadow-md animate-none"
                : "text-gray-400 hover:text-white"
            }`}
          >
            <LucideLineChart className="w-3.5 h-3.5" />
            折線圖
          </button>
          <button
            onClick={() => setChartType("area")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all duration-250 ${
              chartType === "area"
                ? "bg-white/10 text-white shadow-md"
                : "text-gray-400 hover:text-white"
            }`}
          >
            <LucideAreaChart className="w-3.5 h-3.5" />
            面積圖
          </button>
        </div>
      </div>

      {/* Controls panel */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6 bg-black/20 p-4 rounded-xl border border-white/10">
        {/* X Axis select */}
        <div>
          <label className="block text-xs font-semibold text-blue-300 uppercase tracking-wider mb-1.5">
            X 軸 (標籤欄位)
          </label>
          <select
            value={xAxisKey}
            onChange={(e) => setXAxisKey(e.target.value)}
            className="w-full text-xs text-gray-300 bg-[#0a0a14] border border-white/10 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-blue-500/55 cursor-pointer hover:bg-white/[0.02] transition-colors"
          >
            {headers.map(h => (
              <option key={h} value={h} className="bg-[#0b0b14] text-gray-300">
                {h} {numericColumns.includes(h) ? "(數值)" : ""}
              </option>
            ))}
          </select>
        </div>

        {/* Y Axis select */}
        <div>
          <label className="block text-xs font-semibold text-indigo-300 uppercase tracking-wider mb-1.5">
            Y 軸 (數據指標)
          </label>
          <select
            value={yAxisKey}
            onChange={(e) => setYAxisKey(e.target.value)}
            className="w-full text-xs text-gray-300 bg-[#0a0a14] border border-white/10 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-blue-500/55 cursor-pointer hover:bg-white/[0.02] transition-colors"
          >
            {numericColumns.length > 0 ? (
              numericColumns.map(h => (
                <option key={h} value={h} className="bg-[#0b0b14] text-gray-300">{h}</option>
              ))
            ) : (
              headers.map(h => (
                <option key={h} value={h} className="bg-[#0b0b14] text-gray-300">{h} (非數值可能出錯)</option>
              ))
            )}
          </select>
        </div>

        {/* Color Theme select */}
        <div>
          <label className="block text-xs font-semibold text-purple-300 uppercase tracking-wider mb-1.5 flex items-center gap-1">
            <Palette className="w-3.5 h-3.5" />
            視覺配色
          </label>
          <div className="flex flex-wrap gap-2.5 items-center mt-1">
            {themes.map(t => (
              <button
                key={t.name}
                onClick={() => setColorTheme(t.color)}
                style={{ backgroundColor: t.color }}
                className={`w-6 h-6 rounded-full border-2 transition-all cursor-pointer ${
                  colorTheme === t.color ? "border-white scale-110 shadow-lg shadow-white/10" : "border-transparent opacity-80"
                }`}
                title={t.name}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Chart Canvas */}
      <div className="w-full h-[280px]">
        {chartData.length > 0 && xAxisKey && yAxisKey ? (
          <ResponsiveContainer width="100%" height="100%">
            {chartType === "bar" ? (
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.06)" />
                <XAxis
                  dataKey={xAxisKey}
                  tick={{ fill: "#94a3b8", fontSize: 10 }}
                  tickLine={{ stroke: "rgba(255,255,255,0.1)" }}
                />
                <YAxis
                  tick={{ fill: "#94a3b8", fontSize: 10 }}
                  tickLine={{ stroke: "rgba(255,255,255,0.1)" }}
                  width={60}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0d0d1a",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: "12px",
                    color: "#fff",
                    fontSize: "11px"
                  }}
                  itemStyle={{ color: "#38bdf8" }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: "11px", color: "#94a3b8" }} />
                <Bar
                  dataKey={yAxisKey}
                  fill={colorTheme}
                  name={yAxisKey}
                  radius={[4, 4, 0, 0]}
                  maxBarSize={50}
                />
              </BarChart>
            ) : chartType === "line" ? (
              <LineChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.06)" />
                <XAxis
                  dataKey={xAxisKey}
                  tick={{ fill: "#94a3b8", fontSize: 10 }}
                  tickLine={{ stroke: "rgba(255,255,255,0.1)" }}
                />
                <YAxis
                  tick={{ fill: "#94a3b8", fontSize: 10 }}
                  tickLine={{ stroke: "rgba(255,255,255,0.1)" }}
                  width={60}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0d0d1a",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: "12px",
                    color: "#fff",
                    fontSize: "11px"
                  }}
                  itemStyle={{ color: "#38bdf8" }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: "11px", color: "#94a3b8" }} />
                <Line
                  type="monotone"
                  dataKey={yAxisKey}
                  stroke={colorTheme}
                  strokeWidth={2.5}
                  name={yAxisKey}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            ) : (
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 5 }}>
                <defs>
                  <linearGradient id="colorY" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={colorTheme} stopOpacity={0.4} />
                    <stop offset="95%" stopColor={colorTheme} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.06)" />
                <XAxis
                  dataKey={xAxisKey}
                  tick={{ fill: "#94a3b8", fontSize: 10 }}
                  tickLine={{ stroke: "rgba(255,255,255,0.1)" }}
                />
                <YAxis
                  tick={{ fill: "#94a3b8", fontSize: 10 }}
                  tickLine={{ stroke: "rgba(255,255,255,0.1)" }}
                  width={60}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0d0d1a",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: "12px",
                    color: "#fff",
                    fontSize: "11px"
                  }}
                  itemStyle={{ color: "#38bdf8" }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: "11px", color: "#94a3b8" }} />
                <Area
                  type="monotone"
                  dataKey={yAxisKey}
                  stroke={colorTheme}
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorY)"
                  name={yAxisKey}
                />
              </AreaChart>
            )}
          </ResponsiveContainer>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-gray-500">
            <HelpCircle className="w-8 h-8 mb-2 stroke-1" />
            <span className="text-xs">請選擇正確的 X 軸與數值 Y 軸進行圖表繪製</span>
          </div>
        )}
      </div>
    </div>
  );
}
