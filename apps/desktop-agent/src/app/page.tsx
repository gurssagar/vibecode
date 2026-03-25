'use client';

import dynamic from 'next/dynamic';

// Dynamically import Terminal to avoid SSR issues with xterm.js
const Terminal = dynamic(() => import('@/components/Terminal').then(mod => mod.Terminal), {
  ssr: false,
  loading: () => <div className="h-[500px] bg-gray-900 rounded-xl border border-gray-700 flex items-center justify-center text-gray-400">Loading terminal...</div>,
});

import { useState } from 'react';
import { Dashboard } from '@/components/Dashboard';
import { ConnectionStatus } from '@/components/ConnectionStatus';
import { useAgentStore } from '@/store/agentStore';

export default function Home() {
  const [isConnected, setIsConnected] = useState(false);
  const { deviceId, setDeviceId, serverUrl, setServerUrl } = useAgentStore();

  const handleConnect = async () => {
    if (!deviceId || !serverUrl) {
      alert('Please enter device ID and server URL');
      return;
    }
    setIsConnected(true);
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      {/* Header */}
      <header className="border-b border-gray-700 bg-gray-900/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xl">D</span>
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">DevLink</h1>
              <p className="text-xs text-gray-400">Desktop Agent</p>
            </div>
          </div>
          <ConnectionStatus isConnected={isConnected} />
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {!isConnected ? (
          /* Connection Setup */
          <div className="max-w-md mx-auto mt-20">
            <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700 p-8">
              <h2 className="text-2xl font-bold text-white mb-6">Connect to Server</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Server URL
                  </label>
                  <input
                    type="text"
                    value={serverUrl}
                    onChange={(e) => setServerUrl(e.target.value)}
                    placeholder="wss://relay.example.com"
                    className="w-full px-4 py-3 bg-gray-700/50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Device ID
                  </label>
                  <input
                    type="text"
                    value={deviceId}
                    onChange={(e) => setDeviceId(e.target.value)}
                    placeholder="Enter your device ID"
                    className="w-full px-4 py-3 bg-gray-700/50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <button
                  onClick={handleConnect}
                  className="w-full py-3 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold rounded-lg transition-all"
                >
                  Connect
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* Main Dashboard */
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Terminal Section */}
            <div className="lg:col-span-2">
              <Terminal />
            </div>

            {/* Sidebar */}
            <div>
              <Dashboard />
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
