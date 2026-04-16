#!/usr/bin/env node

/**
 * Test Runner Script
 * Provides different test running options
 */

const { spawn } = require('child_process');
const path = require('path');

// Parse command line arguments
const args = process.argv.slice(2);
const command = args[0] || 'all';

// Test commands
const testCommands = {
  // Run all tests
  all: ['npm', ['test', '--', '--watchAll=false']],
  
  // Run tests in watch mode
  watch: ['npm', ['test']],
  
  // Run tests with coverage
  coverage: ['npm', ['run', 'test:coverage']],
  
  // Run unit tests only
  unit: ['npm', ['test', '--', '--testPathPattern=__tests__', '--testPathIgnorePatterns=integration', '--watchAll=false']],
  
  // Run integration tests only
  integration: ['npm', ['test', '--', '--testPathPattern=integration', '--watchAll=false']],
  
  // Run tests for specific component
  component: ['npm', ['test', '--', '--testNamePattern', args[1] || '', '--watchAll=false']],
  
  // Run tests with verbose output
  verbose: ['npm', ['test', '--', '--verbose', '--watchAll=false']],
  
  // Run tests and update snapshots
  update: ['npm', ['test', '--', '--updateSnapshot', '--watchAll=false']],
  
  // Run tests in CI mode
  ci: ['npm', ['test', '--', '--ci', '--coverage', '--watchAll=false', '--silent']],
};

// Help text
const helpText = `
Test Runner Script

Usage: node scripts/test.js [command] [options]

Commands:
  all         Run all tests (default)
  watch       Run tests in watch mode
  coverage    Run tests with coverage report
  unit        Run unit tests only
  integration Run integration tests only
  component   Run tests for specific component (requires component name)
  verbose     Run tests with verbose output
  update      Run tests and update snapshots
  ci          Run tests in CI mode
  help        Show this help message

Examples:
  node scripts/test.js all
  node scripts/test.js watch
  node scripts/test.js coverage
  node scripts/test.js component Button
  node scripts/test.js unit
  node scripts/test.js integration
`;

// Show help
if (command === 'help' || command === '--help' || command === '-h') {
  console.log(helpText);
  process.exit(0);
}

// Get test command
const testCommand = testCommands[command];

if (!testCommand) {
  console.error(`Unknown command: ${command}`);
  console.log(helpText);
  process.exit(1);
}

// Run the test command
console.log(`Running: ${testCommand[0]} ${testCommand[1].join(' ')}`);

const child = spawn(testCommand[0], testCommand[1], {
  stdio: 'inherit',
  shell: true,
  cwd: process.cwd(),
});

child.on('close', (code) => {
  process.exit(code);
});

child.on('error', (error) => {
  console.error('Error running tests:', error);
  process.exit(1);
});