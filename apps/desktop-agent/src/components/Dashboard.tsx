'use client';

import { useState } from 'react';
import { Smartphone, Monitor, Tablet, Globe, Plus, Trash2, RefreshCw, Copy, Check } from 'lucide-react';
import toast from 'react-hot-toast';

interface Port {
  id: string;
  name: string;
  localPort: number;
  remotePort: number;
  protocol: string;
  isActive: boolean;
}

interface DashboardProps {}

const mockPorts: Port[] = [
  { id: '1', name: 'Next.js Dev', localPort: 3000, remotePort: 3000, protocol: 'http', isActive: true },
  { id: '2', name: 'API Server', localPort: 4000, remotePort: 4000, protocol: 'http', isActive: true },
  { id: '3', name: 'Database', localPort: 5432, remotePort: 5432, protocol: 'tcp', isActive: false },
];

export function Dashboard({}: DashboardProps) {
  const [ports, setPorts] = useState<Port[]>(mockPorts);
  const [showAddForm, setShowAddForm] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = (port: number) => {
    navigator.clipboard.writeText(`http://localhost:${port}`);
    setCopiedId(String(port));
    toast.success('Copied to clipboard');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDelete = (id: string) => {
    setPorts(ports.filter(p => p.id !== id));
    toast.success('Port removed');
  };

  const togglePort = (id: string) => {
    setPorts(ports.map(p => 
      p.id === id ? { ...p, isActive: !p.isActive } : p
    ));
  };

  return (
    <div className="space-y-6">
      {/* Connected Devices */}
      <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700 p-4">
        <h3 className="text-lg font-semibold text-white mb-4">Connected Devices</h3>
        
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 bg-gray-700/30 rounded-lg">
            <div className="flex items-center gap-3">
              <Monitor className="w-5 h-5 text-blue-400" />
              <div>
                <p className="text-sm font-medium text-white">MacBook Pro</p>
                <p className="text-xs text-gray-400">This device</p>
              </div>
            </div>
            <span className="text-xs text-green-400">Online</span>
          </div>

          <div className="flex items-center justify-between p-3 bg-gray-700/30 rounded-lg">
            <div className="flex items-center gap-3">
              <Smartphone className="w-5 h-5 text-purple-400" />
              <div>
                <p className="text-sm font-medium text-white">iPhone 15 Pro</p>
                <p className="text-xs text-gray-400">Mobile</p>
              </div>
            </div>
            <span className="text-xs text-green-400">Online</span>
          </div>
        </div>
      </div>

      {/* Port Forwards */}
      <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700 p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white">Port Forwards</h3>
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
          >
            <Plus className="w-5 h-5 text-gray-400 hover:text-white" />
          </button>
        </div>

        {/* Add Form */}
        {showAddForm && (
          <div className="mb-4 p-3 bg-gray-700/30 rounded-lg space-y-3">
            <input
              type="text"
              placeholder="Name"
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm"
            />
            <div className="flex gap-2">
              <input
                type="number"
                placeholder="Local Port"
                className="flex-1 px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm"
              />
              <input
                type="number"
                placeholder="Remote Port"
                className="flex-1 px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm"
              />
            </div>
            <button className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg">
              Add Port
            </button>
          </div>
        )}

        {/* Port List */}
        <div className="space-y-2">
          {ports.map((port) => (
            <div
              key={port.id}
              className="flex items-center justify-between p-3 bg-gray-700/30 rounded-lg group"
            >
              <div className="flex items-center gap-3">
                <Globe className={`w-4 h-4 ${port.isActive ? 'text-green-400' : 'text-gray-500'}`} />
                <div>
                  <p className="text-sm font-medium text-white">{port.name}</p>
                  <p className="text-xs text-gray-400">
                    :{port.localPort} → :{port.remotePort} ({port.protocol})
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => handleCopy(port.remotePort)}
                  className="p-1.5 hover:bg-gray-600 rounded"
                >
                  {copiedId === String(port.remotePort) ? (
                    <Check className="w-4 h-4 text-green-400" />
                  ) : (
                    <Copy className="w-4 h-4 text-gray-400" />
                  )}
                </button>
                <button
                  onClick={() => togglePort(port.id)}
                  className="p-1.5 hover:bg-gray-600 rounded"
                >
                  <RefreshCw className={`w-4 h-4 ${port.isActive ? 'text-blue-400' : 'text-gray-400'}`} />
                </button>
                <button
                  onClick={() => handleDelete(port.id)}
                  className="p-1.5 hover:bg-gray-600 rounded"
                >
                  <Trash2 className="w-4 h-4 text-red-400" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700 p-4">
        <h3 className="text-lg font-semibold text-white mb-4">Quick Actions</h3>
        
        <div className="grid grid-cols-2 gap-2">
          <button className="flex items-center justify-center gap-2 p-3 bg-gray-700/30 hover:bg-gray-700 rounded-lg transition-colors">
            <RefreshCw className="w-4 h-4 text-blue-400" />
            <span className="text-sm text-gray-300">Restart</span>
          </button>
          
          <button className="flex items-center justify-center gap-2 p-3 bg-gray-700/30 hover:bg-gray-700 rounded-lg transition-colors">
            <Monitor className="w-4 h-4 text-purple-400" />
            <span className="text-sm text-gray-300">Settings</span>
          </button>
        </div>
      </div>
    </div>
  );
}
