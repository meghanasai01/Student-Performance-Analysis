/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { StudentRecord, DataCleaningMetrics } from '../types';
import { convertToCSV } from '../dataGenerator';
import { FileDown, CheckCircle, RefreshCcw, Search, Eye, AlertTriangle, EyeOff, ShieldCheck, ClipboardList, Info } from 'lucide-react';

interface DatasetHubProps {
  rawDataset: any[];
  cleanedDataset: StudentRecord[];
  metrics: DataCleaningMetrics;
  cleaningLogs: string[];
  onRegenerate: () => void;
}

export default function DatasetHub({
  rawDataset,
  cleanedDataset,
  metrics,
  cleaningLogs,
  onRegenerate
}: DatasetHubProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [showRaw, setShowRaw] = useState(false);
  const [selectedLogsIndex, setSelectedLogsIndex] = useState(5); // Show first 5 logs by default

  const handleDownloadCSV = () => {
    const listToDownload = showRaw ? rawDataset : cleanedDataset;
    const csvContent = convertToCSV(listToDownload);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', showRaw ? 'raw_student_performance.csv' : 'cleansed_student_performance.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Filter records based on ID, Name or Department
  const filteredRecords = (showRaw ? rawDataset : cleanedDataset).filter(r => {
    if (!r) return false;
    const id = (r.Student_ID || '').toLowerCase();
    const name = (r.Student_Name || '').toLowerCase();
    const dept = (r.Department || '').toLowerCase();
    const query = searchTerm.toLowerCase();
    return id.includes(query) || name.includes(query) || dept.includes(query);
  });

  // Take a small snippet to display in the UI grid
  const tableSlice = filteredRecords.slice(0, 15);

  return (
    <div className="space-y-6" id="dataset-hub-tab">
      {/* Tab Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-800 flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-indigo-600" />
            Phases 1 & 2: Dataset Collection, Validation & Cleaning Studio
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Monitor the structural ingestion statistics, investigate raw anomalies, and download fully cleaned files for Excel import.
          </p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-center">
          <button
            id="regenerate-seed-btn"
            onClick={onRegenerate}
            className="px-3.5 py-2 border border-slate-200 text-xs font-semibold rounded-lg hover:bg-slate-50 text-slate-600 bg-white flex items-center gap-1.5 active:scale-95 transition cursor-pointer"
          >
            <RefreshCcw className="w-3.5 h-3.5" />
            Regenerate (Different Seed)
          </button>
          <button
            id="download-csv-btn"
            onClick={handleDownloadCSV}
            className="px-4 py-2 bg-indigo-600 text-white text-xs font-bold rounded-lg hover:bg-indigo-700 flex items-center gap-1.5 shadow-md active:scale-95 transition cursor-pointer"
          >
            <FileDown className="w-3.5 h-3.5" />
            Download {showRaw ? 'Raw CSV' : 'Cleaned CSV'}
          </button>
        </div>
      </div>

      {/* Overview Cards Container */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-400 font-semibold uppercase">Raw Records</div>
            <div className="text-2xl font-bold text-slate-800 mt-1 font-mono">{metrics.rawCount}</div>
          </div>
          <div className="p-2.5 rounded-lg bg-orange-50 text-orange-600 border border-orange-100">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-400 font-semibold uppercase font-sans">Cleaned Rows (N)</div>
            <div className="text-2xl font-bold text-indigo-950 mt-1 font-mono">{metrics.cleanedCount}</div>
          </div>
          <div className="p-2.5 rounded-lg bg-indigo-50 text-indigo-600 border border-indigo-150">
            <ShieldCheck className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white border border-slate-220 p-4 rounded-xl shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-400 font-semibold uppercase">Duplicates Removed</div>
            <div className="text-2xl font-bold text-rose-500 mt-1 font-mono">-{metrics.duplicatesRemoved}</div>
          </div>
          <div className="p-2.5 rounded-lg bg-rose-50 text-rose-600 border border-rose-100">
            <EyeOff className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-400 font-semibold uppercase">Corrections Made</div>
            <div className="text-2xl font-bold text-emerald-600 mt-1 font-mono">
              {metrics.missingValuesHandled + metrics.outliersDetected + metrics.standardizedRecords}
            </div>
          </div>
          <div className="p-2.5 rounded-lg bg-emerald-50 text-emerald-600 border border-emerald-110">
            <CheckCircle className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Main View Grid split into Live Tables & Cleaning Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Dataset Table Column */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col shadow-sm">
          {/* Controls bar inside card */}
          <div className="p-4 border-b border-slate-200 bg-slate-50 flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
            <div className="flex rounded-lg border border-slate-200 overflow-hidden text-xs bg-white">
              <button
                id="view-cleaned-toggle"
                onClick={() => setShowRaw(false)}
                className={`px-4 py-2 font-bold cursor-pointer transition ${
                  !showRaw ? 'bg-indigo-600 text-white' : 'hover:bg-slate-50 text-slate-600'
                }`}
              >
                Cleaned Data ({cleanedDataset.length} Rows)
              </button>
              <button
                id="view-raw-toggle"
                onClick={() => setShowRaw(true)}
                className={`px-4 py-2 font-bold cursor-pointer transition ${
                  showRaw ? 'bg-amber-600 text-white' : 'hover:bg-slate-50 text-slate-600'
                }`}
              >
                Raw Data ({rawDataset.length} Rows)
              </button>
            </div>

            {/* In-tab search bar */}
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
              <input
                id="table-search"
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search ID, Name, Department..."
                className="w-full pl-9 pr-4 py-1.5 border border-slate-250 rounded-lg text-xs font-sans focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white"
              />
            </div>
          </div>

          {/* Core spreadsheet mock */}
          <div className="flex-grow overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200 select-none">
                  <th className="py-2.5 px-4 font-mono">Student ID</th>
                  <th className="py-2.5 px-4">Student Name</th>
                  <th className="py-2.5 px-3">Branch</th>
                  <th className="py-2.5 px-2 text-center">Yr</th>
                  <th className="py-2.5 px-2 text-center">Sem</th>
                  <th className="py-2.5 px-3">Subject Enrolled</th>
                  <th className="py-2.5 px-3 text-center">Exam Marks</th>
                  <th className="py-2.5 px-3 text-center">Attend %</th>
                  <th className="py-2.5 px-3 text-center">Assign</th>
                  {!showRaw && <th className="py-2.5 px-3 text-center">Calculated</th>}
                  {!showRaw && <th className="py-2.5 px-3 text-center">Grade</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {tableSlice.map((record, index) => (
                  <tr key={index} className="hover:bg-slate-50/50 transition">
                    <td className="py-2.5 px-4 font-mono font-bold text-slate-800">{record.Student_ID ?? <span className="text-rose-500 italic">null</span>}</td>
                    <td className="py-2.5 px-4 font-medium text-slate-700">{record.Student_Name ?? <span className="text-rose-550">N/A</span>}</td>
                    <td className="py-2.5 px-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                        record.Department === 'CSE' ? 'bg-indigo-50 text-indigo-700' :
                        record.Department === 'AIML' ? 'bg-purple-50 text-purple-700' :
                        record.Department === 'ECE' ? 'bg-blue-50 text-blue-700' :
                        record.Department === 'EEE' ? 'bg-amber-50 text-amber-700' :
                        record.Department === 'Civil' ? 'bg-amber-100 text-teal-850' : 'bg-rose-50 text-rose-700'
                      }`}>
                        {record.Department ?? <span className="text-rose-600 font-bold">&quot;&quot;</span>}
                      </span>
                    </td>
                    <td className="py-2.5 px-2 text-center text-slate-500 font-mono">{record.Year ?? 'null'}</td>
                    <td className="py-2.5 px-2 text-center text-slate-500 font-mono">{record.Semester ?? 'null'}</td>
                    <td className="py-2.5 px-3 text-slate-600 max-w-[120px] truncate">{record.Subject_Name ?? 'N/A'}</td>
                    <td className="py-2.5 px-3 text-center font-mono">
                      <span className={record.Marks === null ? 'text-rose-500 font-bold' : (record.Marks > 100 || record.Marks < 0 ? 'text-orange-600 font-bold underline bg-orange-50 px-1' : 'text-slate-600') }>
                        {record.Marks ?? 'null'}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-center font-mono font-medium">
                      <span className={record.Attendance_Percentage === null ? 'text-rose-500 font-bold' : (record.Attendance_Percentage < 75 ? 'text-rose-600 font-bold bg-rose-50 px-1 rounded' : 'text-slate-600') }>
                        {record.Attendance_Percentage !== null ? `${record.Attendance_Percentage}%` : 'null'}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-center font-mono text-slate-500">
                      <span className={record.Assignment_Marks === null ? 'text-rose-500 font-bold' : (record.Assignment_Marks > 20 ? 'text-orange-600 bg-orange-50 px-1 font-bold' : 'text-slate-500')}>
                        {record.Assignment_Marks ?? 'null'}/20
                      </span>
                    </td>
                    {!showRaw && (
                      <td className="py-2.5 px-3 text-center font-mono font-bold text-indigo-600">
                        {record.Total_Calculated_Score}
                      </td>
                    )}
                    {!showRaw && (
                      <td className="py-2.5 px-3 text-center font-mono font-bold">
                        <span className={`px-2 py-0.5 rounded text-[9px] ${
                          record.Final_Grade === 'S' ? 'bg-indigo-900 text-white' :
                          record.Final_Grade === 'A' ? 'bg-indigo-600 text-white' :
                          record.Final_Grade === 'B' ? 'bg-indigo-100 text-indigo-700' :
                          record.Final_Grade === 'C' ? 'bg-slate-100 text-slate-800' :
                          record.Final_Grade === 'D' ? 'bg-amber-100 text-amber-800' :
                          record.Final_Grade === 'F' ? 'bg-rose-600 text-white' : 'bg-slate-50 text-slate-500'
                        }`}>
                          {record.Final_Grade}
                        </span>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="p-3 border-t border-slate-150 bg-slate-50 text-xs text-slate-500 flex justify-between items-center">
            <span>Showing first 15 of {filteredRecords.length} filtered rows</span>
            <span>Pagination simulated for browser rendering efficiency</span>
          </div>
        </div>

        {/* Diagnostic Cleaning Logs Column */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="font-bold text-slate-800 flex items-center gap-1.5 text-sm border-b border-indigo-50 pb-2">
              <Eye className="w-4 h-4 text-amber-500" />
              Dynamic Cleaning Transformer Log
            </h3>
            
            <p className="text-xs text-slate-500 leading-normal">
              Below are real-time, trace-level logs generated by the Python & JavaScript cleaning script. They demonstrate how duplicates were dropped, outliers bounded, and values imputed:
            </p>

            <div className="space-y-3 max-h-[310px] overflow-y-auto pr-1 scrollbar-thin">
              {cleaningLogs.slice(0, selectedLogsIndex).map((log, index) => (
                <div key={index} className="p-3 border rounded-lg text-[11px] leading-relaxed font-mono transition shadow-sm bg-slate-50 border-slate-250 text-slate-600">
                  {log}
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3 pt-3 border-t border-slate-150">
            {cleaningLogs.length > selectedLogsIndex && (
              <button
                id="load-more-logs-btn"
                onClick={() => setSelectedLogsIndex(prev => prev + 10)}
                className="w-full py-2 border border-dashed border-indigo-300 text-indigo-600 rounded-lg text-xs font-semibold hover:bg-indigo-50/50 transition cursor-pointer text-center"
              >
                Load More Trace Logs...
              </button>
            )}

            <div className="bg-indigo-50 rounded-lg p-3 text-[11px] text-slate-700 leading-normal border border-indigo-100">
              <strong>Pre-processing Highlights:</strong>
              <ul className="list-disc list-inside mt-1.5 space-y-1 text-slate-600 font-sans">
                <li>Deleted {metrics.duplicatesRemoved} raw duplicate entries</li>
                <li>Standardized messy casing (e.g. &apos;m&apos; &rarr; Male)</li>
                <li>Imputed empty scores using attendance coefficient models</li>
                <li>Fitted grade bounds (Clipped typo outlier Mark 155 back to 100)</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Structured analytical explanation */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-3 shadow-inner">
        <h4 className="font-semibold text-slate-800 flex items-center gap-1.5 text-xs uppercase">
          <Info className="w-4 h-4 text-indigo-600 animate-pulse" />
          Analytics Ingestion and Normalization Strategy
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-slate-600 leading-relaxed">
          <p>
            In Phase 1, we simulated academic score logs across 6 core colleges of technology. To replicate actual databases, we introduced deterministic omissions, scale outliers, and duplicates due to multi-session entry errors. These issues corrupt visual boards of directors if left unhandled.
          </p>
          <p>
            Phase 2 employs an automated validation and standardization parser. By mapping categorical variables like branch strings, repairing range discrepancies, and mapping automatic failures for low attendance (condonation limits &lt; 40%), we establish consistent and normalized records ready for relational DB triggers or ML algorithms.
          </p>
        </div>
      </div>
    </div>
  );
}
