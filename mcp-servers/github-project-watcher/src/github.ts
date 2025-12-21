import { graphql } from '@octokit/graphql';
import { ProjectIssue, BoardState, WatcherConfig } from './types';

export class GitHubClient {
  private graphqlWithAuth: typeof graphql;
  private config: WatcherConfig;

  constructor(config: WatcherConfig) {
    this.config = config;
    this.graphqlWithAuth = graphql.defaults({
      headers: {
        authorization: `token ${config.githubToken}`,
      },
    });
  }

  async fetchBoardState(): Promise<BoardState> {
    const ownerField = this.config.ownerType === 'user' ? 'user' : 'organization';

    const query = `
      query($owner: String!, $number: Int!) {
        ${ownerField}(login: $owner) {
          projectV2(number: $number) {
            id
            title
            items(first: 100) {
              nodes {
                id
                content {
                  ... on Issue {
                    number
                    title
                    updatedAt
                    labels(first: 10) {
                      nodes {
                        name
                      }
                    }
                    assignees(first: 1) {
                      nodes {
                        login
                      }
                    }
                  }
                }
                fieldValues(first: 10) {
                  nodes {
                    ... on ProjectV2ItemFieldSingleSelectValue {
                      name
                      field {
                        ... on ProjectV2SingleSelectField {
                          name
                        }
                      }
                    }
                    ... on ProjectV2ItemFieldNumberValue {
                      number
                      field {
                        ... on ProjectV2Field {
                          name
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    `;

    try {
      const result: any = await this.graphqlWithAuth(query, {
        owner: this.config.owner.replace('@', ''),
        number: this.config.projectNumber,
      });

      const project = result[ownerField]?.projectV2;
      if (!project) {
        throw new Error('Project not found');
      }

      const issues: ProjectIssue[] = project.items.nodes
        .filter((item: any) => item.content?.number)
        .map((item: any) => {
          const content = item.content;
          const fieldValues = item.fieldValues?.nodes || [];

          // Extract status from field values
          const statusField = fieldValues.find(
            (f: any) => f.field?.name === 'Status'
          );
          const estimateField = fieldValues.find(
            (f: any) => f.field?.name === 'Estimate' || f.field?.name === 'Points'
          );
          const priorityField = fieldValues.find(
            (f: any) => f.field?.name === 'Priority'
          );

          return {
            id: item.id,
            number: content.number,
            title: content.title,
            status: statusField?.name || 'No Status',
            assignee: content.assignees?.nodes?.[0]?.login,
            labels: content.labels?.nodes?.map((l: any) => l.name) || [],
            estimate: estimateField?.number,
            priority: priorityField?.name,
            updatedAt: content.updatedAt,
          };
        });

      return {
        projectId: project.id,
        projectNumber: this.config.projectNumber,
        owner: this.config.owner,
        issues,
        lastPolled: new Date().toISOString(),
      };
    } catch (error) {
      console.error('Error fetching board state:', error);
      throw error;
    }
  }
}
