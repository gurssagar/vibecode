'use client';

import { Smartphone, Monitor, Tablet, Globe, Plus, Trash2 } from 'lucide-react';

interface ConnectionStatusProps {
  isConnected: boolean;
}

export function ConnectionStatus({ isConnected }: ConnectionStatusProps) {
  return (
    <div className="flex items-center gap-2">
      <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
      <span className="text-sm text-gray-300">
        {isConnected ? 'Connected' : 'Disconnected'}
      </span>
    </div>
  );
}
