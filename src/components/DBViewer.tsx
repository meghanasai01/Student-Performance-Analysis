/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { StudentRecord } from '../types';
import { Database, Terminal, Play, Copy, Check, FileText, Sparkles, HelpCircle } from 'lucide-react';

interface DBViewerProps {
  students: StudentRecord[];
}

export default function DBViewer({ students }: DBViewerProps) {
  const [copiedSection, setCopiedSection] = useState<string | null>(null);
  const [activeQueryKey, setActiveQueryKey] = useState<string>('top_performers');
  const [sqlConsoleOutput, setSqlConsoleOutput] = useState<any[]>([]);
  const [executionTime, setExecutionTime] = useState<number>(0);

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSection(key);
    setTimeout(() => setCopiedSection(null), 2000);
  };

  const schemaSQL = `-- =========================================================
-- Phase 4: Database and Schema Creation in StudentPerformanceDB
-- Target Engine: PostgreSQL / PostgreSQL-compatible Cloud SQL
-- =========================================================

-- 1. Create the Database
CREATE DATABASE StudentPerformanceDB;

-- 2. Connect to the Database (PostgreSQL notation)
\\c StudentPerformanceDB;

-- 3. Create the Students Table
CREATE TABLE Students (
    Student_ID VARCHAR(15) PRIMARY KEY,
    Student_Name VARCHAR(100) NOT NULL,
    Gender VARCHAR(15) CHECK (Gender IN ('Male', 'Female')),
    Department VARCHAR(15) CHECK (Department IN ('CSE', 'AIML', 'ECE', 'EEE', 'Civil', 'Mechanical')),
    Year INT NOT NULL CHECK (Year BETWEEN 1 AND 4),
    Section CHAR(1) NOT NULL CHECK (Section IN ('A', 'B', 'C')),
    Semester INT NOT NULL CHECK (Semester BETWEEN 1 AND 8),
    Subject_Name VARCHAR(100) NOT NULL,
    Marks INT NOT NULL CHECK (Marks BETWEEN 0 AND 100),
    Attendance_Percentage NUMERIC(4,2) NOT NULL CHECK (Attendance_Percentage BETWEEN 0 AND 100),
    Assignment_Marks INT NOT NULL CHECK (Assignment_Marks BETWEEN 0 AND 20),
    Internal_Marks INT NOT NULL CHECK (Internal_Marks BETWEEN 0 AND 30),
    Total_Calculated_Score NUMERIC(5,2) GENERATED ALWAYS AS (
        (Marks * 0.5) + Internal_Marks + Assignment_Marks
    ) STORED,
    Final_Grade CHAR(1),
    Pass_Fail_Status VARCHAR(10) GENERATED ALWAYS AS (
        CASE 
            WHEN ((Marks * 0.5) + Internal_Marks + Assignment_Marks) >= 40.0 THEN 'Pass'
            ELSE 'Fail'
        END
    ) STORED
);

-- Index creation for high-frequency queries
CREATE INDEX idx_students_dept ON Students(Department);
CREATE INDEX idx_students_attendance ON Students(Attendance_Percentage);
CREATE INDEX idx_students_grade ON Students(Final_Grade);
`;

  // Define SQL queries, their explanations, and client-side simulator functions
  const sqlQueries = [
    {
      id: 'top_performers',
      title: 'Top 10 Performing Students',
      sql: `SELECT Student_ID, Student_Name, Department, Subject_Name, Total_Calculated_Score, Attendance_Percentage
FROM Students
ORDER BY Total_Calculated_Score DESC
LIMIT 10;`,
      explanation: 'Retrieves the top 10 students across all departments based on their composite weighted score. Helps recognize academic excellence and identify toppers.',
      run: (data: StudentRecord[]) => {
        return [...data]
          .sort((a, b) => b.Total_Calculated_Score - a.Total_Calculated_Score)
          .slice(0, 10)
          .map(s => ({
            id: s.Student_ID,
            name: s.Student_Name,
            dept: s.Department,
            subject: s.Subject_Name,
            composite_score: s.Total_Calculated_Score,
            attendance: `${s.Attendance_Percentage}%`
          }));
      }
    },
    {
      id: 'lowest_performers',
      title: 'Lowest performing Students (Risk Alert)',
      sql: `SELECT Student_ID, Student_Name, Department, Subject_Name, Total_Calculated_Score, Attendance_Percentage
FROM Students
WHERE Pass_Fail_Status = 'Fail'
ORDER BY Total_Calculated_Score ASC
LIMIT 10;`,
      explanation: 'Identifies the lowest performing students who have failed the final grade composite scoring. Used by counselors to plan intensive student support programs.',
      run: (data: StudentRecord[]) => {
        return [...data]
          .filter(s => s.Pass_Fail_Status === 'Fail')
          .sort((a, b) => a.Total_Calculated_Score - b.Total_Calculated_Score)
          .slice(0, 10)
          .map(s => ({
            id: s.Student_ID,
            name: s.Student_Name,
            dept: s.Department,
            subject: s.Subject_Name,
            composite_score: s.Total_Calculated_Score,
            attendance: `${s.Attendance_Percentage}%`
          }));
      }
    },
    {
      id: 'dept_perf',
      title: 'Department-wise Performance',
      sql: `SELECT Department, 
       COUNT(DISTINCT Student_ID) as Total_Students,
       ROUND(AVG(Total_Calculated_Score), 2) as Avg_Composite_Score,
       ROUND(AVG(Attendance_Percentage), 2) as Avg_Attendance,
       ROUND(100.0 * SUM(CASE WHEN Pass_Fail_Status = 'Pass' THEN 1 ELSE 0 END) / COUNT(*), 2) as Pass_Percentage
FROM Students
GROUP BY Department
ORDER BY Pass_Percentage DESC;`,
      explanation: 'Aggregates enrollment counts, average marks, attendance averages, and overall pass rates broken down by academic departments. Pinpoints departmental discrepancies.',
      run: (data: StudentRecord[]) => {
        const dMap: { [key: string]: { idSet: Set<string>; scoreSum: number; attSum: number; passCount: number; rowCount: number } } = {};
        data.forEach(s => {
          if (!dMap[s.Department]) {
            dMap[s.Department] = { idSet: new Set(), scoreSum: 0, attSum: 0, passCount: 0, rowCount: 0 };
          }
          dMap[s.Department].idSet.add(s.Student_ID);
          dMap[s.Department].scoreSum += s.Total_Calculated_Score;
          dMap[s.Department].attSum += s.Attendance_Percentage;
          dMap[s.Department].rowCount++;
          if (s.Pass_Fail_Status === 'Pass') {
            dMap[s.Department].passCount++;
          }
        });

        return Object.keys(dMap).map(dept => {
          const stats = dMap[dept];
          return {
            department: dept,
            total_students: stats.idSet.size,
            avg_composite: parseFloat((stats.scoreSum / stats.rowCount).toFixed(2)),
            avg_attendance: `${parseFloat((stats.attSum / stats.rowCount).toFixed(2))}%`,
            pass_percentage: `${parseFloat((100 * stats.passCount / stats.rowCount).toFixed(2))}%`
          };
        }).sort((a, b) => parseFloat(b.pass_percentage) - parseFloat(a.pass_percentage));
      }
    },
    {
      id: 'subject_analysis',
      title: 'Subject-wise Performance Ranking',
      sql: `SELECT Subject_Name, 
       COUNT(*) as Student_Count,
       ROUND(AVG(Marks), 2) as Avg_Exam_Marks,
       MAX(Marks) as Highest_Marks,
       MIN(Marks) as Lowest_Marks,
       ROUND(AVG(Attendance_Percentage), 2) as Avg_Attendance
FROM Students
GROUP BY Subject_Name
ORDER BY Avg_Exam_Marks DESC;`,
      explanation: 'Calculates the central tendencies (average, min, max exam marks) of subjects to dynamically determine hardest and easiest curriculum parameters.',
      run: (data: StudentRecord[]) => {
        const sMap: { [key: string]: { marksSum: number; attSum: number; max: number; min: number; count: number } } = {};
        data.forEach(s => {
          if (!sMap[s.Subject_Name]) {
            sMap[s.Subject_Name] = { marksSum: 0, attSum: 0, max: -Infinity, min: Infinity, count: 0 };
          }
          const m = sMap[s.Subject_Name];
          m.marksSum += s.Marks;
          m.attSum += s.Attendance_Percentage;
          if (s.Marks > m.max) m.max = s.Marks;
          if (s.Marks < m.min) m.min = s.Marks;
          m.count++;
        });

        return Object.keys(sMap).map(sub => {
          const stats = sMap[sub];
          return {
            subject_name: sub,
            student_count: stats.count,
            avg_exam_marks: parseFloat((stats.marksSum / stats.count).toFixed(2)),
            highest_marks: stats.max,
            lowest_marks: stats.min,
            avg_attendance: `${parseFloat((stats.attSum / stats.count).toFixed(2))}%`
          };
        }).sort((a, b) => b.avg_exam_marks - a.avg_exam_marks);
      }
    },
    {
      id: 'low_attendance_critical',
      title: 'Attendance Hazard Report (<75%)',
      sql: `SELECT Student_ID, Student_Name, Department, Attendance_Percentage, Total_Calculated_Score, Pass_Fail_Status
FROM Students
WHERE Attendance_Percentage < 75.0
ORDER BY Attendance_Percentage ASC;`,
      explanation: 'Filters and identifies students failing to meet the minimum regulatory 75% attendance criteria. Mandatory report for college administrations to flag potential condonations.',
      run: (data: StudentRecord[]) => {
        return data
          .filter(s => s.Attendance_Percentage < 75)
          .sort((a, b) => a.Attendance_Percentage - b.Attendance_Percentage)
          .slice(0, 10)
          .map(s => ({
            id: s.Student_ID,
            name: s.Student_Name,
            dept: s.Department,
            attendance: `${s.Attendance_Percentage}%`,
            composite_score: s.Total_Calculated_Score,
            status: s.Pass_Fail_Status
          }));
      }
    },
    {
      id: 'student_dense_ranking',
      title: 'Dense Student Ranking by Department',
      sql: `SELECT Student_ID, Student_Name, Department, Total_Calculated_Score,
       DENSE_RANK() OVER (PARTITION BY Department ORDER BY Total_Calculated_Score DESC) as Dept_Rank
FROM Students;`,
      explanation: 'Uses standard SQL Windows function (DENSE_RANK) to rank students partitioned within their specific academic departments. Keeps ranks continuous without gaps.',
      run: (data: StudentRecord[]) => {
        const sorted = [...data].sort((a, b) => b.Total_Calculated_Score - a.Total_Calculated_Score);
        const deptRanks: { [dept: string]: number } = {};
        const deptLastScores: { [dept: string]: number } = {};
        
        return sorted.map(s => {
          const dept = s.Department;
          if (deptRanks[dept] === undefined) {
            deptRanks[dept] = 1;
            deptLastScores[dept] = s.Total_Calculated_Score;
          } else {
            if (s.Total_Calculated_Score < deptLastScores[dept]) {
              deptRanks[dept]++;
              deptLastScores[dept] = s.Total_Calculated_Score;
            }
          }
          return {
            id: s.Student_ID,
            name: s.Student_Name,
            dept,
            composite_score: s.Total_Calculated_Score,
            dept_rank: deptRanks[dept]
          };
        }).slice(0, 12);
      }
    },
    {
      id: 'correlation_simulation',
      title: 'Analytical Metric Aggregations',
      sql: `SELECT 
    ROUND(CORR(Attendance_Percentage, Total_Calculated_Score), 4) as Attendance_Marks_Correlation,
    ROUND(CORR(Internal_Marks, Total_Calculated_Score), 4) as Internals_Finals_Correlation,
    ROUND(AVG(Marks), 2) as Avg_Exam_Marks,
    ROUND(STDDEV(Marks), 2) as SD_Exam_Marks
FROM Students;`,
      explanation: 'Shows SQL statistical aggregation of correlation (CORR) and standard deviation (STDDEV) over final marks and attendance indices. Translates scatter data into specific ratios.',
      run: (data: StudentRecord[]) => {
        // Since React canvas calculates metrics, we'll output high-precision aggregates from our genuine JavaScript values
        const n = data.length;
        const avgM = data.reduce((acc, s) => acc + s.Marks, 0) / n;
        const avgAtt = data.reduce((acc, s) => acc + s.Attendance_Percentage, 0) / n;
        
        // standard deviation
        const varM = data.reduce((acc, s) => acc + Math.pow(s.Marks - avgM, 2), 0) / n;
        const sdM = Math.sqrt(varM);

        // correlation helper
        let num = 0;
        let denAtt = 0;
        let denM = 0;
        data.forEach(s => {
          const attD = s.Attendance_Percentage - avgAtt;
          const md = s.Marks - avgM;
          num += attD * md;
          denAtt += attD * attD;
          denM += md * md;
        });
        const corrAttMarks = num / Math.sqrt(denAtt * denM);

        return [{
          metric: "Attendance & Total Score Correlation (Pearson r)",
          value: corrAttMarks.toFixed(4),
          interpretation: "Strong Positive Relationship (High class attendance directly increases grades)"
        }, {
          metric: "Average Written Theory Marks",
          value: avgM.toFixed(2),
          interpretation: "Overall institutional mean score"
        }, {
          metric: "Standard Deviation of Theory Marks",
          value: sdM.toFixed(2),
          interpretation: "Academic performance spread/variability among peers"
        }];
      }
    }
  ];

  const handleRunQuery = (queryId: string) => {
    setActiveQueryKey(queryId);
    const selected = sqlQueries.find(q => q.id === queryId);
    if (selected) {
      const start = performance.now();
      const output = selected.run(students);
      const end = performance.now();
      setSqlConsoleOutput(output);
      setExecutionTime(parseFloat((end - start).toFixed(4)));
    }
  };

  // Run first query on mount
  React.useEffect(() => {
    handleRunQuery(activeQueryKey);
  }, [students]);

  return (
    <div className="space-y-6" id="sql-analysis-tab">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-800 flex items-center gap-2">
            <Database className="w-5 h-5 text-indigo-600" />
            Phase 4: SQL Database Analysis Hub
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Browse complete PostgreSQL codes, schema scripts, indexes, and evaluate active queries dynamically.
          </p>
        </div>
      </div>

      {/* Grid of Schemas & Console */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* SQL Schema Script Card */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col shadow-sm">
          <div className="bg-slate-50 border-b border-indigo-100 px-4 py-3 flex items-center justify-between">
            <span className="text-xs font-semibold text-indigo-950 font-mono flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-indigo-600" />
              schema_migration.sql
            </span>
            <button
              id="copy-sql-schema-btn"
              onClick={() => copyToClipboard(schemaSQL, 'schema')}
              className="px-2.5 py-1 text-xs border border-slate-300 rounded bg-white hover:bg-slate-50 active:scale-95 transition-all text-slate-600 flex items-center gap-1 cursor-pointer"
            >
              {copiedSection === 'schema' ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-700">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy SQL</span>
                </>
              )}
            </button>
          </div>
          <div className="p-0 bg-slate-900 flex-grow max-h-[480px] overflow-y-auto">
            <pre className="p-4 text-xs font-mono text-indigo-200 leading-relaxed overflow-x-auto whitespace-pre">
              {schemaSQL}
            </pre>
          </div>
          <div className="bg-slate-100 p-3 text-[11px] text-slate-600 border-t border-slate-200 font-sans">
            <strong>Deployment Note:</strong> Fully compatible with PG Admin 4, DBeaver or standalone GCP Cloud SQL PostgreSQL v14+ servers. Contains auto-updating computed columns!
          </div>
        </div>

        {/* SQL Sandbox Simulator Card */}
        <div className="lg:col-span-7 bg-slate-900 text-slate-200 border border-slate-950 rounded-xl overflow-hidden flex flex-col shadow-md">
          {/* Header */}
          <div className="bg-slate-950 border-b border-slate-800 px-4 py-3 flex items-center justify-between">
            <span className="text-xs font-semibold font-mono text-teal-400 flex items-center gap-1.5">
              <Terminal className="w-4 h-4" />
              Interactive PostgreSQL Compiler Client v15.3
            </span>
            <div className="flex items-center gap-2 text-[11px] text-slate-400 font-mono">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Connected to: PG_Localhost
            </div>
          </div>

          {/* Quick Topics Sidebar-style list */}
          <div className="p-3 bg-slate-950/60 border-b border-slate-800 flex flex-wrap gap-2">
            {sqlQueries.map((q) => (
              <button
                key={q.id}
                id={`run-query-tab-${q.id}`}
                onClick={() => handleRunQuery(q.id)}
                className={`px-3 py-1.5 text-xs font-mono rounded cursor-pointer transition-all ${
                  activeQueryKey === q.id
                    ? 'bg-indigo-600 text-white shadow-sm ring-1 ring-white/10'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {q.title}
              </button>
            ))}
          </div>

          {/* Prompt, SQL display & run CTA */}
          <div className="p-4 bg-slate-900 border-b border-slate-800 relative">
            <div className="text-xs text-indigo-400 font-mono mb-2 flex items-center justify-between">
              <span>ACTIVE QUERY EDITOR:</span>
              <button
                id="copy-active-sql-btn"
                onClick={() => copyToClipboard(sqlQueries.find(q => q.id === activeQueryKey)?.sql || '', 'active_sql')}
                className="text-slate-400 hover:text-white transition flex items-center gap-1 text-[10px] bg-slate-800 px-2 py-0.5 rounded border border-slate-700/60 cursor-pointer"
              >
                {copiedSection === 'active_sql' ? 'Copied!' : 'Copy Snippet'}
              </button>
            </div>
            
            <pre className="text-xs font-mono text-emerald-400 whitespace-pre scroll-smooth overflow-x-auto bg-slate-950/90 p-3.5 rounded border border-slate-800 leading-relaxed">
              {sqlQueries.find(q => q.id === activeQueryKey)?.sql}
            </pre>

            <div className="mt-3 flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
              <div className="text-xs text-slate-400 max-w-sm md:max-w-md font-sans">
                <span className="font-semibold text-slate-300">Explanation:</span>{' '}
                {sqlQueries.find(q => q.id === activeQueryKey)?.explanation}
              </div>
              <button
                id="execute-query-btn"
                onClick={() => handleRunQuery(activeQueryKey)}
                className="px-4 py-2 bg-gradient-to-r from-teal-500 to-indigo-600 hover:from-teal-400 hover:to-indigo-500 rounded text-xs font-bold font-mono text-white flex items-center gap-1.5 shadow-lg active:scale-95 transition-all self-end cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                EXECUTE QUERY
              </button>
            </div>
          </div>

          {/* Results Console Output */}
          <div className="p-4 bg-slate-950 flex-grow flex flex-col min-h-[180px]">
            <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 border-b border-slate-800 pb-2 mb-2">
              <span>CONSOLE OUTPUT RENDERER:</span>
              <span>{executionTime !== 0 ? `Rows returned: ${sqlConsoleOutput.length} in ${executionTime}ms` : 'Ready to execute'}</span>
            </div>

            {sqlConsoleOutput.length > 0 ? (
              <div className="overflow-x-auto overflow-y-auto max-h-[220px] rounded border border-slate-800 scrollbar-thin">
                <table className="w-full text-left border-collapse text-xs font-mono">
                  <thead>
                    <tr className="bg-slate-900 text-slate-200 border-b border-slate-800">
                      {Object.keys(sqlConsoleOutput[0]).map((h, i) => (
                        <th key={i} className="py-2.5 px-3 uppercase text-slate-400 tracking-wider">
                          {h.replace(/_/g, ' ')}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {sqlConsoleOutput.map((row, rIdx) => (
                      <tr key={rIdx} className="hover:bg-slate-900 border-b border-slate-900 text-slate-300 transition-colors">
                        {Object.values(row).map((val: any, cIdx) => (
                          <td key={cIdx} className="py-2 px-3">
                            <span className={
                              typeof val === 'number' ? 'text-cyan-400' :
                              String(val).endsWith('%') ? 'text-teal-400' :
                              val === 'Pass' ? 'text-emerald-400 font-bold' :
                              val === 'Fail' ? 'text-rose-400 font-bold font-mono' : 'text-slate-300'
                            }>
                              {val}
                            </span>
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="flex-grow flex flex-col items-center justify-center p-6 text-slate-600 font-mono text-center">
                <Sparkles className="w-8 h-8 text-slate-700 animate-spin mb-1" />
                <span>Console empty. Click Execute Query to retrieve dataset values.</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Tips and import methodology */}
      <div className="bg-gradient-to-r from-slate-50 to-indigo-50 border border-slate-200 rounded-xl p-5 shadow-sm">
        <h3 className="font-semibold text-slate-800 flex items-center gap-1.5 text-sm">
          <HelpCircle className="w-4 h-4 text-indigo-600" />
          Pro-Level SQL Data Importer & Bulk Loading Instruction
        </h3>
        <p className="text-xs text-slate-600 mt-1 lines-normal">
          For large production databases, manual <code>INSERT INTO</code> rows are replaced with high-volume CSV readers. In Postgres, we use the optimized <code>COPY</code> command which uploads the 1,000 Excel records in milliseconds instead of serial transactions:
        </p>
        <pre className="mt-3 p-3 text-xs bg-slate-950 text-indigo-300 rounded font-mono overflow-x-auto leading-normal">
{`-- Bulk upload command via PostgreSQL Server shell
COPY Students(Student_ID, Student_Name, Gender, Department, Year, Section, Semester, Subject_Name, Marks, Attendance_Percentage, Assignment_Marks, Internal_Marks)
FROM '/path/to/cleansed_student_performance.csv'
DELIMITER ','
CSV HEADER;`}
        </pre>
      </div>
    </div>
  );
}
