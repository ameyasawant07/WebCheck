import React, { useEffect, useState } from 'react';
import { ShieldCheck, Server, Globe, Cpu, CheckCircle2, AlertCircle } from 'lucide-react';
import { HealthStatus } from './types';

export const App: React.FC = () => {
  const [backendHealth, setBackendHealth] = useState<HealthStatus | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const checkBackend = async () => {
      try {
        const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
        const res = await fetch(`${apiUrl}/health`);
        if (!res.ok) {
          throw new Error(`Server returned HTTP ${res.status}`);
        }
        const data = await res.json();
        setBackendHealth(data);
        setError(null);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Failed to connect to backend server');
      } finally {
        setLoading(false);
      }
    };

    checkBackend();
  }, []);

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col">
      {/* Navigation Bar */}
      <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur px-6 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2 rounded-lg bg-blue-600/20 text-blue-400 border border-blue-500/30">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
              WebCheck <span className="text-xs bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded border border-blue-500/30 font-medium">Phase 1 Architecture</span>
            </h1>
            <p className="text-xs text-slate-400">Professional Website Quality Auditor</p>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Budget ₹0 Strictly Maintained
          </span>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-5xl w-full mx-auto p-8 space-y-6">
        <div className="bg-slate-800/40 border border-slate-700/60 rounded-xl p-6 shadow-xl backdrop-blur">
          <h2 className="text-lg font-semibold text-white mb-2 flex items-center gap-2">
            <Cpu className="w-5 h-5 text-blue-400" />
            Phase 1: Project Setup & Architecture Verification
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed mb-6">
            Frontend and Backend architecture configured with React, Vite, Tailwind CSS, TypeScript, and Express.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Frontend Status Card */}
            <div className="p-4 rounded-lg bg-slate-900/60 border border-slate-700/60">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                  <Globe className="w-4 h-4 text-emerald-400" /> Frontend Client
                </span>
                <span className="text-xs px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  Ready
                </span>
              </div>
              <p className="text-sm font-medium text-white">React 18 + Vite + Tailwind CSS</p>
              <p className="text-xs text-slate-400 mt-1">TypeScript 5, Lucide Icons, ESLint & Prettier</p>
            </div>

            {/* Backend Status Card */}
            <div className="p-4 rounded-lg bg-slate-900/60 border border-slate-700/60">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                  <Server className="w-4 h-4 text-blue-400" /> Backend API
                </span>
                {loading ? (
                  <span className="text-xs px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    Checking...
                  </span>
                ) : backendHealth ? (
                  <span className="text-xs px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Connected
                  </span>
                ) : (
                  <span className="text-xs px-2 py-0.5 rounded bg-red-500/20 text-red-300 border border-red-500/30 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> Offline
                  </span>
                )}
              </div>
              <p className="text-sm font-medium text-white">Express.js + TypeScript (Node.js)</p>
              <p className="text-xs text-slate-400 mt-1">
                {backendHealth
                  ? `Service: ${backendHealth.service} (v${backendHealth.version})`
                  : error || 'Testing API connectivity...'}
              </p>
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-800/80 px-6 py-4 text-center text-xs text-slate-500">
        WebCheck — High Performance Website Quality Auditor • Phase 1 Architecture
      </footer>
    </div>
  );
};

export default App;
