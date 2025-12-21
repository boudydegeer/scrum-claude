import { z } from 'zod';
import { StateManager } from './state';
import { Poller } from './poller';

export interface ToolDefinition {
  name: string;
  description: string;
  inputSchema: z.ZodObject<any>;
  handler: (input: any) => Promise<any>;
}

export function createTools(state: StateManager, poller: Poller): ToolDefinition[] {
  return [
    {
      name: 'get_board_state',
      description: 'Get current state of all issues in the GitHub Project board. Returns issues with their status, assignee, labels, and estimates.',
      inputSchema: z.object({}),
      handler: async () => {
        const boardState = state.getBoardState();
        if (!boardState) {
          return {
            success: false,
            error: 'No board state available. Run sync first.',
          };
        }
        return {
          success: true,
          data: {
            projectNumber: boardState.projectNumber,
            owner: boardState.owner,
            lastPolled: boardState.lastPolled,
            issueCount: boardState.issues.length,
            issues: boardState.issues.map(issue => ({
              number: issue.number,
              title: issue.title,
              status: issue.status,
              assignee: issue.assignee || 'Unassigned',
              estimate: issue.estimate,
              priority: issue.priority,
              labels: issue.labels,
            })),
            byStatus: groupByStatus(boardState.issues),
          },
        };
      },
    },
    {
      name: 'get_pending_events',
      description: 'Get events since last check (issues moved, created, updated, closed). These are changes that occurred in GitHub Projects that Claude should react to.',
      inputSchema: z.object({
        includeProcessed: z.boolean().optional().default(false),
      }),
      handler: async (input: { includeProcessed?: boolean }) => {
        const events = state.getEvents(input.includeProcessed);
        return {
          success: true,
          data: {
            pendingCount: events.filter(e => !e.processed).length,
            totalCount: events.length,
            events: events.map(e => ({
              id: e.id,
              type: e.type,
              issueNumber: e.issueNumber,
              issueTitle: e.issueTitle,
              fromStatus: e.fromStatus,
              toStatus: e.toStatus,
              timestamp: e.timestamp,
              processed: e.processed,
            })),
          },
        };
      },
    },
    {
      name: 'mark_events_processed',
      description: 'Mark events as processed so they do not appear in pending events. Use after handling events.',
      inputSchema: z.object({
        eventIds: z.array(z.string()).optional(),
        markAll: z.boolean().optional().default(false),
      }),
      handler: async (input: { eventIds?: string[]; markAll?: boolean }) => {
        if (input.markAll) {
          const count = state.markAllEventsProcessed();
          return {
            success: true,
            data: { markedCount: count },
          };
        }

        if (input.eventIds && input.eventIds.length > 0) {
          let marked = 0;
          for (const id of input.eventIds) {
            if (state.markEventProcessed(id)) {
              marked++;
            }
          }
          return {
            success: true,
            data: { markedCount: marked },
          };
        }

        return {
          success: false,
          error: 'Provide eventIds or set markAll to true',
        };
      },
    },
    {
      name: 'sync_board',
      description: 'Force synchronization with GitHub Projects. Polls the latest state and detects any changes.',
      inputSchema: z.object({}),
      handler: async () => {
        try {
          const events = await poller.poll();
          const boardState = state.getBoardState();
          return {
            success: true,
            data: {
              lastPolled: boardState?.lastPolled,
              issueCount: boardState?.issues.length || 0,
              newEventsDetected: events.length,
              events: events.map(e => ({
                type: e.type,
                issueNumber: e.issueNumber,
                issueTitle: e.issueTitle,
              })),
            },
          };
        } catch (error) {
          return {
            success: false,
            error: `Sync failed: ${error}`,
          };
        }
      },
    },
    {
      name: 'get_velocity_data',
      description: 'Get historical velocity metrics for sprint planning. Shows points completed per sprint and average velocity.',
      inputSchema: z.object({}),
      handler: async () => {
        const velocity = state.getVelocityData();
        const average = state.getAverageVelocity();
        return {
          success: true,
          data: {
            averageVelocity: average,
            sprintCount: velocity.length,
            sprints: velocity.map(v => ({
              sprintNumber: v.sprintNumber,
              pointsCommitted: v.pointsCommitted,
              pointsCompleted: v.pointsCompleted,
              completionRate: v.pointsCommitted > 0
                ? Math.round((v.pointsCompleted / v.pointsCommitted) * 100)
                : 0,
              startDate: v.startDate,
              endDate: v.endDate,
            })),
          },
        };
      },
    },
    {
      name: 'record_sprint_velocity',
      description: 'Record velocity data for a completed sprint. Use at the end of each sprint.',
      inputSchema: z.object({
        sprintNumber: z.number(),
        pointsCommitted: z.number(),
        pointsCompleted: z.number(),
        startDate: z.string(),
        endDate: z.string(),
      }),
      handler: async (input) => {
        state.addVelocityData(input);
        return {
          success: true,
          data: {
            recorded: input,
            newAverage: state.getAverageVelocity(),
          },
        };
      },
    },
  ];
}

function groupByStatus(issues: { status: string }[]): Record<string, number> {
  return issues.reduce((acc, issue) => {
    acc[issue.status] = (acc[issue.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
}
