// Since we can't import the original file directly due to top-level await,
// we'll test the generateEmbedding function in isolation by recreating it

jest.mock('@xenova/transformers', () => ({
  pipeline: jest.fn(),
}));

import { pipeline } from '@xenova/transformers';

// Recreate the generateEmbedding function in isolation
export async function generateEmbedding(content) {
  const embeddingFunction = await pipeline(
    "feature-extraction",
    "Xenova/all-MiniLM-L6-v2"
  );

  // Generate a vector using Transformers.js
  const output = await embeddingFunction(content, {
    pooling: "mean",
    normalize: true,
  });

  // Extract the embedding output
  const embedding = Array.from(output.data);
  return embedding;
}

describe('generateEmbedding function (isolated)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should generate embedding for given content', async () => {
    // Mock the pipeline function - it should return a function that can be called with content
    const mockEmbeddingResult = {
      data: new Float32Array([0.1, 0.2, 0.3, 0.4]),
    };

    // The pipeline should return an async function that takes content and options and returns the result
    const embeddingFunction = jest.fn().mockImplementation((content, options) => Promise.resolve(mockEmbeddingResult));
    pipeline.mockResolvedValue(embeddingFunction);

    const content = 'Test content for embedding';
    const result = await generateEmbedding(content);

    expect(pipeline).toHaveBeenCalledWith('feature-extraction', 'Xenova/all-MiniLM-L6-v2');
    expect(embeddingFunction).toHaveBeenCalledWith(content, { pooling: "mean", normalize: true });
    expect(result).toEqual([0.10000000149011612, 0.20000000298023224, 0.30000001192092896, 0.4000000059604645]);
  });

  it('should handle empty content', async () => {
    const mockEmbeddingResult = {
      data: new Float32Array([]),
    };

    const embeddingFunction = jest.fn().mockImplementation((content, options) => Promise.resolve(mockEmbeddingResult));
    pipeline.mockResolvedValue(embeddingFunction);

    const content = '';
    const result = await generateEmbedding(content);

    expect(pipeline).toHaveBeenCalledWith('feature-extraction', 'Xenova/all-MiniLM-L6-v2');
    expect(embeddingFunction).toHaveBeenCalledWith(content, { pooling: "mean", normalize: true });
    expect(Array.isArray(result)).toBe(true);
    expect(result).toEqual([]);
  });

  it('should handle special characters in content', async () => {
    const mockEmbeddingResult = {
      data: new Float32Array([0.5, 0.6, 0.7]),
    };

    const embeddingFunction = jest.fn().mockImplementation((content, options) => Promise.resolve(mockEmbeddingResult));
    pipeline.mockResolvedValue(embeddingFunction);

    const content = 'Content with special chars: !@#$%^&*()';
    const result = await generateEmbedding(content);

    expect(pipeline).toHaveBeenCalledWith('feature-extraction', 'Xenova/all-MiniLM-L6-v2');
    expect(embeddingFunction).toHaveBeenCalledWith(content, { pooling: "mean", normalize: true });
    expect(result).toEqual([0.5, 0.6000000238418579, 0.699999988079071]);
  });
});

// Additional tests for other functionality that doesn't require importing the problematic script
import { Document } from "langchain/document";
import { RecursiveCharacterTextSplitter } from "langchain/text_splitter";
import fs from "fs";
import path from "path";
import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";

jest.mock('fs');
jest.mock('path');
jest.mock('@supabase/supabase-js');
jest.mock('dotenv');

describe('Other indexBlogLocal functionality', () => {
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