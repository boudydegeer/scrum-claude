import { GitHubClient } from './github';
import { StateManager } from './state';
import { ProjectIssue, ProjectEvent, WatcherConfig } from './types';

export class Poller {
  private github: GitHubClient;
  private state: StateManager;
  private config: WatcherConfig;
  private intervalId: NodeJS.Timeout | null = null;

  constructor(config: WatcherConfig, state: StateManager) {
    this.config = config;
    this.github = new GitHubClient(config);
    this.state = state;
  }

  async poll(): Promise<ProjectEvent[]> {
    const newEvents: ProjectEvent[] = [];

    try {
      const newBoardState = await this.github.fetchBoardState();
      const oldBoardState = this.state.getBoardState();

      if (oldBoardState) {
        // Detect changes by comparing states
        const events = this.detectChanges(oldBoardState.issues, newBoardState.issues);
        events.forEach(event => {
          const savedEvent = this.state.addEvent(event);
          newEvents.push(savedEvent);
        });
      }

      // Update board state
      this.state.setBoardState(newBoardState);

      return newEvents;
    } catch (error) {
      console.error('Polling error:', error);
      throw error;
    }
  }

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
          timestamp: new Date().toISOString(),
        });
      }
    }

    // Check for moved/updated issues
    for (const [number, newIssue] of newMap) {
      const oldIssue = oldMap.get(number);
      if (oldIssue) {
        // Check if status changed
        if (oldIssue.status !== newIssue.status) {
          events.push({
            type: 'issue_moved',
            issueNumber: number,
            issueTitle: newIssue.title,
            fromStatus: oldIssue.status,
            toStatus: newIssue.status,
            timestamp: new Date().toISOString(),
          });
        }
        // Check if issue was updated (other changes)
        else if (oldIssue.updatedAt !== newIssue.updatedAt) {
          events.push({
            type: 'issue_updated',
            issueNumber: number,
            issueTitle: newIssue.title,
            toStatus: newIssue.status,
            timestamp: new Date().toISOString(),
          });
        }
      }
    }

    // Check for closed/removed issues
    for (const [number, oldIssue] of oldMap) {
      if (!newMap.has(number)) {
        events.push({
          type: 'issue_closed',
          issueNumber: number,
          issueTitle: oldIssue.title,
          fromStatus: oldIssue.status,
          timestamp: new Date().toISOString(),
        });
      }
    }

    return events;
  }

  start(): void {
    if (this.intervalId) {
      console.log('Poller already running');
      return;
    }

    console.log(`Starting poller with ${this.config.pollIntervalSeconds}s interval`);

    // Initial poll
    this.poll().catch(console.error);

    // Set up interval
    this.intervalId = setInterval(() => {
      this.poll().catch(console.error);
    }, this.config.pollIntervalSeconds * 1000);
  }

  stop(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
      console.log('Poller stopped');
    }
  }
}
