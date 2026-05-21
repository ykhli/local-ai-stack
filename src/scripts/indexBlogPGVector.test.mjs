import { jest } from '@jest/globals';

// Mock all dependencies before importing the module
jest.mock("dotenv", () => ({
  config: jest.fn(),
}));

jest.mock("langchain/document", () => ({
  Document: jest.fn().mockImplementation(({ metadata, pageContent }) => ({
    metadata,
    pageContent
  })),
}));

jest.mock("langchain/embeddings/openai", () => ({
  OpenAIEmbeddings: jest.fn(),
}));

jest.mock("langchain/vectorstores/supabase", () => ({
  SupabaseVectorStore: {
    fromDocuments: jest.fn().mockResolvedValue({}),
  },
}));

jest.mock("@supabase/supabase-js", () => ({
  createClient: jest.fn(),
}));

jest.mock("langchain/text_splitter", () => ({
  RecursiveCharacterTextSplitter: {
    fromLanguage: jest.fn(),
  },
}));

jest.mock("fs", () => ({
  readdirSync: jest.fn(),
  readFileSync: jest.fn(),
}));

jest.mock("path", () => ({
  join: jest.fn(),
}));

describe("indexBlogPGVector.mjs", () => {
  let originalEnv;

  beforeEach(() => {
    // Store original environment
    originalEnv = { ...process.env };
    
    // Mock environment
    process.env = {
      ...process.env,
      SUPABASE_URL: "https://test.supabase.co",
      SUPABASE_PRIVATE_KEY: "test-key",
      OPENAI_API_KEY: "test-openai-key",
    };
    
    // Clear all mocks
    jest.clearAllMocks();
    
    // Set up default mock implementations
    const { readdirSync, readFileSync } = require('fs');
    const { join } = require('path');
    const { RecursiveCharacterTextSplitter } = require('langchain/text_splitter');
    const { createClient } = require('@supabase/supabase-js');
    
    readdirSync.mockReturnValue(['test-blog.md']);
    readFileSync.mockReturnValue('# Test Blog\nThis is test content for the blog.');
    join.mockImplementation((...parts) => parts.join('/'));
    
    const mockSplitter = {
      splitText: jest.fn().mockResolvedValue(['chunk1', 'chunk2'])
    };
    RecursiveCharacterTextSplitter.fromLanguage.mockReturnValue(mockSplitter);
    
    createClient.mockReturnValue({});
  });

  afterEach(() => {
    // Restore original environment
    process.env = originalEnv;
  });

  it("should call dotenv.config with correct path", async () => {
    const { config } = require('dotenv');
    const mockConfig = jest.fn();
    jest.doMock('dotenv', () => ({
      config: mockConfig
    }));
    
    // Re-require dotenv to use the new mock
    const newDotenv = await import('dotenv');
    
    // Mock empty blog files to avoid errors
    const { readdirSync } = require('fs');
    readdirSync.mockReturnValue([]);
    
    // Execute the module
    await import('./indexBlogPGVector.mjs');
    
    expect(newDotenv.config).toHaveBeenCalledWith({ path: `.env.local` });
  });

  it("should read blog files from blogs directory", async () => {
    const { readdirSync, readFileSync } = require('fs');
    const { join } = require('path');
    
    readdirSync.mockReturnValue(['blog1.md', 'blog2.md']);
    readFileSync
      .mockReturnValueOnce('content of blog 1')
      .mockReturnValueOnce('content of blog 2');
    join.mockImplementation((...args) => args.join('/'));
    
    // Set up splitter mock
    const { RecursiveCharacterTextSplitter } = require('langchain/text_splitter');
    const mockSplitter = {
      splitText: jest.fn().mockResolvedValue(['chunk1', 'chunk2']),
    };
    RecursiveCharacterTextSplitter.fromLanguage.mockReturnValue(mockSplitter);
    
    // Set up other mocks
    const { OpenAIEmbeddings } = require('langchain/embeddings/openai');
    OpenAIEmbeddings.mockImplementation(() => ({}));
    const { createClient } = require('@supabase/supabase-js');
    createClient.mockReturnValue({});
    const { SupabaseVectorStore } = require('langchain/vectorstores/supabase');
    SupabaseVectorStore.fromDocuments.mockResolvedValue({});
    
    await import('./indexBlogPGVector.mjs');
    
    expect(readdirSync).toHaveBeenCalledWith('blogs');
    expect(join).toHaveBeenCalledWith('blogs', 'blog1.md');
    expect(join).toHaveBeenCalledWith('blogs', 'blog2.md');
    expect(readFileSync).toHaveBeenCalledWith('blogs/blog1.md', 'utf8');
    expect(readFileSync).toHaveBeenCalledWith('blogs/blog2.md', 'utf8');
  });

  it("should create text splitter with correct configuration", async () => {
    const { readdirSync } = require('fs');
    readdirSync.mockReturnValue([]);
    
    const { RecursiveCharacterTextSplitter } = require('langchain/text_splitter');
    const mockSplitter = {
      splitText: jest.fn(),
    };
    RecursiveCharacterTextSplitter.fromLanguage.mockReturnValue(mockSplitter);
    
    const { OpenAIEmbeddings } = require('langchain/embeddings/openai');
    OpenAIEmbeddings.mockImplementation(() => ({}));
    const { createClient } = require('@supabase/supabase-js');
    createClient.mockReturnValue({});
    const { SupabaseVectorStore } = require('langchain/vectorstores/supabase');
    SupabaseVectorStore.fromDocuments.mockResolvedValue({});
    
    await import('./indexBlogPGVector.mjs');
    
    expect(RecursiveCharacterTextSplitter.fromLanguage).toHaveBeenCalledWith(
      "markdown",
      {
        chunkSize: 1000,
        chunkOverlap: 50,
      }
    );
  });

  it("should split blog content using the text splitter", async () => {
    const { readdirSync, readFileSync } = require('fs');
    const { join } = require('path');
    
    readdirSync.mockReturnValue(['test.md']);
    readFileSync.mockReturnValue('# Test\nContent here');
    join.mockImplementation((...args) => args.join('/'));
    
    const { RecursiveCharacterTextSplitter } = require('langchain/text_splitter');
    const splitTextMock = jest.fn().mockResolvedValue(['chunk1', 'chunk2']);
    const mockSplitter = {
      splitText: splitTextMock,
    };
    RecursiveCharacterTextSplitter.fromLanguage.mockReturnValue(mockSplitter);
    
    const { Document } = require('langchain/document');
    Document.mockImplementation((options) => options);
    const { OpenAIEmbeddings } = require('langchain/embeddings/openai');
    OpenAIEmbeddings.mockImplementation(() => ({}));
    const { createClient } = require('@supabase/supabase-js');
    createClient.mockReturnValue({});
    const { SupabaseVectorStore } = require('langchain/vectorstores/supabase');
    SupabaseVectorStore.fromDocuments.mockResolvedValue({});
    
    await import('./indexBlogPGVector.mjs');
    
    expect(splitTextMock).toHaveBeenCalledWith('# Test\nContent here');
  });

  it("should create Document instances with correct metadata and content", async () => {
    const { readdirSync, readFileSync } = require('fs');
    const { join } = require('path');
    
    readdirSync.mockReturnValue(['test.md']);
    readFileSync.mockReturnValue('# Test\nContent here');
    join.mockImplementation((...args) => args.join('/'));
    
    const { RecursiveCharacterTextSplitter } = require('langchain/text_splitter');
    const mockSplitter = {
      splitText: jest.fn().mockResolvedValue(['chunk1', 'chunk2']),
    };
    RecursiveCharacterTextSplitter.fromLanguage.mockReturnValue(mockSplitter);
    
    const { Document } = require('langchain/document');
    const documentConstructor = jest.fn((options) => options);
    Document.mockImplementation(documentConstructor);
    
    const { OpenAIEmbeddings } = require('langchain/embeddings/openai');
    OpenAIEmbeddings.mockImplementation(() => ({}));
    const { createClient } = require('@supabase/supabase-js');
    createClient.mockReturnValue({});
    const { SupabaseVectorStore } = require('langchain/vectorstores/supabase');
    SupabaseVectorStore.fromDocuments.mockResolvedValue({});
    
    await import('./indexBlogPGVector.mjs');
    
    expect(documentConstructor).toHaveBeenCalledWith({
      metadata: { fileName: 'test.md' },
      pageContent: 'chunk1',
    });
    expect(documentConstructor).toHaveBeenCalledWith({
      metadata: { fileName: 'test.md' },
      pageContent: 'chunk2',
    });
  });

  it("should create Supabase client with correct configuration", async () => {
    const { readdirSync } = require('fs');
    readdirSync.mockReturnValue([]);
    
    const { OpenAIEmbeddings } = require('langchain/embeddings/openai');
    OpenAIEmbeddings.mockImplementation(() => ({}));
    
    const { createClient } = require('@supabase/supabase-js');
    const createClientMock = jest.fn().mockReturnValue({});
    createClient.mockImplementation(createClientMock);
    
    const { SupabaseVectorStore } = require('langchain/vectorstores/supabase');
    SupabaseVectorStore.fromDocuments.mockResolvedValue({});
    
    await import('./indexBlogPGVector.mjs');
    
    expect(createClientMock).toHaveBeenCalledWith(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_PRIVATE_KEY,
      {
        auth: {
          detectSessionInUrl: false,
          persistSession: false,
          autoRefreshToken: false,
        },
      }
    );
  });

  it("should initialize SupabaseVectorStore with correct parameters", async () => {
    const { readdirSync, readFileSync } = require('fs');
    const { join } = require('path');
    
    readdirSync.mockReturnValue(['test.md']);
    readFileSync.mockReturnValue('# Test\nContent here');
    join.mockImplementation((...args) => args.join('/'));
    
    const { RecursiveCharacterTextSplitter } = require('langchain/text_splitter');
    const mockSplitter = {
      splitText: jest.fn().mockResolvedValue(['chunk1', 'chunk2']),
    };
    RecursiveCharacterTextSplitter.fromLanguage.mockReturnValue(mockSplitter);
    
    const { Document } = require('langchain/document');
    Document.mockImplementation((options) => options);
    
    const { OpenAIEmbeddings } = require('langchain/embeddings/openai');
    const openAIEmbeddingsConstructor = jest.fn().mockReturnValue({});
    OpenAIEmbeddings.mockImplementation(openAIEmbeddingsConstructor);
    
    const { createClient } = require('@supabase/supabase-js');
    createClient.mockReturnValue({});
    
    const { SupabaseVectorStore } = require('langchain/vectorstores/supabase');
    const fromDocumentsMock = jest.fn().mockResolvedValue({});
    SupabaseVectorStore.fromDocuments.mockImplementation(fromDocumentsMock);
    
    await import('./indexBlogPGVector.mjs');
    
    expect(openAIEmbeddingsConstructor).toHaveBeenCalledWith({ 
      openAIApiKey: process.env.OPENAI_API_KEY 
    });
    expect(fromDocumentsMock).toHaveBeenCalledWith(
      expect.any(Array), // flat array of documents
      {},
      {
        client: {},
        tableName: "documents",
      }
    );
    
    // Verify that the documents array contains the expected structure
    const calledWithArgs = fromDocumentsMock.mock.calls[0];
    const documents = calledWithArgs[0];
    expect(Array.isArray(documents)).toBe(true);
  });

  it("should handle empty blog directory", async () => {
    const { readdirSync } = require('fs');
    readdirSync.mockReturnValue([]);
    
    const { OpenAIEmbeddings } = require('langchain/embeddings/openai');
    OpenAIEmbeddings.mockImplementation(() => ({}));
    
    const { createClient } = require('@supabase/supabase-js');
    createClient.mockReturnValue({});
    
    const { SupabaseVectorStore } = require('langchain/vectorstores/supabase');
    const fromDocumentsMock = jest.fn().mockResolvedValue({});
    SupabaseVectorStore.fromDocuments.mockImplementation(fromDocumentsMock);
    
    await import('./indexBlogPGVector.mjs');
    
    expect(fromDocumentsMock).toHaveBeenCalledWith(
      [],
      {},
      {
        client: {},
        tableName: "documents",
      }
    );
  });

  it("should properly flatten document arrays", async () => {
    const { readdirSync, readFileSync } = require('fs');
    const { join } = require('path');
    
    readdirSync.mockReturnValue(['blog1.md', 'blog2.md']);
    readFileSync
      .mockReturnValueOnce('content for blog1')
      .mockReturnValueOnce('content for blog2');
    join.mockImplementation((...args) => args.join('/'));
    
    const { RecursiveCharacterTextSplitter } = require('langchain/text_splitter');
    const mockSplitter1 = {
      splitText: jest.fn().mockResolvedValue(['chunk1a', 'chunk1b']),
    };
    const mockSplitter2 = {
      splitText: jest.fn().mockResolvedValue(['chunk2a', 'chunk2b']),
    };
    // We need to mock this to return different splitters for different calls
    RecursiveCharacterTextSplitter.fromLanguage.mockReturnValueOnce(mockSplitter1)
                                  .mockReturnValueOnce(mockSplitter2);
    
    const { Document } = require('langchain/document');
    Document.mockImplementation((options) => options);
    
    const { OpenAIEmbeddings } = require('langchain/embeddings/openai');
    OpenAIEmbeddings.mockImplementation(() => ({}));
    
    const { createClient } = require('@supabase/supabase-js');
    createClient.mockReturnValue({});
    
    const { SupabaseVectorStore } = require('langchain/vectorstores/supabase');
    const fromDocumentsMock = jest.fn().mockResolvedValue({});
    SupabaseVectorStore.fromDocuments.mockImplementation(fromDocumentsMock);
    
    await import('./indexBlogPGVector.mjs');
    
    const calledWithArgs = fromDocumentsMock.mock.calls[0];
    const documents = calledWithArgs[0];
    // Should have 4 documents total (2 chunks from each of the 2 blogs)
    expect(documents).toHaveLength(4);
    // Verify that all documents have proper structure
    documents.forEach(doc => {
      expect(doc).toHaveProperty('metadata');
      expect(doc).toHaveProperty('pageContent');
    });
  });
});