#!/usr/bin/env node
import { Command } from 'commander';
import { spawn } from 'child_process';
import * as path from 'path';
import * as fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const program = new Command();

program
  .name('scrum-claude')
  .description('Scrum Claude - Agile project management for Claude Code')
  .version('0.1.0');

program
  .command('ui')
  .description('Start the Scrum Claude UI server')
  .option('-p, --port <number>', 'Port to run the server on', '3000')
  .option('--no-open', 'Do not automatically open the browser')
  .option('-d, --dir <path>', 'Path to .scrum-claude directory')
  .option('--init', 'Initialize .scrum-claude directory if not found')
  .action(async (options) => {
    const cwd = process.cwd();

    // Build arguments for the UI server
    const args: string[] = ['ui'];

    if (options.port) {
      args.push('--port', options.port);
    }

    if (options.open === false) {
      args.push('--no-open');
    }

    if (options.dir) {
      args.push('--dir', options.dir);
    } else {
      // Pass current working directory as --dir
      args.push('--dir', cwd);
    }

    if (options.init) {
      args.push('--init');
    }

    // Try to find the @scrum-claude/ui CLI
    const uiCliPaths = [
      // In development (monorepo)
      path.resolve(__dirname, '../../ui/dist/server/index.js'),
      // When installed as dependency
      path.resolve(__dirname, '../node_modules/@scrum-claude/ui/dist/server/index.js'),
      // Global installation
      path.resolve(__dirname, '../../@scrum-claude/ui/dist/server/index.js'),
    ];

    let uiCliPath: string | null = null;
    for (const p of uiCliPaths) {
      if (fs.existsSync(p)) {
        uiCliPath = p;
        break;
      }
    }

    if (!uiCliPath) {
      // Fallback: try to require the module directly
      try {
        const { startServer } = await import('@scrum-claude/ui');

        // If we can import it, use the programmatic API
        const port = parseInt(options.port, 10);
        const scrumClaudeDir = options.dir || findScrumClaudeDir(cwd);

        if (!scrumClaudeDir && !options.init) {
          console.error('Error: .scrum-claude directory not found.');
          console.error('Run from a project with .scrum-claude/ or use --init to create one.');
          process.exit(1);
        }

        console.log(`Starting Scrum Claude UI...`);
        console.log(`Using data from: ${scrumClaudeDir || path.join(cwd, '.scrum-claude')}`);

        // Use the startServer function directly
        const server = await startServer({
          port,
          scrumClaudeDir: scrumClaudeDir || path.join(cwd, '.scrum-claude'),
        });

        const url = `http://localhost:${port}`;
        console.log(`Server running at ${url}`);

        if (options.open !== false) {
          const open = (await import('open')).default;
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
        return;
      } catch (err) {
        console.error('Error: Could not find @scrum-claude/ui package.');
        console.error('Please ensure @scrum-claude/ui is installed.');
        console.error('Run: pnpm add @scrum-claude/ui');
        process.exit(1);
      }
    }

    // Spawn the UI CLI process
    const child = spawn('node', [uiCliPath, ...args], {
      stdio: 'inherit',
      cwd,
    });

    child.on('error', (err) => {
      console.error('Failed to start UI server:', err.message);
      process.exit(1);
    });

    child.on('exit', (code) => {
      process.exit(code ?? 0);
    });
  });

program
  .command('init')
  .description('Initialize a new .scrum-claude directory in the current folder')
  .action(async () => {
    const targetPath = path.join(process.cwd(), '.scrum-claude');

    if (fs.existsSync(targetPath)) {
      console.error('Error: .scrum-claude directory already exists.');
      process.exit(1);
    }

    initializeScrumClaudeDir(targetPath);
  });

/**
 * Find .scrum-claude directory by walking up from a starting directory
 */
function findScrumClaudeDir(startDir: string): string | null {
  let currentDir = startDir;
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

program.parse();
