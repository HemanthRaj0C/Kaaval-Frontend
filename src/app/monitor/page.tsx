'use client';

import { useState, useEffect } from 'react';
import { Activity, Cpu, Database, HardDrive, RefreshCw, CheckCircle2, XCircle, Clock } from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';
import Sidebar from '@/components/Sidebar';
import { getStats, healthCheck, HealthResponse } from '@/lib/api';

export default function SystemMonitorPage() {
  const [dbStats, setDbStats] = useState<any>(null);
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [lastCheck, setLastCheck] = useState<Date | null>(null);
  const [systemMetrics, setSystemMetrics] = useState({
    sessionStart: new Date(),
    totalScans: 0,
    cacheSize: 0,
  });

  useEffect(() => {
    loadAllMetrics();
    // Auto-refresh every 30 seconds
    const interval = setInterval(loadAllMetrics, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadAllMetrics = async () => {
    setLoading(true);
    try {
      const [statsData, healthData] = await Promise.all([
        getStats(),
        healthCheck(),
      ]);
      setDbStats(statsData);
      setHealth(healthData);
      setLastCheck(new Date());
      
      // Get actual browser metrics
      const scans = localStorage.getItem('recentScans');
      const scanCount = scans ? JSON.parse(scans).length : 0;
      const cacheSize = getStorageSize();
      
      setSystemMetrics({
        sessionStart: systemMetrics.sessionStart, // Keep original session start
        totalScans: scanCount,
        cacheSize: cacheSize,
      });
    } catch (error) {
      toast.error('Failed to load system metrics');
    } finally {
      setLoading(false);
    }
  };

  const getStorageSize = () => {
    let total = 0;
    for (const key in localStorage) {
      if (localStorage.hasOwnProperty(key)) {
        total += localStorage[key].length + key.length;
      }
    }
    return Math.round(total / 1024); // Return in KB
  };

  const getUptime = () => {
    const now = new Date();
    const diff = now.getTime() - systemMetrics.sessionStart.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m`;
  };

  const handleRefresh = () => {
    toast.promise(
      loadAllMetrics(),
      {
        loading: 'Refreshing metrics...',
        success: 'Metrics updated!',
        error: 'Failed to refresh',
      }
    );
  };

  const getStatusColor = (isHealthy: boolean) => {
    return isHealthy ? 'text-green-400' : 'text-red-400';
  };

  const getStatusIcon = (isHealthy: boolean) => {
    return isHealthy ? (
      <CheckCircle2 className="w-6 h-6 text-green-400" />
    ) : (
      <XCircle className="w-6 h-6 text-red-400" />
    );
  };

  const isSystemHealthy = health?.status === 'healthy';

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
                <Activity className="w-6 h-6 text-green-500" />
                <h1 className="text-2xl font-bold text-white">System Monitor</h1>
              </div>
              <div className="flex items-center gap-4">
                {lastCheck && (
                  <div className="flex items-center gap-2 text-sm text-gray-400">
                    <Clock className="w-4 h-4" />
                    Last updated: {lastCheck.toLocaleTimeString()}
                  </div>
                )}
                <button
                  onClick={handleRefresh}
                  disabled={loading}
                  className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors disabled:opacity-50"
                >
                  <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                  Refresh
                </button>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 max-w-7xl mx-auto px-6 py-8 w-full">
          {/* Health Status Banner */}
          {health && (
            <div className={`mb-6 p-4 rounded-lg border ${
              isSystemHealthy 
                ? 'bg-green-500/10 border-green-500/30' 
                : 'bg-red-500/10 border-red-500/30'
            }`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {getStatusIcon(isSystemHealthy)}
                  <div>
                    <h3 className={`text-lg font-semibold ${getStatusColor(isSystemHealthy)}`}>
                      System Status: {health.status.toUpperCase()}
                    </h3>
                    <p className="text-sm text-gray-400">
                      Model: {health.model} • Embedding Dimension: {health.embedding_dim}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* System Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
                  <Cpu className="w-5 h-5 text-blue-400" />
                </div>
                <div>
                  <h3 className="text-sm text-gray-400">Session Uptime</h3>
                  <p className="text-xl font-bold text-white">{getUptime()}</p>
                </div>
              </div>
              <p className="text-xs text-gray-500">Started: {systemMetrics.sessionStart.toLocaleTimeString()}</p>
            </div>

            <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center">
                  <Activity className="w-5 h-5 text-purple-400" />
                </div>
                <div>
                  <h3 className="text-sm text-gray-400">Total Scans</h3>
                  <p className="text-xl font-bold text-white">{systemMetrics.totalScans}</p>
                </div>
              </div>
              <p className="text-xs text-gray-500">Stored in browser cache</p>
            </div>

            <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-orange-500/20 rounded-lg flex items-center justify-center">
                  <HardDrive className="w-5 h-5 text-orange-400" />
                </div>
                <div>
                  <h3 className="text-sm text-gray-400">Cache Size</h3>
                  <p className="text-xl font-bold text-white">{systemMetrics.cacheSize} KB</p>
                </div>
              </div>
              <p className="text-xs text-gray-500">Local storage usage</p>
            </div>
          </div>

          {/* Database Statistics */}
          {dbStats && (
            <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6 mb-6">
              <div className="flex items-center gap-3 mb-4">
                <Database className="w-6 h-6 text-green-400" />
                <h3 className="text-lg font-semibold text-white">Database Statistics</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-gray-900/50 rounded-lg p-4">
                  <div className="text-sm text-gray-400 mb-1">Total Database</div>
                  <div className="text-2xl font-bold text-blue-400">
                    {dbStats.total_database?.toLocaleString() || 'N/A'}
                  </div>
                </div>
                <div className="bg-gray-900/50 rounded-lg p-4">
                  <div className="text-sm text-gray-400 mb-1">Raw Images</div>
                  <div className="text-2xl font-bold text-yellow-400">
                    {dbStats.raw_images.toLocaleString()}
                  </div>
                </div>
                <div className="bg-gray-900/50 rounded-lg p-4">
                  <div className="text-sm text-gray-400 mb-1">Aligned Faces</div>
                  <div className="text-2xl font-bold text-purple-400">
                    {dbStats.aligned_faces.toLocaleString()}
                  </div>
                </div>
                <div className="bg-gray-900/50 rounded-lg p-4">
                  <div className="text-sm text-gray-400 mb-1">Embeddings</div>
                  <div className="text-2xl font-bold text-green-400">
                    {dbStats.embeddings.toLocaleString()}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Model Information */}
          {health && (
            <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Model Information</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-gray-900/50 rounded-lg">
                  <span className="text-gray-400">Model Name</span>
                  <span className="text-white font-medium">{health.model}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-900/50 rounded-lg">
                  <span className="text-gray-400">Embedding Dimension</span>
                  <span className="text-white font-medium">{health.embedding_dim}D</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-900/50 rounded-lg">
                  <span className="text-gray-400">Status</span>
                  <span className={`font-medium ${getStatusColor(isSystemHealthy)}`}>
                    {health.status.toUpperCase()}
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-900/50 rounded-lg">
                  <span className="text-gray-400">Backend</span>
                  <span className="text-white font-medium">FastAPI + InsightFace</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-900/50 rounded-lg">
                  <span className="text-gray-400">Search Engine</span>
                  <span className="text-white font-medium">FAISS</span>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
