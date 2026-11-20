import React, { useState, useEffect, useCallback } from 'react';
import { NavSection, ScanResult, ScanSummary, HealthStatus } from './types';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { OverviewPage } from './pages/OverviewPage';
import { NewScanPage } from './pages/NewScanPage';
import { HistoryPage } from './pages/HistoryPage';
import { BrokenLinksPage } from './pages/BrokenLinksPage';
import { AccessibilityPage } from './pages/AccessibilityPage';
import { PerformancePage } from './pages/PerformancePage';
import { SeoPage } from './pages/SeoPage';
import { ReportsPage } from './pages/ReportsPage';
import { SettingsPage } from './pages/SettingsPage';
import { checkBackendHealth, fetchScanHistory, fetchScanById } from './services/api';

export const App: React.FC = () => {
  const [activeSection, setActiveSection] = useState<NavSection>('overview');
  const [activeScan, setActiveScan] = useState<ScanResult | null>(null);
  const [history, setHistory] = useState<ScanSummary[]>([]);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [backendOnline, setBackendOnline] = useState(false);
  const [backendHealth, setBackendHealth] = useState<HealthStatus | null>(null);

  // Theme state
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const saved = localStorage.getItem('webcheck_theme');
    if (saved === 'light' || saved === 'dark') return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'dark';
  });

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('webcheck_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Load backend status and scan history on initial mount
  const refreshHistory = useCallback(async () => {
    try {
      const scans = await fetchScanHistory();
      setHistory(scans);
      // Auto-load latest scan if no scan currently active
      if (!activeScan && scans.length > 0) {
        try {
          const latest = await fetchScanById(scans[0].id);
          setActiveScan(latest);
        } catch (_e) {
          // ignore
        }
      }
    } catch (_err) {
      // ignore
    }
  }, [activeScan]);

  useEffect(() => {
    const checkServer = async () => {
      try {
        const health = await checkBackendHealth();
        setBackendHealth(health);
        setBackendOnline(true);
      } catch (_e) {
        setBackendOnline(false);
      }
    };

    checkServer();
    refreshHistory();

    const interval = setInterval(checkServer, 15000);
    return () => clearInterval(interval);
  }, [refreshHistory]);

  const handleSelectScan = async (id: string) => {
    try {
      const scan = await fetchScanById(id);
      setActiveScan(scan);
      setActiveSection('overview');
    } catch (_e) {
      alert('Failed to load selected scan details.');
    }
  };

  const handleScanComplete = (result: ScanResult) => {
    setActiveScan(result);
    refreshHistory();
    setActiveSection('overview');
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex transition-colors">
      {/* Sidebar Navigation */}
      <Sidebar
        currentSection={activeSection}
        onSelectSection={setActiveSection}
        isOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        activeScan={activeScan}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col lg:pl-64 min-w-0">
        <Header
          currentSection={activeSection}
          onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
          activeScan={activeScan}
          theme={theme}
          onToggleTheme={toggleTheme}
          backendOnline={backendOnline}
        />

        <main className="flex-1 p-6 md:p-8 max-w-7xl w-full mx-auto">
          {activeSection === 'overview' && (
            <OverviewPage
              activeScan={activeScan}
              recentScans={history}
              onNavigate={setActiveSection}
              onSelectScan={handleSelectScan}
            />
          )}

          {activeSection === 'new-scan' && (
            <NewScanPage onScanComplete={handleScanComplete} />
          )}

          {activeSection === 'history' && (
            <HistoryPage
              scans={history}
              onRefreshHistory={refreshHistory}
              onSelectScan={handleSelectScan}
            />
          )}

          {activeSection === 'broken-links' && (
            <BrokenLinksPage
              activeScan={activeScan}
              onNavigateToNewScan={() => setActiveSection('new-scan')}
            />
          )}

          {activeSection === 'accessibility' && (
            <AccessibilityPage
              activeScan={activeScan}
              onNavigateToNewScan={() => setActiveSection('new-scan')}
            />
          )}

          {activeSection === 'performance' && (
            <PerformancePage
              activeScan={activeScan}
              onNavigateToNewScan={() => setActiveSection('new-scan')}
            />
          )}

          {activeSection === 'seo' && (
            <SeoPage
              activeScan={activeScan}
              onNavigateToNewScan={() => setActiveSection('new-scan')}
            />
          )}

          {activeSection === 'reports' && (
            <ReportsPage
              activeScan={activeScan}
              onNavigateToNewScan={() => setActiveSection('new-scan')}
            />
          )}

          {activeSection === 'settings' && (
            <SettingsPage
              theme={theme}
              onToggleTheme={toggleTheme}
              backendHealth={backendHealth}
              historyCount={history.length}
            />
          )}
        </main>

        <footer className="border-t border-slate-200 dark:border-slate-800 py-4 px-6 text-center text-xs text-slate-500">
          WebCheck — Professional Website Quality Auditor • 100% Free & Local • Powered by Playwright, axe-core & SQLite
        </footer>
      </div>
    </div>
  );
};

export default App;
