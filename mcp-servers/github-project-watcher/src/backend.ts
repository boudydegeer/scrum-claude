// backend.ts - Unified Backend Interface

import {
  ProjectIssue,
  BoardState,
  ProjectEvent,
  VelocityData
} from './types.js';

/**
 * Configuration for workflow status transitions.
 * Defines which statuses an issue can transition to from a given status.
 */
export interface StatusTransition {
  /** List of statuses that can be transitioned to */
  transitions: string[];
}

/**
 * Workflow configuration defining valid status transitions.
 * Used to enforce state machine rules for issue movement.
 */
export interface WorkflowConfig {
  /** Map of status names to their allowed transitions */
  statuses: Record<string, StatusTransition>;
}

/**
 * Status tracking for agile ceremonies.
 * Tracks when ceremonies were last run and their current state.
 */
export interface CeremonyStatus {
  /** Current status of the ceremony */
  status: 'pending' | 'in_progress' | 'completed';
  /** ISO timestamp of the last time this ceremony was run */
  lastRun?: string;
  /** ISO timestamp when the ceremony was completed */
  completedAt?: string;
  /** ISO timestamp for when the ceremony is scheduled */
  scheduledFor?: string;
}

/**
 * State of all agile ceremonies for the current sprint.
 * Tracks planning, standups, reviews, retrospectives, and more.
 */
export interface CeremoniesState {
  /** Sprint planning ceremony status */
  sprintPlanning: CeremonyStatus;
  /** Daily standup ceremony status */
  dailyStandup: CeremonyStatus;
  /** Sprint review ceremony status */
  sprintReview: CeremonyStatus;
  /** Sprint retrospective ceremony status */
  sprintRetrospective: CeremonyStatus;
  /** Backlog refinement ceremony status */
  backlogRefinement: CeremonyStatus;
  /** Estimation session ceremony status */
  estimation: CeremonyStatus;
  /** Release ceremony status with additional release metadata */
  release: CeremonyStatus & {
    /** Version being released */
    version?: string;
    /** Target date for the release */
    targetDate?: string;
    /** Issue numbers included in the release */
    issues?: number[];
  };
}

/**
 * Overall process state for the agile workflow.
 * Tracks current sprint, phase, and ceremony statuses.
 */
export interface ProcessState {
  /** Current sprint number */
  currentSprint: number;
  /** Current phase within the sprint */
  sprintPhase: 'planning' | 'execution' | 'review' | 'retrospective';
  /** Status of all ceremonies */
  ceremonies: CeremoniesState;
}

/**
 * Result of validating a status transition.
 * Indicates whether the transition is valid and provides error details if not.
 */
export interface TransitionResult {
  /** Whether the transition is valid */
  valid: boolean;
  /** Error message if the transition is invalid */
  error?: string;
  /** List of allowed transitions from the current status */
  allowedTransitions?: string[];
}

/**
 * Data required to create a new issue.
 * All fields except title are optional.
 */
export interface CreateIssueData {
  /** Issue title (required) */
  title: string;
  /** Issue description/body */
  description?: string;
  /** Initial status (defaults to first column) */
  status?: string;
  /** Labels to apply to the issue */
  labels?: string[];
  /** Story point estimate */
  estimate?: number;
  /** Priority level */
  priority?: string;
  /** Sprint number to assign to (null for backlog) */
  sprint?: number | null;
  /** Assignee username */
  assignee?: string;
}

/**
 * Result of a board sync operation.
 * Contains counts of issues and any new events detected.
 */
export interface SyncResult {
  /** Total number of issues on the board */
  issueCount: number;
  /** New events detected during sync */
  newEvents: ProjectEvent[];
}

/**
 * Unified Backend Interface.
 * Both GitHub and Local backends implement this interface to provide
 * consistent access to project management operations.
 */
export interface Backend {
  /** Get the backend type identifier */
  readonly type: 'github' | 'local';

  // === Board Operations ===

  /**
   * Fetch complete board state with all issues.
   * Returns cached state if available, otherwise fetches from source.
   * @returns The current board state
   */
  getBoardState(): Promise<BoardState>;

  /**
   * Force sync/refresh from source.
   * Updates cached state and detects any changes as events.
   * @returns Sync result with issue count and new events
   */
  syncBoard(): Promise<SyncResult>;

  // === Issue Operations ===

  /**
   * Get a single issue by number.
   * @param issueNumber - The issue number to retrieve
   * @returns The issue if found, null otherwise
   */
  getIssue(issueNumber: number): Promise<ProjectIssue | null>;

  /**
   * Create a new issue.
   * @param data - Issue creation data
   * @returns The created issue
   */
  createIssue(data: CreateIssueData): Promise<ProjectIssue>;

  /**
   * Update an existing issue.
   * @param issueNumber - The issue number to update
   * @param data - Partial issue data to update
   * @returns The updated issue
   */
  updateIssue(issueNumber: number, data: Partial<ProjectIssue>): Promise<ProjectIssue>;

  /**
   * Move issue to a new status with transition validation.
   * Validates the transition against workflow rules before moving.
   * @param issueNumber - The issue number to move
   * @param toStatus - The target status
   * @returns Result indicating success or failure with details
   */
  moveIssue(issueNumber: number, toStatus: string): Promise<TransitionResult>;

  // === Event Operations ===

  /**
   * Get pending/unprocessed events.
   * @param includeProcessed - If true, include already processed events
   * @returns List of project events
   */
  getEvents(includeProcessed?: boolean): Promise<ProjectEvent[]>;

  /**
   * Mark events as processed.
   * @param eventIds - Array of event IDs to mark, or 'all' to mark all
   * @returns Number of events marked as processed
   */
  markEventsProcessed(eventIds: string[] | 'all'): Promise<number>;

  // === Velocity Operations ===

  /**
   * Get velocity data for past sprints.
   * @returns Array of velocity data for completed sprints
   */
  getVelocityData(): Promise<VelocityData[]>;

  /**
   * Get average velocity across past sprints.
   * @returns Average story points completed per sprint
   */
  getAverageVelocity(): Promise<number>;

  /**
   * Record velocity for a sprint.
   * @param data - Velocity data to record
   */
  recordVelocity(data: VelocityData): Promise<void>;

  // === Process State Operations ===

  /**
   * Get current process state (sprint, phase, ceremonies).
   * @returns Current process state
   */
  getProcessState(): Promise<ProcessState>;

  /**
   * Update process state.
   * @param updates - Partial process state to update
   */
  updateProcessState(updates: Partial<ProcessState>): Promise<void>;

  /**
   * Update ceremony status.
   * @param ceremony - The ceremony to update
   * @param status - Partial status to update
   */
  updateCeremony(
    ceremony: keyof CeremoniesState,
    status: Partial<CeremonyStatus>
  ): Promise<void>;

  // === Workflow Operations ===

  /**
   * Validate a status transition.
   * Checks if transitioning from one status to another is allowed.
   * @param fromStatus - Current status
   * @param toStatus - Target status
   * @returns Validation result
   */
  validateTransition(fromStatus: string, toStatus: string): TransitionResult;

  /**
   * Get allowed transitions from a status.
   * @param fromStatus - Current status
   * @returns List of valid target statuses
   */
  getAllowedTransitions(fromStatus: string): string[];
}

/**
 * Abstract base class with common functionality.
 * Provides shared workflow validation logic for all backends.
 */
export abstract class BaseBackend implements Backend {
  /** Backend type identifier - must be set by subclasses */
  abstract readonly type: 'github' | 'local';

  /** Workflow configuration for status transitions */
  protected workflowConfig: WorkflowConfig;

  /**
   * Create a new BaseBackend instance.
   * @param workflowConfig - Workflow configuration defining valid transitions
   */
  constructor(workflowConfig: WorkflowConfig) {
    this.workflowConfig = workflowConfig;
  }

  /**
   * Validate a status transition.
   * Common implementation shared by all backends.
   * @param fromStatus - Current status
   * @param toStatus - Target status
   * @returns Validation result with error details if invalid
   */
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

  /**
   * Get allowed transitions from a status.
   * @param fromStatus - Current status
   * @returns List of valid target statuses, empty array if status unknown
   */
  getAllowedTransitions(fromStatus: string): string[] {
    const statusConfig = this.workflowConfig.statuses[fromStatus];
    return statusConfig?.transitions ?? [];
  }

  // === Abstract methods that each backend must implement ===

  /** @inheritdoc */
  abstract getBoardState(): Promise<BoardState>;

  /** @inheritdoc */
  abstract syncBoard(): Promise<SyncResult>;

  /** @inheritdoc */
  abstract getIssue(issueNumber: number): Promise<ProjectIssue | null>;

  /** @inheritdoc */
  abstract createIssue(data: CreateIssueData): Promise<ProjectIssue>;

  /** @inheritdoc */
  abstract updateIssue(issueNumber: number, data: Partial<ProjectIssue>): Promise<ProjectIssue>;

  /** @inheritdoc */
  abstract moveIssue(issueNumber: number, toStatus: string): Promise<TransitionResult>;

  /** @inheritdoc */
  abstract getEvents(includeProcessed?: boolean): Promise<ProjectEvent[]>;

  /** @inheritdoc */
  abstract markEventsProcessed(eventIds: string[] | 'all'): Promise<number>;

  /** @inheritdoc */
  abstract getVelocityData(): Promise<VelocityData[]>;

  /** @inheritdoc */
  abstract getAverageVelocity(): Promise<number>;

  /** @inheritdoc */
  abstract recordVelocity(data: VelocityData): Promise<void>;

  /** @inheritdoc */
  abstract getProcessState(): Promise<ProcessState>;

  /** @inheritdoc */
  abstract updateProcessState(updates: Partial<ProcessState>): Promise<void>;

  /** @inheritdoc */
  abstract updateCeremony(
    ceremony: keyof CeremoniesState,
    status: Partial<CeremonyStatus>
  ): Promise<void>;
}
