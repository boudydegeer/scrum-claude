#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('Setting up Agile Team Plugin...\n');

const projectRoot = process.env.CLAUDE_PROJECT_DIR || process.cwd();

const claudeDir = path.join(projectRoot, '.claude');
if (!fs.existsSync(claudeDir)) {
  fs.mkdirSync(claudeDir, { recursive: true });
  console.log('Created .claude directory');
}

const sprintsDir = path.join(claudeDir, 'sprints');
if (!fs.existsSync(sprintsDir)) {
  fs.mkdirSync(sprintsDir, { recursive: true });
  console.log('Created sprints/ directory');
}

console.log('\nAgile Team Plugin installed successfully!\n');
console.log('Available commands:');
console.log('  /sprint-planning [number] - Start sprint planning');
console.log('  /daily-standup            - Generate standup report');
console.log('  /code-review [branch]     - Review code changes');
console.log('  /retrospective [number]   - Sprint retrospective');
console.log('  /deploy [environment]     - Deploy with safety checks');
