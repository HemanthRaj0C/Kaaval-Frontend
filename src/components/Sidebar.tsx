'use client';

import { 
  Home, 
  Scan, 
  Database, 
  FileText, 
  Settings, 
  Brain,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Activity,
  AlertCircle
} from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import Link from 'next/link';

interface SidebarProps {
  dbStats?: {
    embeddings: number;
    aligned_faces: number;
    raw_images: number;
  };
}

export default function Sidebar({ dbStats }: SidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const pathname = usePathname();

  const menuItems = [
    { icon: Home, label: 'Dashboard', href: '/', badge: null },
    { icon: Scan, label: 'Facial Recognition', href: '/recognition', badge: 'AI' },
    { icon: Database, label: 'Database Browser', href: '/database', badge: dbStats?.embeddings || 0 },
    { icon: Brain, label: 'Model Training', href: '/training', badge: 'Beta' },
    { icon: FileText, label: 'Reports & Logs', href: '/reports', badge: null },
    { icon: Activity, label: 'System Monitor', href: '/monitor', badge: null },
    { icon: Settings, label: 'Settings', href: '/settings', badge: null },
  ];

  return (
    <>
      <aside
        className={`
          fixed left-0 top-0 h-screen bg-gray-900 border-r border-gray-800 
          transition-all duration-300 z-40
          ${isCollapsed ? 'w-16' : 'w-64'}
        `}
      >
        {/* Header */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-gray-800">
          {!isCollapsed && (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center">
                <Scan className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold text-white text-sm">Case Management</span>
            </div>
          )}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-1.5 hover:bg-gray-800 rounded-lg transition-colors text-gray-400 hover:text-white"
          >
            {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Menu Items */}
        <nav className="p-3 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`
                  flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors
                  ${isActive 
                    ? 'bg-purple-600 text-white' 
                    : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                  }
                  ${isCollapsed ? 'justify-center' : ''}
                `}
                title={isCollapsed ? item.label : undefined}
              >
                <Icon className="w-5 h-5 shrink-0" />
                {!isCollapsed && (
                  <>
                    <span className="flex-1 text-sm font-medium">{item.label}</span>
                    {item.badge && (
                      <span className={`
                        text-xs px-2 py-0.5 rounded-full font-medium
                        ${isActive 
                          ? 'bg-purple-700 text-white' 
                          : 'bg-gray-800 text-gray-400'
                        }
                      `}>
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
              </Link>
            );
          })}
        </nav>

        {/* System Status */}
        {!isCollapsed && dbStats && (
          <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-800 bg-gray-900/50">
            <div className="text-xs text-gray-500 mb-2">System Status</div>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-400">Database</span>
                <span className="text-green-400 flex items-center gap-1">
                  <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"></div>
                  {dbStats.embeddings.toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-400">Aligned</span>
                <span className="text-blue-400">{dbStats.aligned_faces.toLocaleString()}</span>
              </div>
            </div>
          </div>
        )}

        {/* Collapsed Status Indicator */}
        {isCollapsed && dbStats && (
          <div className="absolute bottom-4 left-0 right-0 flex justify-center">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
          </div>
        )}
      </aside>

      {/* Spacer to prevent content overlap */}
      <div className={`${isCollapsed ? 'w-16' : 'w-64'} shrink-0 transition-all duration-300`} />
    </>
  );
}
