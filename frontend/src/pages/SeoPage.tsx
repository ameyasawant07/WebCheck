import React from 'react';
import {
  SearchCheck,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  FileCode,
  Smartphone,
  Compass,
  Heading,
  Image as ImageIcon,
  Bot,
  FileSpreadsheet,
} from 'lucide-react';
import { ScanResult, SeoCheckItem } from '../types';

interface SeoPageProps {
  activeScan: ScanResult | null;
  onNavigateToNewScan: () => void;
}

export const SeoPage: React.FC<SeoPageProps> = ({ activeScan, onNavigateToNewScan }) => {
  if (!activeScan) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center max-w-xl mx-auto my-12">
        <SearchCheck className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
        <h3 className="text-base font-bold text-slate-900 dark:text-white">No SEO Audit Data</h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 mb-5">
          Run an audit to check title, description, viewport, robots.txt, and canonical tags.
        </p>
        <button
          onClick={onNavigateToNewScan}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold"
        >
          Start New Scan
        </button>
      </div>
    );
  }

  const { seo, scores } = activeScan;

  const checks: Array<{
    item: SeoCheckItem;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { item: seo.title, icon: FileCode },
    { item: seo.metaDescription, icon: FileCode },
    { item: seo.viewport, icon: Smartphone },
    { item: seo.canonical, icon: Compass },
    { item: seo.h1, icon: Heading },
    { item: seo.favicon, icon: ImageIcon },
    { item: seo.robotsTxt, icon: Bot },
    { item: seo.sitemapXml, icon: FileSpreadsheet },
  ];

  return (
    <div className="space-y-6">
      {/* Metric Overview Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">SEO Health Score</span>
          <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">
            {scores.seo} <span className="text-xs text-slate-400 font-normal">/ 10 pts</span>
          </div>
          <span className="text-xs text-slate-500">8 technical checkpoints evaluated</span>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-rose-500 flex items-center gap-1">
            <XCircle className="w-3 h-3" /> Critical SEO Errors
          </span>
          <div className="text-2xl font-black text-rose-600 dark:text-rose-400 mt-1">{seo.errorsCount}</div>
          <span className="text-xs text-rose-500">-3 pts each</span>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-amber-500 flex items-center gap-1">
            <AlertTriangle className="w-3 h-3" /> SEO Warnings
          </span>
          <div className="text-2xl font-black text-amber-600 dark:text-amber-400 mt-1">{seo.warningsCount}</div>
          <span className="text-xs text-amber-500">Optimization opportunities</span>
        </div>
      </div>

      {/* SEO Checklist */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
          <SearchCheck className="w-4 h-4 text-emerald-500" />
          Technical SEO Diagnostic Verification
        </h3>

        <div className="space-y-3">
          {checks.map((c, idx) => {
            const Icon = c.icon;
            const isOk = c.item.status === 'ok';
            const isWarning = c.item.status === 'warning';

            return (
              <div
                key={idx}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
              >
                <div className="flex items-start space-x-3.5">
                  <div className={`p-2 rounded-lg mt-0.5 ${
                    isOk ? 'bg-emerald-500/10 text-emerald-500' : isWarning ? 'bg-amber-500/10 text-amber-500' : 'bg-rose-500/10 text-rose-500'
                  }`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                        {c.item.name}
                      </h4>
                      {isOk ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/40">
                          <CheckCircle2 className="w-3 h-3" /> Pass
                        </span>
                      ) : isWarning ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800/40">
                          <AlertTriangle className="w-3 h-3" /> Warning
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800/40">
                          <XCircle className="w-3 h-3" /> Error
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      {c.item.message}
                    </p>
                    {c.item.value !== undefined && (
                      <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 bg-slate-200/50 dark:bg-slate-800 px-2 py-1 rounded inline-block">
                        Value: {String(c.item.value)}
                      </p>
                    )}
                  </div>
                </div>

                {c.item.recommendation && (
                  <div className="sm:max-w-xs text-xs text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-900 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">Action:</span> {c.item.recommendation}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
