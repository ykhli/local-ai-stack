// __mocks__/@clerk/nextjs.ts
const React = require('react');

const SignUp = jest.fn(() => React.createElement('div', { 'data-testid': 'mock-signup-component' }, 'Mock SignUp Component'));
const UserButton = jest.fn(() => React.createElement('div', { 'data-testid': 'mock-user-button' }, 'Mock User Button'));
const ClerkProvider = jest.fn(({ children }) => React.createElement('div', { 'data-testid': 'mock-clerk-provider' }, children));
const RedirectToSignIn = jest.fn(() => React.createElement('div', { 'data-testid': 'mock-redirect-to-signin' }, 'Mock Redirect to Sign In'));
const SignedIn = jest.fn(({ children }) => React.createElement('div', { 'data-testid': 'mock-signed-in' }, children));
const SignedOut = jest.fn(({ children }) => React.createElement('div', { 'data-testid': 'mock-signed-out' }, children));

// Mock the withClerkContext function if needed
const useUser = jest.fn(() => ({
  isSignedIn: false,
  user: null,
  isLoading: false,
}));

module.exports = {
  SignUp,
  UserButton,
  ClerkProvider,
  RedirectToSignIn,
  SignedIn,
  SignedOut,
  useUser
};