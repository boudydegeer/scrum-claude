# Sprint 1: Foundation - Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Establish the foundation for real-time GitHub Projects synchronization and sprint visibility.

**Sprint Items:**
1. MCP Server: github-project-watcher
2. /agile:status command
3. /agile:sync command
4. Hook: session-start/daily-sync
5. Skill: velocity/

**Duration:** ~8-10 hours of implementation time

---

## Phase 1: MCP Server - github-project-watcher

### Task 1.1: Initialize TypeScript Project Structure (15 min)

**Files:**
- Create: `mcp-servers/github-project-watcher/package.json`
- Create: `mcp-servers/github-project-watcher/tsconfig.json`
- Create: `mcp-servers/github-project-watcher/.gitignore`

**Step 1: Create directory structure**

```bash
mkdir -p mcp-servers/github-project-watcher/src
```

**Step 2: Create package.json**

Create `mcp-servers/github-project-watcher/package.json`:

```json
{
  "name": "@scrum-claude/github-project-watcher",
  "version": "1.0.0",
  "description": "MCP Server for GitHub Projects synchronization",
  "main": "dist/index.js",
  "type": "module",
  "scripts": {
    "build": "tsc",
    "watch": "tsc --watch",
    "start": "node dist/index.js",
    "dev": "tsx src/index.ts",
    "test": "vitest run",
    "test:watch": "vitest"
  },
  "keywords": ["mcp", "github", "projects", "scrum"],
  "author": "Boudy de Geer",
  "license": "MIT",
  "dependencies": {
    "@modelcontextprotocol/sdk": "^1.0.0",
    "@octokit/graphql": "^7.0.0",
    "zod": "^3.22.0"
  },
  "devDependencies": {
    "@types/node": "^20.0.0",
    "tsx": "^4.0.0",
    "typescript": "^5.3.0",
    "vitest": "^1.0.0"
  }
}
```

**Step 3: Create tsconfig.json**

Create `mcp-servers/github-project-watcher/tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}
```

**Step 4: Create .gitignore**

Create `mcp-servers/github-project-watcher/.gitignore`:

```
node_modules/
dist/
*.log
.env
.state.json
```

**Verification:**

```bash
ls -la mcp-servers/github-project-watcher/
cat mcp-servers/github-project-watcher/package.json | jq .name
```

Expected: Directory with package.json, tsconfig.json, .gitignore

---

### Task 1.2: Create Type Definitions (20 min)

**Files:**
- Create: `mcp-servers/github-project-watcher/src/types.ts`

**Step 1: Create types file**

Create `mcp-servers/github-project-watcher/src/types.ts`:

```typescript
import { z } from 'zod';

// GitHub Project Item Status
export const ProjectItemStatusSchema = z.enum([
  'Backlog',
  'Todo',
  'In Progress',
  'In Review',
  'Done'
]);

export type ProjectItemStatus = z.infer<typeof ProjectItemStatusSchema>;

// GitHub Project Item
export const ProjectItemSchema = z.object({
  id: z.string(),
  contentId: z.string().nullable(),
  title: z.string(),
  number: z.number().nullable(),
  status: ProjectItemStatusSchema.nullable(),
  assignees: z.array(z.string()),
  labels: z.array(z.string()),
  createdAt: z.string(),
  updatedAt: z.string(),
  type: z.enum(['Issue', 'PullRequest', 'DraftIssue'])
});

export type ProjectItem = z.infer<typeof ProjectItemSchema>;

// Event Types
export const EventTypeSchema = z.enum([
  'item_created',
  'item_updated',
  'status_changed',
  'item_deleted',
  'assignee_changed'
]);

export type EventType = z.infer<typeof EventTypeSchema>;

// Event
export const EventSchema = z.object({
  id: z.string(),
  type: EventTypeSchema,
  timestamp: z.string(),
  itemId: z.string(),
  itemTitle: z.string(),
  itemNumber: z.number().nullable(),
  previousValue: z.string().nullable(),
  newValue: z.string().nullable(),
  processed: z.boolean()
});

export type Event = z.infer<typeof EventSchema>;

// Board State
export const BoardStateSchema = z.object({
  projectId: z.string(),
  projectNumber: z.number(),
  lastPolled: z.string(),
  items: z.array(ProjectItemSchema)
});

export type BoardState = z.infer<typeof BoardStateSchema>;

// Persisted State
export const PersistedStateSchema = z.object({
  version: z.literal(1),
  projectId: z.string().nullable(),
  projectNumber: z.number().nullable(),
  lastPollTimestamp: z.string().nullable(),
  itemsSnapshot: z.record(z.string(), ProjectItemSchema),
  events: z.array(EventSchema),
  velocityData: z.object({
    sprints: z.array(z.object({
      number: z.number(),
      startDate: z.string(),
      endDate: z.string(),
      committedPoints: z.number(),
      completedPoints: z.number(),
      completedItems: z.number()
    }))
  })
});

export type PersistedState = z.infer<typeof PersistedStateSchema>;

// Configuration
export const ConfigSchema = z.object({
  githubToken: z.string(),
  projectNumber: z.number(),
  projectOwner: z.string(),
  ownerType: z.enum(['user', 'organization']),
  pollIntervalSeconds: z.number().default(30),
  stateFilePath: z.string().default('.github-project-watcher.state.json')
});

export type Config = z.infer<typeof ConfigSchema>;
```

**Verification:**

```bash
cat mcp-servers/github-project-watcher/src/types.ts | head -20
```

Expected: File with Zod schemas defined

---

### Task 1.3: Implement State Persistence (25 min)

**Files:**
- Create: `mcp-servers/github-project-watcher/src/state.ts`

**Step 1: Create state management module**

Create `mcp-servers/github-project-watcher/src/state.ts`:

```typescript
import * as fs from 'fs/promises';
import * as path from 'path';
import { PersistedState, PersistedStateSchema, Event, ProjectItem } from './types.js';

const DEFAULT_STATE: PersistedState = {
  version: 1,
  projectId: null,
  projectNumber: null,
  lastPollTimestamp: null,
  itemsSnapshot: {},
  events: [],
  velocityData: {
    sprints: []
  }
};

export class StateManager {
  private state: PersistedState;
  private filePath: string;
  private isDirty: boolean = false;

  constructor(filePath: string) {
    this.filePath = path.resolve(filePath);
    this.state = { ...DEFAULT_STATE };
  }

  async load(): Promise<void> {
    try {
      const data = await fs.readFile(this.filePath, 'utf-8');
      const parsed = JSON.parse(data);
      const validated = PersistedStateSchema.parse(parsed);
      this.state = validated;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        // File doesn't exist, use default state
        this.state = { ...DEFAULT_STATE };
        await this.save();
      } else {
        throw error;
      }
    }
  }

  async save(): Promise<void> {
    if (!this.isDirty && await this.fileExists()) {
      return;
    }
    const data = JSON.stringify(this.state, null, 2);
    await fs.writeFile(this.filePath, data, 'utf-8');
    this.isDirty = false;
  }

  private async fileExists(): Promise<boolean> {
    try {
      await fs.access(this.filePath);
      return true;
    } catch {
      return false;
    }
  }

  getState(): PersistedState {
    return this.state;
  }

  setProjectInfo(projectId: string, projectNumber: number): void {
    this.state.projectId = projectId;
    this.state.projectNumber = projectNumber;
    this.isDirty = true;
  }

  updateItemsSnapshot(items: ProjectItem[]): void {
    const newSnapshot: Record<string, ProjectItem> = {};
    for (const item of items) {
      newSnapshot[item.id] = item;
    }
    this.state.itemsSnapshot = newSnapshot;
    this.state.lastPollTimestamp = new Date().toISOString();
    this.isDirty = true;
  }

  getItemsSnapshot(): Record<string, ProjectItem> {
    return this.state.itemsSnapshot;
  }

  addEvent(event: Event): void {
    this.state.events.push(event);
    this.isDirty = true;
  }

  getUnprocessedEvents(): Event[] {
    return this.state.events.filter(e => !e.processed);
  }

  markEventsProcessed(eventIds: string[]): void {
    for (const event of this.state.events) {
      if (eventIds.includes(event.id)) {
        event.processed = true;
      }
    }
    this.isDirty = true;
  }

  pruneOldEvents(retentionDays: number = 7): void {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - retentionDays);

    this.state.events = this.state.events.filter(e => {
      const eventDate = new Date(e.timestamp);
      return eventDate > cutoff || !e.processed;
    });
    this.isDirty = true;
  }

  getVelocityData() {
    return this.state.velocityData;
  }

  addSprintVelocity(sprint: {
    number: number;
    startDate: string;
    endDate: string;
    committedPoints: number;
    completedPoints: number;
    completedItems: number;
  }): void {
    // Remove existing sprint with same number
    this.state.velocityData.sprints = this.state.velocityData.sprints.filter(
      s => s.number !== sprint.number
    );
    this.state.velocityData.sprints.push(sprint);
    this.state.velocityData.sprints.sort((a, b) => a.number - b.number);
    this.isDirty = true;
  }
}
```

**Verification:**

```bash
cat mcp-servers/github-project-watcher/src/state.ts | wc -l
```

Expected: ~130 lines

---

### Task 1.4: Implement GitHub GraphQL Client (30 min)

**Files:**
- Create: `mcp-servers/github-project-watcher/src/github.ts`

**Step 1: Create GitHub client**

Create `mcp-servers/github-project-watcher/src/github.ts`:

```typescript
import { graphql } from '@octokit/graphql';
import { Config, ProjectItem, ProjectItemStatus } from './types.js';

interface ProjectV2Item {
  id: string;
  content: {
    __typename: string;
    title?: string;
    number?: number;
    createdAt?: string;
    updatedAt?: string;
    assignees?: {
      nodes: Array<{ login: string }>;
    };
    labels?: {
      nodes: Array<{ name: string }>;
    };
  } | null;
  fieldValues: {
    nodes: Array<{
      __typename: string;
      name?: string;
    }>;
  };
}

interface ProjectV2Response {
  user?: {
    projectV2: {
      id: string;
      number: number;
      items: {
        pageInfo: {
          hasNextPage: boolean;
          endCursor: string | null;
        };
        nodes: ProjectV2Item[];
      };
    };
  };
  organization?: {
    projectV2: {
      id: string;
      number: number;
      items: {
        pageInfo: {
          hasNextPage: boolean;
          endCursor: string | null;
        };
        nodes: ProjectV2Item[];
      };
    };
  };
}

export class GitHubClient {
  private graphqlWithAuth: typeof graphql;
  private config: Config;

  constructor(config: Config) {
    this.config = config;
    this.graphqlWithAuth = graphql.defaults({
      headers: {
        authorization: `token ${config.githubToken}`,
      },
    });
  }

  async getProjectItems(): Promise<{ projectId: string; items: ProjectItem[] }> {
    const ownerField = this.config.ownerType === 'user' ? 'user' : 'organization';

    const query = `
      query($owner: String!, $number: Int!, $cursor: String) {
        ${ownerField}(login: $owner) {
          projectV2(number: $number) {
            id
            number
            items(first: 100, after: $cursor) {
              pageInfo {
                hasNextPage
                endCursor
              }
              nodes {
                id
                content {
                  __typename
                  ... on Issue {
                    title
                    number
                    createdAt
                    updatedAt
                    assignees(first: 10) {
                      nodes { login }
                    }
                    labels(first: 10) {
                      nodes { name }
                    }
                  }
                  ... on PullRequest {
                    title
                    number
                    createdAt
                    updatedAt
                    assignees(first: 10) {
                      nodes { login }
                    }
                    labels(first: 10) {
                      nodes { name }
                    }
                  }
                  ... on DraftIssue {
                    title
                    createdAt
                    updatedAt
                  }
                }
                fieldValues(first: 20) {
                  nodes {
                    __typename
                    ... on ProjectV2ItemFieldSingleSelectValue {
                      name
                    }
                  }
                }
              }
            }
          }
        }
      }
    `;

    const allItems: ProjectItem[] = [];
    let cursor: string | null = null;
    let projectId = '';

    do {
      const response = await this.graphqlWithAuth<ProjectV2Response>(query, {
        owner: this.config.projectOwner,
        number: this.config.projectNumber,
        cursor,
      });

      const project = response.user?.projectV2 || response.organization?.projectV2;
      if (!project) {
        throw new Error(`Project #${this.config.projectNumber} not found for ${this.config.projectOwner}`);
      }

      projectId = project.id;
      const { nodes, pageInfo } = project.items;

      for (const node of nodes) {
        const item = this.transformItem(node);
        if (item) {
          allItems.push(item);
        }
      }

      cursor = pageInfo.hasNextPage ? pageInfo.endCursor : null;
    } while (cursor);

    return { projectId, items: allItems };
  }

  private transformItem(node: ProjectV2Item): ProjectItem | null {
    const content = node.content;
    if (!content) return null;

    // Find status from field values
    let status: ProjectItemStatus | null = null;
    for (const field of node.fieldValues.nodes) {
      if (field.__typename === 'ProjectV2ItemFieldSingleSelectValue' && field.name) {
        const normalizedStatus = this.normalizeStatus(field.name);
        if (normalizedStatus) {
          status = normalizedStatus;
          break;
        }
      }
    }

    const type = content.__typename as 'Issue' | 'PullRequest' | 'DraftIssue';

    return {
      id: node.id,
      contentId: type === 'DraftIssue' ? null : node.id,
      title: content.title || 'Untitled',
      number: content.number || null,
      status,
      assignees: content.assignees?.nodes.map(a => a.login) || [],
      labels: content.labels?.nodes.map(l => l.name) || [],
      createdAt: content.createdAt || new Date().toISOString(),
      updatedAt: content.updatedAt || new Date().toISOString(),
      type
    };
  }

  private normalizeStatus(status: string): ProjectItemStatus | null {
    const normalized = status.toLowerCase().replace(/\s+/g, ' ').trim();

    const statusMap: Record<string, ProjectItemStatus> = {
      'backlog': 'Backlog',
      'todo': 'Todo',
      'to do': 'Todo',
      'in progress': 'In Progress',
      'in-progress': 'In Progress',
      'in review': 'In Review',
      'in-review': 'In Review',
      'review': 'In Review',
      'done': 'Done',
      'completed': 'Done'
    };

    return statusMap[normalized] || null;
  }
}
```

**Verification:**

```bash
cat mcp-servers/github-project-watcher/src/github.ts | wc -l
```

Expected: ~170 lines

---

### Task 1.5: Implement Event Detection / Polling Logic (25 min)

**Files:**
- Create: `mcp-servers/github-project-watcher/src/poller.ts`

**Step 1: Create poller module**

Create `mcp-servers/github-project-watcher/src/poller.ts`:

```typescript
import { GitHubClient } from './github.js';
import { StateManager } from './state.js';
import { Event, EventType, ProjectItem } from './types.js';
import { randomUUID } from 'crypto';

export class Poller {
  private githubClient: GitHubClient;
  private stateManager: StateManager;
  private pollInterval: number;
  private intervalId: NodeJS.Timeout | null = null;

  constructor(
    githubClient: GitHubClient,
    stateManager: StateManager,
    pollIntervalSeconds: number
  ) {
    this.githubClient = githubClient;
    this.stateManager = stateManager;
    this.pollInterval = pollIntervalSeconds * 1000;
  }

  async poll(): Promise<Event[]> {
    const { projectId, items } = await this.githubClient.getProjectItems();

    // Update project info if needed
    const state = this.stateManager.getState();
    if (!state.projectId) {
      this.stateManager.setProjectInfo(projectId, state.projectNumber || 0);
    }

    const previousSnapshot = this.stateManager.getItemsSnapshot();
    const events = this.detectChanges(previousSnapshot, items);

    // Update snapshot
    this.stateManager.updateItemsSnapshot(items);

    // Add events to state
    for (const event of events) {
      this.stateManager.addEvent(event);
    }

    // Save state
    await this.stateManager.save();

    return events;
  }

  private detectChanges(
    previousSnapshot: Record<string, ProjectItem>,
    currentItems: ProjectItem[]
  ): Event[] {
    const events: Event[] = [];
    const currentItemsMap = new Map(currentItems.map(item => [item.id, item]));
    const previousIds = new Set(Object.keys(previousSnapshot));
    const currentIds = new Set(currentItems.map(item => item.id));
    const timestamp = new Date().toISOString();

    // Detect new items
    for (const item of currentItems) {
      if (!previousIds.has(item.id)) {
        events.push(this.createEvent(
          'item_created',
          item,
          null,
          item.status,
          timestamp
        ));
      }
    }

    // Detect deleted items
    for (const id of previousIds) {
      if (!currentIds.has(id)) {
        const previousItem = previousSnapshot[id];
        events.push(this.createEvent(
          'item_deleted',
          previousItem,
          previousItem.status,
          null,
          timestamp
        ));
      }
    }

    // Detect changes
    for (const currentItem of currentItems) {
      const previousItem = previousSnapshot[currentItem.id];
      if (!previousItem) continue;

      // Status change
      if (previousItem.status !== currentItem.status) {
        events.push(this.createEvent(
          'status_changed',
          currentItem,
          previousItem.status,
          currentItem.status,
          timestamp
        ));
      }

      // Assignee change
      const prevAssignees = previousItem.assignees.sort().join(',');
      const currAssignees = currentItem.assignees.sort().join(',');
      if (prevAssignees !== currAssignees) {
        events.push(this.createEvent(
          'assignee_changed',
          currentItem,
          prevAssignees || null,
          currAssignees || null,
          timestamp
        ));
      }

      // General update (title, labels, etc.)
      if (previousItem.updatedAt !== currentItem.updatedAt &&
          previousItem.status === currentItem.status &&
          prevAssignees === currAssignees) {
        events.push(this.createEvent(
          'item_updated',
          currentItem,
          previousItem.title,
          currentItem.title,
          timestamp
        ));
      }
    }

    return events;
  }

  private createEvent(
    type: EventType,
    item: ProjectItem,
    previousValue: string | null,
    newValue: string | null,
    timestamp: string
  ): Event {
    return {
      id: randomUUID(),
      type,
      timestamp,
      itemId: item.id,
      itemTitle: item.title,
      itemNumber: item.number,
      previousValue,
      newValue,
      processed: false
    };
  }

  start(): void {
    if (this.intervalId) {
      return;
    }

    // Initial poll
    this.poll().catch(console.error);

    // Set up interval
    this.intervalId = setInterval(() => {
      this.poll().catch(console.error);
    }, this.pollInterval);
  }

  stop(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }
}
```

**Verification:**

```bash
cat mcp-servers/github-project-watcher/src/poller.ts | wc -l
```

Expected: ~145 lines

---

### Task 1.6: Implement MCP Tools (30 min)

**Files:**
- Create: `mcp-servers/github-project-watcher/src/tools.ts`

**Step 1: Create tools module**

Create `mcp-servers/github-project-watcher/src/tools.ts`:

```typescript
import { z } from 'zod';
import { StateManager } from './state.js';
import { Poller } from './poller.js';
import { ProjectItem, Event } from './types.js';

// Tool input schemas
export const GetBoardStateInputSchema = z.object({
  status: z.enum(['Backlog', 'Todo', 'In Progress', 'In Review', 'Done']).optional()
});

export const MarkEventsProcessedInputSchema = z.object({
  eventIds: z.array(z.string())
});

export const GetVelocityDataInputSchema = z.object({
  sprintCount: z.number().optional().default(5)
});

export interface ToolHandlers {
  get_board_state: (input: z.infer<typeof GetBoardStateInputSchema>) => Promise<{
    projectId: string | null;
    lastPolled: string | null;
    items: ProjectItem[];
    summary: {
      total: number;
      byStatus: Record<string, number>;
    };
  }>;

  get_pending_events: () => Promise<{
    events: Event[];
    count: number;
  }>;

  mark_events_processed: (input: z.infer<typeof MarkEventsProcessedInputSchema>) => Promise<{
    processed: number;
  }>;

  get_velocity_data: (input: z.infer<typeof GetVelocityDataInputSchema>) => Promise<{
    sprints: Array<{
      number: number;
      startDate: string;
      endDate: string;
      committedPoints: number;
      completedPoints: number;
      completedItems: number;
      velocity: number;
    }>;
    averageVelocity: number;
    trend: 'increasing' | 'decreasing' | 'stable';
  }>;

  force_sync: () => Promise<{
    itemCount: number;
    eventsDetected: number;
    lastPolled: string;
  }>;
}

export function createToolHandlers(
  stateManager: StateManager,
  poller: Poller
): ToolHandlers {
  return {
    async get_board_state(input) {
      const state = stateManager.getState();
      let items = Object.values(state.itemsSnapshot);

      if (input.status) {
        items = items.filter(item => item.status === input.status);
      }

      const byStatus: Record<string, number> = {};
      for (const item of Object.values(state.itemsSnapshot)) {
        const status = item.status || 'No Status';
        byStatus[status] = (byStatus[status] || 0) + 1;
      }

      return {
        projectId: state.projectId,
        lastPolled: state.lastPollTimestamp,
        items,
        summary: {
          total: Object.keys(state.itemsSnapshot).length,
          byStatus
        }
      };
    },

    async get_pending_events() {
      const events = stateManager.getUnprocessedEvents();
      return {
        events,
        count: events.length
      };
    },

    async mark_events_processed(input) {
      stateManager.markEventsProcessed(input.eventIds);
      await stateManager.save();
      return {
        processed: input.eventIds.length
      };
    },

    async get_velocity_data(input) {
      const velocityData = stateManager.getVelocityData();
      const sprints = velocityData.sprints
        .slice(-input.sprintCount)
        .map(sprint => ({
          ...sprint,
          velocity: sprint.completedPoints
        }));

      const velocities = sprints.map(s => s.velocity);
      const averageVelocity = velocities.length > 0
        ? velocities.reduce((a, b) => a + b, 0) / velocities.length
        : 0;

      // Calculate trend
      let trend: 'increasing' | 'decreasing' | 'stable' = 'stable';
      if (velocities.length >= 3) {
        const recent = velocities.slice(-3);
        const diffs = [recent[1] - recent[0], recent[2] - recent[1]];
        const avgDiff = diffs.reduce((a, b) => a + b, 0) / diffs.length;

        if (avgDiff > averageVelocity * 0.1) {
          trend = 'increasing';
        } else if (avgDiff < -averageVelocity * 0.1) {
          trend = 'decreasing';
        }
      }

      return {
        sprints,
        averageVelocity: Math.round(averageVelocity * 10) / 10,
        trend
      };
    },

    async force_sync() {
      const events = await poller.poll();
      const state = stateManager.getState();

      return {
        itemCount: Object.keys(state.itemsSnapshot).length,
        eventsDetected: events.length,
        lastPolled: state.lastPollTimestamp || new Date().toISOString()
      };
    }
  };
}

export const toolDefinitions = [
  {
    name: 'get_board_state',
    description: 'Get current state of all issues in GitHub Project. Optionally filter by status.',
    inputSchema: {
      type: 'object',
      properties: {
        status: {
          type: 'string',
          enum: ['Backlog', 'Todo', 'In Progress', 'In Review', 'Done'],
          description: 'Filter items by status'
        }
      }
    }
  },
  {
    name: 'get_pending_events',
    description: 'Get unprocessed events since last check (status changes, new items, updates)',
    inputSchema: {
      type: 'object',
      properties: {}
    }
  },
  {
    name: 'mark_events_processed',
    description: 'Mark events as handled to avoid reprocessing',
    inputSchema: {
      type: 'object',
      properties: {
        eventIds: {
          type: 'array',
          items: { type: 'string' },
          description: 'Array of event IDs to mark as processed'
        }
      },
      required: ['eventIds']
    }
  },
  {
    name: 'get_velocity_data',
    description: 'Get historical velocity metrics for sprint planning',
    inputSchema: {
      type: 'object',
      properties: {
        sprintCount: {
          type: 'number',
          description: 'Number of recent sprints to include (default: 5)'
        }
      }
    }
  },
  {
    name: 'force_sync',
    description: 'Force immediate synchronization with GitHub Projects',
    inputSchema: {
      type: 'object',
      properties: {}
    }
  }
];
```

**Verification:**

```bash
cat mcp-servers/github-project-watcher/src/tools.ts | wc -l
```

Expected: ~175 lines

---

### Task 1.7: Implement MCP Server Entry Point (25 min)

**Files:**
- Create: `mcp-servers/github-project-watcher/src/index.ts`

**Step 1: Create main server file**

Create `mcp-servers/github-project-watcher/src/index.ts`:

```typescript
#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';

import { ConfigSchema, Config } from './types.js';
import { StateManager } from './state.js';
import { GitHubClient } from './github.js';
import { Poller } from './poller.js';
import {
  createToolHandlers,
  toolDefinitions,
  GetBoardStateInputSchema,
  MarkEventsProcessedInputSchema,
  GetVelocityDataInputSchema
} from './tools.js';

function loadConfig(): Config {
  const rawConfig = {
    githubToken: process.env.GITHUB_TOKEN,
    projectNumber: parseInt(process.env.PROJECT_NUMBER || '0', 10),
    projectOwner: process.env.PROJECT_OWNER || '',
    ownerType: process.env.OWNER_TYPE || 'user',
    pollIntervalSeconds: parseInt(process.env.POLL_INTERVAL_SECONDS || '30', 10),
    stateFilePath: process.env.STATE_FILE_PATH || '.github-project-watcher.state.json'
  };

  const result = ConfigSchema.safeParse(rawConfig);
  if (!result.success) {
    console.error('Configuration error:', result.error.format());
    process.exit(1);
  }

  return result.data;
}

async function main() {
  const config = loadConfig();

  // Initialize components
  const stateManager = new StateManager(config.stateFilePath);
  await stateManager.load();

  const githubClient = new GitHubClient(config);
  const poller = new Poller(githubClient, stateManager, config.pollIntervalSeconds);
  const toolHandlers = createToolHandlers(stateManager, poller);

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

  // Register tool handlers
  server.setRequestHandler(ListToolsRequestSchema, async () => ({
    tools: toolDefinitions
  }));

  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;

    try {
      let result: unknown;

      switch (name) {
        case 'get_board_state':
          result = await toolHandlers.get_board_state(
            GetBoardStateInputSchema.parse(args || {})
          );
          break;

        case 'get_pending_events':
          result = await toolHandlers.get_pending_events();
          break;

        case 'mark_events_processed':
          result = await toolHandlers.mark_events_processed(
            MarkEventsProcessedInputSchema.parse(args)
          );
          break;

        case 'get_velocity_data':
          result = await toolHandlers.get_velocity_data(
            GetVelocityDataInputSchema.parse(args || {})
          );
          break;

        case 'force_sync':
          result = await toolHandlers.force_sync();
          break;

        default:
          throw new Error(`Unknown tool: ${name}`);
      }

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(result, null, 2)
          }
        ]
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      return {
        content: [
          {
            type: 'text',
            text: `Error: ${message}`
          }
        ],
        isError: true
      };
    }
  });

  // Start background polling
  poller.start();

  // Prune old events periodically
  setInterval(() => {
    stateManager.pruneOldEvents(7);
  }, 24 * 60 * 60 * 1000); // Daily

  // Handle shutdown
  process.on('SIGINT', async () => {
    poller.stop();
    await stateManager.save();
    process.exit(0);
  });

  process.on('SIGTERM', async () => {
    poller.stop();
    await stateManager.save();
    process.exit(0);
  });

  // Start server
  const transport = new StdioServerTransport();
  await server.connect(transport);

  console.error('GitHub Project Watcher MCP Server started');
}

main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
```

**Verification:**

```bash
cat mcp-servers/github-project-watcher/src/index.ts | wc -l
```

Expected: ~140 lines

---

### Task 1.8: Create MCP Server README (15 min)

**Files:**
- Create: `mcp-servers/github-project-watcher/README.md`

**Step 1: Create README**

Create `mcp-servers/github-project-watcher/README.md`:

```markdown
# GitHub Project Watcher MCP Server

An MCP (Model Context Protocol) server that maintains real-time synchronization with GitHub Projects for the Scrum-Claude framework.

## Features

- **Real-time Sync**: Polls GitHub Projects API at configurable intervals
- **Event Detection**: Detects status changes, new items, updates, and deletions
- **State Persistence**: Maintains state between sessions in a local JSON file
- **Velocity Tracking**: Stores historical sprint velocity data

## Installation

```bash
cd mcp-servers/github-project-watcher
npm install
npm run build
```

## Configuration

### Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `GITHUB_TOKEN` | Yes | - | GitHub Personal Access Token with `project` and `repo` scopes |
| `PROJECT_NUMBER` | Yes | - | GitHub Project number |
| `PROJECT_OWNER` | Yes | - | GitHub username or organization name |
| `OWNER_TYPE` | No | `user` | Either `user` or `organization` |
| `POLL_INTERVAL_SECONDS` | No | `30` | Polling interval in seconds |
| `STATE_FILE_PATH` | No | `.github-project-watcher.state.json` | Path to state file |

### Claude Code Configuration

Add to your `.claude/settings.json`:

```json
{
  "mcpServers": {
    "github-project-watcher": {
      "command": "node",
      "args": ["./mcp-servers/github-project-watcher/dist/index.js"],
      "env": {
        "GITHUB_TOKEN": "${GITHUB_TOKEN}",
        "PROJECT_NUMBER": "1",
        "PROJECT_OWNER": "your-username",
        "OWNER_TYPE": "user",
        "POLL_INTERVAL_SECONDS": "30"
      }
    }
  }
}
```

## Tools

### get_board_state

Get current state of all issues in GitHub Project.

**Input:**
```json
{
  "status": "In Progress"  // Optional: filter by status
}
```

**Output:**
```json
{
  "projectId": "PVT_...",
  "lastPolled": "2024-01-15T10:30:00Z",
  "items": [...],
  "summary": {
    "total": 15,
    "byStatus": {
      "Backlog": 5,
      "Todo": 3,
      "In Progress": 2,
      "In Review": 1,
      "Done": 4
    }
  }
}
```

### get_pending_events

Get unprocessed events since last check.

**Output:**
```json
{
  "events": [
    {
      "id": "...",
      "type": "status_changed",
      "timestamp": "2024-01-15T10:30:00Z",
      "itemId": "...",
      "itemTitle": "Implement feature X",
      "itemNumber": 42,
      "previousValue": "Todo",
      "newValue": "In Progress",
      "processed": false
    }
  ],
  "count": 1
}
```

### mark_events_processed

Mark events as handled.

**Input:**
```json
{
  "eventIds": ["event-id-1", "event-id-2"]
}
```

### get_velocity_data

Get historical velocity metrics.

**Input:**
```json
{
  "sprintCount": 5  // Optional: number of sprints to include
}
```

**Output:**
```json
{
  "sprints": [
    {
      "number": 1,
      "startDate": "2024-01-01",
      "endDate": "2024-01-14",
      "committedPoints": 20,
      "completedPoints": 18,
      "completedItems": 8,
      "velocity": 18
    }
  ],
  "averageVelocity": 18.5,
  "trend": "stable"
}
```

### force_sync

Force immediate synchronization with GitHub.

**Output:**
```json
{
  "itemCount": 15,
  "eventsDetected": 2,
  "lastPolled": "2024-01-15T10:30:00Z"
}
```

## Development

```bash
# Run in development mode
npm run dev

# Run tests
npm test

# Build
npm run build
```

## State File

The server maintains state in a JSON file (default: `.github-project-watcher.state.json`):

```json
{
  "version": 1,
  "projectId": "PVT_...",
  "projectNumber": 1,
  "lastPollTimestamp": "2024-01-15T10:30:00Z",
  "itemsSnapshot": { ... },
  "events": [ ... ],
  "velocityData": {
    "sprints": [ ... ]
  }
}
```

**Important:** Add this file to `.gitignore` as it contains local state.
```

**Verification:**

```bash
cat mcp-servers/github-project-watcher/README.md | wc -l
```

Expected: ~170 lines

---

### Task 1.9: Write Unit Tests for State Manager (20 min)

**Files:**
- Create: `mcp-servers/github-project-watcher/src/state.test.ts`

**Step 1: Create test file**

Create `mcp-servers/github-project-watcher/src/state.test.ts`:

```typescript
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { StateManager } from './state.js';
import * as fs from 'fs/promises';
import * as path from 'path';
import { ProjectItem, Event } from './types.js';

const TEST_STATE_FILE = '.test-state.json';

describe('StateManager', () => {
  let stateManager: StateManager;

  beforeEach(async () => {
    stateManager = new StateManager(TEST_STATE_FILE);
  });

  afterEach(async () => {
    try {
      await fs.unlink(TEST_STATE_FILE);
    } catch {
      // Ignore if file doesn't exist
    }
  });

  describe('load', () => {
    it('should create default state when file does not exist', async () => {
      await stateManager.load();
      const state = stateManager.getState();

      expect(state.version).toBe(1);
      expect(state.projectId).toBeNull();
      expect(state.events).toEqual([]);
    });

    it('should load existing state from file', async () => {
      const existingState = {
        version: 1,
        projectId: 'PVT_test',
        projectNumber: 1,
        lastPollTimestamp: '2024-01-01T00:00:00Z',
        itemsSnapshot: {},
        events: [],
        velocityData: { sprints: [] }
      };

      await fs.writeFile(TEST_STATE_FILE, JSON.stringify(existingState));
      await stateManager.load();

      const state = stateManager.getState();
      expect(state.projectId).toBe('PVT_test');
    });
  });

  describe('setProjectInfo', () => {
    it('should update project info', async () => {
      await stateManager.load();
      stateManager.setProjectInfo('PVT_new', 5);

      const state = stateManager.getState();
      expect(state.projectId).toBe('PVT_new');
      expect(state.projectNumber).toBe(5);
    });
  });

  describe('updateItemsSnapshot', () => {
    it('should update items snapshot', async () => {
      await stateManager.load();

      const items: ProjectItem[] = [
        {
          id: 'item1',
          contentId: 'content1',
          title: 'Test Item',
          number: 1,
          status: 'Todo',
          assignees: ['user1'],
          labels: ['bug'],
          createdAt: '2024-01-01T00:00:00Z',
          updatedAt: '2024-01-01T00:00:00Z',
          type: 'Issue'
        }
      ];

      stateManager.updateItemsSnapshot(items);

      const snapshot = stateManager.getItemsSnapshot();
      expect(Object.keys(snapshot)).toHaveLength(1);
      expect(snapshot['item1'].title).toBe('Test Item');
    });
  });

  describe('events', () => {
    it('should add and retrieve events', async () => {
      await stateManager.load();

      const event: Event = {
        id: 'event1',
        type: 'status_changed',
        timestamp: '2024-01-01T00:00:00Z',
        itemId: 'item1',
        itemTitle: 'Test',
        itemNumber: 1,
        previousValue: 'Todo',
        newValue: 'In Progress',
        processed: false
      };

      stateManager.addEvent(event);

      const unprocessed = stateManager.getUnprocessedEvents();
      expect(unprocessed).toHaveLength(1);
      expect(unprocessed[0].id).toBe('event1');
    });

    it('should mark events as processed', async () => {
      await stateManager.load();

      const event: Event = {
        id: 'event1',
        type: 'status_changed',
        timestamp: '2024-01-01T00:00:00Z',
        itemId: 'item1',
        itemTitle: 'Test',
        itemNumber: 1,
        previousValue: 'Todo',
        newValue: 'In Progress',
        processed: false
      };

      stateManager.addEvent(event);
      stateManager.markEventsProcessed(['event1']);

      const unprocessed = stateManager.getUnprocessedEvents();
      expect(unprocessed).toHaveLength(0);
    });
  });

  describe('velocity', () => {
    it('should add sprint velocity data', async () => {
      await stateManager.load();

      stateManager.addSprintVelocity({
        number: 1,
        startDate: '2024-01-01',
        endDate: '2024-01-14',
        committedPoints: 20,
        completedPoints: 18,
        completedItems: 8
      });

      const velocityData = stateManager.getVelocityData();
      expect(velocityData.sprints).toHaveLength(1);
      expect(velocityData.sprints[0].completedPoints).toBe(18);
    });
  });
});
```

**Verification:**

```bash
cat mcp-servers/github-project-watcher/src/state.test.ts | wc -l
```

Expected: ~145 lines

---

### Task 1.10: Write Unit Tests for Poller (20 min)

**Files:**
- Create: `mcp-servers/github-project-watcher/src/poller.test.ts`

**Step 1: Create test file**

Create `mcp-servers/github-project-watcher/src/poller.test.ts`:

```typescript
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { Poller } from './poller.js';
import { StateManager } from './state.js';
import { GitHubClient } from './github.js';
import { ProjectItem } from './types.js';

// Mock dependencies
vi.mock('./github.js');
vi.mock('./state.js');

describe('Poller', () => {
  let poller: Poller;
  let mockGitHubClient: GitHubClient;
  let mockStateManager: StateManager;

  beforeEach(() => {
    mockStateManager = {
      getState: vi.fn().mockReturnValue({
        projectId: null,
        projectNumber: 1,
        itemsSnapshot: {}
      }),
      setProjectInfo: vi.fn(),
      getItemsSnapshot: vi.fn().mockReturnValue({}),
      updateItemsSnapshot: vi.fn(),
      addEvent: vi.fn(),
      save: vi.fn()
    } as unknown as StateManager;

    mockGitHubClient = {
      getProjectItems: vi.fn()
    } as unknown as GitHubClient;

    poller = new Poller(mockGitHubClient, mockStateManager, 30);
  });

  describe('poll', () => {
    it('should detect new items', async () => {
      const newItem: ProjectItem = {
        id: 'item1',
        contentId: 'content1',
        title: 'New Item',
        number: 1,
        status: 'Todo',
        assignees: [],
        labels: [],
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z',
        type: 'Issue'
      };

      vi.mocked(mockGitHubClient.getProjectItems).mockResolvedValue({
        projectId: 'PVT_test',
        items: [newItem]
      });

      const events = await poller.poll();

      expect(events).toHaveLength(1);
      expect(events[0].type).toBe('item_created');
      expect(events[0].itemTitle).toBe('New Item');
    });

    it('should detect status changes', async () => {
      const existingItem: ProjectItem = {
        id: 'item1',
        contentId: 'content1',
        title: 'Existing Item',
        number: 1,
        status: 'Todo',
        assignees: [],
        labels: [],
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z',
        type: 'Issue'
      };

      const updatedItem: ProjectItem = {
        ...existingItem,
        status: 'In Progress',
        updatedAt: '2024-01-02T00:00:00Z'
      };

      vi.mocked(mockStateManager.getItemsSnapshot).mockReturnValue({
        item1: existingItem
      });

      vi.mocked(mockGitHubClient.getProjectItems).mockResolvedValue({
        projectId: 'PVT_test',
        items: [updatedItem]
      });

      const events = await poller.poll();

      expect(events).toHaveLength(1);
      expect(events[0].type).toBe('status_changed');
      expect(events[0].previousValue).toBe('Todo');
      expect(events[0].newValue).toBe('In Progress');
    });

    it('should detect deleted items', async () => {
      const existingItem: ProjectItem = {
        id: 'item1',
        contentId: 'content1',
        title: 'Deleted Item',
        number: 1,
        status: 'Todo',
        assignees: [],
        labels: [],
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z',
        type: 'Issue'
      };

      vi.mocked(mockStateManager.getItemsSnapshot).mockReturnValue({
        item1: existingItem
      });

      vi.mocked(mockGitHubClient.getProjectItems).mockResolvedValue({
        projectId: 'PVT_test',
        items: []
      });

      const events = await poller.poll();

      expect(events).toHaveLength(1);
      expect(events[0].type).toBe('item_deleted');
    });

    it('should detect assignee changes', async () => {
      const existingItem: ProjectItem = {
        id: 'item1',
        contentId: 'content1',
        title: 'Item',
        number: 1,
        status: 'Todo',
        assignees: ['user1'],
        labels: [],
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z',
        type: 'Issue'
      };

      const updatedItem: ProjectItem = {
        ...existingItem,
        assignees: ['user2'],
        updatedAt: '2024-01-02T00:00:00Z'
      };

      vi.mocked(mockStateManager.getItemsSnapshot).mockReturnValue({
        item1: existingItem
      });

      vi.mocked(mockGitHubClient.getProjectItems).mockResolvedValue({
        projectId: 'PVT_test',
        items: [updatedItem]
      });

      const events = await poller.poll();

      expect(events).toHaveLength(1);
      expect(events[0].type).toBe('assignee_changed');
    });
  });
});
```

**Verification:**

```bash
cat mcp-servers/github-project-watcher/src/poller.test.ts | wc -l
```

Expected: ~155 lines

---

## Phase 2: Commands

### Task 2.1: Create /agile:status Command (25 min)

**Files:**
- Create: `commands/status.md`

**Step 1: Create command file**

Create `commands/status.md`:

```markdown
---
allowed-tools: Read, Bash(gh:*), mcp__github-project-watcher__*
description: Show dashboard of current sprint status with real-time GitHub Projects data
---

# Sprint Status Dashboard

## Prerequisites

Check configuration:
!`cat .scrum-claude.json 2>/dev/null || echo "ERROR: Run /agile:setup first"`

## Gather Data

### 1. Sync with GitHub Projects

Use MCP tool `github-project-watcher.get_board_state` to get current board state.

### 2. Get Pending Events

Use MCP tool `github-project-watcher.get_pending_events` to check for recent changes.

### 3. Get Velocity Data

Use MCP tool `github-project-watcher.get_velocity_data` to get historical velocity.

### 4. Git Activity

```bash
# Recent commits
git log --since='24 hours ago' --oneline --all | head -10

# Open PRs
gh pr list --state open --limit 5
```

## Generate Dashboard

# Sprint Dashboard

**Sprint [N]** | Day X of Y | [On Track / At Risk / Behind]

---

## Board Summary

| Status | Count | Items |
|--------|-------|-------|
| Backlog | X | - |
| Todo | X | #1, #2, #3 |
| In Progress | X | #4 (assignee) |
| In Review | X | #5 |
| Done | X | - |

---

## Recent Activity (Last 24h)

### Events from MCP
- [timestamp] #42 moved from Todo -> In Progress
- [timestamp] #43 created
- [timestamp] #40 moved from In Review -> Done

### Git Activity
- X commits
- X PRs opened
- X PRs merged

---

## Sprint Progress

```
Progress: [=========>          ] 45%

Items:   5/11 done
Points:  18/40 done (estimated)
Days:    7/14 remaining
```

---

## Velocity

| Sprint | Committed | Completed | Velocity |
|--------|-----------|-----------|----------|
| S1 | 20 | 18 | 18 |
| S2 | 22 | 20 | 20 |
| S3 | 21 | 19 | 19 |

**Average Velocity:** 19 points
**Trend:** Stable

---

## Alerts

### Blockers
- #XX blocked by [reason]

### At Risk
- #XX in progress for >2 days
- #XX in review for >24h

### Needs Attention
- High priority items not started: #XX, #YY

---

## Quick Actions

- Start work: Use `/agile:move-issue` skill
- Run standup: `/agile:daily-standup`
- Force sync: `/agile:sync`

---

## Reference

See workflow: `/workflows/daily-standup-flow.md`
```

**Verification:**

```bash
cat commands/status.md | head -10
```

Expected: Frontmatter with allowed-tools including mcp__github-project-watcher__*

---

### Task 2.2: Create /agile:sync Command (20 min)

**Files:**
- Create: `commands/sync.md`

**Step 1: Create command file**

Create `commands/sync.md`:

```markdown
---
allowed-tools: Read, Bash(gh:*), mcp__github-project-watcher__*
description: Force synchronization with GitHub Projects and show sync results
---

# Sync with GitHub Projects

## Prerequisites

Check configuration:
!`cat .scrum-claude.json 2>/dev/null || echo "ERROR: Run /agile:setup first"`

## Execute Sync

### 1. Force Sync via MCP

Use MCP tool `github-project-watcher.force_sync` to force immediate synchronization.

This will:
- Poll GitHub Projects API immediately
- Detect any changes since last sync
- Update local state

### 2. Get Sync Results

After sync, use `github-project-watcher.get_pending_events` to see what changed.

### 3. Process Events (Optional)

If there are pending events, mark them as processed after reviewing:

Use `github-project-watcher.mark_events_processed` with the event IDs.

## Report Results

# Sync Complete

**Last synced:** [timestamp]
**Items found:** [count]
**Events detected:** [count]

---

## Changes Since Last Sync

### Status Changes
| Item | From | To | Time |
|------|------|-----|------|
| #XX - Title | Todo | In Progress | HH:MM |

### New Items
- #XX - New issue title

### Updated Items
- #XX - Updated title or assignee

### Deleted Items
- #XX - Removed from project

---

## Current Board State

| Status | Count |
|--------|-------|
| Backlog | X |
| Todo | X |
| In Progress | X |
| In Review | X |
| Done | X |

**Total items:** XX

---

## Next Steps

- View full status: `/agile:status`
- Run daily standup: `/agile:daily-standup`
- Start planning: `/agile:sprint-planning`
```

**Verification:**

```bash
cat commands/sync.md | head -10
```

Expected: Frontmatter with mcp tools

---

## Phase 3: Hook - Session Start Daily Sync

### Task 3.1: Create Daily Sync Hook Script (20 min)

**Files:**
- Create: `hooks/daily-sync.sh`
- Modify: `hooks/hooks.json`

**Step 1: Create hook script**

Create `hooks/daily-sync.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail

# Daily Sync Hook
# Runs on session start to sync with GitHub Projects

# Check if scrum-claude is configured
if [ ! -f ".scrum-claude.json" ]; then
  cat <<EOF
{
  "hookSpecificOutput": {
    "hookEventName": "SessionStart",
    "additionalContext": "# Scrum-Claude Not Configured\n\nRun \`/agile:setup\` to configure GitHub Projects integration."
  }
}
EOF
  exit 0
fi

# Read configuration
CONFIG=$(cat .scrum-claude.json)
PROJECT_NUM=$(echo "$CONFIG" | jq -r '.github.project.number // empty')

if [ -z "$PROJECT_NUM" ]; then
  cat <<EOF
{
  "hookSpecificOutput": {
    "hookEventName": "SessionStart",
    "additionalContext": "# GitHub Project Not Configured\n\nRun \`/agile:setup\` to configure your GitHub Project."
  }
}
EOF
  exit 0
fi

# Gather git context
CURRENT_BRANCH=$(git branch --show-current 2>/dev/null || echo "N/A")
GIT_STATUS=$(git status --short 2>/dev/null | head -5 || echo "Clean")
RECENT_COMMITS=$(git log --since='24 hours ago' --oneline --all 2>/dev/null | head -5 || echo "None")

# Try to get open PRs (may fail if gh not authenticated)
OPEN_PRS=$(gh pr list --state open --limit 3 2>/dev/null || echo "Unable to fetch")

# Build context message
cat <<EOF
{
  "hookSpecificOutput": {
    "hookEventName": "SessionStart",
    "additionalContext": "# Daily Scrum Context\n\n## Git Status\n- **Branch:** $CURRENT_BRANCH\n- **Working Directory:**\n\`\`\`\n$GIT_STATUS\n\`\`\`\n\n## Recent Activity (24h)\n\`\`\`\n$RECENT_COMMITS\n\`\`\`\n\n## Open PRs\n\`\`\`\n$OPEN_PRS\n\`\`\`\n\n---\n\n**Tip:** Run \`/agile:sync\` to sync with GitHub Projects and see pending events.\n\nRun \`/agile:status\` for full sprint dashboard."
  }
}
EOF

exit 0
```

**Step 2: Make executable**

```bash
chmod +x hooks/daily-sync.sh
```

**Step 3: Update hooks.json**

Modify `hooks/hooks.json` to include the daily-sync hook in SessionStart:

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Write|Edit",
        "hooks": [
          {
            "type": "command",
            "command": "\"$CLAUDE_PLUGIN_ROOT\"/hooks/pre-write-check.sh",
            "timeout": 10
          }
        ]
      },
      {
        "matcher": "Bash",
        "hooks": [
          {
            "type": "command",
            "command": "\"$CLAUDE_PLUGIN_ROOT\"/hooks/bash-validator.sh"
          }
        ]
      }
    ],
    "PostToolUse": [
      {
        "matcher": "Write|Edit",
        "hooks": [
          {
            "type": "command",
            "command": "\"$CLAUDE_PLUGIN_ROOT\"/hooks/auto-format.sh"
          }
        ]
      }
    ],
    "SessionStart": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "\"$CLAUDE_PLUGIN_ROOT\"/hooks/daily-context.sh"
          },
          {
            "type": "command",
            "command": "\"$CLAUDE_PLUGIN_ROOT\"/hooks/daily-sync.sh"
          }
        ]
      }
    ],
    "Stop": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "\"$CLAUDE_PLUGIN_ROOT\"/hooks/quality-gate.sh"
          }
        ]
      }
    ]
  }
}
```

**Verification:**

```bash
ls -la hooks/daily-sync.sh
cat hooks/hooks.json | jq '.hooks.SessionStart'
```

Expected: Executable script and updated hooks.json

---

## Phase 4: Skill - velocity/

### Task 4.1: Create Velocity Skill (25 min)

**Files:**
- Create: `skills/velocity/SKILL.md`

**Step 1: Create skill file**

Create `skills/velocity/SKILL.md`:

```markdown
---
name: velocity
description: Calculate and track sprint velocity metrics. Use for sprint planning to predict capacity based on historical performance.
---

# Velocity Skill

Track and analyze team velocity to improve sprint planning accuracy.

## Purpose

- Calculate completed points per sprint
- Track velocity trends over time
- Predict capacity for upcoming sprints
- Measure estimation accuracy

## When to Use

1. **Sprint Planning**: To determine how many points to commit
2. **Sprint Review**: To record completed velocity
3. **Retrospective**: To analyze velocity trends
4. **Forecasting**: To estimate delivery dates

## Data Sources

### Primary: MCP Server

Use `github-project-watcher.get_velocity_data` tool to retrieve:
- Historical sprint velocities
- Average velocity
- Trend (increasing/decreasing/stable)

### Secondary: Configuration

From `.scrum-claude.json`:
```json
{
  "velocity": {
    "history": [18, 20, 19],
    "average": 19
  }
}
```

## Calculations

### Average Velocity

```
Average = Sum(completed_points per sprint) / Number of sprints
```

Use last 3-5 sprints for most relevant average.

### Velocity Range

```
Optimistic = Max velocity from last 5 sprints
Pessimistic = Min velocity from last 5 sprints
Realistic = Average velocity
```

### Capacity Prediction

```
Predicted Capacity = Average Velocity * Capacity Factor

Where Capacity Factor accounts for:
- Holidays/PTO (reduce by %)
- New team members (reduce by 10-20%)
- Technical debt work (reduce by %)
```

### Commitment Recommendation

```
Safe Commitment = Pessimistic Velocity * 0.9
Normal Commitment = Average Velocity
Stretch Commitment = Optimistic Velocity * 0.9
```

## Output Format

### Sprint Velocity Summary

| Sprint | Committed | Completed | Accuracy |
|--------|-----------|-----------|----------|
| S1 | 20 | 18 | 90% |
| S2 | 22 | 20 | 91% |
| S3 | 20 | 19 | 95% |

**Average Velocity:** 19 points
**Average Accuracy:** 92%
**Trend:** Stable

### Capacity Recommendation

For Sprint 4:
- **Safe:** 17 points (90% confidence)
- **Normal:** 19 points (70% confidence)
- **Stretch:** 21 points (50% confidence)

## Updating Velocity

### After Sprint Completion

1. Count completed items in "Done" column
2. Sum story points (if using points)
3. Record in MCP state via `github-project-watcher`
4. Update `.scrum-claude.json` if needed

### Recording Command

```bash
# Get current config
CONFIG=$(cat .scrum-claude.json)

# Add new velocity
echo "$CONFIG" | jq '.velocity.history += [NEW_VELOCITY]' > .scrum-claude.json

# Recalculate average
NEW_AVG=$(echo "$CONFIG" | jq '[.velocity.history[]] | add / length')
echo "$CONFIG" | jq ".velocity.average = $NEW_AVG" > .scrum-claude.json
```

## Integration Points

- **/agile:sprint-planning**: Uses velocity for capacity calculation
- **/agile:retrospective**: Records completed velocity
- **/agile:status**: Shows current velocity trend
- **MCP Server**: Stores velocity history

## Best Practices

1. **Consistency**: Count velocity the same way every sprint
2. **Normalize**: If team size changes, adjust historical data
3. **Exclude Outliers**: Don't let one bad sprint skew averages
4. **Context Matters**: Note unusual circumstances (holidays, incidents)
5. **Track Accuracy**: Monitor estimation accuracy over time
```

**Verification:**

```bash
cat skills/velocity/SKILL.md | head -10
```

Expected: Skill frontmatter with name and description

---

## Phase 5: Integration and Testing

### Task 5.1: Update Plugin Configuration for MCP (15 min)

**Files:**
- Modify: `schemas/scrum-claude.schema.json`

**Step 1: Add MCP configuration to schema**

Add to `schemas/scrum-claude.schema.json` the MCP-related configuration:

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "Scrum Claude Configuration",
  "type": "object",
  "properties": {
    "version": {
      "type": "string",
      "description": "Configuration version"
    },
    "github": {
      "type": "object",
      "properties": {
        "project": {
          "type": "object",
          "properties": {
            "number": { "type": "integer" },
            "owner": { "type": "string" },
            "ownerType": { "enum": ["user", "organization"] }
          },
          "required": ["number", "owner"]
        }
      }
    },
    "sprint": {
      "type": "object",
      "properties": {
        "durationDays": { "type": "integer", "default": 14 },
        "currentNumber": { "type": "integer" }
      }
    },
    "velocity": {
      "type": "object",
      "properties": {
        "history": {
          "type": "array",
          "items": { "type": "number" }
        },
        "average": { "type": "number" }
      }
    },
    "mcp": {
      "type": "object",
      "properties": {
        "pollIntervalSeconds": { "type": "integer", "default": 30 },
        "eventRetentionDays": { "type": "integer", "default": 7 },
        "stateFilePath": { "type": "string" }
      }
    }
  }
}
```

**Verification:**

```bash
cat schemas/scrum-claude.schema.json | jq '.properties.mcp'
```

Expected: MCP configuration schema

---

### Task 5.2: Create Example .claude/settings.json (15 min)

**Files:**
- Create: `examples/claude-settings-with-mcp.json`

**Step 1: Create example file**

Create `examples/claude-settings-with-mcp.json`:

```json
{
  "mcpServers": {
    "github-project-watcher": {
      "command": "node",
      "args": ["./mcp-servers/github-project-watcher/dist/index.js"],
      "env": {
        "GITHUB_TOKEN": "${GITHUB_TOKEN}",
        "PROJECT_NUMBER": "1",
        "PROJECT_OWNER": "your-username",
        "OWNER_TYPE": "user",
        "POLL_INTERVAL_SECONDS": "30",
        "STATE_FILE_PATH": ".github-project-watcher.state.json"
      }
    }
  },
  "hooks": {
    "SessionStart": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "\"$CLAUDE_PROJECT_DIR\"/.claude/hooks/daily-sync.sh"
          }
        ]
      }
    ]
  }
}
```

**Verification:**

```bash
cat examples/claude-settings-with-mcp.json | jq .
```

Expected: Valid JSON with mcpServers configuration

---

### Task 5.3: Build and Test MCP Server (20 min)

**Step 1: Install dependencies**

```bash
cd mcp-servers/github-project-watcher
npm install
```

**Step 2: Run tests**

```bash
npm test
```

Expected: All tests pass

**Step 3: Build**

```bash
npm run build
```

**Step 4: Verify build**

```bash
ls -la dist/
```

Expected: Compiled JavaScript files in dist/

---

### Task 5.4: Integration Test - Manual Verification (30 min)

**Step 1: Set up test environment**

```bash
# Export required environment variables
export GITHUB_TOKEN="your-token"
export PROJECT_NUMBER="1"
export PROJECT_OWNER="your-username"
export OWNER_TYPE="user"

# Run MCP server directly
node mcp-servers/github-project-watcher/dist/index.js
```

**Step 2: Test with Claude Code**

1. Add MCP server to `.claude/settings.json`
2. Start new Claude Code session
3. Run `/agile:status`
4. Run `/agile:sync`
5. Verify data from GitHub Projects appears

**Expected Behavior:**
- Session start shows daily sync context
- `/agile:status` shows board summary with real data
- `/agile:sync` forces sync and shows changes
- Velocity data is retrieved and displayed

---

## Summary

| Phase | Tasks | Estimated Time |
|-------|-------|----------------|
| 1. MCP Server | 10 tasks | 3.5 hours |
| 2. Commands | 2 tasks | 45 min |
| 3. Hook | 1 task | 20 min |
| 4. Skill | 1 task | 25 min |
| 5. Integration | 4 tasks | 1.5 hours |

**Total: 18 tasks, ~6.5 hours**

## Files Created

### MCP Server (9 files)
- `mcp-servers/github-project-watcher/package.json`
- `mcp-servers/github-project-watcher/tsconfig.json`
- `mcp-servers/github-project-watcher/.gitignore`
- `mcp-servers/github-project-watcher/src/types.ts`
- `mcp-servers/github-project-watcher/src/state.ts`
- `mcp-servers/github-project-watcher/src/github.ts`
- `mcp-servers/github-project-watcher/src/poller.ts`
- `mcp-servers/github-project-watcher/src/tools.ts`
- `mcp-servers/github-project-watcher/src/index.ts`
- `mcp-servers/github-project-watcher/README.md`
- `mcp-servers/github-project-watcher/src/state.test.ts`
- `mcp-servers/github-project-watcher/src/poller.test.ts`

### Commands (2 files)
- `commands/status.md`
- `commands/sync.md`

### Hooks (1 file + 1 modification)
- `hooks/daily-sync.sh` (new)
- `hooks/hooks.json` (modified)

### Skills (1 file)
- `skills/velocity/SKILL.md`

### Configuration (2 files)
- `schemas/scrum-claude.schema.json` (modified)
- `examples/claude-settings-with-mcp.json` (new)

---

## Dependencies

- Node.js >= 18
- npm >= 9
- GitHub CLI (gh) authenticated
- GitHub Personal Access Token with `project` and `repo` scopes

## Next Sprint (Sprint 2: Execution Engine)

After completing Sprint 1, the next sprint will build:
- `/agile:execute` command
- `execute-task/` skill
- `quality-gate/` skill
- `approval-request/` skill
- `execute-sprint-flow.md` workflow
- `quality-gate-flow.md` workflow
