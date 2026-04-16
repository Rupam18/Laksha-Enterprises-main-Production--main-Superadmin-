import { render, screen, waitFor } from '@testing-library/react';
import App from './App';

test('renders Poultry Management System title', async () => {
  render(<App />);
  await waitFor(() => {
    const titleElement = screen.getByText(/Poultry Management System/i);
    expect(titleElement).toBeInTheDocument();
  });
});

test('renders login form', async () => {
  render(<App />);
  await waitFor(() => {
    const signInText = screen.getByText(/Sign in to your account/i);
    expect(signInText).toBeInTheDocument();
  });
});

test('renders email input field', async () => {
  render(<App />);
  await waitFor(() => {
    const emailInput = screen.getByPlaceholderText(/Email address/i);
    expect(emailInput).toBeInTheDocument();
  });
});

test('renders sign in button', async () => {
  render(<App />);
  await waitFor(() => {
    const signInButton = screen.getByRole('button', { name: /Sign in/i });
    expect(signInButton).toBeInTheDocument();
  });
});
