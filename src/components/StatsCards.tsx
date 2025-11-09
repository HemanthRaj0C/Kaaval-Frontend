'use client';

import { Scan, Target, Database } from 'lucide-react';

interface StatsProps {
  todayScans: number;
  accuracyRate: number;
  databaseSize: string;
}

export default function StatsCards({ todayScans, accuracyRate, databaseSize }: StatsProps) {
  const stats = [
    {
      label: "Today's Scans",
      value: todayScans.toString(),
      subtext: '82% verified successfully',
      icon: Scan,
      color: 'purple',
      bgColor: 'bg-purple-500/10',
      iconColor: 'text-purple-500',
    },
    {
      label: 'Accuracy Rate',
      value: `${accuracyRate}%`,
      subtext: 'Based on 10,000+ verifications',
      icon: Target,
      color: 'purple',
      bgColor: 'bg-purple-500/10',
      iconColor: 'text-purple-500',
    },
    {
      label: 'Database Size',
      value: databaseSize,
      subtext: 'Government ID records',
      icon: Database,
      color: 'green',
      bgColor: 'bg-green-500/10',
      iconColor: 'text-green-500',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {stats.map((stat, index) => {
        const Icon = stat.icon;
        return (
          <div
            key={index}
            className="bg-gray-800/50 border border-gray-700 rounded-lg p-6 hover:border-gray-600 transition-colors"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <p className="text-sm text-gray-400 mb-2">{stat.label}</p>
                <p className="text-3xl font-bold text-white mb-1">{stat.value}</p>
                <p className="text-xs text-gray-500">{stat.subtext}</p>
              </div>
              <div className={`${stat.bgColor} p-3 rounded-lg`}>
                <Icon className={`w-6 h-6 ${stat.iconColor}`} />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
