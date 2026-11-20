import React from 'react';
import {
  LayoutDashboard,
  Search,
  History,
  Link2Off,
  Accessibility,
  Zap,
  SearchCheck,
  FileText,
  Settings,
  ShieldCheck,
  X,
} from 'lucide-react';
import { NavSection, ScanResult } from '../types';

interface SidebarProps {
  currentSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  isOpen: boolean;
  onCloseMobile: () => void;
  activeScan: ScanResult | null;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentSection,
  onSelectSection,
  isOpen,
  onCloseMobile,
  activeScan,
}) => {
  const navItems: Array<{
    id: NavSection;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: string | number;
    badgeColor?: string;
  }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'new-scan', label: 'New Scan', icon: Search },
    { id: 'history', label: 'Scan History', icon: History },
    {
      id: 'broken-links',
      label: 'Broken Links',
      icon: Link2Off,
      badge: activeScan?.brokenLinks.brokenCount ? `${activeScan.brokenLinks.brokenCount}` : undefined,
      badgeColor: 'bg-rose-500/20 text-rose-400 border border-rose-500/30',
    },
    {
      id: 'accessibility',
      label: 'Accessibility',
      icon: Accessibility,
      badge: activeScan?.accessibility.totalIssues ? `${activeScan.accessibility.totalIssues}` : undefined,
      badgeColor: 'bg-amber-500/20 text-amber-400 border border-amber-500/30',
    },
    {
      id: 'performance',
      label: 'Performance',
      icon: Zap,
      badge: activeScan ? `${activeScan.performance.score}` : undefined,
      badgeColor: 'bg-blue-500/20 text-blue-400 border border-blue-500/30',
    },
    {
      id: 'seo',
      label: 'SEO Analysis',
      icon: SearchCheck,
      badge: activeScan?.seo.errorsCount ? `${activeScan.seo.errorsCount}` : undefined,
      badgeColor: 'bg-rose-500/20 text-rose-400 border border-rose-500/30',
    },
    { id: 'reports', label: 'Reports', icon: FileText },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-slate-900 border-r border-slate-800 text-slate-100 flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 px-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-lg bg-blue-600/20 text-blue-400 border border-blue-500/30">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-base tracking-tight text-white flex items-center gap-1.5">
                WebCheck <span className="text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-400 border border-blue-500/30">Pro</span>
              </span>
              <p className="text-[11px] text-slate-400">Website Quality Auditor</p>
            </div>
          </div>
          <button
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Active Scan Indicator (if loaded) */}
        {activeScan && (
          <div className="px-4 py-3 mx-3 mt-3 rounded-lg bg-slate-800/60 border border-slate-700/60">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Current Audit</div>
            <div className="text-xs font-medium text-white truncate mt-0.5" title={activeScan.url}>
              {activeScan.url.replace(/^https?:\/\//, '')}
            </div>
            <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-700/60 text-xs">
              <span className="text-slate-400">Health Score:</span>
              <span className="font-bold text-blue-400">{activeScan.scores.overall}/100</span>
            </div>
          </div>
        )}

        {/* Navigation Items */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentSection === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onSelectSection(item.id);
                  onCloseMobile();
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge !== undefined && (
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                      isActive ? 'bg-white/20 text-white' : item.badgeColor || 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Footer Budget & Info */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/40">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>Stack Cost</span>
            <span className="font-bold text-emerald-400">₹0 Strictly Free</span>
          </div>
          <div className="text-[11px] text-slate-500 leading-tight">
            100% Local & Open Source (Playwright • axe-core • Lighthouse • SQLite)
          </div>
        </div>
      </aside>
    </>
  );
};
