import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import TextToImgModal from './TextToImgModal';

// Mock next/image component
jest.mock('next/image', () => ({
  __esModule: true,
  default: function MockImage(props: any) {
    return <img {...props} data-testid="mock-image" />;
  },
}));

// Mock fetch
global.fetch = jest.fn();

describe('TextToImgModal', () => {
  const mockSetOpen = jest.fn();
  
  beforeEach(() => {
    (global.fetch as jest.Mock).mockClear();
  });

  it('renders correctly when open', () => {
    render(
      <TextToImgModal 
        open={true} 
        setOpen={mockSetOpen} 
      />
    );
    
    // Check that the input field is rendered
    expect(screen.getByPlaceholderText('Describe the image you want')).toBeInTheDocument();
    
    // Check the powered by text
    expect(screen.getByText(/Powered by/)).toBeInTheDocument();
  });

  it('does not render when closed', () => {
    render(
      <TextToImgModal 
        open={false} 
        setOpen={mockSetOpen} 
      />
    );
    
    // The input field should not be in the document when modal is closed
    expect(screen.queryByPlaceholderText('Describe the image you want')).not.toBeInTheDocument();
  });

  it('handles input field changes', () => {
    render(
      <TextToImgModal 
        open={true} 
        setOpen={mockSetOpen} 
      />
    );
    
    const inputElement = screen.getByPlaceholderText('Describe the image you want');
    fireEvent.change(inputElement, { target: { value: 'A beautiful sunset' } });
    
    // Input value should change
    expect(inputElement).toHaveValue('A beautiful sunset');
  });

  it('submits form on Enter key press', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ['https://example.com/image.jpg'],
    });
    
    render(
      <TextToImgModal 
        open={true} 
        setOpen={mockSetOpen} 
      />
    );
    
    const inputElement = screen.getByPlaceholderText('Describe the image you want');
    fireEvent.focus(inputElement);
    fireEvent.change(inputElement, { target: { value: 'A beautiful sunset' } });
    
    // Simulate pressing Enter key
    fireEvent.keyDown(inputElement, { key: 'Enter', code: 'Enter' });
    
    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledTimes(1);
      expect(global.fetch).toHaveBeenCalledWith('/api/txt2img', {
        method: 'POST',
        body: JSON.stringify({
          prompt: 'A beautiful sunset',
        }),
        headers: {
          'Content-Type': 'application/json',
        },
      });
    });
  });

  it('displays loading spinner when request is in progress', async () => {
    // Mock a delayed response
    (global.fetch as jest.Mock).mockImplementationOnce(() =>
      new Promise((resolve) => 
        setTimeout(() => resolve({
          ok: true,
          json: async () => ['https://example.com/image.jpg'],
        }), 100)
      )
    );
    
    render(
      <TextToImgModal 
        open={true} 
        setOpen={mockSetOpen} 
      />
    );
    
    const inputElement = screen.getByPlaceholderText('Describe the image you want');
    fireEvent.focus(inputElement);
    fireEvent.change(inputElement, { target: { value: 'A beautiful sunset' } });
    fireEvent.keyDown(inputElement, { key: 'Enter', code: 'Enter' });

    // Wait for the component to update and render the loading spinner
    await waitFor(() => {
      // Check that loading spinner (SVG element) appears
      const svgElement = document.querySelector('svg.animate-spin');
      expect(svgElement).toBeInTheDocument();
    });

    // Wait for the response to complete and spinner to disappear
    await waitFor(() => {
      const svgElement = document.querySelector('svg.animate-spin');
      expect(svgElement).not.toBeInTheDocument();
    });
  });

  it('displays the image when request is successful', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ['https://example.com/image.jpg'],
    });
    
    render(
      <TextToImgModal 
        open={true} 
        setOpen={mockSetOpen} 
      />
    );
    
    const inputElement = screen.getByPlaceholderText('Describe the image you want');
    fireEvent.focus(inputElement);
    fireEvent.change(inputElement, { target: { value: 'A beautiful sunset' } });
    fireEvent.keyDown(inputElement, { key: 'Enter', code: 'Enter' });
    
    await waitFor(() => {
      expect(screen.getByTestId('mock-image')).toBeInTheDocument();
      expect(screen.getByAltText('img')).toHaveAttribute('src', 'https://example.com/image.jpg');
    });
  });

  it('displays error message when request fails', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      json: async () => ({ error: 'Failed to generate image' }),
    });
    
    render(
      <TextToImgModal 
        open={true} 
        setOpen={mockSetOpen} 
      />
    );
    
    const inputElement = screen.getByPlaceholderText('Describe the image you want');
    fireEvent.focus(inputElement);
    fireEvent.change(inputElement, { target: { value: 'A beautiful sunset' } });
    fireEvent.keyDown(inputElement, { key: 'Enter', code: 'Enter' });
    
    await waitFor(() => {
      expect(screen.getByText('Failed to generate image')).toBeInTheDocument();
    });
  });

  it('handles error when fetch throws exception', async () => {
    (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'));
    
    render(
      <TextToImgModal 
        open={true} 
        setOpen={mockSetOpen} 
      />
    );
    
    const inputElement = screen.getByPlaceholderText('Describe the image you want');
    fireEvent.focus(inputElement);
    fireEvent.change(inputElement, { target: { value: 'A beautiful sunset' } });
    fireEvent.keyDown(inputElement, { key: 'Enter', code: 'Enter' });
    
    await waitFor(() => {
      expect(screen.getByText('Network error')).toBeInTheDocument();
    });
  });
});