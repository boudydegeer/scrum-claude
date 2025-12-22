#!/usr/bin/env node
import { Command } from 'commander';
import * as fs from 'fs';
import * as path from 'path';
import open from 'open';
import { startServer } from './server.js';

const program = new Command();

/**
 * Find .scrum-claude directory by walking up from cwd
 */
function findScrumClaudeDir(): string | null {
  let currentDir = process.cwd();
  const root = path.parse(currentDir).root;

  while (currentDir !== root) {
    const scrumClaudePath = path.join(currentDir, '.scrum-claude');
    if (fs.existsSync(scrumClaudePath) && fs.statSync(scrumClaudePath).isDirectory()) {
      return scrumClaudePath;
    }
    currentDir = path.dirname(currentDir);
  }

  return null;
}

/**
 * Initialize a new .scrum-claude directory
 */
function initializeScrumClaudeDir(targetPath: string): void {
  const dirs = ['issues', 'sprints'];

  fs.mkdirSync(targetPath, { recursive: true });

  for (const dir of dirs) {
    fs.mkdirSync(path.join(targetPath, dir), { recursive: true });
  }

  // Create default config.yaml
  const configPath = path.join(targetPath, 'config.yaml');
  if (!fs.existsSync(configPath)) {
    const defaultConfig = `# Scrum Claude Configuration
workflow:
  statuses:
    Backlog:
      transitions: [Todo, In Progress]
    Todo:
      transitions: [In Progress, Backlog]
    In Progress:
      transitions: [Review, Todo, Blocked]
    Blocked:
      transitions: [In Progress, Todo]
    Review:
      transitions: [Done, In Progress]
    Done:
      transitions: [Backlog]
`;
    fs.writeFileSync(configPath, defaultConfig, 'utf-8');
  }

  // Create default state.yaml
  const statePath = path.join(targetPath, 'state.yaml');
  if (!fs.existsSync(statePath)) {
    const defaultState = `# Scrum Claude State
currentSprint: 1
sprintPhase: planning
lastEventId: 0
ceremonies:
  sprintPlanning:
    status: pending
  dailyStandup:
    status: pending
  sprintReview:
    status: pending
  sprintRetrospective:
    status: pending
  backlogRefinement:
    status: pending
  estimation:
    status: pending
  release:
    status: pending
events: []
velocity: []
`;
    fs.writeFileSync(statePath, defaultState, 'utf-8');
  }

  console.log(`Initialized .scrum-claude directory at ${targetPath}`);
}

program
  .name('scrum-claude')
  .description('Scrum Claude UI - Local Jira-like interface for YAML-based project management')
  .version('0.1.0');

program
  .command('ui')
  .description('Start the Scrum Claude UI server')
  .option('-p, --port <number>', 'Port to run the server on', '3000')
  .option('--no-open', 'Do not automatically open the browser')
  .option('-d, --dir <path>', 'Path to .scrum-claude directory')
  .option('--init', 'Initialize .scrum-claude directory if not found')
  .action(async (options) => {
    const port = parseInt(options.port, 10);

    // Find or use specified directory
    let scrumClaudeDir = options.dir
      ? path.resolve(options.dir)
      : findScrumClaudeDir();

    if (!scrumClaudeDir) {
      if (options.init) {
        scrumClaudeDir = path.join(process.cwd(), '.scrum-claude');
        initializeScrumClaudeDir(scrumClaudeDir);
      } else {
        console.error('Error: .scrum-claude directory not found.');
        console.error('Run from a project with .scrum-claude/ or use --init to create one.');
        process.exit(1);
      }
    }

    if (!fs.existsSync(scrumClaudeDir)) {
      if (options.init) {
        initializeScrumClaudeDir(scrumClaudeDir);
      } else {
        console.error(`Error: Directory not found: ${scrumClaudeDir}`);
        process.exit(1);
      }
    }

    console.log(`Starting Scrum Claude UI...`);
    console.log(`Using data from: ${scrumClaudeDir}`);

    try {
      const server = await startServer({ port, scrumClaudeDir });

      const url = `http://localhost:${port}`;
      console.log(`Server running at ${url}`);

      if (options.open !== false) {
        console.log('Opening browser...');
        await open(url);
      }

      // Handle graceful shutdown
      const shutdown = () => {
        console.log('\nShutting down...');
        server.close(() => {
          console.log('Server closed.');
          process.exit(0);
        });
      };

      process.on('SIGINT', shutdown);
      process.on('SIGTERM', shutdown);
    } catch (error) {
      console.error('Failed to start server:', error);
      process.exit(1);
    }
  });

program
  .command('init')
  .description('Initialize a new .scrum-claude directory in the current folder')
  .action(() => {
    const targetPath = path.join(process.cwd(), '.scrum-claude');

    if (fs.existsSync(targetPath)) {
      console.error('Error: .scrum-claude directory already exists.');
      process.exit(1);
    }

    initializeScrumClaudeDir(targetPath);
  });

program.parse();
