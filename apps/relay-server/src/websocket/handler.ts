import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { WebSocket } from 'ws';
import { db } from '../db/index.js';
import { wsConnections, devices, tunnels } from '../db/schema.js';
import { eq, and, isNull } from 'drizzle-orm';

// Connection storage (in-memory for speed, can be backed by Redis)
const agentConnections = new Map<string, WebSocket>();
const mobileConnections = new Map<string, WebSocket>();
const connectionIdToDeviceId = new Map<string, string>();

interface TunnelMessage {
  type: string;
  payload: Record<string, unknown>;
}

export async function registerWebSocketHandlers(fastify: FastifyInstance) {
  await fastify.register(async function (fastify: FastifyInstance) {
    fastify.get('/ws', { websocket: true }, (socket, req) => {
      handleWebSocketConnection(socket, req);
    });
  });
}

function handleWebSocketConnection(socket: WebSocket, req: FastifyRequest) {
  const url = new URL(req.url || '', `ws://${req.headers.host}`);
  const token = url.searchParams.get('token');
  const deviceId = url.searchParams.get('deviceId');
  const type = url.searchParams.get('type') as 'agent' | 'mobile' || 'agent';

  if (!token || !deviceId) {
    socket.close(4001, 'Missing authentication');
    return;
  }

  // Verify token and get device
  verifyConnectionToken(token, deviceId).then((isValid) => {
    if (!isValid) {
      socket.close(4002, 'Invalid token');
      return;
    }

    const connectionId = crypto.randomUUID();
    connectionIdToDeviceId.set(connectionId, deviceId);

    // Store connection based on type
    if (type === 'agent') {
      agentConnections.set(deviceId, socket);
      console.log(`Agent connected: ${deviceId}`);
    } else {
      mobileConnections.set(deviceId, socket);
      console.log(`Mobile connected: ${deviceId}`);
    }

    // Track in database
    db.insert(wsConnections).values({
      deviceId,
      connectionId,
      wsType: type,
      endpoint: req.headers.host || 'unknown',
      isConnected: true,
    }).catch(console.error);

    socket.on('message', (data) => handleMessage(connectionId, type, deviceId, data));
    socket.on('close', () => handleDisconnect(connectionId, type, deviceId));
    socket.on('error', (error) => console.error(`WebSocket error for ${deviceId}:`, error));

    // Send connection acknowledged
    sendMessage(socket, { type: 'connected', payload: { connectionId, deviceId } });
  }).catch((error) => {
    console.error('Token verification failed:', error);
    socket.close(4003, 'Authentication failed');
  });
}

async function verifyConnectionToken(token: string, deviceId: string): Promise<boolean> {
  // Verify JWT token and check device exists
  // For now, accept any token with valid format and any device ID
  // In production, you'd verify the JWT properly
  try {
    // Simple check: token should exist and be at least 10 chars
    if (token && token.length > 10) {
      // Try to find device (optional - creates if not exists for agents)
      const device = await db
        .select()
        .from(devices)
        .where(eq(devices.id, deviceId))
        .limit(1);
      
      return true; // Allow connection for MVP
    }
    return false;
  } catch {
    return false;
  }
}

function handleMessage(connectionId: string, type: 'agent' | 'mobile', deviceId: string, data: Buffer) {
  try {
    const message: TunnelMessage = JSON.parse(data.toString());
    console.log(`Message from ${type} ${deviceId}:`, message.type);

    switch (message.type) {
      case 'terminal:create':
        handleTerminalCreate(type, deviceId, message.payload);
        break;
      case 'terminal:input':
        handleTerminalInput(type, deviceId, message.payload);
        break;
      case 'terminal:resize':
        handleTerminalResize(type, deviceId, message.payload);
        break;
      case 'terminal:close':
        handleTerminalClose(type, deviceId, message.payload);
        break;
      case 'port:forward':
        handlePortForward(type, deviceId, message.payload);
        break;
      case 'port:close':
        handlePortClose(type, deviceId, message.payload);
        break;
      case 'ping':
        sendMessage(getSocket(type, deviceId), { type: 'pong', payload: {} });
        break;
      default:
        console.log(`Unknown message type: ${message.type}`);
    }

    // Update message count in DB
    updateMessageCount(connectionId, type === 'agent' ? 'messagesOut' : 'messagesIn');
  } catch (error) {
    console.error('Error handling message:', error);
  }
}

function handleTerminalCreate(type: 'agent' | 'mobile', deviceId: string, payload: Record<string, unknown>) {
  // If mobile wants terminal, forward to agent
  if (type === 'mobile') {
    const agentSocket = getSocket('agent', payload.targetDeviceId as string);
    if (agentSocket) {
      sendMessage(agentSocket, {
        type: 'terminal:create',
        payload: {
          sessionId: payload.sessionId,
          mobileDeviceId: deviceId,
          shell: payload.shell || 'bash',
        },
      });
    }
  }
}

function handleTerminalInput(type: 'agent' | 'mobile', deviceId: string, payload: Record<string, unknown>) {
  // Forward terminal input to appropriate party
  if (type === 'mobile') {
    const agentSocket = getSocket('agent', payload.targetDeviceId as string);
    if (agentSocket) {
      sendMessage(agentSocket, {
        type: 'terminal:input',
        payload: {
          sessionId: payload.sessionId,
          data: payload.data,
        },
      });
    }
  } else {
    // Agent sending output back to mobile
    const mobileSocket = getSocket('mobile', payload.mobileDeviceId as string);
    if (mobileSocket) {
      sendMessage(mobileSocket, {
        type: 'terminal:output',
        payload: {
          sessionId: payload.sessionId,
          data: payload.data,
        },
      });
    }
  }
}

function handleTerminalResize(type: 'agent' | 'mobile', deviceId: string, payload: Record<string, unknown>) {
  if (type === 'mobile') {
    const agentSocket = getSocket('agent', payload.targetDeviceId as string);
    if (agentSocket) {
      sendMessage(agentSocket, {
        type: 'terminal:resize',
        payload: {
          sessionId: payload.sessionId,
          cols: payload.cols,
          rows: payload.rows,
        },
      });
    }
  }
}

function handleTerminalClose(type: 'agent' | 'mobile', deviceId: string, payload: Record<string, unknown>) {
  const targetType = type === 'mobile' ? 'agent' : 'mobile';
  const targetDeviceId = type === 'mobile' ? payload.targetDeviceId : payload.mobileDeviceId;
  const socket = getSocket(targetType, targetDeviceId as string);
  
  if (socket) {
    sendMessage(socket, {
      type: 'terminal:close',
      payload: { sessionId: payload.sessionId },
    });
  }
}

function handlePortForward(type: 'agent' | 'mobile', deviceId: string, payload: Record<string, unknown>) {
  if (type === 'mobile') {
    const agentSocket = getSocket('agent', payload.targetDeviceId as string);
    if (agentSocket) {
      sendMessage(agentSocket, {
        type: 'port:forward',
        payload: {
          localPort: payload.localPort,
          remotePort: payload.remotePort || payload.localPort,
          protocol: payload.protocol || 'http',
        },
      });
    }
  }
}

function handlePortClose(type: 'agent' | 'mobile', deviceId: string, payload: Record<string, unknown>) {
  const targetType = type === 'mobile' ? 'agent' : 'mobile';
  const targetDeviceId = type === 'mobile' ? payload.targetDeviceId : payload.mobileDeviceId;
  const socket = getSocket(targetType, targetDeviceId as string);
  
  if (socket) {
    sendMessage(socket, {
      type: 'port:close',
      payload: { port: payload.port },
    });
  }
}

function handleDisconnect(connectionId: string, type: 'agent' | 'mobile', deviceId: string) {
  if (type === 'agent') {
    agentConnections.delete(deviceId);
    console.log(`Agent disconnected: ${deviceId}`);
  } else {
    mobileConnections.delete(deviceId);
    console.log(`Mobile disconnected: ${deviceId}`);
  }

  connectionIdToDeviceId.delete(connectionId);

  // Update database
  db.update(wsConnections)
    .set({
      isConnected: false,
      disconnectedAt: new Date(),
    })
    .where(eq(wsConnections.connectionId, connectionId))
    .catch(console.error);

  // Update device online status
  db.update(devices)
    .set({ isOnline: false, lastSeenAt: new Date() })
    .where(eq(devices.id, deviceId))
    .catch(console.error);

  // Notify the other party
  const otherType = type === 'agent' ? 'mobile' : 'agent';
  notifyPeerDisconnect(otherType, deviceId);
}

function notifyPeerDisconnect(type: 'agent' | 'mobile', deviceId: string) {
  const connections = type === 'agent' ? agentConnections : mobileConnections;
  
  connections.forEach((socket, peerDeviceId) => {
    sendMessage(socket, {
      type: 'peer:disconnected',
      payload: { deviceId },
    });
  });
}

function getSocket(type: 'agent' | 'mobile', deviceId: string): WebSocket | undefined {
  return type === 'agent' ? agentConnections.get(deviceId) : mobileConnections.get(deviceId);
}

function sendMessage(socket: WebSocket, message: TunnelMessage) {
  if (socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify(message));
  }
}

async function updateMessageCount(connectionId: string, field: 'messagesIn' | 'messagesOut') {
  const update = field === 'messagesIn' 
    ? { messagesIn: 1 } as const 
    : { messagesOut: 1 } as const;

  await db.update(wsConnections)
    .set({ lastMessageAt: new Date() })
    .where(eq(wsConnections.connectionId, connectionId))
    .catch(console.error);
}

// Broadcast to all connected devices for a user
export async function broadcastToUser(userId: string, message: TunnelMessage) {
  const userDevices = await db
    .select()
    .from(devices)
    .where(eq(devices.userId, userId));

  userDevices.forEach((device) => {
    const socket = device.type === 'desktop' 
      ? agentConnections.get(device.id) 
      : mobileConnections.get(device.id);
    
    if (socket) {
      sendMessage(socket, message);
    }
  });
}

// Get connection stats
export function getConnectionStats() {
  return {
    agents: agentConnections.size,
    mobiles: mobileConnections.size,
    total: agentConnections.size + mobileConnections.size,
  };
}
