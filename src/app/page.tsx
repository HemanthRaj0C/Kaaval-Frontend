'use client';

import { useState, useEffect } from 'react';
import { Scan, Shield, Zap, Download } from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';
import Sidebar from '@/components/Sidebar';
import FileUpload from '@/components/FileUpload';
import StatsCards from '@/components/StatsCards';
import ResultsDisplay from '@/components/ResultsDisplay';
import WebcamCapture from '@/components/WebcamCapture';
import RecentScans from '@/components/RecentScans';
import LoadingSkeleton from '@/components/LoadingSkeleton';
import { matchFace, getStats } from '@/lib/api';
import { MatchResult, ScanHistory } from '@/types';

export default function Home() {
  const [isLoading, setIsLoading] = useState(false);
  const [matches, setMatches] = useState<MatchResult[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [todayScans, setTodayScans] = useState(247);
  const [recentScans, setRecentScans] = useState<ScanHistory[]>([]);
  const [dbStats, setDbStats] = useState<any>(null);

  // Load stats and recent scans
  useEffect(() => {
    const saved = localStorage.getItem('recentScans');
    if (saved) {
      const parsed = JSON.parse(saved);
      setRecentScans(parsed.map((scan: any) => ({
        ...scan,
        timestamp: new Date(scan.timestamp),
      })));
    }

    // Fetch database stats
    getStats().then(setDbStats).catch(console.error);
  }, []);

  const saveToHistory = (filename: string, matches: MatchResult[] | null, imageUrl: string) => {
    const newScan: ScanHistory = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date(),
      filename,
      topMatch: matches && matches.length > 0 ? matches[0] : null,
      imageUrl,
    };

    const updated = [newScan, ...recentScans].slice(0, 10); // Keep last 10
    setRecentScans(updated);
    localStorage.setItem('recentScans', JSON.stringify(updated));
  };

  const handleFileSelect = async (file: File) => {
    setIsLoading(true);
    setError(null);
    setMatches(null);

    // Create preview URL
    const imageUrl = URL.createObjectURL(file);

    try {
      toast.loading('Analyzing face...', { id: 'match' });
      const result = await matchFace(file);
      
      if (result.error) {
        setError(result.error);
        toast.error(result.error, { id: 'match' });
        saveToHistory(file.name, null, imageUrl);
      } else if (result.matches) {
        setMatches(result.matches);
        setTodayScans(prev => prev + 1);
        
        if (result.matches.length > 0) {
          const topMatch = result.matches[0];
          const similarity = (topMatch.similarity * 100).toFixed(1);
          toast.success(`Match found: ${topMatch.filename.replace('.jpg', '')} (${similarity}%)`, { id: 'match', duration: 4000 });
          saveToHistory(file.name, result.matches, imageUrl);
        } else {
          toast('No matches found in database', { id: 'match', icon: '⚠️' });
          saveToHistory(file.name, null, imageUrl);
        }
      }
    } catch (err) {
      const errorMsg = 'Failed to connect to the facial recognition server. Make sure the backend is running.';
      setError(errorMsg);
      toast.error(errorMsg, { id: 'match', duration: 5000 });
      saveToHistory(file.name, null, imageUrl);
    } finally {
      setIsLoading(false);
    }
  };

  const handleExport = (scan: ScanHistory) => {
    const exportData = {
      scan_id: scan.id,
      timestamp: scan.timestamp,
      uploaded_file: scan.filename,
      match: scan.topMatch ? {
        id: scan.topMatch.filename.replace('.jpg', ''),
        similarity: scan.topMatch.similarity,
        confidence: `${(scan.topMatch.similarity * 100).toFixed(2)}%`,
      } : null,
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `face-match-${scan.id}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    toast.success('Results exported successfully');
  };

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-gray-900 via-gray-900 to-gray-800">
      <Toaster 
        position="top-right"
        toastOptions={{
          style: {
            background: '#1f2937',
            color: '#fff',
            border: '1px solid #374151',
          },
          success: {
            iconTheme: {
              primary: '#10b981',
              secondary: '#fff',
            },
          },
          error: {
            iconTheme: {
              primary: '#ef4444',
              secondary: '#fff',
            },
          },
        }}
      />
      <Sidebar dbStats={dbStats} />
      
      {/* Main Content Area */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-sm">
          <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div>
                <h1 className="text-xl font-bold text-white">AI Facial Recognition</h1>
                <p className="text-xs text-gray-400">Advanced Identity Verification System</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Hero Section */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-3">
            <Scan className="w-8 h-8 text-purple-500" />
            <h2 className="text-3xl font-bold text-white">Face Capture & Recognition</h2>
          </div>
          <p className="text-gray-400">
            Instantly verify identities using cutting-edge facial recognition AI. Match faces
            against government databases and retrieve comprehensive ID information with
            99%+ accuracy.
          </p>
        </div>

        {/* Upload Section */}
        <div className="bg-gray-800/30 border border-gray-700 rounded-lg p-8 mb-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-purple-500/20 rounded-lg flex items-center justify-center">
                <Scan className="w-5 h-5 text-purple-400" />
              </div>
              <h3 className="text-xl font-semibold text-white">Face Capture & Recognition</h3>
            </div>
            <WebcamCapture onCapture={handleFileSelect} isLoading={isLoading} />
          </div>
          <p className="text-sm text-gray-400 mb-6">
            Upload an image or use live camera to capture and analyze facial features
          </p>
          <FileUpload onFileSelect={handleFileSelect} isLoading={isLoading} />
        </div>

        {/* Results */}
        {isLoading && <LoadingSkeleton />}
        {!isLoading && (matches || error) && (
          <div className="mb-6 animate-fadeIn">
            <ResultsDisplay matches={matches} error={error} />
          </div>
        )}

        {/* Recent Scans */}
        {recentScans.length > 0 && (
          <div className="mb-6">
            <RecentScans scans={recentScans} onExport={handleExport} />
            <div className="mt-4 flex justify-end">
              <button
                onClick={() => {
                  const exportData = {
                    export_date: new Date().toISOString(),
                    total_scans: recentScans.length,
                    scans: recentScans.map(scan => ({
                      id: scan.id,
                      timestamp: scan.timestamp,
                      uploaded_file: scan.filename,
                      match: scan.topMatch ? {
                        id: scan.topMatch.filename.replace('.jpg', ''),
                        similarity: scan.topMatch.similarity,
                        confidence: `${(scan.topMatch.similarity * 100).toFixed(2)}%`,
                      } : null,
                    })),
                  };
                  
                  const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `all-face-matches-${Date.now()}.json`;
                  document.body.appendChild(a);
                  a.click();
                  document.body.removeChild(a);
                  URL.revokeObjectURL(url);
                  
                  toast.success(`Exported ${recentScans.length} scan results`);
                }}
                className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>Export All Results</span>
              </button>
            </div>
          </div>
        )}

        </main>
      </div>
    </div>
  );
}

function Target({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle cx="12" cy="12" r="10" strokeWidth="2" />
      <circle cx="12" cy="12" r="6" strokeWidth="2" />
      <circle cx="12" cy="12" r="2" strokeWidth="2" />
    </svg>
  );
}
