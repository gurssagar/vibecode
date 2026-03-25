# ADR-003: Use Electron for Desktop Agent

## Status
Accepted

## Context
The desktop agent runs on developer machines and must:
- Provide native system tray integration
- Spawn PTY processes (terminal access)
- Run HTTP proxy for port forwarding
- Maintain persistent WebSocket connection
- Support auto-updates
- Work on Windows, macOS, and Linux

## Decision
Use **Electron** with **Node.js native modules** for the desktop agent.

## Consequences

### Positive
- **Cross-platform**: Single codebase for Windows, macOS, Linux
- **Node.js ecosystem**: Access to npm packages (node-pty, http-proxy, ws)
- **Native API access**: System tray, notifications, auto-updater
- **Familiar stack**: JavaScript/TypeScript throughout
- **Security sandbox**: Renderer process isolated from main

### Negative
- **Large bundle size**: ~150MB+ installer
- **Memory usage**: Higher than native alternatives
- **Cold start**: Slower than native apps
- **Code signing**: Required for auto-updates ($200-500/year)

### Neutral
- Can be replaced with Tauri in future if size is critical

## Alternatives Considered

### 1. **Tauri**
- **Rejected**: node-pty support requires complex sidecar setup
- **Considered**: Smaller bundle size (~5MB), Rust-based
- **Concern**: PTY integration not straightforward

### 2. **Native Desktop (Rust/Tauri + Sidecar)**
- **Rejected**: Complex build process, harder to maintain
- **Considered**: Best performance, smallest size
- **Concern**: Two separate processes to manage

### 3. **Go Native (Fyne, Wails)**
- **Rejected**: Less mature ecosystem for desktop
- **Considered**: Single binary, fast startup
- **Concern**: WebSocket/TLS libraries less mature

### 4. **Node.js + PKG (No UI)**
- **Rejected**: No system tray, harder for non-technical users
- **Considered**: Smaller size, simpler
- **Concern**: Poor UX, no auto-updater

## Architecture

```
Electron Main Process (Node.js)
├── node-pty (native module)
├── http-proxy
├── ws (WebSocket client)
└── auto-updater

Electron Renderer Process (React)
├── UI Components
├── Terminal Display
└── Settings Panel
```

## Build Strategy

### Packaging
- **electron-builder** for installers
- **pkg** / **nexe** for CLI-only mode (optional)
- Auto-updates via GitHub Releases or custom server

### Code Signing
- Windows: EV certificate ($200-400/year)
- macOS: Apple Developer Program ($99/year)
- Linux: Not required

## References
- [Electron Documentation](https://www.electronjs.org/docs)
- [node-pty](https://github.com/microsoft/node-pty)
- [Electron Auto Updater](https://www.electronjs.org/docs/latest/api/auto-updater)
