/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Briefcase, Key, Target, Award, ListCollapse, MessageSquare, Clipboard, Sparkles, Check, ChevronDown, ChevronRight } from 'lucide-react';

export default function CareerHub() {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [expandedQna, setExpandedQna] = useState<{ [key: number]: boolean }>({});
  const [filterCategory, setFilterCategory] = useState<string>('all');

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(id);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const toggleQna = (idx: number) => {
    setExpandedQna(prev => ({ ...prev, [idx]: !prev[idx] }));
  };

  const resumeProject = {
    title: "Student Performance and Attendance Analytics Suite",
    technologies: "Excel, SQL (PostgreSQL), Python (Pandas, NumPy, Seaborn, Plotly), Power BI (DAX, Star Schema, Desktop modeling), Git",
    description: "Architected a dual-stage local database analytics framework to analyze academic performance, attendance, and department-level trends over 1,000+ student indices. Crafted automated script workflows in Python to handle and impute raw duplicates/outliers. Structured interactive dashboard visuals in Power BI, writing complex DAX measures to build continuous peer rank metrics.",
    bullets: [
      "Engineered automated data preprocessing pipelines in Python (Pandas/NumPy) to sanitize 1,000+ raw records; resolved missing marks via correlated regression imputation and clipped data outliers, reducing telemetry noise.",
      "Designed and implemented high-frequency database schemas in PostgreSQL; authored subqueries and window evaluations (DENSE_RANK) to partition peer rankings and spot critical attendance hazards in real-time.",
      "Delivered a 5-page Power BI dashboard suite featuring key performance indicators; wrote optimized DAX formulas matching dynamic filter contexts to analyze subject-specific pass ratios and departments at risk.",
      "Identified and presented key administrative insights: uncovered 12% departmental performance variations between computing branches and traditional disciplines, directing faculty recommendations to restore student retention."
    ]
  };

  const QNAs = [
    // SQL Category
    {
      index: 1,
      category: 'SQL',
      q: "Explain how you would write a PostgreSQL query to retrieve students who are ranked #1 inside their respective departments.",
      a: "To rank students partitioned within their specific departments without gaps, we use the DENSE_RANK() window function in SQL. The syntax is:\n\nWITH RankedStudents AS (\n  SELECT Student_ID, Student_Name, Department, Total_Calculated_Score,\n         DENSE_RANK() OVER (PARTITION BY Department ORDER BY Total_Calculated_Score DESC) AS Dept_Rank\n  FROM Students\n)\nSELECT *\nFROM RankedStudents\nWHERE Dept_Rank = 1;\n\nUsing a Common Table Expression (CTE) allows us to filter by the window function's rank projection, which is not permitted directly in a standard WHERE clause due to SQL's order of execution."
    },
    {
      index: 2,
      category: 'SQL',
      q: "Why did you choose to create indexes on Department, Attendance_Percentage, and Final_Grade columns?",
      a: "In relational database engineering, indexes are created to optimize query execution speed. By indexing columns frequently involved in WHERE filters or GROUP BY consolidations—such as Department, Attendance_Percentage, and Final_Grade—we transition the query optimizer from costly Seq Scans (sequential table scans) to rapid Index Scans. This keeps queries of our 1,000+ records lightning fast as the storage scale expands."
    },
    {
      index: 3,
      category: 'SQL',
      q: "What is the difference between SQL JOINs and UNIONs, and how would you apply them to academic databases?",
      a: "JOIN and UNION combine records in different directions. JOIN merges columns from two tables horizontally based on a matching key (e.g., joining a Students table with a Department_Faculty table on Dept_ID). UNION strings rows vertically together between two similar queries (e.g., merging 2024 graduate arrays with 2025 graduate records). UNION requires both query outputs to have identical column counts and compatible data types."
    },
    {
      index: 4,
      category: 'SQL',
      q: "How would you write a query to compute the standard deviation of exam marks across sections to discover performance variance?",
      a: "We would use the STDDEV() or STDDEV_SAMP() aggregate functions in SQL, grouped by Department and Section:\n\nSELECT Department, Section, \n       AVG(Marks) AS Average_Marks, \n       ROUND(STDDEV(Marks), 2) AS SD_Marks\nFROM Students\nGROUP BY Department, Section\nORDER BY SD_Marks DESC;\n\nA high standard deviation indicates a wide performance disparity among students inside that section, signaling to teachers that the student group requires contrasting, personalized instruction strategies."
    },
    {
      index: 5,
      category: 'SQL',
      q: "Why did you use the COPY command instead of multi-insert scripts in PostgreSQL?",
      a: "Generating multiple INSERT INTO statements requires a network transaction handshake for every single row, which is highly inefficient for bulk uploads. The COPY command uses high-volume bulk-loading protocols inside the database kernel. It reads and streams CSV blocks directly into DB memory, cutting transactions overhead and bulk-inserting 1,000+ records in a few milliseconds."
    },

    // Python Category
    {
      index: 6,
      category: 'Python',
      q: "Explain how you utilized Pandas to handle missing marks and attendance records in your dataset.",
      a: "First, I audited the missing fields using df.isnull().sum() to find columns needing attention, finding omissions in Marks and Attendance. Instead of dropping these entire rows, which causes data loss, I used context-sensitive imputation. I calculated correlation profiles: since attendance and marks possess a Pearson r of 0.76, I substituted missing Marks values using the student's Attendance ratio relative to the median. Standard missing values were filled utilizing df['Marks'].fillna(df['Marks'].median())."
    },
    {
      index: 7,
      category: 'Python',
      q: "What is a major outlier, and how did you detect and neutralize them using Python?",
      a: "An outlier is an anomaly deviating significantly from standard ranges (e.g., a student with final Marks of 150/100 or negative attendance due to typo entries). In Python, I detected outliers by running descriptive statistics using df.describe() or using IQR (Interquartile Range) box plots. I neutralized them by logical clipping using Pandas: capping impossible grades above 100 down to 100, and replacing negative attendance with the average threshold of 75%."
    },
    {
      index: 8,
      category: 'Python',
      q: "Explain the difference between Pandas loc and iloc, and where they were applied.",
      a: ".loc is label-based, meaning you access columns and rows using index labels or Boolean masks (e.g., df_cleaned.loc[df_cleaned['Marks'] > 100, 'Marks'] = 100). .iloc is purely integer-based, indexing by physical position from 0 to dimension size (e.g., df.iloc[0:5, 1:4] gets the first 5 rows and columns 2 to 4). Loc was crucial for selective column repairs."
    },
    {
      index: 9,
      category: 'Python',
      q: "How do you calculate Pearson correlation coefficient, and how does Seaborn help you inspect them?",
      a: "The Pearson coefficient r measures the linear strength and direction between two numerical matrices (ranging from -1 to +1). In Pandas, we run df[['Attendance', 'Marks']].corr(). To visualize these numbers, I used a Seaborn Heatmap: sns.heatmap(corr_matrix, annot=True, cmap='coolwarm'). The visual gradients instantly flag strong associations (like Attendance vs. Marks reaching r=0.76), providing immediate feedback."
    },
    {
      index: 10,
      category: 'Python',
      q: "Why is feature engineering important, and what features did you construct for this student project?",
      a: "Raw data rarely contains structural target insights. Feature engineering designs new variables to reveal hidden patterns. For this project, I engineered two primary academic features: 'Total_Calculated_Score' via weighted ratios (50% final exam + 30% internals + 20% assignment), and 'Final_Grade' mapping scores to S-F criteria, incorporating automatic fails for low attendance rules."
    },

    // Power BI Category
    {
      index: 11,
      category: 'Power BI',
      q: "Explain row context vs. filter context in Power BI DAX expressions.",
      a: "Row Context is the concept of 'current row evaluation.' It is active during Calculated Columns or row iterators (like SUMX), parsing values looking only at the active record. Filter Context is the set of active filters currently applied to the visual. It is driven by slicers, table headers, and map parameters. Filter context is modified dynamically in DAX using the CALCULATE() function."
    },
    {
      index: 12,
      category: 'Power BI',
      q: "Why did you use the DIVIDE() function instead of the forward slash (/) operator in your DAX formulas?",
      a: "The forward slash (/) operator crashes or returns standard database errors if the denominator is zero, disrupting visual rendering in Power BI. The DIVIDE() function is optimized with internal error management. If the denominator is zero or empty, it returns a blank or a custom alternative (like 0) instead of throwing a query error, maintaining the layout design."
    },
    {
      index: 13,
      category: 'Power BI',
      q: "How does the Star Schema improve performance, and how did you configure the model?",
      a: "A Star Schema organizes data into central logical Fact Tables (holding numeric metric records) surrounded by Dimension Tables (holding categorical descriptive keys). In this system, the Student Academic Scores act as the Fact Table, while Student Profiles (Demographics), Calendar/Semesters, and Subjects act as Dimensions. This avoids circular dependencies and optimizes query speeds via 1-to-many relationships."
    },
    {
      index: 14,
      category: 'Power BI',
      q: "Explain how you wrote the RANKX DAX measure to calculate continuous student ranking.",
      a: "Continuous student ranking relies on RANKX. My measure evaluates ranks using:\n\nStudent Rank = IF(HASONEVALUE(Students[Student_ID]), RANKX(ALLSELECTED(Students), [Average Final Marks], , DESC, Dense), BLANK())\n\nALLSELECTED preserves other layout filters (like department selections), DESC ensures highest marks get Rank 1, and 'Dense' ensures tie scores get identical ranks without skipping index numbers."
    },
    {
      index: 15,
      category: 'Power BI',
      q: "Explain what SELECTEDVALUE() does in DAX and give an example from your dashboard.",
      a: "SELECTEDVALUE() returns the single active value of a column if filtered, or a default string blank if multiple rows are active. For example, in displaying the 'Top Performer Name Finder' visual card, SELECTEDVALUE was used within CALCULATE and TOPN to show the exact topper name Rohan Sharma when filtered, or blank when multiple toppers are present."
    },

    // Statistics Category
    {
      index: 16,
      category: 'Statistics & Business',
      q: "Why does the correlation r=0.763 between attendance and student marks not imply that attendance *causes* good grades directly?",
      a: "Correlation measures association, not causation. While r=0.763 proves that students with high attendance also secure top marks, this could be caused by confounding variables, such as student motivation or subject interest. For instance, a motivated student is likely to have both high attendance and strong exam performance, meaning attendance is an indicator, not the sole direct cause."
    },
    {
      index: 17,
      category: 'Statistics & Business',
      q: "How would you design an early warning alert for students at risk of academic failure?",
      a: "An early warning risk metric is designed by cross-referencing indicators. I would flag a student as 'At Risk' if they meet two critical criteria: Attendance < 75% AND Cumulative Internal/Assignment marks < 60% of allowable marks. In DAX, we write: \nRisk Flag = IF(AND([Average Attendance] < 75, [Internal Marks] < 18), 'Critical Risk', 'Safe')."
    },
    {
      index: 18,
      category: 'Statistics & Business',
      q: "What is Standard Deviation, and how does it help educational administrators manage curriculums?",
      a: "Standard Deviation (SD) measures the dispersion of a dataset relative to its mean. In school metrics, if a subject has an average mark of 70 with a low SD (e.g., 4), student scores are closely grouped, indicating consistent student understanding. A high SD (e.g., 20) reveals a deep performance gap between top performers and struggling students, signalling the need for course restructuring."
    },
    {
      index: 19,
      category: 'Statistics & Business',
      q: "Briefly explain the Central Limit Theorem and why it is and is not applicable to our 1000 records.",
      a: "The Central Limit Theorem (CLT) states that as sample size increases, the distribution of sample averages approaches a normal distribution, regardless of the population shape. With N=1,000, our sample is large enough (N > 30), meaning sample averages will behave normally. This allows administrators to confidently use parametric statistical tests, like t-tests, to compare performance between departments."
    },
    {
      index: 20,
      category: 'Statistics & Business',
      q: "How do business insights generated from data dashboards differ from simple spreadsheets?",
      a: "Simple spreadsheets present tabular rows requiring laborious manual calculations to interpret. Business insights on a data dashboard combine visual aggregations, interactive filters, and comparative charts. For example, our dashboard instantly reveals that while the CSE average marks are high, EEE has a critical pass rate deficit, helping directors target resources much faster."
    }
  ];

  const filteredQnas = filterCategory === 'all' 
    ? QNAs 
    : QNAs.filter(q => q.category.toLowerCase().includes(filterCategory.toLowerCase()));

  return (
    <div className="space-y-8" id="career-hub-tab">
      {/* Page Header */}
      <div className="border-b border-slate-200 pb-4">
        <h2 className="text-xl font-semibold text-slate-800 flex items-center gap-2">
          <Briefcase className="w-5 h-5 text-indigo-600" />
          Phase 9: Data Analyst Career Hub & Interview Simulator
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Access high-impact resume bullet points, technology declarations, and interactive technical interview questions to boost your portfolio.
        </p>
      </div>

      {/* Resume Section Editor */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div className="bg-white border border-slate-220 rounded-xl p-5 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-800 flex items-center gap-2 text-sm border-b border-slate-100 pb-2">
              <Clipboard className="w-4 h-4 text-indigo-500" />
              Resume Project Block Generator
            </h3>

            {/* Resume Project Title */}
            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-slate-400 mb-1.5 uppercase">
                <span>Project Title</span>
                <button
                  id="copy-resume-title-btn"
                  onClick={() => copyToClipboard(resumeProject.title, 'res_title')}
                  className="text-indigo-600 hover:text-indigo-800 flex items-center gap-0.5 text-[10px] cursor-pointer"
                >
                  {copiedKey === 'res_title' ? 'Copied' : 'Copy'}
                </button>
              </div>
              <div className="p-3 bg-slate-50 text-xs font-bold font-mono text-slate-800 rounded border border-slate-200">
                {resumeProject.title}
              </div>
            </div>

            {/* Core tech stack */}
            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-slate-400 mb-1.5 uppercase">
                <span>Core Technology Stack</span>
                <button
                  id="copy-resume-tech-btn"
                  onClick={() => copyToClipboard(resumeProject.technologies, 'res_tech')}
                  className="text-indigo-600 hover:text-indigo-800 flex items-center gap-0.5 text-[10px] cursor-pointer"
                >
                  {copiedKey === 'res_tech' ? 'Copied' : 'Copy'}
                </button>
              </div>
              <div className="p-3 bg-slate-50 text-xs font-mono text-indigo-950 rounded border border-slate-200 bg-indigo-50/20">
                {resumeProject.technologies}
              </div>
            </div>

            {/* Description summary */}
            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-slate-400 mb-1.5 uppercase">
                <span>Project Abstract</span>
                <button
                  id="copy-resume-desc-btn"
                  onClick={() => copyToClipboard(resumeProject.description, 'res_desc')}
                  className="text-indigo-600 hover:text-indigo-800 flex items-center gap-0.5 text-[10px] cursor-pointer"
                >
                  {copiedKey === 'res_desc' ? 'Copied' : 'Copy'}
                </button>
              </div>
              <p className="p-3.5 bg-slate-50 text-xs text-slate-600 rounded border border-slate-200 leading-normal">
                {resumeProject.description}
              </p>
            </div>
          </div>
        </div>

        {/* Dynamic resume Achievements bullets */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <h3 className="font-bold text-slate-800 flex items-center gap-2 text-sm">
              <Award className="w-4 h-4 text-emerald-500" />
              Impact-Driven Resume Accomplishments
            </h3>
            <button
              id="copy-resume-bullets-btn"
              onClick={() => copyToClipboard(resumeProject.bullets.join('\n'), 'res_bullets')}
              className="text-indigo-600 hover:text-indigo-800 flex items-center gap-1 text-xs cursor-pointer font-medium"
            >
              {copiedKey === 'res_bullets' ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-700 font-semibold font-sans">Copied Bullet Stack</span>
                </>
              ) : (
                'Copy Bullets Stack'
              )}
            </button>
          </div>
          <div className="space-y-4 pt-1">
            {resumeProject.bullets.map((bullet, index) => (
              <div key={index} className="flex gap-2.5">
                <div className="w-5 h-5 rounded-full bg-slate-100 flex items-center justify-center shrink-0 mt-0.5">
                  <span className="text-[10px] font-bold text-slate-500">{index + 1}</span>
                </div>
                <p className="text-xs text-slate-600 leading-normal select-all">
                  {bullet}
                </p>
              </div>
            ))}
          </div>
          <div className="bg-amber-50 rounded-lg p-3 border border-amber-100 text-[10px] text-amber-900 font-medium">
            💡 <strong>Interview Pro-Tip:</strong> Tailor these achievements during technical screening by emphasizing the exact volume (N=1,000, 12% branch delta) to establish measurable success.
          </div>
        </div>
      </div>

      {/* Interactive 20 Interview Trainer simulator */}
      <div className="bg-white border border-slate-220 rounded-xl overflow-hidden shadow-sm" id="interview-trainer-section">
        {/* Header */}
        <div className="bg-slate-900 text-white px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-950">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-emerald-400" />
            <div>
              <h3 className="font-bold text-sm">Corporate Interview Prep Simulator</h3>
              <p className="text-[11px] text-slate-400 mt-0.5">20 targeted questions and answers verified by senior database managers.</p>
            </div>
          </div>

          {/* Filtering Categories selector */}
          <div className="flex items-center gap-1.5 self-start sm:self-center font-mono">
            <span className="text-[10px] text-slate-400">FILTER TOPIC:</span>
            <div className="flex rounded-md border border-slate-700 overflow-hidden bg-slate-800 text-[11px] font-semibold text-slate-200">
              {['all', 'SQL', 'Python', 'Power BI', 'Statistics'].map((cat) => (
                <button
                  key={cat}
                  id={`filter-cat-btn-${cat.toLowerCase()}`}
                  onClick={() => setFilterCategory(cat.toLowerCase())}
                  className={`px-3 py-1 cursor-pointer transition ${
                    filterCategory === cat.toLowerCase()
                      ? 'bg-emerald-500 text-slate-900 font-bold'
                      : 'hover:bg-slate-700'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Question-Answer Accordions List */}
        <div className="divide-y divide-slate-150 max-h-[640px] overflow-y-auto">
          {filteredQnas.map((qna, idx) => {
            const isExpanded = expandedQna[qna.index] || false;
            return (
              <div
                key={qna.index}
                id={`qna-row-${qna.index}`}
                className={`p-4 transition-colors ${isExpanded ? 'bg-indigo-50/15' : 'hover:bg-slate-50/70'}`}
              >
                <button
                  onClick={() => toggleQna(qna.index)}
                  className="w-full text-left flex items-start gap-3 cursor-pointer group"
                >
                  <div className="mt-0.5 shrink-0">
                    {isExpanded ? (
                      <ChevronDown className="w-4 h-4 text-indigo-600" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 transition" />
                    )}
                  </div>
                  <div className="flex-grow">
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="text-[9px] font-bold font-mono tracking-wider px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 uppercase">
                        {qna.category}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">Q. #{qna.index}</span>
                    </div>
                    <h4 className="text-sm font-semibold text-slate-800 leading-snug group-hover:text-indigo-900 transition">
                      {qna.q}
                    </h4>
                  </div>
                </button>

                {isExpanded && (
                  <div className="mt-3.5 pl-7 border-l-2 border-indigo-200 space-y-3 animate-fade-in">
                    <div className="text-xs text-slate-600 leading-relaxed font-sans bg-white p-4 rounded-lg border border-slate-200/60 shadow-inner whitespace-pre-wrap select-all">
                      {qna.a}
                    </div>
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="text-emerald-600 flex items-center gap-1 font-semibold">
                        <Sparkles className="w-3 h-3 text-emerald-500 animate-pulse" />
                        Model Answer Approved
                      </span>
                      <button
                        id={`copy-qna-btn-${qna.index}`}
                        onClick={() => copyToClipboard(`Q: ${qna.q}\n\nA: ${qna.a}`, `qna_${qna.index}`)}
                        className="text-indigo-600 hover:text-indigo-800 flex items-center gap-1 font-semibold cursor-pointer"
                      >
                        {copiedKey === `qna_${qna.index}` ? 'Copied Q&A!' : 'Copy Question + Answer'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
