import React, { useState } from 'react';
import {
  Globe,
  Search,
  AlertCircle,
  Loader2,
  CheckCircle2,
  XCircle,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { ScanResult } from '../types';
import { startWebsiteScan, cancelScan, validateTargetUrl } from '../services/api';

interface NewScanPageProps {
  onScanComplete: (result: ScanResult) => void;
}

const scanSteps = [
  'Validating target URL & SSRF safeguards',
  'Initializing headless Chromium browser',
  'Navigating and evaluating page DOM',
  'Crawling & checking internal & external links',
  'Running axe-core accessibility compliance checks',
  'Collecting performance timings & Core Web Vitals',
  'Auditing technical SEO tags & sitemaps',
  'Calculating 100-point transparent health score',
];

export const NewScanPage: React.FC<NewScanPageProps> = ({ onScanComplete }) => {
  const [url, setUrl] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [activeScanId, setActiveScanId] = useState<string | null>(null);
  const [validationWarning, setValidationWarning] = useState<string | null>(null);

  // Live URL validation as user types
  const handleUrlChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setUrl(val);
    setError(null);

    if (val.trim().length > 3) {
      try {
        const check = await validateTargetUrl(val);
        if (!check.valid) {
          setValidationWarning(check.error || 'Invalid URL');
        } else {
          setValidationWarning(null);
        }
      } catch (_err) {
        // silent fail on network glitch
      }
    } else {
      setValidationWarning(null);
    }
  };

  const handleStartScan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim() || isScanning) return;

    setError(null);
    setIsScanning(true);
    setCurrentStep(0);

    // Simulated progress stepper animation while the real Playwright audit runs
    const interval = setInterval(() => {
      setCurrentStep((prev) => (prev < scanSteps.length - 1 ? prev + 1 : prev));
    }, 1800);

    try {
      const result = await startWebsiteScan(url.trim());
      clearInterval(interval);
      setCurrentStep(scanSteps.length);
      setActiveScanId(result.id);
      onScanComplete(result);
    } catch (err: unknown) {
      clearInterval(interval);
      setIsScanning(false);
      setError(err instanceof Error ? err.message : 'Scan execution failed');
    }
  };

  const handleCancelScan = async () => {
    if (activeScanId) {
      await cancelScan(activeScanId);
    }
    setIsScanning(false);
    setError('Scan was cancelled.');
  };

  return (
    <div className="max-w-3xl mx-auto py-8 space-y-8">
      {/* Title Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="flex items-center space-x-3 mb-2">
          <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
            <Globe className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Run Full Website Audit</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Enter a public website address to begin scanning</p>
          </div>
        </div>

        {/* Scan Input Form */}
        <form onSubmit={handleStartScan} className="mt-6 space-y-4">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
              <Search className="w-5 h-5 text-slate-400" />
            </div>
            <input
              type="text"
              value={url}
              onChange={handleUrlChange}
              disabled={isScanning}
              placeholder="e.g. example.com or https://mywebsite.org"
              className="w-full pl-11 pr-28 py-3.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
            />
            <button
              type="submit"
              disabled={isScanning || !url.trim() || Boolean(validationWarning)}
              className="absolute right-2 top-2 bottom-2 px-5 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 dark:disabled:bg-slate-800 disabled:text-slate-500 text-white text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5"
            >
              {isScanning ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Scanning...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" /> Start Audit
                </>
              )}
            </button>
          </div>

          {/* Validation Warnings */}
          {validationWarning && (
            <div className="flex items-center gap-2 text-xs text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 p-2.5 rounded-lg border border-amber-200 dark:border-amber-800/40">
              <ShieldAlert className="w-4 h-4 flex-shrink-0" />
              <span>{validationWarning}</span>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="flex items-center gap-2 text-xs text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 p-3 rounded-lg border border-rose-200 dark:border-rose-800/40">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </form>

        {/* Quick sample chips */}
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span>Try a sample:</span>
          {['https://example.com', 'https://en.wikipedia.org', 'https://httpbin.org'].map((sample) => (
            <button
              key={sample}
              type="button"
              disabled={isScanning}
              onClick={() => setUrl(sample)}
              className="px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors"
            >
              {sample}
            </button>
          ))}
        </div>
      </div>

      {/* Live Scan Progress Stepper */}
      {isScanning && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />
              <span className="text-sm font-bold text-slate-900 dark:text-white">
                Live Audit in Progress...
              </span>
            </div>
            <button
              onClick={handleCancelScan}
              className="text-xs px-3 py-1 rounded bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 hover:bg-rose-200 border border-rose-200 dark:border-rose-800/50 transition-colors flex items-center gap-1"
            >
              <XCircle className="w-3.5 h-3.5" /> Cancel Scan
            </button>
          </div>

          <div className="space-y-2.5 pt-2">
            {scanSteps.map((step, idx) => {
              const isDone = idx < currentStep;
              const isCurrent = idx === currentStep;
              return (
                <div
                  key={idx}
                  className={`flex items-center gap-3 p-2.5 rounded-lg text-xs transition-colors ${
                    isCurrent
                      ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 font-semibold border border-blue-200 dark:border-blue-800/40'
                      : isDone
                      ? 'text-slate-600 dark:text-slate-300'
                      : 'text-slate-400 dark:text-slate-600'
                  }`}
                >
                  {isDone ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                  ) : isCurrent ? (
                    <Loader2 className="w-4 h-4 text-blue-500 animate-spin flex-shrink-0" />
                  ) : (
                    <div className="w-4 h-4 rounded-full border border-slate-300 dark:border-slate-700 flex-shrink-0" />
                  )}
                  <span>{step}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Security Disclaimer Note */}
      <div className="p-4 rounded-xl bg-slate-100/60 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 space-y-1">
        <p className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
          <ShieldAlert className="w-3.5 h-3.5 text-blue-500" /> Built-In Safe Scanning Architecture
        </p>
        <p>
          Internal IP addresses (`127.0.0.1`, `10.0.0.0/8`, `192.168.0.0/16`, `172.16.0.0/12`), loopback, and localhost are blocked to prevent Server-Side Request Forgery (SSRF). Scans strictly enforce HTTP/HTTPS protocols with 25-second navigation bounds.
        </p>
      </div>
    </div>
  );
};
