import { render, screen } from '@testing-library/react';
import Page from './page';

// Use the existing mock from __mocks__/@clerk/nextjs.ts
jest.mock('@clerk/nextjs');

describe('Sign Up Page', () => {
  it('renders the sign-up page with correct structure', () => {
    render(<Page />);

    // Check if the main container div exists with correct classes
    const containerDiv = screen.getByText('Mock SignUp Component').parentElement;
    expect(containerDiv).toBeInTheDocument();
    expect(containerDiv).toHaveClass('min-h-screen');
    expect(containerDiv).toHaveClass('flex');
    expect(containerDiv).toHaveClass('items-center');
    expect(containerDiv).toHaveClass('justify-center');
  });

  it('renders the SignUp component', () => {
    render(<Page />);

    // Check if the mock SignUp component is rendered
    expect(screen.getByTestId('mock-signup-component')).toBeInTheDocument();
    expect(screen.getByText('Mock SignUp Component')).toBeInTheDocument();
  });

  it('has correct layout classes applied', () => {
    render(<Page />);

    const containerDiv = screen.getByText('Mock SignUp Component').parentElement;
    expect(containerDiv).toHaveClass('min-h-screen');
    expect(containerDiv).toHaveClass('flex');
    expect(containerDiv).toHaveClass('items-center');
    expect(containerDiv).toHaveClass('justify-center');
  });
});