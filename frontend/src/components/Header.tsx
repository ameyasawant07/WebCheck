import React from 'react';
import { Menu, Sun, Moon, Globe, CheckCircle2, AlertCircle } from 'lucide-react';
import { NavSection, ScanResult } from '../types';

interface HeaderProps {
  currentSection: NavSection;
  onOpenMobileSidebar: () => void;
  activeScan: ScanResult | null;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  backendOnline: boolean;
}

const sectionTitles: Record<NavSection, { title: string; subtitle: string }> = {
  overview: { title: 'Executive Overview', subtitle: 'Overall website health score & key performance indicators' },
  'new-scan': { title: 'New Website Scan', subtitle: 'Audit URL for broken links, accessibility, performance, and SEO' },
  history: { title: 'Scan History', subtitle: 'Search, review, compare, and manage past website audits' },
  'broken-links': { title: 'Broken Link Detection', subtitle: 'Crawl internal & external links, status codes, and redirects' },
  accessibility: { title: 'Accessibility Audit', subtitle: 'WCAG 2.1 Level A & AA automated compliance inspection' },
  performance: { title: 'Performance & Core Web Vitals', subtitle: 'Lighthouse measurements: FCP, LCP, TBT, CLS & speed opportunities' },
  seo: { title: 'Technical SEO Analysis', subtitle: 'Tags, heading structures, robots.txt, and sitemap verification' },
  reports: { title: 'Audit Reports & Exports', subtitle: 'Generate and download reports in PDF, JSON, and CSV format' },
  settings: { title: 'Application Settings', subtitle: 'Theme preferences, API status, and database configuration' },
};

export const Header: React.FC<HeaderProps> = ({
  currentSection,
  onOpenMobileSidebar,
  activeScan,
  theme,
  onToggleTheme,
  backendOnline,
}) => {
  const currentInfo = sectionTitles[currentSection] || { title: 'WebCheck', subtitle: 'Website Quality Auditor' };

  return (
    <header className="h-16 border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur sticky top-0 z-30 px-6 flex items-center justify-between transition-colors">
      <div className="flex items-center space-x-4">
        {/* Mobile Hamburger */}
        <button
          onClick={onOpenMobileSidebar}
          className="lg:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          aria-label="Open Navigation"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Section Title */}
        <div>
          <h1 className="text-base font-bold text-slate-900 dark:text-white leading-tight">
            {currentInfo.title}
          </h1>
          <p className="hidden sm:block text-xs text-slate-500 dark:text-slate-400">
            {currentInfo.subtitle}
          </p>
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center space-x-3">
        {/* Active URL badge if scan loaded */}
        {activeScan && (
          <div className="hidden md:flex items-center space-x-2 px-3 py-1 rounded-full text-xs bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
            <Globe className="w-3.5 h-3.5 text-blue-500" />
            <span className="font-medium max-w-[200px] truncate">{activeScan.url}</span>
            <span className="font-bold text-blue-600 dark:text-blue-400">({activeScan.scores.overall}/100)</span>
          </div>
        )}

        {/* Backend Online status pill */}
        <div
          className={`flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${
            backendOnline
              ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/60'
              : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-800/60'
          }`}
          title={backendOnline ? 'Backend API connected and responsive' : 'Backend API connection failed'}
        >
          {backendOnline ? (
            <>
              <CheckCircle2 className="w-3 h-3 text-emerald-500" />
              <span className="hidden sm:inline">Backend API Online</span>
            </>
          ) : (
            <>
              <AlertCircle className="w-3 h-3 text-rose-500" />
              <span className="hidden sm:inline">Backend API Offline</span>
            </>
          )}
        </div>

        {/* Theme Toggle Button */}
        <button
          onClick={onToggleTheme}
          className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors border border-slate-200 dark:border-slate-800"
          aria-label="Toggle Theme"
          title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} mode`}
        >
          {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
        </button>
      </div>
    </header>
  );
};
