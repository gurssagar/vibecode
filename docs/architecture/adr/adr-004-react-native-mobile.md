# ADR-004: Use React Native for Mobile App

## Status
Accepted

## Context
The mobile app must:
- Run on iOS and Android
- Support real-time terminal with proper keyboard handling
- Display forwarded web content
- Handle WebSocket connections with background support
- Provide native-like performance
- Support deep linking for device pairing

## Decision
Use **React Native** with the New Architecture (Fabric + TurboModules).

## Consequences

### Positive
- **Cross-platform**: Single codebase for iOS and Android
- **Native performance**: 60fps with native components
- **Rich ecosystem**: Libraries for WebSocket, terminal, WebView
- **Hot reload**: Fast development iteration
- **Community**: Large talent pool, extensive resources

### Negative
- **Native modules**: Some features require platform-specific code
- **Build complexity**: Xcode + Android Studio setup
- **App store review**: Delayed releases (vs. web)

### Neutral
- Can add web version later with React Native Web

## Alternatives Considered

### 1. **Flutter**
- **Rejected**: Smaller ecosystem for terminal/WebSocket libraries
- **Considered**: Better performance, single language (Dart)
- **Concern**: Team familiarity, library availability

### 2. **Native iOS + Android (Swift/Kotlin)**
- **Rejected**: Twice the development effort
- **Considered**: Best performance, platform-native feel
- **Concern**: Team size, time to market

### 3. **PWA (Progressive Web App)**
- **Rejected**: Limited background processing, no system tray
- **Considered**: Fastest to build, no app store
- **Concern**: Terminal keyboard handling, background WebSocket

### 4. **Ionic / Capacitor**
- **Rejected**: WebView-based, performance concerns
- **Considered**: Web tech stack, easier to build
- **Concern**: Not truly native, performance issues

## Key Libraries

| Feature | Library | Platform |
|---------|---------|----------|
| Terminal | react-native-xterm / WebView | Both |
| WebSocket | react-native-websocket | Both |
| Navigation | @react-navigation/native | Both |
| State | Zustand + TanStack Query | Both |
| Storage | @react-native-async-storage | Both |
| QR Scanner | react-native-camera | Both |
| Biometrics | @react-native-community/biometrics | Both |

## Architecture

```
React Native (TypeScript)
├── Navigation (Stack + Bottom Tabs)
├── Features
│   ├── Auth (Better Auth client)
│   ├── Devices (Pairing, management)
│   ├── Terminal (xterm.js in WebView)
│   └── Tunnel (Port forwarding)
├── Shared
│   ├── API Client
│   ├── WebSocket Manager
│   └── Utils
└── Native Modules (if needed)
```

## References
- [React Native Documentation](https://reactnative.dev/)
- [React Native New Architecture](https://reactnative.dev/docs/new-architecture-intro)
- [xterm.js](https://xtermjs.org/)
