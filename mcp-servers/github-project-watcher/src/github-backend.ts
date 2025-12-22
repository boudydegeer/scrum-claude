// github-backend.ts - GitHub Projects Backend Implementation

import { exec } from 'child_process';
import { promisify } from 'util';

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
import { GitHubClient } from './github.js';
import { StateManager } from './state.js';
import {
  ProjectIssue,
  BoardState,
  ProjectEvent,
  VelocityData,
  WatcherConfig
} from './types.js';

const execAsync = promisify(exec);

/**
 * Default process state for new sprints.
 */
const DEFAULT_PROCESS_STATE: ProcessState = {
  currentSprint: 1,
  sprintPhase: 'planning',
  ceremonies: {
    sprintPlanning: { status: 'pending' },
    dailyStandup: { status: 'pending' },
    sprintReview: { status: 'pending' },
    sprintRetrospective: { status: 'pending' },
    backlogRefinement: { status: 'pending' },
    estimation: { status: 'pending' },
    release: { status: 'pending' }
  }
};

/**
 * GitHub Projects Backend Implementation.
 * Implements the Backend interface for GitHub Projects V2.
 * Wraps GitHubClient for API calls and StateManager for persistence.
 */
export class GitHubBackend extends BaseBackend {
  readonly type = 'github' as const;

  private client: GitHubClient;
  private stateManager: StateManager;
  private config: WatcherConfig;
  private processState: ProcessState;

  /**
   * Create a new GitHubBackend instance.
   * @param client - GitHubClient for API operations
   * @param stateManager - StateManager for persistence
   * @param config - Watcher configuration
   * @param workflowConfig - Workflow configuration for transitions
   */
  constructor(
    client: GitHubClient,
    stateManager: StateManager,
    config: WatcherConfig,
    workflowConfig: WorkflowConfig
  ) {
    super(workflowConfig);
    this.client = client;
    this.stateManager = stateManager;
    this.config = config;
    this.processState = { ...DEFAULT_PROCESS_STATE };
  }

  // === Board Operations ===

  /**
   * Get the current board state.
   * Returns cached state if available, otherwise fetches from GitHub.
   */
  async getBoardState(): Promise<BoardState> {
    const cachedState = this.stateManager.getBoardState();
    if (cachedState) {
      return cachedState;
    }

    // Fetch fresh state from GitHub
    const boardState = await this.client.fetchBoardState();
    this.stateManager.setBoardState(boardState);
    return boardState;
  }

  /**
   * Force sync/refresh from GitHub.
   * Detects changes and generates events.
   */
  async syncBoard(): Promise<SyncResult> {
    const oldState = this.stateManager.getBoardState();
    const newState = await this.client.fetchBoardState();
    const newEvents: ProjectEvent[] = [];

    if (oldState) {
      // Detect changes
      const events = this.detectChanges(oldState.issues, newState.issues);
      events.forEach(event => {
        const savedEvent = this.stateManager.addEvent(event);
        newEvents.push(savedEvent);
      });
    }

    this.stateManager.setBoardState(newState);

    return {
      issueCount: newState.issues.length,
      newEvents
    };
  }

  /**
   * Detect changes between old and new issue lists.
   * Generates event data for any detected changes.
   */
  private detectChanges(
    oldIssues: ProjectIssue[],
    newIssues: ProjectIssue[]
  ): Omit<ProjectEvent, 'id' | 'processed'>[] {
    const events: Omit<ProjectEvent, 'id' | 'processed'>[] = [];
    const oldMap = new Map(oldIssues.map(i => [i.number, i]));
    const newMap = new Map(newIssues.map(i => [i.number, i]));

    // Check for new issues
    for (const [number, issue] of newMap) {
      if (!oldMap.has(number)) {
        events.push({
          type: 'issue_created',
          issueNumber: number,
          issueTitle: issue.title,
          toStatus: issue.status,
          timestamp: new Date().toISOString()
        });
      }
    }

    // Check for moved/updated issues
    for (const [number, newIssue] of newMap) {
      const oldIssue = oldMap.get(number);
      if (oldIssue) {
        if (oldIssue.status !== newIssue.status) {
          events.push({
            type: 'issue_moved',
            issueNumber: number,
            issueTitle: newIssue.title,
            fromStatus: oldIssue.status,
            toStatus: newIssue.status,
            timestamp: new Date().toISOString()
          });
        } else if (oldIssue.updatedAt !== newIssue.updatedAt) {
          events.push({
            type: 'issue_updated',
            issueNumber: number,
            issueTitle: newIssue.title,
            toStatus: newIssue.status,
            timestamp: new Date().toISOString()
          });
        }
      }
    }

    // Check for removed issues
    for (const [number, oldIssue] of oldMap) {
      if (!newMap.has(number)) {
        events.push({
          type: 'issue_closed',
          issueNumber: number,
          issueTitle: oldIssue.title,
          fromStatus: oldIssue.status,
          timestamp: new Date().toISOString()
        });
      }
    }

    return events;
  }

  // === Issue Operations ===

  /**
   * Get a single issue by number.
   */
  async getIssue(issueNumber: number): Promise<ProjectIssue | null> {
    const boardState = await this.getBoardState();
    return boardState.issues.find(i => i.number === issueNumber) ?? null;
  }

  /**
   * Create a new issue using gh CLI.
   */
  async createIssue(data: CreateIssueData): Promise<ProjectIssue> {
    const owner = this.config.owner.replace('@', '');

    // Build gh issue create command
    let cmd = `gh issue create --repo "${owner}" --title "${this.escapeShell(data.title)}"`;

    if (data.description) {
      cmd += ` --body "${this.escapeShell(data.description)}"`;
    }

    if (data.labels && data.labels.length > 0) {
      cmd += ` --label "${data.labels.join(',')}"`;
    }

    if (data.assignee) {
      cmd += ` --assignee "${data.assignee}"`;
    }

    try {
      const { stdout } = await execAsync(cmd);
      // gh issue create returns the URL of the created issue
      const issueUrl = stdout.trim();
      const issueNumber = parseInt(issueUrl.split('/').pop() ?? '0', 10);

      // Add to project if we have a project number
      if (this.config.projectNumber) {
        await this.addIssueToProject(issueNumber);
      }

      // Set initial status if specified
      if (data.status) {
        await this.setIssueStatus(issueNumber, data.status);
      }

      // Sync to get the full issue data
      await this.syncBoard();

      const issue = await this.getIssue(issueNumber);
      if (!issue) {
        throw new Error(`Failed to retrieve created issue #${issueNumber}`);
      }

      // Generate event
      this.stateManager.addEvent({
        type: 'issue_created',
        issueNumber: issue.number,
        issueTitle: issue.title,
        toStatus: issue.status,
        timestamp: new Date().toISOString()
      });

      return issue;
    } catch (error) {
      throw new Error(`Failed to create issue: ${error}`);
    }
  }

  /**
   * Update an existing issue using gh CLI.
   */
  async updateIssue(issueNumber: number, data: Partial<ProjectIssue>): Promise<ProjectIssue> {
    const owner = this.config.owner.replace('@', '');
    const currentIssue = await this.getIssue(issueNumber);

    if (!currentIssue) {
      throw new Error(`Issue #${issueNumber} not found`);
    }

    // Build gh issue edit command
    let cmd = `gh issue edit ${issueNumber} --repo "${owner}"`;

    if (data.title) {
      cmd += ` --title "${this.escapeShell(data.title)}"`;
    }

    if (data.labels) {
      // Remove existing labels and add new ones
      cmd += ` --remove-label "${currentIssue.labels.join(',')}"`;
      if (data.labels.length > 0) {
        cmd += ` --add-label "${data.labels.join(',')}"`;
      }
    }

    if (data.assignee) {
      cmd += ` --add-assignee "${data.assignee}"`;
    }

    try {
      await execAsync(cmd);

      // Update status if specified
      if (data.status && data.status !== currentIssue.status) {
        await this.setIssueStatus(issueNumber, data.status);
      }

      // Sync to get updated data
      await this.syncBoard();

      const updatedIssue = await this.getIssue(issueNumber);
      if (!updatedIssue) {
        throw new Error(`Failed to retrieve updated issue #${issueNumber}`);
      }

      return updatedIssue;
    } catch (error) {
      throw new Error(`Failed to update issue: ${error}`);
    }
  }

  /**
   * Move issue to a new status with transition validation.
   */
  async moveIssue(issueNumber: number, toStatus: string): Promise<TransitionResult> {
    const issue = await this.getIssue(issueNumber);

    if (!issue) {
      return {
        valid: false,
        error: `Issue #${issueNumber} not found`
      };
    }

    // Validate the transition
    const validation = this.validateTransition(issue.status, toStatus);

    if (!validation.valid) {
      return validation;
    }

    try {
      // Execute the move using gh CLI
      await this.setIssueStatus(issueNumber, toStatus);

      // Generate event
      this.stateManager.addEvent({
        type: 'issue_moved',
        issueNumber: issue.number,
        issueTitle: issue.title,
        fromStatus: issue.status,
        toStatus: toStatus,
        timestamp: new Date().toISOString()
      });

      // Update local state
      await this.syncBoard();

      return { valid: true };
    } catch (error) {
      return {
        valid: false,
        error: `Failed to move issue: ${error}`
      };
    }
  }

  /**
   * Add an issue to the GitHub Project using gh CLI.
   */
  private async addIssueToProject(issueNumber: number): Promise<void> {
    const owner = this.config.owner.replace('@', '');

    const cmd = `gh project item-add ${this.config.projectNumber} --owner "${owner}" --url "https://github.com/${owner}/issues/${issueNumber}"`;

    try {
      await execAsync(cmd);
    } catch (error) {
      console.error(`Failed to add issue to project: ${error}`);
      // Don't throw - issue was created, just not added to project
    }
  }

  /**
   * Set issue status in GitHub Project using gh CLI.
   */
  private async setIssueStatus(issueNumber: number, status: string): Promise<void> {
    const owner = this.config.owner.replace('@', '');
    const boardState = await this.getBoardState();

    // Find the project item ID for this issue
    const issue = boardState.issues.find(i => i.number === issueNumber);
    if (!issue) {
      throw new Error(`Issue #${issueNumber} not found in project`);
    }

    // Use gh project item-edit to change status
    const cmd = `gh project item-edit --id "${issue.id}" --project-id "${boardState.projectId}" --field-id "Status" --single-select-option-id "${status}"`;

    try {
      await execAsync(cmd);
    } catch (error) {
      // Fallback: try with field name directly
      const fallbackCmd = `gh project item-edit --id "${issue.id}" --project-id "${boardState.projectId}" --field-id "Status" --text "${status}"`;
      try {
        await execAsync(fallbackCmd);
      } catch (fallbackError) {
        throw new Error(`Failed to set issue status: ${error}`);
      }
    }
  }

  /**
   * Escape shell special characters in a string.
   */
  private escapeShell(str: string): string {
    return str.replace(/"/g, '\\"').replace(/\$/g, '\\$').replace(/`/g, '\\`');
  }

  // === Event Operations ===

  /**
   * Get pending/unprocessed events.
   */
  async getEvents(includeProcessed = false): Promise<ProjectEvent[]> {
    return this.stateManager.getEvents(includeProcessed);
  }

  /**
   * Mark events as processed.
   */
  async markEventsProcessed(eventIds: string[] | 'all'): Promise<number> {
    if (eventIds === 'all') {
      return this.stateManager.markAllEventsProcessed();
    }

    let count = 0;
    for (const eventId of eventIds) {
      if (this.stateManager.markEventProcessed(eventId)) {
        count++;
      }
    }
    return count;
  }

  // === Velocity Operations ===

  /**
   * Get velocity data for past sprints.
   */
  async getVelocityData(): Promise<VelocityData[]> {
    return this.stateManager.getVelocityData();
  }

  /**
   * Get average velocity across past sprints.
   */
  async getAverageVelocity(): Promise<number> {
    return this.stateManager.getAverageVelocity();
  }

  /**
   * Record velocity for a sprint.
   */
  async recordVelocity(data: VelocityData): Promise<void> {
    this.stateManager.addVelocityData(data);
  }

  // === Process State Operations ===

  /**
   * Get current process state.
   */
  async getProcessState(): Promise<ProcessState> {
    return { ...this.processState };
  }

  /**
   * Update process state.
   */
  async updateProcessState(updates: Partial<ProcessState>): Promise<void> {
    this.processState = {
      ...this.processState,
      ...updates,
      ceremonies: {
        ...this.processState.ceremonies,
        ...(updates.ceremonies ?? {})
      }
    };
  }

  /**
   * Update ceremony status.
   */
  async updateCeremony(
    ceremony: keyof CeremoniesState,
    status: Partial<CeremonyStatus>
  ): Promise<void> {
    this.processState.ceremonies[ceremony] = {
      ...this.processState.ceremonies[ceremony],
      ...status
    } as CeremonyStatus;
  }
}
