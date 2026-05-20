// jest.setup.js
import '@testing-library/jest-dom';

// Only set up browser-specific mocks in browser environments
if (typeof window !== 'undefined') {
  // Mock window.matchMedia
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: jest.fn().mockImplementation(query => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: jest.fn(),
      removeListener: jest.fn(),
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
      dispatchEvent: jest.fn(),
    })),
  });

  // Mock ResizeObserver (needed for @headlessui/react)
  window.ResizeObserver = jest.fn().mockImplementation(() => ({
    observe: jest.fn(),
    unobserve: jest.fn(),
    disconnect: jest.fn(),
  }));
}

// Mock global ResizeObserver (needed for @headlessui/react)
// Only set if window is available (browser environment)
if (typeof window !== 'undefined') {
  global.ResizeObserver = window.ResizeObserver;
} else {
  // For Node environment
  global.ResizeObserver = jest.fn().mockImplementation(() => ({
    observe: jest.fn(),
    unobserve: jest.fn(),
    disconnect: jest.fn(),
  }));
}

// Mock next/image
jest.mock('next/image', () => ({
  __esModule: true,
  default: ({ src, alt, ...props }) => (
    <img src={src} alt={alt} {...props} data-testid="mock-image" />
  ),
}));

// Mock next/link
jest.mock('next/link', () => ({
  __esModule: true,
  default: ({ children, ...props }) => (
    <a {...props} data-testid="mock-link">
      {children}
    </a>
  ),
}));

// Mock next/router
jest.mock('next/router', () => ({
  useRouter: () => ({
    query: {},
    pathname: '',
    asPath: '',
    push: jest.fn(),
    replace: jest.fn(),
    prefetch: jest.fn(),
    back: jest.fn(),
  }),
}));