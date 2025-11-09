'use client';

import { useState, useEffect } from 'react';
import { Settings as SettingsIcon, Trash2, Download, Upload, Moon, Sun, Bell, Shield, Database, RefreshCw } from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';
import Sidebar from '@/components/Sidebar';
import { getStats } from '@/lib/api';

export default function SettingsPage() {
  const [dbStats, setDbStats] = useState<any>(null);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [notifications, setNotifications] = useState(true);
  const [autoSave, setAutoSave] = useState(true);

  useEffect(() => {
    loadStats();
    loadSettings();
  }, []);

  const loadStats = async () => {
    try {
      const stats = await getStats();
      setDbStats(stats);
    } catch (error) {
      toast.error('Failed to load stats');
    }
  };

  const loadSettings = () => {
    const savedTheme = localStorage.getItem('theme') as 'dark' | 'light' || 'dark';
    const savedNotifications = localStorage.getItem('notifications') !== 'false';
    const savedAutoSave = localStorage.getItem('autoSave') !== 'false';
    
    setTheme(savedTheme);
    setNotifications(savedNotifications);
    setAutoSave(savedAutoSave);
  };

  const handleClearBrowserData = () => {
    if (confirm('Are you sure you want to clear all browser data? This will remove scan history and cached data.')) {
      localStorage.clear();
      sessionStorage.clear();
      toast.success('Browser data cleared successfully!');
      setTimeout(() => window.location.reload(), 1000);
    }
  };

  const handleClearScanHistory = () => {
    if (confirm('Are you sure you want to clear scan history?')) {
      localStorage.removeItem('scanHistory');
      toast.success('Scan history cleared!');
    }
  };

  const handleExportSettings = () => {
    const settings = {
      theme,
      notifications,
      autoSave,
      scanHistory: localStorage.getItem('scanHistory'),
      exportedAt: new Date().toISOString(),
    };

    const blob = new Blob([JSON.stringify(settings, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `settings-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Settings exported successfully!');
  };

  const handleImportSettings = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const settings = JSON.parse(e.target?.result as string);
        
        if (settings.theme) {
          setTheme(settings.theme);
          localStorage.setItem('theme', settings.theme);
        }
        if (settings.notifications !== undefined) {
          setNotifications(settings.notifications);
          localStorage.setItem('notifications', settings.notifications);
        }
        if (settings.autoSave !== undefined) {
          setAutoSave(settings.autoSave);
          localStorage.setItem('autoSave', settings.autoSave);
        }
        if (settings.scanHistory) {
          localStorage.setItem('scanHistory', settings.scanHistory);
        }

        toast.success('Settings imported successfully!');
        setTimeout(() => window.location.reload(), 1000);
      } catch (error) {
        toast.error('Failed to import settings. Invalid file format.');
      }
    };
    reader.readAsText(file);
  };

  const handleThemeChange = (newTheme: 'dark' | 'light') => {
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
    toast.success(`Theme changed to ${newTheme} mode`);
  };

  const handleNotificationsToggle = () => {
    const newValue = !notifications;
    setNotifications(newValue);
    localStorage.setItem('notifications', String(newValue));
    toast.success(`Notifications ${newValue ? 'enabled' : 'disabled'}`);
  };

  const handleAutoSaveToggle = () => {
    const newValue = !autoSave;
    setAutoSave(newValue);
    localStorage.setItem('autoSave', String(newValue));
    toast.success(`Auto-save ${newValue ? 'enabled' : 'disabled'}`);
  };

  const handleClearCache = () => {
    if ('caches' in window) {
      caches.keys().then((names) => {
        names.forEach((name) => {
          caches.delete(name);
        });
      });
      toast.success('Cache cleared successfully!');
    } else {
      toast.error('Cache API not supported');
    }
  };

  const getStorageUsage = () => {
    let total = 0;
    for (const key in localStorage) {
      if (localStorage.hasOwnProperty(key)) {
        total += localStorage[key].length + key.length;
      }
    }
    return (total / 1024).toFixed(2); // Convert to KB
  };

  return (
    <div className="flex min-h-screen bg-linear-to-br from-gray-900 via-gray-900 to-gray-800">
      <Toaster position="top-right" />
      <Sidebar dbStats={dbStats} />
      
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-sm">
          <div className="max-w-7xl mx-auto px-6 py-4">
            <div className="flex items-center gap-3">
              <SettingsIcon className="w-6 h-6 text-gray-400" />
              <h1 className="text-2xl font-bold text-white">Settings</h1>
            </div>
          </div>
        </header>

        <main className="flex-1 max-w-7xl mx-auto px-6 py-8 w-full">
          {/* Appearance Settings */}
          <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6 mb-6">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              {theme === 'dark' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
              Appearance
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white font-medium">Theme</p>
                  <p className="text-sm text-gray-400">Choose your preferred theme</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleThemeChange('dark')}
                    className={`px-4 py-2 rounded-lg flex items-center gap-2 transition-colors ${
                      theme === 'dark'
                        ? 'bg-purple-600 text-white'
                        : 'bg-gray-700 text-gray-400 hover:bg-gray-600'
                    }`}
                  >
                    <Moon className="w-4 h-4" />
                    Dark
                  </button>
                  <button
                    onClick={() => handleThemeChange('light')}
                    className={`px-4 py-2 rounded-lg flex items-center gap-2 transition-colors ${
                      theme === 'light'
                        ? 'bg-purple-600 text-white'
                        : 'bg-gray-700 text-gray-400 hover:bg-gray-600'
                    }`}
                  >
                    <Sun className="w-4 h-4" />
                    Light
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Notifications Settings */}
          <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6 mb-6">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <Bell className="w-5 h-5" />
              Notifications
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white font-medium">Enable Notifications</p>
                  <p className="text-sm text-gray-400">Receive toast notifications for actions</p>
                </div>
                <button
                  onClick={handleNotificationsToggle}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    notifications ? 'bg-green-600' : 'bg-gray-700'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      notifications ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white font-medium">Auto-save Results</p>
                  <p className="text-sm text-gray-400">Automatically save scan results to history</p>
                </div>
                <button
                  onClick={handleAutoSaveToggle}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    autoSave ? 'bg-green-600' : 'bg-gray-700'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      autoSave ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>

          {/* Data Management */}
          <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6 mb-6">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <Database className="w-5 h-5" />
              Data Management
            </h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-gray-900/50 rounded-lg">
                <div>
                  <p className="text-white font-medium">Local Storage Usage</p>
                  <p className="text-sm text-gray-400">{getStorageUsage()} KB used</p>
                </div>
              </div>

              <button
                onClick={handleClearScanHistory}
                className="w-full flex items-center justify-between p-4 bg-orange-500/10 hover:bg-orange-500/20 border border-orange-500/30 rounded-lg transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <Trash2 className="w-5 h-5 text-orange-400" />
                  <div className="text-left">
                    <p className="text-white font-medium">Clear Scan History</p>
                    <p className="text-sm text-gray-400">Remove all saved scan results</p>
                  </div>
                </div>
                <span className="text-orange-400 group-hover:translate-x-1 transition-transform">→</span>
              </button>

              <button
                onClick={handleClearCache}
                className="w-full flex items-center justify-between p-4 bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/30 rounded-lg transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <RefreshCw className="w-5 h-5 text-blue-400" />
                  <div className="text-left">
                    <p className="text-white font-medium">Clear Cache</p>
                    <p className="text-sm text-gray-400">Remove cached application data</p>
                  </div>
                </div>
                <span className="text-blue-400 group-hover:translate-x-1 transition-transform">→</span>
              </button>

              <button
                onClick={handleClearBrowserData}
                className="w-full flex items-center justify-between p-4 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 rounded-lg transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <Trash2 className="w-5 h-5 text-red-400" />
                  <div className="text-left">
                    <p className="text-white font-medium">Clear All Browser Data</p>
                    <p className="text-sm text-gray-400">Remove all settings, history, and cached data</p>
                  </div>
                </div>
                <span className="text-red-400 group-hover:translate-x-1 transition-transform">→</span>
              </button>
            </div>
          </div>

          {/* Backup & Restore */}
          <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6 mb-6">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <Shield className="w-5 h-5" />
              Backup & Restore
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <button
                onClick={handleExportSettings}
                className="flex items-center justify-center gap-2 p-4 bg-green-500/10 hover:bg-green-500/20 border border-green-500/30 rounded-lg transition-colors text-green-400"
              >
                <Download className="w-5 h-5" />
                <span className="font-medium">Export Settings</span>
              </button>

              <label className="flex items-center justify-center gap-2 p-4 bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/30 rounded-lg transition-colors text-blue-400 cursor-pointer">
                <Upload className="w-5 h-5" />
                <span className="font-medium">Import Settings</span>
                <input
                  type="file"
                  accept=".json"
                  onChange={handleImportSettings}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {/* About */}
          <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-white mb-4">About</h3>
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between p-2">
                <span className="text-gray-400">Application</span>
                <span className="text-white font-medium">Facial Recognition System</span>
              </div>
              <div className="flex items-center justify-between p-2">
                <span className="text-gray-400">Version</span>
                <span className="text-white font-medium">1.0.0</span>
              </div>
              <div className="flex items-center justify-between p-2">
                <span className="text-gray-400">Framework</span>
                <span className="text-white font-medium">Next.js 16 + FastAPI</span>
              </div>
              <div className="flex items-center justify-between p-2">
                <span className="text-gray-400">Model</span>
                <span className="text-white font-medium">InsightFace (buffalo_l)</span>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
