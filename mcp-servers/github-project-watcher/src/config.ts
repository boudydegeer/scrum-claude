/**
 * Configuration loader for scrum-claude MCP server
 * Reads from .scrum-claude.json with ENV variable overrides
 */

import * as fs from 'fs';
import * as path from 'path';

export interface GitHubProjectConfig {
  number: number;
  owner: string;
  ownerType: 'user' | 'organization';
}

export interface MCPConfig {
  pollIntervalSeconds: number;
  eventRetentionCount: number;
  velocityHistorySize: number;
}

export interface ScrumClaudeConfig {
  version: string;
  github: {
    project: GitHubProjectConfig;
    fields: Record<string, string>;
    statuses: Record<string, string>;
  };
  mcp: MCPConfig;
}

const DEFAULTS: ScrumClaudeConfig = {
  version: '2.0',
  github: {
    project: { number: 1, owner: '@me', ownerType: 'user' },
    fields: {
      status: 'Status',
      sprint: 'Sprint',
      priority: 'Priority',
      estimate: 'Estimate',
      refined: 'Refined',
    },
    statuses: {
      backlog: 'Backlog',
      todo: 'Todo',
      inProgress: 'In Progress',
      inReview: 'In Review',
      done: 'Done',
    },
  },
  mcp: {
    pollIntervalSeconds: 30,
    eventRetentionCount: 100,
    velocityHistorySize: 10,
  },
};

export function loadConfig(): ScrumClaudeConfig {
  // Try to load from .scrum-claude.json
  const configPath = path.join(process.cwd(), '.scrum-claude.json');

  let config = { ...DEFAULTS };

  if (fs.existsSync(configPath)) {
    try {
      const userConfig = JSON.parse(fs.readFileSync(configPath, 'utf8'));
      config = deepMerge(DEFAULTS, userConfig);
    } catch (err) {
      console.warn(`Could not parse .scrum-claude.json: ${err}`);
    }
  }

  // ENV variable overrides (highest priority)
  if (process.env.PROJECT_NUMBER) {
    config.github.project.number = parseInt(process.env.PROJECT_NUMBER, 10);
  }
  if (process.env.PROJECT_OWNER) {
    config.github.project.owner = process.env.PROJECT_OWNER;
  }
  if (process.env.PROJECT_OWNER_TYPE) {
    config.github.project.ownerType = process.env.PROJECT_OWNER_TYPE as 'user' | 'organization';
  }
  if (process.env.POLL_INTERVAL_SECONDS) {
    config.mcp.pollIntervalSeconds = parseInt(process.env.POLL_INTERVAL_SECONDS, 10);
  }

  return config;
}

function deepMerge<T extends object>(target: T, source: Partial<T>): T {
  const result = { ...target };
  for (const key in source) {
    if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
      (result as Record<string, unknown>)[key] = deepMerge(
        (target as Record<string, unknown>)[key] as object || {},
        source[key] as object
      );
    } else if (source[key] !== undefined) {
      (result as Record<string, unknown>)[key] = source[key];
    }
  }
  return result;
}
