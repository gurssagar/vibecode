import Fastify from 'fastify';
import { registerAuthPlugin } from './auth/index.js';
import { registerAPIRoutes } from './routes/index.js';
import { registerWebSocketHandlers, getConnectionStats } from './websocket/handler.js';
import { checkDatabaseHealth } from './db/index.js';

const PORT = parseInt(process.env.PORT || '3000', 10);
const HOST = process.env.HOST || '0.0.0.0';

async function buildServer() {
  const fastify = Fastify({
    logger: {
      level: process.env.LOG_LEVEL || 'info',
      transport: process.env.NODE_ENV === 'development'
        ? { target: 'pino-pretty' }
        : undefined,
    },
  });

  // Health check endpoint (before auth)
  fastify.get('/health', async () => {
    const dbHealthy = await checkDatabaseHealth();
    const wsStats = getConnectionStats();
    
    return {
      status: dbHealthy ? 'ok' : 'degraded',
      timestamp: new Date().toISOString(),
      services: {
        database: dbHealthy ? 'healthy' : 'unhealthy',
        websocket: wsStats,
      },
    };
  });

  // Register plugins
  await registerAuthPlugin(fastify);
  
  // Register routes
  await registerAPIRoutes(fastify);
  
  // Register WebSocket
  await registerWebSocketHandlers(fastify);

  // Graceful shutdown
  fastify.addHook('onClose', async () => {
    console.log('Shutting down server...');
  });

  return fastify;
}

async function start() {
  const server = await buildServer();

  try {
    await server.listen({ port: PORT, host: HOST });
    console.log(`🚀 Server running on http://${HOST}:${PORT}`);
    console.log(`📡 WebSocket endpoint: ws://${HOST}:${PORT}/ws`);
    console.log(`🗄️  Health check: http://${HOST}:${PORT}/health`);
  } catch (err) {
    server.log.error(err);
    process.exit(1);
  }
}

start();
