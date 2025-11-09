'use client';

import { useState, useEffect } from 'react';
import { Database, Search, RefreshCw, FileText, Download } from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';
import Sidebar from '@/components/Sidebar';
import { getDatabaseFiles, getStats } from '@/lib/api';

export default function DatabasePage() {
  const [files, setFiles] = useState<string[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [dbStats, setDbStats] = useState<any>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [filesData, statsData] = await Promise.all([
        getDatabaseFiles(100),
        getStats()
      ]);
      setFiles(filesData.files);
      setTotal(filesData.total);
      setDbStats(statsData);
      toast.success('Database loaded successfully');
    } catch (error) {
      toast.error('Failed to load database');
    } finally {
      setLoading(false);
    }
  };

  const filteredFiles = files.filter(file => 
    file.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-gray-900 via-gray-900 to-gray-800">
      <Toaster position="top-right" />
      <Sidebar dbStats={dbStats} />
      
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-sm">
          <div className="max-w-7xl mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Database className="w-6 h-6 text-purple-500" />
                <h1 className="text-2xl font-bold text-white">Database Browser</h1>
              </div>
              <button
                onClick={loadData}
                disabled={loading}
                className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 max-w-7xl mx-auto px-6 py-8 w-full">
          {/* Stats */}
          {dbStats && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4">
                <div className="text-sm text-gray-400 mb-1">Total Records</div>
                <div className="text-2xl font-bold text-white">{dbStats.embeddings.toLocaleString()}</div>
              </div>
              <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4">
                <div className="text-sm text-gray-400 mb-1">Aligned Faces</div>
                <div className="text-2xl font-bold text-blue-400">{dbStats.aligned_faces.toLocaleString()}</div>
              </div>
              <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4">
                <div className="text-sm text-gray-400 mb-1">Raw Images</div>
                <div className="text-2xl font-bold text-yellow-400">{dbStats.raw_images.toLocaleString()}</div>
              </div>
              <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4">
                <div className="text-sm text-gray-400 mb-1">Embedding Dim</div>
                <div className="text-2xl font-bold text-green-400">512</div>
              </div>
            </div>
          )}

          {/* Search */}
          <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4 mb-6">
            <div className="flex items-center gap-3">
              <Search className="w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search by ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="flex-1 bg-transparent text-white placeholder-gray-500 outline-none"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="text-gray-400 hover:text-white text-sm"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* File List */}
          <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white">
                Database Records ({filteredFiles.length} of {total})
              </h3>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-12">
                <RefreshCw className="w-8 h-8 text-purple-500 animate-spin" />
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3 max-h-[600px] overflow-y-auto">
                {filteredFiles.map((file) => (
                  <div
                    key={file}
                    className="bg-gray-900/50 border border-gray-700 rounded-lg p-3 hover:border-purple-500 transition-colors"
                  >
                    <FileText className="w-8 h-8 text-purple-400 mb-2" />
                    <div className="text-xs text-gray-400 truncate" title={file}>
                      {file}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
