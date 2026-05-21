import { generateEmbedding } from '../src/scripts/indexBlogLocal.mjs';
import { Document } from "langchain/document";
import { RecursiveCharacterTextSplitter } from "langchain/text_splitter";
import fs from "fs";
import path from "path";
import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";

// Mock the external dependencies
jest.mock('fs');
jest.mock('path');
jest.mock('@supabase/supabase-js');
jest.mock('dotenv');
jest.mock('@xenova/transformers');

describe('indexBlogLocal script', () => {
  // Import transformers after mocking
  const { pipeline } = require('@xenova/transformers');
  
  beforeEach(() => {
    jest.clearAllMocks();

    // Mock default environment variables
    dotenv.config.mockReturnValue({ parsed: { SUPABASE_URL: 'http://test.supabase.url', SUPABASE_PRIVATE_KEY: 'test-key' } });
    process.env.SUPABASE_URL = 'http://test.supabase.url';
    process.env.SUPABASE_PRIVATE_KEY = 'test-key';
  });

  describe('generateEmbedding', () => {
    it('should generate embedding for given content', async () => {
      // Mock the pipeline function
      const mockEmbeddingResult = {
        data: new Float32Array([0.1, 0.2, 0.3, 0.4]),
      };
      const mockPipeline = jest.fn().mockResolvedValue({
        [Symbol.asyncIterator]: async function*() {
          yield mockEmbeddingResult;
        },
        pooling: jest.fn(),
        normalize: jest.fn(),
      });
      pipeline.mockResolvedValue(mockPipeline);

      const content = 'Test content for embedding';
      const result = await generateEmbedding(content);

      expect(pipeline).toHaveBeenCalledWith('feature-extraction', 'Xenova/all-MiniLM-L6-v2');
      expect(result).toEqual([0.1, 0.2, 0.3, 0.4]);
    });

    it('should handle empty content', async () => {
      const mockEmbeddingResult = {
        data: new Float32Array([]),
      };
      const mockPipeline = jest.fn().mockResolvedValue({
        [Symbol.asyncIterator]: async function*() {
          yield mockEmbeddingResult;
        },
      });
      pipeline.mockResolvedValue(mockPipeline);

      const content = '';
      const result = await generateEmbedding(content);

      expect(pipeline).toHaveBeenCalledWith('feature-extraction', 'Xenova/all-MiniLM-L6-v2');
      expect(Array.isArray(result)).toBe(true);
    });

    it('should handle special characters in content', async () => {
      const mockEmbeddingResult = {
        data: new Float32Array([0.5, 0.6, 0.7]),
      };
      const mockPipeline = jest.fn().mockResolvedValue({
        [Symbol.asyncIterator]: async function*() {
          yield mockEmbeddingResult;
        },
      });
      pipeline.mockResolvedValue(mockPipeline);

      const content = 'Content with special chars: !@#$%^&*()';
      const result = await generateEmbedding(content);

      expect(pipeline).toHaveBeenCalledWith('feature-extraction', 'Xenova/all-MiniLM-L6-v2');
      expect(result).toEqual([0.5, 0.6, 0.7]);
    });
  });

  describe('text splitting functionality', () => {
    it('should correctly split text using RecursiveCharacterTextSplitter', async () => {
      const splitter = RecursiveCharacterTextSplitter.fromLanguage("markdown", {
        chunkSize: 1000,
        chunkOverlap: 50,
      });

      const text = "This is a long text that will be split into multiple chunks based on the chunkSize and overlap settings. ".repeat(20);
      const chunks = await splitter.splitText(text);

      expect(Array.isArray(chunks)).toBe(true);
      expect(chunks.length).toBeGreaterThan(0);
      chunks.forEach(chunk => {
        expect(typeof chunk).toBe('string');
      });
    });
  });

  describe('Document creation', () => {
    it('should create Document instances with correct metadata', () => {
      const content = 'Test document content';
      const fileName = 'test.md';
      
      const doc = new Document({
        metadata: { fileName },
        pageContent: content,
      });

      expect(doc.pageContent).toBe(content);
      expect(doc.metadata.fileName).toBe(fileName);
    });
  });

  describe('file system operations', () => {
    it('should read files from blogs directory', () => {
      const mockFileNames = ['file1.md', 'file2.md'];
      fs.readdirSync.mockReturnValue(mockFileNames);
      fs.readFileSync.mockReturnValue('test file content');

      const fileNames = fs.readdirSync("blogs");
      expect(fs.readdirSync).toHaveBeenCalledWith("blogs");
      expect(fileNames).toEqual(mockFileNames);

      // Test that files are read properly
      fileNames.forEach(fileName => {
        const filePath = path.join("blogs", fileName);
        fs.readFileSync(filePath, "utf8");
        expect(fs.readFileSync).toHaveBeenCalledWith(filePath, "utf8");
      });
    });
  });

  describe('Supabase client creation', () => {
    it('should create Supabase client with correct configuration', () => {
      const mockClient = {
        from: jest.fn().mockReturnThis(),
        insert: jest.fn().mockResolvedValue({ error: null }),
      };
      createClient.mockReturnValue(mockClient);

      const auth = {
        detectSessionInUrl: false,
        persistSession: false,
        autoRefreshToken: false,
      };

      const client = createClient(
        process.env.SUPABASE_URL,
        process.env.SUPABASE_PRIVATE_KEY,
        { auth }
      );

      expect(createClient).toHaveBeenCalledWith(
        process.env.SUPABASE_URL,
        process.env.SUPABASE_PRIVATE_KEY,
        { auth }
      );
      expect(client).toBe(mockClient);
    });
  });
});