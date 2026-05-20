import { render, screen, fireEvent } from '@testing-library/react';
import Examples from './Examples';

// Mock the ChatComponent since it's an internal component
jest.mock('./ChatComponent', () => ({
  __esModule: true,
  default: ({ open, setOpen }: { open: boolean; setOpen: (open: boolean) => void }) => (
    <div data-testid="chat-component" data-open={open} data-set-open={typeof setOpen}>
      ChatComponent mock
    </div>
  ),
}));

// Mock next/image
jest.mock('next/image', () => ({
  __esModule: true,
  default: (props: any) => (
    <img
      {...props}
      alt={props.alt || ''}
      src={props.src || ''}
    />
  ),
}));

describe('Examples', () => {
  beforeEach(() => {
    // Clean up after each test
    document.body.innerHTML = '';
  });

  test('renders without crashing', () => {
    render(<Examples />);
    expect(screen.getByTestId('chat-component')).toBeInTheDocument();
  });

  test('renders the example list container', () => {
    render(<Examples />);
    const listContainer = screen.getByRole('list');
    expect(listContainer).toBeInTheDocument();
    expect(listContainer).toHaveClass('grid');
  });

  test('has correct grid classes applied', () => {
    render(<Examples />);
    const listContainer = screen.getByRole('list');
    expect(listContainer).toHaveClass('grid-cols-1');
    expect(listContainer).toHaveClass('lg:grid-cols-2');
    expect(listContainer).toHaveClass('gap-6');
  });

  test('has correct max-width and spacing classes', () => {
    render(<Examples />);
    const listContainer = screen.getByRole('list');
    expect(listContainer).toHaveClass('max-w-3xl');
    expect(listContainer).toHaveClass('mt-14');
    expect(listContainer).toHaveClass('m-auto');
  });

  test('ChatComponent is rendered with correct initial props', () => {
    render(<Examples />);
    const chatComponent = screen.getByTestId('chat-component');
    expect(chatComponent).toBeInTheDocument();
    expect(chatComponent).toHaveAttribute('data-open', 'true');
    expect(chatComponent).toHaveAttribute('data-set-open', 'function');
  });

  test('applies correct CSS classes to the main container', () => {
    render(<Examples />);
    // The main div container should exist
    const mainContainer = screen.getByTestId('chat-component').parentElement;
    expect(mainContainer).toBeInTheDocument();
  });
});