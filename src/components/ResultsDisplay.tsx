'use client';

import { CheckCircle2, AlertCircle, User } from 'lucide-react';
import { MatchResult } from '@/types';

interface ResultsDisplayProps {
  matches: MatchResult[] | null;
  error: string | null;
}

export default function ResultsDisplay({ matches, error }: ResultsDisplayProps) {
  if (error) {
    return (
      <div className="bg-red-500/10 border border-red-500/50 rounded-lg p-6">
        <div className="flex items-center gap-3">
          <AlertCircle className="w-6 h-6 text-red-500 flex-shrink-0" />
          <div>
            <h3 className="text-lg font-semibold text-red-400">Recognition Failed</h3>
            <p className="text-sm text-gray-400 mt-1">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  if (!matches || matches.length === 0) {
    return null;
  }

  const topMatch = matches[0];
  const isHighConfidence = topMatch.similarity >= 0.85;

  return (
    <div className="space-y-4">
      {/* Top Match Highlight */}
      <div
        className={`
        border rounded-lg p-6
        ${isHighConfidence 
          ? 'bg-green-500/10 border-green-500/50' 
          : 'bg-yellow-500/10 border-yellow-500/50'
        }
      `}
      >
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle2
                className={`w-5 h-5 ${isHighConfidence ? 'text-green-500' : 'text-yellow-500'}`}
              />
              <h3 className="text-lg font-semibold text-white">
                {isHighConfidence ? 'Match Found' : 'Possible Match'}
              </h3>
            </div>
            <p className="text-2xl font-bold text-white mb-1">
              {topMatch.filename.replace('.jpg', '')}
            </p>
            <p className="text-sm text-gray-400">
              Similarity: {(topMatch.similarity * 100).toFixed(2)}%
            </p>
          </div>
          <div
            className={`
            text-3xl font-bold px-4 py-2 rounded-lg
            ${isHighConfidence ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}
          `}
          >
            {(topMatch.similarity * 100).toFixed(1)}%
          </div>
        </div>
      </div>

      {/* All Results */}
      <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6">
        <h4 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">
          Recent Face Recognition Results
        </h4>
        <div className="space-y-3">
          {matches.slice(0, 5).map((match, index) => (
            <div
              key={index}
              className="flex items-center justify-between p-3 bg-gray-900/50 rounded-lg hover:bg-gray-900 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-purple-500/20 rounded-full flex items-center justify-center">
                  <User className="w-5 h-5 text-purple-400" />
                </div>
                <div>
                  <p className="font-medium text-white">
                    {match.filename.replace('.jpg', '')}
                  </p>
                  <p className="text-xs text-gray-500">
                    ID: {match.filename.replace('.jpg', '')}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-sm font-semibold text-green-400">
                    {(match.similarity * 100).toFixed(2)}%
                  </p>
                  <p className="text-xs text-gray-500">
                    {index === 0 ? 'Top match' : `Rank #${index + 1}`}
                  </p>
                </div>
                {/* Similarity bar */}
                <div className="w-24 h-2 bg-gray-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-green-500 to-green-400 transition-all"
                    style={{ width: `${match.similarity * 100}%` }}
                  ></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
