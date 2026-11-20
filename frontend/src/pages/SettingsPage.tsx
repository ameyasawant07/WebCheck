import React from 'react';
import {
  Settings,
  Sun,
  Moon,
  Database,
  Server,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import { HealthStatus } from '../types';

interface SettingsPageProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  backendHealth: HealthStatus | null;
  historyCount: number;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  theme,
  onToggleTheme,
  backendHealth,
  historyCount,
}) => {
  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Title */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="flex items-center space-x-3 mb-2">
          <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
            <Settings className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Application Settings</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Configure preferences, inspect backend status, and review security settings</p>
          </div>
        </div>
      </div>

      {/* Theme Preference */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
          {theme === 'dark' ? <Moon className="w-4 h-4 text-blue-400" /> : <Sun className="w-4 h-4 text-amber-500" />}
          Interface Theme
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Choose between high-contrast dark theme or clean daylight theme.
        </p>

        <div className="grid grid-cols-2 gap-3 max-w-sm">
          <button
            onClick={() => { if (theme !== 'light') onToggleTheme(); }}
            className={`p-3.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all ${
              theme === 'light'
                ? 'border-blue-500 bg-blue-50 text-blue-700 shadow-sm'
                : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
            }`}
          >
            <Sun className="w-4 h-4 text-amber-500" /> Light Mode
          </button>
          <button
            onClick={() => { if (theme !== 'dark') onToggleTheme(); }}
            className={`p-3.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all ${
              theme === 'dark'
                ? 'border-blue-500 bg-blue-950/40 text-blue-400 shadow-sm'
                : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
            }`}
          >
            <Moon className="w-4 h-4 text-blue-400" /> Dark Mode
          </button>
        </div>
      </div>

      {/* Backend & Database Diagnostics */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Server className="w-4 h-4 text-blue-500" />
          Backend API & SQLite Storage
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-600 dark:text-slate-400">Express API Server</span>
              <span className="text-emerald-500 font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {backendHealth ? 'Online' : 'Disconnected'}
              </span>
            </div>
            <div className="text-xs font-mono text-slate-700 dark:text-slate-300">
              {backendHealth ? `${backendHealth.service} (v${backendHealth.version})` : 'http://localhost:5000/api'}
            </div>
            <div className="text-[11px] text-slate-400">
              Uptime: {backendHealth ? `${Math.round(backendHealth.uptime)}s` : 'N/A'}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
                <Database className="w-3.5 h-3.5 text-blue-500" /> SQLite Database
              </span>
              <span className="text-blue-500 font-bold">{historyCount} Records</span>
            </div>
            <div className="text-xs font-mono text-slate-700 dark:text-slate-300 truncate">
              backend/data/webcheck.sqlite
            </div>
            <div className="text-[11px] text-slate-400">
              Embedded binary SQLite via WebAssembly (100% Free & Local)
            </div>
          </div>
        </div>
      </div>

      {/* Zero Cost Commitment */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-3">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-500" />
          Strict Zero-Budget (₹0) Guarantee
        </h3>
        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
          WebCheck operates completely with free and open-source technologies:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600 dark:text-slate-400 pt-1">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
            <span>Zero paid APIs, cloud services, or API keys</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
            <span>Free Chromium automation via Playwright</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
            <span>Open-source accessibility auditing via axe-core</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
            <span>Local Core Web Vitals performance calculations</span>
          </div>
        </div>
      </div>
    </div>
  );
};
