# DevLink Electron Agent

A native desktop agent that provides real terminal access via node-pty and connects to the DevLink relay server via WebSocket.

## Features

- **Real Terminal**: Uses node-pty for native terminal emulation
- **WebSocket Connection**: Connects to relay server for remote access
- **xterm.js UI**: Beautiful terminal interface in the desktop window
- **Cross-Platform**: Works on Windows, macOS, and Linux

## Prerequisites

- Node.js 18+ 
- npm or yarn
- For building native modules: Python 3.x, C++ build tools

## Installation

```bash
cd apps/electron-agent
npm install
```

## Development

```bash
# Build the main process
npm run build:main

# Run in development mode
npm run dev
```

## Production Build

```bash
npm run build
npm start
```

## How It Works

1. **Connect**: Enter your JWT token to connect to the relay server
2. **Terminal**: A real terminal (PowerShell/bash) is spawned via node-pty
3. **WebSocket**: Terminal I/O is forwarded via WebSocket to connected mobile devices
4. **Remote Access**: Mobile app can send commands and receive output through relay

## Connecting to Mobile

1. Start the Electron agent and connect with your JWT token
2. Start the mobile app and sign in with the same account
3. The mobile terminal will be able to send/receive terminal data through the relay

## Environment Variables

- `RELAY_URL`: WebSocket URL for relay server (default: `ws://localhost:3000/ws`)
- `NODE_ENV`: Set to `development` for dev tools

## Troubleshooting

### node-pty fails to build
- Windows: Install Visual Studio Build Tools
- macOS: Install Xcode Command Line Tools
- Linux: Install build-essential

### WebSocket connection fails
- Ensure relay server is running
- Check your JWT token is valid
- Verify firewall allows WebSocket connections
