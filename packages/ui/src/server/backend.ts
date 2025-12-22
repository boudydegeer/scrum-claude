/**
 * Backend adapter for Scrum Claude UI
 *
 * This module wraps the LocalBackend from the MCP server to work with the UI.
 * It handles initialization, configuration loading, and provides a clean interface.
 */

import * as fs from 'fs/promises';
import * as path from 'path';
import * as os from 'os';
import { glob } from 'glob';
import * as yaml from 'yaml';

// ============================================================================
// Types (adapted from mcp-servers/github-project-watcher/src/types.ts)
// ============================================================================

export interface ProjectEvent {
  id: string;
  type: 'issue_moved' | 'issue_created' | 'issue_updated' | 'issue_closed';
  issueNumber: number;
  issueTitle: string;
  fromStatus?: string;
  toStatus?: string;
  timestamp: string;
  processed: boolean;
}

export interface ProjectIssue {
  id: string;
  number: number;
  title: string;
  status: string;
  assignee?: string;
  labels: string[];
  estimate?: number;
  priority?: string;
  sprint?: number | null;
  updatedAt: string;
  description?: string;
}

export interface BoardState {
  projectId: string;
  projectNumber: number;
  owner: string;
  issues: ProjectIssue[];
  lastPolled: string;
}

export interface VelocityData {
  sprintNumber: number;
  pointsCommitted: number;
  pointsCompleted: number;
  startDate: string;
  endDate: string;
}

// ============================================================================
// Workflow Types
// ============================================================================

export interface StatusTransition {
  transitions: string[];
}

export interface WorkflowConfig {
  statuses: Record<string, StatusTransition>;
}

export interface CeremonyStatus {
  status: 'pending' | 'in_progress' | 'completed';
  lastRun?: string;
  completedAt?: string;
  scheduledFor?: string;
}

export interface CeremoniesState {
  sprintPlanning: CeremonyStatus;
  dailyStandup: CeremonyStatus;
  sprintReview: CeremonyStatus;
  sprintRetrospective: CeremonyStatus;
  backlogRefinement: CeremonyStatus;
  estimation: CeremonyStatus;
  release: CeremonyStatus & {
    version?: string;
    targetDate?: string;
    issues?: number[];
  };
}

export interface ProcessState {
  currentSprint: number;
  sprintPhase: 'planning' | 'execution' | 'review' | 'retrospective';
  ceremonies: CeremoniesState;
}

export interface TransitionResult {
  valid: boolean;
  error?: string;
  allowedTransitions?: string[];
}

export interface CreateIssueData {
  title: string;
  description?: string;
  status?: string;
  labels?: string[];
  estimate?: number;
  priority?: string;
  sprint?: number | null;
  assignee?: string;
}

export interface SyncResult {
  issueCount: number;
  newEvents: ProjectEvent[];
}

// ============================================================================
// Sprint Types
// ============================================================================

export interface Sprint {
  number: number;
  name: string;
  goal?: string;
  startDate: string;
  endDate: string;
  status: 'planning' | 'active' | 'completed';
  velocity?: {
    committed: number;
    completed: number;
  };
}

// ============================================================================
// Backend Interface
// ============================================================================

export interface Backend {
  readonly type: 'local';
  readonly basePath: string;

  // Board operations
  getBoardState(): Promise<BoardState>;
  syncBoard(): Promise<SyncResult>;

  // Issue operations
  getIssue(issueNumber: number): Promise<ProjectIssue | null>;
  getIssueWithDescription(issueNumber: number): Promise<ProjectIssue | null>;
  createIssue(data: CreateIssueData): Promise<ProjectIssue>;
  updateIssue(issueNumber: number, data: Partial<ProjectIssue>): Promise<ProjectIssue>;
  deleteIssue(issueNumber: number): Promise<void>;
  moveIssue(issueNumber: number, toStatus: string): Promise<TransitionResult>;

  // Backlog operations
  getBacklog(): Promise<ProjectIssue[]>;
  getSprintIssues(sprintNumber: number): Promise<ProjectIssue[]>;
  assignToSprint(issueNumber: number, sprintNumber: number | null): Promise<void>;

  // Sprint operations
  getSprints(): Promise<Sprint[]>;
  getSprint(sprintNumber: number): Promise<Sprint | null>;
  createSprint(data: Omit<Sprint, 'number'>): Promise<Sprint>;
  updateSprint(sprintNumber: number, data: Partial<Sprint>): Promise<Sprint>;

  // Event operations
  getEvents(includeProcessed?: boolean): Promise<ProjectEvent[]>;
  markEventsProcessed(eventIds: string[] | 'all'): Promise<number>;

  // Velocity operations
  getVelocityData(): Promise<VelocityData[]>;
  getAverageVelocity(): Promise<number>;
  recordVelocity(data: VelocityData): Promise<void>;

  // Process state operations
  getProcessState(): Promise<ProcessState>;
  updateProcessState(updates: Partial<ProcessState>): Promise<void>;
  updateCeremony(ceremony: keyof CeremoniesState, status: Partial<CeremonyStatus>): Promise<void>;

  // Workflow operations
  validateTransition(fromStatus: string, toStatus: string): TransitionResult;
  getAllowedTransitions(fromStatus: string): string[];
  getWorkflowConfig(): WorkflowConfig;
}

// ============================================================================
// Internal Types
// ============================================================================

interface LocalState {
  currentSprint: number;
  sprintPhase: 'planning' | 'execution' | 'review' | 'retrospective';
  lastEventId: number;
  ceremonies: CeremoniesState;
  events: ProjectEvent[];
  velocity: VelocityData[];
}

interface IssueFile {
  number: number;
  title: string;
  status: string;
  assignee?: string;
  labels?: string[];
  estimate?: number;
  priority?: string;
  sprint?: number | null | 'backlog';
  createdAt: string;
  updatedAt: string;
  description?: string;
}

interface SprintFile {
  number: number;
  name: string;
  goal?: string;
  startDate: string;
  endDate: string;
  status: 'planning' | 'active' | 'completed';
  velocity?: {
    committed: number;
    completed: number;
  };
}

interface ConfigFile {
  workflow?: {
    statuses?: Record<string, { transitions: string[] }>;
  };
}

// ============================================================================
// Constants
// ============================================================================

const DEFAULT_STATE: LocalState = {
  currentSprint: 1,
  sprintPhase: 'planning',
  lastEventId: 0,
  ceremonies: {
    sprintPlanning: { status: 'pending' },
    dailyStandup: { status: 'pending' },
    sprintReview: { status: 'pending' },
    sprintRetrospective: { status: 'pending' },
    backlogRefinement: { status: 'pending' },
    estimation: { status: 'pending' },
    release: { status: 'pending' }
  },
  events: [],
  velocity: []
};

const DEFAULT_WORKFLOW: WorkflowConfig = {
  statuses: {
    'Backlog': { transitions: ['Todo', 'In Progress'] },
    'Todo': { transitions: ['In Progress', 'Backlog'] },
    'In Progress': { transitions: ['Review', 'Todo', 'Blocked'] },
    'Blocked': { transitions: ['In Progress', 'Todo'] },
    'Review': { transitions: ['Done', 'In Progress'] },
    'Done': { transitions: ['Backlog'] }
  }
};

const MAX_EVENTS = 100;
const MAX_VELOCITY_ENTRIES = 10;

// ============================================================================
// LocalBackend Implementation
// ============================================================================

class LocalBackend implements Backend {
  readonly type = 'local' as const;
  readonly basePath: string;

  private state: LocalState | null = null;
  private boardCache: BoardState | null = null;
  private workflowConfig: WorkflowConfig;

  constructor(basePath: string, workflowConfig: WorkflowConfig) {
    this.basePath = basePath;
    this.workflowConfig = workflowConfig;
  }

  private get issuesPath(): string {
    return path.join(this.basePath, 'issues');
  }

  private get sprintsPath(): string {
    return path.join(this.basePath, 'sprints');
  }

  private get statePath(): string {
    return path.join(this.basePath, 'state.yaml');
  }

  private get boardCachePath(): string {
    return path.join(this.basePath, 'board.yaml');
  }

  private slugify(title: string): string {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .substring(0, 50);
  }

  private issueFilename(number: number, title: string): string {
    const num = number.toString().padStart(3, '0');
    return `${num}-${this.slugify(title)}.yaml`;
  }

  private sprintFilename(number: number): string {
    return `${number.toString().padStart(3, '0')}-sprint.yaml`;
  }

  private async ensureDirectories(): Promise<void> {
    await fs.mkdir(this.basePath, { recursive: true });
    await fs.mkdir(this.issuesPath, { recursive: true });
    await fs.mkdir(this.sprintsPath, { recursive: true });
  }

  private async atomicWrite(filePath: string, data: string): Promise<void> {
    const tempPath = path.join(
      os.tmpdir(),
      `scrum-claude-${Date.now()}-${Math.random().toString(36).substring(7)}.tmp`
    );
    await fs.writeFile(tempPath, data, 'utf-8');
    await fs.rename(tempPath, filePath);
  }

  private async writeYaml(filePath: string, data: unknown): Promise<void> {
    const yamlStr = yaml.stringify(data, { indent: 2 });
    await this.atomicWrite(filePath, yamlStr);
  }

  private async readYaml<T>(filePath: string): Promise<T | null> {
    try {
      const content = await fs.readFile(filePath, 'utf-8');
      return yaml.parse(content) as T;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        return null;
      }
      throw error;
    }
  }

  private async loadState(): Promise<LocalState> {
    if (this.state) {
      return this.state;
    }

    await this.ensureDirectories();
    const saved = await this.readYaml<LocalState>(this.statePath);

    if (saved) {
      this.state = {
        ...DEFAULT_STATE,
        ...saved,
        ceremonies: {
          ...DEFAULT_STATE.ceremonies,
          ...(saved.ceremonies ?? {})
        }
      };
    } else {
      this.state = { ...DEFAULT_STATE };
      await this.saveState();
    }

    return this.state;
  }

  private async saveState(): Promise<void> {
    if (!this.state) return;

    if (this.state.events.length > MAX_EVENTS) {
      this.state.events = this.state.events.slice(-MAX_EVENTS);
    }
    if (this.state.velocity.length > MAX_VELOCITY_ENTRIES) {
      this.state.velocity = this.state.velocity.slice(-MAX_VELOCITY_ENTRIES);
    }

    await this.writeYaml(this.statePath, this.state);
  }

  private async readAllIssues(): Promise<IssueFile[]> {
    await this.ensureDirectories();

    const pattern = path.join(this.issuesPath, '*.yaml');
    const files = await glob(pattern);
    const issues: IssueFile[] = [];

    for (const file of files) {
      const issue = await this.readYaml<IssueFile>(file);
      if (issue) {
        issues.push(issue);
      }
    }

    return issues.sort((a, b) => a.number - b.number);
  }

  private async findIssueFile(issueNumber: number): Promise<string | null> {
    const pattern = path.join(this.issuesPath, `${issueNumber.toString().padStart(3, '0')}-*.yaml`);
    const files = await glob(pattern);
    return files.length > 0 ? files[0] : null;
  }

  private async readIssueFile(issueNumber: number): Promise<IssueFile | null> {
    const filePath = await this.findIssueFile(issueNumber);
    if (!filePath) return null;
    return this.readYaml<IssueFile>(filePath);
  }

  private async writeIssueFile(issue: IssueFile): Promise<void> {
    await this.ensureDirectories();
    const filename = this.issueFilename(issue.number, issue.title);
    const filePath = path.join(this.issuesPath, filename);

    const existingPath = await this.findIssueFile(issue.number);
    if (existingPath && existingPath !== filePath) {
      await fs.unlink(existingPath);
    }

    await this.writeYaml(filePath, issue);
  }

  private issueFileToProjectIssue(issueFile: IssueFile): ProjectIssue {
    return {
      id: `local-${issueFile.number}`,
      number: issueFile.number,
      title: issueFile.title,
      status: issueFile.status,
      assignee: issueFile.assignee,
      labels: issueFile.labels ?? [],
      estimate: issueFile.estimate,
      priority: issueFile.priority,
      sprint: typeof issueFile.sprint === 'number' ? issueFile.sprint : null,
      updatedAt: issueFile.updatedAt,
      description: issueFile.description
    };
  }

  private async getNextIssueNumber(): Promise<number> {
    const issues = await this.readAllIssues();
    if (issues.length === 0) return 1;
    return Math.max(...issues.map(i => i.number)) + 1;
  }

  private async readAllSprints(): Promise<SprintFile[]> {
    await this.ensureDirectories();

    const pattern = path.join(this.sprintsPath, '*.yaml');
    const files = await glob(pattern);
    const sprints: SprintFile[] = [];

    for (const file of files) {
      const sprint = await this.readYaml<SprintFile>(file);
      if (sprint) {
        sprints.push(sprint);
      }
    }

    return sprints.sort((a, b) => a.number - b.number);
  }

  private async readSprintFile(sprintNumber: number): Promise<SprintFile | null> {
    const filePath = path.join(this.sprintsPath, this.sprintFilename(sprintNumber));
    return this.readYaml<SprintFile>(filePath);
  }

  private async writeSprintFile(sprint: SprintFile): Promise<void> {
    await this.ensureDirectories();
    const filePath = path.join(this.sprintsPath, this.sprintFilename(sprint.number));
    await this.writeYaml(filePath, sprint);
  }

  private async getNextSprintNumber(): Promise<number> {
    const sprints = await this.readAllSprints();
    if (sprints.length === 0) return 1;
    return Math.max(...sprints.map(s => s.number)) + 1;
  }

  private async regenerateBoardCache(): Promise<BoardState> {
    const issues = await this.readAllIssues();

    const boardState: BoardState = {
      projectId: 'local',
      projectNumber: 0,
      owner: 'local',
      issues: issues.map(i => this.issueFileToProjectIssue(i)),
      lastPolled: new Date().toISOString()
    };

    this.boardCache = boardState;
    await this.writeYaml(this.boardCachePath, boardState);

    return boardState;
  }

  private async generateEvent(
    eventData: Omit<ProjectEvent, 'id' | 'processed'>
  ): Promise<ProjectEvent> {
    const state = await this.loadState();
    state.lastEventId++;

    const event: ProjectEvent = {
      ...eventData,
      id: `local-${state.lastEventId}`,
      processed: false
    };

    state.events.push(event);
    await this.saveState();

    return event;
  }

  async getBoardState(): Promise<BoardState> {
    if (this.boardCache) {
      return this.boardCache;
    }

    const cached = await this.readYaml<BoardState>(this.boardCachePath);
    if (cached) {
      this.boardCache = cached;
      return cached;
    }

    return this.regenerateBoardCache();
  }

  async syncBoard(): Promise<SyncResult> {
    const oldState = await this.readYaml<BoardState>(this.boardCachePath);
    const newState = await this.regenerateBoardCache();
    const newEvents: ProjectEvent[] = [];

    if (oldState) {
      const oldMap = new Map(oldState.issues.map(i => [i.number, i]));
      const newMap = new Map(newState.issues.map(i => [i.number, i]));

      for (const [number, issue] of newMap) {
        if (!oldMap.has(number)) {
          const event = await this.generateEvent({
            type: 'issue_created',
            issueNumber: number,
            issueTitle: issue.title,
            toStatus: issue.status,
            timestamp: new Date().toISOString()
          });
          newEvents.push(event);
        }
      }

      for (const [number, newIssue] of newMap) {
        const oldIssue = oldMap.get(number);
        if (oldIssue) {
          if (oldIssue.status !== newIssue.status) {
            const event = await this.generateEvent({
              type: 'issue_moved',
              issueNumber: number,
              issueTitle: newIssue.title,
              fromStatus: oldIssue.status,
              toStatus: newIssue.status,
              timestamp: new Date().toISOString()
            });
            newEvents.push(event);
          } else if (oldIssue.updatedAt !== newIssue.updatedAt) {
            const event = await this.generateEvent({
              type: 'issue_updated',
              issueNumber: number,
              issueTitle: newIssue.title,
              toStatus: newIssue.status,
              timestamp: new Date().toISOString()
            });
            newEvents.push(event);
          }
        }
      }

      for (const [number, oldIssue] of oldMap) {
        if (!newMap.has(number)) {
          const event = await this.generateEvent({
            type: 'issue_closed',
            issueNumber: number,
            issueTitle: oldIssue.title,
            fromStatus: oldIssue.status,
            timestamp: new Date().toISOString()
          });
          newEvents.push(event);
        }
      }
    }

    return {
      issueCount: newState.issues.length,
      newEvents
    };
  }

  async getIssue(issueNumber: number): Promise<ProjectIssue | null> {
    const issueFile = await this.readIssueFile(issueNumber);
    if (!issueFile) return null;
    return this.issueFileToProjectIssue(issueFile);
  }

  async getIssueWithDescription(issueNumber: number): Promise<ProjectIssue | null> {
    return this.getIssue(issueNumber);
  }

  async createIssue(data: CreateIssueData): Promise<ProjectIssue> {
    const now = new Date().toISOString();
    const issueNumber = await this.getNextIssueNumber();

    const issueFile: IssueFile = {
      number: issueNumber,
      title: data.title,
      status: data.status ?? 'Backlog',
      assignee: data.assignee,
      labels: data.labels,
      estimate: data.estimate,
      priority: data.priority,
      sprint: data.sprint ?? null,
      createdAt: now,
      updatedAt: now,
      description: data.description
    };

    await this.writeIssueFile(issueFile);

    await this.generateEvent({
      type: 'issue_created',
      issueNumber: issueFile.number,
      issueTitle: issueFile.title,
      toStatus: issueFile.status,
      timestamp: now
    });

    await this.regenerateBoardCache();

    return this.issueFileToProjectIssue(issueFile);
  }

  async updateIssue(issueNumber: number, data: Partial<ProjectIssue>): Promise<ProjectIssue> {
    const existingFile = await this.readIssueFile(issueNumber);
    if (!existingFile) {
      throw new Error(`Issue #${issueNumber} not found`);
    }

    const now = new Date().toISOString();
    const updatedFile: IssueFile = {
      ...existingFile,
      title: data.title ?? existingFile.title,
      status: data.status ?? existingFile.status,
      assignee: data.assignee ?? existingFile.assignee,
      labels: data.labels ?? existingFile.labels,
      estimate: data.estimate ?? existingFile.estimate,
      priority: data.priority ?? existingFile.priority,
      description: data.description ?? existingFile.description,
      sprint: data.sprint !== undefined ? data.sprint : existingFile.sprint,
      updatedAt: now
    };

    await this.writeIssueFile(updatedFile);

    await this.generateEvent({
      type: 'issue_updated',
      issueNumber: updatedFile.number,
      issueTitle: updatedFile.title,
      fromStatus: existingFile.status,
      toStatus: updatedFile.status,
      timestamp: now
    });

    await this.regenerateBoardCache();

    return this.issueFileToProjectIssue(updatedFile);
  }

  async deleteIssue(issueNumber: number): Promise<void> {
    const filePath = await this.findIssueFile(issueNumber);
    if (!filePath) {
      throw new Error(`Issue #${issueNumber} not found`);
    }

    const issueFile = await this.readYaml<IssueFile>(filePath);

    await fs.unlink(filePath);

    if (issueFile) {
      await this.generateEvent({
        type: 'issue_closed',
        issueNumber: issueFile.number,
        issueTitle: issueFile.title,
        fromStatus: issueFile.status,
        timestamp: new Date().toISOString()
      });
    }

    await this.regenerateBoardCache();
  }

  async moveIssue(issueNumber: number, toStatus: string): Promise<TransitionResult> {
    const existingFile = await this.readIssueFile(issueNumber);
    if (!existingFile) {
      return {
        valid: false,
        error: `Issue #${issueNumber} not found`
      };
    }

    const validation = this.validateTransition(existingFile.status, toStatus);
    if (!validation.valid) {
      return validation;
    }

    const now = new Date().toISOString();
    const fromStatus = existingFile.status;

    existingFile.status = toStatus;
    existingFile.updatedAt = now;
    await this.writeIssueFile(existingFile);

    await this.generateEvent({
      type: 'issue_moved',
      issueNumber: existingFile.number,
      issueTitle: existingFile.title,
      fromStatus,
      toStatus,
      timestamp: now
    });

    await this.regenerateBoardCache();

    return { valid: true };
  }

  async getBacklog(): Promise<ProjectIssue[]> {
    const issues = await this.readAllIssues();
    return issues
      .filter(i => i.sprint === null || i.sprint === undefined || i.sprint === 'backlog')
      .map(i => this.issueFileToProjectIssue(i));
  }

  async getSprintIssues(sprintNumber: number): Promise<ProjectIssue[]> {
    const issues = await this.readAllIssues();
    return issues
      .filter(i => i.sprint === sprintNumber)
      .map(i => this.issueFileToProjectIssue(i));
  }

  async assignToSprint(issueNumber: number, sprintNumber: number | null): Promise<void> {
    const issueFile = await this.readIssueFile(issueNumber);
    if (!issueFile) {
      throw new Error(`Issue #${issueNumber} not found`);
    }

    issueFile.sprint = sprintNumber;
    issueFile.updatedAt = new Date().toISOString();

    await this.writeIssueFile(issueFile);
    await this.regenerateBoardCache();
  }

  async getSprints(): Promise<Sprint[]> {
    const sprints = await this.readAllSprints();
    return sprints;
  }

  async getSprint(sprintNumber: number): Promise<Sprint | null> {
    return this.readSprintFile(sprintNumber);
  }

  async createSprint(data: Omit<Sprint, 'number'>): Promise<Sprint> {
    const sprintNumber = await this.getNextSprintNumber();

    const sprint: SprintFile = {
      number: sprintNumber,
      ...data
    };

    await this.writeSprintFile(sprint);
    return sprint;
  }

  async updateSprint(sprintNumber: number, data: Partial<Sprint>): Promise<Sprint> {
    const existing = await this.readSprintFile(sprintNumber);
    if (!existing) {
      throw new Error(`Sprint #${sprintNumber} not found`);
    }

    const updated: SprintFile = {
      ...existing,
      ...data,
      number: sprintNumber
    };

    await this.writeSprintFile(updated);
    return updated;
  }

  async getEvents(includeProcessed = false): Promise<ProjectEvent[]> {
    const state = await this.loadState();
    if (includeProcessed) {
      return [...state.events];
    }
    return state.events.filter(e => !e.processed);
  }

  async markEventsProcessed(eventIds: string[] | 'all'): Promise<number> {
    const state = await this.loadState();
    let count = 0;

    if (eventIds === 'all') {
      for (const event of state.events) {
        if (!event.processed) {
          event.processed = true;
          count++;
        }
      }
    } else {
      const idSet = new Set(eventIds);
      for (const event of state.events) {
        if (idSet.has(event.id) && !event.processed) {
          event.processed = true;
          count++;
        }
      }
    }

    await this.saveState();
    return count;
  }

  async getVelocityData(): Promise<VelocityData[]> {
    const state = await this.loadState();
    return [...state.velocity];
  }

  async getAverageVelocity(): Promise<number> {
    const state = await this.loadState();
    if (state.velocity.length === 0) return 0;

    const totalCompleted = state.velocity.reduce(
      (sum, v) => sum + v.pointsCompleted,
      0
    );
    return Math.round(totalCompleted / state.velocity.length);
  }

  async recordVelocity(data: VelocityData): Promise<void> {
    const state = await this.loadState();

    const existingIndex = state.velocity.findIndex(
      v => v.sprintNumber === data.sprintNumber
    );

    if (existingIndex >= 0) {
      state.velocity[existingIndex] = data;
    } else {
      state.velocity.push(data);
    }

    state.velocity.sort((a, b) => a.sprintNumber - b.sprintNumber);
    await this.saveState();
  }

  async getProcessState(): Promise<ProcessState> {
    const state = await this.loadState();
    return {
      currentSprint: state.currentSprint,
      sprintPhase: state.sprintPhase,
      ceremonies: { ...state.ceremonies }
    };
  }

  async updateProcessState(updates: Partial<ProcessState>): Promise<void> {
    const state = await this.loadState();

    if (updates.currentSprint !== undefined) {
      state.currentSprint = updates.currentSprint;
    }
    if (updates.sprintPhase !== undefined) {
      state.sprintPhase = updates.sprintPhase;
    }
    if (updates.ceremonies) {
      state.ceremonies = {
        ...state.ceremonies,
        ...updates.ceremonies
      };
    }

    await this.saveState();
  }

  async updateCeremony(
    ceremony: keyof CeremoniesState,
    status: Partial<CeremonyStatus>
  ): Promise<void> {
    const state = await this.loadState();

    state.ceremonies[ceremony] = {
      ...state.ceremonies[ceremony],
      ...status
    } as CeremonyStatus;

    await this.saveState();
  }

  validateTransition(fromStatus: string, toStatus: string): TransitionResult {
    const statusConfig = this.workflowConfig.statuses[fromStatus];

    if (!statusConfig) {
      return {
        valid: false,
        error: `Unknown status: ${fromStatus}`,
      };
    }

    if (!statusConfig.transitions.includes(toStatus)) {
      return {
        valid: false,
        error: `Cannot transition from '${fromStatus}' to '${toStatus}'`,
        allowedTransitions: statusConfig.transitions,
      };
    }

    return { valid: true };
  }

  getAllowedTransitions(fromStatus: string): string[] {
    const statusConfig = this.workflowConfig.statuses[fromStatus];
    return statusConfig?.transitions ?? [];
  }

  getWorkflowConfig(): WorkflowConfig {
    return this.workflowConfig;
  }
}

// ============================================================================
// Factory Function
// ============================================================================

export async function createBackend(scrumClaudeDir: string): Promise<Backend> {
  const configPath = path.join(scrumClaudeDir, 'config.yaml');
  let workflowConfig = DEFAULT_WORKFLOW;

  try {
    const content = await fs.readFile(configPath, 'utf-8');
    const config = yaml.parse(content) as ConfigFile;

    if (config?.workflow?.statuses) {
      workflowConfig = {
        statuses: config.workflow.statuses
      };
    }
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
      console.warn('Warning: Could not parse config.yaml, using default workflow');
    }
  }

  return new LocalBackend(scrumClaudeDir, workflowConfig);
}
