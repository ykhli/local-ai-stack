import { POST } from './route';
import { vectorSearch } from '@/util';
import { createClient } from '@supabase/supabase-js';
import { Ollama } from 'langchain/llms/ollama';
import { OpenAI } from 'langchain/llms/openai';
import { SupabaseVectorStore } from 'langchain/vectorstores/supabase';
import { OpenAIEmbeddings } from 'langchain/embeddings/openai';
import { VectorDBQAChain } from 'langchain/chains';

// Mock all external dependencies
jest.mock('@/util', () => ({
  vectorSearch: jest.fn(),
}));

jest.mock('@supabase/supabase-js', () => ({
  createClient: jest.fn(),
}));

jest.mock('langchain/llms/ollama', () => ({
  Ollama: jest.fn(),
}));

jest.mock('langchain/llms/openai', () => ({
  OpenAI: jest.fn(),
}));

jest.mock('langchain/vectorstores/supabase', () => ({
  SupabaseVectorStore: {
    fromExistingIndex: jest.fn(),
  },
}));

jest.mock('langchain/embeddings/openai', () => ({
  OpenAIEmbeddings: jest.fn(),
}));

jest.mock('langchain/chains', () => ({
  VectorDBQAChain: {
    fromLLM: jest.fn(),
  },
}));

// Mock environment variables
const originalEnv = process.env;

describe('POST /api/qa-pg-vector', () => {
  let mockRequest: Request;
  let mockSupabaseClient: any;
  let mockOllama: any;
  let mockOpenAI: any;
  let mockVectorStore: any;

  beforeEach(() => {
    jest.clearAllMocks();
    process.env = { ...originalEnv }; // Reset environment variables
    
    // Create a mock request
    mockRequest = {
      json: jest.fn(),
    } as unknown as Request;
    
    // Mock Supabase client
    mockSupabaseClient = {
      // Add any required methods/properties
    };
    
    // Mock LLMs
    mockOllama = {
      call: jest.fn(),
      verbose: false,
    };
    
    mockOpenAI = {
      callbackManager: null,  // This matches what the actual mock will have
      verbose: false,
    };
    
    // Mock vector store
    mockVectorStore = {};
    
    // Setup default mocks
    (createClient as jest.MockedFunction<typeof createClient>)
      .mockReturnValue(mockSupabaseClient);
      
    (Ollama as jest.MockedFunction<any>)
      .mockReturnValue(mockOllama);
      
    (OpenAI as jest.MockedFunction<any>)
      .mockReturnValue(mockOpenAI);
      
    (SupabaseVectorStore.fromExistingIndex as jest.MockedFunction<any>)
      .mockResolvedValue(mockVectorStore);
  });

  afterEach(() => {
    process.env = originalEnv; // Restore original environment variables
  });

  describe('Ollama flow', () => {
    beforeEach(() => {
      // Set up environment for Ollama flow
      process.env.OLLAMA_URL = 'http://localhost:11434';
      process.env.SUPABASE_URL = 'https://test.supabase.co';
      process.env.SUPABASE_PRIVATE_KEY = 'test-key';
    });

    it('should handle Ollama flow when OLLAMA_URL is set', async () => {
      const prompt = 'Test question';
      const mockContextData = ['Context 1', 'Context 2'];
      
      (mockRequest.json as jest.MockedFunction<any>)
        .mockResolvedValue({ prompt });
        
      (vectorSearch as jest.MockedFunction<typeof vectorSearch>)
        .mockResolvedValue([{ content: 'Context 1' }, { content: 'Context 2' }]);
        
      mockOllama.call.mockResolvedValue('Test response');

      const response = await POST(mockRequest);
      const result = await response.text();

      expect(mockRequest.json).toHaveBeenCalled();
      expect(createClient).toHaveBeenCalledWith(
        'https://test.supabase.co', 
        'test-key', 
        expect.anything()
      );
      expect(vectorSearch).toHaveBeenCalledWith(mockSupabaseClient, prompt);
      expect(Ollama).toHaveBeenCalledWith({
        baseUrl: 'http://localhost:11434',
        model: 'ollama',
      });
      expect(mockOllama.call).toHaveBeenCalledWith(
        expect.stringContaining('Please answer the users question based on the following context')
      );
      expect(result).toBe('Test response');
    });

    it('should use custom OLLAMA_MODEL if provided', async () => {
      process.env.OLLAMA_MODEL = 'custom-model';
      const prompt = 'Test question';
      
      (mockRequest.json as jest.MockedFunction<any>)
        .mockResolvedValue({ prompt });
        
      (vectorSearch as jest.MockedFunction<typeof vectorSearch>)
        .mockResolvedValue([]);
        
      mockOllama.call.mockResolvedValue('Test response');

      await POST(mockRequest);

      expect(Ollama).toHaveBeenCalledWith({
        baseUrl: 'http://localhost:11434',
        model: 'custom-model',
      });
    });

    it('should return response from Ollama', async () => {
      const prompt = 'Test question';
      const expectedResponse = 'Generated answer';
      
      (mockRequest.json as jest.MockedFunction<any>)
        .mockResolvedValue({ prompt });
        
      (vectorSearch as jest.MockedFunction<typeof vectorSearch>)
        .mockResolvedValue([]);
        
      mockOllama.call.mockResolvedValue(expectedResponse);

      const response = await POST(mockRequest);
      const result = await response.text();

      expect(result).toBe(expectedResponse);
    });
  });

  describe('OpenAI flow', () => {
    beforeEach(() => {
      // Set up environment for OpenAI flow (no OLLAMA_URL)
      delete process.env.OLLAMA_URL;
      process.env.SUPABASE_URL = 'https://test.supabase.co';
      process.env.SUPABASE_PRIVATE_KEY = 'test-key';
      process.env.OPENAI_API_KEY = 'test-openai-key';
    });

    it('should handle OpenAI flow when OLLAMA_URL is not set', async () => {
      const prompt = 'Test question';
      
      (mockRequest.json as jest.MockedFunction<any>)
        .mockResolvedValue({ prompt });
        
      const mockChain = {
        call: jest.fn().mockResolvedValue({ text: 'Test response' }),
      };
      
      (VectorDBQAChain.fromLLM as jest.MockedFunction<any>)
        .mockReturnValue(mockChain);

      const response = await POST(mockRequest);
      
      expect(mockRequest.json).toHaveBeenCalled();
      expect(createClient).toHaveBeenCalledWith(
        'https://test.supabase.co', 
        'test-key', 
        expect.anything()
      );
      expect(OpenAIEmbeddings).toHaveBeenCalledWith({ 
        openAIApiKey: 'test-openai-key' 
      });
      expect(SupabaseVectorStore.fromExistingIndex).toHaveBeenCalledWith(
        expect.any(OpenAIEmbeddings), 
        {
          client: mockSupabaseClient,
          tableName: 'documents',
          queryName: 'match_documents',
        }
      );
      expect(OpenAI).toHaveBeenCalledWith({
        streaming: true,
        modelName: 'gpt-3.5-turbo-16k',
        openAIApiKey: 'test-openai-key',
        callbackManager: expect.anything(),
      });
      expect(VectorDBQAChain.fromLLM).toHaveBeenCalledWith(
        expect.anything(), // Pass the actual OpenAI instance
        mockVectorStore,
        {
          k: 1,
          returnSourceDocuments: false,
        }
      );
      expect(mockChain.call).toHaveBeenCalledWith({ query: prompt });
    });

    it('should handle error in OpenAI flow gracefully', async () => {
      const prompt = 'Test question';
      
      (mockRequest.json as jest.MockedFunction<any>)
        .mockResolvedValue({ prompt });
        
      const mockChain = {
        call: jest.fn().mockRejectedValue(new Error('Test error')),
      };
      
      (VectorDBQAChain.fromLLM as jest.MockedFunction<any>)
        .mockReturnValue(mockChain);

      // Mock console.error to avoid noise in test output
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      const response = await POST(mockRequest);
      
      expect(mockChain.call).toHaveBeenCalledWith({ query: prompt });
      expect(consoleSpy).toHaveBeenCalledWith(expect.any(Error));

      consoleSpy.mockRestore();
    });
  });

  describe('Error handling', () => {
    it('should throw error if SUPABASE_PRIVATE_KEY is missing', async () => {
      process.env.SUPABASE_URL = 'https://test.supabase.co';
      delete process.env.SUPABASE_PRIVATE_KEY;

      (mockRequest.json as jest.MockedFunction<any>)
        .mockResolvedValue({ prompt: 'Test' });

      await expect(POST(mockRequest)).rejects.toThrow(
        'Expected env var SUPABASE_PRIVATE_KEY'
      );
    });

    it('should throw error if SUPABASE_URL is missing', async () => {
      process.env.SUPABASE_PRIVATE_KEY = 'test-key';
      delete process.env.SUPABASE_URL;

      (mockRequest.json as jest.MockedFunction<any>)
        .mockResolvedValue({ prompt: 'Test' });

      await expect(POST(mockRequest)).rejects.toThrow(
        'Expected env var SUPABASE_URL'
      );
    });

    it('should handle invalid JSON in request', async () => {
      const mockBadRequest = {
        json: jest.fn().mockRejectedValue(new Error('Invalid JSON')),
      } as unknown as Request;

      await expect(POST(mockBadRequest)).rejects.toThrow();
    });
  });

  describe('Context building', () => {
    it('should build context from vector search results in Ollama flow', async () => {
      process.env.OLLAMA_URL = 'http://localhost:11434';
      process.env.SUPABASE_URL = 'https://test.supabase.co';
      process.env.SUPABASE_PRIVATE_KEY = 'test-key';
      
      const prompt = 'Test question';
      const mockContextData = [
        { content: 'Context 1' },
        { content: 'Context 2' },
        { content: 'Context 3' }
      ];
      
      (mockRequest.json as jest.MockedFunction<any>)
        .mockResolvedValue({ prompt });
        
      (vectorSearch as jest.MockedFunction<typeof vectorSearch>)
        .mockResolvedValue(mockContextData);
        
      mockOllama.call.mockImplementation((input: string) => {
        expect(input).toContain('Context: ["Context 1","Context 2","Context 3"]');
        return 'Test response';
      });

      await POST(mockRequest);

      expect(vectorSearch).toHaveBeenCalledWith(mockSupabaseClient, prompt);
      expect(mockOllama.call).toHaveBeenCalled();
    });
  });
});