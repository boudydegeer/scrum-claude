// local-backend.ts - Local File-based Backend Implementation

import * as fs from 'fs/promises';
import * as path from 'path';
import * as os from 'os';
import { glob } from 'glob';
import * as yaml from 'yaml';

import {
  BaseBackend,
  WorkflowConfig,
  TransitionResult,
  CreateIssueData,
  SyncResult,
  ProcessState,
  CeremoniesState,
  CeremonyStatus
} from './backend.js';
import {
  ProjectIssue,
  BoardState,
  ProjectEvent,
  VelocityData
} from './types.js';

/**
 * Configuration for the local backend.
 */
export interface LocalConfig {
  /** Path to the .scrum-claude directory (relative to project root) */
  path: string;
}

/**
 * Internal state stored in state.yaml.
 */
interface LocalState {
  currentSprint: number;
  sprintPhase: 'planning' | 'execution' | 'review' | 'retrospective';
  lastEventId: number;
  ceremonies: CeremoniesState;
  events: ProjectEvent[];
  velocity: VelocityData[];
}

/**
 * Structure of an issue YAML file.
 */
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

/**
 * Default state for new local backends.
 */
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

/**
 * Maximum number of events to keep in state.
 */
const MAX_EVENTS = 100;

/**
 * Maximum number of velocity entries to keep.
 */
const MAX_VELOCITY_ENTRIES = 10;

/**
 * Local File-based Backend Implementation.
 * Stores all project data in YAML files within a .scrum-claude directory.
 *
 * File structure:
 * .scrum-claude/
 * ├── config.yaml             # Configuration
 * ├── state.yaml              # Process state, ceremonies, events, velocity
 * ├── board.yaml              # Cache - auto-generated
 * ├── issues/
 * │   └── NNN-slug.yaml       # Individual issues
 * └── sprints/
 *     └── NNN-sprint.yaml     # Sprint definitions
 */
export class LocalBackend extends BaseBackend {
  readonly type = 'local' as const;

  private basePath: string;
  private state: LocalState | null = null;
  private boardCache: BoardState | null = null;

  /**
   * Create a new LocalBackend instance.
   * @param localConfig - Configuration for the local backend
   * @param workflowConfig - Workflow configuration for transitions
   */
  constructor(localConfig: LocalConfig, workflowConfig: WorkflowConfig) {
    super(workflowConfig);
    this.basePath = localConfig.path;
  }

  // === Path Helpers ===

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

  private get configPath(): string {
    return path.join(this.basePath, 'config.yaml');
  }

  // === Utility Methods ===

  /**
   * Convert a title to a URL-safe slug.
   * @param title - The title to slugify
   * @returns A lowercase, hyphenated slug
   */
  private slugify(title: string): string {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .substring(0, 50);
  }

  /**
   * Generate a filename for an issue.
   * @param number - The issue number
   * @param title - The issue title
   * @returns The filename (e.g., "001-my-issue.yaml")
   */
  private issueFilename(number: number, title: string): string {
    const num = number.toString().padStart(3, '0');
    return `${num}-${this.slugify(title)}.yaml`;
  }

  /**
   * Ensure all required directories exist.
   */
  private async ensureDirectories(): Promise<void> {
    await fs.mkdir(this.basePath, { recursive: true });
    await fs.mkdir(this.issuesPath, { recursive: true });
    await fs.mkdir(this.sprintsPath, { recursive: true });
  }

  /**
   * Write data to a file atomically (write to temp, then rename).
   * @param filePath - Target file path
   * @param data - Data to write
   */
  private async atomicWrite(filePath: string, data: string): Promise<void> {
    const tempPath = path.join(os.tmpdir(), `scrum-claude-${Date.now()}-${Math.random().toString(36).substring(7)}.tmp`);
    await fs.writeFile(tempPath, data, 'utf-8');
    await fs.rename(tempPath, filePath);
  }

  /**
   * Write YAML data to a file atomically.
   * @param filePath - Target file path
   * @param data - Data object to serialize
   */
  private async writeYaml(filePath: string, data: unknown): Promise<void> {
    const yamlStr = yaml.stringify(data, { indent: 2 });
    await this.atomicWrite(filePath, yamlStr);
  }

  /**
   * Read and parse a YAML file.
   * @param filePath - File path to read
   * @returns Parsed data or null if file doesn't exist
   */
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

  // === State Management ===

  /**
   * Load state from state.yaml, initializing if necessary.
   */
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

  /**
   * Save current state to state.yaml.
   */
  private async saveState(): Promise<void> {
    if (!this.state) {
      return;
    }

    // Limit events and velocity entries
    if (this.state.events.length > MAX_EVENTS) {
      this.state.events = this.state.events.slice(-MAX_EVENTS);
    }
    if (this.state.velocity.length > MAX_VELOCITY_ENTRIES) {
      this.state.velocity = this.state.velocity.slice(-MAX_VELOCITY_ENTRIES);
    }

    await this.writeYaml(this.statePath, this.state);
  }

  // === Issue File Operations ===

  /**
   * Read all issue files from the issues directory.
   * @returns Array of parsed issue files
   */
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

    // Sort by issue number
    return issues.sort((a, b) => a.number - b.number);
  }

  /**
   * Find the file path for a specific issue number.
   * @param issueNumber - The issue number to find
   * @returns The file path or null if not found
   */
  private async findIssueFile(issueNumber: number): Promise<string | null> {
    const pattern = path.join(this.issuesPath, `${issueNumber.toString().padStart(3, '0')}-*.yaml`);
    const files = await glob(pattern);
    return files.length > 0 ? files[0] : null;
  }

  /**
   * Read a specific issue by number.
   * @param issueNumber - The issue number to read
   * @returns The issue file data or null if not found
   */
  private async readIssueFile(issueNumber: number): Promise<IssueFile | null> {
    const filePath = await this.findIssueFile(issueNumber);
    if (!filePath) {
      return null;
    }
    return this.readYaml<IssueFile>(filePath);
  }

  /**
   * Write an issue file.
   * @param issue - The issue data to write
   */
  private async writeIssueFile(issue: IssueFile): Promise<void> {
    await this.ensureDirectories();
    const filename = this.issueFilename(issue.number, issue.title);
    const filePath = path.join(this.issuesPath, filename);

    // If issue already exists with a different filename, remove the old file
    const existingPath = await this.findIssueFile(issue.number);
    if (existingPath && existingPath !== filePath) {
      await fs.unlink(existingPath);
    }

    await this.writeYaml(filePath, issue);
  }

  /**
   * Convert an IssueFile to a ProjectIssue.
   * @param issueFile - The issue file data
   * @returns ProjectIssue object
   */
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
      updatedAt: issueFile.updatedAt
    };
  }

  /**
   * Get the next available issue number.
   * @returns The next issue number
   */
  private async getNextIssueNumber(): Promise<number> {
    const issues = await this.readAllIssues();
    if (issues.length === 0) {
      return 1;
    }
    return Math.max(...issues.map(i => i.number)) + 1;
  }

  // === Board Cache ===

  /**
   * Regenerate the board cache from issue files.
   */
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

  // === Event Generation ===

  /**
   * Generate a new event and add it to state.
   * @param eventData - Event data (without id and processed)
   * @returns The generated event with id
   */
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

  // === Board Operations ===

  /**
   * Get the current board state.
   * Returns cached state if available, otherwise regenerates from files.
   */
  async getBoardState(): Promise<BoardState> {
    if (this.boardCache) {
      return this.boardCache;
    }

    // Try to load from cache file
    const cached = await this.readYaml<BoardState>(this.boardCachePath);
    if (cached) {
      this.boardCache = cached;
      return cached;
    }

    // Regenerate from issue files
    return this.regenerateBoardCache();
  }

  /**
   * Force sync/refresh from files.
   * Detects changes and generates events.
   */
  async syncBoard(): Promise<SyncResult> {
    const oldState = await this.readYaml<BoardState>(this.boardCachePath);
    const newState = await this.regenerateBoardCache();
    const newEvents: ProjectEvent[] = [];

    if (oldState) {
      // Detect changes between old and new state
      const oldMap = new Map(oldState.issues.map(i => [i.number, i]));
      const newMap = new Map(newState.issues.map(i => [i.number, i]));

      // Check for new issues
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

      // Check for moved/updated issues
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

      // Check for removed issues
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

  // === Issue Operations ===

  /**
   * Get a single issue by number.
   */
  async getIssue(issueNumber: number): Promise<ProjectIssue | null> {
    const issueFile = await this.readIssueFile(issueNumber);
    if (!issueFile) {
      return null;
    }
    return this.issueFileToProjectIssue(issueFile);
  }

  /**
   * Create a new issue.
   */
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

    // Generate event
    await this.generateEvent({
      type: 'issue_created',
      issueNumber: issueFile.number,
      issueTitle: issueFile.title,
      toStatus: issueFile.status,
      timestamp: now
    });

    // Regenerate board cache
    await this.regenerateBoardCache();

    return this.issueFileToProjectIssue(issueFile);
  }

  /**
   * Update an existing issue.
   */
  async updateIssue(
    issueNumber: number,
    data: Partial<ProjectIssue>
  ): Promise<ProjectIssue> {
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
      updatedAt: now
    };

    await this.writeIssueFile(updatedFile);

    // Generate event
    await this.generateEvent({
      type: 'issue_updated',
      issueNumber: updatedFile.number,
      issueTitle: updatedFile.title,
      fromStatus: existingFile.status,
      toStatus: updatedFile.status,
      timestamp: now
    });

    // Regenerate board cache
    await this.regenerateBoardCache();

    return this.issueFileToProjectIssue(updatedFile);
  }

  /**
   * Move issue to a new status with transition validation.
   */
  async moveIssue(issueNumber: number, toStatus: string): Promise<TransitionResult> {
    const existingFile = await this.readIssueFile(issueNumber);
    if (!existingFile) {
      return {
        valid: false,
        error: `Issue #${issueNumber} not found`
      };
    }

    // Validate the transition
    const validation = this.validateTransition(existingFile.status, toStatus);
    if (!validation.valid) {
      return validation;
    }

    const now = new Date().toISOString();
    const fromStatus = existingFile.status;

    // Update the issue file
    existingFile.status = toStatus;
    existingFile.updatedAt = now;
    await this.writeIssueFile(existingFile);

    // Generate event
    await this.generateEvent({
      type: 'issue_moved',
      issueNumber: existingFile.number,
      issueTitle: existingFile.title,
      fromStatus,
      toStatus,
      timestamp: now
    });

    // Regenerate board cache
    await this.regenerateBoardCache();

    return { valid: true };
  }

  // === Event Operations ===

  /**
   * Get pending/unprocessed events.
   */
  async getEvents(includeProcessed = false): Promise<ProjectEvent[]> {
    const state = await this.loadState();
    if (includeProcessed) {
      return [...state.events];
    }
    return state.events.filter(e => !e.processed);
  }

  /**
   * Mark events as processed.
   */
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

  // === Velocity Operations ===

  /**
   * Get velocity data for past sprints.
   */
  async getVelocityData(): Promise<VelocityData[]> {
    const state = await this.loadState();
    return [...state.velocity];
  }

  /**
   * Get average velocity across past sprints.
   */
  async getAverageVelocity(): Promise<number> {
    const state = await this.loadState();
    if (state.velocity.length === 0) {
      return 0;
    }

    const totalCompleted = state.velocity.reduce(
      (sum, v) => sum + v.pointsCompleted,
      0
    );
    return Math.round(totalCompleted / state.velocity.length);
  }

  /**
   * Record velocity for a sprint.
   */
  async recordVelocity(data: VelocityData): Promise<void> {
    const state = await this.loadState();

    // Check if we already have data for this sprint
    const existingIndex = state.velocity.findIndex(
      v => v.sprintNumber === data.sprintNumber
    );

    if (existingIndex >= 0) {
      state.velocity[existingIndex] = data;
    } else {
      state.velocity.push(data);
    }

    // Keep sorted by sprint number
    state.velocity.sort((a, b) => a.sprintNumber - b.sprintNumber);

    await this.saveState();
  }

  // === Process State Operations ===

  /**
   * Get current process state.
   */
  async getProcessState(): Promise<ProcessState> {
    const state = await this.loadState();
    return {
      currentSprint: state.currentSprint,
      sprintPhase: state.sprintPhase,
      ceremonies: { ...state.ceremonies }
    };
  }

  /**
   * Update process state.
   */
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

  /**
   * Update ceremony status.
   */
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

  // === Backlog Operations ===

  /**
   * Get all issues in the backlog.
   * An issue is in the backlog if sprint is null, undefined, or 'backlog'.
   */
  async getBacklog(): Promise<ProjectIssue[]> {
    const issues = await this.readAllIssues();
    return issues
      .filter(i => i.sprint === null || i.sprint === undefined || i.sprint === 'backlog')
      .map(i => this.issueFileToProjectIssue(i));
  }

  /**
   * Get all issues for a specific sprint.
   * @param sprintNumber - The sprint number
   */
  async getSprintIssues(sprintNumber: number): Promise<ProjectIssue[]> {
    const issues = await this.readAllIssues();
    return issues
      .filter(i => i.sprint === sprintNumber)
      .map(i => this.issueFileToProjectIssue(i));
  }

  /**
   * Assign an issue to a sprint.
   * @param issueNumber - The issue number
   * @param sprintNumber - The sprint number (null for backlog)
   */
  async assignToSprint(
    issueNumber: number,
    sprintNumber: number | null
  ): Promise<void> {
    const issueFile = await this.readIssueFile(issueNumber);
    if (!issueFile) {
      throw new Error(`Issue #${issueNumber} not found`);
    }

    issueFile.sprint = sprintNumber;
    issueFile.updatedAt = new Date().toISOString();

    await this.writeIssueFile(issueFile);
    await this.regenerateBoardCache();
  }
}
