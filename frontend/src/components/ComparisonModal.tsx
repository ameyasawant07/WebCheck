import React from 'react';
import { X, TrendingUp, TrendingDown, Minus, ArrowRight } from 'lucide-react';
import { ScanComparison } from '../types';

interface ComparisonModalProps {
  comparison: ScanComparison | null;
  onClose: () => void;
}

export const ComparisonModal: React.FC<ComparisonModalProps> = ({ comparison, onClose }) => {
  if (!comparison) return null;

  const { scan1, scan2, overallDiff, brokenLinksDiff, accessibilityDiff, performanceDiff, seoDiff } = comparison;

  const renderDelta = (delta: number, invertGood = false) => {
    // Invert good is true for error counts (where a negative delta is an improvement!)
    const isPositive = delta > 0;
    const isZero = delta === 0;
    const isGood = invertGood ? !isPositive && !isZero : isPositive;

    if (isZero) {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
          <Minus className="w-3 h-3" /> No Change
        </span>
      );
    }

    return (
      <span
        className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded ${
          isGood
            ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400'
            : 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400'
        }`}
      >
        {isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
        {delta > 0 ? `+${delta}` : delta}
      </span>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Audit Comparison Analysis</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Comparing performance & health metrics across two scans</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Comparison Header Cards */}
        <div className="p-6 grid grid-cols-2 gap-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/30">
          <div className="p-4 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Baseline Audit</span>
            <div className="text-sm font-semibold text-slate-900 dark:text-white truncate mt-1">{scan1.url}</div>
            <div className="text-xs text-slate-500 mt-0.5">{new Date(scan1.timestamp).toLocaleDateString()}</div>
            <div className="text-2xl font-black text-slate-800 dark:text-slate-200 mt-2">{scan1.overallScore}/100</div>
          </div>

          <div className="p-4 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
            <span className="text-[10px] font-bold uppercase tracking-wider text-blue-500">Target Audit</span>
            <div className="text-sm font-semibold text-slate-900 dark:text-white truncate mt-1">{scan2.url}</div>
            <div className="text-xs text-slate-500 mt-0.5">{new Date(scan2.timestamp).toLocaleDateString()}</div>
            <div className="text-2xl font-black text-blue-600 dark:text-blue-400 mt-2">{scan2.overallScore}/100</div>
          </div>
        </div>

        {/* Metric Comparison Table */}
        <div className="p-6 space-y-4">
          <div className="flex items-center justify-between p-3 rounded-lg bg-slate-100/70 dark:bg-slate-800/40">
            <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">Overall Health Score</span>
            <div className="flex items-center gap-3">
              <span className="text-xs text-slate-500">{scan1.overallScore} <ArrowRight className="w-3 h-3 inline text-slate-400" /> {scan2.overallScore}</span>
              {renderDelta(overallDiff)}
            </div>
          </div>

          <div className="flex items-center justify-between p-3 rounded-lg bg-slate-100/70 dark:bg-slate-800/40">
            <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">Broken Links Count</span>
            <div className="flex items-center gap-3">
              <span className="text-xs text-slate-500">{scan1.brokenLinksCount} <ArrowRight className="w-3 h-3 inline text-slate-400" /> {scan2.brokenLinksCount}</span>
              {renderDelta(brokenLinksDiff, true)}
            </div>
          </div>

          <div className="flex items-center justify-between p-3 rounded-lg bg-slate-100/70 dark:bg-slate-800/40">
            <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">Accessibility Issues</span>
            <div className="flex items-center gap-3">
              <span className="text-xs text-slate-500">{scan1.accessibilityIssuesCount} <ArrowRight className="w-3 h-3 inline text-slate-400" /> {scan2.accessibilityIssuesCount}</span>
              {renderDelta(accessibilityDiff, true)}
            </div>
          </div>

          <div className="flex items-center justify-between p-3 rounded-lg bg-slate-100/70 dark:bg-slate-800/40">
            <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">Performance Score</span>
            <div className="flex items-center gap-3">
              <span className="text-xs text-slate-500">{scan1.performanceScore}/25 <ArrowRight className="w-3 h-3 inline text-slate-400" /> {scan2.performanceScore}/25</span>
              {renderDelta(performanceDiff)}
            </div>
          </div>

          <div className="flex items-center justify-between p-3 rounded-lg bg-slate-100/70 dark:bg-slate-800/40">
            <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">SEO Errors Count</span>
            <div className="flex items-center gap-3">
              <span className="text-xs text-slate-500">{scan1.seoErrorsCount} <ArrowRight className="w-3 h-3 inline text-slate-400" /> {scan2.seoErrorsCount}</span>
              {renderDelta(seoDiff, true)}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-sm font-semibold bg-blue-600 hover:bg-blue-700 text-white transition-colors"
          >
            Close Comparison
          </button>
        </div>
      </div>
    </div>
  );
};
