# Testing Documentation

This directory contains all tests for the Poultry Management Frontend application.

## Test Structure

```
src/__tests__/
├── integration/          # Integration tests for complete user workflows
├── README.md            # This file
└── ...

src/components/
├── common/
│   └── __tests__/       # Unit tests for common components
├── forms/
│   └── __tests__/       # Unit tests for form components
└── ...

src/contexts/
└── __tests__/           # Tests for React contexts

src/utils/
└── __tests__/           # Tests for utility functions
```

## Test Types

### Unit Tests

- Test individual components in isolation
- Located in `__tests__` folders next to the components they test
- Focus on component behavior, props, and rendering

### Integration Tests

- Test complete user workflows and component interactions
- Located in `src/__tests__/integration/`
- Test how multiple components work together

### Context Tests

- Test React contexts and their providers
- Located in `src/contexts/__tests__/`
- Test state management and context behavior

### Utility Tests

- Test utility functions and helpers
- Located in `src/utils/__tests__/`
- Test pure functions and helper utilities

## Running Tests

### Basic Commands

```bash
# Run all tests
npm test

# Run tests with coverage
npm run test:coverage

# Run tests in watch mode
npm run test:watch

# Run only unit tests
npm run test:unit

# Run only integration tests
npm run test:integration

# Run tests in CI mode
npm run test:ci

# Run tests with verbose output
npm run test:verbose

# Update snapshots
npm run test:update
```

### Using the Test Runner Script

```bash
# Run all tests
npm run test:runner all

# Run tests in watch mode
npm run test:runner watch

# Run tests with coverage
npm run test:runner coverage

# Run tests for specific component
npm run test:runner component Button

# Run unit tests only
npm run test:runner unit

# Run integration tests only
npm run test:runner integration

# Show help
npm run test:runner help
```

## Test Utilities

### Custom Render Functions

The `test-utils.js` file provides custom render functions that include all necessary providers:

```javascript
import { render, screen, fireEvent } from '../utils/test-utils';

// Renders component with all providers (Auth, Toast, Loading, Router)
render(<MyComponent />);

// Renders component with specific route
renderWithRouter(<MyComponent />, { route: '/dashboard' });

// Renders component without authentication context
renderWithoutAuth(<MyComponent />);
```

### Mock Data

Pre-configured mock data is available for testing:

```javascript
import {
  mockUser,
  mockApiResponses,
  mockAuthContext,
  mockToastContext,
  mockLoadingContext,
} from '../utils/test-utils';
```

### Mock Functions

Utility functions for mocking browser APIs:

```javascript
import {
  mockLocalStorage,
  mockMatchMedia,
  mockIntersectionObserver,
  mockResizeObserver,
  mockConsole,
} from '../utils/test-utils';
```

## Writing Tests

### Component Tests

```javascript
import React from 'react';
import { render, screen, fireEvent } from '../../../utils/test-utils';
import MyComponent from '../MyComponent';

describe('MyComponent', () => {
  it('renders correctly', () => {
    render(<MyComponent />);
    expect(screen.getByText('Expected Text')).toBeInTheDocument();
  });

  it('handles user interactions', () => {
    const handleClick = jest.fn();
    render(<MyComponent onClick={handleClick} />);

    fireEvent.click(screen.getByRole('button'));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });
});
```

### Context Tests

```javascript
import React from 'react';
import { render, screen } from '../../utils/test-utils';
import { MyProvider, useMyContext } from '../MyContext';

const TestComponent = () => {
  const { value, setValue } = useMyContext();
  return (
    <div>
      <span data-testid="value">{value}</span>
      <button onClick={() => setValue('new value')}>Update</button>
    </div>
  );
};

describe('MyContext', () => {
  it('provides context value', () => {
    render(
      <MyProvider>
        <TestComponent />
      </MyProvider>
    );

    expect(screen.getByTestId('value')).toHaveTextContent('initial value');
  });
});
```

### Integration Tests

```javascript
import React from 'react';
import { render, screen, fireEvent, waitFor } from '../../utils/test-utils';
import App from '../../App';

describe('User Workflow', () => {
  it('completes purchase creation workflow', async () => {
    render(<App />);

    // Navigate to purchases
    fireEvent.click(screen.getByRole('link', { name: /purchases/i }));

    // Open create form
    fireEvent.click(screen.getByRole('button', { name: /add purchase/i }));

    // Fill form
    fireEvent.change(screen.getByLabelText(/vendor/i), {
      target: { value: '1' },
    });

    // Submit
    fireEvent.click(screen.getByRole('button', { name: /save/i }));

    // Verify result
    await waitFor(() => {
      expect(screen.getByText(/purchase created/i)).toBeInTheDocument();
    });
  });
});
```

## Test Configuration

### Jest Configuration

The Jest configuration is in `jest.config.js` and includes:

- Custom test environment setup
- Module name mapping for path aliases
- Coverage thresholds and reporting
- Transform ignore patterns for ES modules

### Setup Files

- `setupTests.js` - Global test setup and mocks
- `test-utils.js` - Custom render functions and utilities

## Coverage Requirements

The project maintains the following coverage thresholds:

- **Branches**: 70%
- **Functions**: 70%
- **Lines**: 70%
- **Statements**: 70%

## Best Practices

### 1. Test Behavior, Not Implementation

```javascript
// Good - tests behavior
expect(screen.getByText('Welcome')).toBeInTheDocument();

// Bad - tests implementation
expect(component.state.isVisible).toBe(true);
```

### 2. Use Semantic Queries

```javascript
// Good - semantic queries
screen.getByRole('button', { name: /submit/i });
screen.getByLabelText(/email/i);
screen.getByText(/welcome/i);

// Avoid - implementation details
screen.getByClassName('submit-button');
screen.getById('email-input');
```

### 3. Test User Interactions

```javascript
// Good - test user interactions
fireEvent.click(screen.getByRole('button'));
fireEvent.change(screen.getByLabelText(/email/i), {
  target: { value: 'test@example.com' },
});

// Good - test async behavior
await waitFor(() => {
  expect(screen.getByText(/success/i)).toBeInTheDocument();
});
```

### 4. Mock External Dependencies

```javascript
// Mock HTTP client
jest.mock('../services/httpClient');

// Mock specific modules
jest.mock('../utils/analytics', () => ({
  track: jest.fn(),
}));
```

### 5. Clean Up After Tests

```javascript
afterEach(() => {
  jest.clearAllMocks();
  cleanup(); // Automatically called by @testing-library/react
});
```

## Debugging Tests

### Running Specific Tests

```bash
# Run tests matching pattern
npm test -- --testNamePattern="Button"

# Run tests in specific file
npm test -- Button.test.js

# Run tests with verbose output
npm test -- --verbose
```

### Debug Mode

```bash
# Run tests in debug mode
npm test -- --debug

# Run single test file in debug mode
npm test -- --debug Button.test.js
```

### Console Output

Use `screen.debug()` to see the current DOM state:

```javascript
it('debugs component state', () => {
  render(<MyComponent />);
  screen.debug(); // Prints current DOM to console
});
```

## Continuous Integration

The test suite is configured to run in CI environments with:

```bash
npm run test:ci
```

This command:

- Runs all tests once (no watch mode)
- Generates coverage reports
- Runs in silent mode for cleaner CI output
- Fails if coverage thresholds are not met
