/**
 * scrum-claude Configuration Loader
 *
 * This module handles loading and validating configuration from config files.
 * It provides sensible defaults for all configuration options and supports
 * environment variable overrides for MCP settings.
 *
 * Configuration Priority (highest to lowest):
 * 1. Environment variables
 * 2. User's .scrum-claude/config.yaml (preferred)
 * 3. User's .scrum-claude.json (deprecated, for migration)
 * 4. Default values
 *
 * @module config
 */

const fs = require('fs');
const path = require('path');

// Try to load js-yaml, fallback gracefully if not available
let yaml;
try {
  yaml = require('js-yaml');
} catch (e) {
  yaml = null;
}

/**
 * Default configuration values for scrum-claude.
 * These values are used when not overridden by user config or environment variables.
 */
const DEFAULTS = {
  version: '2.0',
  github: {
    project: { number: 1, owner: '@me', ownerType: 'user' },
    fields: {
      status: 'Status', sprint: 'Sprint', priority: 'Priority',
      estimate: 'Estimate', refined: 'Refined'
    },
    statuses: {
      backlog: 'Backlog', todo: 'Todo', inProgress: 'In Progress',
      inReview: 'In Review', done: 'Done'
    }
  },
  sprint: { durationDays: 14, currentNumber: 1 },
  estimation: {
    scale: 'fibonacci',
    varianceThreshold: 2,
    values: {
      '1': '< 1 hour', '2': '1-2 hours', '3': 'Half day',
      '5': '1 day', '8': '2-3 days', '13': '1 week', '21': 'Epic (break down)'
    }
  },
  qualityGates: {
    minCoverage: 80, maxComplexity: 10,
    requiredChecks: ['tests', 'lint', 'types', 'security'],
    autoFix: true, securityThreshold: 'high'
  },
  execution: { itemFetchLimit: 100, maxRetries: 3, testTimeoutSeconds: 300 },
  blockers: {
    autoEscalateAfterHours: 4, checkIntervalMinutes: 30, impactThresholdPoints: 5
  },
  approvals: {
    timeouts: { design: '24h', merge: '4h', security: '1h', deploy: '30m' }
  },
  mcp: { pollIntervalSeconds: 30, eventRetentionCount: 100, velocityHistorySize: 10 },
  retrospective: { docsPath: 'docs/retrospectives' },
  specWriter: { enabled: true, requireApproval: true, analyzeCodebase: true }
};

/**
 * Deep merge two objects recursively.
 * Arrays are replaced entirely (not merged).
 *
 * @param {Object} target - The base object with default values
 * @param {Object} source - The object with override values
 * @returns {Object} A new merged object
 *
 * @example
 * const merged = deepMerge(
 *   { a: 1, b: { c: 2, d: 3 } },
 *   { b: { c: 10 } }
 * );
 * // Result: { a: 1, b: { c: 10, d: 3 } }
 */
function deepMerge(target, source) {
  const result = { ...target };
  for (const key in source) {
    if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
      result[key] = deepMerge(target[key] || {}, source[key]);
    } else {
      result[key] = source[key];
    }
  }
  return result;
}

/**
 * Load configuration from config files.
 * Merges user configuration with defaults and applies environment variable overrides.
 *
 * Looks for configuration in this order:
 * 1. .scrum-claude/config.yaml (preferred)
 * 2. .scrum-claude.json (deprecated, for migration)
 *
 * @param {string} [projectPath=process.cwd()] - The directory containing config files
 * @returns {Object} The merged configuration object
 *
 * @example
 * // Load config from current directory
 * const config = loadConfig();
 *
 * @example
 * // Load config from specific directory
 * const config = loadConfig('/path/to/project');
 *
 * @example
 * // Access nested config values
 * const projectNumber = loadConfig().github.project.number;
 */
function loadConfig(projectPath = process.cwd()) {
  const yamlConfigPath = path.join(projectPath, '.scrum-claude', 'config.yaml');
  const jsonConfigPath = path.join(projectPath, '.scrum-claude.json');

  let config = { ...DEFAULTS };
  let configLoaded = false;

  // Try YAML config first (preferred)
  if (fs.existsSync(yamlConfigPath)) {
    if (yaml) {
      try {
        const fileContents = fs.readFileSync(yamlConfigPath, 'utf8');
        const userConfig = yaml.load(fileContents);
        config = deepMerge(DEFAULTS, userConfig);
        configLoaded = true;
      } catch (err) {
        console.warn(`Warning: Could not parse .scrum-claude/config.yaml: ${err.message}`);
      }
    } else {
      console.warn('Warning: js-yaml package not installed. Run: npm install js-yaml');
    }
  }

  // Fallback to JSON config (deprecated)
  if (!configLoaded && fs.existsSync(jsonConfigPath)) {
    try {
      const fileContents = fs.readFileSync(jsonConfigPath, 'utf8');
      const userConfig = JSON.parse(fileContents);
      config = deepMerge(DEFAULTS, userConfig);
      console.warn('Note: .scrum-claude.json is deprecated. Consider migrating to .scrum-claude/config.yaml');
    } catch (err) {
      console.warn(`Warning: Could not parse .scrum-claude.json: ${err.message}`);
    }
  }

  // ENV variable overrides (highest priority)
  if (process.env.PROJECT_NUMBER) {
    config.github.project.number = parseInt(process.env.PROJECT_NUMBER, 10);
  }
  if (process.env.PROJECT_OWNER) {
    config.github.project.owner = process.env.PROJECT_OWNER;
  }
  if (process.env.PROJECT_OWNER_TYPE) {
    config.github.project.ownerType = process.env.PROJECT_OWNER_TYPE;
  }
  if (process.env.POLL_INTERVAL_SECONDS) {
    config.mcp.pollIntervalSeconds = parseInt(process.env.POLL_INTERVAL_SECONDS, 10);
  }

  return config;
}

/**
 * Get a specific configuration value using dot notation path.
 *
 * @param {string} configPath - Dot-separated path to the config value (e.g., 'github.project.number')
 * @param {*} [defaultValue] - Value to return if the path doesn't exist
 * @returns {*} The configuration value or defaultValue if not found
 *
 * @example
 * // Get project number with a default
 * const projectNumber = getConfig('github.project.number', 1);
 *
 * @example
 * // Get nested value
 * const sprintDuration = getConfig('sprint.durationDays');
 */
function getConfig(configPath, defaultValue) {
  const config = loadConfig();
  const keys = configPath.split('.');
  let value = config;
  for (const key of keys) {
    value = value?.[key];
  }
  return value ?? defaultValue;
}

module.exports = { loadConfig, getConfig, DEFAULTS, deepMerge };
