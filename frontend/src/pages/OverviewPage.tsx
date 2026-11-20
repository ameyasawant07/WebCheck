import React from 'react';
import {
  Link2Off,
  Accessibility,
  Zap,
  SearchCheck,
  Image,
  ArrowRight,
  Clock,
  AlertTriangle,
  CheckCircle,
  FileDown,
  Search,
} from 'lucide-react';
import { NavSection, ScanResult, ScanSummary } from '../types';
import { ScoreGauge } from '../components/ScoreGauge';

interface OverviewPageProps {
  activeScan: ScanResult | null;
  recentScans: ScanSummary[];
  onNavigate: (section: NavSection) => void;
  onSelectScan: (id: string) => void;
}

export const OverviewPage: React.FC<OverviewPageProps> = ({
  activeScan,
  recentScans,
  onNavigate,
  onSelectScan,
}) => {
  if (!activeScan) {
    return (
      <div className="max-w-4xl mx-auto py-12 px-4 text-center">
        <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-blue-500/10 text-blue-500 border border-blue-500/20 flex items-center justify-center">
          <Search className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
          No Audit Loaded
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto mb-6">
          Start a comprehensive website quality audit to analyze broken links, accessibility, performance, and SEO.
        </p>
        <div className="flex justify-center gap-3">
          <button
            onClick={() => onNavigate('new-scan')}
            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm transition-all shadow-lg shadow-blue-600/30 flex items-center gap-2"
          >
            <Search className="w-4 h-4" /> Start New Scan
          </button>
          {recentScans.length > 0 && (
            <button
              onClick={() => onNavigate('history')}
              className="px-5 py-2.5 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-medium text-sm transition-all"
            >
              Browse History ({recentScans.length})
            </button>
          )}
        </div>

        {recentScans.length > 0 && (
          <div className="mt-12 text-left bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3">Recent Scans</h3>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {recentScans.slice(0, 4).map((s) => (
                <div
                  key={s.id}
                  onClick={() => onSelectScan(s.id)}
                  className="py-2.5 flex items-center justify-between cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 px-2 rounded-lg transition-colors"
                >
                  <div className="truncate mr-4">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{s.url}</p>
                    <p className="text-xs text-slate-400">{new Date(s.timestamp).toLocaleString()}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-blue-600 dark:text-blue-400 text-sm">{s.overallScore}/100</span>
                    <ArrowRight className="w-4 h-4 text-slate-400" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  const { scores } = activeScan;

  const categories = [
    {
      id: 'broken-links' as NavSection,
      name: 'Broken Links',
      score: scores.brokenLinks,
      max: 25,
      icon: Link2Off,
      color: 'text-rose-500',
      bgColor: 'bg-rose-500/10',
      description: `${activeScan.brokenLinks.brokenCount} broken link(s)`,
    },
    {
      id: 'accessibility' as NavSection,
      name: 'Accessibility',
      score: scores.accessibility,
      max: 25,
      icon: Accessibility,
      color: 'text-amber-500',
      bgColor: 'bg-amber-500/10',
      description: `${activeScan.accessibility.totalIssues} WCAG issue(s)`,
    },
    {
      id: 'broken-links' as NavSection, // image audit viewable in broken-links or general
      name: 'Images & Alt Text',
      score: scores.images,
      max: 15,
      icon: Image,
      color: 'text-purple-500',
      bgColor: 'bg-purple-500/10',
      description: `${activeScan.images.problematicCount} problematic img(s)`,
    },
    {
      id: 'performance' as NavSection,
      name: 'Performance',
      score: scores.performance,
      max: 25,
      icon: Zap,
      color: 'text-blue-500',
      bgColor: 'bg-blue-500/10',
      description: `LCP ${activeScan.performance.largestContentfulPaintMs}ms, FCP ${activeScan.performance.firstContentfulPaintMs}ms`,
    },
    {
      id: 'seo' as NavSection,
      name: 'Technical SEO',
      score: scores.seo,
      max: 10,
      icon: SearchCheck,
      color: 'text-emerald-500',
      bgColor: 'bg-emerald-500/10',
      description: `${activeScan.seo.errorsCount} error(s), ${activeScan.seo.warningsCount} warning(s)`,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top Banner Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex-1 space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-800/50">
                Audited Website
              </span>
              <span className="text-xs text-slate-400 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> {new Date(activeScan.timestamp).toLocaleString()}
              </span>
            </div>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white break-all">
              {activeScan.url}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Resolved URL: {activeScan.finalUrl} • Scan completed in {(activeScan.durationMs / 1000).toFixed(1)}s
            </p>
            <div className="pt-2 flex items-center gap-3">
              <button
                onClick={() => onNavigate('reports')}
                className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white transition-colors flex items-center gap-1.5"
              >
                <FileDown className="w-3.5 h-3.5" /> Download Reports
              </button>
              <button
                onClick={() => onNavigate('new-scan')}
                className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors"
              >
                Scan Another URL
              </button>
            </div>
          </div>

          <div className="flex-shrink-0">
            <ScoreGauge
              score={scores.overall}
              rating={scores.rating}
              size={170}
              strokeWidth={14}
              label="Overall Quality Score"
            />
          </div>
        </div>
      </div>

      {/* 5 Category Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {categories.map((cat, idx) => {
          const Icon = cat.icon;
          const percentage = Math.round((cat.score / cat.max) * 100);
          return (
            <div
              key={idx}
              onClick={() => onNavigate(cat.id)}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm hover:border-blue-500/50 hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className={`p-2 rounded-lg ${cat.bgColor} ${cat.color}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-bold text-slate-900 dark:text-white">
                    {cat.score} <span className="text-slate-400 font-normal">/ {cat.max}</span>
                  </span>
                </div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{cat.name}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">{cat.description}</p>
              </div>

              <div className="mt-4">
                <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
                  <div
                    className="h-full bg-blue-600 rounded-full transition-all duration-500"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
                <div className="flex items-center justify-between mt-1 text-[10px] text-slate-400">
                  <span>Score: {percentage}%</span>
                  <span className="text-blue-500 font-medium flex items-center gap-0.5">
                    Inspect <ArrowRight className="w-2.5 h-2.5" />
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Deductions & Health Analysis */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-500" />
          Transparent Score Deductions & Remediation Log
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
          Every lost point is explicitly documented below with zero hidden penalties.
        </p>

        {scores.deductions.length === 0 ? (
          <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/40 flex items-center gap-3">
            <CheckCircle className="w-5 h-5 text-emerald-500 flex-shrink-0" />
            <div>
              <p className="text-sm font-semibold text-emerald-900 dark:text-emerald-300">
                Zero Deductions Applied!
              </p>
              <p className="text-xs text-emerald-700 dark:text-emerald-400">
                This website achieved a flawless 100/100 score across all audit modules.
              </p>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {scores.deductions.map((d, index) => (
              <div key={index} className="py-3 flex items-center justify-between text-sm">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                    {d.category}
                  </span>
                  <span className="text-slate-700 dark:text-slate-300">{d.reason}</span>
                </div>
                <span className="font-bold text-rose-500 text-xs">
                  -{d.pointsLost} pts
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
