/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { generateRawDataset, cleanAndValidateDataset } from './dataGenerator';
import DatasetHub from './components/DatasetHub';
import PowerBIDashboard from './components/PowerBIDashboard';
import DBViewer from './components/DBViewer';
import PythonViewer from './components/PythonViewer';
import DAXViewer from './components/DAXViewer';
import InsightsReport from './components/InsightsReport';
import CareerHub from './components/CareerHub';
import ArchitectureDiagram from './components/ArchitectureDiagram';
import ReadmeExporter from './components/ReadmeExporter';

import {
  Layers, Database, Code, BarChart2, Sigma, FileText, Briefcase, Github, ClipboardList, GraduationCap, Grid, Menu, X, Sparkles
} from 'lucide-react';

export default function App() {
  // Navigation State
  const [activeTab, setActiveTab] = useState<string>('architecture');
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);
  const [generatorSeed, setGeneratorSeed] = useState<number>(101);

  // Core generated dataset state (memoized per random seed)
  const { rawData, cleanedData, metrics, cleaningLogs } = useMemo(() => {
    const raw = generateRawDataset(generatorSeed);
    const { cleanedList, metrics: m, cleaningLogs: logs } = cleanAndValidateDataset(raw);
    return {
      rawData: raw,
      cleanedData: cleanedList,
      metrics: m,
      cleaningLogs: logs
    };
  }, [generatorSeed]);

  // Handler to reconstruct values with a new seed
  const handleRegenerate = () => {
    const newSeed = Math.floor(Math.random() * 9000) + 1000;
    setGeneratorSeed(newSeed);
  };

  // Sidebar link details
  const navItems = [
    { id: 'architecture', name: 'Project Architecture', icon: <Layers className="w-4 h-4" /> },
    { id: 'dataset', name: 'ETL Dataset & Cleaning', icon: <ClipboardList className="w-4 h-4" /> },
    { id: 'powerbi', name: 'Power BI Dashboard Client', icon: <BarChart2 className="w-4 h-4" /> },
    { id: 'sql', name: 'SQL Database Workbench', icon: <Database className="w-4 h-4" /> },
    { id: 'python', name: 'Python Jupyter Notebook', icon: <Code className="w-4 h-4" /> },
    { id: 'dax', name: 'Power BI DAX Measures', icon: <Sigma className="w-4 h-4" /> },
    { id: 'insights', name: 'Actionable Business Insights', icon: <FileText className="w-4 h-4" /> },
    { id: 'career', name: 'Resume & Interview Prep', icon: <Briefcase className="w-4 h-4" /> },
    { id: 'readme', name: 'GitHub Repo Portfolios', icon: <Github className="w-4 h-4" /> }
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col antialiased text-[#1E293B]">
      
      {/* Visual Header bar matching top-nav design */}
      <header className="bg-white border-b border-[#E2E8F0] px-6 py-4 flex items-center justify-between shadow-xs shrink-0 sticky top-0 z-50">
        <div className="flex items-center gap-4">
          <button
            id="mobile-sidebar-toggle"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-1.5 hover:bg-slate-100 rounded text-[#64748B] transition cursor-pointer"
            aria-label="Toggle sidebar"
          >
            <Menu className="w-5 h-5" />
          </button>
          
          <div className="flex items-center gap-1.5 text-sm">
            <span className="text-[#64748B] font-medium font-sans">Academic Year 2023-24</span>
            <span className="text-slate-300 font-light">&nbsp;/&nbsp;</span>
            <span className="font-bold text-[#0F172A] flex items-center gap-1.5 font-sans">
              Student Performance Analytics Studio
              <span className="text-[10px] bg-slate-100 text-slate-850 px-1.5 py-0.5 rounded font-mono border border-slate-200">v1.2</span>
            </span>
          </div>
        </div>

        {/* Dynamic global indicators */}
        <div className="flex items-center gap-3 text-xs">
          <div className="hidden md:flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-2.5 py-1 rounded text-[11px] font-mono text-indigo-700">
            <Sparkles className="w-3 px-1.5 py-0.5 text-indigo-600 animate-pulse inline" />
            Seed: {generatorSeed}
          </div>
          <div className="status-pill status-success bg-[#DCFCE7] text-[#166534] font-semibold px-2.5 py-1 rounded-full text-[11px] flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#166534] animate-ping"></span>
            Data Live: Refreshed
          </div>
        </div>
      </header>

      <div className="flex-grow flex relative">
        {/* Navigation Sidebar Drawer with Dark Slate visual identity */}
        {sidebarOpen && (
          <aside className="w-64 bg-[#0F172A] text-[#CBD5E1] flex flex-col justify-between shrink-0 absolute lg:relative inset-y-0 left-0 z-40 shadow-xl lg:shadow-none transition-all">
            <div className="p-5 space-y-6">
              <div>
                <div className="text-[17px] font-extrabold text-white tracking-tight flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-emerald-400"></div>
                  EduAnalytics Pro
                </div>
                <p className="text-[10px] text-slate-400 font-mono mt-0.5 uppercase tracking-widest pl-4">Analytics Workspace</p>
              </div>
              
              <nav className="space-y-1">
                {navItems.map((item) => {
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      id={`sidebar-nav-${item.id}`}
                      onClick={() => {
                        setActiveTab(item.id);
                        // On mobile screen collapse sidebar automatically on click
                        if (window.innerWidth < 1024) setSidebarOpen(false);
                      }}
                      className={`w-full text-left px-4 py-2.5 rounded-lg text-xs font-medium cursor-pointer transition-all flex items-center gap-3 ${
                        isActive
                          ? 'bg-[#1E293B] text-white shadow-xs font-semibold'
                          : 'text-[#CBD5E1] hover:bg-[#1E293B]/60 hover:text-white'
                      }`}
                    >
                      <span className={isActive ? 'text-emerald-400' : 'text-slate-400'}>
                        {item.icon}
                      </span>
                      <span>{item.name}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Sidebar Pipeline Integration & Footer */}
            <div className="p-5 border-t border-slate-800 space-y-4">
              <div>
                <div className="text-[10px] uppercase font-bold tracking-wider text-slate-450 mb-2 font-mono opacity-60">Pipeline Integration</div>
                <div className="flex flex-wrap gap-1.5">
                  <span className="text-[10px] bg-[#334155] text-slate-200 px-2 py-0.5 rounded font-mono">PostgreSQL</span>
                  <span className="text-[10px] bg-[#334155] text-slate-200 px-2 py-0.5 rounded font-mono">Pandas</span>
                  <span className="text-[10px] bg-[#334155] text-slate-200 px-2 py-0.5 rounded font-mono">Power BI</span>
                  <span className="text-[10px] bg-[#334155] text-slate-200 px-2 py-0.5 rounded font-mono">Excel 365</span>
                </div>
              </div>
              
              <div className="bg-[#1E293B] rounded-lg p-3 border border-slate-800/80 relative overflow-hidden">
                <div className="text-[10px] font-bold text-slate-200 flex items-center gap-1">
                  <Grid className="w-3.5 h-3.5 text-emerald-400" />
                  Technical Portfolio
                </div>
                <p className="text-[10px] text-slate-400 mt-1 leading-normal">
                  Designed as an elite internship application asset for Data/Business Analyst roles, demonstrating end-to-end analytics acumen.
                </p>
              </div>
            </div>
          </aside>
        )}

        {/* Outside Area Screen Click closure for mobile sidebar */}
        {sidebarOpen && (
          <div
            className="lg:hidden absolute inset-0 bg-black/40 z-30 transition-opacity"
            onClick={() => setSidebarOpen(false)}
          ></div>
        )}

        {/* Active Stage Renderer */}
        <main className="flex-grow p-4 md:p-6 lg:p-8 max-w-7xl mx-auto overflow-y-auto w-full">
          {activeTab === 'architecture' && <ArchitectureDiagram />}
          
          {activeTab === 'dataset' && (
            <DatasetHub
              rawDataset={rawData}
              cleanedDataset={cleanedData}
              metrics={metrics}
              cleaningLogs={cleaningLogs}
              onRegenerate={handleRegenerate}
            />
          )}

          {activeTab === 'powerbi' && (
            <PowerBIDashboard students={cleanedData} />
          )}

          {activeTab === 'sql' && (
            <DBViewer students={cleanedData} />
          )}

          {activeTab === 'python' && (
            <PythonViewer />
          )}

          {activeTab === 'dax' && (
            <DAXViewer />
          )}

          {activeTab === 'insights' && (
            <InsightsReport />
          )}

          {activeTab === 'career' && (
            <CareerHub />
          )}

          {activeTab === 'readme' && (
            <ReadmeExporter />
          )}
        </main>
      </div>
    </div>
  );
}
