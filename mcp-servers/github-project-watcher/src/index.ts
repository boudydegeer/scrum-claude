#!/usr/bin/env node
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { z } from 'zod';

import { StateManager } from './state.js';
import { Poller } from './poller.js';
import { createTools, ToolDefinition } from './tools.js';
import { WatcherConfig } from './types.js';
import { loadConfig } from './config.js';

// Load configuration from file and environment
function loadWatcherConfig(): WatcherConfig {
  // GITHUB_TOKEN must come from environment for security
  const githubToken = process.env.GITHUB_TOKEN;
  if (!githubToken) {
    throw new Error('GITHUB_TOKEN environment variable is required');
  }

  // Load other config from file
  const config = loadConfig();

  return {
    githubToken,
    projectNumber: config.github.project.number,
    owner: config.github.project.owner,
    ownerType: config.github.project.ownerType,
    pollIntervalSeconds: config.mcp.pollIntervalSeconds,
    stateFilePath: process.env.STATE_FILE_PATH || '.scrum-claude-mcp-state.json',
  };
}

async function main() {
  const config = loadWatcherConfig();
  const state = new StateManager(config.stateFilePath);
  const poller = new Poller(config, state);
  const tools = createTools(state, poller);

  // Start background polling
  poller.start();

  // Create MCP server
  const server = new Server(
    {
      name: 'github-project-watcher',
      version: '1.0.0',
    },
    {
      capabilities: {
        tools: {},
      },
    }
  );

  // Handle list tools request
  server.setRequestHandler(ListToolsRequestSchema, async () => {
    return {
      tools: tools.map(tool => ({
        name: tool.name,
        description: tool.description,
        inputSchema: {
          type: 'object',
          properties: Object.fromEntries(
            Object.entries(tool.inputSchema.shape || {}).map(([key, schema]) => [
              key,
              { type: getZodType(schema as z.ZodType) },
            ])
          ),
        },
      })),
    };
  });

  // Handle call tool request
  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;
    const tool = tools.find(t => t.name === name);

    if (!tool) {
      throw new Error(`Unknown tool: ${name}`);
    }

    try {
      const result = await tool.handler(args || {});
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(result, null, 2),
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              success: false,
              error: error instanceof Error ? error.message : String(error),
            }),
          },
        ],
        isError: true,
      };
    }
  });

  // Start server with stdio transport
  const transport = new StdioServerTransport();
  await server.connect(transport);

  console.error('GitHub Project Watcher MCP Server started');

  // Handle shutdown
  process.on('SIGINT', () => {
    poller.stop();
    process.exit(0);
  });
}

function getZodType(schema: z.ZodType): string {
  if (schema instanceof z.ZodString) return 'string';
  if (schema instanceof z.ZodNumber) return 'number';
  if (schema instanceof z.ZodBoolean) return 'boolean';
  if (schema instanceof z.ZodArray) return 'array';
  if (schema instanceof z.ZodObject) return 'object';
  if (schema instanceof z.ZodOptional) return getZodType(schema.unwrap());
  return 'string';
}

main().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
