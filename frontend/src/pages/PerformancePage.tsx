import React from 'react';
import {
  Zap,
  Timer,
  Layout,
  Gauge,
  Lightbulb,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { ScanResult } from '../types';
import { ScoreGauge } from '../components/ScoreGauge';

interface PerformancePageProps {
  activeScan: ScanResult | null;
  onNavigateToNewScan: () => void;
}

export const PerformancePage: React.FC<PerformancePageProps> = ({
  activeScan,
  onNavigateToNewScan,
}) => {
  if (!activeScan) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center max-w-xl mx-auto my-12">
        <Zap className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
        <h3 className="text-base font-bold text-slate-900 dark:text-white">No Performance Audit Data</h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 mb-5">
          Run an audit to measure Core Web Vitals and performance metrics.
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

  const { performance, scores } = activeScan;

  const vitals = [
    {
      name: 'First Contentful Paint (FCP)',
      value: `${performance.firstContentfulPaintMs} ms`,
      target: '< 1,800 ms',
      status: performance.firstContentfulPaintMs <= 1800 ? 'good' : performance.firstContentfulPaintMs <= 3000 ? 'moderate' : 'poor',
      description: 'Marks the time at which the first text or image is rendered.',
      icon: Timer,
    },
    {
      name: 'Largest Contentful Paint (LCP)',
      value: `${performance.largestContentfulPaintMs} ms`,
      target: '< 2,500 ms',
      status: performance.largestContentfulPaintMs <= 2500 ? 'good' : performance.largestContentfulPaintMs <= 4000 ? 'moderate' : 'poor',
      description: 'Measures perceived loading speed of main page content.',
      icon: Gauge,
    },
    {
      name: 'Total Blocking Time (TBT)',
      value: `${performance.totalBlockingTimeMs} ms`,
      target: '< 200 ms',
      status: performance.totalBlockingTimeMs <= 200 ? 'good' : performance.totalBlockingTimeMs <= 600 ? 'moderate' : 'poor',
      description: 'Quantifies page responsiveness before becoming fully interactive.',
      icon: Clock,
    },
    {
      name: 'Cumulative Layout Shift (CLS)',
      value: `${performance.cumulativeLayoutShift}`,
      target: '< 0.1',
      status: performance.cumulativeLayoutShift <= 0.1 ? 'good' : performance.cumulativeLayoutShift <= 0.25 ? 'moderate' : 'poor',
      description: 'Measures visual stability and unexpected content shifting.',
      icon: Layout,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top Score Banner */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-2 max-w-md">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              Lighthouse-Aligned Performance
            </span>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white">
              Core Web Vitals & Speed Audit
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Empirical measurements captured directly from headless Chromium navigation. Contributes 25 points to overall WebCheck health.
            </p>
            <div className="pt-2 flex items-center gap-4 text-xs text-slate-600 dark:text-slate-300">
              <div>DOM Ready: <strong className="text-slate-900 dark:text-white">{performance.domContentLoadedMs}ms</strong></div>
              <div>Full Load: <strong className="text-slate-900 dark:text-white">{performance.loadTimeMs}ms</strong></div>
              <div>Speed Index: <strong className="text-slate-900 dark:text-white">{performance.speedIndexMs}ms</strong></div>
            </div>
          </div>

          <div className="flex-shrink-0">
            <ScoreGauge
              score={performance.score}
              size={170}
              strokeWidth={14}
              label={`Score: ${scores.performance}/25 pts`}
            />
          </div>
        </div>
      </div>

      {/* Core Web Vitals Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {vitals.map((v, i) => {
          const Icon = v.icon;
          const statusStyle =
            v.status === 'good'
              ? 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20'
              : v.status === 'moderate'
              ? 'text-amber-500 bg-amber-500/10 border-amber-500/20'
              : 'text-rose-500 bg-rose-500/10 border-rose-500/20';

          return (
            <div
              key={i}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 truncate">
                  {v.name}
                </span>
                <div className={`p-1.5 rounded-lg border ${statusStyle}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>

              <div>
                <div className="text-2xl font-black text-slate-900 dark:text-white">
                  {v.value}
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  Target: {v.target}
                </div>
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400 leading-normal pt-1 border-t border-slate-100 dark:border-slate-800">
                {v.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* Optimization Opportunities */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
        <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Lightbulb className="w-5 h-5 text-amber-500" />
          Speed Optimization Recommendations
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Implement these recommendations to improve page loading velocity and user retention.
        </p>

        {performance.opportunities.length === 0 ? (
          <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/50 flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0" />
            <div className="text-xs">
              <p className="font-bold text-emerald-900 dark:text-emerald-300">Fast Page Performance</p>
              <p className="text-emerald-700 dark:text-emerald-400">No major optimization bottlenecks were detected.</p>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {performance.opportunities.map((opp, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 space-y-1"
              >
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                    {opp.title}
                  </h4>
                  {opp.savings && (
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800/40">
                      {opp.savings}
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {opp.description}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
