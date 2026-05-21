import { POST } from './route';
import { PineconeClient } from "@pinecone-database/pinecone";
import { VectorDBQAChain } from "langchain/chains";
import { OpenAIEmbeddings } from "langchain/embeddings/openai";
import { OpenAI } from "langchain/llms/openai";
import { PineconeStore } from "langchain/vectorstores/pinecone";
import { LangChainStream } from "ai";
import { CallbackManager } from "langchain/callbacks";

// Mock all the external dependencies
jest.mock('@pinecone-database/pinecone', () => ({
  PineconeClient: jest.fn()
}));

jest.mock('langchain/chains', () => ({
  VectorDBQAChain: {
    fromLLM: jest.fn()
  }
}));

jest.mock('langchain/embeddings/openai', () => ({
  OpenAIEmbeddings: jest.fn()
}));

jest.mock('langchain/llms/openai', () => ({
  OpenAI: jest.fn()
}));

jest.mock('langchain/vectorstores/pinecone', () => ({
  PineconeStore: {
    fromExistingIndex: jest.fn()
  }
}));

jest.mock('ai', () => ({
  LangChainStream: jest.fn(),
  StreamingTextResponse: jest.fn()
}));

jest.mock('langchain/callbacks', () => ({
  CallbackManager: {
    fromHandlers: jest.fn()
  }
}));

describe('QA Pinecone API Route', () => {
  let mockPineconeClient: any;
  let mockPineconeIndex: any;
  let mockVectorStore: any;
  let mockModel: any;
  let mockChain: any;
  let mockStream: any;
  let mockHandlers: any;

  const originalEnv = process.env;

  beforeEach(() => {
    jest.clearAllMocks();

    // Restore original environment and set up test environment
    process.env = { ...originalEnv };
    process.env.PINECONE_API_KEY = 'test-pinecone-api-key';
    process.env.PINECONE_ENVIRONMENT = 'test-environment';
    process.env.PINECONE_INDEX = 'test-index';
    process.env.OPENAI_API_KEY = 'test-openai-api-key';

    // Set up mock PineconeClient
    mockPineconeIndex = {
      Index: jest.fn()
    };
    mockPineconeClient = {
      init: jest.fn(),
      Index: jest.fn(() => mockPineconeIndex)
    };
    (PineconeClient as jest.MockedClass<any>).mockImplementation(() => mockPineconeClient);

    // Set up mock VectorDBQAChain with call method that returns a promise to allow .catch()
    mockChain = {
      call: jest.fn().mockReturnValue(Promise.resolve({}))
    };
    (VectorDBQAChain.fromLLM as jest.Mock).mockReturnValue(mockChain);

    // Set up mock vector store
    mockVectorStore = {};
    (PineconeStore.fromExistingIndex as jest.Mock).mockResolvedValue(mockVectorStore);

    // Set up mock model
    mockModel = {
      verbose: false
    };
    (OpenAI as jest.Mock).mockImplementation(() => mockModel);

    // Set up mock stream and handlers
    mockStream = { getReader: jest.fn() };
    mockHandlers = { handleLLMNewToken: jest.fn() };
    (LangChainStream as jest.Mock).mockReturnValue({ stream: mockStream, handlers: mockHandlers });
    (CallbackManager.fromHandlers as jest.Mock).mockReturnValue({});
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it('should handle a valid POST request', async () => {
    const mockRequest = {
      json: jest.fn().mockResolvedValue({ prompt: 'Test question' })
    } as unknown as Request;

    const response = await POST(mockRequest);

    // Verify request.json was called
    expect(mockRequest.json).toHaveBeenCalled();

    // Verify Pinecone client initialization
    expect(mockPineconeClient.init).toHaveBeenCalledWith({
      apiKey: 'test-pinecone-api-key',
      environment: 'test-environment'
    });
    expect(mockPineconeClient.Index).toHaveBeenCalledWith('test-index');

    // Verify PineconeStore creation
    expect(PineconeStore.fromExistingIndex).toHaveBeenCalledWith(
      expect.anything(), // OpenAIEmbeddings instance
      { pineconeIndex: mockPineconeIndex }
    );

    // Verify model creation
    expect(OpenAI).toHaveBeenCalledWith({
      streaming: true,
      modelName: 'gpt-3.5-turbo-16k',
      openAIApiKey: 'test-openai-api-key',
      callbackManager: expect.anything()
    });

    // Verify chain creation
    expect(VectorDBQAChain.fromLLM).toHaveBeenCalledWith(
      expect.anything(), // model instance
      mockVectorStore,
      { k: 1, returnSourceDocuments: true }
    );

    // Verify chain call
    expect(mockChain.call).toHaveBeenCalledWith({ query: 'Test question' });

    // Verify response type (this would be StreamingTextResponse in real implementation)
    expect(response).toBeDefined();
  });

  it('should handle request with empty prompt', async () => {
    const mockRequest = {
      json: jest.fn().mockResolvedValue({ prompt: '' })
    } as unknown as Request;

    await POST(mockRequest);

    // Verify chain call with empty prompt
    expect(mockChain.call).toHaveBeenCalledWith({ query: '' });
  });

  it('should handle request with missing prompt', async () => {
    const mockRequest = {
      json: jest.fn().mockResolvedValue({})
    } as unknown as Request;

    await POST(mockRequest);

    // Verify chain call with undefined query
    expect(mockChain.call).toHaveBeenCalledWith({ query: undefined });
  });

  it('should handle missing environment variables gracefully', async () => {
    // Temporarily remove environment variables
    delete process.env.PINECONE_API_KEY;
    delete process.env.PINECONE_ENVIRONMENT;
    delete process.env.PINECONE_INDEX;
    delete process.env.OPENAI_API_KEY;

    const mockRequest = {
      json: jest.fn().mockResolvedValue({ prompt: 'Test question' })
    } as unknown as Request;

    await POST(mockRequest);

    // Verify Pinecone client initialization with empty strings
    expect(mockPineconeClient.init).toHaveBeenCalledWith({
      apiKey: '',
      environment: ''
    });
    expect(mockPineconeClient.Index).toHaveBeenCalledWith('');
  });

  it('should handle errors in chain execution', async () => {
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    
    const mockRequest = {
      json: jest.fn().mockResolvedValue({ prompt: 'Test question' })
    } as unknown as Request;

    // Mock chain call to throw an error
    mockChain.call.mockRejectedValue(new Error('Chain execution error'));

    await POST(mockRequest);

    // Verify error is caught and logged
    expect(consoleSpy).toHaveBeenCalledWith(new Error('Chain execution error'));

    consoleSpy.mockRestore();
  });
});