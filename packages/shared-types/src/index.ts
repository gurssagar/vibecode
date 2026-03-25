// Authentication types
export interface User {
  id: string;
  email: string;
  name: string;
  image?: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

// Device types
export type DeviceType = 'desktop' | 'mobile' | 'tablet';

export interface Device {
  id: string;
  userId: string;
  name: string;
  type: DeviceType;
  publicKey?: string;
  isOnline: boolean;
  isPaired: boolean;
  lastSeenAt?: Date;
  pairedAt?: Date;
}

// Tunnel types
export type TunnelType = 'websocket' | 'webrtc' | 'wireguard';

export interface Tunnel {
  id: string;
  agentDeviceId: string;
  mobileDeviceId?: string;
  tunnelType: TunnelType;
  isActive: boolean;
  connectedAt?: Date;
}

// Port forward types
export interface PortForward {
  id: string;
  userId: string;
  deviceId: string;
  name: string;
  localPort: number;
  remotePort?: number;
  protocol: 'http' | 'https' | 'tcp';
  isActive: boolean;
  autoConnect: boolean;
}

// WebSocket message types
export type WSMessageType =
  | 'connected'
  | 'terminal:create'
  | 'terminal:input'
  | 'terminal:output'
  | 'terminal:resize'
  | 'terminal:close'
  | 'port:forward'
  | 'port:close'
  | 'port:data'
  | 'peer:connected'
  | 'peer:disconnected'
  | 'ping'
  | 'pong';

export interface WSMessage<T = Record<string, unknown>> {
  type: WSMessageType;
  payload: T;
}

// API Response types
export interface APIResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}
