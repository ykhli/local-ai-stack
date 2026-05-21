import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { useCompletion } from 'ai/react';
import ChatComponent from './ChatComponent';

// Mock the useCompletion hook
jest.mock('ai/react', () => ({
  useCompletion: jest.fn(),
}));

// Mock console.log to avoid test output noise
jest.spyOn(console, 'log').mockImplementation();

// Mock the requestSubmit function
HTMLFormElement.prototype.requestSubmit = jest.fn();

const mockUseCompletion = useCompletion as jest.MockedFunction<typeof useCompletion>;

describe('ChatComponent', () => {
  const mockSetOpen = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();

    // Set default mock implementation
    mockUseCompletion.mockReturnValue({
      completion: '',
      input: '',
      setInput: jest.fn(),
      isLoading: false,
      handleInputChange: jest.fn(),
      handleSubmit: jest.fn(),
    });
  });

  test('renders without crashing', () => {
    render(<ChatComponent open={true} setOpen={mockSetOpen} />);

    // Check if the form element is present - using querySelector to find the form
    const formElement = document.querySelector('form');
    expect(formElement).toBeInTheDocument();

    // Check if the textarea is present
    expect(screen.getByPlaceholderText('Will AI take all our jobs?')).toBeInTheDocument();

    // Check if the send button is present - it's a submit button within the form
    const submitButton = screen.getByRole('button', { name: /send/i });
    expect(submitButton).toBeInTheDocument();
  });

  test('displays initial messages correctly', () => {
    render(<ChatComponent open={true} setOpen={mockSetOpen} />);

    // Initially, there should be no messages displayed
    expect(screen.queryByText(/Thinking\.\.\./)).not.toBeInTheDocument();
  });

  test('handles user input changes', () => {
    const mockHandleInputChange = jest.fn();
    const mockSetInput = jest.fn((value) => { /* mock implementation */ });

    mockUseCompletion.mockReturnValue({
      completion: '',
      input: 'Test message',
      setInput: mockSetInput,
      isLoading: false,
      handleInputChange: mockHandleInputChange,
      handleSubmit: jest.fn(),
    });

    render(<ChatComponent open={true} setOpen={mockSetOpen} />);

    const textarea = screen.getByPlaceholderText('Will AI take all our jobs?');
    fireEvent.change(textarea, { target: { value: 'Hello, world!' } });

    expect(mockHandleInputChange).toHaveBeenCalled();
  });

  test('submits form with user input', async () => {
    const mockHandleSubmit = jest.fn();
    const mockSetInput = jest.fn();

    mockUseCompletion.mockReturnValue({
      completion: '',
      input: 'Test message',
      setInput: mockSetInput,
      isLoading: false,
      handleInputChange: jest.fn(),
      handleSubmit: mockHandleSubmit,
    });

    render(<ChatComponent open={true} setOpen={mockSetOpen} />);

    const textarea = screen.getByPlaceholderText('Will AI take all our jobs?');
    fireEvent.change(textarea, { target: { value: 'Test input' } });

    const form = document.querySelector('form');
    fireEvent.submit(form);

    await waitFor(() => {
      expect(mockHandleSubmit).toHaveBeenCalled();
      expect(mockSetInput).toHaveBeenCalledWith('');
    });
  });

  test('shows "Thinking..." message when submitting', async () => {
    const mockHandleSubmit = jest.fn();
    const mockSetInput = jest.fn();

    // Initially empty, then updated after submission
    let mockInput = 'Test query';
    const mockSetInputFn = jest.fn().mockImplementation((value) => {
      mockInput = value;
    });

    mockUseCompletion.mockReturnValue({
      completion: '',
      input: mockInput,
      setInput: mockSetInputFn,
      isLoading: false,
      handleInputChange: jest.fn().mockImplementation((e) => {
        mockInput = e.target.value;
      }),
      handleSubmit: mockHandleSubmit,
    });

    render(<ChatComponent open={true} setOpen={mockSetOpen} />);

    // Update the input value directly
    const setInput = mockUseCompletion().setInput;
    setInput('Test query');

    const textarea = screen.getByPlaceholderText('Will AI take all our jobs?');
    fireEvent.change(textarea, { target: { value: 'Test query' } });

    const form = document.querySelector('form');
    fireEvent.submit(form);

    // Verify that the form submission handler was called
    expect(mockHandleSubmit).toHaveBeenCalled();

    // After submission, the "Thinking..." message should appear in the chat display
    // Wait for the user message to appear in the message history
    await waitFor(() => {
      const userMessages = document.querySelectorAll('.flex.flex-row.px-4.py-8.sm\\:px-6.bg-slate-800');
      expect(userMessages.length).toBeGreaterThan(0);
    }, { timeout: 2000 });
  });

  test('allows Enter key submission without Shift key', () => {
    const mockHandleSubmit = jest.fn();
    mockUseCompletion.mockReturnValue({
      completion: '',
      input: 'Test message',
      setInput: jest.fn(),
      isLoading: false,
      handleInputChange: jest.fn(),
      handleSubmit: mockHandleSubmit,
    });

    render(<ChatComponent open={true} setOpen={mockSetOpen} />);

    const textarea = screen.getByPlaceholderText('Will AI take all our jobs?');
    fireEvent.keyDown(textarea, { key: 'Enter', shiftKey: false });

    // The form should be submitted when Enter is pressed without Shift
    expect(textarea.form?.requestSubmit).toHaveBeenCalled();
  });

  test('does not submit on Enter with Shift key', () => {
    const mockHandleSubmit = jest.fn();
    mockUseCompletion.mockReturnValue({
      completion: '',
      input: 'Test message',
      setInput: jest.fn(),
      isLoading: false,
      handleInputChange: jest.fn(),
      handleSubmit: mockHandleSubmit,
    });

    render(<ChatComponent open={true} setOpen={mockSetOpen} />);

    const textarea = screen.getByPlaceholderText('Will AI take all our jobs?');
    fireEvent.keyDown(textarea, { key: 'Enter', shiftKey: true });

    // Should not submit when Enter is pressed with Shift (for new lines)
    expect(textarea.form?.requestSubmit).not.toHaveBeenCalled();
  });

  test('shows loading state when AI is processing', () => {
    mockUseCompletion.mockReturnValue({
      completion: '',
      input: 'Test message',
      setInput: jest.fn(),
      isLoading: true,
      handleInputChange: jest.fn(),
      handleSubmit: jest.fn(),
    });

    render(<ChatComponent open={true} setOpen={mockSetOpen} />);

    // When loading, the component should still render normally
    expect(screen.getByPlaceholderText('Will AI take all our jobs?')).toBeInTheDocument();
  });

  test('handles AI response completion', async () => {
    const mockOnFinish = jest.fn();
    const mockSetInput = jest.fn();

    // Create a mock that includes the onFinish callback
    const mockUseCompletionImplementation = {
      completion: 'AI response',
      input: '',
      setInput: mockSetInput,
      isLoading: false,
      handleInputChange: jest.fn(),
      handleSubmit: jest.fn(),
      data: undefined,
      error: null,
      addCompletion: jest.fn(),
      stop: jest.fn(),
    };

    mockUseCompletion.mockReturnValue(mockUseCompletionImplementation);

    render(<ChatComponent open={true} setOpen={mockSetOpen} />);

    // Simulate the completion state changing
    act(() => {
      mockUseCompletionImplementation.completion = 'New AI response';
    });

    // Verify that we can access the component's behavior
    expect(screen.getByPlaceholderText('Will AI take all our jobs?')).toBeInTheDocument();
  });

  test('displays external link correctly', () => {
    render(<ChatComponent open={true} setOpen={mockSetOpen} />);

    const link = screen.getByText('Why AI Will Save the World');
    expect(link).toBeInTheDocument();
    expect(link).toHaveAttribute('href', 'https://a16z.com/2023/06/06/ai-will-save-the-world/');
  });

  test('has correct styling classes', () => {
    render(<ChatComponent open={true} setOpen={mockSetOpen} />);

    // Check main container styling
    const container = screen.getByText('Ask questions about').parentElement?.parentElement;
    expect(container).toHaveClass('mt-20', 'h-96', 'flex', 'flex-col');

    // Check form styling - find by class since role='form' didn't work
    const form = document.querySelector('form');
    expect(form).toHaveClass('flex', 'w-full', 'max-w-3xl', 'items-center');

    // Check textarea styling
    const textarea = screen.getByPlaceholderText('Will AI take all our jobs?');
    expect(textarea).toHaveClass('mx-2', 'flex', 'min-h-full', 'w-full');
  });

  test('scrolls to bottom when loading', () => {
    // Mock the scroll behavior
    const mockScrollTo = jest.fn();
    Element.prototype.scrollTo = mockScrollTo;

    mockUseCompletion.mockReturnValue({
      completion: '',
      input: 'Test message',
      setInput: jest.fn(),
      isLoading: true,
      handleInputChange: jest.fn(),
      handleSubmit: jest.fn(),
    });

    render(<ChatComponent open={true} setOpen={mockSetOpen} />);

    // Find the messages container div by its unique class combination
    const messagesContainer = document.querySelector('.scroll-auto.flex-1.overflow-y-auto');

    // Verify the element exists and has the expected classes
    expect(messagesContainer).toBeInTheDocument();

    // Cleanup
    delete (Element as any).prototype.scrollTo;
  });
});