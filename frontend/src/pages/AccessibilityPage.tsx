import React, { useState } from 'react';
import {
  Accessibility,
  AlertOctagon,
  AlertTriangle,
  Info,
  CheckCircle,
  ExternalLink,
  ShieldCheck,
  Code,
} from 'lucide-react';
import { ScanResult } from '../types';

interface AccessibilityPageProps {
  activeScan: ScanResult | null;
  onNavigateToNewScan: () => void;
}

export const AccessibilityPage: React.FC<AccessibilityPageProps> = ({
  activeScan,
  onNavigateToNewScan,
}) => {
  const [filterImpact, setFilterImpact] = useState<'all' | 'critical' | 'serious' | 'moderate' | 'minor'>('all');

  if (!activeScan) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center max-w-xl mx-auto my-12">
        <Accessibility className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
        <h3 className="text-base font-bold text-slate-900 dark:text-white">No Accessibility Audit Data</h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 mb-5">
          Run an audit to analyze WCAG 2.1 accessibility criteria with axe-core.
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

  const { accessibility, scores } = activeScan;

  const filteredIssues = accessibility.issues.filter((issue) => {
    if (filterImpact === 'all') return true;
    return issue.impact === filterImpact;
  });

  return (
    <div className="space-y-6">
      {/* Disclaimer Banner */}
      <div className="p-4 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/50 flex items-start gap-3 text-xs text-blue-900 dark:text-blue-300">
        <ShieldCheck className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
        <div>
          <span className="font-bold">axe-core Automated Engine Notice:</span>{' '}
          {accessibility.notice}
        </div>
      </div>

      {/* Metric Cards Row */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Total Score</span>
          <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">
            {scores.accessibility} <span className="text-xs text-slate-400 font-normal">/ 25</span>
          </div>
          <span className="text-xs text-slate-500">{accessibility.totalIssues} total violations</span>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-rose-600 flex items-center gap-1">
            <AlertOctagon className="w-3 h-3" /> Critical
          </span>
          <div className="text-2xl font-black text-rose-600 dark:text-rose-400 mt-1">{accessibility.criticalCount}</div>
          <span className="text-xs text-rose-500">-5 pts each</span>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-amber-500 flex items-center gap-1">
            <AlertTriangle className="w-3 h-3" /> Serious
          </span>
          <div className="text-2xl font-black text-amber-600 dark:text-amber-400 mt-1">{accessibility.seriousCount}</div>
          <span className="text-xs text-amber-500">-3 pts each</span>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-blue-500 flex items-center gap-1">
            <Info className="w-3 h-3" /> Moderate
          </span>
          <div className="text-2xl font-black text-blue-600 dark:text-blue-400 mt-1">{accessibility.moderateCount}</div>
          <span className="text-xs text-blue-500">-1 pt each</span>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Minor</span>
          <div className="text-2xl font-black text-slate-600 dark:text-slate-400 mt-1">{accessibility.minorCount}</div>
          <span className="text-xs text-slate-400">Best practices</span>
        </div>
      </div>

      {/* Violations List Container */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800 gap-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Accessibility className="w-4 h-4 text-blue-500" />
            Detected Accessibility Issues ({filteredIssues.length})
          </h3>

          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-slate-400 mr-1">Filter Severity:</span>
            {(['all', 'critical', 'serious', 'moderate', 'minor'] as const).map((impact) => (
              <button
                key={impact}
                onClick={() => setFilterImpact(impact)}
                className={`px-2.5 py-1 rounded-md capitalize font-semibold transition-colors ${
                  filterImpact === impact
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {impact}
              </button>
            ))}
          </div>
        </div>

        {filteredIssues.length === 0 ? (
          <div className="py-12 text-center">
            <CheckCircle className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">Zero Violations Found!</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400">No issues match the selected impact level.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredIssues.map((issue, idx) => {
              const impactColor =
                issue.impact === 'critical'
                  ? 'bg-rose-500/10 text-rose-500 border-rose-500/30'
                  : issue.impact === 'serious'
                  ? 'bg-amber-500/10 text-amber-500 border-amber-500/30'
                  : issue.impact === 'moderate'
                  ? 'bg-blue-500/10 text-blue-500 border-blue-500/30'
                  : 'bg-slate-500/10 text-slate-400 border-slate-500/30';

              return (
                <div
                  key={idx}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 space-y-2.5 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${impactColor}`}>
                        {issue.impact}
                      </span>
                      <span className="font-mono text-xs font-semibold text-slate-900 dark:text-white">
                        {issue.id}
                      </span>
                    </div>

                    {issue.helpUrl && (
                      <a
                        href={issue.helpUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
                      >
                        Learn More <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>

                  <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                    {issue.description}
                  </p>

                  {/* Selector & HTML snippet */}
                  <div className="space-y-1 text-xs">
                    <div className="text-slate-500 flex items-center gap-1.5 font-mono">
                      <Code className="w-3.5 h-3.5 text-slate-400" />
                      <span className="bg-slate-200/60 dark:bg-slate-800 px-1.5 py-0.5 rounded text-[11px] text-slate-700 dark:text-slate-300">
                        {issue.selector}
                      </span>
                    </div>

                    {issue.htmlSnippet && (
                      <div className="bg-slate-900 text-slate-200 p-2.5 rounded-lg font-mono text-[11px] overflow-x-auto border border-slate-800">
                        {issue.htmlSnippet}
                      </div>
                    )}
                  </div>

                  {/* Fix Recommendation */}
                  <div className="pt-1 text-xs text-emerald-700 dark:text-emerald-400 bg-emerald-50/60 dark:bg-emerald-950/30 p-2 rounded-lg border border-emerald-200 dark:border-emerald-800/40">
                    <span className="font-bold">Suggested Remediation:</span> {issue.fixRecommendation}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
