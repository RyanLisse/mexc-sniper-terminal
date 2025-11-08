import { Hono } from 'hono';
import { fetchRequestHandler } from '@trpc/server/adapters/fetch';
import { appRouter } from './index';
import { createContext } from './context';
import type { Context } from './context';

const app = new Hono();

// Mount tRPC handler at /trpc
app.all('/trpc/*', async (c) => {
  const response = await fetchRequestHandler({
    endpoint: '/trpc',
    req: c.req.raw,
    router: appRouter,
    createContext: async (): Promise<Context> => {
      return await createContext();
    },
    onError: ({ path, error }) => {
      console.error(`tRPC error on '${path}':`, error);
    },
  });

  return response;
});

// Health check endpoint
app.get('/health', (c) => {
  return c.json({ status: 'ok', timestamp: new Date().toISOString() });
});

export interface ServerInfo {
  port: number;
  url: string;
  stop: () => Promise<void>;
}

/**
 * Start the HTTP server
 * @param port Optional port number (defaults to 3000 or PORT env var)
 * @returns Server info with port, URL, and stop function
 */
export async function startServer(port?: number): Promise<ServerInfo> {
  const serverPort = port || parseInt(process.env.PORT || '3000', 10);
  
  return new Promise((resolve, reject) => {
    try {
      const server = Bun.serve({
        port: serverPort,
        fetch: app.fetch,
        error(error) {
          console.error('Server error:', error);
          return new Response('Internal Server Error', { status: 500 });
        },
      });

      const serverInfo: ServerInfo = {
        port: serverPort,
        url: `http://localhost:${serverPort}`,
        stop: async () => {
          server.stop();
        },
      };

      console.log(`🚀 HTTP server started on ${serverInfo.url}`);
      console.log(`   tRPC endpoint: ${serverInfo.url}/trpc`);
      console.log(`   Health check: ${serverInfo.url}/health`);

      resolve(serverInfo);
    } catch (error) {
      reject(error);
    }
  });
}

/**
 * Gracefully shutdown the server
 */
export async function stopServer(serverInfo: ServerInfo): Promise<void> {
  console.log('🛑 Shutting down HTTP server...');
  await serverInfo.stop();
  console.log('✅ HTTP server stopped');
}

