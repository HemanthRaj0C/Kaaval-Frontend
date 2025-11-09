'use client';

import { Clock, Download, CheckCircle2, XCircle, AlertTriangle } from 'lucide-react';
import { ScanHistory } from '@/types';

interface RecentScansProps {
  scans: ScanHistory[];
  onExport?: (scan: ScanHistory) => void;
}

export default function RecentScans({ scans, onExport }: RecentScansProps) {
  if (scans.length === 0) {
    return null;
  }

  const formatTime = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - new Date(date).getTime();
    const minutes = Math.floor(diff / 60000);
    
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes} mins ago`;
    
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} hours ago`;
    
    return new Date(date).toLocaleDateString();
  };

  const getStatusIcon = (scan: ScanHistory) => {
    if (!scan.topMatch) {
      return <XCircle className="w-10 h-10 text-red-500" />;
    }
    
    const similarity = scan.topMatch.similarity;
    // Most matches are 0.6-0.9 range, so adjust thresholds
    if (similarity >= 0.6) {
      return <CheckCircle2 className="w-10 h-10 text-green-500" />;
    } else if (similarity >= 0.48) {
      return <AlertTriangle className="w-10 h-10 text-yellow-500" />;
    } else {
      return <XCircle className="w-10 h-10 text-orange-500" />;
    }
  };

  const getStatusColor = (scan: ScanHistory) => {
    if (!scan.topMatch) return 'bg-red-500/10';
    
    const similarity = scan.topMatch.similarity;
    // Match the same thresholds as icons
    if (similarity >= 0.6) return 'bg-green-500/10';
    if (similarity >= 0.48) return 'bg-yellow-500/10';
    return 'bg-orange-500/10';
  };

  return (
    <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-purple-400" />
          <h3 className="text-lg font-semibold text-white">Recent Scans</h3>
        </div>
        <span className="text-sm text-gray-400">{scans.length} scan{scans.length !== 1 ? 's' : ''}</span>
      </div>

      <div className="space-y-3 max-h-96 overflow-y-auto">
        {scans.map((scan) => (
          <div
            key={scan.id}
            className="flex items-center gap-4 p-3 bg-gray-900/50 rounded-lg hover:bg-gray-900 transition-colors"
          >
            {/* Status Icon */}
            <div className={`w-16 h-16 rounded-lg flex items-center justify-center shrink-0 ${getStatusColor(scan)}`}>
              {getStatusIcon(scan)}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">
                {scan.filename}
              </p>
              {scan.topMatch ? (
                <p className="text-xs text-green-400">
                  Match: {scan.topMatch.filename.replace('.jpg', '')} ({(scan.topMatch.similarity * 100).toFixed(1)}%)
                </p>
              ) : (
                <p className="text-xs text-red-400">No match found</p>
              )}
              <p className="text-xs text-gray-500">{formatTime(scan.timestamp)}</p>
            </div>

            {/* Export Button */}
            {onExport && scan.topMatch && (
              <button
                onClick={() => onExport(scan)}
                className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
                title="Export results"
              >
                <Download className="w-4 h-4" />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
