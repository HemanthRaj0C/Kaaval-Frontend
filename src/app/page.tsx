'use client';

import { useState, useEffect } from 'react';
import { Scan, Shield, Zap } from 'lucide-react';
import FileUpload from '@/components/FileUpload';
import StatsCards from '@/components/StatsCards';
import ResultsDisplay from '@/components/ResultsDisplay';
import { matchFace } from '@/lib/api';
import { MatchResult } from '@/types';

export default function Home() {
  const [isLoading, setIsLoading] = useState(false);
  const [matches, setMatches] = useState<MatchResult[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [todayScans, setTodayScans] = useState(247);

  const handleFileSelect = async (file: File) => {
    setIsLoading(true);
    setError(null);
    setMatches(null);

    try {
      const result = await matchFace(file);
      
      if (result.error) {
        setError(result.error);
      } else if (result.matches) {
        setMatches(result.matches);
        // Increment scan count
        setTodayScans(prev => prev + 1);
      }
    } catch (err) {
      setError('Failed to connect to the facial recognition server. Make sure the backend is running.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-900 to-gray-800">
      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-purple-600 rounded-lg flex items-center justify-center">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">AI Facial Recognition</h1>
                <p className="text-xs text-gray-400">Advanced Identity Verification System</p>
              </div>
            </div>
            <div className="flex items-center gap-6 text-sm">
              <div className="flex items-center gap-2 text-gray-400">
                <Shield className="w-4 h-4" />
                <span>Government Grade</span>
              </div>
              <div className="flex items-center gap-2 text-gray-400">
                <Zap className="w-4 h-4" />
                <span>Real-time Processing</span>
              </div>
              <div className="flex items-center gap-2 text-green-500">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span>98.5% Accuracy</span>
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

        {/* Stats */}
        <div className="mb-8">
          <StatsCards
            todayScans={todayScans}
            accuracyRate={98.7}
            databaseSize="2.4M"
          />
        </div>

        {/* Upload Section */}
        <div className="bg-gray-800/30 border border-gray-700 rounded-lg p-8 mb-6">
          <div className="flex items-center gap-2 mb-6">
            <div className="w-8 h-8 bg-purple-500/20 rounded-lg flex items-center justify-center">
              <Scan className="w-5 h-5 text-purple-400" />
            </div>
            <h3 className="text-xl font-semibold text-white">Face Capture & Recognition</h3>
          </div>
          <p className="text-sm text-gray-400 mb-6">
            Upload an image or use live camera to capture and analyze facial features
          </p>
          <FileUpload onFileSelect={handleFileSelect} isLoading={isLoading} />
        </div>

        {/* Results */}
        {(matches || error) && (
          <div className="mb-6">
            <ResultsDisplay matches={matches} error={error} />
          </div>
        )}

        {/* Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
          <div className="bg-gray-800/30 border border-gray-700 rounded-lg p-6">
            <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center mb-4">
              <Shield className="w-6 h-6 text-purple-400" />
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">Government Grade</h3>
            <p className="text-sm text-gray-400">
              Enterprise-level security and accuracy for critical identity verification
            </p>
          </div>
          <div className="bg-gray-800/30 border border-gray-700 rounded-lg p-6">
            <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center mb-4">
              <Target className="w-6 h-6 text-green-400" />
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">98.5% Accuracy</h3>
            <p className="text-sm text-gray-400">
              State-of-the-art AI models trained on millions of verified identities
            </p>
          </div>
          <div className="bg-gray-800/30 border border-gray-700 rounded-lg p-6">
            <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center mb-4">
              <Zap className="w-6 h-6 text-blue-400" />
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">Real-time Processing</h3>
            <p className="text-sm text-gray-400">
              Lightning-fast facial analysis and database matching in milliseconds
            </p>
          </div>
        </div>
      </main>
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
