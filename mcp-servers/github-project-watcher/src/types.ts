// Event types for GitHub Project changes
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

// Issue state from GitHub Project
export interface ProjectIssue {
  id: string;
  number: number;
  title: string;
  status: string;
  assignee?: string;
  labels: string[];
  estimate?: number;
  priority?: string;
  updatedAt: string;
}

// Board state snapshot
export interface BoardState {
  projectId: string;
  projectNumber: number;
  owner: string;
  issues: ProjectIssue[];
  lastPolled: string;
}

// Velocity data for metrics
export interface VelocityData {
  sprintNumber: number;
  pointsCommitted: number;
  pointsCompleted: number;
  startDate: string;
  endDate: string;
}

// Persisted state
export interface PersistedState {
  boardState: BoardState | null;
  events: ProjectEvent[];
  velocity: VelocityData[];
  lastEventId: number;
}

// Configuration
export interface WatcherConfig {
  githubToken: string;
  projectNumber: number;
  owner: string;
  ownerType: 'user' | 'organization';
  pollIntervalSeconds: number;
  stateFilePath: string;
}
