#!/usr/bin/env node

// CLI entry point for scrum-claude ui
// This file bootstraps the TypeScript server

import('../dist/server/index.js').catch((err) => {
  console.error('Failed to start Scrum Claude UI:', err.message);
  process.exit(1);
});
