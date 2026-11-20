import React, { useState } from 'react';
import {
  History,
  Search,
  Trash2,
  GitCompare,
  ArrowRight,
  Clock,
  AlertCircle,
  CheckCircle,
} from 'lucide-react';
import { ScanComparison, ScanSummary } from '../types';
import { deleteScanRecord, clearAllScanHistory, compareScansApi } from '../services/api';
import { ComparisonModal } from '../components/ComparisonModal';

interface HistoryPageProps {
  scans: ScanSummary[];
  onRefreshHistory: () => void;
  onSelectScan: (id: string) => void;
}

export const HistoryPage: React.FC<HistoryPageProps> = ({
  scans,
  onRefreshHistory,
  onSelectScan,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedForCompare, setSelectedForCompare] = useState<string[]>([]);
  const [comparisonResult, setComparisonResult] = useState<ScanComparison | null>(null);
  const [loadingCompare, setLoadingCompare] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const filteredScans = scans.filter((s) =>
    s.url.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.rating.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const toggleSelectForCompare = (id: string) => {
    if (selectedForCompare.includes(id)) {
      setSelectedForCompare(selectedForCompare.filter((item) => item !== id));
    } else {
      if (selectedForCompare.length >= 2) {
        // Keep the latest and add new
        setSelectedForCompare([selectedForCompare[1], id]);
      } else {
        setSelectedForCompare([...selectedForCompare, id]);
      }
    }
  };

  const handleCompare = async () => {
    if (selectedForCompare.length !== 2) return;
    setLoadingCompare(true);
    try {
      const data = await compareScansApi(selectedForCompare[0], selectedForCompare[1]);
      setComparisonResult(data);
    } catch (_err) {
      setMessage('Failed to compare scans');
    } finally {
      setLoadingCompare(false);
    }
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this scan record from SQLite?')) return;
    try {
      await deleteScanRecord(id);
      setSelectedForCompare(selectedForCompare.filter((item) => item !== id));
      onRefreshHistory();
      setMessage('Scan record deleted.');
      setTimeout(() => setMessage(null), 3000);
    } catch (_err) {
      setMessage('Failed to delete scan');
    }
  };

  const handleClearAll = async () => {
    if (!window.confirm('Permanently delete ALL scan history from SQLite?')) return;
    try {
      await clearAllScanHistory();
      setSelectedForCompare([]);
      onRefreshHistory();
      setMessage('All scan history cleared.');
      setTimeout(() => setMessage(null), 3000);
    } catch (_err) {
      setMessage('Failed to clear history');
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
              <History className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">Audit History & Database</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {scans.length} scan(s) stored locally in SQLite database
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {selectedForCompare.length === 2 && (
              <button
                onClick={handleCompare}
                disabled={loadingCompare}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white transition-all shadow-md shadow-blue-600/20 flex items-center gap-1.5"
              >
                <GitCompare className="w-3.5 h-3.5" />
                {loadingCompare ? 'Comparing...' : 'Compare 2 Selected'}
              </button>
            )}

            {scans.length > 0 && (
              <button
                onClick={handleClearAll}
                className="px-3 py-2 rounded-xl text-xs font-semibold bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 hover:bg-rose-100 border border-rose-200 dark:border-rose-800/40 transition-colors flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" /> Clear All History
              </button>
            )}
          </div>
        </div>

        {/* Search Bar */}
        <div className="mt-5 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search history by URL or rating..."
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {message && (
          <div className="mt-3 p-2 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 text-xs flex items-center gap-2">
            <CheckCircle className="w-3.5 h-3.5 text-blue-500" />
            <span>{message}</span>
          </div>
        )}
      </div>

      {/* History Table */}
      {filteredScans.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center">
          <AlertCircle className="w-10 h-10 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300">No Audits Found</h3>
          <p className="text-xs text-slate-400 mt-1">Run a new scan to see persistent historical records here.</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider">
                <tr>
                  <th className="px-4 py-3 w-12 text-center">Compare</th>
                  <th className="px-4 py-3">Website URL</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Score</th>
                  <th className="px-4 py-3">Rating</th>
                  <th className="px-4 py-3">Broken Links</th>
                  <th className="px-4 py-3">A11y Issues</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredScans.map((scan) => {
                  const isChecked = selectedForCompare.includes(scan.id);
                  return (
                    <tr
                      key={scan.id}
                      onClick={() => onSelectScan(scan.id)}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer transition-colors"
                    >
                      <td className="px-4 py-3 text-center" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleSelectForCompare(scan.id)}
                          className="rounded border-slate-300 dark:border-slate-700 text-blue-600 focus:ring-blue-500"
                        />
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white max-w-[220px] truncate">
                        {scan.url}
                      </td>
                      <td className="px-4 py-3 text-slate-500 whitespace-nowrap">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-slate-400" />
                          {new Date(scan.timestamp).toLocaleDateString()}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">
                        <span
                          className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                            scan.overallScore >= 90
                              ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400'
                              : scan.overallScore >= 75
                              ? 'bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400'
                              : scan.overallScore >= 50
                              ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400'
                              : 'bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400'
                          }`}
                        >
                          {scan.overallScore}/100
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300 font-medium">
                        {scan.rating}
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                        {scan.brokenLinksCount} broken
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                        {scan.accessibilityIssuesCount} issues
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => onSelectScan(scan.id)}
                            className="p-1.5 rounded-lg text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40"
                            title="Load into Dashboard"
                          >
                            <ArrowRight className="w-4 h-4" />
                          </button>
                          <button
                            onClick={(e) => handleDelete(scan.id, e)}
                            className="p-1.5 rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                            title="Delete Scan"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Comparison Modal */}
      <ComparisonModal
        comparison={comparisonResult}
        onClose={() => setComparisonResult(null)}
      />
    </div>
  );
};
