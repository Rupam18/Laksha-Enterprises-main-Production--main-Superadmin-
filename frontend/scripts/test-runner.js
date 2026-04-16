#!/usr/bin/env node

/**
 * Comprehensive Test Runner
 * Runs all tests and generates reports for the application
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// Configuration
const TEST_RESULTS_DIR = path.join(__dirname, '../test-results');
const COVERAGE_DIR = path.join(__dirname, '../coverage');

/**
 * Ensure directory exists
 */
function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

/**
 * Run command and capture output
 */
function runCommand(command, options = {}) {
  try {
    const output = execSync(command, {
      encoding: 'utf8',
      stdio: 'pipe',
      ...options
    });
    return { success: true, output };
  } catch (error) {
    return { 
      success: false, 
      output: error.stdout || '', 
      error: error.stderr || error.message 
    };
  }
}

/**
 * Format test results
 */
function formatTestResults(results) {
  const lines = results.split('\n');
  const summary = {
    total: 0,
    passed: 0,
    failed: 0,
    skipped: 0,
    coverage: null
  };
  
  // Parse Jest output
  lines.forEach(line => {
    if (line.includes('Tests:')) {
      const match = line.match(/(\d+) passed.*?(\d+) total/);
      if (match) {
        summary.passed = parseInt(match[1]);
        summary.total = parseInt(match[2]);
        summary.failed = summary.total - summary.passed;
      }
    }
    
    if (line.includes('All files')) {
      const coverageMatch = line.match(/(\d+\.?\d*)%/);
      if (coverageMatch) {
        summary.coverage = parseFloat(coverageMatch[1]);
      }
    }
  });
  
  return summary;
}

/**
 * Generate HTML report
 */
function generateHTMLReport(testResults) {
  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Test Results - Poultry Management System</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            margin: 0;
            padding: 20px;
            background-color: #f5f5f5;
        }
        .container {
            max-width: 1200px;
            margin: 0 auto;
            background: white;
            border-radius: 8px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
            overflow: hidden;
        }
        .header {
            background: #4f46e5;
            color: white;
            padding: 20px;
            text-align: center;
        }
        .summary {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 20px;
            padding: 20px;
        }
        .metric {
            text-align: center;
            padding: 20px;
            border-radius: 8px;
            background: #f8fafc;
        }
        .metric.passed { border-left: 4px solid #10b981; }
        .metric.failed { border-left: 4px solid #ef4444; }
        .metric.coverage { border-left: 4px solid #3b82f6; }
        .metric.total { border-left: 4px solid #6b7280; }
        .metric-value {
            font-size: 2rem;
            font-weight: bold;
            margin-bottom: 5px;
        }
        .metric-label {
            color: #6b7280;
            font-size: 0.875rem;
            text-transform: uppercase;
            letter-spacing: 0.05em;
        }
        .details {
            padding: 20px;
        }
        .test-suite {
            margin-bottom: 30px;
            border: 1px solid #e5e7eb;
            border-radius: 8px;
            overflow: hidden;
        }
        .test-suite-header {
            background: #f9fafb;
            padding: 15px 20px;
            font-weight: 600;
            border-bottom: 1px solid #e5e7eb;
        }
        .test-suite-content {
            padding: 20px;
        }
        .status-badge {
            display: inline-block;
            padding: 4px 8px;
            border-radius: 4px;
            font-size: 0.75rem;
            font-weight: 600;
            text-transform: uppercase;
        }
        .status-passed { background: #dcfce7; color: #166534; }
        .status-failed { background: #fecaca; color: #991b1b; }
        .timestamp {
            color: #6b7280;
            font-size: 0.875rem;
            text-align: center;
            padding: 20px;
            border-top: 1px solid #e5e7eb;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>Test Results</h1>
            <p>Poultry Management System - Frontend</p>
        </div>
        
        <div class="summary">
            <div class="metric total">
                <div class="metric-value">${testResults.unit.total + testResults.integration.total}</div>
                <div class="metric-label">Total Tests</div>
            </div>
            <div class="metric passed">
                <div class="metric-value">${testResults.unit.passed + testResults.integration.passed}</div>
                <div class="metric-label">Passed</div>
            </div>
            <div class="metric failed">
                <div class="metric-value">${testResults.unit.failed + testResults.integration.failed}</div>
                <div class="metric-label">Failed</div>
            </div>
            <div class="metric coverage">
                <div class="metric-value">${testResults.coverage || 'N/A'}%</div>
                <div class="metric-label">Coverage</div>
            </div>
        </div>
        
        <div class="details">
            <div class="test-suite">
                <div class="test-suite-header">
                    Unit Tests
                    <span class="status-badge ${testResults.unit.failed === 0 ? 'status-passed' : 'status-failed'}">
                        ${testResults.unit.failed === 0 ? 'Passed' : 'Failed'}
                    </span>
                </div>
                <div class="test-suite-content">
                    <p><strong>Total:</strong> ${testResults.unit.total}</p>
                    <p><strong>Passed:</strong> ${testResults.unit.passed}</p>
                    <p><strong>Failed:</strong> ${testResults.unit.failed}</p>
                </div>
            </div>
            
            <div class="test-suite">
                <div class="test-suite-header">
                    Integration Tests
                    <span class="status-badge ${testResults.integration.failed === 0 ? 'status-passed' : 'status-failed'}">
                        ${testResults.integration.failed === 0 ? 'Passed' : 'Failed'}
                    </span>
                </div>
                <div class="test-suite-content">
                    <p><strong>Total:</strong> ${testResults.integration.total}</p>
                    <p><strong>Passed:</strong> ${testResults.integration.passed}</p>
                    <p><strong>Failed:</strong> ${testResults.integration.failed}</p>
                </div>
            </div>
        </div>
        
        <div class="timestamp">
            Generated on ${new Date().toLocaleString()}
        </div>
    </div>
</body>
</html>
  `;
  
  return html;
}

/**
 * Main test runner function
 */
async function runTests() {
  console.log('🧪 Starting comprehensive test suite...\n');
  
  // Ensure directories exist
  ensureDir(TEST_RESULTS_DIR);
  ensureDir(COVERAGE_DIR);
  
  const results = {
    unit: { total: 0, passed: 0, failed: 0 },
    integration: { total: 0, passed: 0, failed: 0 },
    coverage: null,
    startTime: new Date(),
    endTime: null
  };
  
  // Run unit tests
  console.log('📋 Running unit tests...');
  const unitTestResult = runCommand('npm run test:unit');
  
  if (unitTestResult.success) {
    console.log('✅ Unit tests completed');
    results.unit = formatTestResults(unitTestResult.output);
  } else {
    console.log('❌ Unit tests failed');
    results.unit = formatTestResults(unitTestResult.output || unitTestResult.error);
    console.log(unitTestResult.error);
  }
  
  // Run integration tests
  console.log('\n🔗 Running integration tests...');
  const integrationTestResult = runCommand('npm run test:integration');
  
  if (integrationTestResult.success) {
    console.log('✅ Integration tests completed');
    results.integration = formatTestResults(integrationTestResult.output);
  } else {
    console.log('❌ Integration tests failed');
    results.integration = formatTestResults(integrationTestResult.output || integrationTestResult.error);
    console.log(integrationTestResult.error);
  }
  
  // Run coverage report
  console.log('\n📊 Generating coverage report...');
  const coverageResult = runCommand('npm run test:coverage');
  
  if (coverageResult.success) {
    console.log('✅ Coverage report generated');
    const coverageData = formatTestResults(coverageResult.output);
    results.coverage = coverageData.coverage;
  } else {
    console.log('⚠️  Coverage report failed');
    console.log(coverageResult.error);
  }
  
  results.endTime = new Date();
  
  // Generate reports
  console.log('\n📄 Generating test reports...');
  
  // Save JSON report
  const jsonReport = JSON.stringify(results, null, 2);
  fs.writeFileSync(path.join(TEST_RESULTS_DIR, 'test-results.json'), jsonReport);
  
  // Generate HTML report
  const htmlReport = generateHTMLReport(results);
  fs.writeFileSync(path.join(TEST_RESULTS_DIR, 'test-results.html'), htmlReport);
  
  // Print summary
  console.log('\n📈 Test Summary:');
  console.log('================');
  console.log(`Total Tests: ${results.unit.total + results.integration.total}`);
  console.log(`Passed: ${results.unit.passed + results.integration.passed}`);
  console.log(`Failed: ${results.unit.failed + results.integration.failed}`);
  console.log(`Coverage: ${results.coverage || 'N/A'}%`);
  console.log(`Duration: ${Math.round((results.endTime - results.startTime) / 1000)}s`);
  
  console.log('\n📁 Reports generated:');
  console.log(`  - JSON: ${path.join(TEST_RESULTS_DIR, 'test-results.json')}`);
  console.log(`  - HTML: ${path.join(TEST_RESULTS_DIR, 'test-results.html')}`);
  
  if (results.coverage) {
    console.log(`  - Coverage: ${path.join(COVERAGE_DIR, 'lcov-report/index.html')}`);
  }
  
  // Exit with appropriate code
  const totalFailed = results.unit.failed + results.integration.failed;
  if (totalFailed > 0) {
    console.log(`\n❌ ${totalFailed} test(s) failed`);
    process.exit(1);
  } else {
    console.log('\n✅ All tests passed!');
    process.exit(0);
  }
}

/**
 * Run specific test suite
 */
function runSpecificTests(suite) {
  console.log(`🧪 Running ${suite} tests...\n`);
  
  const commands = {
    unit: 'npm run test:unit',
    integration: 'npm run test:integration',
    coverage: 'npm run test:coverage',
    watch: 'npm run test:watch',
    ci: 'npm run test:ci'
  };
  
  const command = commands[suite];
  if (!command) {
    console.error(`❌ Unknown test suite: ${suite}`);
    console.log('Available suites: unit, integration, coverage, watch, ci');
    process.exit(1);
  }
  
  const result = runCommand(command, { stdio: 'inherit' });
  process.exit(result.success ? 0 : 1);
}

/**
 * Main function
 */
function main() {
  const args = process.argv.slice(2);
  const command = args[0];
  
  console.log('🔧 Poultry Management System - Test Runner\n');
  
  switch (command) {
    case 'unit':
    case 'integration':
    case 'coverage':
    case 'watch':
    case 'ci':
      runSpecificTests(command);
      break;
    case 'all':
    case undefined:
      runTests();
      break;
    default:
      console.log('Usage: node test-runner.js [command]');
      console.log('');
      console.log('Commands:');
      console.log('  all          - Run all tests and generate reports (default)');
      console.log('  unit         - Run unit tests only');
      console.log('  integration  - Run integration tests only');
      console.log('  coverage     - Run tests with coverage report');
      console.log('  watch        - Run tests in watch mode');
      console.log('  ci           - Run tests for CI/CD');
      break;
  }
}

// Run if called directly
if (require.main === module) {
  main();
}

module.exports = {
  runTests,
  runSpecificTests,
  formatTestResults,
  generateHTMLReport
};