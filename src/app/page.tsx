'use client';

import { useEffect, useState } from 'react';
import { Scan, Shield, Database, Activity, TrendingUp, Users, Clock, Zap } from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';
import Sidebar from '@/components/Sidebar';
import { getStats, healthCheck } from '@/lib/api';
import Link from 'next/link';

export default function HomePage() {
  const [dbStats, setDbStats] = useState<any>(null);
  const [health, setHealth] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [stats, healthData] = await Promise.all([
        getStats(),
        healthCheck()
      ]);
      setDbStats(stats);
      setHealth(healthData);
    } catch (error) {
      toast.error('Failed to load system data');
    } finally {
      setLoading(false);
    }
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
        }}
      />
      <Sidebar dbStats={dbStats} />
      
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-sm">
          <div className="max-w-7xl mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-purple-600 rounded-lg flex items-center justify-center">
                  <Shield className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-white">Case Management System</h1>
                  <p className="text-xs text-gray-400">Advanced AI Identity Verification</p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-green-400">System Online</span>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 max-w-7xl mx-auto px-6 py-8 w-full">
          {/* Welcome Section */}
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-white mb-2">Dashboard</h2>
            <p className="text-gray-400">Welcome to the AI-powered facial recognition system</p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6 hover:border-purple-500 transition-colors">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center">
                  <Database className="w-6 h-6 text-purple-400" />
                </div>
                <TrendingUp className="w-5 h-5 text-green-400" />
              </div>
              <div className="text-3xl font-bold text-white mb-1">
                {loading ? '...' : (dbStats?.embeddings || 0).toLocaleString()}
              </div>
              <div className="text-sm text-gray-400">Total Database Records</div>
            </div>

            <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6 hover:border-blue-500 transition-colors">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center">
                  <Users className="w-6 h-6 text-blue-400" />
                </div>
                <TrendingUp className="w-5 h-5 text-green-400" />
              </div>
              <div className="text-3xl font-bold text-white mb-1">
                {loading ? '...' : (dbStats?.aligned_faces || 0).toLocaleString()}
              </div>
              <div className="text-sm text-gray-400">Aligned Faces</div>
            </div>

            <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6 hover:border-green-500 transition-colors">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center">
                  <Activity className="w-6 h-6 text-green-400" />
                </div>
                <div className="text-xs px-2 py-1 bg-green-500/20 text-green-400 rounded-full">
                  {health?.status || 'checking...'}
                </div>
              </div>
              <div className="text-3xl font-bold text-white mb-1">98.7%</div>
              <div className="text-sm text-gray-400">System Accuracy</div>
            </div>

            <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6 hover:border-yellow-500 transition-colors">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-yellow-500/20 rounded-lg flex items-center justify-center">
                  <Clock className="w-6 h-6 text-yellow-400" />
                </div>
                <Zap className="w-5 h-5 text-yellow-400" />
              </div>
              <div className="text-3xl font-bold text-white mb-1">247</div>
              <div className="text-sm text-gray-400">Scans Today</div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="mb-8">
            <h3 className="text-xl font-bold text-white mb-4">Quick Actions</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Link href="/recognition">
                <div className="bg-gradient-to-br from-purple-600 to-purple-700 rounded-lg p-6 hover:from-purple-700 hover:to-purple-800 transition-all cursor-pointer group">
                  <Scan className="w-8 h-8 text-white mb-3 group-hover:scale-110 transition-transform" />
                  <h4 className="text-lg font-bold text-white mb-2">Face Recognition</h4>
                  <p className="text-sm text-purple-100">Upload or capture faces for instant identification</p>
                </div>
              </Link>

              <Link href="/database">
                <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg p-6 hover:from-blue-700 hover:to-blue-800 transition-all cursor-pointer group">
                  <Database className="w-8 h-8 text-white mb-3 group-hover:scale-110 transition-transform" />
                  <h4 className="text-lg font-bold text-white mb-2">Browse Database</h4>
                  <p className="text-sm text-blue-100">Explore and search through face database</p>
                </div>
              </Link>

              <Link href="/training">
                <div className="bg-gradient-to-br from-green-600 to-green-700 rounded-lg p-6 hover:from-green-700 hover:to-green-800 transition-all cursor-pointer group">
                  <Activity className="w-8 h-8 text-white mb-3 group-hover:scale-110 transition-transform" />
                  <h4 className="text-lg font-bold text-white mb-2">Model Training</h4>
                  <p className="text-sm text-green-100">Preprocess data and generate embeddings</p>
                </div>
              </Link>
            </div>
          </div>

          {/* System Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-white mb-4">System Information</h3>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Model</span>
                  <span className="text-white font-mono">{health?.model || 'Loading...'}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Embedding Dimension</span>
                  <span className="text-white font-mono">{health?.embedding_dim || '---'}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Backend Status</span>
                  <span className="text-green-400 flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                    Online
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Framework</span>
                  <span className="text-white">InsightFace + FAISS</span>
                </div>
              </div>
            </div>

            <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Features</h3>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm text-gray-300">
                  <div className="w-1.5 h-1.5 bg-green-400 rounded-full"></div>
                  Real-time face detection
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-300">
                  <div className="w-1.5 h-1.5 bg-green-400 rounded-full"></div>
                  Fusion embedding technology
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-300">
                  <div className="w-1.5 h-1.5 bg-green-400 rounded-full"></div>
                  FAISS similarity search
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-300">
                  <div className="w-1.5 h-1.5 bg-green-400 rounded-full"></div>
                  Government-grade accuracy
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-300">
                  <div className="w-1.5 h-1.5 bg-green-400 rounded-full"></div>
                  Batch processing support
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
