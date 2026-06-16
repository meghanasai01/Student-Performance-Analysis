/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Layers, Database, Code, BarChart2, ShieldAlert, ArrowRight, Sparkles } from 'lucide-react';

export default function ArchitectureDiagram() {
  const steps = [
    {
      id: 'step_1',
      num: '01',
      title: 'Excel / CSV raw Data Store',
      tech: 'Excel, CSV, Seeded LCG',
      desc: 'Synthetic generation of 1,000+ student profiles with specific anomalies: missing test marks, typos, trailing whitespaces, and out-of-bounds outliers.',
      icon: <Layers className="w-5 h-5 text-amber-500" />
    },
    {
      id: 'step_2',
      num: '02',
      title: 'Python Preprocessing Engine',
      tech: 'Pandas, NumPy, Seaborn',
      desc: 'Sanitizes the raw records. Drops identical rows, handles categorical casings, clips unrealistic values, and imputes missing fields via correlations.',
      icon: <Code className="w-5 h-5 text-emerald-500" />
    },
    {
      id: 'step_3',
      num: '03',
      title: 'SQL Relational Staging DB',
      tech: 'PostgreSQL Database Server',
      desc: 'Bulk loads tables using the fast COPY command. Sets up clustered indices and queries dense window partitions (DENSE_RANK) to identify warning zones.',
      icon: <Database className="w-5 h-5 text-indigo-500" />
    },
    {
      id: 'step_4',
      num: '04',
      title: 'Power BI Dynamic Modeling Node',
      tech: 'Power BI, DAX formulas',
      desc: 'Configures Star Schema dimensional relationships. Wrote 8 corporate DAX measures to build dynamic filters and update interactive visuals.',
      icon: <BarChart2 className="w-5 h-5 text-amber-600" />
    }
  ];

  return (
    <div className="space-y-6" id="project-architecture-diagram">
      <div className="border-b border-slate-200 pb-4">
        <h2 className="text-xl font-semibold text-slate-800 flex items-center gap-2">
          <Layers className="w-5 h-5 text-indigo-600" />
          Analytics Project Architecture Flow Diagram
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Technical flow blueprint representing how raw statistics transition through Excel, Python, SQL, and Power BI tools.
        </p>
      </div>

      {/* Interactive Visual pipeline list */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 relative">
        {/* Connection arrows for desktop */}
        <div className="hidden md:block absolute top-1/2 left-0 right-0 h-0.5 bg-slate-200 -translate-y-1/2 z-0"></div>

        {steps.map((s, index) => (
          <div key={s.id} className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm relative z-10 flex flex-col justify-between hover:border-indigo-400 hover:shadow-md transition duration-200">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 flex items-center justify-center">
                  {s.icon}
                </div>
                <span className="text-xs font-bold font-mono text-indigo-600 tracking-widest">{s.num}</span>
              </div>
              <div>
                <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">{s.title}</h3>
                <span className="text-[10px] text-slate-400 font-mono font-semibold block mt-0.5">{s.tech}</span>
              </div>
              <p className="text-[11px] text-slate-650 leading-relaxed font-sans mt-2">
                {s.desc}
              </p>
            </div>
            {index < 3 && (
              <div className="md:hidden mt-4 flex items-center justify-center">
                <ArrowRight className="w-4 h-4 text-indigo-400 rotate-90" />
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Technical benefits outline */}
      <div className="bg-gradient-to-r from-teal-50/50 to-indigo-50/50 border border-slate-200 rounded-xl p-5 shadow-sm">
        <h3 className="font-semibold text-xs text-indigo-950 uppercase tracking-wider flex items-center gap-1.5 mb-2">
          <Sparkles className="w-4 h-4 text-indigo-600 animate-pulse" />
          Technical Stack Integration Benefits
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 text-xs text-slate-600 font-sans leading-relaxed">
          <div>
            <strong className="text-slate-800">1. Modular Decoupling:</strong>
            <p className="mt-1">
              Separating the raw CSV parsing and ETL operations (Python) from subsequent analysis querying limits database load and scales processing speed.
            </p>
          </div>
          <div>
            <strong className="text-slate-800">2. Analytics Integrity:</strong>
            <p className="mt-1">
              Cleaning outliers in Python prevents mathematical bias during standard deviations and regressions, guaranteeing clean dashboards.
            </p>
          </div>
          <div>
            <strong className="text-slate-800">3. Real-time Rendering Speed:</strong>
            <p className="mt-1">
              Calculating measures dynamically (Power BI DAX) rather than editing static databases preserves workbook loading performance.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
