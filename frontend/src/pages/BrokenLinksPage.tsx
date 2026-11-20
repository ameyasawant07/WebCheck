import React, { useState } from 'react';
import {
  Link2Off,
  Image as ImageIcon,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  HelpCircle,
  Search,
} from 'lucide-react';
import { ScanResult } from '../types';

interface BrokenLinksPageProps {
  activeScan: ScanResult | null;
  onNavigateToNewScan: () => void;
}

export const BrokenLinksPage: React.FC<BrokenLinksPageProps> = ({
  activeScan,
  onNavigateToNewScan,
}) => {
  const [activeTab, setActiveTab] = useState<'links' | 'images'>('links');
  const [filterType, setFilterType] = useState<'all' | 'broken' | 'redirect' | 'valid'>('all');
  const [searchTerm, setSearchTerm] = useState('');

  if (!activeScan) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center max-w-xl mx-auto my-12">
        <Link2Off className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
        <h3 className="text-base font-bold text-slate-900 dark:text-white">No Link Audit Data</h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 mb-5">
          Run an audit to extract links and images from the target website.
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

  const { brokenLinks, images } = activeScan;

  const filteredLinks = brokenLinks.links.filter((l) => {
    const matchesSearch = l.url.toLowerCase().includes(searchTerm.toLowerCase());
    if (!matchesSearch) return false;
    if (filterType === 'broken') return l.isBroken;
    if (filterType === 'redirect') return l.isRedirect;
    if (filterType === 'valid') return !l.isBroken && !l.isRedirect;
    return true;
  });

  const filteredImages = images.images.filter((img) =>
    img.src.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (img.alt && img.alt.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      {/* Overview Metric Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Total Checked</span>
          <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">{brokenLinks.totalChecked}</div>
          <span className="text-xs text-slate-500">Internal & External links</span>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-rose-500">Broken Links</span>
          <div className="text-2xl font-black text-rose-600 dark:text-rose-400 mt-1">{brokenLinks.brokenCount}</div>
          <span className="text-xs text-rose-500">404s, 500s, Timeouts</span>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-amber-500">Redirects</span>
          <div className="text-2xl font-black text-amber-600 dark:text-amber-400 mt-1">{brokenLinks.redirectCount}</div>
          <span className="text-xs text-amber-500">301 / 302 HTTP status</span>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-purple-500">Problematic Images</span>
          <div className="text-2xl font-black text-purple-600 dark:text-purple-400 mt-1">{images.problematicCount}</div>
          <span className="text-xs text-purple-500">Missing / empty alt tags</span>
        </div>
      </div>

      {/* Main Table Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        {/* Navigation Tabs */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 gap-4">
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setActiveTab('links')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                activeTab === 'links'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              <Link2Off className="w-3.5 h-3.5" />
              Links ({brokenLinks.totalChecked})
            </button>
            <button
              onClick={() => setActiveTab('images')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                activeTab === 'images'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5" />
              Images & Alt Text ({images.totalImages})
            </button>
          </div>

          {/* Search Input */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search URLs..."
              className="pl-9 pr-3 py-1.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 w-full sm:w-64"
            />
          </div>
        </div>

        {/* Links Tab Content */}
        {activeTab === 'links' && (
          <div className="mt-4 space-y-4">
            {/* Filter Pills */}
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-400">Filter:</span>
              {(['all', 'broken', 'redirect', 'valid'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setFilterType(t)}
                  className={`px-2.5 py-1 rounded-md capitalize font-medium transition-colors ${
                    filterType === t
                      ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-semibold uppercase">
                  <tr>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Link Destination</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Error / Diagnostics</th>
                    <th className="px-4 py-3">Recommended Fix</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredLinks.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-400">
                        No links matching the current filter.
                      </td>
                    </tr>
                  ) : (
                    filteredLinks.map((link, idx) => (
                      <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="px-4 py-3 whitespace-nowrap">
                          {link.isBroken ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-bold bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800/40">
                              <XCircle className="w-3 h-3" /> {link.status ? `HTTP ${link.status}` : 'Fail'}
                            </span>
                          ) : link.isRedirect ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800/40">
                              <AlertTriangle className="w-3 h-3" /> HTTP {link.status}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/40">
                              <CheckCircle2 className="w-3 h-3" /> HTTP 200
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 max-w-[280px]">
                          <a
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 dark:text-blue-400 font-medium hover:underline flex items-center gap-1 truncate"
                          >
                            <span className="truncate">{link.url}</span>
                            <ExternalLink className="w-3 h-3 flex-shrink-0" />
                          </a>
                        </td>
                        <td className="px-4 py-3 capitalize text-slate-500">{link.type}</td>
                        <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                          {link.error || 'Clean response'}
                        </td>
                        <td className="px-4 py-3 text-slate-500 max-w-[220px]">
                          {link.recommendation}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Images Tab Content */}
        {activeTab === 'images' && (
          <div className="mt-4 space-y-4">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-semibold uppercase">
                  <tr>
                    <th className="px-4 py-3">Issue Status</th>
                    <th className="px-4 py-3">Image Source</th>
                    <th className="px-4 py-3">Alt Attribute Value</th>
                    <th className="px-4 py-3">Dimensions</th>
                    <th className="px-4 py-3">Recommendation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredImages.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-400">
                        No images found matching criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredImages.map((img, idx) => (
                      <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="px-4 py-3 whitespace-nowrap">
                          {img.issue === 'missing_alt' ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-bold bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800/40">
                              <XCircle className="w-3 h-3" /> Missing Alt
                            </span>
                          ) : img.issue === 'empty_alt' ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800/40">
                              <HelpCircle className="w-3 h-3" /> Empty Alt
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/40">
                              <CheckCircle2 className="w-3 h-3" /> Valid Alt
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 max-w-[260px] truncate text-slate-800 dark:text-slate-200 font-mono text-[11px]">
                          {img.src}
                        </td>
                        <td className="px-4 py-3 max-w-[200px] truncate text-slate-600 dark:text-slate-400 italic">
                          {img.hasAlt ? (img.isAltEmpty ? '"" (empty)' : `"${img.alt}"`) : '<missing>'}
                        </td>
                        <td className="px-4 py-3 text-slate-500 whitespace-nowrap">
                          {img.width && img.height ? `${img.width} × ${img.height}` : 'Fluid / Auto'}
                        </td>
                        <td className="px-4 py-3 text-slate-500 max-w-[220px]">
                          {img.recommendation}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
