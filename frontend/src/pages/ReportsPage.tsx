import React from 'react';
import {
  FileText,
  Download,
  FileCode,
  FileSpreadsheet,
  Printer,
  ShieldCheck,
  CheckCircle,
} from 'lucide-react';
import { ScanResult } from '../types';
import { getReportDownloadUrl } from '../services/api';

interface ReportsPageProps {
  activeScan: ScanResult | null;
  onNavigateToNewScan: () => void;
}

export const ReportsPage: React.FC<ReportsPageProps> = ({ activeScan, onNavigateToNewScan }) => {
  if (!activeScan) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center max-w-xl mx-auto my-12">
        <FileText className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
        <h3 className="text-base font-bold text-slate-900 dark:text-white">No Report Available</h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 mb-5">
          Run a website scan first to generate exportable audit reports.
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

  const exportFormats = [
    {
      format: 'pdf' as const,
      name: 'Executive PDF Audit Report',
      description: 'Polished vector PDF document ready for clients and stakeholder presentations.',
      icon: Printer,
      color: 'bg-rose-500/10 text-rose-500 border-rose-500/20',
      btnColor: 'bg-rose-600 hover:bg-rose-700 text-white',
    },
    {
      format: 'json' as const,
      name: 'Structured JSON Payload',
      description: 'Complete machine-readable JSON object with raw metrics for CI/CD integration.',
      icon: FileCode,
      color: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
      btnColor: 'bg-blue-600 hover:bg-blue-700 text-white',
    },
    {
      format: 'csv' as const,
      name: 'Tabular CSV Export',
      description: 'Spreadsheet-ready CSV table for Microsoft Excel, Google Sheets, or data analytics.',
      icon: FileSpreadsheet,
      color: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
      btnColor: 'bg-emerald-600 hover:bg-emerald-700 text-white',
    },
  ];

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header Info */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="flex items-center space-x-3 mb-2">
          <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Export Audit Reports</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Download complete local reports for: <strong className="text-slate-800 dark:text-slate-200">{activeScan.url}</strong>
            </p>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between text-xs text-slate-500 gap-2">
          <div>Scan ID: <span className="font-mono text-slate-700 dark:text-slate-300">{activeScan.id}</span></div>
          <div>Health Score: <strong className="text-blue-600 dark:text-blue-400 font-bold">{activeScan.scores.overall}/100 ({activeScan.scores.rating})</strong></div>
          <div>Date: {new Date(activeScan.timestamp).toLocaleString()}</div>
        </div>
      </div>

      {/* Export Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {exportFormats.map((item) => {
          const Icon = item.icon;
          const downloadUrl = getReportDownloadUrl(activeScan.id, item.format);

          return (
            <div
              key={item.format}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col justify-between space-y-4 hover:shadow-md transition-shadow"
            >
              <div>
                <div className={`w-12 h-12 rounded-xl border flex items-center justify-center mb-4 ${item.color}`}>
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">
                  {item.name}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {item.description}
                </p>
              </div>

              <a
                href={downloadUrl}
                download
                className={`w-full py-2.5 px-4 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all shadow-sm ${item.btnColor}`}
              >
                <Download className="w-4 h-4" />
                Download {item.format.toUpperCase()}
              </a>
            </div>
          );
        })}
      </div>

      {/* Report Inclusions Checklist */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-3">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-500" />
          Included in Every Report Export
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
            <span>Target website URL and scan duration</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
            <span>100-point health score & transparent deductions</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
            <span>5 category breakdowns (Links, A11y, Images, Perf, SEO)</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
            <span>Detailed table of broken, redirected & valid links</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
            <span>axe-core accessibility issues with HTML snippets & selectors</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
            <span>Lighthouse Core Web Vitals (FCP, LCP, TBT, CLS)</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
            <span>Technical SEO checklist & status codes</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
            <span>Actionable developer recommendations for every failure</span>
          </div>
        </div>
      </div>
    </div>
  );
};
