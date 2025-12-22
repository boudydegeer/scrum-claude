import { Server as HttpServer } from 'http';
import { WebSocketServer, WebSocket } from 'ws';
import { watch, FSWatcher } from 'chokidar';
import * as path from 'path';
import type { Backend, ProjectEvent } from './backend.js';

/**
 * Message types for WebSocket communication
 */
export interface WsMessage {
  type: 'connected' | 'file_change' | 'sync_complete' | 'error' | 'ping' | 'pong';
  payload?: unknown;
}

export interface FileChangePayload {
  event: 'add' | 'change' | 'unlink';
  path: string;
  timestamp: string;
}

export interface SyncCompletePayload {
  issueCount: number;
  newEvents: ProjectEvent[];
}

/**
 * Debounce function to prevent rapid-fire events
 */
function debounce<T extends (...args: unknown[]) => void>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout> | null = null;

  return (...args: Parameters<T>) => {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
    timeoutId = setTimeout(() => {
      fn(...args);
      timeoutId = null;
    }, delay);
  };
}

/**
 * Create a WebSocket server and file watcher for real-time updates
 */
export function createWatcher(
  server: HttpServer,
  scrumClaudeDir: string,
  backend: Backend
): { cleanup: () => Promise<void> } {
  // Create WebSocket server
  const wss = new WebSocketServer({
    server,
    path: '/ws'
  });

  // Track connected clients
  const clients = new Set<WebSocket>();

  // Broadcast message to all connected clients
  function broadcast(message: WsMessage): void {
    const data = JSON.stringify(message);

    for (const client of clients) {
      if (client.readyState === WebSocket.OPEN) {
        client.send(data);
      }
    }
  }

  // Handle WebSocket connections
  wss.on('connection', (ws: WebSocket) => {
    clients.add(ws);
    console.log(`WebSocket client connected. Total clients: ${clients.size}`);

    // Send connected message
    ws.send(JSON.stringify({
      type: 'connected',
      payload: {
        scrumClaudeDir,
        timestamp: new Date().toISOString()
      }
    } as WsMessage));

    // Handle incoming messages
    ws.on('message', (data: Buffer) => {
      try {
        const message = JSON.parse(data.toString()) as WsMessage;

        if (message.type === 'ping') {
          ws.send(JSON.stringify({ type: 'pong' } as WsMessage));
        }
      } catch (error) {
        console.error('Failed to parse WebSocket message:', error);
      }
    });

    // Handle disconnection
    ws.on('close', () => {
      clients.delete(ws);
      console.log(`WebSocket client disconnected. Total clients: ${clients.size}`);
    });

    // Handle errors
    ws.on('error', (error: Error) => {
      console.error('WebSocket error:', error);
      clients.delete(ws);
    });
  });

  // Create file watcher for .scrum-claude directory
  const watchPaths = [
    path.join(scrumClaudeDir, 'issues', '*.yaml'),
    path.join(scrumClaudeDir, 'sprints', '*.yaml'),
    path.join(scrumClaudeDir, 'state.yaml'),
    path.join(scrumClaudeDir, 'config.yaml')
  ];

  const watcher: FSWatcher = watch(watchPaths, {
    persistent: true,
    ignoreInitial: true,
    awaitWriteFinish: {
      stabilityThreshold: 100,
      pollInterval: 50
    },
    // Ignore board.yaml as it's a cache file we write ourselves
    ignored: [
      path.join(scrumClaudeDir, 'board.yaml'),
      /\.tmp$/,
      /~$/
    ]
  });

  // Debounced sync function to batch rapid file changes
  const debouncedSync = debounce(async () => {
    try {
      console.log('Syncing board after file changes...');
      const result = await backend.syncBoard();

      broadcast({
        type: 'sync_complete',
        payload: {
          issueCount: result.issueCount,
          newEvents: result.newEvents
        } as SyncCompletePayload
      });

      console.log(`Sync complete: ${result.issueCount} issues, ${result.newEvents.length} new events`);
    } catch (error) {
      console.error('Sync failed:', error);
      broadcast({
        type: 'error',
        payload: {
          message: 'Failed to sync board',
          error: (error as Error).message
        }
      });
    }
  }, 300);

  // Handle file events
  function handleFileChange(event: 'add' | 'change' | 'unlink', filePath: string): void {
    const relativePath = path.relative(scrumClaudeDir, filePath);
    console.log(`File ${event}: ${relativePath}`);

    // Notify clients of file change immediately
    broadcast({
      type: 'file_change',
      payload: {
        event,
        path: relativePath,
        timestamp: new Date().toISOString()
      } as FileChangePayload
    });

    // Debounced sync to update board state
    debouncedSync();
  }

  watcher.on('add', (filePath: string) => handleFileChange('add', filePath));
  watcher.on('change', (filePath: string) => handleFileChange('change', filePath));
  watcher.on('unlink', (filePath: string) => handleFileChange('unlink', filePath));

  watcher.on('error', (error: unknown) => {
    console.error('File watcher error:', error);
  });

  watcher.on('ready', () => {
    console.log(`File watcher ready. Watching: ${scrumClaudeDir}`);
  });

  // Cleanup function
  async function cleanup(): Promise<void> {
    console.log('Cleaning up watcher...');

    // Close all WebSocket connections
    for (const client of clients) {
      client.close(1000, 'Server shutting down');
    }
    clients.clear();

    // Close WebSocket server
    await new Promise<void>((resolve, reject) => {
      wss.close((err) => {
        if (err) reject(err);
        else resolve();
      });
    });

    // Close file watcher
    await watcher.close();

    console.log('Watcher cleanup complete.');
  }

  return { cleanup };
}
