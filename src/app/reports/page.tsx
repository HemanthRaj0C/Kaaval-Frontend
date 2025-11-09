'use client';

import { useState, useEffect } from 'react';
import { FileText, Download, Calendar, TrendingUp, BarChart3, Filter, RefreshCw } from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';
import Sidebar from '@/components/Sidebar';
import RecentScans from '@/components/RecentScans';
import { getStats } from '@/lib/api';
import { ScanHistory } from '@/types';

export default function ReportsPage() {
  const [dbStats, setDbStats] = useState<any>(null);
  const [scanHistory, setScanHistory] = useState<ScanHistory[]>([]);
  const [timeRange, setTimeRange] = useState<'today' | 'week' | 'month' | 'all'>('today');

  useEffect(() => {
    loadStats();
    loadScanHistory();
  }, []);

  const loadStats = async () => {
    try {
      const stats = await getStats();
      setDbStats(stats);
    } catch (error) {
      toast.error('Failed to load stats');
    }
  };

  const loadScanHistory = () => {
    // Load from localStorage - use the correct key 'recentScans'
    const stored = localStorage.getItem('recentScans');
    if (stored) {
      const history = JSON.parse(stored);
      // Convert timestamp strings back to Date objects
      const parsedHistory = history.map((scan: any) => ({
        ...scan,
        timestamp: new Date(scan.timestamp),
      }));
      setScanHistory(parsedHistory);
    }
  };

  const filterScansByTimeRange = (scans: ScanHistory[]) => {
    const now = new Date();
    const filtered = scans.filter(scan => {
      const scanDate = new Date(scan.timestamp);
      const diffTime = now.getTime() - scanDate.getTime();
      const diffDays = diffTime / (1000 * 60 * 60 * 24);

      switch (timeRange) {
        case 'today':
          return diffDays < 1;
        case 'week':
          return diffDays < 7;
        case 'month':
          return diffDays < 30;
        default:
          return true;
      }
    });
    return filtered;
  };

  const filteredScans = filterScansByTimeRange(scanHistory);

  const getSuccessRate = () => {
    if (filteredScans.length === 0) return 0;
    const successful = filteredScans.filter(scan => scan.topMatch && scan.topMatch.similarity >= 0.6).length;
    return (successful / filteredScans.length) * 100;
  };

  const getAverageSimilarity = () => {
    const matches = filteredScans.filter(scan => scan.topMatch);
    if (matches.length === 0) return 0;
    const sum = matches.reduce((acc, scan) => acc + (scan.topMatch?.similarity || 0), 0);
    return (sum / matches.length) * 100;
  };

  const handleExportReport = () => {
    const report = {
      generatedAt: new Date().toISOString(),
      timeRange,
      totalScans: filteredScans.length,
      successRate: getSuccessRate(),
      averageSimilarity: getAverageSimilarity(),
      scans: filteredScans,
      databaseStats: dbStats,
    };

    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `facial-recognition-report-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Report exported successfully!');
  };

  const handleExportScan = (scan: ScanHistory) => {
    const blob = new Blob([JSON.stringify(scan, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `scan-${scan.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Scan exported!');
  };

  return (
    <div className="flex min-h-screen bg-linear-to-br from-gray-900 via-gray-900 to-gray-800">
      <Toaster position="top-right" />
      <Sidebar dbStats={dbStats} />
      
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-sm">
          <div className="max-w-7xl mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <FileText className="w-6 h-6 text-blue-500" />
                <h1 className="text-2xl font-bold text-white">Reports & Logs</h1>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => {
                    loadStats();
                    loadScanHistory();
                    toast.success('Data refreshed!');
                  }}
                  className="flex items-center gap-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
                >
                  <RefreshCw className="w-4 h-4" />
                  Refresh
                </button>
                <button
                  onClick={handleExportReport}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                >
                  <Download className="w-4 h-4" />
                  Export Report
                </button>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 max-w-7xl mx-auto px-6 py-8 w-full">
          {/* Time Range Filter */}
          <div className="mb-6 flex items-center gap-3">
            <Filter className="w-5 h-5 text-gray-400" />
            <div className="flex gap-2">
              {(['today', 'week', 'month', 'all'] as const).map((range) => (
                <button
                  key={range}
                  onClick={() => setTimeRange(range)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    timeRange === range
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                  }`}
                >
                  {range.charAt(0).toUpperCase() + range.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4">
              <div className="flex items-center gap-3 mb-2">
                <BarChart3 className="w-5 h-5 text-blue-400" />
                <div className="text-sm text-gray-400">Total Scans</div>
              </div>
              <div className="text-2xl font-bold text-white">{filteredScans.length}</div>
            </div>

            <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4">
              <div className="flex items-center gap-3 mb-2">
                <TrendingUp className="w-5 h-5 text-green-400" />
                <div className="text-sm text-gray-400">Success Rate</div>
              </div>
              <div className="text-2xl font-bold text-green-400">{getSuccessRate().toFixed(1)}%</div>
            </div>

            <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4">
              <div className="flex items-center gap-3 mb-2">
                <TrendingUp className="w-5 h-5 text-purple-400" />
                <div className="text-sm text-gray-400">Avg Similarity</div>
              </div>
              <div className="text-2xl font-bold text-purple-400">{getAverageSimilarity().toFixed(1)}%</div>
            </div>

            <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4">
              <div className="flex items-center gap-3 mb-2">
                <Calendar className="w-5 h-5 text-yellow-400" />
                <div className="text-sm text-gray-400">Time Range</div>
              </div>
              <div className="text-lg font-bold text-yellow-400 capitalize">{timeRange}</div>
            </div>
          </div>

          {/* Recent Scans */}
          {filteredScans.length > 0 ? (
            <RecentScans scans={filteredScans} onExport={handleExportScan} />
          ) : (
            <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-8 text-center">
              <FileText className="w-12 h-12 text-gray-600 mx-auto mb-3" />
              <h3 className="text-lg font-semibold text-white mb-2">No Scan Data</h3>
              <p className="text-gray-400 mb-4">
                No scans found for the selected time range. Start by uploading images in the Recognition page.
              </p>
              <a 
                href="/recognition"
                className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
              >
                Go to Recognition
              </a>
            </div>
          )}

          {/* Activity Log */}
          <div className="mt-6 bg-gray-800/50 border border-gray-700 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Activity Log</h3>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {filteredScans.length === 0 ? (
                <div className="text-center py-8 text-gray-400">
                  No activity in this time range
                </div>
              ) : (
                filteredScans.map((scan) => (
                  <div
                    key={scan.id}
                    className="flex items-center justify-between p-3 bg-gray-900/50 rounded-lg text-sm"
                  >
                    <div className="flex-1">
                      <span className="text-gray-400">
                        {new Date(scan.timestamp).toLocaleString()}
                      </span>
                      <span className="text-white mx-2">•</span>
                      <span className="text-white">{scan.filename}</span>
                      {scan.topMatch && (
                        <>
                          <span className="text-gray-400 mx-2">→</span>
                          <span className="text-green-400">
                            {scan.topMatch.filename.replace('.jpg', '')} ({(scan.topMatch.similarity * 100).toFixed(1)}%)
                          </span>
                        </>
                      )}
                      {!scan.topMatch && (
                        <span className="text-red-400 ml-2">No match</span>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
