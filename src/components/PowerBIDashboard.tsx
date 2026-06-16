/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { StudentRecord } from '../types';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, PieChart, Pie, Cell, LineChart, Line, ScatterChart, Scatter, LabelList
} from 'recharts';
import {
  Award, TrendingUp, Users, Calendar, Filter, ChevronLeft, ChevronRight, RefreshCw, Layers, ShieldAlert,
  BookOpen, Sparkles, AlertCircle, HelpCircle, GraduationCap
} from 'lucide-react';

interface PowerBIDashboardProps {
  students: StudentRecord[];
}

export default function PowerBIDashboard({ students }: PowerBIDashboardProps) {
  // Page Navigation State
  const [activePage, setActivePage] = useState<number>(1);
  const [filterPaneOpen, setFilterPaneOpen] = useState<boolean>(true);

  // Filter Slicers States
  const [selectedDept, setSelectedDept] = useState<string>('All');
  const [selectedSemester, setSelectedSemester] = useState<string>('All');
  const [selectedSubject, setSelectedSubject] = useState<string>('All');

  // Clear Slicers
  const handleResetFilters = () => {
    setSelectedDept('All');
    setSelectedSemester('All');
    setSelectedSubject('All');
  };

  // Get list of subjects based on Department filter for dynamic cascading dropdown
  const subjectList = useMemo(() => {
    const subs = new Set<string>();
    students.forEach(s => {
      if (selectedDept === 'All' || s.Department === selectedDept) {
        subs.add(s.Subject_Name);
      }
    });
    return ['All', ...Array.from(subs)];
  }, [students, selectedDept]);

  // Reset subject filter if it's no longer valid for the selected department
  React.useEffect(() => {
    if (selectedSubject !== 'All' && !subjectList.includes(selectedSubject)) {
      setSelectedSubject('All');
    }
  }, [selectedDept, subjectList, selectedSubject]);

  // Recalculating dynamically filtered dataset
  const filteredData = useMemo(() => {
    return students.filter(s => {
      if (selectedDept !== 'All' && s.Department !== selectedDept) return false;
      if (selectedSemester !== 'All' && s.Semester !== Number(selectedSemester)) return false;
      if (selectedSubject !== 'All' && s.Subject_Name !== selectedSubject) return false;
      return true;
    });
  }, [students, selectedDept, selectedSemester, selectedSubject]);

  // Calculate high-fidelity KPIs based on active filtered dataset
  const kpis = useMemo(() => {
    const total = filteredData.length;
    if (total === 0) {
      return { total: 0, avgMarks: 0, passPct: 0, avgAttendance: 0, passCount: 0, failCount: 0 };
    }

    let marksSum = 0;
    let attendanceSum = 0;
    let passCount = 0;

    filteredData.forEach(s => {
      marksSum += s.Marks;
      attendanceSum += s.Attendance_Percentage;
      if (s.Pass_Fail_Status === 'Pass') {
        passCount++;
      }
    });

    return {
      total,
      avgMarks: parseFloat((marksSum / total).toFixed(2)),
      passPct: parseFloat(((passCount / total) * 100).toFixed(2)),
      avgAttendance: parseFloat((attendanceSum / total).toFixed(2)),
      passCount,
      failCount: total - passCount
    };
  }, [filteredData]);

  // 1. Overview Page Data: Student Count & Avg Marks by Department
  const deptSummaryData = useMemo(() => {
    const summary: { [key: string]: { scoreTotal: number; rowCount: number; studentCount: number; passCount: number } } = {};
    
    filteredData.forEach(s => {
      if (!summary[s.Department]) {
        summary[s.Department] = { scoreTotal: 0, rowCount: 0, studentCount: 0, passCount: 0 };
      }
      summary[s.Department].scoreTotal += s.Total_Calculated_Score;
      summary[s.Department].rowCount++;
      summary[s.Department].studentCount++;
      if (s.Pass_Fail_Status === 'Pass') {
        summary[s.Department].passCount++;
      }
    });

    return Object.keys(summary).map(dept => {
      const d = summary[dept];
      return {
        name: dept,
        studentsCount: d.studentCount,
        avgMarks: parseFloat((d.scoreTotal / d.rowCount).toFixed(2)),
        passRate: parseFloat(((d.passCount / d.rowCount) * 100).toFixed(1))
      };
    }).sort((a, b) => b.avgMarks - a.avgMarks);
  }, [filteredData]);

  // 1. Overview Page Data: Pass vs Fail pie
  const passFailPieData = [
    { name: 'Passing', value: kpis.passCount, color: '#4f46e5' },
    { name: 'Failing', value: kpis.failCount, color: '#f43f5e' }
  ];

  // 2. Student Performance: Top 10 Toppers
  const topStudents = useMemo(() => {
    return [...filteredData]
      .sort((a, b) => b.Total_Calculated_Score - a.Total_Calculated_Score)
      .slice(0, 10);
  }, [filteredData]);

  // 2. Student Performance: Bottom 10
  const bottomStudents = useMemo(() => {
    return [...filteredData]
      .sort((a, b) => a.Total_Calculated_Score - b.Total_Calculated_Score)
      .slice(0, 10);
  }, [filteredData]);

  // 2. Student Performance: Marks distribution count histogram
  const marksDistribution = useMemo(() => {
    const bounds = [
      { range: '0-39 (F)', min: 0, max: 39, color: '#f43f5e' },
      { range: '40-49 (E)', min: 40, max: 49, color: '#a5b4fc' },
      { range: '50-59 (D)', min: 50, max: 59, color: '#818cf8' },
      { range: '60-69 (C)', min: 60, max: 69, color: '#6366f1' },
      { range: '70-79 (B)', min: 70, max: 79, color: '#4f46e5' },
      { range: '80-89 (A)', min: 80, max: 89, color: '#4338ca' },
      { range: '90-100 (S)', min: 90, max: 100, color: '#312e81' }
    ];

    const dist = bounds.map(b => ({ range: b.range, count: 0, fill: b.color }));
    filteredData.forEach(s => {
      const score = s.Total_Calculated_Score;
      for (let i = 0; i < bounds.length; i++) {
        if (score >= bounds[i].min && score <= bounds[i].max) {
          dist[i].count++;
          break;
        }
      }
    });
    return dist;
  }, [filteredData]);

  // 3. Attendance distribution count histogram
  const attendanceDistribution = useMemo(() => {
    const bounds = [
      { label: '< 60% ', min: 0, max: 59.9, color: '#e11d48' },
      { label: '60-74%', min: 60, max: 74.9, color: '#f97316' },
      { label: '75-84%', min: 75, max: 84.9, color: '#3b82f6' },
      { label: '85-94%', min: 85, max: 94.9, color: '#10b981' },
      { label: '95-100% ', min: 95, max: 100, color: '#059669' }
    ];
    const dist = bounds.map(b => ({ range: b.label, count: 0, fill: b.color }));
    filteredData.forEach(s => {
      const att = s.Attendance_Percentage;
      for (let i = 0; i < bounds.length; i++) {
        if (att >= bounds[i].min && att <= bounds[i].max) {
          dist[i].count++;
          break;
        }
      }
    });
    return dist;
  }, [filteredData]);

  // Students Below 75% Attendance Danger List
  const dangerAttendanceStudents = useMemo(() => {
    return filteredData
      .filter(s => s.Attendance_Percentage < 75)
      .sort((a, b) => a.Attendance_Percentage - b.Attendance_Percentage)
      .slice(0, 15);
  }, [filteredData]);

  // Attendance Trend: Avg Attendance Grouped by Semester
  const attendanceTrendData = useMemo(() => {
    const semMap: { [sem: number]: { sum: number; count: number } } = {};
    filteredData.forEach(s => {
      const sem = s.Semester;
      if (!semMap[sem]) semMap[sem] = { sum: 0, count: 0 };
      semMap[sem].sum += s.Attendance_Percentage;
      semMap[sem].count++;
    });
    return Object.keys(semMap).map(semKey => {
      const num = Number(semKey);
      return {
        semester: `Sem ${num}`,
        avgAttendance: parseFloat((semMap[num].sum / semMap[num].count).toFixed(1))
      };
    }).sort((a, b) => a.semester.localeCompare(b.semester));
  }, [filteredData]);

  // 4. Subject Performance Ranking Analysis
  const subjectAverages = useMemo(() => {
    const subMap: { [name: string]: { sum: number; count: number; max: number; min: number; passCount: number } } = {};
    filteredData.forEach(s => {
      if (!subMap[s.Subject_Name]) {
        subMap[s.Subject_Name] = { sum: 0, count: 0, max: -Infinity, min: Infinity, passCount: 0 };
      }
      const dataCell = subMap[s.Subject_Name];
      dataCell.sum += s.Marks;
      dataCell.count++;
      if (s.Marks > dataCell.max) dataCell.max = s.Marks;
      if (s.Marks < dataCell.min) dataCell.min = s.Marks;
      if (s.Pass_Fail_Status === 'Pass') {
        dataCell.passCount++;
      }
    });

    return Object.keys(subMap).map(subName => {
      const s = subMap[subName];
      return {
        subjectName: subName,
        avgExamMarks: parseFloat((s.sum / s.count).toFixed(2)),
        highestMarks: s.max,
        lowestMarks: s.min,
        studentCount: s.count,
        passRate: parseFloat(((s.passCount / s.count) * 100).toFixed(1))
      };
    }).sort((a, b) => b.avgExamMarks - a.avgExamMarks);
  }, [filteredData]);

  // Hardest Subject (Lowest average Marks)
  const hardestSubject = useMemo(() => {
    if (subjectAverages.length === 0) return { subjectName: 'N/A', avgExamMarks: 0 };
    return subjectAverages[subjectAverages.length - 1];
  }, [subjectAverages]);

  // Easiest Subject (Highest average Marks)
  const easiestSubject = useMemo(() => {
    if (subjectAverages.length === 0) return { subjectName: 'N/A', avgExamMarks: 0 };
    return subjectAverages[0];
  }, [subjectAverages]);

  // 5. Correlation Analysis: Sample Scatter Points for Scatter Graphs
  const scatterPoints = useMemo(() => {
    return filteredData.slice(0, 120).map(s => ({
      name: s.Student_Name,
      attendance: s.Attendance_Percentage,
      examMarks: s.Marks,
      assignment: s.Assignment_Marks,
      internals: s.Internal_Marks,
      total: s.Total_Calculated_Score,
      dept: s.Department
    }));
  }, [filteredData]);

  return (
    <div className="space-y-6" id="powerbi-desktop-workspace">
      {/* Visual Workspace Bar replicating Power BI Service */}
      <div className="bg-slate-800 text-slate-100 rounded-xl overflow-hidden border border-slate-900 shadow-md">
        {/* Virtual Desktop Header bar */}
        <div className="bg-slate-900 px-5 py-3 border-b border-slate-950 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 bg-amber-500 rounded text-slate-900 font-bold flex items-center justify-center text-xs">
              P
            </div>
            <div>
              <h1 className="text-xs font-bold uppercase tracking-wider font-sans text-slate-100">
                Microsoft Power BI Cloud Web embedding
              </h1>
              <p className="text-[10px] text-slate-400 font-mono">WORKSPACE / STUDENT_PERFORMANCE_DASHBOARD</p>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs font-semibold">
            <span className="text-slate-400 hidden sm:inline">Active Report: <strong className="text-slate-200">v1.2 Ingested</strong></span>
            <button
              onClick={handleResetFilters}
              className="text-amber-550 hover:text-amber-400 font-mono text-[10px] bg-slate-800 border border-slate-700 px-2.5 py-1 rounded flex items-center gap-1 active:scale-95 transition cursor-pointer"
            >
              <RefreshCw className="w-3 h-3 text-amber-500" />
              RESET FILTERS
            </button>
          </div>
        </div>

        {/* Real-time Dashboard Body layout (Tabs + Charts + Collapsible Slicers) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[580px]">
          
          {/* Left Visual Report Page Navigator */}
          <div className="lg:col-span-2 bg-slate-900 p-3 border-r border-slate-950 space-y-1">
            <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest pl-2 mb-2">Report Sheets</div>
            {[
              { id: 1, name: '1. Executive Overview' },
              { id: 2, name: '2. Student Performance' },
              { id: 3, name: '3. Attendance Reports' },
              { id: 4, name: '4. Syllabus Analytics' },
              { id: 5, name: '5. Correlation Matrix' }
            ].map(p => (
              <button
                key={p.id}
                id={`pbi-page-tab-${p.id}`}
                onClick={() => setActivePage(p.id)}
                className={`w-full text-left p-2.5 rounded text-xs font-sans font-medium transition cursor-pointer flex items-center justify-between ${
                  activePage === p.id
                    ? 'bg-amber-500 text-slate-950 font-bold'
                    : 'text-slate-350 hover:bg-slate-800'
                }`}
              >
                <span>{p.name}</span>
                {activePage === p.id && <div className="w-1.5 h-1.5 rounded-full bg-slate-950"></div>}
              </button>
            ))}

            <div className="pt-6 px-1.5">
              <div className="bg-slate-800 rounded p-3 text-[10px] text-slate-400 leading-relaxed border border-slate-700">
                <span className="font-semibold text-slate-200">Dynamic Counts:</span>
                <p className="mt-1">Charts compute from <strong className="text-emerald-400 font-bold">{filteredData.length} records</strong> filtered in storage context.</p>
              </div>
            </div>
          </div>

          {/* Center Analytics stage */}
          <div className="lg:col-span-7 bg-slate-100 p-5 overflow-y-auto space-y-5 flex flex-col justify-between">
            {/* Visual reports based on selected page tab */}
            <div className="space-y-5">
              
              {/* PAGE 1: EXECUTIVE OVERVIEW */}
              {activePage === 1 && (
                <div className="space-y-5">
                  {/* KPI card row */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div className="bg-white border border-slate-200 p-3 rounded-lg shadow-sm text-center">
                      <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Total Active Cohort</div>
                      <div className="text-xl font-extrabold text-indigo-950 mt-1 font-mono">{kpis.total}</div>
                    </div>
                    <div className="bg-white border border-slate-200 p-3 rounded-lg shadow-sm text-center">
                      <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Avg Exam Marks</div>
                      <div className="text-xl font-extrabold text-indigo-950 mt-1 font-mono">{kpis.avgMarks}%</div>
                    </div>
                    <div className="bg-white border border-slate-200 p-3 rounded-lg shadow-sm text-center">
                      <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Pass Rate</div>
                      <div className="text-xl font-extrabold text-emerald-600 mt-1 font-mono">{kpis.passPct}%</div>
                    </div>
                    <div className="bg-white border border-slate-200 p-3 rounded-lg shadow-sm text-center">
                      <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Avg Lecture Attend.</div>
                      <div className="text-xl font-extrabold text-[#3b82f6] mt-1 font-mono">{kpis.avgAttendance}%</div>
                    </div>
                  </div>

                  {/* Core Visual layout */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                    {/* Student count by department */}
                    <div className="md:col-span-7 bg-white border border-slate-200 p-4 rounded-xl shadow-sm">
                      <h3 className="text-xs font-bold text-slate-800 mb-3 uppercase tracking-wider">Enrolled Cohort Count by Engineering Branch</h3>
                      <div className="h-56">
                        {deptSummaryData.length > 0 ? (
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={deptSummaryData} layout="vertical">
                              <XAxis type="number" stroke="#94a3b8" fontSize={10} />
                              <YAxis dataKey="name" type="category" stroke="#94a3b8" fontSize={10} width={70} />
                              <Tooltip cursor={{ fill: 'rgba(224,231,255,0.2)' }} />
                              <Bar dataKey="studentsCount" fill="#4f46e5" radius={[0, 4, 4, 0]} />
                            </BarChart>
                          </ResponsiveContainer>
                        ) : (
                          <div className="h-full flex items-center justify-center text-xs text-slate-400">Filters generated no matches</div>
                        )}
                      </div>
                    </div>

                    {/* Department avg composite scores */}
                    <div className="md:col-span-5 bg-white border border-slate-200 p-4 rounded-xl shadow-sm flex flex-col justify-between">
                      <div className="space-y-3">
                        <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Average Composite Marks per Department</h3>
                        <div className="space-y-2.5">
                          {deptSummaryData.map((d, index) => (
                            <div key={d.name} className="flex items-center justify-between text-xs">
                              <div className="flex items-center gap-2">
                                <span className="w-5 h-5 rounded bg-indigo-50 text-indigo-600 font-bold font-mono text-[10px] flex items-center justify-center">
                                  0{index + 1}
                                </span>
                                <span className="font-semibold text-slate-700">{d.name}</span>
                              </div>
                              <span className="font-mono text-indigo-700 font-bold">{d.avgMarks}/100</span>
                            </div>
                          ))}
                        </div>
                      </div>
                      
                      <div className="border-t border-slate-100 pt-3 text-[10px] text-slate-500 leading-normal font-sans">
                        🏆 <strong>Top Branch:</strong> {deptSummaryData[0]?.name ?? 'N/A'} (Average Weighted composite score: {deptSummaryData[0]?.avgMarks ?? 0})
                      </div>
                    </div>
                  </div>

                  {/* Pass Fail ratio */}
                  <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-sm">
                    <h3 className="text-xs font-bold text-slate-800 mb-3 uppercase tracking-wider text-center">Institution Grade Completion Ratios (Pass vs Fail)</h3>
                    <div className="h-44 flex items-center justify-center gap-8">
                      <div className="w-1/2 h-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={passFailPieData}
                              cx="50%"
                              cy="50%"
                              innerRadius={30}
                              outerRadius={55}
                              paddingAngle={4}
                              dataKey="value"
                            >
                              {passFailPieData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                              ))}
                            </Pie>
                            <Tooltip />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                      <div className="w-1/2 space-y-2 text-xs">
                        {passFailPieData.map(entry => (
                          <div key={entry.name} className="flex items-center gap-2">
                            <span className="w-3 h-3 rounded" style={{ backgroundColor: entry.color }}></span>
                            <span className="text-slate-600 font-medium">{entry.name}:</span>
                            <span className="font-mono font-bold text-slate-850">{entry.value}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* PAGE 2: STUDENT PERFORMANCE */}
              {activePage === 2 && (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {/* Top 10 lists */}
                    <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-sm flex flex-col justify-between">
                      <h3 className="text-xs font-bold text-emerald-700 mb-3 flex items-center gap-1 uppercase tracking-wider">
                        <Award className="w-4 h-4 text-emerald-500" />
                        Top 10 Active Cohort Toppers
                      </h3>
                      {topStudents.length > 0 ? (
                        <div className="space-y-2.5">
                          {topStudents.map((s, idx) => (
                            <div key={s.Student_ID} className="flex items-center justify-between text-xs border-b border-dashed border-slate-100 pb-1.5">
                              <span className="font-semibold text-slate-700 truncate max-w-[140px]">{s.Student_Name} ({s.Student_ID})</span>
                              <div className="flex items-center gap-3 font-mono">
                                <span className="text-slate-400">{s.Department}</span>
                                <span className="text-emerald-600 font-bold">{s.Total_Calculated_Score}%</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-xs text-slate-400 py-10 text-center">No datasets matched filters</div>
                      )}
                    </div>

                    {/* Bottom 10 lists */}
                    <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-sm flex flex-col justify-between">
                      <h3 className="text-xs font-bold text-rose-700 mb-3 flex items-center gap-1 uppercase tracking-wider">
                        <ShieldAlert className="w-4 h-4 text-rose-500 hover:scale-105 transition" />
                        Bottom 10 cohort risk alerts
                      </h3>
                      {bottomStudents.length > 0 ? (
                        <div className="space-y-2.5">
                          {bottomStudents.map((s) => (
                            <div key={s.Student_ID} className="flex items-center justify-between text-xs border-b border-dashed border-slate-100 pb-1.5">
                              <span className="font-semibold text-slate-700 truncate max-w-[140px]">{s.Student_Name} ({s.Student_ID})</span>
                              <div className="flex items-center gap-3 font-mono">
                                <span className="text-slate-400">{s.Department}</span>
                                <span className={`font-bold ${s.Pass_Fail_Status === 'Fail' ? 'text-rose-600' : 'text-amber-600'}`}>{s.Total_Calculated_Score}%</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-xs text-slate-400 py-10 text-center">No datasets matched filters</div>
                      )}
                    </div>
                  </div>

                  {/* Marks count histogram */}
                  <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-sm">
                    <h3 className="text-xs font-bold text-slate-800 mb-3 uppercase tracking-wider">Weighted Student Scores Bell Distribution Histogram</h3>
                    <div className="h-56">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={marksDistribution}>
                          <XAxis dataKey="range" stroke="#94a3b8" fontSize={9.5} tickLine={false} />
                          <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                          <Tooltip cursor={{ fill: 'rgba(99,102,241,0.05)' }} />
                          <Bar dataKey="count" radius={[3, 3, 0, 0]}>
                            {marksDistribution.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.fill} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              )}

              {/* PAGE 3: ATTENDANCE DASHBOARD */}
              {activePage === 3 && (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                    
                    {/* Attendance histogram */}
                    <div className="md:col-span-6 bg-white border border-slate-200 p-4 rounded-xl shadow-sm">
                      <h3 className="text-xs font-bold text-slate-800 mb-3 uppercase tracking-wider">Attendance Percentage Distribution Array</h3>
                      <div className="h-52">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={attendanceDistribution}>
                            <XAxis dataKey="range" stroke="#94a3b8" fontSize={10} tickLine={false} />
                            <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                            <Tooltip cursor={{ fill: 'rgba(59,130,246,0.05)' }} />
                            <Bar dataKey="count" radius={[2, 2, 0, 0]}>
                              {attendanceDistribution.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.fill} />
                              ))}
                            </Bar>
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    {/* Attendance Semester Line trend */}
                    <div className="md:col-span-6 bg-white border border-slate-200 p-4 rounded-xl shadow-sm">
                      <h3 className="text-xs font-bold text-slate-800 mb-3 uppercase tracking-wider">Average Attendance Trend across Semester Blocks</h3>
                      <div className="h-52">
                        {attendanceTrendData.length > 0 ? (
                          <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={attendanceTrendData}>
                              <XAxis dataKey="semester" stroke="#94a3b8" fontSize={10} />
                              <YAxis stroke="#94a3b8" fontSize={10} domain={[60, 100]} />
                              <Tooltip />
                              <Line type="monotone" dataKey="avgAttendance" stroke="#3b82f6" strokeWidth={3} dot={{ stroke: '#1d4ed8', strokeWidth: 2, r: 4 }} />
                            </LineChart>
                          </ResponsiveContainer>
                        ) : (
                          <div className="h-full flex items-center justify-center text-xs text-slate-400">Slicer criteria filtered out trends</div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Below 75% critical attendance risk grid */}
                  <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-sm">
                    <div className="flex items-center gap-1.5 mb-3">
                      <AlertCircle className="w-4 h-4 text-rose-500 animate-bounce" />
                      <h3 className="text-xs font-bold text-rose-600 uppercase tracking-wider">Condonation Warning Zone: Attendance Below 75% Limit</h3>
                    </div>
                    {dangerAttendanceStudents.length > 0 ? (
                      <div className="overflow-x-auto max-h-[180px] border rounded border-slate-150">
                        <table className="w-full text-left text-xs border-collapse">
                          <thead>
                            <tr className="bg-slate-50 text-slate-500 border-b border-slate-200 font-bold">
                              <th className="py-2 px-3 font-mono">ID</th>
                              <th className="py-2 px-3">Student Name</th>
                              <th className="py-2 px-3">Branch</th>
                              <th className="py-2 px-3 text-center">Attend Rate</th>
                              <th className="py-2 px-3 text-center">Exam Score</th>
                              <th className="py-2 px-3 text-center">Status</th>
                            </tr>
                          </thead>
                          <tbody>
                            {dangerAttendanceStudents.map((s, idx) => (
                              <tr key={idx} className="hover:bg-rose-50/20 border-b border-slate-100 text-slate-600">
                                <td className="py-1.5 px-3 font-mono font-semibold text-slate-800">{s.Student_ID}</td>
                                <td className="py-1.5 px-3 font-medium text-slate-700">{s.Student_Name}</td>
                                <td className="py-1.5 px-3">{s.Department}</td>
                                <td className="py-1.5 px-3 text-center font-mono font-bold text-rose-650">{s.Attendance_Percentage}%</td>
                                <td className="py-1.5 px-3 text-center font-mono">{s.Total_Calculated_Score}%</td>
                                <td className="py-1.5 px-3 text-center text-[10px] font-bold">
                                  <span className={`px-1.5 py-0.5 rounded ${s.Pass_Fail_Status === 'Pass' ? 'bg-amber-100 text-amber-700' : 'bg-rose-150 text-rose-800'}`}>
                                    {s.Pass_Fail_Status}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <div className="text-xs text-slate-400 py-6 text-center font-bold">🎉 Outstanding! Zero active filtered students sit beneath 75% limits.</div>
                    )}
                  </div>
                </div>
              )}

              {/* PAGE 4: SUBJECT ANALYSIS */}
              {activePage === 4 && (
                <div className="space-y-5">
                  {/* Cards highlighting Easiest vs Hardest syllabus */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="bg-gradient-to-r from-teal-500 to-emerald-600 rounded-lg p-4 text-white shadow-sm flex flex-col justify-between">
                      <div className="text-[10px] text-teal-100 font-bold uppercase tracking-widest">Easiest Syllabus (Highest Avg Marks)</div>
                      <div className="mt-2">
                        <div className="text-lg font-bold leading-snug">{easiestSubject.subjectName}</div>
                        <div className="text-xs font-mono font-semibold text-teal-100 mt-0.5 mt-1">Average Theory exam marks: <strong className="text-white font-bold">{easiestSubject.avgExamMarks}%</strong></div>
                      </div>
                    </div>

                    <div className="bg-gradient-to-r from-rose-550 to-pink-650 rounded-lg p-4 text-white shadow-sm flex flex-col justify-between">
                      <div className="text-[10px] text-rose-100 font-bold uppercase tracking-widest">Hardest Syllabus (Lowest Avg Marks)</div>
                      <div className="mt-2">
                        <div className="text-lg font-bold leading-snug">{hardestSubject.subjectName}</div>
                        <div className="text-xs font-mono font-semibold text-rose-100 mt-0.5 mt-1">Average Theory exam marks: <strong className="text-white font-bold">{hardestSubject.avgExamMarks}%</strong></div>
                      </div>
                    </div>
                  </div>

                  {/* Subject leaderboard list table with Recharts representation */}
                  <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-sm">
                    <h3 className="text-xs font-bold text-slate-800 mb-3 uppercase tracking-wider">Academic Syllabus Performance leaderboard Ranking</h3>
                    {subjectAverages.length > 0 ? (
                      <div className="space-y-4">
                        <div className="h-44">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={subjectAverages.slice(0, 5)}>
                              <XAxis dataKey="subjectName" stroke="#94a3b8" fontSize={8} tickLine={false} />
                              <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                              <Tooltip cursor={{ fill: 'rgba(99,102,241,0.05)' }} />
                              <Bar dataKey="avgExamMarks" fill="#6366f1" radius={[3, 3, 0, 0]} />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>

                        <div className="overflow-x-auto border rounded border-slate-150">
                          <table className="w-full text-left text-xs border-collapse">
                            <thead>
                              <tr className="bg-slate-50 text-slate-500 border-b border-slate-200 font-bold">
                                <th className="py-2 px-3">Subject Name</th>
                                <th className="py-2 px-2 text-center">Avg Marks</th>
                                <th className="py-2 px-2 text-center">Highest marks</th>
                                <th className="py-2 px-2 text-center">Lowest marks</th>
                                <th className="py-2 px-2 text-center">Pass Rate</th>
                              </tr>
                            </thead>
                            <tbody>
                              {subjectAverages.map((sub, idx) => (
                                <tr key={idx} className="hover:bg-slate-50 border-b border-slate-100 text-slate-650">
                                  <td className="py-2 px-3 font-semibold text-slate-750">{sub.subjectName}</td>
                                  <td className="py-2 px-2 text-center font-mono font-bold text-indigo-650">{sub.avgExamMarks}%</td>
                                  <td className="py-2 px-2 text-center font-mono text-emerald-600">{sub.highestMarks}</td>
                                  <td className="py-2 px-2 text-center font-mono text-rose-500">{sub.lowestMarks}</td>
                                  <td className="py-2 px-2 text-center font-mono font-bold text-slate-750">{sub.passRate}%</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    ) : (
                      <div className="text-xs text-slate-400 py-10 text-center">No syllabus directories matched filters</div>
                    )}
                  </div>
                </div>
              )}

              {/* PAGE 5: CORRELATION ANALYSIS */}
              {activePage === 5 && (
                <div className="space-y-5">
                  {/* Description header card */}
                  <div className="bg-indigo-50 border border-indigo-150 rounded-lg p-3.5 text-xs text-indigo-950 flex gap-2">
                    <HelpCircle className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
                    <div>
                      <strong>Understanding the Statistical Correlation:</strong>
                      <p className="text-indigo-850 mt-1">
                        Pearson coefficient matrices represent linear directions. Below, we generate dynamic scatter plots comparing Attendance, Assignment Marks, and Internal Marks against written examination scores. Strong clusters reflect consistent academic growth.
                      </p>
                    </div>
                  </div>

                  {/* Scatter charts */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {/* Attendance vs Marks */}
                    <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-sm">
                      <h3 className="text-xs font-bold text-slate-800 mb-3 uppercase tracking-wider">Attendance % vs final exam marks scatter</h3>
                      <div className="h-52">
                        <ResponsiveContainer width="100%" height="100%">
                          <ScatterChart margin={{ top: 10, right: 10, bottom: 10, left: 0 }}>
                            <XAxis type="number" dataKey="attendance" name="Attendance" unit="%" stroke="#94a3b8" fontSize={9} domain={[30, 100]} />
                            <YAxis type="number" dataKey="examMarks" name="Exam Score" unit="m" stroke="#94a3b8" fontSize={9} />
                            <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                            <Scatter name="Students Correlation" data={scatterPoints} fill="#4f46e5" shape="circle" lineLineJointType="monotone" opacity={0.7} />
                          </ScatterChart>
                        </ResponsiveContainer>
                      </div>
                      <span className="text-[10px] text-indigo-600 font-bold block text-center mt-1">Strong correlation cluster visible near 80% attendance / 70 marks</span>
                    </div>

                    {/* Internals vs Marks */}
                    <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-sm">
                      <h3 className="text-xs font-bold text-slate-800 mb-3 uppercase tracking-wider">Internal Marks (/30) vs final exam marks scatter</h3>
                      <div className="h-52">
                        <ResponsiveContainer width="100%" height="100%">
                          <ScatterChart margin={{ top: 10, right: 10, bottom: 10, left: 0 }}>
                            <XAxis type="number" dataKey="internals" name="Internals" unit="/30" stroke="#94a3b8" fontSize={9} domain={[0, 30]} />
                            <YAxis type="number" dataKey="examMarks" name="Exam Score" unit="m" stroke="#94a3b8" fontSize={9} />
                            <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                            <Scatter name="Students Correlation" data={scatterPoints} fill="#10b981" shape="circle" opacity={0.7} />
                          </ScatterChart>
                        </ResponsiveContainer>
                      </div>
                      <span className="text-[10px] text-emerald-600 font-bold block text-center mt-1">Dense linear trajectory: Direct positive performance coefficient</span>
                    </div>
                  </div>

                  {/* Assignment vs total marks */}
                  <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-sm">
                    <h3 className="text-xs font-bold text-slate-800 mb-3 uppercase tracking-wider">Assignment Score (/20) vs Dynamic Final score</h3>
                    <div className="h-44">
                      <ResponsiveContainer width="100%" height="100%">
                        <ScatterChart margin={{ top: 10, right: 10, bottom: 10, left: 0 }}>
                          <XAxis type="number" dataKey="assignment" name="Assignment" unit="/20" stroke="#94a3b8" fontSize={9} domain={[0, 20]} />
                          <YAxis type="number" dataKey="total" name="Weighted Total" unit="%" stroke="#94a3b8" fontSize={9} />
                          <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                          <Scatter name="Students Correlation" data={scatterPoints} fill="#ec4899" shape="circle" opacity={0.6} />
                        </ScatterChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              )}

            </div>

            {/* Bottom micro page status tracker */}
            <div className="mt-6 pt-3 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-500 font-sans">
              <span>Report embed: Page {activePage} of 5</span>
              <div className="flex items-center gap-1">
                <button
                  id="pbi-prev-btn"
                  disabled={activePage === 1}
                  onClick={() => setActivePage(prev => Math.max(1, prev - 1))}
                  className="p-1 border border-slate-250 bg-white rounded hover:bg-slate-50 disabled:opacity-50 transition cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  id="pbi-next-btn"
                  disabled={activePage === 5}
                  onClick={() => setActivePage(prev => Math.min(5, prev + 1))}
                  className="p-1 border border-slate-250 bg-white rounded hover:bg-slate-50 disabled:opacity-50 transition cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

          </div>

          {/* Right Power BI Desktop Collapsible Filter/Slicer Pane */}
          {filterPaneOpen ? (
            <div className="lg:col-span-3 bg-slate-150 p-4 border-l border-slate-250 flex flex-col justify-between" id="pbi-slicer-pane">
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-250 pb-2">
                  <span className="text-xs font-bold text-slate-700 font-sans flex items-center gap-1.5">
                    <Filter className="w-3.5 h-3.5 text-indigo-600" />
                    Visual Slicers
                  </span>
                  <button
                    id="toggle-filter-pane"
                    onClick={() => setFilterPaneOpen(false)}
                    className="text-[10px] text-slate-400 hover:text-slate-650 cursor-pointer"
                  >
                    Hide Pane
                  </button>
                </div>

                {/* Slicer 1: Department */}
                <div className="space-y-1.5">
                  <label htmlFor="dept-slicer" className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Department/Branch</label>
                  <select
                    id="dept-slicer"
                    value={selectedDept}
                    onChange={(e) => setSelectedDept(e.target.value)}
                    className="w-full text-xs p-2 border border-slate-250 rounded-lg bg-white text-slate-700 outline-none focus:ring-1 focus:ring-indigo-500"
                  >
                    <option value="All">All Departments</option>
                    <option value="CSE">CSE (Computer Science)</option>
                    <option value="AIML">AIML (Artificial Intelligence)</option>
                    <option value="ECE">ECE (Electronics)</option>
                    <option value="EEE">EEE (Electrical)</option>
                    <option value="Civil">Civil Engineering</option>
                    <option value="Mechanical">Mechanical Engineering</option>
                  </select>
                </div>

                {/* Slicer 2: Semester */}
                <div className="space-y-1.5">
                  <label htmlFor="sem-slicer" className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Semester Rank</label>
                  <select
                    id="sem-slicer"
                    value={selectedSemester}
                    onChange={(e) => setSelectedSemester(e.target.value)}
                    className="w-full text-xs p-2 border border-slate-250 rounded-lg bg-white text-slate-700 outline-none focus:ring-1 focus:ring-indigo-500"
                  >
                    <option value="All">All Semesters</option>
                    <option value="1">Semester 1 (Year 1)</option>
                    <option value="2">Semester 2 (Year 1)</option>
                    <option value="3">Semester 3 (Year 2)</option>
                    <option value="4">Semester 4 (Year 2)</option>
                    <option value="5">Semester 5 (Year 3)</option>
                    <option value="6">Semester 6 (Year 3)</option>
                    <option value="7">Semester 7 (Year 4)</option>
                    <option value="8">Semester 8 (Year 4)</option>
                  </select>
                </div>

                {/* Slicer 3: Dynamic Subject */}
                <div className="space-y-1.5">
                  <label htmlFor="subject-slicer" className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Subject Focus</label>
                  <select
                    id="subject-slicer"
                    value={selectedSubject}
                    onChange={(e) => setSelectedSubject(e.target.value)}
                    className="w-full text-xs p-2 border border-slate-250 rounded-lg bg-white text-slate-700 outline-none focus:ring-1 focus:ring-indigo-500 max-h-48 overflow-y-auto"
                  >
                    {subjectList.map(sub => (
                      <option key={sub} value={sub}>
                        {sub === 'All' ? 'All Subjects' : sub}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Informative instructions inside panel */}
              <div className="pt-4 border-t border-slate-250 space-y-2">
                <div className="text-[10px] text-slate-500 leading-normal">
                  📌 Slicers filter metrics across the entire 5-page workbook simultaneously mimicking dynamic Power BI Star Schema relational logic.
                </div>
                <div className="text-[9px] text-[#2563eb] font-bold font-mono">
                  RELATION: Students(*) 1&harr;M
                </div>
              </div>
            </div>
          ) : (
            <div className="lg:col-span-1 bg-slate-200 border-l border-slate-300 p-2 flex flex-col items-center">
              <button
                id="show-filter-pane"
                onClick={() => setFilterPaneOpen(true)}
                className="p-1 px-2.5 bg-slate-350 hover:bg-slate-400 font-bold border border-slate-400 rounded text-xs text-slate-700 flex flex-col items-center gap-1 cursor-pointer select-none"
              >
                <Filter className="w-3.5 h-3.5" />
                <span className="text-[9px] writing-vertical select-none font-sans font-extrabold rotate-360 uppercase">FILTERS</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
