import { pgTable, text, timestamp, uuid, varchar, boolean, integer, jsonb } from 'drizzle-orm/pg-core';

// ==================== BETTER AUTH TABLES ====================

// Users table
export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name', { length: 255 }).notNull(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  emailVerified: boolean('email_verified').default(false).notNull(),
  image: varchar('image', { length: 500 }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Sessions table (for JWT)
export const sessions = pgTable('sessions', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  expiresAt: timestamp('expires_at').notNull(),
  token: varchar('token', { length: 500 }).notNull().unique(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  ipAddress: varchar('ip_address', { length: 50 }),
  userAgent: text('user_agent'),
});

// Accounts table (OAuth)
export const accounts = pgTable('accounts', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  accountId: varchar('account_id', { length: 255 }).notNull(),
  providerId: varchar('provider_id', { length: 255 }).notNull(),
  accessToken: text('access_token'),
  refreshToken: text('refresh_token'),
  idToken: text('id_token'),
  accessTokenExpiresAt: timestamp('access_token_expires_at'),
  refreshTokenExpiresAt: timestamp('refresh_token_expires_at'),
  scope: text('scope'),
  password: text('password'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Verifications table (email verification, magic links)
export const verifications = pgTable('verifications', {
  id: uuid('id').primaryKey().defaultRandom(),
  identifier: varchar('identifier', { length: 255 }).notNull(),
  value: varchar('value', { length: 255 }).notNull(),
  expiresAt: timestamp('expires_at').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// ==================== DEVLink TABLES ====================

// Devices table (authorized devices for tunneling)
export const devices = pgTable('devices', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  name: varchar('name', { length: 100 }).notNull(),
  type: varchar('type', { length: 50 }).notNull(), // 'desktop', 'mobile', 'tablet'
  publicKey: text('public_key'), // Ed25519 public key for device
  
  // Device info
  os: varchar('os', { length: 50 }),
  browser: varchar('browser', { length: 100 }),
  pushToken: varchar('push_token', { length: 500 }),
  
  // Status
  isOnline: boolean('is_online').default(false).notNull(),
  lastSeenAt: timestamp('last_seen_at'),
  
  // Pairing
  isPaired: boolean('is_paired').default(false).notNull(),
  pairedAt: timestamp('paired_at'),
  pairingToken: varchar('pairing_token', { length: 100 }).unique(),
  
  // Metadata
  metadata: jsonb('metadata'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Tunnels table (active tunnel sessions)
export const tunnels = pgTable('tunnels', {
  id: uuid('id').primaryKey().defaultRandom(),
  
  // Connection info
  agentDeviceId: uuid('agent_device_id').notNull().references(() => devices.id, { onDelete: 'cascade' }),
  mobileDeviceId: uuid('mobile_device_id').references(() => devices.id, { onDelete: 'set null' }),
  
  // Tunnel configuration
  tunnelType: varchar('tunnel_type', { length: 20 }).default('websocket').notNull(), // 'websocket', 'webrtc', 'wireguard'
  localPort: integer('local_port'), // Local port being forwarded
  remotePort: integer('remote_port'), // Remote port on mobile side
  
  // Connection endpoints
  relayEndpoint: varchar('relay_endpoint', { length: 255 }), // Relay server URL
  peerEndpoint: varchar('peer_endpoint', { length: 255 }), // Direct P2P endpoint (WebRTC)
  
  // Status
  isActive: boolean('is_active').default(false).notNull(),
  connectedAt: timestamp('connected_at'),
  disconnectedAt: timestamp('disconnected_at'),
  
  // Statistics
  bytesIn: integer('bytes_in').default(0),
  bytesOut: integer('bytes_out').default(0),
  
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Port forwards table (persistent port forwarding configuration)
export const portForwards = pgTable('port_forwards', {
  id: uuid('id').primaryKey().defaultRandom(),
  
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  deviceId: uuid('device_id').notNull().references(() => devices.id, { onDelete: 'cascade' }),
  
  name: varchar('name', { length: 100 }).notNull(),
  localPort: integer('local_port').notNull(),
  remotePort: integer('remote_port'), // Optional: specify remote port, defaults to same as local
  
  // Protocol
  protocol: varchar('protocol', { length: 10 }).default('http').notNull(), // 'http', 'https', 'tcp'
  
  // Status
  isActive: boolean('is_active').default(false).notNull(),
  autoConnect: boolean('auto_connect').default(true).notNull(),
  
  // Security
  requireAuth: boolean('require_auth').default(true).notNull(),
  allowedOrigins: text('allowed_origins'), // Comma-separated list of allowed origins
  
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Audit logs table (security audit trail)
export const auditLogs = pgTable('audit_logs', {
  id: uuid('id').primaryKey().defaultRandom(),
  
  userId: uuid('user_id').references(() => users.id, { onDelete: 'set null' }),
  deviceId: uuid('device_id').references(() => devices.id, { onDelete: 'set null' }),
  
  action: varchar('action', { length: 100 }).notNull(),
  resource: varchar('resource', { length: 100 }).notNull(),
  resourceId: uuid('resource_id'),
  
  // Request info
  ipAddress: varchar('ip_address', { length: 50 }),
  userAgent: text('user_agent'),
  
  // Changes
  oldValues: jsonb('old_values'),
  newValues: jsonb('new_values'),
  
  // Result
  success: boolean('success').default(true).notNull(),
  errorMessage: text('error_message'),
  
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// WebSocket connections (active connections tracking)
export const wsConnections = pgTable('ws_connections', {
  id: uuid('id').primaryKey().defaultRandom(),
  
  deviceId: uuid('device_id').references(() => devices.id, { onDelete: 'cascade' }),
  tunnelId: uuid('tunnel_id').references(() => tunnels.id, { onDelete: 'set null' }),
  
  // Connection info
  connectionId: varchar('connection_id', { length: 100 }).notNull().unique(),
  wsType: varchar('ws_type', { length: 20 }).notNull(), // 'agent', 'mobile'
  
  // Endpoint
  endpoint: varchar('endpoint', { length: 255 }),
  
  // Status
  isConnected: boolean('is_connected').default(true).notNull(),
  connectedAt: timestamp('connected_at').defaultNow().notNull(),
  disconnectedAt: timestamp('disconnected_at'),
  
  // Statistics
  messagesIn: integer('messages_in').default(0),
  messagesOut: integer('messages_out').default(0),
  lastMessageAt: timestamp('last_message_at'),
});

// ==================== TYPE EXPORTS ====================

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Session = typeof sessions.$inferSelect;
export type NewSession = typeof sessions.$inferInsert;
export type Account = typeof accounts.$inferSelect;
export type Device = typeof devices.$inferSelect;
export type NewDevice = typeof devices.$inferInsert;
export type Tunnel = typeof tunnels.$inferSelect;
export type NewTunnel = typeof tunnels.$inferInsert;
export type PortForward = typeof portForwards.$inferSelect;
export type NewPortForward = typeof portForwards.$inferInsert;
export type AuditLog = typeof auditLogs.$inferSelect;
export type WsConnection = typeof wsConnections.$inferSelect;
