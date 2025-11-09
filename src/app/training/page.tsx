'use client';

import { useState, useEffect } from 'react';
import { Brain, Play, CheckCircle2, XCircle, Loader2, AlertCircle, Info } from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';
import Sidebar from '@/components/Sidebar';
import { getStats, runPreprocessing, runEmbedding } from '@/lib/api';

export default function TrainingPage() {
  const [dbStats, setDbStats] = useState<any>(null);
  const [preprocessStatus, setPreprocessStatus] = useState<'idle' | 'running' | 'completed' | 'failed'>('idle');
  const [embeddingStatus, setEmbeddingStatus] = useState<'idle' | 'running' | 'completed' | 'failed'>('idle');
  const [preprocessOutput, setPreprocessOutput] = useState<string>('');
  const [embeddingOutput, setEmbeddingOutput] = useState<string>('');

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const stats = await getStats();
      setDbStats(stats);
    } catch (error) {
      toast.error('Failed to load stats');
    }
  };

  const handlePreprocess = async () => {
    setPreprocessStatus('running');
    setPreprocessOutput('');
    toast.loading('Running face detection and alignment...', { id: 'preprocess' });

    try {
      const result = await runPreprocessing();
      if (result.status === 'completed') {
        setPreprocessStatus('completed');
        setPreprocessOutput(result.output || 'Process completed successfully');
        toast.success('Preprocessing completed!', { id: 'preprocess' });
        loadStats(); // Refresh stats
      } else {
        setPreprocessStatus('failed');
        setPreprocessOutput(result.error || 'Process failed');
        toast.error('Preprocessing failed', { id: 'preprocess' });
      }
    } catch (error: any) {
      setPreprocessStatus('failed');
      setPreprocessOutput(error.message);
      toast.error('Failed to run preprocessing', { id: 'preprocess' });
    }
  };

  const handleEmbedding = async () => {
    setEmbeddingStatus('running');
    setEmbeddingOutput('');
    toast.loading('Generating embeddings...', { id: 'embedding' });

    try {
      const result = await runEmbedding();
      if (result.status === 'completed') {
        setEmbeddingStatus('completed');
        setEmbeddingOutput(result.output || 'Process completed successfully');
        toast.success('Embedding generation completed!', { id: 'embedding' });
        loadStats(); // Refresh stats
      } else {
        setEmbeddingStatus('failed');
        setEmbeddingOutput(result.error || 'Process failed');
        toast.error('Embedding generation failed', { id: 'embedding' });
      }
    } catch (error: any) {
      setEmbeddingStatus('failed');
      setEmbeddingOutput(error.message);
      toast.error('Failed to generate embeddings', { id: 'embedding' });
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'running':
        return <Loader2 className="w-5 h-5 text-blue-400 animate-spin" />;
      case 'completed':
        return <CheckCircle2 className="w-5 h-5 text-green-400" />;
      case 'failed':
        return <XCircle className="w-5 h-5 text-red-400" />;
      default:
        return <AlertCircle className="w-5 h-5 text-gray-400" />;
    }
  };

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
                <Brain className="w-6 h-6 text-green-500" />
                <h1 className="text-2xl font-bold text-white">Model Training</h1>
              </div>
              <div className="text-xs px-3 py-1 bg-green-500/20 text-green-400 rounded-full border border-green-500/30">
                Beta
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 max-w-7xl mx-auto px-6 py-8 w-full">
          {/* Info Banner */}
          <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4 mb-6 flex items-start gap-3">
            <Info className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
            <div className="text-sm text-blue-300">
              <strong>Training Pipeline:</strong> First run preprocessing to detect and align faces from raw images, 
              then generate embeddings for the FAISS index. Both processes may take several minutes depending on dataset size.
            </div>
          </div>

          {/* Stats */}
          {dbStats && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4">
                <div className="text-sm text-gray-400 mb-1">Raw Images</div>
                <div className="text-2xl font-bold text-yellow-400">{dbStats.raw_images.toLocaleString()}</div>
              </div>
              <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4">
                <div className="text-sm text-gray-400 mb-1">Aligned Faces</div>
                <div className="text-2xl font-bold text-blue-400">{dbStats.aligned_faces.toLocaleString()}</div>
              </div>
              <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4">
                <div className="text-sm text-gray-400 mb-1">Embeddings</div>
                <div className="text-2xl font-bold text-green-400">{dbStats.embeddings.toLocaleString()}</div>
              </div>
            </div>
          )}

          {/* Training Steps */}
          <div className="space-y-4">
            {/* Step 1: Preprocessing */}
            <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center text-lg font-bold text-purple-400">
                    1
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white">Face Detection & Alignment</h3>
                    <p className="text-sm text-gray-400">Detect faces in raw images and align them to 112x112</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {getStatusIcon(preprocessStatus)}
                  <button
                    onClick={handlePreprocess}
                    disabled={preprocessStatus === 'running'}
                    className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Play className="w-4 h-4" />
                    {preprocessStatus === 'running' ? 'Running...' : 'Run Preprocessing'}
                  </button>
                </div>
              </div>

              {preprocessOutput && (
                <div className="mt-4 bg-gray-900/50 border border-gray-700 rounded-lg p-4">
                  <div className="text-xs font-mono text-gray-300 whitespace-pre-wrap max-h-40 overflow-y-auto">
                    {preprocessOutput}
                  </div>
                </div>
              )}

              <div className="mt-4 text-xs text-gray-500">
                <strong>Script:</strong> backend/src/scripts/preprocess.py
              </div>
            </div>

            {/* Step 2: Embedding Generation */}
            <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center text-lg font-bold text-green-400">
                    2
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white">Generate Embeddings</h3>
                    <p className="text-sm text-gray-400">Convert aligned faces to 512-dim embeddings</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {getStatusIcon(embeddingStatus)}
                  <button
                    onClick={handleEmbedding}
                    disabled={embeddingStatus === 'running'}
                    className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Play className="w-4 h-4" />
                    {embeddingStatus === 'running' ? 'Running...' : 'Generate Embeddings'}
                  </button>
                </div>
              </div>

              {embeddingOutput && (
                <div className="mt-4 bg-gray-900/50 border border-gray-700 rounded-lg p-4">
                  <div className="text-xs font-mono text-gray-300 whitespace-pre-wrap max-h-40 overflow-y-auto">
                    {embeddingOutput}
                  </div>
                </div>
              )}

              <div className="mt-4 text-xs text-gray-500">
                <strong>Script:</strong> backend/src/scripts/batchEmbed.py
              </div>
            </div>
          </div>

          {/* Pipeline Info */}
          <div className="mt-6 bg-gray-800/50 border border-gray-700 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Training Pipeline</h3>
            <div className="space-y-3 text-sm text-gray-300">
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 bg-yellow-500/20 rounded flex items-center justify-center shrink-0 mt-0.5">
                  <span className="text-yellow-400 text-xs">→</span>
                </div>
                <div>
                  <strong className="text-white">Raw Images</strong> → Located in <code className="text-purple-400">backend/data/raw/</code>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 bg-purple-500/20 rounded flex items-center justify-center shrink-0 mt-0.5">
                  <span className="text-purple-400 text-xs">1</span>
                </div>
                <div>
                  <strong className="text-white">Face Detection</strong> → DetectFaces using InsightFace buffalo_l model
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 bg-purple-500/20 rounded flex items-center justify-center shrink-0 mt-0.5">
                  <span className="text-purple-400 text-xs">2</span>
                </div>
                <div>
                  <strong className="text-white">Alignment</strong> → Align faces to 112x112 using 5 keypoints → Saved to <code className="text-blue-400">backend/data/aligned/</code>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 bg-green-500/20 rounded flex items-center justify-center shrink-0 mt-0.5">
                  <span className="text-green-400 text-xs">3</span>
                </div>
                <div>
                  <strong className="text-white">Embedding</strong> → Generate 512-dim fusion embeddings → Saved to <code className="text-green-400">backend/data/embeddings/</code>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 bg-blue-500/20 rounded flex items-center justify-center shrink-0 mt-0.5">
                  <span className="text-blue-400 text-xs">✓</span>
                </div>
                <div>
                  <strong className="text-white">FAISS Index</strong> → Built dynamically during face matching for similarity search
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
