import { FastifyInstance, FastifyRequest } from 'fastify';
import { db } from '../db/index.js';
import { users, devices, portForwards, tunnels, auditLogs, sessions, accounts } from '../db/schema.js';
import { eq, and, desc, gt } from 'drizzle-orm';
import { randomBytes } from 'crypto';
import bcrypt from 'bcryptjs';
import { generateToken } from '../auth/index.js';

const JWT_SECRET = process.env.JWT_SECRET || 'devlink-super-secret-jwt-key';
const REFRESH_TOKEN_EXPIRY = 7 * 24 * 60 * 60 * 1000; // 7 days

interface RouteSchema {
  Body?: Record<string, unknown>;
  Params?: Record<string, unknown>;
  Querystring?: Record<string, unknown>;
}

export async function registerAPIRoutes(fastify: FastifyInstance) {
  
  // ==================== AUTH ROUTES ====================

  // Sign up with password hashing
  fastify.post<RouteSchema>('/auth/sign-up', async (request) => {
    const { email, password, name } = request.body as { email: string; password: string; name: string };
    
    if (!email || !password) {
      throw new Error('Email and password are required');
    }

    // Check if user exists
    const existing = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (existing.length > 0) {
      throw new Error('User already exists');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Create user
    const [user] = await db.insert(users).values({
      email,
      name: name || email.split('@')[0],
      emailVerified: false,
    }).returning();

    // Store password in accounts table (for email/password auth)
    await db.insert(accounts).values({
      userId: user.id,
      accountId: user.id, // Use user ID as account ID for email/password
      providerId: 'email-password',
      password: hashedPassword,
    });
    await db.insert(auditLogs).values({
      userId: user.id,
      action: 'sign_up',
      resource: 'user',
      resourceId: user.id,
      ipAddress: request.headers['x-forwarded-for'] as string || 'unknown',
      userAgent: request.headers['user-agent'],
      success: true,
      newValues: { email: user.email, name: user.name },
    });

    // Generate JWT access token
    const accessToken = await generateToken(fastify, {
      id: user.id,
      email: user.email,
      name: user.name,
    });
    
    // Generate random refresh token
    const refreshToken = randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + REFRESH_TOKEN_EXPIRY);

    await db.insert(sessions).values({
      userId: user.id,
      token: refreshToken,
      expiresAt,
      ipAddress: request.headers['x-forwarded-for'] as string || 'unknown',
      userAgent: request.headers['user-agent'],
    });

    return { 
      user: { id: user.id, email: user.email, name: user.name }, 
      accessToken,
      refreshToken 
    };
  });

  // Sign in with password verification
  fastify.post<RouteSchema>('/auth/sign-in', async (request) => {
    const { email, password } = request.body as { email: string; password: string };
    
    if (!email || !password) {
      throw new Error('Email and password are required');
    }

    const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (!user) {
      throw new Error('Invalid credentials');
    }

    // Get stored password hash from accounts table
    const [account] = await db
      .select()
      .from(accounts)
      .where(and(eq(accounts.userId, user.id), eq(accounts.providerId, 'email-password')))
      .limit(1);

    if (!account || !account.password) {
      throw new Error('Invalid credentials');
    }

    const isValid = await bcrypt.compare(password, account.password);
    
    if (!isValid) {
      // Log failed attempt
      await db.insert(auditLogs).values({
        userId: user.id,
        action: 'sign_in_failed',
        resource: 'user',
        resourceId: user.id,
        ipAddress: request.headers['x-forwarded-for'] as string || 'unknown',
        userAgent: request.headers['user-agent'],
        success: false,
        errorMessage: 'Invalid password',
      });
      throw new Error('Invalid credentials');
    }

    // Generate JWT access token
    const accessToken = await generateToken(fastify, {
      id: user.id,
      email: user.email,
      name: user.name,
    });
    
    // Generate random refresh token
    const refreshToken = randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + REFRESH_TOKEN_EXPIRY);

    await db.insert(sessions).values({
      userId: user.id,
      token: refreshToken,
      expiresAt,
      ipAddress: request.headers['x-forwarded-for'] as string || 'unknown',
      userAgent: request.headers['user-agent'],
    });

    // Log successful login
    await db.insert(auditLogs).values({
      userId: user.id,
      action: 'sign_in',
      resource: 'user',
      resourceId: user.id,
      ipAddress: request.headers['x-forwarded-for'] as string || 'unknown',
      userAgent: request.headers['user-agent'],
      success: true,
    });

    return { 
      user: { id: user.id, email: user.email, name: user.name }, 
      accessToken,
      refreshToken 
    };
  });

  // Refresh token
  fastify.post<RouteSchema>('/auth/refresh', async (request) => {
    const { refreshToken } = request.body as { refreshToken: string };
    
    if (!refreshToken) {
      throw new Error('Refresh token required');
    }

    const [session] = await db
      .select()
      .from(sessions)
      .where(and(eq(sessions.token, refreshToken), gt(sessions.expiresAt, new Date())))
      .limit(1);

    if (!session) {
      throw new Error('Invalid or expired refresh token');
    }

    const [user] = await db.select().from(users).where(eq(users.id, session.userId)).limit(1);
    if (!user) {
      throw new Error('User not found');
    }

    // Delete old session
    await db.delete(sessions).where(eq(sessions.id, session.id));

    // Generate new tokens
    const newAccessToken = randomBytes(32).toString('hex');
    const newRefreshToken = randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + REFRESH_TOKEN_EXPIRY);

    await db.insert(sessions).values({
      userId: user.id,
      token: newRefreshToken,
      expiresAt,
      ipAddress: request.headers['x-forwarded-for'] as string || 'unknown',
      userAgent: request.headers['user-agent'],
    });

    return { 
      user: { id: user.id, email: user.email, name: user.name }, 
      accessToken: newAccessToken,
      refreshToken: newRefreshToken 
    };
  });

  // Sign out
  fastify.post<RouteSchema>('/auth/sign-out', async (request) => {
    const { refreshToken } = request.body as { refreshToken?: string };
    
    if (refreshToken) {
      await db.delete(sessions).where(eq(sessions.token, refreshToken));
    }

    return { success: true };
  });

  // Get current user
  fastify.get<RouteSchema>('/auth/me', {
    preHandler: [fastify.authenticate],
  }, async (request) => {
    const userId = (request as any).user.id;
    const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
    
    if (!user) {
      throw new Error('User not found');
    }

    return { id: user.id, email: user.email, name: user.name, image: user.image };
  });

  // ==================== DEVICE ROUTES ====================

  // Get user's devices
  fastify.get<RouteSchema>('/devices', {
    preHandler: [fastify.authenticate],
  }, async (request) => {
    const userId = (request as any).user.id;
    return db.select().from(devices).where(eq(devices.userId, userId));
  });

  // Register a new device
  fastify.post<RouteSchema>('/devices', {
    preHandler: [fastify.authenticate],
  }, async (request) => {
    const userId = (request as any).user.id;
    const { name, type, publicKey, os, browser } = request.body as {
      name: string;
      type: 'desktop' | 'mobile' | 'tablet';
      publicKey?: string;
      os?: string;
      browser?: string;
    };

    const [device] = await db.insert(devices).values({
      userId,
      name,
      type,
      publicKey,
      os,
      browser,
      isOnline: false,
      isPaired: false,
    }).returning();

    // Log audit
    await db.insert(auditLogs).values({
      userId,
      action: 'device_registered',
      resource: 'device',
      resourceId: device.id,
      ipAddress: request.headers['x-forwarded-for'] as string || 'unknown',
      success: true,
      newValues: { name: device.name, type: device.type },
    });

    return device;
  });

  // Get single device
  fastify.get<RouteSchema>('/devices/:id', {
    preHandler: [fastify.authenticate],
  }, async (request) => {
    const deviceId = (request.params as { id: string }).id;
    const userId = (request as any).user.id;

    const [device] = await db
      .select()
      .from(devices)
      .where(and(eq(devices.id, deviceId), eq(devices.userId, userId)))
      .limit(1);

    if (!device) {
      throw new Error('Device not found');
    }

    return device;
  });

  // Generate pairing token
  fastify.post<RouteSchema>('/devices/:id/pair', {
    preHandler: [fastify.authenticate],
  }, async (request) => {
    const deviceId = (request.params as { id: string }).id;
    const userId = (request as any).user.id;

    const [device] = await db
      .select()
      .from(devices)
      .where(and(eq(devices.id, deviceId), eq(devices.userId, userId)))
      .limit(1);

    if (!device) {
      throw new Error('Device not found');
    }

    const pairingToken = randomBytes(4).toString('hex').toUpperCase();
    
    await db
      .update(devices)
      .set({ pairingToken })
      .where(eq(devices.id, deviceId));

    return { pairingToken };
  });

  // Verify pairing
  fastify.post<RouteSchema>('/devices/pair/verify', {
    preHandler: [fastify.authenticate],
  }, async (request) => {
    const { pairingToken } = request.body as { pairingToken: string };
    const userId = (request as any).user.id;

    const [device] = await db
      .select()
      .from(devices)
      .where(and(eq(devices.pairingToken, pairingToken), eq(devices.userId, userId)))
      .limit(1);

    if (!device) {
      throw new Error('Invalid pairing token');
    }

    await db
      .update(devices)
      .set({ isPaired: true, pairedAt: new Date(), pairingToken: null })
      .where(eq(devices.id, device.id));

    return { success: true, device };
  });

  // Delete device
  fastify.delete<RouteSchema>('/devices/:id', {
    preHandler: [fastify.authenticate],
  }, async (request) => {
    const deviceId = (request.params as { id: string }).id;
    const userId = (request as any).user.id;

    await db
      .delete(devices)
      .where(and(eq(devices.id, deviceId), eq(devices.userId, userId)));

    return { success: true };
  });

  // Update device online status (called by agent)
  fastify.post<RouteSchema>('/devices/:id/status', async (request) => {
    const deviceId = (request.params as { id: string }).id;
    const { isOnline, publicKey } = request.body as { isOnline?: boolean; publicKey?: string };

    const updateData: Record<string, any> = {
      isOnline,
      lastSeenAt: new Date(),
    };
    if (publicKey) updateData.publicKey = publicKey;

    await db.update(devices).set(updateData).where(eq(devices.id, deviceId));

    return { success: true };
  });

  // ==================== PORT FORWARD ROUTES ====================

  // Get port forwards
  fastify.get<RouteSchema>('/port-forwards', {
    preHandler: [fastify.authenticate],
  }, async (request) => {
    const userId = (request as any).user.id;
    return db.select().from(portForwards).where(eq(portForwards.userId, userId));
  });

  // Create port forward
  fastify.post<RouteSchema>('/port-forwards', {
    preHandler: [fastify.authenticate],
  }, async (request) => {
    const userId = (request as any).user.id;
    const { name, localPort, remotePort, protocol, deviceId, autoConnect } = request.body as {
      name: string;
      localPort: number;
      remotePort?: number;
      protocol?: string;
      deviceId: string;
      autoConnect?: boolean;
    };

    // Verify device ownership
    const [device] = await db
      .select()
      .from(devices)
      .where(and(eq(devices.id, deviceId), eq(devices.userId, userId)))
      .limit(1);

    if (!device) {
      throw new Error('Device not found');
    }

    const [portForward] = await db.insert(portForwards).values({
      userId,
      deviceId,
      name,
      localPort,
      remotePort: remotePort || localPort,
      protocol: protocol || 'http',
      autoConnect: autoConnect ?? true,
      isActive: false,
    }).returning();

    return portForward;
  });

  // Delete port forward
  fastify.delete<RouteSchema>('/port-forwards/:id', {
    preHandler: [fastify.authenticate],
  }, async (request) => {
    const portForwardId = (request.params as { id: string }).id;
    const userId = (request as any).user.id;

    await db
      .delete(portForwards)
      .where(and(eq(portForwards.id, portForwardId), eq(portForwards.userId, userId)));

    return { success: true };
  });

  // Toggle port forward active status
  fastify.post<RouteSchema>('/port-forwards/:id/toggle', {
    preHandler: [fastify.authenticate],
  }, async (request) => {
    const portForwardId = (request.params as { id: string }).id;
    const userId = (request as any).user.id;

    const [pf] = await db
      .select()
      .from(portForwards)
      .where(and(eq(portForwards.id, portForwardId), eq(portForwards.userId, userId)))
      .limit(1);

    if (!pf) {
      throw new Error('Port forward not found');
    }

    const [updated] = await db
      .update(portForwards)
      .set({ isActive: !pf.isActive })
      .where(eq(portForwards.id, portForwardId))
      .returning();

    return updated;
  });

  // ==================== TUNNEL ROUTES ====================

  // Get active tunnels
  fastify.get<RouteSchema>('/tunnels', {
    preHandler: [fastify.authenticate],
  }, async (request) => {
    const userId = (request as any).user.id;
    
    return db
      .select()
      .from(tunnels)
      .innerJoin(devices, eq(tunnels.agentDeviceId, devices.id))
      .where(and(eq(devices.userId, userId), eq(tunnels.isActive, true)));
  });

  // ==================== AUDIT LOGS ====================

  // Get audit logs
  fastify.get<RouteSchema>('/audit-logs', {
    preHandler: [fastify.authenticate],
  }, async (request) => {
    const userId = (request as any).user.id;
    
    return db
      .select()
      .from(auditLogs)
      .where(eq(auditLogs.userId, userId))
      .orderBy(desc(auditLogs.createdAt))
      .limit(100);
  });
}
