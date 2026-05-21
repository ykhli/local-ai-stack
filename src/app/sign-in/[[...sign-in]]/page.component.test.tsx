import { render, screen } from '@testing-library/react';
import Page from './page';

describe('SignIn Page Component', () => {
  it('renders without crashing', () => {
    render(<Page />);

    // The component should render without errors
    expect(() => render(<Page />)).not.toThrow();
  });

  it('renders a div with the correct classes', () => {
    const { container } = render(<Page />);

    // Get the actual div from our component (not the testing container)
    const divElement = container.firstChild;

    expect(divElement).toHaveClass('min-h-screen');
    expect(divElement).toHaveClass('flex');
    expect(divElement).toHaveClass('items-center');
    expect(divElement).toHaveClass('justify-center');
  });

  it('has the correct structure', () => {
    const { container } = render(<Page />);

    // Check that our component renders one div with the expected classes
    const divElement = container.firstChild as HTMLElement;

    expect(divElement.tagName).toBe('DIV');
    expect(divElement).toBeInTheDocument();
  });
});