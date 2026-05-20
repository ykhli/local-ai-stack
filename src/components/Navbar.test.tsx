import React from 'react';
import { render, screen } from '@testing-library/react';
import Navbar from './Navbar';

// Mock the Next.js Image component to avoid issues in tests
jest.mock('next/image', () => ({
  __esModule: true,
  default: ({ src, alt, ...props }: { src: string; alt: string }) => (
    <img src={src} alt={alt} {...props} data-testid="mock-image" />
  ),
}));

describe('Navbar', () => {
  it('renders without crashing', () => {
    render(<Navbar />);
    // Since we can't target the element directly with standard selectors,
    // we can verify that the GitHub iframe is present as proof the navbar rendered
    const iframe = screen.getByTitle('GitHub');
    expect(iframe).toBeInTheDocument();
  });

  it('has the correct background and positioning classes', () => {
    render(<Navbar />);
    // Look for a div with bg-gray-900 class as the navbar container
    const divs = document.querySelectorAll('div');
    const navbarDiv = Array.from(divs).find(div => div.className.includes('bg-gray-900'));
    
    expect(navbarDiv).toBeInTheDocument();
    expect(navbarDiv?.className).toContain('bg-gray-900');
    expect(navbarDiv?.className).toContain('w-full');
    expect(navbarDiv?.className).toContain('fixed');
    expect(navbarDiv?.className).toContain('top-0');
    expect(navbarDiv?.className).toContain('z-10');
  });

  it('contains the GitHub star button iframe', () => {
    render(<Navbar />);
    const iframe = screen.getByTitle('GitHub');
    expect(iframe).toBeInTheDocument();
    expect(iframe).toHaveAttribute('src', 'https://ghbtns.com/github-btn.html?user=ykhli&repo=local-ai-stack&type=star&count=true');
    expect(iframe).toHaveAttribute('width', '150');
    expect(iframe).toHaveAttribute('height', '20');
  });

  it('has the proper container structure', () => {
    render(<Navbar />);
    
    // Check for the container with max-w-7xl class
    const divs = document.querySelectorAll('div');
    const maxContainer = Array.from(divs).find(div => div.className.includes('max-w-7xl'));
    expect(maxContainer).toBeInTheDocument();
    
    // Check for the flex container with proper classes
    const flexContainer = Array.from(divs).find(div => 
      div.className.includes('relative') && 
      div.className.includes('flex') && 
      div.className.includes('h-16')
    );
    expect(flexContainer).toBeInTheDocument();
  });

  it('has proper responsive spacing classes', () => {
    render(<Navbar />);
    const divs = document.querySelectorAll('div');
    const spaceDiv = Array.from(divs).find(div => 
      div.className.includes('space-x-2') && 
      div.className.includes('sm:space-x-4')
    );
    expect(spaceDiv).toBeInTheDocument();
  });

  it('has the correct padding and text classes for the GitHub button container', () => {
    render(<Navbar />);
    const divs = document.querySelectorAll('div');
    const githubButtonContainer = Array.from(divs).find(div => 
      div.className.includes('px-3') && 
      div.className.includes('py-2') && 
      div.className.includes('text-gray-300')
    );
    expect(githubButtonContainer).toBeInTheDocument();
  });
});