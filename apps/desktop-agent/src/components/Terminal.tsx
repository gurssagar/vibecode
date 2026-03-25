'use client';

import { Terminal as XTerminal } from '@xterm/xterm';
import { FitAddon } from '@xterm/addon-fit';
import { WebLinksAddon } from '@xterm/addon-web-links';
import { useEffect, useRef, useState } from 'react';
import { useAgentStore } from '@/store/agentStore';
import { TerminalIcon, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

interface TerminalProps {
  sessionId?: string;
}

export function Terminal({ sessionId }: TerminalProps) {
  const terminalRef = useRef<HTMLDivElement>(null);
  const xtermRef = useRef<XTerminal | null>(null);
  const fitAddonRef = useRef<FitAddon | null>(null);
  const [isReady, setIsReady] = useState(false);
  const { serverUrl, deviceId } = useAgentStore();

  useEffect(() => {
    if (!terminalRef.current || xtermRef.current) return;

    // Create terminal
    const xterm = new XTerminal({
      cursorBlink: true,
      fontSize: 14,
      fontFamily: '"Fira Code", "JetBrains Mono", monospace',
      theme: {
        background: '#1a1b26',
        foreground: '#a9b1d6',
        cursor: '#c0caf5',
        selectionBackground: '#33467c',
        black: '#15161e',
        red: '#f7768e',
        green: '#9ece6a',
        yellow: '#e0af68',
        blue: '#7aa2f7',
        magenta: '#bb9af7',
        cyan: '#7dcfff',
        white: '#a9b1d6',
        brightBlack: '#414868',
        brightRed: '#f7768e',
        brightGreen: '#9ece6a',
        brightYellow: '#e0af68',
        brightBlue: '#7aa2f7',
        brightMagenta: '#bb9af7',
        brightCyan: '#7dcfff',
        brightWhite: '#c0caf5',
      },
    });

    const fitAddon = new FitAddon();
    const webLinksAddon = new WebLinksAddon();

    xterm.loadAddon(fitAddon);
    xterm.loadAddon(webLinksAddon);

    xterm.open(terminalRef.current);
    fitAddon.fit();

    xtermRef.current = xterm;
    fitAddonRef.current = fitAddon;

    // Handle resize
    const handleResize = () => {
      fitAddon.fit();
    };

    window.addEventListener('resize', handleResize);

    // Connect to WebSocket
    if (serverUrl && deviceId) {
      connectTerminal(xterm);
    }

    setIsReady(true);

    return () => {
      window.removeEventListener('resize', handleResize);
      xterm.dispose();
      xtermRef.current = null;
    };
  }, [serverUrl, deviceId]);

  const connectTerminal = (xterm: XTerminal) => {
    const wsUrl = `${serverUrl}/ws?deviceId=${deviceId}&type=agent`;
    
    try {
      const ws = new WebSocket(wsUrl);

      ws.onopen = () => {
        console.log('Terminal WebSocket connected');
        xterm.writeln('\x1b[32m✓ Connected to DevLink\x1b[0m');
        xterm.writeln('');
        
        // Request terminal session
        ws.send(JSON.stringify({
          type: 'terminal:create',
          payload: {
            sessionId: sessionId || 'default',
            shell: 'bash',
          },
        }));
      };

      ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          
          if (message.type === 'terminal:output') {
            xterm.write(message.payload.data);
          } else if (message.type === 'connected') {
            toast.success('Terminal connected');
          }
        } catch (e) {
          xterm.write(event.data);
        }
      };

      ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        xterm.writeln('\x1b[31m✗ Connection error\x1b[0m');
      };

      ws.onclose = () => {
        xterm.writeln('\x1b[33m⚠ Disconnected\x1b[0m');
      };

      // Send terminal input
      xterm.onData((data) => {
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({
            type: 'terminal:input',
            payload: {
              sessionId: sessionId || 'default',
              data,
            },
          }));
        }
      });

    } catch (error) {
      console.error('Failed to connect:', error);
      xterm.writeln('\x1b[31m✗ Failed to connect\x1b[0m');
    }
  };

  return (
    <div className="bg-gray-900 rounded-xl border border-gray-700 overflow-hidden">
      {/* Terminal Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-gray-800/50 border-b border-gray-700">
        <div className="flex items-center gap-2">
          <TerminalIcon className="w-5 h-5 text-blue-400" />
          <span className="text-sm font-medium text-gray-300">Terminal</span>
        </div>
        <div className="flex items-center gap-2">
          {isReady ? (
            <span className="text-xs text-green-400">Ready</span>
          ) : (
            <Loader2 className="w-4 h-4 text-blue-400 animate-spin" />
          )}
        </div>
      </div>

      {/* Terminal Container */}
      <div 
        ref={terminalRef} 
        className="h-[500px] bg-[#1a1b26]"
        style={{ padding: '8px' }}
      />
    </div>
  );
}
