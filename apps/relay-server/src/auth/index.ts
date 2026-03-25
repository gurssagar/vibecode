import Fastify, { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import fjwt from '@fastify/jwt';
import cors from '@fastify/cors';
import rateLimit from '@fastify/rate-limit';

const JWT_SECRET = process.env.JWT_SECRET || 'devlink-super-secret-jwt-key';
const JWT_EXPIRY = '15m';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  image?: string;
}

declare module '@fastify/jwt' {
  interface FastifyJWT {
    payload: AuthUser;
    user: AuthUser;
  }
}

// Extend FastifyInstance to include authenticate decorator
declare module 'fastify' {
  interface FastifyInstance {
    authenticate: (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
  }
}

export async function registerAuthPlugin(fastify: FastifyInstance) {
  // Register JWT plugin
  await fastify.register(fjwt, {
    secret: JWT_SECRET,
    sign: {
      expiresIn: JWT_EXPIRY,
    },
  });

  // Register CORS
  await fastify.register(cors, {
    origin: true,
    credentials: true,
  });

  // Register rate limiting
  await fastify.register(rateLimit, {
    max: 100,
    timeWindow: '1 minute',
    errorResponseBuilder: () => ({
      error: 'Too Many Requests',
      message: 'Rate limit exceeded',
      statusCode: 429,
    }),
  });

  // Authentication decorator
  fastify.decorate('authenticate', async function (request: FastifyRequest, reply: FastifyReply) {
    try {
      await request.jwtVerify();
    } catch (err) {
      reply.status(401).send({ error: 'Unauthorized', message: 'Invalid or expired token' });
    }
  });
}

export function generateToken(fastify: FastifyInstance, user: AuthUser) {
  return fastify.jwt.sign(user);
}
