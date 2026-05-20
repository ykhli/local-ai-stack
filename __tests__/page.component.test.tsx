import { render, screen } from '@testing-library/react';
import Home from '@/app/page';

// Mock the child components
jest.mock('@/components/Navbar', () => () => <div data-testid="navbar">Navbar</div>);
jest.mock('@/components/Examples', () => () => <div data-testid="examples">Examples</div>);

describe('Home Page Component', () => {
  it('renders the main page structure', () => {
    render(<Home />);
    
    // Check for the main element with the expected classes
    const mainElement = screen.getByRole('main');
    expect(mainElement).toBeInTheDocument();
    expect(mainElement).toHaveClass('flex', 'min-h-screen', 'flex-col', 'items-center', 'justify-between');
  });

  it('renders the Navbar component', () => {
    render(<Home />);
    
    const navbar = screen.getByTestId('navbar');
    expect(navbar).toBeInTheDocument();
  });

  it('renders the Examples component', () => {
    render(<Home />);
    
    const examples = screen.getByTestId('examples');
    expect(examples).toBeInTheDocument();
  });

  it('renders the main heading with correct text', () => {
    render(<Home />);
    
    const heading = screen.getByRole('heading', { 
      level: 1,
      name: /Local AI Getting Started/i 
    });
    expect(heading).toBeInTheDocument();
    expect(heading).toHaveClass('mt-16', 'mx-auto', 'max-w-2xl', 'text-center', 'text-5xl', 'font-bold', 'tracking-tight', 'text-white', 'sm:text-6xl');
  });

  it('renders the descriptive paragraph with correct text', () => {
    render(<Home />);

    // Find the paragraph element by its content (the text before the link)
    const paragraph = screen.getByText(/Q&A with AI on your own documents on a/);
    expect(paragraph).toBeInTheDocument();
    expect(paragraph).toHaveClass('mx-auto', 'mt-4', 'max-w-xl', 'text-center', 'text-xl', 'leading-8', 'text-slate-400');
  });

  it('renders the link with correct attributes', () => {
    render(<Home />);
    
    const link = screen.getByRole('link', { name: /100% local stack/i });
    expect(link).toBeInTheDocument();
    expect(link).toHaveAttribute('href', 'https://github.com/ykhli/local-ai-stack');
    expect(link).toHaveClass('font-medium', 'text-blue-600', 'dark:text-blue-500', 'hover:underline');
  });

  it('renders the background SVG element', () => {
    render(<Home />);

    // Since SVG might not have an explicit role, query by tag
    const svgElement = document.querySelector('svg');
    expect(svgElement).toBeInTheDocument();
    expect(svgElement!).toHaveAttribute('viewBox', '0 0 1024 1024');
    expect(svgElement!).toHaveClass('absolute', 'left-1/2', '-z-10', 'h-[64rem]', 'w-[64rem]', '-translate-x-1/2');
  });

  it('renders all expected elements in the correct structure', () => {
    render(<Home />);

    // Main container
    const mainContainer = screen.getByRole('main');
    expect(mainContainer).toBeInTheDocument();

    // Background div with specific classes
    const backgroundDiv = screen.getByText(/Local AI Getting Started/i).closest('div');
    expect(backgroundDiv).toHaveClass('w-full', 'min-h-screen', 'relative', 'isolate', 'overflow-hidden', 'bg-gray-900', 'px-6', 'py-24', 'shadow-2xl', 'sm:px-24', 'xl:py-32');

    // Check that all components are present
    expect(screen.getByTestId('navbar')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    expect(screen.getByText(/Q&A with AI on your own documents on a/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /100% local stack/i })).toBeInTheDocument();
    expect(screen.getByTestId('examples')).toBeInTheDocument();
    expect(document.querySelector('svg')).toBeInTheDocument();
  });
});