import express, { Express, Request, Response, NextFunction } from 'express';
import * as path from 'path';
import * as fs from 'fs';
import { fileURLToPath } from 'url';
import { Server as HttpServer } from 'http';
import { createApiRouter } from './api.js';
import { createWatcher } from './watcher.js';
import { createBackend } from './backend.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export interface ServerOptions {
  port: number;
  scrumClaudeDir: string;
}

export interface ServerInstance extends HttpServer {
  shutdown: () => Promise<void>;
}

/**
 * Start the Express server with API routes and static file serving
 */
export async function startServer(options: ServerOptions): Promise<ServerInstance> {
  const { port, scrumClaudeDir } = options;

  const app: Express = express();

  // Middleware
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // CORS for development
  app.use((req: Request, res: Response, next: NextFunction) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');

    if (req.method === 'OPTIONS') {
      res.sendStatus(204);
      return;
    }
    next();
  });

  // Create backend instance
  const backend = await createBackend(scrumClaudeDir);

  // API routes
  const apiRouter = createApiRouter(backend);
  app.use('/api', apiRouter);

  // Health check endpoint
  app.get('/health', (req: Request, res: Response) => {
    res.json({
      status: 'ok',
      scrumClaudeDir,
      timestamp: new Date().toISOString()
    });
  });

  // Serve static files from dist/client in production
  const clientDistPath = path.resolve(__dirname, '../client');

  if (fs.existsSync(clientDistPath)) {
    app.use(express.static(clientDistPath));

    // SPA fallback - serve index.html for all non-API routes
    app.get('*', (req: Request, res: Response) => {
      if (!req.path.startsWith('/api')) {
        res.sendFile(path.join(clientDistPath, 'index.html'));
      }
    });
  } else {
    // Development mode - inform that Vite should be used
    app.get('/', (req: Request, res: Response) => {
      res.send(`
        <html>
          <head><title>Scrum Claude UI - Development</title></head>
          <body style="font-family: system-ui; padding: 2rem; max-width: 600px; margin: 0 auto;">
            <h1>Scrum Claude UI</h1>
            <p>Client assets not found. In development mode, run:</p>
            <pre style="background: #f4f4f4; padding: 1rem; border-radius: 4px;">npm run dev</pre>
            <p>This will start the Vite dev server with hot reload.</p>
            <hr>
            <p>API is available at <a href="/api/board">/api/board</a></p>
            <p>Health check at <a href="/health">/health</a></p>
          </body>
        </html>
      `);
    });
  }

  // Error handling middleware
  app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
    console.error('Server error:', err);
    res.status(500).json({
      error: 'Internal server error',
      message: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  });

  // Create HTTP server
  const server = app.listen(port) as ServerInstance;

  // Setup WebSocket and file watcher
  const { cleanup: watcherCleanup } = createWatcher(server, scrumClaudeDir, backend);

  // Add shutdown method
  server.shutdown = async () => {
    await watcherCleanup();
    return new Promise((resolve) => {
      server.close(() => resolve());
    });
  };

  return server;
}
