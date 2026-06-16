/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Sigma, Copy, Check, Info, HelpCircle } from 'lucide-react';

export default function DAXViewer() {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [activeDaxId, setActiveDaxId] = useState<string>('avg_marks');

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(id);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const daxMeasures = [
    {
      id: 'avg_marks',
      name: 'Average Exam Marks',
      formula: `Average Final Marks = 
ROUND(
    AVERAGE(Students[Marks]),
    2
)`,
      purpose: 'Measures the base institutional average written examination score, ignoring internals.',
      explanation: 'Utilizes the standard AVERAGE aggregation function to calculate the mean of the [Marks] column in the Students dataset. Rounded to 2 decimal places for neat formatting in visual cards.',
      cardMock: '71.55'
    },
    {
      id: 'pass_pct',
      name: 'Overall Pass Percentage',
      formula: `Pass Percentage = 
DIVIDE(
    CALCULATED(
        COUNTROWS(Students),
        Students[Pass_Fail_Status] = "Pass"
    ),
    COUNTROWS(Students),
    0
) * 100`,
      purpose: 'Identifies the proportional success of students passing their composite criteria.',
      explanation: 'Uses the DIVIDE function to safely divide (preventing Division-by-Zero errors) the count of passing rows by the overall student row count. Standard CALCULATE shifts filter context to isolate "Pass" statuses.',
      cardMock: '91.20%'
    },
    {
      id: 'fail_pct',
      name: 'Overall Fail Percentage',
      formula: `Fail Percentage = 
100 - [Pass Percentage]`,
      purpose: 'Identifies student performance failure, highlighting departmental distress.',
      explanation: 'Calculated as a clean complementary measure subtracted from the existing [Pass Percentage] measure. Reusing measures improves model modularity and reduces recompilation overhead in Power BI.',
      cardMock: '8.80%'
    },
    {
      id: 'avg_attendance',
      name: 'Average Attendance Rate',
      formula: `Average Attendance = 
AVERAGE(Students[Attendance_Percentage])`,
      purpose: 'Measures overall student lecture attendance across semesters and sections.',
      explanation: 'Provides base aggregative support over the Attendance column. Crucial filter driver in Power BI dashboards to identify departments below condonation limits.',
      cardMock: '81.84%'
    },
    {
      id: 'top_performer',
      name: 'Top Performer Name Finder',
      formula: `Top Performer Student = 
CALCULATE(
    SELECTEDVALUE(Students[Student_Name]),
    TOPN(
        1, 
        ALL(Students), 
        [Average Final Marks], 
        DESC
    )
)`,
      purpose: 'Dynamically extracts the name of the highest scoring student based on local filters.',
      explanation: 'Utilizes TOPN to create an in-memory single-row table containing the absolute highest scorer. SELECTEDVALUE then extracts the string name. The ALL modifier clears row-level constraints.',
      cardMock: 'Aarav Sharma'
    },
    {
      id: 'student_rank',
      name: 'General Student Ranking',
      formula: `Student Academic Rank = 
IF(
    HASONEVALUE(Students[Student_ID]),
    RANKX(
        ALLSELECTED(Students),
        [Average Final Marks],
        ,
        DESC,
        Dense
    ),
    BLANK()
)`,
      purpose: 'Dynamically ranks individual active students based on their exam grade results.',
      explanation: 'Uses RANKX to compile a dense descending rank of students. To prevent meaningless ranks appearing in "Total" rows of visual tables, HASONEVALUE acts as a safety guard rendering blanks if multiple students are present.',
      cardMock: 'Rank #02'
    },
    {
      id: 'dept_rank',
      name: 'Department-wise Rank Finder',
      formula: `Department Academic Rank = 
RANKX(
    ALL(Students[Department]),
    CALCULATE(
        AVERAGE(Students[Total_Calculated_Score])
    ),
    ,
    DESC,
    Dense
)`,
      purpose: 'Ranks the 6 physical engineering branches based on average cumulative composite marks.',
      explanation: 'Performs group categorization. Isolates physical departments via ALL(Students[Department]), calculates average scores, and ranks them. Essential measure for branch leaderboard visuals.',
      cardMock: 'Rank #01 (AIML)'
    },
    {
      id: 'subject_rank',
      name: 'Subject-wise Difficulty Rank',
      formula: `Subject Performance Rank = 
RANKX(
    ALL(Students[Subject_Name]),
    CALCULATE(
        AVERAGE(Students[Marks])
    ),
    ,
    DESC,
    Dense
)`,
      purpose: 'Ranks courses to instantly separate the hardest subjects matching performance criteria.',
      explanation: 'Uses RANKX across the Subject list. Ranking in descending order places the easiest courses (highest marks) at Rank 1, while the hardest courses reside at the absolute bottom of the rank indices.',
      cardMock: 'Rank #14'
    }
  ];

  return (
    <div className="space-y-6" id="dax-measures-tab">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-800 flex items-center gap-2">
            <Sigma className="w-5 h-5 text-indigo-600" />
            Phase 7: Power BI DAX Calculation Formula Book
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Standardized Power BI measures using advanced DAX commands, filter contexts, and calculated evaluations.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Selection sidebar of DAX list */}
        <div className="md:col-span-4 space-y-2">
          <div className="text-xs font-semibold text-slate-400 tracking-wider uppercase pl-2">Available Measures</div>
          {daxMeasures.map((d) => (
            <button
              key={d.id}
              id={`dax-btn-${d.id}`}
              onClick={() => setActiveDaxId(d.id)}
              className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-center justify-between cursor-pointer ${
                activeDaxId === d.id
                  ? 'bg-indigo-600 border-indigo-700 text-white shadow-md'
                  : 'bg-white border-slate-200 hover:border-slate-300 text-slate-700'
              }`}
            >
              <div className="flex items-center gap-2">
                <div className={`p-1.5 rounded ${activeDaxId === d.id ? 'bg-indigo-700 text-teal-300' : 'bg-slate-100 text-slate-600'}`}>
                  <Sigma className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold leading-tight">{d.name}</div>
                  <div className={`text-[10px] mt-0.5 ${activeDaxId === d.id ? 'text-indigo-200' : 'text-slate-400'}`}>
                    Active measure formula
                  </div>
                </div>
              </div>
              <div className={`text-xs font-mono font-bold px-2 py-0.5 rounded ${activeDaxId === d.id ? 'bg-indigo-500 text-teal-200' : 'bg-slate-100 text-slate-600'}`}>
                {d.cardMock}
              </div>
            </button>
          ))}
        </div>

        {/* Selected DAX Editor Panel */}
        <div className="md:col-span-8 bg-slate-900 border border-slate-950 text-slate-100 rounded-xl overflow-hidden flex flex-col shadow-md">
          {/* Editor Header */}
          <div className="bg-slate-950 px-4 py-3 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-500"></span>
              <span className="text-xs font-bold font-mono text-teal-400">DAX Measure Schema</span>
            </div>
            <button
              id="copy-dax-btn"
              onClick={() => copyToClipboard(daxMeasures.find(d => d.id === activeDaxId)?.formula || '', activeDaxId)}
              className="px-2.5 py-1 text-xs border border-slate-800 rounded bg-slate-800 hover:bg-slate-700 active:scale-95 transition-all text-slate-300 flex items-center gap-1 cursor-pointer"
            >
              {copiedKey === activeDaxId ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400 text-[11px]">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span className="text-[11px]">Copy Formula</span>
                </>
              )}
            </button>
          </div>

          {/* Formula preview screen */}
          <div className="p-0 bg-slate-950 flex-grow font-mono">
            <pre className="p-6 text-xs text-indigo-200 leading-relaxed overflow-x-auto whitespace-pre">
              {daxMeasures.find(d => d.id === activeDaxId)?.formula}
            </pre>
          </div>

          {/* Explanatory description footer */}
          <div className="p-5 bg-slate-900 border-t border-slate-800 space-y-3">
            <div className="flex items-start gap-2.5">
              <Info className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
              <div className="text-xs text-slate-300 space-y-1">
                <span className="font-bold text-slate-200 block">Calculation Method:</span>
                <p className="leading-relaxed text-slate-450">{daxMeasures.find(d => d.id === activeDaxId)?.explanation}</p>
              </div>
            </div>

            <div className="bg-slate-950/60 p-3 rounded text-[11px] text-teal-400/90 font-sans border-l-2 border-teal-500">
              <strong>Dynamic Filter Response:</strong> This measure responds dynamically to slicers (Department, Semester, Section) selected in the Power BI dashboard runtime, preserving execution speed.
            </div>
          </div>
        </div>
      </div>

      {/* Corporate Power BI Modeling standard note */}
      <div className="bg-gradient-to-r from-indigo-50/50 to-purple-50/50 border border-indigo-100 rounded-xl p-5 shadow-sm">
        <h3 className="font-semibold text-indigo-950 flex items-center gap-1.5 text-sm">
          <HelpCircle className="w-4 h-4 text-indigo-600" />
          Power BI Dynamic Modeling: Measures vs. Calculated Columns
        </h3>
        <p className="text-xs text-indigo-900 mt-1.5 leading-relaxed">
          For raw database manipulation, adding elements via <code>Calculated Columns</code> increases the workspace storage size because values are computed row-by-row on disk. In clean professional design, we use <strong>DAX Measures</strong> which are processed dynamically in CPU memory on the fly. This optimizes high-performance data hierarchies and accelerates data rendering on large dataset maps.
        </p>
      </div>
    </div>
  );
}
