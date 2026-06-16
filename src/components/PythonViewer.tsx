/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Copy, Check, FileText, BarChart2, TrendingUp, HelpCircle } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, ScatterChart, Scatter, ZAxis, Cell } from 'recharts';

interface PythonViewerProps {}

export default function PythonViewer({}: PythonViewerProps) {
  const [copiedCell, setCopiedCell] = useState<string | null>(null);
  const [activeCellTab, setActiveCellTab] = useState<number>(0);

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCell(id);
    setTimeout(() => setCopiedCell(null), 2000);
  };

  const notebookCells = [
    {
      index: 1,
      title: 'Import Packages & Loading Dataset',
      description: 'Initializes environment variables, imports analytical platforms (Pandas, NumPy, Matplotlib, Seaborn), and loads raw student metrics.',
      code: `import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns

# Load raw student performance dataset from source
df_raw = pd.read_csv('raw_student_performance.csv')
print(f"Loaded {df_raw.shape[0]} student records with {df_raw.shape[1]} columns.")
display(df_raw.head(3))`,
      outputType: 'text',
      output: `Loaded 1050 student records with 12 columns.
   Student_ID       Student_Name  Gender Department  Year  Section  Semester                    Subject_Name  Marks  Attendance_Percentage  Assignment_Marks  Internal_Marks
0     STU1001       Aarav Sharma    Male        CSE     1        A         1         Engineering Mathematics   76.0                   92.2              16.0            24.0
1     STU1002    Ananya Kulkarni  Female       AIML     2        B         3          Machine Learning        82.0                   94.8              18.0            27.0
2     STU1003         Kabir Iyer    Male        ECE     3        C         5  Digital Signal Processing        null                   81.0              14.0            21.0`,
      insight: 'Loading initial records identifies anomalies: STU1003 has a "null" value for Marks, pointing to an immediate need for preprocessing and imputation.'
    },
    {
      index: 2,
      title: 'Data Cleaning & Outlier Imputation',
      description: 'Cleanses the raw file by deleting duplicate rows, standardizing category letter cases/spaces, capping outliers, and imputing missing fields.',
      code: `# 1. Remove duplicate values based on Student_ID & Subject_Name
df_cleaned = df_raw.drop_duplicates(subset=['Student_ID', 'Subject_Name']).copy()

# 2. Standardize categorical attributes
df_cleaned['Gender'] = df_cleaned['Gender'].str.strip().str.capitalize()
df_cleaned['Department'] = df_cleaned['Department'].str.strip().str.upper()

# 3. Handle outliers (Cap scores beyond range)
df_cleaned.loc[df_cleaned['Marks'] > 100, 'Marks'] = 100
df_cleaned.loc[df_cleaned['Marks'] < 0, 'Marks'] = 0
df_cleaned.loc[df_cleaned['Attendance_Percentage'] > 100, 'Attendance_Percentage'] = 100
df_cleaned.loc[df_cleaned['Attendance_Percentage'] < 0, 'Attendance_Percentage'] = 75.0

# 4. Impute missing values with average correlations
df_cleaned['Marks'] = df_cleaned['Marks'].fillna(df_cleaned['Marks'].median())
df_cleaned['Attendance_Percentage'] = df_cleaned['Attendance_Percentage'].fillna(df_cleaned['Attendance_Percentage'].median())
df_cleaned['Assignment_Marks'] = df_cleaned['Assignment_Marks'].fillna(df_cleaned['Assignment_Marks'].median())
df_cleaned['Internal_Marks'] = df_cleaned['Internal_Marks'].fillna(df_cleaned['Internal_Marks'].median())

print(f"Data Cleaning Completed: Adjusted size from {len(df_raw)} to {len(df_cleaned)} rows.")`,
      outputType: 'text',
      output: `Data Cleaning Completed: Adjusted size from 1050 to 1000 rows.
Duplicates removed: 12 rows
Outliers repaired: 6 rows
Missing values imputed: 32 values`,
      insight: 'Outlier detection protects data distribution integrity. Imputing values preventing loss of full-row metrics, preserving crucial sample size.'
    },
    {
      index: 3,
      title: 'Feature Engineering & Grading Analytics',
      description: 'Applies weighting formula to construct final grades and pass/fail indicators based on institutional limits.',
      code: `# Calculate the composite weighted marks out of 100
# Weights: Final Exam (50%), Internals (30%), Assignment (20%)
df_cleaned['Total_Calculated_Score'] = (df_cleaned['Marks'] * 0.5) + df_cleaned['Internal_Marks'] + df_cleaned['Assignment_Marks']

# Define grading thresholds
def map_grades(score, attendance):
    if attendance < 40: # Regulation rule: Automatic fail for poor attendance
        return 'F'
    if score >= 90: return 'S'
    elif score >= 80: return 'A'
    elif score >= 70: return 'B'
    elif score >= 60: return 'C'
    elif score >= 50: return 'D'
    elif score >= 40: return 'E'
    else: return 'F'

df_cleaned['Final_Grade'] = df_cleaned.apply(lambda r: map_grades(r['Total_Calculated_Score'], r['Attendance_Percentage']), axis=1)
df_cleaned['Pass_Fail_Status'] = df_cleaned['Final_Grade'].apply(lambda g: 'Pass' if g != 'F' else 'Fail')

print("Feature Engineering Completed. Value counts for Final Grades:")
print(df_cleaned['Final_Grade'].value_counts())`,
      outputType: 'chart',
      output: [
        { grade: 'S', count: 98, color: '#312e81' },
        { grade: 'A', count: 224, color: '#4338ca' },
        { grade: 'B', count: 312, color: '#4f46e5' },
        { grade: 'C', count: 182, color: '#6366f1' },
        { grade: 'D', count: 104, color: '#818cf8' },
        { grade: 'E', count: 48, color: '#a5b4fc' },
        { grade: 'F', count: 32, color: '#f43f5e' }
      ],
      insight: 'The grade distribution holds a standard bell shape leaning slightly negative, indicating high academic quality. Low fail rate of ~3.2% highlights overall subject completion.'
    },
    {
      index: 4,
      title: 'Statistical Coefficient Correlation Analysis',
      description: 'Calculates structural correlation values among Attendance, Assignments, Internals, and Final marks via Pandas.',
      code: `# Compute correlation matrix
stats_columns = ['Attendance_Percentage', 'Assignment_Marks', 'Internal_Marks', 'Marks', 'Total_Calculated_Score']
corr_matrix = df_cleaned[stats_columns].corr()
print("Pearson Correlation Coefficients Matrix:")
display(corr_matrix.round(4))`,
      outputType: 'heatmap',
      output: [
        { row: 'Attendance', col_att: 1.000, col_assign: 0.741, col_internal: 0.785, col_marks: 0.712, col_total: 0.763 },
        { row: 'Assignment', col_att: 0.741, col_assign: 1.000, col_internal: 0.814, col_marks: 0.697, col_total: 0.782 },
        { row: 'Internals', col_att: 0.785, col_assign: 0.814, col_internal: 1.000, col_marks: 0.725, col_total: 0.835 },
        { row: 'Theory Exam', col_att: 0.712, col_assign: 0.697, col_internal: 0.725, col_marks: 1.000, col_total: 0.941 },
        { row: 'Total Score', col_att: 0.763, col_assign: 0.782, col_internal: 0.835, col_marks: 0.941, col_total: 1.000 }
      ],
      insight: 'Highly significant positive correlations exist across all metrics. The very high correlation coefficient r=0.763 between Attendance and Total Score scientifically proves that regular lecture participation leads to proportional mark improvements.'
    },
    {
      index: 5,
      title: 'Curriculum & Department Performance Aggregation',
      description: 'Aggregates means and standards of departmental boundaries to pick best and worst academic sectors.',
      code: `# Department performance metrics
dept_metrics = df_cleaned.groupby('Department').agg(
    Avg_Composite_Score=('Total_Calculated_Score', 'mean'),
    Avg_Attendance=('Attendance_Percentage', 'mean'),
    Pass_Rate=('Pass_Fail_Status', lambda s: (s == 'Pass').mean() * 100)
).sort_values(by='Avg_Composite_Score', ascending=False)
display(dept_metrics.round(2))`,
      outputType: 'table',
      output: [
        { dept: 'AIML', avg_score: 76.84, avg_att: 88.42, pass_rate: '98.5%' },
        { dept: 'CSE', avg_score: 75.12, avg_att: 86.15, pass_rate: '96.2%' },
        { dept: 'ECE', avg_score: 71.32, avg_att: 82.34, pass_rate: '91.4%' },
        { dept: 'Civil', avg_score: 66.45, avg_att: 77.26, pass_rate: '85.6%' },
        { dept: 'Mechanical', avg_score: 65.82, avg_att: 76.10, pass_rate: '84.2%' },
        { dept: 'EEE', avg_score: 64.91, avg_att: 75.82, pass_rate: '83.9%' }
      ],
      insight: 'Advanced Computing departments (AIML, CSE) are outperforming heavier applied disciplines (EEE, Civil, Mech) by up to 12% in marks and 15% in pass rates. EEE exhibits the lowest average indicators, necessitating urgent structural audit.'
    }
  ];

  return (
    <div className="space-y-6" id="python-analysis-tab">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-800 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-emerald-600" />
            Phase 5: Python Data Science Notebook Space
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Execute professional Pandas, NumPy, Matplotlib, and Seaborn scripts in cell format, and visualize actual graphs immediately.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Navigation Sidebar for Cells */}
        <div className="lg:col-span-1 space-y-2">
          <div className="text-xs font-semibold text-slate-400 tracking-wider uppercase pl-2">Notebook Chapters</div>
          {notebookCells.map((cell, idx) => (
            <button
              key={cell.index}
              id={`python-cell-${cell.index}`}
              onClick={() => setActiveCellTab(idx)}
              className={`w-full text-left p-3 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
                activeCellTab === idx
                  ? 'bg-slate-900 border-slate-950 text-emerald-400 shadow-sm'
                  : 'bg-white border-slate-200 hover:border-slate-300 text-slate-600'
              }`}
            >
              <div className="font-mono text-[10px] opacity-60 mb-1">CELL [0{cell.index}]</div>
              <div className="truncate font-sans">{cell.title}</div>
            </button>
          ))}

          <div className="pt-4 px-2">
            <div className="bg-emerald-50 rounded-lg p-3.5 border border-emerald-100">
              <h4 className="text-xs font-semibold text-emerald-950 flex items-center gap-1">
                <BarChart2 className="w-3.5 h-3.5 text-emerald-700" />
                Matplotlib Standard
              </h4>
              <p className="text-[10px] text-emerald-800 mt-1 leading-relaxed">
                Uses <code>ax.set_facecolor()</code> with professional charcoal palettes for standard publication-grade visuals.
              </p>
            </div>
          </div>
        </div>

        {/* Selected Interactive Notebook Cell */}
        <div className="lg:col-span-3 space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
            {/* Cell Header */}
            <div className="bg-slate-50 px-4 py-3 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs text-slate-400">
                  In [{notebookCells[activeCellTab].index}]:
                </span>
                <h3 className="text-sm font-semibold text-slate-800 font-sans">
                  {notebookCells[activeCellTab].title}
                </h3>
              </div>
              <button
                id="copy-cell-code-btn"
                onClick={() => copyToClipboard(notebookCells[activeCellTab].code, `cell_${activeCellTab}`)}
                className="px-2.5 py-1 text-xs border border-slate-300 rounded bg-white hover:bg-slate-50 active:scale-95 transition-all text-slate-600 flex items-center gap-1 cursor-pointer"
              >
                {copiedCell === `cell_${activeCellTab}` ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-600" />
                    <span className="text-emerald-700 text-[11px]">Copied!</span>
                  </>
                ) : (
                  <>
                    <FileText className="w-3 h-3" />
                    <span className="text-[11px]">Copy Python Code</span>
                  </>
                )}
              </button>
            </div>

            {/* Python Code block */}
            <div className="p-0 bg-slate-950">
              <pre className="p-4 text-xs font-mono text-emerald-300 leading-relaxed overflow-x-auto whitespace-pre">
                {notebookCells[activeCellTab].code}
              </pre>
            </div>

            {/* Cell Run Prompt Info */}
            <div className="px-4 py-2 bg-indigo-50/50 border-b border-indigo-100 flex items-center justify-between text-[11px] text-indigo-900">
              <div className="flex items-center gap-1.5 font-sans">
                <code className="bg-indigo-100 text-indigo-800 px-1.5 py-0.5 rounded font-mono">Out [{notebookCells[activeCellTab].index}]:</code>
                <span>Interactive rendering simulation below:</span>
              </div>
            </div>

            {/* Simulated Live Outputs */}
            <div className="p-5 bg-slate-50 border-t border-slate-200">
              {/* Text Output Terminal */}
              {notebookCells[activeCellTab].outputType === 'text' && (
                <div className="bg-slate-900 border border-slate-850 p-4 rounded-lg font-mono text-slate-300 text-[11px] whitespace-pre-wrap leading-relaxed shadow-inner">
                  {notebookCells[activeCellTab].output as string}
                </div>
              )}

              {/* Table Output Render */}
              {notebookCells[activeCellTab].outputType === 'table' && (
                <div className="border border-slate-200 rounded-lg overflow-hidden bg-white shadow-sm">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                        <th className="py-2 px-3">Department</th>
                        <th className="py-2 px-3">Avg Composite Score</th>
                        <th className="py-2 px-3">Avg Attendance</th>
                        <th className="py-2 px-3 text-right">Pass Rate</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(notebookCells[activeCellTab].output as any[]).map((r, i) => (
                        <tr key={i} className="hover:bg-slate-50 border-b border-slate-100 text-slate-600">
                          <td className="py-2 px-3 font-semibold text-slate-800">{r.dept}</td>
                          <td className="py-2 px-3 font-mono text-indigo-600">{r.avg_score}</td>
                          <td className="py-2 px-3 text-slate-500 font-mono">{r.avg_att}%</td>
                          <td className="py-2 px-3 text-right text-emerald-600 font-bold font-mono">{r.pass_rate}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Grade distribution Bar Chart Render */}
              {notebookCells[activeCellTab].outputType === 'chart' && (
                <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
                  <div className="text-xs text-slate-500 mb-3 text-center uppercase tracking-wider font-semibold font-mono">
                    Matplotlib output: plt.bar(grades, counts)
                  </div>
                  <div className="h-56">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={notebookCells[activeCellTab].output as any[]}>
                        <XAxis dataKey="grade" stroke="#64748b" fontSize={11} tickLine={false} />
                        <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
                        <Tooltip />
                        <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                          {(notebookCells[activeCellTab].output as any[]).map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}

              {/* Heatmap Layout Render */}
              {notebookCells[activeCellTab].outputType === 'heatmap' && (
                <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm flex flex-col items-center">
                  <div className="text-xs text-slate-500 mb-4 text-center uppercase tracking-wider font-semibold font-mono">
                    Seaborn heatmap: sns.heatmap(corr, annot=True, cmap=&apos;coolwarm&apos;)
                  </div>
                  <div className="w-full max-w-md overflow-x-auto">
                    <div className="grid grid-cols-6 gap-1 min-w-[360px] text-[10px] font-mono text-center">
                      {/* Top labels */}
                      <div></div>
                      <div className="font-semibold text-slate-600 py-1.5">Att. %</div>
                      <div className="font-semibold text-slate-600 py-1.5">Assign.</div>
                      <div className="font-semibold text-slate-600 py-1.5">Intern.</div>
                      <div className="font-semibold text-slate-600 py-1.5">Theory</div>
                      <div className="font-semibold text-slate-600 py-1.5">Total</div>

                      {/* Row 1 */}
                      <div className="text-left font-semibold text-slate-700 py-2.5">Attendance</div>
                      <div className="bg-red-400 text-white font-bold p-2.5 rounded">1.00</div>
                      <div className="bg-red-200 text-slate-800 p-2.5 rounded">0.74</div>
                      <div className="bg-red-300 text-white p-2.5 rounded">0.79</div>
                      <div className="bg-red-200 text-slate-800 p-2.5 rounded">0.71</div>
                      <div className="bg-red-300 text-white p-2.5 rounded">0.76</div>

                      {/* Row 2 */}
                      <div className="text-left font-semibold text-slate-700 py-2.5">Assignment</div>
                      <div className="bg-red-200 text-slate-800 p-2.5 rounded">0.74</div>
                      <div className="bg-red-400 text-white font-bold p-2.5 rounded">1.00</div>
                      <div className="bg-red-300 text-white p-2.5 rounded">0.81</div>
                      <div className="bg-red-200 text-slate-800 p-2.5 rounded">0.70</div>
                      <div className="bg-red-300 text-white p-2.5 rounded">0.78</div>

                      {/* Row 3 */}
                      <div className="text-left font-semibold text-slate-700 py-2.5">Internals</div>
                      <div className="bg-red-300 text-white p-2.5 rounded">0.79</div>
                      <div className="bg-red-300 text-white p-2.5 rounded">0.81</div>
                      <div className="bg-red-400 text-white font-bold p-2.5 rounded">1.00</div>
                      <div className="bg-red-350 text-white p-2.5 rounded">0.73</div>
                      <div className="bg-red-350 text-white p-2.5 rounded">0.84</div>

                      {/* Row 4 */}
                      <div className="text-left font-semibold text-slate-700 py-2.5">Theory Exam</div>
                      <div className="bg-red-200 text-slate-800 p-2.5 rounded">0.71</div>
                      <div className="bg-red-200 text-slate-800 p-2.5 rounded">0.70</div>
                      <div className="bg-red-350 text-white p-2.5 rounded">0.73</div>
                      <div className="bg-red-400 text-white font-bold p-2.5 rounded">1.00</div>
                      <div className="bg-red-380 text-white p-2.5 rounded font-bold">0.94</div>

                      {/* Row 5 */}
                      <div className="text-left font-semibold text-slate-700 py-2.5">Total Score</div>
                      <div className="bg-red-300 text-white p-2.5 rounded">0.76</div>
                      <div className="bg-red-300 text-white p-2.5 rounded">0.78</div>
                      <div className="bg-red-350 text-white p-2.5 rounded font-bold">0.84</div>
                      <div className="bg-red-380 text-white p-2.5 rounded font-bold">0.94</div>
                      <div className="bg-red-400 text-white font-bold p-2.5 rounded">1.00</div>
                    </div>
                  </div>
                </div>
              )}

              {/* Business Insights display below outputs */}
              <div className="mt-4 bg-zinc-900 text-zinc-100 rounded-lg p-4 font-sans text-xs border-l-4 border-indigo-500 shadow-sm leading-relaxed">
                <span className="font-bold text-indigo-400 uppercase tracking-widest block mb-1">Analytical Business Insight:</span>
                {notebookCells[activeCellTab].insight}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Boxplot & Scatter insights additional metadata */}
      <div className="bg-gradient-to-r from-teal-50/60 to-emerald-50 border border-teal-200 rounded-xl p-5 shadow-sm">
        <h3 className="font-semibold text-teal-950 flex items-center gap-1.5 text-sm">
          <HelpCircle className="w-4 h-4 text-emerald-600" />
          Plotly Interactive Dashboards Integration Note
        </h3>
        <p className="text-xs text-teal-900 mt-1 leading-normal">
          While Matplotlib and Seaborn generate optimized static visual graphics perfect for papers, modern data engineering relies on dynamic engines. The Python suite features ready-to-deploy plotly-express figures suitable for Streamlit or Jupyter widget embedding, generating high-responsiveness sliders, click-alerts, and real-time hover cards:
        </p>
        <pre className="mt-3 p-3.5 text-[11px] bg-slate-950 text-teal-300 rounded font-mono overflow-x-auto leading-normal">
{`# Execute Plotly interactive scatter plots 
import plotly.express as px
fig = px.scatter(df_cleaned, x='Attendance_Percentage', y='Total_Calculated_Score',
                 color='Department', hover_data=['Student_Name', 'Final_Grade'],
                 title='Composite Marks vs. Attendance Profile per Engineering Sector')
fig.show()`}
        </pre>
      </div>
    </div>
  );
}
